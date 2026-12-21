import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { useViewerStore } from '../store/useViewerStore';
import { useQuizStore } from '../store/useQuizStore';
import {
  resolveInsertionMesh,
  summarizeInsertionMapping,
} from '../data/insertionMap';
import { isMuscleInRegionFocus } from '../data/regionFocus';
import { MUSCLES_BY_ID } from '../data/muscles';
import { evaluateDissectionVisibility, XRAY_OPACITY } from '../utils/dissectionVisibility';
import { buildGeometryBvh, ensureBvhPatched } from '../utils/bvhSetup';
import {
  applyMaterialTint,
  disposeObject3D,
  probeGlbAsset,
  sceneRegistry,
} from './sceneRegistry';
import type {
  IndexedInsertionMesh,
  OriginalMaterialSnapshot,
} from './sceneRegistry';
import type { InsertionAttachmentType } from '../types/anatomy';

ensureBvhPatched();

const INSERTIONS_URL = '/models/insertions.glb';
const DRACO_PATH = '/draco/';

const ORIGIN_COLOR = new THREE.Color('#dc2626');
const ORIGIN_EMISSIVE = new THREE.Color('#7f1d1d');
const INSERTION_COLOR = new THREE.Color('#2563eb');
const INSERTION_EMISSIVE = new THREE.Color('#1e3a8a');
const UNKNOWN_COLOR = new THREE.Color('#9333ea');
const UNKNOWN_EMISSIVE = new THREE.Color('#581c87');

const SELECTED_ORIGIN_COLOR = new THREE.Color('#f87171');
const SELECTED_ORIGIN_EMISSIVE = new THREE.Color('#ef4444');
const SELECTED_INSERTION_COLOR = new THREE.Color('#60a5fa');
const SELECTED_INSERTION_EMISSIVE = new THREE.Color('#3b82f6');
const DIM_TINT = new THREE.Color('#334155');

function createOffsetInsertionMaterials(
  mesh: THREE.Mesh,
  attachmentType: InsertionAttachmentType,
): OriginalMaterialSnapshot[] {
  const rawMaterials = Array.isArray(mesh.material)
    ? mesh.material
    : [mesh.material];

  const baseColor =
    attachmentType === 'origin'
      ? ORIGIN_COLOR
      : attachmentType === 'insertion'
        ? INSERTION_COLOR
        : UNKNOWN_COLOR;
  const baseEmissive =
    attachmentType === 'origin'
      ? ORIGIN_EMISSIVE
      : attachmentType === 'insertion'
        ? INSERTION_EMISSIVE
        : UNKNOWN_EMISSIVE;

  const clonedMaterials = rawMaterials.map(() => {
    const mat = new THREE.MeshStandardMaterial({
      color: baseColor.clone(),
      emissive: baseEmissive.clone(),
      emissiveIntensity: 0.18,
      roughness: 0.45,
      metalness: 0.04,
      side: THREE.DoubleSide,
      // KRİTİK Z-FIGHTING KORUMASI: kemik yüzeyine yapışık izlerde titremeyi önler
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
      depthWrite: true,
    });
    return mat;
  });

  mesh.material = Array.isArray(mesh.material)
    ? clonedMaterials
    : clonedMaterials[0];

  return clonedMaterials.map((mat) => ({
    material: mat,
    color: mat.color.clone(),
    emissive: mat.emissive.clone(),
    emissiveIntensity: mat.emissiveIntensity,
    opacity: mat.opacity,
    transparent: mat.transparent,
    depthWrite: mat.depthWrite,
  }));
}

/**
 * 3D Origo / Insertio Kas Tutunma İzleri Katmanı (`public/models/insertions.glb`):
 * - İsteğe bağlı (Lazy) yüklenir; varsayılan olarak kapalı başlar.
 * - `skeleton.glb` ve `muscles.glb` ile birebir aynı ortak `modelTransform` grubunda çizilir.
 * - Z-fighting koruması (`polygonOffset: true, factor: -2, units: -2`) tüm materyallerde aktiftir.
 * - Bağlama duyarlı akıllı gösterim: bir kas seçiliyse (ve "Tümü" açık değilse) yalnızca o kasın
 *   Origo (kırmızı) ve Insertio (mavi) izlerini gösterir; kas seçili değilse tüm iskelet izlerini açar.
 * - Pratik Sınav aktifken otomatik gizlenir.
 */
