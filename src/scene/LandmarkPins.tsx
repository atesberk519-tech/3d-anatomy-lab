import { useEffect, useMemo, useRef } from 'react';
import type { PointerEvent as ReactPointerEvent, RefObject } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { useViewerStore } from '../store/useViewerStore';
import { useQuizStore } from '../store/useQuizStore';
import { sceneRegistry } from './sceneRegistry';
import type { AnatomicalLandmark } from '../types/anatomy';

interface LandmarkPinsProps {
  visibleLandmarks: AnatomicalLandmark[];
  isPalpationMode: boolean;
  modelPosition: [number, number, number];
  modelScale: number;
  instancedRef: RefObject<THREE.InstancedMesh | null>;
}

const PIN_COLOR = new THREE.Color('#38bdf8');
const ACTIVE_PIN_COLOR = new THREE.Color('#ffffff');
const TAP_THRESHOLD_PX = 7;

const dummyMatrix = new THREE.Matrix4();
const dummyPos = new THREE.Vector3();
const dummyQuat = new THREE.Quaternion();
const dummyScale = new THREE.Vector3();
const pinWorldPos = new THREE.Vector3();
const rayDir = new THREE.Vector3();

/**
 * 3D Anatomik Çıkıntı (Landmark) Pinleri:
 * - Ham glTF koordinatları (`position`) doğrudan modelin birebir aynı transform grubu
 *   (`modelPosition`, `modelScale`) içinde çizilir; normal yönünde öteleme YAPILMAZ.
 * - Seçili kemik modunda büyük renkli küreler yerine küçük yüzey bağlantı noktası +
 *   okunaklı numaralı rozetler (`1, 2, 3...`) kullanılır.
 * - Kemik arkasında kalan pinler kamera açısından BVH raycast ile algılanıp soluklaştırılır
 *   (`opacity: 0.35`), ön ve arka yüz pinleri birbirine karışmaz.
 * - Tüm iskelet Palpasyon Modu'nda mobil performans için yüzlerce HTML etiketi oluşturulmaz;
 *   tek renkli hafif InstancedMesh noktaları ve yalnızca aktif seçili pinin etiketi çizilir.
 * - Pratik Sınav aktifken (spoiler önleme) hiçbir pin çizilmez.
 */
