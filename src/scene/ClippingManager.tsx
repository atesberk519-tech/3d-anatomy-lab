import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { useViewerStore } from '../store/useViewerStore';
import { sceneRegistry } from './sceneRegistry';

const sharedPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 1.0);
let sharedPlaneActive = false;

/**
 * SceneInteraction raycaster'ının kesilmiş (görünmez) taraftaki noktaları
 * yok sayabilmesi için aktif kesit düzlemini döndürür.
 */
export function getActiveClippingPlane(): THREE.Plane | null {
  return sharedPlaneActive ? sharedPlane : null;
}

const origSideMap = new WeakMap<THREE.Material, THREE.Side>();

function collectAllMaterials(): THREE.Material[] {
  const mats: THREE.Material[] = [];
  const pushFromList = (list: Array<{ mesh: THREE.Mesh }>) => {
    for (const item of list) {
      const m = item.mesh.material;
      if (Array.isArray(m)) {
        for (const sub of m) mats.push(sub);
      } else if (m) {
        mats.push(m);
      }
    }
  };
  pushFromList(sceneRegistry.skeletonMeshes);
  pushFromList(sceneRegistry.muscleMeshes);
  pushFromList(sceneRegistry.insertionMeshes);
  pushFromList(sceneRegistry.jointMeshes);
  pushFromList(sceneRegistry.nerveMeshes);
  pushFromList(sceneRegistry.vesselMeshes);
  return mats;
}

/**
 * Canlı 3D Kesit Dilimleyici (Aksiyel / Sagittal / Koronal).
 * - Tek paylaşılan `THREE.Plane` ile tüm açık katmanları aynı anda keser.
 * - Kapalıyken `clippingPlanes = []` temizler ve orijinal `material.side` değerine döner.
 * - Kesit açıkken `DoubleSide` uygulanır ki kesilen kemik/kas içleri boş görünmesin.
 */
export function ClippingManager() {
  const { invalidate } = useThree();
  const clippingEnabled = useViewerStore((s) => s.clippingEnabled);
  const clippingAxis = useViewerStore((s) => s.clippingAxis);
  const clippingPosition = useViewerStore((s) => s.clippingPosition);
  const clippingFlipped = useViewerStore((s) => s.clippingFlipped);
  const showClippingGuide = useViewerStore((s) => s.showClippingGuide);
  const modelTransform = useViewerStore((s) => s.modelTransform);

  // Lazy yüklenen katmanlar sonradan eklendiğinde kesiti yeniden bağla
  const modelStatus = useViewerStore((s) => s.modelStatus);
  const musclesStatus = useViewerStore((s) => s.musclesStatus);
  const insertionsStatus = useViewerStore((s) => s.insertionsStatus);
  const jointsStatus = useViewerStore((s) => s.jointsStatus);
  const nervesStatus = useViewerStore((s) => s.nervesStatus);
  const vascularStatus = useViewerStore((s) => s.vascularStatus);

  const guideRef = useRef<THREE.Mesh>(null);

  // Model yerel eksenindeki (metre) kesit konumunu dünya koordinatına dönüştür
  const worldPos = useMemo(() => {
    const s = modelTransform.scale;
    const [ox, oy, oz] = modelTransform.position;
    if (clippingAxis === 'axial') return oy + clippingPosition * s;
    if (clippingAxis === 'sagittal') return ox + clippingPosition * s;
    return oz + clippingPosition * s;
  }, [clippingAxis, clippingPosition, modelTransform]);

  useEffect(() => {
    sharedPlaneActive = clippingEnabled;

    if (clippingEnabled) {
      const sign = clippingFlipped ? 1 : -1;
      if (clippingAxis === 'axial') {
        sharedPlane.normal.set(0, sign, 0);
        sharedPlane.constant = -sign * worldPos;
      } else if (clippingAxis === 'sagittal') {
        sharedPlane.normal.set(sign, 0, 0);
        sharedPlane.constant = -sign * worldPos;
      } else {
        sharedPlane.normal.set(0, 0, sign);
        sharedPlane.constant = -sign * worldPos;
      }

      const mats = collectAllMaterials();
      for (const mat of mats) {
        if (!origSideMap.has(mat)) origSideMap.set(mat, mat.side);
        mat.clippingPlanes = [sharedPlane];
        mat.side = THREE.DoubleSide;
        mat.needsUpdate = true;
      }
    } else {
      const mats = collectAllMaterials();
      for (const mat of mats) {
        if (mat.clippingPlanes && mat.clippingPlanes.length > 0) {
          mat.clippingPlanes = [];
          const prevSide = origSideMap.get(mat);
          if (prevSide !== undefined) mat.side = prevSide;
          mat.needsUpdate = true;
        }
      }
    }

    invalidate();
  }, [
    clippingEnabled,
    clippingAxis,
    clippingFlipped,
    worldPos,
    modelStatus,
    musclesStatus,
    insertionsStatus,
    jointsStatus,
    nervesStatus,
    vascularStatus,
    invalidate,
  ]);

  useEffect(() => {
    return () => {
      sharedPlaneActive = false;
      const mats = collectAllMaterials();
      for (const mat of mats) {
        mat.clippingPlanes = [];
        const prevSide = origSideMap.get(mat);
        if (prevSide !== undefined) mat.side = prevSide;
      }
    };
  }, []);

  if (!clippingEnabled || !showClippingGuide) return null;

  const s = modelTransform.scale;
  const [ox, oy, oz] = modelTransform.position;
  const guidePos: [number, number, number] =
    clippingAxis === 'axial'
      ? [ox, worldPos, oz]
      : clippingAxis === 'sagittal'
        ? [worldPos, oy + 0.88 * s, oz]
        : [ox, oy + 0.88 * s, worldPos];
  const guideRot: [number, number, number] =
    clippingAxis === 'axial'
      ? [-Math.PI / 2, 0, 0]
      : clippingAxis === 'sagittal'
        ? [0, Math.PI / 2, 0]
        : [0, 0, 0];
  const guideSize: [number, number] =
    clippingAxis === 'axial'
      ? [0.95 * s, 0.55 * s]
      : clippingAxis === 'sagittal'
        ? [0.55 * s, 1.85 * s]
        : [0.95 * s, 1.85 * s];

  return (
    <group position={guidePos} rotation={guideRot}>
      <mesh ref={guideRef} renderOrder={999}>
        <planeGeometry args={guideSize} />
        <meshBasicMaterial
          color="#38bdf8"
          transparent
          opacity={0.08}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <lineLoop>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[
              new Float32Array([
                -guideSize[0] / 2, -guideSize[1] / 2, 0,
                guideSize[0] / 2, -guideSize[1] / 2, 0,
                guideSize[0] / 2, guideSize[1] / 2, 0,
                -guideSize[0] / 2, guideSize[1] / 2, 0,
              ]),
              3,
            ]}
          />
        </bufferGeometry>
        <lineBasicMaterial color="#38bdf8" transparent opacity={0.65} />
      </lineLoop>
    </group>
  );
}
