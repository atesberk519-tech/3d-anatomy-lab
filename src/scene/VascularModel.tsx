import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { useViewerStore } from '../store/useViewerStore';
import { useQuizStore } from '../store/useQuizStore';
import { resolveVesselMesh, summarizeVesselMapping } from '../data/vessels';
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
} from './sceneRegistry';
import type {
  IndexedVesselMesh,
  OriginalMaterialSnapshot,
} from './sceneRegistry';
import type { VesselCategory } from '../types/anatomy';

ensureBvhPatched();

const VASCULAR_URL = '/models/vascular.glb';
const DRACO_PATH = '/draco/';

const ARTERY_BASE = new THREE.Color('#c72429');
const ARTERY_EMISSIVE = new THREE.Color('#4c0a0d');
const VEIN_BASE = new THREE.Color('#1f57b8');
const VEIN_EMISSIVE = new THREE.Color('#0b224a');
const HEART_BASE = new THREE.Color('#9e212b');
const HEART_EMISSIVE = new THREE.Color('#40080e');

const VESSEL_HIGHLIGHT_COLOR = new THREE.Color('#f472b6');
const VESSEL_HIGHLIGHT_EMISSIVE = new THREE.Color('#db2777');
const DIM_TINT = new THREE.Color('#1e293b');

