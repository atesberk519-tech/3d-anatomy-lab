import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { useViewerStore } from '../store/useViewerStore';
import type { BoneSideAvailability } from '../store/useViewerStore';
import { useQuizStore } from '../store/useQuizStore';
import { BONES_BY_ID, doesBoneIdMatchSelection } from '../data/bones';
import { AUXILIARY_STRUCTURES, resolveMeshToBone } from '../data/meshMap';
import {
  getKeyPalpationLandmarks,
  getLandmarksForSelection,
  loadLandmarksOnce,
} from '../data/landmarks';
import {
  isBoneInRegionFocus,
  isLandmarkInRegionFocus,
} from '../data/regionFocus';
import {
  XRAY_OPACITY,
  evaluateDissectionVisibility,
} from '../utils/dissectionVisibility';
import { LandmarkPins } from './LandmarkPins';
import { buildGeometryBvh, ensureBvhPatched } from '../utils/bvhSetup';
import {
  applyMaterialTint,
  disposeObject3D,
  probeGlbAsset,
  sceneRegistry,
  snapshotAndCloneMaterials,
} from './sceneRegistry';
import type { IndexedBoneMesh } from './sceneRegistry';
import type { AnatomicalLandmark, AnatomicalSide } from '../types/anatomy';

ensureBvhPatched();

const MODEL_URL = '/models/skeleton.glb';
const DRACO_PATH = '/draco/';

const HIGHLIGHT_COLOR = new THREE.Color('#38bdf8');
const HIGHLIGHT_EMISSIVE = new THREE.Color('#0284c7');

const QUIZ_PROMPT_COLOR = new THREE.Color('#fbbf24');
const QUIZ_PROMPT_EMISSIVE = new THREE.Color('#d97706');
const QUIZ_CORRECT_COLOR = new THREE.Color('#4ade80');
const QUIZ_CORRECT_EMISSIVE = new THREE.Color('#15803d');
const QUIZ_WRONG_COLOR = new THREE.Color('#f87171');
const QUIZ_WRONG_EMISSIVE = new THREE.Color('#b91c1c');

const DIM_TINT = new THREE.Color('#334155');
const GHOST_OPACITY = 0.09;
const MUSCLE_ISOLATE_SKELETON_REF_OPACITY = 0.35;

interface FloatingLabelAnchor {
  position: [number, number, number];
  title: string;
  subtitle: string;
}

function createFaceTexture(
  label: string,
  subLabel: string,
  accentColor: string,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#182234';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 6;
    ctx.strokeRect(10, 10, 236, 236);
    ctx.fillStyle = accentColor;
    ctx.fillRect(24, 24, 208, 8);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '600 44px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 128, 120);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 20px system-ui, -apple-system, sans-serif';
    ctx.fillText(subLabel, 128, 170);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function CalibrationReferenceScene() {
  const { invalidate } = useThree();
  const [materials, setMaterials] = useState<THREE.MeshStandardMaterial[] | null>(null);

  useEffect(() => {
    const specs: Array<[string, string, string]> = [
      ['SOL', 'Lateral (+X)', '#38bdf8'],
      ['SAĞ', 'Lateral (-X)', '#38bdf8'],
      ['ÜST', 'Superior (+Y)', '#34d399'],
      ['ALT', 'Inferior (-Y)', '#34d399'],
      ['ÖN', 'Anterior (+Z)', '#f59e0b'],
      ['ARKA', 'Posterior (-Z)', '#94a3b8'],
    ];

    const createdTextures = specs.map(([label, sub, color]) =>
      createFaceTexture(label, sub, color),
    );
    const createdMaterials = createdTextures.map(
      (map) =>
        new THREE.MeshStandardMaterial({
          map,
          roughness: 0.65,
          metalness: 0.08,
        }),
    );

    setMaterials(createdMaterials);
    invalidate();

    return () => {
      for (const mat of createdMaterials) mat.dispose();
      for (const tex of createdTextures) tex.dispose();
    };
  }, [invalidate]);

  return (
    <group name="calibration_reference_scene">
      <axesHelper args={[1.15]} />
      {materials && (
        <mesh material={materials}>
          <boxGeometry args={[0.72, 0.72, 0.72]} />
        </mesh>
      )}
    </group>
  );
}

function AnatomicalFloorReference({ y }: { y: number }) {
  const polarArgs = useMemo(
    () => [0.85, 8, 4, 64, '#1e3a5f', '#17253b'] as const,
    [],
  );

  return (
    <group position={[0, y - 0.004, 0]} name="anatomical_floor_reference">
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 0]}>
        <circleGeometry args={[0.88, 64]} />
        <meshBasicMaterial color="#0b1526" transparent opacity={0.55} depthWrite={false} />
      </mesh>
      <polarGridHelper args={polarArgs} />
    </group>
  );
}

