import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { useViewerStore } from '../store/useViewerStore';
import { useQuizStore } from '../store/useQuizStore';
import { resolveNerveMesh, summarizeNerveMapping } from '../data/nerveMeshMap';
import { isNerveInRegionFocus } from '../data/regionFocus';
import {
  XRAY_OPACITY,
  evaluateDissectionVisibility,
} from '../utils/dissectionVisibility';
import { buildGeometryBvh, ensureBvhPatched } from '../utils/bvhSetup';
import {
  applyMaterialTint,
  disposeObject3D,
  probeGlbAsset,
  sceneRegistry,
  snapshotAndCloneMaterials,
} from './sceneRegistry';
import type { IndexedNerveMesh } from './sceneRegistry';

ensureBvhPatched();

const NERVES_URL = '/models/nerves.glb';
const DRACO_PATH = '/draco/';

const NERVE_HIGHLIGHT_COLOR = new THREE.Color('#fde047');
const NERVE_HIGHLIGHT_EMISSIVE = new THREE.Color('#eab308');
const QUIZ_PROMPT_COLOR = new THREE.Color('#38bdf8');
const QUIZ_PROMPT_EMISSIVE = new THREE.Color('#0284c7');
const QUIZ_CORRECT_COLOR = new THREE.Color('#4ade80');
const QUIZ_CORRECT_EMISSIVE = new THREE.Color('#15803d');
const QUIZ_WRONG_COLOR = new THREE.Color('#f87171');
const QUIZ_WRONG_EMISSIVE = new THREE.Color('#b91c1c');
const DIM_TINT = new THREE.Color('#334155');

/**
 * Periferik Sinir Sistemi ve Omurilik 3D Katmanı (`public/models/nerves.glb`):
 * - İsteğe bağlı (Lazy) yüklenir; varsayılan kapalı başlar.
 * - `skeleton.glb`, `muscles.glb`, `insertions.glb` ve `joints.glb` ile birebir aynı
 *   ortak `modelTransform` grubunda render edilir.
 * - Sıcak altın-sarı PBR materyal ile kas/kemik arasında yüksek görünürlük sağlar.
 * - Pratik Sınav aktifken otomatik gizlenir.
 */
