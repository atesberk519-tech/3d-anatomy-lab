import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { useViewerStore } from '../store/useViewerStore';
import { useQuizStore } from '../store/useQuizStore';
import { resolveJointMesh, summarizeJointMapping } from '../data/jointMeshMap';
import { isJointInRegionFocus } from '../data/regionFocus';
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
import type { IndexedJointMesh } from './sceneRegistry';

ensureBvhPatched();

const JOINTS_URL = '/models/joints.glb';
const DRACO_PATH = '/draco/';

const JOINT_HIGHLIGHT_COLOR = new THREE.Color('#38bdf8');
const JOINT_HIGHLIGHT_EMISSIVE = new THREE.Color('#0284c7');
const QUIZ_PROMPT_COLOR = new THREE.Color('#fbbf24');
const QUIZ_PROMPT_EMISSIVE = new THREE.Color('#d97706');
const QUIZ_CORRECT_COLOR = new THREE.Color('#4ade80');
const QUIZ_CORRECT_EMISSIVE = new THREE.Color('#15803d');
const QUIZ_WRONG_COLOR = new THREE.Color('#f87171');
const QUIZ_WRONG_EMISSIVE = new THREE.Color('#b91c1c');
const DIM_TINT = new THREE.Color('#334155');

/**
 * Eklemler, Bağlar, Menisküsler ve Diskler 3D Katmanı (`public/models/joints.glb`):
 * - İsteğe bağlı (Lazy) yüklenir; varsayılan kapalı başlar.
 * - `skeleton.glb`, `muscles.glb` ve `insertions.glb` ile birebir aynı ortak
 *   `modelTransform` grubunda render edilir.
 * - `proceduralTextures.ts` ile uyumlu PBR dokular ve BVH raycasting kullanır.
 * - Pratik Sınav aktifken otomatik gizlenir.
 */