function createVesselMaterials(
  mesh: THREE.Mesh,
  category: VesselCategory,
): OriginalMaterialSnapshot[] {
  const baseColor =
    category === 'heart'
      ? HEART_BASE
      : category === 'vein'
        ? VEIN_BASE
        : ARTERY_BASE;
  const baseEmissive =
    category === 'heart'
      ? HEART_EMISSIVE
      : category === 'vein'
        ? VEIN_EMISSIVE
        : ARTERY_EMISSIVE;

  const rawMats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
  const cloned = rawMats.map(() => {
    return new THREE.MeshStandardMaterial({
      color: baseColor.clone(),
      emissive: baseEmissive.clone(),
      emissiveIntensity: 0.14,
      roughness: category === 'heart' ? 0.44 : 0.36,
      metalness: 0.04,
      side: THREE.FrontSide,
      depthWrite: true,
    });
  });

  mesh.material = Array.isArray(mesh.material) ? cloned : cloned[0];

  return cloned.map((mat) => ({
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
 * 6. Katman: Damar Sistemi (`public/models/vascular.glb`)
 * - Varsayılan kapalı başlar, yalnızca açıldığında veya aramadan/geçitten seçildiğinde lazy-load edilir.
 * - Arter (#c72429), Ven (#1f57b8), Kalp (#9e212b) alt görünürlük filtreleri ve opaklık desteği.
 * - FAZ 2 diseksiyon (hiddenIds, fadedIds X-Ray, isolatedIds, selectedIds) uyumludur.
 */
export function VascularModel() {
  const { invalidate } = useThree();
  const [loadedScene, setLoadedScene] = useState<THREE.Group | null>(null);
  const groupRef = useRef<THREE.Group>(null);
  const indexedRef = useRef<IndexedVesselMesh[]>([]);

  const vascularEverEnabled = useViewerStore((s) => s.vascularEverEnabled);
  const showVascular = useViewerStore((s) => s.showVascular);
  const showArteries = useViewerStore((s) => s.showArteries);
  const showVeins = useViewerStore((s) => s.showVeins);
  const showHeart = useViewerStore((s) => s.showHeart);
  const vascularOpacity = useViewerStore((s) => s.vascularOpacity);
  const modelTransform = useViewerStore((s) => s.modelTransform);
  const hiddenMeshNames = useViewerStore((s) => s.hiddenMeshNames);
  const selectedSystem = useViewerStore((s) => s.selectedSystem);
  const selectedVesselId = useViewerStore((s) => s.selectedVesselId);
  const selectedMeshName = useViewerStore((s) => s.selectedMeshName);
  const isIsolated = useViewerStore((s) => s.isIsolated);
  const focusRequestSeq = useViewerStore((s) => s.focusRequestSeq);
  const hiddenIds = useViewerStore((s) => s.hiddenIds);
  const fadedIds = useViewerStore((s) => s.fadedIds);
  const isolatedIds = useViewerStore((s) => s.isolatedIds);
  const keepSkeletonOnIsolate = useViewerStore((s) => s.keepSkeletonOnIsolate);
  const selectedIds = useViewerStore((s) => s.selectedIds);
  const musclePeelLevel = useViewerStore((s) => s.musclePeelLevel);

  const setVascularStatus = useViewerStore((s) => s.setVascularStatus);
  const setVascularLoadProgress = useViewerStore((s) => s.setVascularLoadProgress);
  const setVascularStats = useViewerStore((s) => s.setVascularStats);
  const setVascularSummary = useViewerStore((s) => s.setVascularSummary);
  const setVascularErrorMessage = useViewerStore((s) => s.setVascularErrorMessage);
  const focusOnBounds = useViewerStore((s) => s.focusOnBounds);

  const quizStage = useQuizStore((s) => s.stage);
  const isQuizActive = quizStage === 'active';
  const effectiveVisible = showVascular && !isQuizActive;

  // 1) Lazy-load `/models/vascular.glb`
  useEffect(() => {
    if (!vascularEverEnabled) return;

    const abortController = new AbortController();
    let activeRoot: THREE.Group | null = null;
    let dracoLoader: DRACOLoader | null = null;
    let disposed = false;

    const run = async () => {
      setVascularStatus('checking');
      setVascularErrorMessage(null);
      setVascularLoadProgress(0);

      const probe = await probeGlbAsset(VASCULAR_URL, abortController.signal);
      if (disposed) return;

      if (!probe.exists) {
        indexedRef.current = [];
        sceneRegistry.vesselMeshes = [];
        setLoadedScene(null);
        setVascularStats(null);
        setVascularSummary(null);
        setVascularStatus('missing');
        invalidate();
        return;
      }

      setVascularStatus('loading');
      invalidate();

      dracoLoader = new DRACOLoader();
      dracoLoader.setDecoderPath(DRACO_PATH);
      dracoLoader.preload();

      const gltfLoader = new GLTFLoader();
      gltfLoader.setDRACOLoader(dracoLoader);

      gltfLoader.load(
        VASCULAR_URL,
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
          const summaryInputs: Array<{ meshName: string; materialName?: string }> = [];
          const indexed: IndexedVesselMesh[] = [];
          const tempBox = new THREE.Box3();
          const tempCenter = new THREE.Vector3();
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
              `Unnamed_Vessel_${meshNames.length + 1}`;

            const firstMat = Array.isArray(node.material)
              ? node.material[0]
              : node.material;
            const rawMatName =
              firstMat && typeof firstMat.name === 'string' ? firstMat.name : '';

            tempBox.setFromObject(node);
            const worldX = tempBox.isEmpty()
              ? undefined
              : tempBox.getCenter(tempCenter).x;

            node.userData.anatomyRawName = safeName;
            node.userData.anatomySystem = 'vessel';
            meshNames.push(safeName);
            summaryInputs.push({ meshName: safeName, materialName: rawMatName });

            const geom = node.geometry;
            if (geom instanceof THREE.BufferGeometry) {
              buildGeometryBvh(geom);
              if (geom.index) {
                triangleCount += Math.floor(geom.index.count / 3);
              } else {
                const posAttr = geom.getAttribute('position');
                if (posAttr) triangleCount += Math.floor(posAttr.count / 3);
              }
            }

            const match = resolveVesselMesh(safeName, rawMatName, worldX);
            const materials = createVesselMaterials(node, match.category);

            indexed.push({
              system: 'vessel',
              mesh: node,
              meshName: safeName,
              vesselId: match.vesselId,
              category: match.category,
              side: match.side,
              partLabel: match.displayPartName,
              materials,
            });
          });

          activeRoot = root;
          indexedRef.current = indexed;
          sceneRegistry.vesselMeshes = indexed;
          setLoadedScene(root);
          setVascularStats({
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
          setVascularSummary(summarizeVesselMapping(summaryInputs));
          setVascularLoadProgress(100);
          setVascularStatus('loaded');
          invalidate();
        },
        (progressEvent) => {
          if (disposed) return;
          if (progressEvent.lengthComputable && progressEvent.total > 0) {
            setVascularLoadProgress(
              (progressEvent.loaded / progressEvent.total) * 100,
            );
          } else if (probe.fileSizeBytes && probe.fileSizeBytes > 0) {
            setVascularLoadProgress(
              (progressEvent.loaded / probe.fileSizeBytes) * 100,
            );
          }
        },
        (err) => {
          if (disposed) return;
          const message =
            err instanceof Error
              ? err.message
              : 'Damar sistemi modeli çözümlenirken bir hata oluştu.';
          setVascularErrorMessage(`Damar modeli yüklenemedi: ${message}`);
          setVascularStatus('error');
          invalidate();
        },
      );
    };

    void run();

    return () => {
      disposed = true;
      abortController.abort();
      indexedRef.current = [];
      sceneRegistry.vesselMeshes = [];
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
    vascularEverEnabled,
    invalidate,
    setVascularErrorMessage,
    setVascularLoadProgress,
    setVascularStats,
    setVascularStatus,
    setVascularSummary,
  ]);

  // 2) Görünürlük, alt filtreler (Arter/Ven/Kalp), opaklık ve FAZ 2 diseksiyon
  useEffect(() => {
    const indexed = indexedRef.current;
    if (!loadedScene || indexed.length === 0) return;

    if (!effectiveVisible) {
      invalidate();
      return;
    }

    const hiddenSet = new Set(hiddenMeshNames);
    const selectedIdSet = new Set(selectedIds);
    const hasVesselSelection =
      selectedSystem === 'vessel' && Boolean(selectedVesselId || selectedMeshName);
    const isVesselIsolated = isIsolated && hasVesselSelection;
    const isOtherSystemIsolated = isIsolated && selectedSystem !== 'vessel';
    const baseOpacity = vascularOpacity / 100;

    const rules = {
      hiddenIds,
      fadedIds,
      isolatedIds,
      keepSkeletonOnIsolate,
      musclePeelLevel,
    };

    for (const item of indexed) {
      const catVisible =
        item.category === 'artery'
          ? showArteries
          : item.category === 'vein'
            ? showVeins
            : showHeart;

      const dissectionMode = evaluateDissectionVisibility(
        item.vesselId,
        'vessel',
        undefined,
        rules,
      );

      const isMultiSelected = Boolean(item.vesselId && selectedIdSet.has(item.vesselId));
      const isSelected =
        isMultiSelected ||
        (hasVesselSelection &&
          (selectedMeshName
            ? item.meshName === selectedMeshName
            : Boolean(selectedVesselId && item.vesselId === selectedVesselId)));

      const visible =
        catVisible &&
        dissectionMode !== 'hidden' &&
        !hiddenSet.has(item.meshName) &&
        !isOtherSystemIsolated &&
        (!isVesselIsolated || isSelected);

      item.mesh.visible = visible;
      item.mesh.userData.dissectionMode = dissectionMode;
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
            VESSEL_HIGHLIGHT_COLOR,
            0.65,
            VESSEL_HIGHLIGHT_EMISSIVE,
            0.7,
          );
        } else {
          if (snap.color && 'color' in std && std.color instanceof THREE.Color) {
            if (hasVesselSelection) {
              std.color.copy(snap.color).lerp(DIM_TINT, 0.4);
            } else {
              std.color.copy(snap.color);
            }
          }
          if (snap.emissive && 'emissive' in std && std.emissive instanceof THREE.Color) {
            std.emissive.copy(snap.emissive);
            std.emissiveIntensity = snap.emissiveIntensity;
          }
          snap.material.opacity = baseOpacity;
          snap.material.transparent = baseOpacity < 0.99;
          snap.material.depthWrite = baseOpacity >= 0.99;
        }
        snap.material.needsUpdate = true;
      }
    }

    invalidate();
  }, [
    loadedScene,
    effectiveVisible,
    showArteries,
    showVeins,
    showHeart,
    vascularOpacity,
    hiddenMeshNames,
    selectedSystem,
    selectedVesselId,
    selectedMeshName,
    isIsolated,
    hiddenIds,
    fadedIds,
    isolatedIds,
    keepSkeletonOnIsolate,
    selectedIds,
    musclePeelLevel,
    invalidate,
  ]);

  // 3) Aramadan / listeden seçildiğinde kamerayı odakla
  useEffect(() => {
    if (
      focusRequestSeq === 0 ||
      !loadedScene ||
      !effectiveVisible ||
      selectedSystem !== 'vessel'
    ) {
      return;
    }

    groupRef.current?.updateWorldMatrix(true, true);
    const matches = indexedRef.current.filter((item) => {
      if (!item.mesh.visible) return false;
      if (selectedMeshName) return item.meshName === selectedMeshName;
      if (selectedVesselId) return item.vesselId === selectedVesselId;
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
    focusOnBounds([center.x, center.y, center.z], Math.max(maxSpan * 0.6, 0.16));
  }, [
    focusRequestSeq,
    loadedScene,
    effectiveVisible,
    selectedSystem,
    selectedVesselId,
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
      name="vascular_system_group"
    >
      <primitive object={loadedScene} />
    </group>
  );
}