export function NervesModel() {
  const { invalidate } = useThree();
  const [loadedScene, setLoadedScene] = useState<THREE.Group | null>(null);
  const groupRef = useRef<THREE.Group>(null);
  const indexedRef = useRef<IndexedNerveMesh[]>([]);

  const nervesEverEnabled = useViewerStore((s) => s.nervesEverEnabled);
  const showNerves = useViewerStore((s) => s.showNerves);
  const nervesOpacity = useViewerStore((s) => s.nervesOpacity);
  const modelTransform = useViewerStore((s) => s.modelTransform);
  const hiddenMeshNames = useViewerStore((s) => s.hiddenMeshNames);
  const selectedSystem = useViewerStore((s) => s.selectedSystem);
  const selectedNerveId = useViewerStore((s) => s.selectedNerveId);
  const selectedMeshName = useViewerStore((s) => s.selectedMeshName);
  const isIsolated = useViewerStore((s) => s.isIsolated);
  const focusRequestSeq = useViewerStore((s) => s.focusRequestSeq);
  const activeRegionFocus = useViewerStore((s) => s.activeRegionFocus);
  const quizFocusRequest = useViewerStore((s) => s.quizFocusRequest);
  const hiddenIds = useViewerStore((s) => s.hiddenIds);
  const fadedIds = useViewerStore((s) => s.fadedIds);
  const isolatedIds = useViewerStore((s) => s.isolatedIds);
  const keepSkeletonOnIsolate = useViewerStore((s) => s.keepSkeletonOnIsolate);
  const selectedIds = useViewerStore((s) => s.selectedIds);
  const musclePeelLevel = useViewerStore((s) => s.musclePeelLevel);
  const activeClinicalMode = useViewerStore((s) => s.activeClinicalMode);

  const setNervesStatus = useViewerStore((s) => s.setNervesStatus);
  const setNervesLoadProgress = useViewerStore((s) => s.setNervesLoadProgress);
  const setNervesStats = useViewerStore((s) => s.setNervesStats);
  const setNervesSummary = useViewerStore((s) => s.setNervesSummary);
  const setNervesErrorMessage = useViewerStore((s) => s.setNervesErrorMessage);
  const focusOnBounds = useViewerStore((s) => s.focusOnBounds);

  const quizStage = useQuizStore((s) => s.stage);
  const quizConfig = useQuizStore((s) => s.config);
  const quizQuestions = useQuizStore((s) => s.questions);
  const quizIndex = useQuizStore((s) => s.currentIndex);
  const quizCurrentAnswer = useQuizStore((s) => s.currentAnswer);

  const isQuizActive = quizStage === 'active';
  const activeQuizQuestion = isQuizActive ? quizQuestions[quizIndex] : null;
  const isNerveQuizActive = isQuizActive && activeQuizQuestion?.system === 'nerve';
  const effectiveVisible = showNerves && (!isQuizActive || isNerveQuizActive);

  // 1) Lazy-load `/models/nerves.glb`
  useEffect(() => {
    if (!nervesEverEnabled) return;

    const abortController = new AbortController();
    let activeRoot: THREE.Group | null = null;
    let dracoLoader: DRACOLoader | null = null;
    let disposed = false;

    const run = async () => {
      setNervesStatus('checking');
      setNervesErrorMessage(null);
      setNervesLoadProgress(0);

      const probe = await probeGlbAsset(NERVES_URL, abortController.signal);
      if (disposed) return;

      if (!probe.exists) {
        indexedRef.current = [];
        sceneRegistry.nerveMeshes = [];
        setLoadedScene(null);
        setNervesStats(null);
        setNervesSummary(null);
        setNervesStatus('missing');
        invalidate();
        return;
      }

      setNervesStatus('loading');
      invalidate();

      dracoLoader = new DRACOLoader();
      dracoLoader.setDecoderPath(DRACO_PATH);
      dracoLoader.preload();

      const gltfLoader = new GLTFLoader();
      gltfLoader.setDRACOLoader(dracoLoader);

      gltfLoader.load(
        NERVES_URL,
        (gltf) => {
          if (disposed) {
            disposeObject3D(gltf.scene);
            return;
          }

          const root = gltf.scene;
          const rawBox = new THREE.Box3().setFromObject(root);
          const rawSize = new THREE.Vector3();
          rawBox.getSize(rawSize);

          const meshNames: string[] = [];
          const summaryInputs: Array<{ meshName: string; materialName?: string }> =
            [];
          const indexed: IndexedNerveMesh[] = [];
          let triangleCount = 0;

          root.traverse((node) => {
            if (!(node instanceof THREE.Mesh)) return;

            node.castShadow = false;
            node.receiveShadow = false;

            const originalUserName =
              typeof node.userData?.name === 'string' &&
              node.userData.name.trim()
                ? node.userData.name.trim()
                : '';
            const safeName =
              originalUserName ||
              node.name?.trim() ||
              `Unnamed_Nerve_${meshNames.length + 1}`;

            const firstMat = Array.isArray(node.material)
              ? node.material[0]
              : node.material;
            const rawMatName =
              firstMat && typeof firstMat.name === 'string' ? firstMat.name : '';

            node.userData.anatomyRawName = safeName;
            node.userData.anatomySystem = 'nerve';
            node.userData.anatomyRawMaterialName = rawMatName;
            meshNames.push(safeName);
            summaryInputs.push({ meshName: safeName, materialName: rawMatName });

            const geom = node.geometry;
            if (geom instanceof THREE.BufferGeometry) {
              buildGeometryBvh(geom);
              if (geom.index) {
                triangleCount += Math.floor(geom.index.count / 3);
              } else {
                const posAttr = geom.getAttribute('position');
                if (posAttr) {
                  triangleCount += Math.floor(posAttr.count / 3);
                }
              }
            }

            const match = resolveNerveMesh(safeName, rawMatName);
            const materials = snapshotAndCloneMaterials(
              node,
              [0.34, 0.52],
              match.materialKind,
            );

            // İnce sinir dallarının koyu arka planda ve kas içinde rahat seçilmesi için hafif sıcak parıltı
            for (const snap of materials) {
              const std = snap.material as THREE.MeshStandardMaterial;
              if ('emissive' in std && std.emissive instanceof THREE.Color) {
                std.emissive.set('#6b4e08');
                std.emissiveIntensity = 0.14;
                snap.emissive = std.emissive.clone();
                snap.emissiveIntensity = 0.14;
              }
            }

            indexed.push({
              system: 'nerve',
              mesh: node,
              meshName: safeName,
              nerveId: match.nerveId,
              materialKind: match.materialKind,
              side: match.side,
              partLabel: match.displayPartName,
              materials,
            });
          });

          activeRoot = root;
          indexedRef.current = indexed;
          sceneRegistry.nerveMeshes = indexed;
          setLoadedScene(root);
          setNervesStats({
            meshCount: meshNames.length,
            triangleCount,
            meshNames,
            boundingSize: [
              Number(rawSize.x.toFixed(3)),
              Number(rawSize.y.toFixed(3)),
              Number(rawSize.z.toFixed(3)),
            ],
            fileSizeBytes: probe.fileSizeBytes,
          });
          setNervesSummary(summarizeNerveMapping(summaryInputs));
          setNervesLoadProgress(100);
          setNervesStatus('loaded');
          invalidate();
        },
        (progressEvent) => {
          if (disposed) return;
          if (progressEvent.lengthComputable && progressEvent.total > 0) {
            setNervesLoadProgress(
              (progressEvent.loaded / progressEvent.total) * 100,
            );
          } else if (probe.fileSizeBytes && probe.fileSizeBytes > 0) {
            setNervesLoadProgress(
              (progressEvent.loaded / probe.fileSizeBytes) * 100,
            );
          }
        },
        (err) => {
          if (disposed) return;
          const message =
            err instanceof Error
              ? err.message
              : 'Sinir sistemi modeli çözümlenirken bir hata oluştu.';
          setNervesErrorMessage(`Sinir modeli yüklenemedi: ${message}`);
          setNervesStatus('error');
          invalidate();
        },
      );
    };

    void run();

    return () => {
      disposed = true;
      abortController.abort();
      indexedRef.current = [];
      sceneRegistry.nerveMeshes = [];
      if (activeRoot) {
        disposeObject3D(activeRoot);
        activeRoot = null;
      }
      if (dracoLoader) {
        dracoLoader.dispose();
        dracoLoader = null;
      }
    };
  }, [
    nervesEverEnabled,
    invalidate,
    setNervesErrorMessage,
    setNervesLoadProgress,
    setNervesStats,
    setNervesStatus,
    setNervesSummary,
  ]);

  // 2) Görünürlük, gizleme, vurgulama, izolasyon ve saydamlık
  useEffect(() => {
    const indexed = indexedRef.current;
    if (!loadedScene || indexed.length === 0) return;

    if (!effectiveVisible) {
      invalidate();
      return;
    }

    const hiddenSet = new Set(hiddenMeshNames);

    // A) SİNİR SINAVI GÖRSEL DURUMU
    if (isNerveQuizActive && activeQuizQuestion) {
      for (const item of indexed) {
        const isTarget = item.nerveId === activeQuizQuestion.targetId;
        const isPickedWrong = Boolean(
          quizCurrentAnswer &&
            quizCurrentAnswer.status === 'wrong' &&
            (quizCurrentAnswer.pickedMeshName
              ? item.meshName === quizCurrentAnswer.pickedMeshName
              : quizCurrentAnswer.pickedOptionId &&
                item.nerveId === quizCurrentAnswer.pickedOptionId),
        );
        const isHidden =
          hiddenSet.has(item.meshName) && !(quizCurrentAnswer && isTarget);
        item.mesh.visible = !isHidden;
        if (isHidden) continue;

        for (const snap of item.materials) {
          const std = snap.material as THREE.MeshStandardMaterial;
          if (quizCurrentAnswer) {
            if (isTarget) {
              applyMaterialTint(snap, QUIZ_CORRECT_COLOR, 0.78, QUIZ_CORRECT_EMISSIVE, 0.78);
            } else if (isPickedWrong) {
              applyMaterialTint(snap, QUIZ_WRONG_COLOR, 0.78, QUIZ_WRONG_EMISSIVE, 0.72);
            } else {
              if (snap.color && 'color' in std && std.color instanceof THREE.Color) {
                std.color.copy(snap.color).lerp(DIM_TINT, 0.55);
              }
              snap.material.opacity = 0.4;
              snap.material.transparent = true;
              snap.material.depthWrite = false;
            }
          } else if (quizConfig.mode !== 'find_on_3d') {
            if (isTarget) {
              applyMaterialTint(snap, QUIZ_PROMPT_COLOR, 0.82, QUIZ_PROMPT_EMISSIVE, 0.85);
            } else {
              if (snap.color && 'color' in std && std.color instanceof THREE.Color) {
                std.color.copy(snap.color).lerp(DIM_TINT, 0.52);
              }
              snap.material.opacity = 0.42;
              snap.material.transparent = true;
              snap.material.depthWrite = false;
            }
          } else {
            if (snap.color && 'color' in std && std.color instanceof THREE.Color) {
              std.color.copy(snap.color);
            }
            if (snap.emissive && 'emissive' in std && std.emissive instanceof THREE.Color) {
              std.emissive.copy(snap.emissive);
              std.emissiveIntensity = snap.emissiveIntensity;
            }
            snap.material.opacity = snap.opacity;
            snap.material.transparent = snap.transparent;
            snap.material.depthWrite = snap.depthWrite;
          }
          snap.material.needsUpdate = true;
        }
      }
      invalidate();
      return;
    }

    const hasNerveSelection =
      selectedSystem === 'nerve' && Boolean(selectedNerveId || selectedMeshName);
    const isNerveIsolated = isIsolated && hasNerveSelection;
    const isOtherSystemIsolated = isIsolated && selectedSystem !== 'nerve';
    const baseOpacity = nervesOpacity / 100;

    const selectedIdSet = new Set(selectedIds);
    const clinicalNerveHighlightSet = new Set(
      activeClinicalMode?.nerveHighlightIds ?? [],
    );
    const dissectionRules = {
      hiddenIds,
      fadedIds,
      isolatedIds,
      keepSkeletonOnIsolate,
      musclePeelLevel,
    };

    for (const item of indexed) {
      const dissectionMode = evaluateDissectionVisibility(
        item.nerveId,
        'nerve',
        undefined,
        dissectionRules,
      );
      const isHidden =
        dissectionMode === 'hidden' ||
        hiddenSet.has(item.meshName) ||
        !isNerveInRegionFocus(item.nerveId, activeRegionFocus);
      const isMultiSelected = Boolean(item.nerveId && selectedIdSet.has(item.nerveId));
      const isClinicalGold = Boolean(
        item.nerveId && clinicalNerveHighlightSet.has(item.nerveId),
      );
      const isSelected =
        isMultiSelected ||
        isClinicalGold ||
        (hasNerveSelection &&
          (selectedMeshName
            ? item.meshName === selectedMeshName
            : Boolean(selectedNerveId && item.nerveId === selectedNerveId)));

      const visible =
        !isHidden && !isOtherSystemIsolated && (!isNerveIsolated || isSelected);
      item.mesh.visible = visible;
      if (!visible) continue;

      for (const snap of item.materials) {
        const std = snap.material as THREE.MeshStandardMaterial;

        if (dissectionMode === 'faded') {
          if (snap.color && 'color' in std && std.color instanceof THREE.Color) {
            std.color.copy(snap.color).lerp(DIM_TINT, 0.25);
          }
          if (snap.emissive && 'emissive' in std && std.emissive instanceof THREE.Color) {
            std.emissive.copy(snap.emissive);
            std.emissiveIntensity = 0;
          }
          snap.material.opacity = XRAY_OPACITY;
          snap.material.transparent = true;
          snap.material.depthWrite = false;
        } else if (isSelected) {
          applyMaterialTint(
            snap,
            NERVE_HIGHLIGHT_COLOR,
            0.78,
            NERVE_HIGHLIGHT_EMISSIVE,
            0.85,
          );
        } else {
          if (snap.color && 'color' in std && std.color instanceof THREE.Color) {
            if (hasNerveSelection) {
              std.color.copy(snap.color).lerp(DIM_TINT, 0.36);
            } else {
              std.color.copy(snap.color);
            }
          }
          if (
            snap.emissive &&
            'emissive' in std &&
            std.emissive instanceof THREE.Color
          ) {
            std.emissive.copy(snap.emissive);
            std.emissiveIntensity = hasNerveSelection ? 0.06 : snap.emissiveIntensity;
          }

          if (nervesOpacity < 100) {
            snap.material.opacity = baseOpacity;
            snap.material.transparent = true;
            snap.material.depthWrite = baseOpacity > 0.85;
          } else {
            snap.material.opacity = snap.opacity;
            snap.material.transparent = snap.transparent;
            snap.material.depthWrite = snap.depthWrite;
          }
        }

        snap.material.needsUpdate = true;
      }
    }

    invalidate();
  }, [
    loadedScene,
    effectiveVisible,
    hiddenMeshNames,
    activeRegionFocus,
    nervesOpacity,
    selectedSystem,
    selectedNerveId,
    selectedMeshName,
    isIsolated,
    isNerveQuizActive,
    activeQuizQuestion,
    quizConfig.mode,
    quizCurrentAnswer,
    hiddenIds,
    fadedIds,
    isolatedIds,
    keepSkeletonOnIsolate,
    selectedIds,
    musclePeelLevel,
    activeClinicalMode,
    invalidate,
  ]);

  // 2b) Sinir sınav odaklanması
  useEffect(() => {
    if (
      !quizFocusRequest ||
      quizFocusRequest.system !== 'nerve' ||
      !loadedScene ||
      !effectiveVisible
    ) {
      return;
    }
    groupRef.current?.updateWorldMatrix(true, true);
    const matches = indexedRef.current.filter(
      (item) => item.nerveId === quizFocusRequest.targetId,
    );
    if (matches.length === 0) return;

    const box = new THREE.Box3();
    for (const item of matches) box.expandByObject(item.mesh);
    if (box.isEmpty()) return;

    const center = new THREE.Vector3();
    const size = new THREE.Vector3();
    box.getCenter(center);
    box.getSize(size);
    const maxSpan = Math.max(size.x, size.y, size.z);
    focusOnBounds([center.x, center.y, center.z], Math.max(maxSpan * 0.58, 0.18));
  }, [quizFocusRequest, loadedScene, effectiveVisible, focusOnBounds]);

  // 3) Listeden veya Kas İnnervasyon Köprüsü'nden sinir seçildiğinde kamerayı odakla
  useEffect(() => {
    if (
      focusRequestSeq === 0 ||
      !loadedScene ||
      !effectiveVisible ||
      selectedSystem !== 'nerve'
    ) {
      return;
    }

    groupRef.current?.updateWorldMatrix(true, true);
    const hiddenSet = new Set(useViewerStore.getState().hiddenMeshNames);
    const matches = indexedRef.current.filter((item) => {
      if (hiddenSet.has(item.meshName)) return false;
      if (selectedMeshName) return item.meshName === selectedMeshName;
      if (selectedNerveId) return item.nerveId === selectedNerveId;
      return false;
    });
    if (matches.length === 0) return;

    const box = new THREE.Box3();
    for (const item of matches) box.expandByObject(item.mesh);
    if (box.isEmpty()) return;

    const center = new THREE.Vector3();
    const size = new THREE.Vector3();
    box.getCenter(center);
    box.getSize(size);

    const maxSpan = Math.max(size.x, size.y, size.z);
    focusOnBounds([center.x, center.y, center.z], Math.max(maxSpan * 0.58, 0.18));
  }, [
    focusRequestSeq,
    loadedScene,
    effectiveVisible,
    selectedSystem,
    selectedNerveId,
    selectedMeshName,
    focusOnBounds,
  ]);

  if (!loadedScene) return null;

  return (
    <group
      ref={groupRef}
      position={modelTransform.position}
      scale={modelTransform.scale}
      visible={effectiveVisible}
      name="nerves_system_group"
    >
      <primitive object={loadedScene} />
    </group>
  );
}