function getSideShortTr(side: AnatomicalSide | null): string {
  if (side === 'left') return 'Sol';
  if (side === 'right') return 'Sağ';
  return '';
}

export function SkeletonModel() {
  const { invalidate } = useThree();
  const [loadedScene, setLoadedScene] = useState<THREE.Group | null>(null);
  const [labelAnchor, setLabelAnchor] = useState<FloatingLabelAnchor | null>(null);
  const indexedMeshesRef = useRef<IndexedBoneMesh[]>([]);
  const pinsInstancedRef = useRef<THREE.InstancedMesh | null>(null);

  const modelStatus = useViewerStore((s) => s.modelStatus);
  const floorY = useViewerStore((s) => s.floorY);
  const modelTransform = useViewerStore((s) => s.modelTransform);
  const showSkeleton = useViewerStore((s) => s.showSkeleton);
  const showReferenceSkeletonOnMuscleIsolate = useViewerStore(
    (s) => s.showReferenceSkeletonOnMuscleIsolate,
  );
  const selectedSystem = useViewerStore((s) => s.selectedSystem);
  const selectedBoneId = useViewerStore((s) => s.selectedBoneId);
  const selectedAuxiliaryId = useViewerStore((s) => s.selectedAuxiliaryId);
  const selectedMeshName = useViewerStore((s) => s.selectedMeshName);
  const selectedPartLabel = useViewerStore((s) => s.selectedPartLabel);
  const selectedSide = useViewerStore((s) => s.selectedSide);
  const isIsolated = useViewerStore((s) => s.isIsolated);
  const skeletonOpacity = useViewerStore((s) => s.skeletonOpacity);
  const show3DLabel = useViewerStore((s) => s.show3DLabel);
  const focusRequestSeq = useViewerStore((s) => s.focusRequestSeq);
  const hiddenMeshNames = useViewerStore((s) => s.hiddenMeshNames);
  const quizFocusRequest = useViewerStore((s) => s.quizFocusRequest);
  const landmarks = useViewerStore((s) => s.landmarks);
  const showSelectedLandmarks = useViewerStore((s) => s.showSelectedLandmarks);
  const showAllLandmarkDetails = useViewerStore((s) => s.showAllLandmarkDetails);
  const palpationMode = useViewerStore((s) => s.palpationMode);
  const selectedLandmarkId = useViewerStore((s) => s.selectedLandmarkId);
  const landmarkFocusSeq = useViewerStore((s) => s.landmarkFocusSeq);
  const activeRegionFocus = useViewerStore((s) => s.activeRegionFocus);
  const regionFocusSeq = useViewerStore((s) => s.regionFocusSeq);
  const hiddenIds = useViewerStore((s) => s.hiddenIds);
  const fadedIds = useViewerStore((s) => s.fadedIds);
  const isolatedIds = useViewerStore((s) => s.isolatedIds);
  const keepSkeletonOnIsolate = useViewerStore((s) => s.keepSkeletonOnIsolate);
  const selectedIds = useViewerStore((s) => s.selectedIds);
  const musclePeelLevel = useViewerStore((s) => s.musclePeelLevel);

  const quizStage = useQuizStore((s) => s.stage);
  const quizConfig = useQuizStore((s) => s.config);
  const quizQuestions = useQuizStore((s) => s.questions);
  const quizIndex = useQuizStore((s) => s.currentIndex);
  const quizCurrentAnswer = useQuizStore((s) => s.currentAnswer);

  const setModelStatus = useViewerStore((s) => s.setModelStatus);
  const setLoadProgress = useViewerStore((s) => s.setLoadProgress);
  const setModelStats = useViewerStore((s) => s.setModelStats);
  const setErrorMessage = useViewerStore((s) => s.setErrorMessage);
  const setSceneFitRadius = useViewerStore((s) => s.setSceneFitRadius);
  const setFloorY = useViewerStore((s) => s.setFloorY);
  const setModelTransform = useViewerStore((s) => s.setModelTransform);
  const setAvailableBoneSides = useViewerStore((s) => s.setAvailableBoneSides);
  const setLandmarks = useViewerStore((s) => s.setLandmarks);
  const focusOnBounds = useViewerStore((s) => s.focusOnBounds);

  const isQuizActive = quizStage === 'active';
  const isMuscleIsolated = isIsolated && selectedSystem === 'muscle';
  const isNerveOrJointIsolated =
    isIsolated && (selectedSystem === 'nerve' || selectedSystem === 'joint');
  const effectiveSkeletonVisible =
    isQuizActive ||
    showSkeleton ||
    (isMuscleIsolated && showReferenceSkeletonOnMuscleIsolate) ||
    isNerveOrJointIsolated;

  // Palpasyon pinleri yalnızca İskelet görünürken ve sınav dışındayken aktiftir
  const visibleLandmarks = useMemo<AnatomicalLandmark[]>(() => {
    if (
      isQuizActive ||
      !showSkeleton ||
      isMuscleIsolated ||
      modelStatus !== 'loaded' ||
      landmarks.length === 0
    ) {
      return [];
    }
    if (palpationMode) {
      return getKeyPalpationLandmarks(landmarks, hiddenMeshNames).filter((lm) =>
        isLandmarkInRegionFocus(lm, activeRegionFocus),
      );
    }
    if (!showSelectedLandmarks || selectedSystem !== 'bone') {
      return [];
    }
    return getLandmarksForSelection(landmarks, {
      selectedMeshName,
      selectedBoneId,
      selectedAuxiliaryId,
      hiddenMeshNames,
      keyOnly: !showAllLandmarkDetails,
    }).filter((lm) => isLandmarkInRegionFocus(lm, activeRegionFocus));
  }, [
    isQuizActive,
    showSkeleton,
    isMuscleIsolated,
    modelStatus,
    landmarks,
    palpationMode,
    showSelectedLandmarks,
    showAllLandmarkDetails,
    selectedSystem,
    selectedMeshName,
    selectedBoneId,
    selectedAuxiliaryId,
    hiddenMeshNames,
    activeRegionFocus,
  ]);

  // Birleşik raycaster için güncel pin referanslarını paylaş
  useEffect(() => {
    sceneRegistry.visibleLandmarks = visibleLandmarks;
    sceneRegistry.pinsInstancedMesh =
      visibleLandmarks.length > 0 ? pinsInstancedRef.current : null;
  }, [visibleLandmarks]);

  // landmarks.json verisini bir kez yükle
  useEffect(() => {
    let active = true;
    void loadLandmarksOnce().then((loaded) => {
      if (active && loaded.length > 0) {
        setLandmarks(loaded);
      }
    });
    return () => {
      active = false;
    };
  }, [setLandmarks]);

  // 1) İskelet modeli yükleme, ortak modelTransform hesaplama ve BVH kurulumu
  useEffect(() => {
    const abortController = new AbortController();
    let activeRoot: THREE.Group | null = null;
    let dracoLoader: DRACOLoader | null = null;
    let disposed = false;

    const run = async () => {
      setModelStatus('checking');
      setErrorMessage(null);
      setLoadProgress(0);

      const probe = await probeGlbAsset(MODEL_URL, abortController.signal);
      if (disposed) return;

      if (!probe.exists) {
        indexedMeshesRef.current = [];
        sceneRegistry.skeletonMeshes = [];
        setLoadedScene(null);
        setModelStats(null);
        setAvailableBoneSides({});
        setSceneFitRadius(0.95);
        setFloorY(-0.95);
        setModelStatus('missing');
        invalidate();
        return;
      }

      setModelStatus('loading');
      invalidate();

      dracoLoader = new DRACOLoader();
      dracoLoader.setDecoderPath(DRACO_PATH);
      dracoLoader.preload();

      const gltfLoader = new GLTFLoader();
      gltfLoader.setDRACOLoader(dracoLoader);

      gltfLoader.load(
        MODEL_URL,
        (gltf) => {
          if (disposed) {
            disposeObject3D(gltf.scene);
            return;
          }

          const root = gltf.scene;

          const initialBox = new THREE.Box3().setFromObject(root);
          const initialSize = new THREE.Vector3();
          initialBox.getSize(initialSize);

          const maxDim = Math.max(initialSize.x, initialSize.y, initialSize.z);
          if (maxDim > 0) {
            const targetHeight = 2.1;
            root.scale.setScalar(targetHeight / maxDim);
          }

          root.updateMatrixWorld(true);
          const fittedBox = new THREE.Box3().setFromObject(root);
          const fittedCenter = new THREE.Vector3();
          fittedBox.getCenter(fittedCenter);

          root.position.sub(fittedCenter);
          root.updateMatrixWorld(true);

          const finalBox = new THREE.Box3().setFromObject(root);
          const finalSize = new THREE.Vector3();
          finalBox.getSize(finalSize);

          const meshNames: string[] = [];
          const indexed: IndexedBoneMesh[] = [];
          const sideMap: Record<string, BoneSideAvailability> = {};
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
              `Unnamed_Mesh_${meshNames.length + 1}`;

            node.userData.anatomyRawName = safeName;
            node.userData.anatomySystem = 'bone';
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

            const match = resolveMeshToBone(safeName);
            const lowerName = safeName.toLowerCase();
            const isCartilage =
              lowerName.includes('cartilage') ||
              lowerName.includes('disc') ||
              match.auxiliaryId === 'laryngeal_cartilages';
            const isTooth =
              match.auxiliaryId === 'upper_teeth' ||
              match.auxiliaryId === 'lower_teeth' ||
              /\b(incisor|canine|premolar|molar|tooth|teeth)\b/i.test(lowerName);
            const proceduralKind = isTooth
              ? 'tooth'
              : isCartilage
                ? 'cartilage'
                : 'bone';
            const materials = snapshotAndCloneMaterials(
              node,
              [0.45, 0.75],
              proceduralKind,
            );

            if (match.boneId) {
              const entry = sideMap[match.boneId] ?? {
                left: false,
                right: false,
                any: false,
              };
              entry.any = true;
              if (match.side === 'left') entry.left = true;
              if (match.side === 'right') entry.right = true;
              sideMap[match.boneId] = entry;
            }

            indexed.push({
              system: 'bone',
              mesh: node,
              meshName: safeName,
              boneId: match.boneId,
              auxiliaryId: match.auxiliaryId,
              side: match.side,
              partLabel: match.displayPartName,
              materials,
            });
          });

          activeRoot = root;
          indexedMeshesRef.current = indexed;
          sceneRegistry.skeletonMeshes = indexed;
          setModelTransform({
            position: [root.position.x, root.position.y, root.position.z],
            scale: root.scale.x,
          });
          setLoadedScene(root);
          setAvailableBoneSides(sideMap);
          setModelStats({
            meshCount: meshNames.length,
            triangleCount,
            meshNames,
            boundingSize: [
              Number(initialSize.x.toFixed(3)),
              Number(initialSize.y.toFixed(3)),
              Number(initialSize.z.toFixed(3)),
            ],
            fileSizeBytes: probe.fileSizeBytes,
          });
          setFloorY(finalBox.min.y);
          setSceneFitRadius(Math.max(finalSize.y / 2, 0.5));
          setLoadProgress(100);
          setModelStatus('loaded');
          invalidate();
        },
        (progressEvent) => {
          if (disposed) return;
          if (progressEvent.lengthComputable && progressEvent.total > 0) {
            setLoadProgress((progressEvent.loaded / progressEvent.total) * 100);
          } else if (probe.fileSizeBytes && probe.fileSizeBytes > 0) {
            setLoadProgress((progressEvent.loaded / probe.fileSizeBytes) * 100);
          }
        },
        (err) => {
          if (disposed) return;
          const message =
            err instanceof Error
              ? err.message
              : 'İskelet modeli çözümlenirken bir hata oluştu.';
          setErrorMessage(`Model yüklenemedi: ${message}`);
          setModelStatus('error');
          invalidate();
        },
      );
    };

    void run();

    return () => {
      disposed = true;
      abortController.abort();
      indexedMeshesRef.current = [];
      sceneRegistry.skeletonMeshes = [];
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
    invalidate,
    setAvailableBoneSides,
    setErrorMessage,
    setFloorY,
    setLoadProgress,
    setModelStats,
    setModelStatus,
    setModelTransform,
    setSceneFitRadius,
  ]);

  // 2) Görünürlük, gizleme, sınav renkleri, vurgulama, hayalet/referans izolasyon ve 3D etiket
  useEffect(() => {
    const indexed = indexedMeshesRef.current;
    if (indexed.length === 0) {
      setLabelAnchor(null);
      return;
    }

    const hiddenSet = new Set(hiddenMeshNames);
    const baseOpacity = skeletonOpacity / 100;

    // A) SINAV MODU GÖRSEL DURUMU
    if (isQuizActive) {
      setLabelAnchor(null);
      const question = quizQuestions[quizIndex];
      const isBoneQuizQuestion = question?.system === 'bone';

      for (const item of indexed) {
        const isTargetMesh = Boolean(
          isBoneQuizQuestion &&
            question &&
            doesBoneIdMatchSelection(item.boneId, question.targetId) &&
            (question.targetSide === null || item.side === question.targetSide),
        );

        const isPickedWrongMesh = Boolean(
          isBoneQuizQuestion &&
            quizCurrentAnswer &&
            quizCurrentAnswer.status === 'wrong' &&
            (quizCurrentAnswer.pickedMeshName
              ? item.meshName === quizCurrentAnswer.pickedMeshName
              : quizCurrentAnswer.pickedOptionId &&
                doesBoneIdMatchSelection(
                  item.boneId,
                  quizCurrentAnswer.pickedOptionId,
                )),
        );

        const isHidden =
          hiddenSet.has(item.meshName) && !(quizCurrentAnswer && isTargetMesh);

        item.mesh.visible = !isHidden;
        if (isHidden) continue;

        for (const snap of item.materials) {
          const std = snap.material as THREE.MeshStandardMaterial;

          if (!isBoneQuizQuestion) {
            // Kas, bağ veya sinir sorusunda iskelet belirlenen referans opaklıkta kalır
            if (snap.color && 'color' in std && std.color instanceof THREE.Color) {
              std.color.copy(snap.color);
            }
            if (
              snap.emissive &&
              'emissive' in std &&
              std.emissive instanceof THREE.Color
            ) {
              std.emissive.copy(snap.emissive);
              std.emissiveIntensity = snap.emissiveIntensity;
            }
            if (skeletonOpacity < 100) {
              snap.material.opacity = baseOpacity;
              snap.material.transparent = true;
              snap.material.depthWrite = baseOpacity > 0.85;
            } else {
              snap.material.opacity = snap.opacity;
              snap.material.transparent = snap.transparent;
              snap.material.depthWrite = snap.depthWrite;
            }
          } else if (quizCurrentAnswer) {
            if (isTargetMesh) {
              applyMaterialTint(
                snap,
                QUIZ_CORRECT_COLOR,
                0.72,
                QUIZ_CORRECT_EMISSIVE,
                0.62,
              );
            } else if (isPickedWrongMesh) {
              applyMaterialTint(
                snap,
                QUIZ_WRONG_COLOR,
                0.74,
                QUIZ_WRONG_EMISSIVE,
                0.62,
              );
            } else {
              if (snap.color && 'color' in std && std.color instanceof THREE.Color) {
                std.color.copy(snap.color).lerp(DIM_TINT, 0.42);
              }
              if (
                snap.emissive &&
                'emissive' in std &&
                std.emissive instanceof THREE.Color
              ) {
                std.emissive.copy(snap.emissive);
                std.emissiveIntensity = snap.emissiveIntensity;
              }
              snap.material.opacity = snap.opacity;
              snap.material.transparent = snap.transparent;
              snap.material.depthWrite = snap.depthWrite;
            }
          } else if (quizConfig.mode !== 'find_on_3d') {
            if (isTargetMesh) {
              applyMaterialTint(
                snap,
                QUIZ_PROMPT_COLOR,
                0.72,
                QUIZ_PROMPT_EMISSIVE,
                0.62,
              );
            } else {
              if (snap.color && 'color' in std && std.color instanceof THREE.Color) {
                std.color.copy(snap.color).lerp(DIM_TINT, 0.35);
              }
              if (
                snap.emissive &&
                'emissive' in std &&
                std.emissive instanceof THREE.Color
              ) {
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
            if (
              snap.emissive &&
              'emissive' in std &&
              std.emissive instanceof THREE.Color
            ) {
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

    if (!effectiveSkeletonVisible) {
      setLabelAnchor(null);
      invalidate();
      return;
    }

    // B) NORMAL LABORATUVAR GÖRSEL DURUMU
    const hasBoneSelection =
      selectedSystem === 'bone' &&
      Boolean(selectedBoneId || selectedMeshName || selectedAuxiliaryId);
    const isBoneIsolated = isIsolated && hasBoneSelection;
    const selectedBox = new THREE.Box3();
    let selectedCount = 0;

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
        item.boneId,
        'bone',
        undefined,
        dissectionRules,
      );
      const isHidden =
        dissectionMode === 'hidden' ||
        hiddenSet.has(item.meshName) ||
        !isBoneInRegionFocus(item.boneId, item.auxiliaryId, activeRegionFocus);
      item.mesh.visible = !isHidden;
      if (isHidden) continue;

      const isMultiSelected = Boolean(item.boneId && selectedIdSet.has(item.boneId));
      const isSelected =
        isMultiSelected ||
        (hasBoneSelection &&
          (selectedMeshName
            ? item.meshName === selectedMeshName
            : selectedBoneId
              ? doesBoneIdMatchSelection(item.boneId, selectedBoneId)
              : Boolean(selectedAuxiliaryId && item.auxiliaryId === selectedAuxiliaryId)));

      if (isSelected) {
        selectedBox.expandByObject(item.mesh);
        selectedCount += 1;
      }

      for (const snap of item.materials) {
        const std = snap.material as THREE.MeshStandardMaterial;

        if (dissectionMode === 'faded' || dissectionMode === 'ref_skeleton') {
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
          applyMaterialTint(snap, HIGHLIGHT_COLOR, 0.68, HIGHLIGHT_EMISSIVE, 0.58);
        } else if (isMuscleIsolated || isNerveOrJointIsolated) {
          // Kas, sinir veya eklem izole edildiğinde referans iskelet hafif saydam kalır
          if (snap.color && 'color' in std && std.color instanceof THREE.Color) {
            std.color.copy(snap.color);
          }
          if (
            snap.emissive &&
            'emissive' in std &&
            std.emissive instanceof THREE.Color
          ) {
            std.emissive.copy(snap.emissive);
            std.emissiveIntensity = snap.emissiveIntensity;
          }
          snap.material.opacity = MUSCLE_ISOLATE_SKELETON_REF_OPACITY;
          snap.material.transparent = true;
          snap.material.depthWrite = false;
        } else if (isBoneIsolated) {
          if (snap.color && 'color' in std && std.color instanceof THREE.Color) {
            std.color.copy(snap.color).lerp(DIM_TINT, 0.5);
          }
          if (
            snap.emissive &&
            'emissive' in std &&
            std.emissive instanceof THREE.Color
          ) {
            std.emissive.copy(snap.emissive);
            std.emissiveIntensity = snap.emissiveIntensity;
          }
          snap.material.opacity = GHOST_OPACITY;
          snap.material.transparent = true;
          snap.material.depthWrite = false;
        } else {
          if (snap.color && 'color' in std && std.color instanceof THREE.Color) {
            if (hasBoneSelection) {
              std.color.copy(snap.color).lerp(DIM_TINT, 0.34);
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

          if (skeletonOpacity < 100) {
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

    if (hasBoneSelection && selectedCount > 0 && !selectedBox.isEmpty()) {
      const center = new THREE.Vector3();
      selectedBox.getCenter(center);

      const bone = selectedBoneId ? BONES_BY_ID[selectedBoneId] : null;
      const aux = selectedAuxiliaryId ? AUXILIARY_STRUCTURES[selectedAuxiliaryId] : null;
      const sideText = getSideShortTr(selectedSide);

      const title = bone
        ? bone.nameTr
        : aux
          ? aux.nameTr
          : selectedPartLabel || selectedMeshName || 'Seçili Yapı';
      const subtitle =
        selectedMeshName && selectedPartLabel
          ? `${selectedPartLabel}${sideText ? ` · ${sideText}` : ''}`
          : bone
            ? bone.nameLa
            : aux
              ? aux.nameLa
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
    effectiveSkeletonVisible,
    isMuscleIsolated,
    isNerveOrJointIsolated,
    hiddenMeshNames,
    activeRegionFocus,
    selectedSystem,
    selectedBoneId,
    selectedAuxiliaryId,
    selectedMeshName,
    selectedPartLabel,
    selectedSide,
    isIsolated,
    skeletonOpacity,
    isQuizActive,
    quizConfig.mode,
    quizQuestions,
    quizIndex,
    quizCurrentAnswer,
    hiddenIds,
    fadedIds,
    isolatedIds,
    keepSkeletonOnIsolate,
    selectedIds,
    musclePeelLevel,
    invalidate,
  ]);

  // 3) Kemik odaklanması
  useEffect(() => {
    if (
      focusRequestSeq === 0 ||
      !loadedScene ||
      selectedSystem !== 'bone'
    ) {
      return;
    }

    const hiddenSet = new Set(useViewerStore.getState().hiddenMeshNames);
    const matchingMeshes = indexedMeshesRef.current.filter((item) => {
      if (hiddenSet.has(item.meshName)) return false;
      if (selectedMeshName) return item.meshName === selectedMeshName;
      if (selectedBoneId) return doesBoneIdMatchSelection(item.boneId, selectedBoneId);
      if (selectedAuxiliaryId) return item.auxiliaryId === selectedAuxiliaryId;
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
    focusOnBounds([center.x, center.y, center.z], Math.max(maxSpan * 0.56, 0.13));
  }, [
    focusRequestSeq,
    loadedScene,
    selectedSystem,
    selectedBoneId,
    selectedAuxiliaryId,
    selectedMeshName,
    focusOnBounds,
  ]);

  // 4) Sınav odaklanması (Kemik soruları)
  useEffect(() => {
    if (!quizFocusRequest || quizFocusRequest.system !== 'bone' || !loadedScene) return;

    const matchingMeshes = indexedMeshesRef.current.filter((item) => {
      if (!doesBoneIdMatchSelection(item.boneId, quizFocusRequest.targetId)) return false;
      if (quizFocusRequest.side !== null && item.side !== quizFocusRequest.side) {
        return false;
      }
      return true;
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
    focusOnBounds([center.x, center.y, center.z], Math.max(maxSpan * 0.62, 0.16));
  }, [quizFocusRequest, loadedScene, focusOnBounds]);

  // 4b) Bölgesel Odak Modu kamera çerçevelemesi
  useEffect(() => {
    if (regionFocusSeq === 0 || activeRegionFocus === 'all' || !loadedScene) return;

    const hiddenSet = new Set(useViewerStore.getState().hiddenMeshNames);
    const matching = indexedMeshesRef.current.filter(
      (item) =>
        !hiddenSet.has(item.meshName) &&
        isBoneInRegionFocus(item.boneId, item.auxiliaryId, activeRegionFocus),
    );
    if (matching.length === 0) return;

    const box = new THREE.Box3();
    for (const item of matching) box.expandByObject(item.mesh);
    if (box.isEmpty()) return;

    const center = new THREE.Vector3();
    const size = new THREE.Vector3();
    box.getCenter(center);
    box.getSize(size);

    const maxSpan = Math.max(size.x, size.y, size.z);
    focusOnBounds([center.x, center.y, center.z], Math.max(maxSpan * 0.56, 0.22));
  }, [regionFocusSeq, activeRegionFocus, loadedScene, focusOnBounds]);

  // 5) Seçili 3D çıkıntı (landmark) noktasına odaklanma
  useEffect(() => {
    if (landmarkFocusSeq === 0 || !loadedScene || !selectedLandmarkId) return;

    const lm = landmarks.find((item) => item.id === selectedLandmarkId);
    if (!lm) return;

    const [px, py, pz] = modelTransform.position;
    const s = modelTransform.scale;
    focusOnBounds(
      [lm.position[0] * s + px, lm.position[1] * s + py, lm.position[2] * s + pz],
      0.13,
    );
  }, [
    landmarkFocusSeq,
    loadedScene,
    selectedLandmarkId,
    landmarks,
    modelTransform,
    focusOnBounds,
  ]);

  return (
    <>
      <AnatomicalFloorReference y={floorY} />

      {modelStatus === 'loaded' && loadedScene && (
        <>
          <group visible={effectiveSkeletonVisible} name="skeleton_system_group">
            <primitive object={loadedScene} />
          </group>

          <LandmarkPins
            visibleLandmarks={visibleLandmarks}
            isPalpationMode={palpationMode}
            modelPosition={modelTransform.position}
            modelScale={modelTransform.scale}
            instancedRef={pinsInstancedRef}
          />

          {effectiveSkeletonVisible &&
            !isQuizActive &&
            show3DLabel &&
            !selectedLandmarkId &&
            labelAnchor && (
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
      )}

      {modelStatus === 'missing' && <CalibrationReferenceScene />}
    </>
  );
}