export function LandmarkPins({
  visibleLandmarks,
  isPalpationMode,
  modelPosition,
  modelScale,
  instancedRef,
}: LandmarkPinsProps) {
  const { invalidate } = useThree();
  const selectedLandmarkId = useViewerStore((s) => s.selectedLandmarkId);
  const selectLandmark = useViewerStore((s) => s.selectLandmark);
  const quizStage = useQuizStore((s) => s.stage);

  const pinElementsRef = useRef<Map<string, HTMLDivElement>>(new Map());
  const pointerDownRef = useRef<{ x: number; y: number; pointerId: number } | null>(
    null,
  );
  const occlusionRaycaster = useMemo(() => {
    const rc = new THREE.Raycaster() as THREE.Raycaster & {
      firstHitOnly?: boolean;
    };
    rc.firstHitOnly = true;
    return rc;
  }, []);

  const isQuizActive = quizStage === 'active';

  const activeIndex = useMemo(
    () => visibleLandmarks.findIndex((lm) => lm.id === selectedLandmarkId),
    [visibleLandmarks, selectedLandmarkId],
  );
  const activeLandmark = activeIndex >= 0 ? visibleLandmarks[activeIndex] : null;

  // Küçük yüzey bağlantı noktalarının (veya Palpasyon Modu noktalarının) InstancedMesh güncellemesi
  useEffect(() => {
    const inst = instancedRef.current;
    if (!inst || isQuizActive) return;

    const safeScale = modelScale > 0 ? modelScale : 1;
    // Seçili kemikte çok küçük temiz bağlantı noktası; tüm vücut palpasyon modunda hafifçe belirgin nokta
    const baseRadiusLocal = (isPalpationMode ? 0.0068 : 0.0034) / safeScale;
    const activeRadiusLocal = (isPalpationMode ? 0.0098 : 0.0052) / safeScale;

    for (let i = 0; i < visibleLandmarks.length; i += 1) {
      const lm = visibleLandmarks[i];
      const isActive = lm.id === selectedLandmarkId;
      const radius = isActive ? activeRadiusLocal : baseRadiusLocal;

      dummyPos.set(lm.position[0], lm.position[1], lm.position[2]);
      dummyScale.set(radius, radius, radius);
      dummyMatrix.compose(dummyPos, dummyQuat, dummyScale);
      inst.setMatrixAt(i, dummyMatrix);
      inst.setColorAt(i, isActive ? ACTIVE_PIN_COLOR : PIN_COLOR);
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
    isPalpationMode,
    modelScale,
    isQuizActive,
    instancedRef,
    invalidate,
  ]);

  // Kemik arkasında kalan numaralı pinleri kamera açısına göre soluklaştır (opacity: 0.35)
  useFrame(({ camera }) => {
    if (isQuizActive || isPalpationMode || visibleLandmarks.length === 0) return;

    const state = useViewerStore.getState();
    const hiddenSet = new Set(state.hiddenMeshNames);
    const occluders: THREE.Mesh[] = [];

    for (const item of sceneRegistry.skeletonMeshes) {
      if (!item.mesh.visible || hiddenSet.has(item.meshName)) continue;
      if (state.selectedMeshName) {
        if (item.meshName === state.selectedMeshName) occluders.push(item.mesh);
      } else if (state.selectedBoneId) {
        if (item.boneId === state.selectedBoneId) occluders.push(item.mesh);
      } else if (state.selectedAuxiliaryId) {
        if (item.auxiliaryId === state.selectedAuxiliaryId) occluders.push(item.mesh);
      }
    }

    const safeScale = modelScale > 0 ? modelScale : 1;
    const [mx, my, mz] = modelPosition;

    for (let i = 0; i < visibleLandmarks.length; i += 1) {
      const lm = visibleLandmarks[i];
      const el = pinElementsRef.current.get(lm.id);
      if (!el) continue;

      if (lm.id === selectedLandmarkId || occluders.length === 0) {
        el.style.opacity = '1';
        continue;
      }

      pinWorldPos.set(
        lm.position[0] * safeScale + mx,
        lm.position[1] * safeScale + my,
        lm.position[2] * safeScale + mz,
      );

      rayDir.subVectors(pinWorldPos, camera.position);
      const dist = rayDir.length();
      if (dist <= 0.02) {
        el.style.opacity = '1';
        continue;
      }

      rayDir.divideScalar(dist);
      occlusionRaycaster.set(camera.position, rayDir);
      occlusionRaycaster.near = 0.01;
      occlusionRaycaster.far = Math.max(0.01, dist - 0.008);

      const hits = occlusionRaycaster.intersectObjects(occluders, false);
      el.style.opacity = hits.length > 0 ? '0.35' : '1';
    }
  });

  if (isQuizActive || visibleLandmarks.length === 0) {
    return null;
  }

  const safeScale = modelScale > 0 ? modelScale : 1;
  const activeRingRadius = (isPalpationMode ? 0.0135 : 0.0075) / safeScale;
  const calloutOffsetY = (isPalpationMode ? 0.024 : 0.022) / safeScale;

  const handlePinPointerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (!event.isPrimary) return;
    pointerDownRef.current = {
      x: event.clientX,
      y: event.clientY,
      pointerId: event.pointerId,
    };
  };

  const handlePinPointerUp = (
    event: ReactPointerEvent<HTMLButtonElement>,
    lm: AnatomicalLandmark,
  ) => {
    const start = pointerDownRef.current;
    pointerDownRef.current = null;
    if (!start || start.pointerId !== event.pointerId) return;

    const movedPx = Math.hypot(event.clientX - start.x, event.clientY - start.y);
    if (movedPx > TAP_THRESHOLD_PX) return;

    event.stopPropagation();
    selectLandmark(lm, { focus: true, from3D: true });
    invalidate();
  };

  const buildCalloutText = (lm: AnatomicalLandmark, idx: number) => {
    const primary = lm.nameTr ?? lm.nameEn;
    const latin =
      lm.nameLa && lm.nameLa.toLowerCase() !== primary.toLowerCase()
        ? lm.nameLa
        : null;
    const prefix = !isPalpationMode && idx >= 0 ? `${idx + 1} · ` : '';
    return { prefix, primary, latin };
  };

  const activeCallout = activeLandmark
    ? buildCalloutText(activeLandmark, activeIndex)
    : null;

  return (
    <group
      position={modelPosition}
      scale={modelScale}
      name="anatomical_landmarks_group"
    >
      {/* Tek renkli, hafif yüzey bağlantı noktaları (InstancedMesh) */}
      <instancedMesh
        ref={instancedRef}
        key={`${visibleLandmarks.length}_${isPalpationMode ? 'palp' : 'bone'}`}
        args={[undefined, undefined, visibleLandmarks.length]}
        frustumCulled={false}
      >
        <sphereGeometry args={[1, 12, 10]} />
        <meshBasicMaterial color="#ffffff" toneMapped={false} />
      </instancedMesh>

      {/* Seçili kemik modunda küçük, okunaklı numaralı pinler (1, 2, 3...) */}
      {!isPalpationMode &&
        visibleLandmarks.map((lm, index) => {
          const isActive = lm.id === selectedLandmarkId;
          const num = index + 1;
          return (
            <Html
              key={lm.id}
              position={lm.position}
              center
              zIndexRange={isActive ? [24, 20] : [14, 10]}
            >
              <div
                ref={(node) => {
                  if (node) {
                    pinElementsRef.current.set(lm.id, node);
                  } else {
                    pinElementsRef.current.delete(lm.id);
                  }
                }}
                className="transition-opacity duration-150"
              >
                <button
                  type="button"
                  onPointerDown={handlePinPointerDown}
                  onPointerUp={(e) => handlePinPointerUp(e, lm)}
                  onPointerCancel={() => {
                    pointerDownRef.current = null;
                  }}
                  aria-label={`${num}. çıkıntı: ${lm.nameTr ?? lm.nameEn}`}
                  title={`${num} · ${lm.nameTr ?? lm.nameEn}${lm.nameLa ? ` (${lm.nameLa})` : ''}`}
                  className="group flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-transparent p-0 focus:outline-none"
                >
                  <span
                    className={`flex h-[21px] min-w-[21px] items-center justify-center rounded-full border px-1 text-[10px] leading-none transition-transform ${
                      isActive
                        ? 'scale-115 border-white bg-sky-400 font-bold text-slate-950 shadow-[0_0_12px_rgba(56,189,248,0.75)]'
                        : 'border-slate-300/75 bg-slate-950/88 font-semibold text-slate-100 shadow-md group-hover:scale-110 group-hover:border-sky-300 group-hover:text-sky-200'
                    }`}
                  >
                    {num}
                  </span>
                </button>
              </div>
            </Html>
          );
        })}

      {/* Yalnızca aktif seçili pinin üzerinde tek bir temiz 3D açıklama balonu */}
      {activeLandmark && activeCallout && (
        <group position={activeLandmark.position}>
          <mesh>
            <sphereGeometry args={[activeRingRadius, 14, 10]} />
            <meshBasicMaterial
              color="#38bdf8"
              transparent
              opacity={0.42}
              depthWrite={false}
            />
          </mesh>

          <Html
            position={[0, calloutOffsetY, 0]}
            center
            zIndexRange={[30, 26]}
            style={{ pointerEvents: 'none' }}
          >
            <div className="pointer-events-none -translate-y-3 whitespace-nowrap rounded-lg border border-sky-400/70 bg-slate-950/94 px-2.5 py-1 text-center shadow-xl backdrop-blur-md">
              <p className="text-[11px] font-semibold leading-tight text-slate-50">
                <span>{activeCallout.prefix}</span>
                <span>{activeCallout.primary}</span>
                {activeCallout.latin && (
                  <span className="ml-1 font-normal italic text-sky-300">
                    ({activeCallout.latin})
                  </span>
                )}
              </p>
            </div>
          </Html>
        </group>
      )}
    </group>
  );
}