export function InsertionsModel() {
  const { invalidate } = useThree();
  const [loadedScene, setLoadedScene] = useState<THREE.Group | null>(null);
  const groupRef = useRef<THREE.Group>(null);
  const indexedRef = useRef<IndexedInsertionMesh[]>([]);

  const insertionsEverEnabled = useViewerStore((s) => s.insertionsEverEnabled);
  const showInsertions = useViewerStore((s) => s.showInsertions);
  const showAllInsertions = useViewerStore((s) => s.showAllInsertions);
  const focusedInsertionMuscleId = useViewerStore(
    (s) => s.focusedInsertionMuscleId,
  );
  const modelTransform = useViewerStore((s) => s.modelTransform);
  const hiddenMeshNames = useViewerStore((s) => s.hiddenMeshNames);
  const selectedSystem = useViewerStore((s) => s.selectedSystem);
  const selectedMuscleId = useViewerStore((s) => s.selectedMuscleId);
  const selectedMeshName = useViewerStore((s) => s.selectedMeshName);
  const isIsolated = useViewerStore((s) => s.isIsolated);
  const hiddenIds = useViewerStore((s) => s.hiddenIds);
  const fadedIds = useViewerStore((s) => s.fadedIds);
  const isolatedIds = useViewerStore((s) => s.isolatedIds);
  const keepSkeletonOnIsolate = useViewerStore((s) => s.keepSkeletonOnIsolate);
  const musclePeelLevel = useViewerStore((s) => s.musclePeelLevel);
  const activeClinicalMode = useViewerStore((s) => s.activeClinicalMode);
  const setBoneIoMatchedPatchCount = useViewerStore(
    (s) => s.setBoneIoMatchedPatchCount,
  );
  const focusRequestSeq = useViewerStore((s) => s.focusRequestSeq);
  const activeRegionFocus = useViewerStore((s) => s.activeRegionFocus);

  const setInsertionsStatus = useViewerStore((s) => s.setInsertionsStatus);
  const setInsertionsLoadProgress = useViewerStore(
    (s) => s.setInsertionsLoadProgress,
  );
  const setInsertionsStats = useViewerStore((s) => s.setInsertionsStats);
  const setInsertionsSummary = useViewerStore((s) => s.setInsertionsSummary);
  const setInsertionsErrorMessage = useViewerStore(
    (s) => s.setInsertionsErrorMessage,
  );
  const focusOnBounds = useViewerStore((s) => s.focusOnBounds);

  const quizStage = useQuizStore((s) => s.stage);
  const isQuizActive = quizStage === 'active';
  const effectiveVisible = showInsertions && !isQuizActive;

  // 1) Lazy-load `/models/insertions.glb`
  useEffect(() => {
    if (!insertionsEverEnabled) return;

    const abortController = new AbortController();
    let activeRoot: THREE.Group | null = null;
    let dracoLoader: DRACOLoader | null = null;
    let disposed = false;

    const run = async () => {
      setInsertionsStatus('checking');
      setInsertionsErrorMessage(null);
      setInsertionsLoadProgress(0);

      const probe = await probeGlbAsset(INSERTIONS_URL, abortController.signal);
      if (disposed) return;

      if (!probe.exists) {
        indexedRef.current = [];
        sceneRegistry.insertionMeshes = [];
        setLoadedScene(null);
        setInsertionsStats(null);
        setInsertionsSummary(null);
        setInsertionsStatus('missing');
        invalidate();
        return;
      }

      setInsertionsStatus('loading');
      invalidate();

      dracoLoader = new DRACOLoader();
      dracoLoader.setDecoderPath(DRACO_PATH);
      dracoLoader.preload();

      const gltfLoader = new GLTFLoader();
      gltfLoader.setDRACOLoader(dracoLoader);

      gltfLoader.load(
        INSERTIONS_URL,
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
          const indexed: IndexedInsertionMesh[] = [];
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
              `Unnamed_Insertion_${meshNames.length + 1}`;

            const firstMat = Array.isArray(node.material)
              ? node.material[0]
              : node.material;
            const rawMatName =
              firstMat && typeof firstMat.name === 'string' ? firstMat.name : '';

            node.userData.anatomyRawName = safeName;
            node.userData.anatomySystem = 'insertion';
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

            const match = resolveInsertionMesh(safeName, rawMatName);
            const materials = createOffsetInsertionMaterials(
              node,
              match.attachmentType,
            );

            indexed.push({
              system: 'insertion',
              mesh: node,
              meshName: safeName,
              muscleId: match.muscleId,
              attachmentType: match.attachmentType,
              side: match.side,
              displayMuscleName: match.displayMuscleName,
              materials,
            });
          });

          activeRoot = root;
          indexedRef.current = indexed;
          sceneRegistry.insertionMeshes = indexed;
          setLoadedScene(root);
          setInsertionsStats({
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
          setInsertionsSummary(summarizeInsertionMapping(summaryInputs));
          setInsertionsLoadProgress(100);
          setInsertionsStatus('loaded');
          invalidate();
        },
        (progressEvent) => {
          if (disposed) return;
          if (progressEvent.lengthComputable && progressEvent.total > 0) {
            setInsertionsLoadProgress(
              (progressEvent.loaded / progressEvent.total) * 100,
            );
          } else if (probe.fileSizeBytes && probe.fileSizeBytes > 0) {
            setInsertionsLoadProgress(
              (progressEvent.loaded / probe.fileSizeBytes) * 100,
            );
          }
        },
        (err) => {
          if (disposed) return;
          const message =
            err instanceof Error
              ? err.message
              : 'Origo/Insertio modeli çözümlenirken bir hata oluştu.';
          setInsertionsErrorMessage(`Tutunma izleri yüklenemedi: ${message}`);
          setInsertionsStatus('error');
          invalidate();
        },
      );
    };

    void run();

    return () => {
      disposed = true;
      abortController.abort();
      indexedRef.current = [];
      sceneRegistry.insertionMeshes = [];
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
    insertionsEverEnabled,
    invalidate,
    setInsertionsErrorMessage,
    setInsertionsLoadProgress,
    setInsertionsStats,
    setInsertionsStatus,
    setInsertionsSummary,
  ]);

  // 2) Bağlama duyarlı akıllı görünürlük ve vurgulama
  useEffect(() => {
    const indexed = indexedRef.current;
    if (!loadedScene || indexed.length === 0) return;

    if (!effectiveVisible) {
      invalidate();
      return;
    }

    const hiddenSet = new Set(hiddenMeshNames);

    // Eğer bir kas seçiliyse (veya "Tutunma İzlerini Kemikte Gör" ile odaklanıldıysa)
    // ve kullanıcı "Tüm İzler" modunu özellikle açmadıysa, yalnızca o kasın izlerini göster
    const activeMuscleFilter =
      !showAllInsertions &&
      (focusedInsertionMuscleId ||
        (selectedSystem === 'muscle' ? selectedMuscleId : null));

    const isInsertionSelected =
      selectedSystem === 'insertion' && Boolean(selectedMeshName);
    const isBoneIsolated = isIsolated && selectedSystem === 'bone';

    const isBoneIoMode =
      activeClinicalMode?.type === 'bone_io' &&
      Boolean(activeClinicalMode.boneIoBoneId);
    const boneIoBoneId = isBoneIoMode ? activeClinicalMode!.boneIoBoneId! : null;

    let boneIoBox: THREE.Box3 | null = null;
    if (boneIoBoneId) {
      const matchingBones = sceneRegistry.skeletonMeshes.filter(
        (b) => b.boneId === boneIoBoneId && b.mesh.visible,
      );
      if (matchingBones.length > 0) {
        const union = new THREE.Box3();
        for (const bm of matchingBones) {
          union.expandByObject(bm.mesh);
        }
        if (!union.isEmpty()) {
          union.expandByScalar(0.025);
          boneIoBox = union;
        }
      }
    }

    const patchBox = new THREE.Box3();
    let boneIoMatchedCount = 0;

    const rules = {
      hiddenIds,
      fadedIds,
      isolatedIds,
      keepSkeletonOnIsolate,
      musclePeelLevel,
    };

    for (const item of indexed) {
      if (isBoneIoMode && boneIoBoneId) {
        let intersectsBone = false;
        if (boneIoBox) {
          patchBox.setFromObject(item.mesh);
          intersectsBone = !patchBox.isEmpty() && boneIoBox.intersectsBox(patchBox);
        }
        const visible = !hiddenSet.has(item.meshName) && intersectsBone;
        item.mesh.visible = visible;
        item.mesh.userData.dissectionMode = visible ? 'visible' : 'hidden';
        if (!visible) continue;
        boneIoMatchedCount += 1;

        for (const snap of item.materials) {
          const boostColor =
            item.attachmentType === 'origin'
              ? SELECTED_ORIGIN_COLOR
              : SELECTED_INSERTION_COLOR;
          const boostEmissive =
            item.attachmentType === 'origin'
              ? SELECTED_ORIGIN_EMISSIVE
              : SELECTED_INSERTION_EMISSIVE;
          applyMaterialTint(snap, boostColor, 0.55, boostEmissive, 0.55);
          snap.material.needsUpdate = true;
        }
        continue;
      }

      const depthLayer = item.muscleId
        ? MUSCLES_BY_ID[item.muscleId]?.depthLayer
        : undefined;
      const dissectionMode = evaluateDissectionVisibility(
        item.muscleId,
        'insertion',
        depthLayer,
        rules,
      );
      const isHidden =
        hiddenSet.has(item.meshName) ||
        !isMuscleInRegionFocus(item.muscleId, activeRegionFocus) ||
        dissectionMode === 'hidden';
      const matchesMuscleFilter = activeMuscleFilter
        ? item.muscleId === activeMuscleFilter
        : true;

      const visible = !isHidden && !isBoneIsolated && matchesMuscleFilter;
      item.mesh.visible = visible;
      item.mesh.userData.dissectionMode = dissectionMode;
      if (!visible) continue;

      const isFadedByDissection = dissectionMode === 'faded';
      const isThisPatchSelected =
        isInsertionSelected && item.meshName === selectedMeshName;
      const isFocusedMusclePatch = Boolean(
        activeMuscleFilter && item.muscleId === activeMuscleFilter,
      );

      for (const snap of item.materials) {
        const std = snap.material as THREE.MeshStandardMaterial;

        if (isFadedByDissection) {
          if (snap.color && 'color' in std && std.color instanceof THREE.Color) {
            std.color.copy(snap.color);
          }
          if (
            snap.emissive &&
            'emissive' in std &&
            std.emissive instanceof THREE.Color
          ) {
            std.emissive.copy(snap.emissive);
            std.emissiveIntensity = 0.04;
          }
          snap.material.opacity = XRAY_OPACITY;
          snap.material.transparent = true;
          snap.material.depthWrite = false;
        } else if (isThisPatchSelected) {
          const selColor =
            item.attachmentType === 'origin'
              ? SELECTED_ORIGIN_COLOR
              : SELECTED_INSERTION_COLOR;
          const selEmissive =
            item.attachmentType === 'origin'
              ? SELECTED_ORIGIN_EMISSIVE
              : SELECTED_INSERTION_EMISSIVE;
          applyMaterialTint(snap, selColor, 0.72, selEmissive, 0.82);
        } else if (isFocusedMusclePatch) {
          const boostColor =
            item.attachmentType === 'origin'
              ? SELECTED_ORIGIN_COLOR
              : SELECTED_INSERTION_COLOR;
          const boostEmissive =
            item.attachmentType === 'origin'
              ? SELECTED_ORIGIN_EMISSIVE
              : SELECTED_INSERTION_EMISSIVE;
          applyMaterialTint(snap, boostColor, 0.45, boostEmissive, 0.55);
        } else if (isInsertionSelected) {
          if (snap.color && 'color' in std && std.color instanceof THREE.Color) {
            std.color.copy(snap.color).lerp(DIM_TINT, 0.45);
          }
          if (
            snap.emissive &&
            'emissive' in std &&
            std.emissive instanceof THREE.Color
          ) {
            std.emissive.copy(snap.emissive);
            std.emissiveIntensity = 0.08;
          }
          snap.material.opacity = 0.55;
          snap.material.transparent = true;
          snap.material.depthWrite = false;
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

    if (isBoneIoMode) {
      setBoneIoMatchedPatchCount(boneIoMatchedCount);
    }

    invalidate();
  }, [
    loadedScene,
    effectiveVisible,
    showAllInsertions,
    focusedInsertionMuscleId,
    hiddenMeshNames,
    activeRegionFocus,
    selectedSystem,
    selectedMuscleId,
    selectedMeshName,
    isIsolated,
    hiddenIds,
    fadedIds,
    isolatedIds,
    keepSkeletonOnIsolate,
    musclePeelLevel,
    activeClinicalMode,
    setBoneIoMatchedPatchCount,
    invalidate,
  ]);

  // 3) "Tutunma İzlerini Kemikte Gör" tıklandığında ilgili tutunma alanına odaklan
  useEffect(() => {
    if (
      focusRequestSeq === 0 ||
      !loadedScene ||
      !effectiveVisible ||
      !focusedInsertionMuscleId
    ) {
      return;
    }

    groupRef.current?.updateWorldMatrix(true, true);
    const matches = indexedRef.current.filter(
      (item) => item.muscleId === focusedInsertionMuscleId && item.mesh.visible,
    );
    if (matches.length === 0) return;

    const box = new THREE.Box3();
    for (const item of matches) {
      box.expandByObject(item.mesh);
    }
    if (box.isEmpty()) return;

    const center = new THREE.Vector3();
    const size = new THREE.Vector3();
    box.getCenter(center);
    box.getSize(size);

    const maxSpan = Math.max(size.x, size.y, size.z);
    focusOnBounds([center.x, center.y, center.z], Math.max(maxSpan * 0.62, 0.16));
  }, [
    focusRequestSeq,
    loadedScene,
    effectiveVisible,
    focusedInsertionMuscleId,
    focusOnBounds,
  ]);

  if (!loadedScene) {
    return null;
  }

  return (
    <group
      ref={groupRef}
      position={modelTransform.position}
      scale={modelTransform.scale}
      visible={effectiveVisible}
      name="insertions_system_group"
    >
      <primitive object={loadedScene} />
    </group>
  );
}
