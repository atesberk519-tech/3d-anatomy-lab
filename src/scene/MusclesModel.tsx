import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { useViewerStore } from '../store/useViewerStore';
import { useQuizStore } from '../store/useQuizStore';
import { MUSCLES_BY_ID } from '../data/muscles';
import { resolveMuscleMesh } from '../data/muscleMeshMap';
import { isMuscleInRegionFocus } from '../data/regionFocus';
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
import type { IndexedMuscleMesh } from './sceneRegistry';
import type { AnatomicalSide } from '../types/anatomy';

ensureBvhPatched();

const MUSCLES_URL = '/models/muscles.glb';
const DRACO_PATH = '/draco/';

const MUSCLE_HIGHLIGHT_COLOR = new THREE.Color('#38bdf8');
const MUSCLE_HIGHLIGHT_EMISSIVE = new THREE.Color('#0284c7');
const CLINICAL_CORAL_COLOR = new THREE.Color('#fb7185');
const CLINICAL_CORAL_EMISSIVE = new THREE.Color('#e11d48');
const PREVIEW_MUSCLE_COLOR = new THREE.Color('#fb923c');
const PREVIEW_MUSCLE_EMISSIVE = new THREE.Color('#ea580c');
const QUIZ_PROMPT_COLOR = new THREE.Color('#fbbf24');
const QUIZ_PROMPT_EMISSIVE = new THREE.Color('#d97706');
const QUIZ_CORRECT_COLOR = new THREE.Color('#4ade80');
const QUIZ_CORRECT_EMISSIVE = new THREE.Color('#15803d');
const QUIZ_WRONG_COLOR = new THREE.Color('#f87171');
const QUIZ_WRONG_EMISSIVE = new THREE.Color('#b91c1c');
const DIM_TINT = new THREE.Color('#1e293b');

interface FloatingLabelAnchor {
  position: [number, number, number];
  title: string;
  subtitle: string;
}

function getSideShortTr(side: AnatomicalSide | null): string {
  if (side === 'left') return 'Sol';
  if (side === 'right') return 'Sağ';
  return '';
}

/**
 * Kas Sistemi 3D Modeli (`public/models/muscles.glb`):
 * - İsteğe bağlı (Lazy) yüklenir: kullanıcı Kas Sistemi katmanını ilk kez açtığında indirilir.
 * - ASLA kendi BoundingBox'ına göre ayrı ortalama/ölçekleme yapmaz;
 *   `skeleton.glb` ile birebir aynı ortak `modelTransform` (position, scale) grubu içinde çizilir.
 * - Unmount sırasında tüm BVH, geometri, klonlanmış materyal, doku ve DRACOLoader kaynaklarını temizler.
 */