export function JointsModel() {
  const { invalidate } = useThree();
  const [loadedScene, setLoadedScene] = useState<THREE.Group | null>(null);
  const groupRef = useRef<THREE.Group>(null);
  const indexedRef = useRef<IndexedJointMesh[]>([]);

  const jointsEverEnabled = useViewerStore((s) => s.jointsEverEnabled);
  const showJoints = useViewerStore((s) => s.showJoints);
  const jointsOpacity = useViewerStore((s) => s.jointsOpacity);
  const modelTransform = useViewerStore((s) => s.modelTransform);
  const hiddenMeshNames = useViewerStore((s) => s.hiddenMeshNames);
  const selectedSystem = useViewerStore((s) => s.selectedSystem);
  const selectedJointId = useViewerStore((s) => s.selectedJointId);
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

  const setJointsStatus = useViewerStore((s) => s.setJointsStatus);
  const setJointsLoadProgress = useViewerStore((s) => s.setJointsLoadProgress);
  const setJointsStats = useViewerStore((s) => s.setJointsStats);
  const setJointsSummary = useViewerStore((s) => s.setJointsSummary);
  const setJointsErrorMessage = useViewerStore((s) => s.setJointsErrorMessage);
  const focusOnBounds = useViewerStore((s) => s.focusOnBounds);

  const quizStage = useQuizStore((s) => s.stage);
  const quizConfig = useQuizStore((s) => s.config);
  const quizQuestions = useQuizStore((s) => s.questions);
  const quizIndex = useQuizStore((s) => s.currentIndex);
  const quizCurrentAnswer = useQuizStore((s) => s.currentAnswer);

  const isQuizActive = quizStage === 'active';
  const activeQuizQuestion = isQuizActive ? quizQuestions[quizIndex] : null;
  const isJointQuizActive = isQuizActive && activeQuizQuestion?.system === 'joint';
  const effectiveVisible = showJoints && (!isQuizActive || isJointQuizActive);

  // 1) Lazy-load `/models/joints.glb`
  useEffect(() => {
    if (!jointsEverEnabled) return;

    const abortController = new AbortController();
    let activeRoot: THREE.Group | null = null;
    let dracoLoader: DRACOLoader | null = null;
    let disposed = false;

    const run = async () => {
      setJointsStatus('checking');
      setJointsErrorMessage(null);
      setJointsLoadProgress(0);

      const probe = await probeGlbAsset(JOINTS_URL, abortController.signal);
      if (disposed) return;

      if (!probe.exists) {
        indexedRef.current = [];
        sceneRegistry.jointMeshes = [];
        setLoadedScene(null);
        setJointsStats(null);
        setJointsSummary(null);
        setJointsStatus('missing');
        invalidate();
        return;
      }

      setJointsStatus('loading');
      invalidate();

      dracoLoader = new DRACOLoader();
      dracoLoader.setDecoderPath(DRACO_PATH);
      dracoLoader.preload();

      const gltfLoader = new GLTFLoader();
      gltfLoader.setDRACOLoader(dracoLoader);

      gltfLoader.load(
        JOINTS_URL,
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
          const indexed: IndexedJointMesh[] = [];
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
              `Unnamed_Joint_${meshNames.length + 1}`;

            const firstMat = Array.isArray(node.material)
              ? node.material[0]
              : node.material;
            const rawMatName =
              firstMat && typeof firstMat.name === 'string' ? firstMat.name : '';

            node.userData.anatomyRawName = safeName;
            node.userData.anatomySystem = 'joint';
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

            const match = resolveJointMesh(safeName, rawMatName);
            const materials = snapshotAndCloneMaterials(
              node,
              [0.36, 0.62],
              match.structureType,
            );

            // Eklem kapsülleri hafif yarı saydam dokuyla iç bağların görünmesine yardımcı olur
            if (match.structureType === 'capsule') {
              for (const snap of materials) {
                snap.opacity = 0.72;
                snap.transparent = true;
                snap.depthWrite = false;
                snap.material.opacity = 0.72;
                snap.material.transparent = true;
                snap.material.depthWrite = false;
              }
            }

            indexed.push({
              system: 'joint',
              mesh: node,
              meshName: safeName,
              jointId: match.jointId,
              structureType: match.structureType,
              side: match.side,
              partLabel: match.displayPartName,
              materials,
            });
          });

          activeRoot = root;
          indexedRef.current = indexed;
          sceneRegistry.jointMeshes = indexed;
          setLoadedScene(root);
          setJointsStats({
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
          setJointsSummary(summarizeJointMapping(summaryInputs));
          setJointsLoadProgress(100);
          setJointsStatus('loaded');
          invalidate();
        },
        (progressEvent) => {
          if (disposed) return;
          if (progressEvent.lengthComputable && progressEvent.total > 0) {
            setJointsLoadProgress(
              (progressEvent.loaded / progressEvent.total) * 100,
            );
          } else if (probe.fileSizeBytes && probe.fileSizeBytes > 0) {
            setJointsLoadProgress(
              (progressEvent.loaded / probe.fileSizeBytes) * 100,
            );
          }
        },
        (err) => {
          if (disposed) return;
          const message =
            err instanceof Error
              ? err.message
              : 'Eklem ve bağ modeli çözümlenirken bir hata oluştu.';
          setJointsErrorMessage(`Eklem modeli yüklenemedi: ${message}`);
          setJointsStatus('error');
          invalidate();
        },
      );
    };

    void run();

    return () => {
      disposed = true;
      abortController.abort();
      indexedRef.current = [];
      sceneRegistry.jointMeshes = [];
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
    jointsEverEnabled,
    invalidate,
    setJointsErrorMessage,
    setJointsLoadProgress,
    setJointsStats,
    setJointsStatus,
    setJointsSummary,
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

    // A) EKLEM/BAĞ SINAVI GÖRSEL DURUMU
    if (isJointQuizActive && activeQuizQuestion) {
      for (const item of indexed) {
        const isTarget = item.jointId === activeQuizQuestion.targetId;
        const isPickedWrong = Boolean(
          quizCurrentAnswer &&
            quizCurrentAnswer.status === 'wrong' &&
            (quizCurrentAnswer.pickedMeshName
              ? item.meshName === quizCurrentAnswer.pickedMeshName
              : quizCurrentAnswer.pickedOptionId &&
                item.jointId === quizCurrentAnswer.pickedOptionId),
        );
        const isHidden =
          hiddenSet.has(item.meshName) && !(quizCurrentAnswer && isTarget);
        item.mesh.visible = !isHidden;
        if (isHidden) continue;

        for (const snap of item.materials) {
          const std = snap.material as THREE.MeshStandardMaterial;
          if (quizCurrentAnswer) {
            if (isTarget) {
              applyMaterialTint(snap, QUIZ_CORRECT_COLOR, 0.75, QUIZ_CORRECT_EMISSIVE, 0.68);
            } else if (isPickedWrong) {
              applyMaterialTint(snap, QUIZ_WRONG_COLOR, 0.75, QUIZ_WRONG_EMISSIVE, 0.65);
            } else {
              if (snap.color && 'color' in std && std.color instanceof THREE.Color) {
                std.color.copy(snap.color).lerp(DIM_TINT, 0.45);
              }
              snap.material.opacity = Math.min(snap.opacity, 0.55);
              snap.material.transparent = true;
              snap.material.depthWrite = false;
            }
          } else if (quizConfig.mode !== 'find_on_3d') {
            if (isTarget) {
              applyMaterialTint(snap, QUIZ_PROMPT_COLOR, 0.78, QUIZ_PROMPT_EMISSIVE, 0.72);
            } else {
              if (snap.color && 'color' in std && std.color instanceof THREE.Color) {
                std.color.copy(snap.color).lerp(DIM_TINT, 0.4);
              }
              snap.material.opacity = Math.min(snap.opacity, 0.45);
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

    const hasJointSelection =
      selectedSystem === 'joint' && Boolean(selectedJointId || selectedMeshName);
    const isJointIsolated = isIsolated && hasJointSelection;
    const isOtherSystemIsolated = isIsolated && selectedSystem !== 'joint';
    const baseOpacity = jointsOpacity / 100;

    const selectedIdSet = new Set(selectedIds);
    const dissectionRules = {
      hiddenIds,
      fadedIds,
      isolatedIds,
      keepSkeletonOnIsolate,
      musclePeelLevel,
    };

    for (const item of indexed) {
      const dissectionMode = evaluateDissectionVisibility(
        item.jointId,
        'joint',
        undefined,
        dissectionRules,
      );
      const isHidden =
        dissectionMode === 'hidden' ||
        hiddenSet.has(item.meshName) ||
        !isJointInRegionFocus(item.jointId, activeRegionFocus);
      const isMultiSelected = Boolean(item.jointId && selectedIdSet.has(item.jointId));
      const isSelected =
        isMultiSelected ||
        (hasJointSelection &&
          (selectedMeshName
            ? item.meshName === selectedMeshName
            : Boolean(selectedJointId && item.jointId === selectedJointId)));

      const visible =
        !isHidden && !isOtherSystemIsolated && (!isJointIsolated || isSelected);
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
            JOINT_HIGHLIGHT_COLOR,
            0.66,
            JOINT_HIGHLIGHT_EMISSIVE,
            0.56,
          );
        } else {
          if (snap.color && 'color' in std && std.color instanceof THREE.Color) {
            if (hasJointSelection) {
              std.color.copy(snap.color).lerp(DIM_TINT, 0.32);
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
            std.emissiveIntensity = snap.emissiveIntensity;
          }

          const effectiveOp = Math.min(snap.opacity, baseOpacity);
          if (effectiveOp < 0.99) {
            snap.material.opacity = effectiveOp;
            snap.material.transparent = true;
            snap.material.depthWrite = effectiveOp > 0.85;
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
    jointsOpacity,
    selectedSystem,
    selectedJointId,
    selectedMeshName,
    isIsolated,
    isJointQuizActive,
    activeQuizQuestion,
    quizConfig.mode,
    quizCurrentAnswer,
    hiddenIds,
    fadedIds,
    isolatedIds,
    keepSkeletonOnIsolate,
    selectedIds,
    musclePeelLevel,
    invalidate,
  ]);

  // 2b) Bağ/Eklem sınav odaklanması
  useEffect(() => {
    if (
      !quizFocusRequest ||
      quizFocusRequest.system !== 'joint' ||
      !loadedScene ||
      !effectiveVisible
    ) {
      return;
    }
    groupRef.current?.updateWorldMatrix(true, true);
    const matches = indexedRef.current.filter(
      (item) => item.jointId === quizFocusRequest.targetId,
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
    focusOnBounds([center.x, center.y, center.z], Math.max(maxSpan * 0.65, 0.14));
  }, [quizFocusRequest, loadedScene, effectiveVisible, focusOnBounds]);

  // 3) Listeden bağ/eklem seçildiğinde kamerayı odakla
  useEffect(() => {
    if (
      focusRequestSeq === 0 ||
      !loadedScene ||
      !effectiveVisible ||
      selectedSystem !== 'joint'
    ) {
      return;
    }

    groupRef.current?.updateWorldMatrix(true, true);
    const hiddenSet = new Set(useViewerStore.getState().hiddenMeshNames);
    const matches = indexedRef.current.filter((item) => {
      if (hiddenSet.has(item.meshName)) return false;
      if (selectedMeshName) return item.meshName === selectedMeshName;
      if (selectedJointId) return item.jointId === selectedJointId;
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
    focusOnBounds([center.x, center.y, center.z], Math.max(maxSpan * 0.62, 0.14));
  }, [
    focusRequestSeq,
    loadedScene,
    effectiveVisible,
    selectedSystem,
    selectedJointId,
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
      name="joints_system_group"
    >
      <primitive object={loadedScene} />
    </group>
  );
}
