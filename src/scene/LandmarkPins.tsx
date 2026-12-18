import { useEffect, useMemo } from 'react';
import type { RefObject } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { useViewerStore } from '../store/useViewerStore';
import { useQuizStore } from '../store/useQuizStore';
import type { AnatomicalLandmark } from '../types/anatomy';

interface LandmarkPinsProps {
  visibleLandmarks: AnatomicalLandmark[];
  modelPosition: [number, number, number];
  modelScale: number;
  instancedRef: RefObject<THREE.InstancedMesh | null>;
}

const KEY_PALPATION_COLOR = new THREE.Color('#f59e0b');
const STANDARD_LANDMARK_COLOR = new THREE.Color('#2dd4bf');
const ACTIVE_LANDMARK_COLOR = new THREE.Color('#ffffff');

const dummyMatrix = new THREE.Matrix4();
const dummyPos = new THREE.Vector3();
const dummyQuat = new THREE.Quaternion();
const dummyScale = new THREE.Vector3();

/**
 * 3D Anatomik Çıkıntı Pinleri:
 * - Ham glTF koordinatları (`position`) doğrudan modelin birebir aynı transform grubu
 *   (`modelPosition`, `modelScale`) içinde çizilir; normal yönünde öteleme YAPILMAZ.
 * - Tüm görünür pinler tek bir InstancedMesh draw-call ile hafifçe render edilir.
 * - Yalnızca aktif seçili pinin üzerinde tek bir temiz 3D etiket gösterilir.
 * - Sınav aktifken (spoiler önleme) hiçbir pin çizilmez.
 */
export function LandmarkPins({
  visibleLandmarks,
  modelPosition,
  modelScale,
  instancedRef,
}: LandmarkPinsProps) {
  const { invalidate } = useThree();
  const selectedLandmarkId = useViewerStore((s) => s.selectedLandmarkId);
  const quizStage = useQuizStore((s) => s.stage);

  const isQuizActive = quizStage === 'active';

  const activeLandmark = useMemo(
    () => visibleLandmarks.find((lm) => lm.id === selectedLandmarkId) ?? null,
    [visibleLandmarks, selectedLandmarkId],
  );

  // InstancedMesh matris ve renklerini güncelle
  useEffect(() => {
    const inst = instancedRef.current;
    if (!inst || isQuizActive) return;

    const safeScale = modelScale > 0 ? modelScale : 1;
    const baseRadiusLocal = 0.008 / safeScale;
    const keyRadiusLocal = 0.01 / safeScale;
    const activeRadiusLocal = 0.0145 / safeScale;

    for (let i = 0; i < visibleLandmarks.length; i += 1) {
      const lm = visibleLandmarks[i];
      const isActive = lm.id === selectedLandmarkId;
      const radius = isActive
        ? activeRadiusLocal
        : lm.isKeyPalpation
          ? keyRadiusLocal
          : baseRadiusLocal;

      dummyPos.set(lm.position[0], lm.position[1], lm.position[2]);
      dummyScale.set(radius, radius, radius);
      dummyMatrix.compose(dummyPos, dummyQuat, dummyScale);
      inst.setMatrixAt(i, dummyMatrix);

      if (isActive) {
        inst.setColorAt(i, ACTIVE_LANDMARK_COLOR);
      } else if (lm.isKeyPalpation) {
        inst.setColorAt(i, KEY_PALPATION_COLOR);
      } else {
        inst.setColorAt(i, STANDARD_LANDMARK_COLOR);
      }
    }

    inst.count = visibleLandmarks.length;
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) {
      inst.instanceColor.needsUpdate = true;
    }
    inst.computeBoundingSphere();
    invalidate();
  }, [
    visibleLandmarks,
    selectedLandmarkId,
    modelScale,
    isQuizActive,
    instancedRef,
    invalidate,
  ]);

  if (isQuizActive || visibleLandmarks.length === 0) {
    return null;
  }

  const safeScale = modelScale > 0 ? modelScale : 1;
  const activeRingRadius = 0.019 / safeScale;
  const labelOffsetY = 0.028 / safeScale;

  return (
    <group
      position={modelPosition}
      scale={modelScale}
      name="anatomical_landmarks_group"
    >
      <instancedMesh
        ref={instancedRef}
        key={visibleLandmarks.length}
        args={[undefined, undefined, visibleLandmarks.length]}
        frustumCulled={false}
      >
        <sphereGeometry args={[1, 14, 10]} />
        <meshStandardMaterial
          color="#ffffff"
          roughness={0.3}
          metalness={0.1}
          emissive="#78350f"
          emissiveIntensity={0.35}
        />
      </instancedMesh>

      {/* Yalnızca aktif seçili pinin etrafında vurgu halkası ve tek bir temiz 3D etiket */}
      {activeLandmark && (
        <group position={activeLandmark.position}>
          <mesh>
            <sphereGeometry args={[activeRingRadius, 14, 10]} />
            <meshBasicMaterial
              color="#38bdf8"
              transparent
              opacity={0.38}
              depthWrite={false}
            />
          </mesh>

          <Html
            position={[0, labelOffsetY, 0]}
            center
            zIndexRange={[10, 0]}
            style={{ pointerEvents: 'none' }}
          >
            <div className="pointer-events-none max-w-[220px] rounded-lg border border-amber-400/60 bg-slate-950/92 px-2.5 py-1 text-center shadow-xl backdrop-blur-sm">
              <p className="truncate text-[11px] font-semibold leading-tight text-amber-100">
                {activeLandmark.nameTr ?? activeLandmark.nameEn}
              </p>
              {activeLandmark.nameLa && (
                <p className="truncate text-[10px] leading-tight italic text-amber-300/90">
                  {activeLandmark.nameLa}
                </p>
              )}
            </div>
          </Html>
        </group>
      )}
    </group>
  );
}