export function MusclesModel() {
  const { invalidate } = useThree();
  const [loadedScene, setLoadedScene] = useState<THREE.Group | null>(null);
  const [labelAnchor, setLabelAnchor] = useState<FloatingLabelAnchor | null>(null);
  const groupRef = useRef<THREE.Group>(null);
  const indexedRef = useRef<IndexedMuscleMesh[]>([]);

  const musclesEverEnabled = useViewerStore((s) => s.musclesEverEnabled);
  const showMuscles = useViewerStore((s) => s.showMuscles);
  const modelTransform = useViewerStore((s) => s.modelTransform);
  const musclesOpacity = useViewerStore((s) => s.musclesOpacity);
  const showFascia = useViewerStore((s) => s.showFascia);
  const hiddenMeshNames = useViewerStore((s) => s.hiddenMeshNames);
  const selectedSystem = useViewerStore((s) => s.selectedSystem);
  const selectedMuscleId = useViewerStore((s) => s.selectedMuscleId);
  const selectedMeshName = useViewerStore((s) => s.selectedMeshName);
  const selectedPartLabel = useViewerStore((s) => s.selectedPartLabel);
  const selectedSide = useViewerStore((s) => s.selectedSide);
  const isIsolated = useViewerStore((s) => s.isIsolated);
  const nerveIsolatedMuscleIds = useViewerStore((s) => s.nerveIsolatedMuscleIds);
  const show3DLabel = useViewerStore((s) => s.show3DLabel);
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
  const hoveredPreviewMuscleId = useViewerStore((s) => s.hoveredPreviewMuscleId);
  const clinicalFocusSeq = useViewerStore((s) => s.clinicalFocusSeq);

  const setMusclesStatus = useViewerStore((s) => s.setMusclesStatus);
  const setMusclesLoadProgress = useViewerStore((s) => s.setMusclesLoadProgress);
  const setMusclesStats = useViewerStore((s) => s.setMusclesStats);
  const setMusclesErrorMessage = useViewerStore((s) => s.setMusclesErrorMessage);
  const focusOnBounds = useViewerStore((s) => s.focusOnBounds);

  const quizStage = useQuizStore((s) => s.stage);
  const quizConfig = useQuizStore((s) => s.config);
  const quizQuestions = useQuizStore((s) => s.questions);
  const quizIndex = useQuizStore((s) => s.currentIndex);
  const quizCurrentAnswer = useQuizStore((s) => s.currentAnswer);

  const isQuizActive = quizStage === 'active';
  const activeQuizQuestion = isQuizActive ? quizQuestions[quizIndex] : null;
  const isMuscleQuizActive = isQuizActive && activeQuizQuestion?.system === 'muscle';
  const effectiveVisible = showMuscles && (!isQuizActive || isMuscleQuizActive);

  // Kas katmanı veya klinik önizleme aktifken görünürlük güncelle
  const effectiveVisibleWithPreview =
    effectiveVisible ||
    (activeClinicalMode?.type === 'bone_io' && Boolean(hoveredPreviewMuscleId));
  useEffect(() => {
    if (!musclesEverEnabled) return;

    const abortController = new AbortController();
    let activeRoot: THREE.Group | null = null;
    let dracoLoader: DRACOLoader | null = null;
    let disposed = false;

    const run = async () => {
      setMusclesStatus('checking');
      setMusclesErrorMessage(null);
      setMusclesLoadProgress(0);

      const probe = await probeGlbAsset(MUSCLES_URL, abortController.signal);
      if (disposed) return;

      if (!probe.exists) {
        indexedRef.current = [];
        sceneRegistry.muscleMeshes = [];
        setLoadedScene(null);
        setMusclesStats(null);
        setMusclesStatus('missing');
        invalidate();
        return;
      }

      setMusclesStatus('loading');
      invalidate();

      dracoLoader = new DRACOLoader();
      dracoLoader.setDecoderPath(DRACO_PATH);
      dracoLoader.preload();

      const gltfLoader = new GLTFLoader();
      gltfLoader.setDRACOLoader(dracoLoader);

      gltfLoader.load(
        MUSCLES_URL,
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
          const indexed: IndexedMuscleMesh[] = [];
          let triangleCount = 0;

          root.traverse((node) => {
            if (!(node instanceof THREE.Mesh)) return;

            node.castShadow = false;
            node.receiveShadow = false;

            const originalUserName =
              typeof node.userData?.name === 'string' && node.userData.name.trim()
                ? node.userData.name.trim()
                : '';
            const safeName =
              originalUserName ||
              node.name?.trim() ||
              `Unnamed_Muscle_${meshNames.length + 1}`;

            node.userData.anatomyRawName = safeName;
            node.userData.anatomySystem = 'muscle';
            meshNames.push(safeName);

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

            const match = resolveMuscleMesh(safeName);
            const materials = snapshotAndCloneMaterials(
              node,
              [0.42, 0.72],
              match.category,
            );

            indexed.push({
              system: 'muscle',
              mesh: node,
              meshName: safeName,
              muscleId: match.muscleId,
              category: match.category,
              side: match.side,
              partLabel: match.displayPartName,
              materials,
            });
          });

          activeRoot = root;
          indexedRef.current = indexed;
          sceneRegistry.muscleMeshes = indexed;
          setLoadedScene(root);
          setMusclesStats({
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
          setMusclesLoadProgress(100);
          setMusclesStatus('loaded');
          invalidate();
        },
        (progressEvent) => {
          if (disposed) return;
          if (progressEvent.lengthComputable && progressEvent.total > 0) {
            setMusclesLoadProgress((progressEvent.loaded / progressEvent.total) * 100);
          } else if (probe.fileSizeBytes && probe.fileSizeBytes > 0) {
            setMusclesLoadProgress((progressEvent.loaded / probe.fileSizeBytes) * 100);
          }
        },
        (err) => {
          if (disposed) return;
          const message =
            err instanceof Error
              ? err.message
              : 'Kas modeli çözümlenirken bir hata oluştu.';
          setMusclesErrorMessage(`Kas modeli yüklenemedi: ${message}`);
          setMusclesStatus('error');
          invalidate();
        },
      );
    };

    void run();

    return () => {
      disposed = true;
      abortController.abort();
      indexedRef.current = [];
      sceneRegistry.muscleMeshes = [];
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
    musclesEverEnabled,
    invalidate,
    setMusclesErrorMessage,
    setMusclesLoadProgress,
    setMusclesStats,
    setMusclesStatus,
  ]);

  // 2) Kas görünürlüğü, fasya filtresi, gizleme, vurgulama, izolasyon, saydamlık ve 3D etiket
  useEffect(() => {
    const indexed = indexedRef.current;
    if (!loadedScene || indexed.length === 0) {
      setLabelAnchor(null);
      return;
    }

    if (!effectiveVisible) {
      setLabelAnchor(null);
      invalidate();
      return;
    }

    // Ortak grup matrisinin güncel olduğundan emin ol
    groupRef.current?.updateWorldMatrix(true, true);

    const hiddenSet = new Set(hiddenMeshNames);

    // A) KAS SINAVI GÖRSEL DURUMU
    if (isMuscleQuizActive && activeQuizQuestion) {
      setLabelAnchor(null);
      for (const item of indexed) {
        const isFasciaHidden = item.category === 'fascia';
        const isTarget = item.muscleId === activeQuizQuestion.targetId;
        const isPickedWrong = Boolean(
          quizCurrentAnswer &&
            quizCurrentAnswer.status === 'wrong' &&
            (quizCurrentAnswer.pickedMeshName
              ? item.meshName === quizCurrentAnswer.pickedMeshName
              : quizCurrentAnswer.pickedOptionId &&
                item.muscleId === quizCurrentAnswer.pickedOptionId),
        );
        const isHidden =
          isFasciaHidden ||
          (hiddenSet.has(item.meshName) && !(quizCurrentAnswer && isTarget));

        item.mesh.visible = !isHidden;
        if (isHidden) continue;

        for (const snap of item.materials) {
          const std = snap.material as THREE.MeshStandardMaterial;
          if (quizCurrentAnswer) {
            if (isTarget) {
              applyMaterialTint(snap, QUIZ_CORRECT_COLOR, 0.72, QUIZ_CORRECT_EMISSIVE, 0.65);
            } else if (isPickedWrong) {
              applyMaterialTint(snap, QUIZ_WRONG_COLOR, 0.74, QUIZ_WRONG_EMISSIVE, 0.62);
            } else {
              if (snap.color && 'color' in std && std.color instanceof THREE.Color) {
                std.color.copy(snap.color).lerp(DIM_TINT, 0.45);
              }
              if (snap.emissive && 'emissive' in std && std.emissive instanceof THREE.Color) {
                std.emissive.copy(snap.emissive);
                std.emissiveIntensity = snap.emissiveIntensity;
              }
              snap.material.opacity = snap.opacity;
              snap.material.transparent = snap.transparent;
              snap.material.depthWrite = snap.depthWrite;
            }
          } else if (quizConfig.mode !== 'find_on_3d') {
            if (isTarget) {
              applyMaterialTint(snap, QUIZ_PROMPT_COLOR, 0.72, QUIZ_PROMPT_EMISSIVE, 0.68);
            } else {
              if (snap.color && 'color' in std && std.color instanceof THREE.Color) {
                std.color.copy(snap.color).lerp(DIM_TINT, 0.4);
              }
              if (snap.emissive && 'emissive' in std && std.emissive instanceof THREE.Color) {
                std.emissive.copy(snap.emissive);
                std.emissiveIntensity = snap.emissiveIntensity;
              }
              snap.material.opacity = snap.opacity;
              snap.material.transparent = snap.transparent;
              snap.material.depthWrite = snap.depthWrite;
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

    const hasMuscleSelection =
      selectedSystem === 'muscle' &&
      Boolean(selectedMuscleId || selectedMeshName);
    const isBoneIsolated = isIsolated && selectedSystem === 'bone';
    const isJointIsolated = isIsolated && selectedSystem === 'joint';
    const isNerveWithMusclesIsolated =
      isIsolated &&
      selectedSystem === 'nerve' &&
      nerveIsolatedMuscleIds.length > 0;
    const isPlainNerveIsolated =
      isIsolated &&
      selectedSystem === 'nerve' &&
      nerveIsolatedMuscleIds.length === 0;
    const nerveMuscleSet = isNerveWithMusclesIsolated
      ? new Set(nerveIsolatedMuscleIds)
      : null;
    const isMuscleIsolated = isIsolated && hasMuscleSelection;
    const baseOpacity = musclesOpacity / 100;

    const selectedBox = new THREE.Box3();
    let selectedCount = 0;

    const selectedIdSet = new Set(selectedIds);
    const clinicalMuscleHighlightSet = new Set(
      activeClinicalMode?.muscleHighlightIds ?? [],
    );
    const isBoneIoPreview =
      activeClinicalMode?.type === 'bone_io' && Boolean(hoveredPreviewMuscleId);
    const dissectionRules = {
      hiddenIds,
      fadedIds,
      isolatedIds,
      keepSkeletonOnIsolate,
      musclePeelLevel,
    };

    for (const item of indexed) {
      const isUserHidden = hiddenSet.has(item.meshName);
      const isFasciaHidden = item.category === 'fascia' && !showFascia;
      const inRegion = isMuscleInRegionFocus(item.muscleId, activeRegionFocus);
      const isHoveredPreview = Boolean(
        isBoneIoPreview && item.muscleId === hoveredPreviewMuscleId,
      );
      const muscleDepth = item.muscleId
        ? MUSCLES_BY_ID[item.muscleId]?.depthLayer
        : undefined;
      const dissectionMode = isHoveredPreview
        ? 'visible'
        : evaluateDissectionVisibility(
            item.muscleId,
            'muscle',
            muscleDepth,
            dissectionRules,
          );

      const isMultiSelected = Boolean(item.muscleId && selectedIdSet.has(item.muscleId));
      const isClinicalCoral = Boolean(
        activeClinicalMode?.type === 'nerve_muscle' &&
          item.muscleId &&
          clinicalMuscleHighlightSet.has(item.muscleId),
      );
      const isSelected =
        isMultiSelected ||
        (hasMuscleSelection &&
          (selectedMeshName
            ? item.meshName === selectedMeshName
            : Boolean(selectedMuscleId && item.muscleId === selectedMuscleId)));

      const isInnervatedBySelectedNerve = Boolean(
        nerveMuscleSet && item.muscleId && nerveMuscleSet.has(item.muscleId),
      );

      // Kemik/eklem/yalın sinir izole edildiyse tüm kaslar gizlenir;
      // "Sinir + İlgili Kaslar" izole edildiyse yalnızca innerve edilen kaslar yarı saydam görünür;
      // Kemik I/O haritasında hover/seçili önizleme kası anlık yarı-opak belirir
      const visible =
        isHoveredPreview ||
        (dissectionMode !== 'hidden' &&
          inRegion &&
          !isUserHidden &&
          !isFasciaHidden &&
          !isBoneIsolated &&
          !isJointIsolated &&
          !isPlainNerveIsolated &&
          (!isNerveWithMusclesIsolated || isInnervatedBySelectedNerve) &&
          (!isMuscleIsolated || isSelected));

      item.mesh.visible = visible;
      if (!visible) continue;

      if (isSelected) {
        selectedBox.expandByObject(item.mesh);
        selectedCount += 1;
      }

      for (const snap of item.materials) {
        const std = snap.material as THREE.MeshStandardMaterial;

        if (isHoveredPreview) {
          applyMaterialTint(
            snap,
            PREVIEW_MUSCLE_COLOR,
            0.55,
            PREVIEW_MUSCLE_EMISSIVE,
            0.42,
          );
          snap.material.opacity = 0.62;
          snap.material.transparent = true;
          snap.material.depthWrite = false;
        } else if (dissectionMode === 'faded') {
          if (snap.color && 'color' in std && std.color instanceof THREE.Color) {
            std.color.copy(snap.color).lerp(DIM_TINT, 0.28);
          }
          if (snap.emissive && 'emissive' in std && std.emissive instanceof THREE.Color) {
            std.emissive.copy(snap.emissive);
            std.emissiveIntensity = 0;
          }
          snap.material.opacity = XRAY_OPACITY;
          snap.material.transparent = true;
          snap.material.depthWrite = false;
        } else if (isClinicalCoral) {
          applyMaterialTint(
            snap,
            CLINICAL_CORAL_COLOR,
            0.58,
            CLINICAL_CORAL_EMISSIVE,
            0.48,
          );
        } else if (isSelected) {
          applyMaterialTint(
            snap,
            MUSCLE_HIGHLIGHT_COLOR,
            0.62,
            MUSCLE_HIGHLIGHT_EMISSIVE,
            0.52,
          );
        } else {
          if (snap.color && 'color' in std && std.color instanceof THREE.Color) {
            if (hasMuscleSelection) {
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
            std.emissiveIntensity = snap.emissiveIntensity;
          }

          if (isNerveWithMusclesIsolated) {
            snap.material.opacity = 0.48;
            snap.material.transparent = true;
            snap.material.depthWrite = false;
          } else if (musclesOpacity < 100) {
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

    if (hasMuscleSelection && selectedCount > 0 && !selectedBox.isEmpty()) {
      const center = new THREE.Vector3();
      selectedBox.getCenter(center);

      const muscle = selectedMuscleId ? MUSCLES_BY_ID[selectedMuscleId] : null;
      const sideText = getSideShortTr(selectedSide);

      const title = muscle
        ? muscle.nameTr
        : selectedPartLabel || selectedMeshName || 'Seçili Kas';
      const subtitle =
        selectedMeshName && selectedPartLabel
          ? `${selectedPartLabel}${sideText ? ` · ${sideText}` : ''}`
          : muscle
            ? muscle.nameLa
            : '';

      setLabelAnchor({
        position: [center.x, selectedBox.max.y + 0.04, center.z],
        title,
        subtitle,
      });
    } else {
      setLabelAnchor(null);
    }

    invalidate();
  }, [
    loadedScene,
    effectiveVisible,
    modelTransform,
    hiddenMeshNames,
    activeRegionFocus,
    showFascia,
    musclesOpacity,
    selectedSystem,
    selectedMuscleId,
    selectedMeshName,
    selectedPartLabel,
    selectedSide,
    isIsolated,
    nerveIsolatedMuscleIds,
    isMuscleQuizActive,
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
    hoveredPreviewMuscleId,
    invalidate,
  ]);

  // 2b) Kas sınavı odaklanması
  useEffect(() => {
    if (
      !quizFocusRequest ||
      quizFocusRequest.system !== 'muscle' ||
      !loadedScene ||
      !effectiveVisible
    ) {
      return;
    }
    groupRef.current?.updateWorldMatrix(true, true);
    const matches = indexedRef.current.filter(
      (item) =>
        item.category !== 'fascia' && item.muscleId === quizFocusRequest.targetId,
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
    focusOnBounds([center.x, center.y, center.z], Math.max(maxSpan * 0.62, 0.16));
  }, [quizFocusRequest, loadedScene, effectiveVisible, focusOnBounds]);

  // 3b) Klinik mod değiştiğinde izole edilen tüm yapıların birleşik sınırlarına odaklan
  useEffect(() => {
    if (clinicalFocusSeq === 0 || !activeClinicalMode) return;
    const isolatedSet = isolatedIds ? new Set(isolatedIds) : null;
    if (!isolatedSet || isolatedSet.size === 0) return;

    const box = new THREE.Box3();
    for (const b of sceneRegistry.skeletonMeshes) {
      if (b.boneId && isolatedSet.has(b.boneId) && b.mesh.visible) {
        box.expandByObject(b.mesh);
      }
    }
    for (const m of sceneRegistry.muscleMeshes) {
      if (m.muscleId && isolatedSet.has(m.muscleId) && m.mesh.visible) {
        box.expandByObject(m.mesh);
      }
    }
    for (const j of sceneRegistry.jointMeshes) {
      if (j.jointId && isolatedSet.has(j.jointId) && j.mesh.visible) {
        box.expandByObject(j.mesh);
      }
    }
    for (const n of sceneRegistry.nerveMeshes) {
      if (n.nerveId && isolatedSet.has(n.nerveId) && n.mesh.visible) {
        box.expandByObject(n.mesh);
      }
    }
    if (box.isEmpty()) return;

    const center = new THREE.Vector3();
    const size = new THREE.Vector3();
    box.getCenter(center);
    box.getSize(size);
    const maxSpan = Math.max(size.x, size.y, size.z);
    focusOnBounds([center.x, center.y, center.z], Math.max(maxSpan * 0.62, 0.16));
  }, [clinicalFocusSeq, activeClinicalMode, isolatedIds, focusOnBounds]);

  // 3) Kas listeden seçildiğinde veya lazy-load yeni tamamlandığında kamerayı o kasa odakla
  useEffect(() => {
    if (
      focusRequestSeq === 0 ||
      !loadedScene ||
      !effectiveVisible ||
      selectedSystem !== 'muscle'
    ) {
      return;
    }

    groupRef.current?.updateWorldMatrix(true, true);
    const hiddenSet = new Set(useViewerStore.getState().hiddenMeshNames);

    const matchingMeshes = indexedRef.current.filter((item) => {
      if (hiddenSet.has(item.meshName)) return false;
      if (item.category === 'fascia' && !showFascia) return false;
      if (selectedMeshName) return item.meshName === selectedMeshName;
      if (selectedMuscleId) return item.muscleId === selectedMuscleId;
      return false;
    });

    if (matchingMeshes.length === 0) return;

    const box = new THREE.Box3();
    for (const item of matchingMeshes) {
      box.expandByObject(item.mesh);
    }
    if (box.isEmpty()) return;

    const center = new THREE.Vector3();
    const size = new THREE.Vector3();
    box.getCenter(center);
    box.getSize(size);

    const maxSpan = Math.max(size.x, size.y, size.z);
    focusOnBounds([center.x, center.y, center.z], Math.max(maxSpan * 0.58, 0.16));
  }, [
    focusRequestSeq,
    loadedScene,
    effectiveVisible,
    selectedSystem,
    selectedMuscleId,
    selectedMeshName,
    showFascia,
    focusOnBounds,
  ]);

  if (!loadedScene) {
    return null;
  }

  return (
    <>
      <group
        ref={groupRef}
        position={modelTransform.position}
        scale={modelTransform.scale}
        visible={effectiveVisibleWithPreview}
        name="muscles_system_group"
      >
        <primitive object={loadedScene} />
      </group>

      {effectiveVisible && show3DLabel && labelAnchor && (
        <Html
          position={labelAnchor.position}
          center
          zIndexRange={[5, 0]}
          style={{ pointerEvents: 'none' }}
        >
          <div className="pointer-events-none rounded-lg border border-sky-400/50 bg-slate-950/88 px-2.5 py-1 text-center whitespace-nowrap shadow-xl backdrop-blur-sm">
            <p className="text-[11px] font-semibold leading-tight text-sky-100">
              {labelAnchor.title}
            </p>
            {labelAnchor.subtitle && (
              <p className="text-[10px] leading-tight italic text-sky-300/90">
                {labelAnchor.subtitle}
              </p>
            )}
          </div>
        </Html>
      )}
    </>
  );
}
