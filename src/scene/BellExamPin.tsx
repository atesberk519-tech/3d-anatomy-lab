import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { useStudyStore } from '../store/useStudyStore';
import { useViewerStore } from '../store/useViewerStore';
import { MUSCLES_BY_ID } from '../data/muscles';
import { sceneRegistry } from './sceneRegistry';
import { applyLiveCameraPose, getLiveCameraPose } from './cameraBridge';
import type { StudyEntitySystem } from '../utils/answerMatcher';

const TARGET_COLOR = new THREE.Color('#fbbf24');
const TARGET_EMISSIVE = new THREE.Color('#f59e0b');
const DIM_COLOR = new THREE.Color('#334155');
const UP_VEC = new THREE.Vector3(0, 1, 0);

const POSTERIOR_MUSCLE_IDS = new Set([
  'trapezius',
  'latissimus_dorsi',
  'rhomboideus',
  'levator_scapulae',
  'erector_spinae',
  'multifidus',
  'deep_spinal_transversospinales',
  'serratus_posterior',
  'suboccipitales',
  'splenius',
  'supraspinatus',
  'infraspinatus',
  'teres_minor',
  'teres_major',
  'triceps_brachii',
  'anconeus',
  'gluteus_maximus',
  'gluteus_medius',
  'gluteus_minimus',
  'piriformis',
  'deep_hip_external_rotators',
  'biceps_femoris',
  'semitendinosus',
  'semimembranosus',
  'gastrocnemius',
  'soleus',
  'plantaris',
  'popliteus',
  'tibialis_posterior',
]);

function findTargetMeshes(system: StudyEntitySystem, id: string): THREE.Mesh[] {
  if (system === 'bone') {
    return sceneRegistry.skeletonMeshes
      .filter((m) => m.boneId === id && m.mesh.visible)
      .map((m) => m.mesh);
  }
  if (system === 'muscle') {
    return sceneRegistry.muscleMeshes
      .filter((m) => m.muscleId === id && m.category !== 'fascia' && m.mesh.visible)
      .map((m) => m.mesh);
  }
  if (system === 'joint') {
    return sceneRegistry.jointMeshes
      .filter((m) => m.jointId === id && m.mesh.visible)
      .map((m) => m.mesh);
  }
  if (system === 'nerve') {
    return sceneRegistry.nerveMeshes
      .filter((m) => m.nerveId === id && m.mesh.visible)
      .map((m) => m.mesh);
  }
  return sceneRegistry.vesselMeshes
    .filter((m) => m.vesselId === id && m.mesh.visible)
    .map((m) => m.mesh);
}

function collectAllVisibleSceneMeshes(): THREE.Mesh[] {
  const out: THREE.Mesh[] = [];
  const push = (list: Array<{ mesh: THREE.Mesh }>) => {
    for (const item of list) {
      if (item.mesh.visible) out.push(item.mesh);
    }
  };
  push(sceneRegistry.skeletonMeshes);
  push(sceneRegistry.muscleMeshes);
  push(sceneRegistry.jointMeshes);
  push(sceneRegistry.nerveMeshes);
  push(sceneRegistry.vesselMeshes);
  return out;
}

function pickSmartViewDir(
  system: StudyEntitySystem,
  id: string,
  center: THREE.Vector3,
): THREE.Vector3 {
  const isPosteriorMuscle =
    system === 'muscle' &&
    (POSTERIOR_MUSCLE_IDS.has(id) ||
      MUSCLES_BY_ID[id]?.region === 'back' ||
      MUSCLES_BY_ID[id]?.region === 'hip_gluteal');
  const isPosteriorBone =
    system === 'bone' &&
    (id === 'scapula' ||
      id === 'sacrum' ||
      id === 'coccyx' ||
      id === 'os_occipitale' ||
      id.startsWith('vertebrae_'));

  const goBack = isPosteriorMuscle || isPosteriorBone || center.z < -0.02;
  const xSign = center.x >= 0 ? 1 : -1;
  const lateralOffset = Math.abs(center.x) > 0.12 ? 0.42 * xSign : 0.14 * xSign;
  return new THREE.Vector3(lateralOffset, 0.16, goBack ? -1 : 1).normalize();
}

interface PinGeom {
  position: [number, number, number];
  dir: THREE.Vector3;
  length: number;
  headRadius: number;
}

/**
 * FAZ 5 Zil Sınavı 3D Hedef Yöneticisi:
 * - Hedef mesh(ler)i parlak altın/kehribar renkle vurgular.
 * - `Gölgele` açıkken hedef dışı tüm görünür yapıları %14 X-Ray cam yapar.
 * - Orantılı laboratuvar iğnesini dış yüzeye, gövdeden dışa dönük yerleştirir.
 * - İstasyon değişince veya `Odaklan` basılınca akıllı yönden (ön/arka/3/4) yumuşak kamera odaklanması yapar.
 */
export function BellExamPin() {
  const { invalidate } = useThree();
  const stage = useStudyStore((s) => s.bellExam.stage);
  const currentIndex = useStudyStore((s) => s.bellExam.currentIndex);
  const stations = useStudyStore((s) => s.bellExam.stations);
  const dimSurrounding = useStudyStore((s) => s.bellExam.dimSurrounding);
  const refocusSeq = useStudyStore((s) => s.bellExam.refocusSeq);
  const setBellPinPosition = useStudyStore((s) => s.setBellPinPosition);

  const musclesStatus = useViewerStore((s) => s.musclesStatus);
  const jointsStatus = useViewerStore((s) => s.jointsStatus);
  const nervesStatus = useViewerStore((s) => s.nervesStatus);
  const vascularStatus = useViewerStore((s) => s.vascularStatus);

  const [pin, setPin] = useState<PinGeom | null>(null);
  const animRef = useRef<{
    active: boolean;
    goalPos: THREE.Vector3;
    goalTarget: THREE.Vector3;
  }>({
    active: false,
    goalPos: new THREE.Vector3(),
    goalTarget: new THREE.Vector3(),
  });
  const lastRefocusRef = useRef(0);
  const lastStationKeyRef = useRef('');

  // Yumuşak kamera lerp (frameloop="demand" dostu)
  useFrame((_, delta) => {
    const anim = animRef.current;
    if (!anim.active) return;
    const pose = getLiveCameraPose();
    if (!pose) {
      anim.active = false;
      return;
    }
    const alpha = 1 - Math.exp(-9 * Math.min(delta, 0.05));
    const curPos = new THREE.Vector3(...pose.position).lerp(anim.goalPos, alpha);
    const curTgt = new THREE.Vector3(...pose.target).lerp(anim.goalTarget, alpha);
    const done =
      curPos.distanceTo(anim.goalPos) < 0.004 &&
      curTgt.distanceTo(anim.goalTarget) < 0.004;
    if (done) {
      applyLiveCameraPose({
        position: [anim.goalPos.x, anim.goalPos.y, anim.goalPos.z],
        target: [anim.goalTarget.x, anim.goalTarget.y, anim.goalTarget.z],
      });
      anim.active = false;
    } else {
      applyLiveCameraPose({
        position: [curPos.x, curPos.y, curPos.z],
        target: [curTgt.x, curTgt.y, curTgt.z],
      });
      invalidate();
    }
  });

  useEffect(() => {
    if (stage !== 'active') {
      setPin(null);
      animRef.current.active = false;
      return;
    }

    const station = stations[currentIndex];
    if (!station) return;

    let restores: Array<() => void> = [];
    let cancelled = false;

    const timer = window.setTimeout(() => {
      if (cancelled) return;
      const targetMeshes = findTargetMeshes(station.system, station.id);
      if (targetMeshes.length === 0) {
        setPin(null);
        return;
      }

      const targetSet = new Set<THREE.Mesh>(targetMeshes);
      const box = new THREE.Box3();
      for (const m of targetMeshes) box.expandByObject(m);
      if (box.isEmpty()) return;

      const center = new THREE.Vector3();
      const size = new THREE.Vector3();
      box.getCenter(center);
      box.getSize(size);
      const sphere = new THREE.Sphere();
      box.getBoundingSphere(sphere);

      const maxDim = Math.max(size.x, size.y, size.z, 0.02);
      const dir = pickSmartViewDir(station.system, station.id, center);

      // İğne ucu hedef yüzeyin dışına doğru otursun (kafatasının içinden çıkmasın)
      const surfaceOffset = new THREE.Vector3(
        dir.x * (size.x * 0.38),
        dir.y * (size.y * 0.38),
        dir.z * (size.z * 0.38),
      );
      const tipPos = center.clone().add(surfaceOffset);
      const pinLength = THREE.MathUtils.clamp(maxDim * 0.65, 0.035, 0.11);
      const headRadius = pinLength * 0.14;

      setPin({
        position: [tipPos.x, tipPos.y, tipPos.z],
        dir,
        length: pinLength,
        headRadius,
      });
      setBellPinPosition([tipPos.x, tipPos.y, tipPos.z]);

      // Materyal vurgusu + çevre gölgeleme
      const allMeshes = collectAllVisibleSceneMeshes();
      const nextRestores: Array<() => void> = [];

      for (const mesh of allMeshes) {
        const isTarget = targetSet.has(mesh);
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        for (const mat of mats) {
          if (!(mat instanceof THREE.MeshStandardMaterial)) continue;
          const prevColor = mat.color.clone();
          const prevEmissive = mat.emissive.clone();
          const prevInt = mat.emissiveIntensity;
          const prevOpacity = mat.opacity;
          const prevTransparent = mat.transparent;
          const prevDepthWrite = mat.depthWrite;

          if (isTarget) {
            mat.color.copy(TARGET_COLOR);
            mat.emissive.copy(TARGET_EMISSIVE);
            mat.emissiveIntensity = 0.75;
            mat.opacity = 1;
            mat.transparent = false;
            mat.depthWrite = true;
          } else if (dimSurrounding) {
            mat.color.copy(prevColor).lerp(DIM_COLOR, 0.35);
            mat.emissiveIntensity = 0;
            mat.opacity = 0.14;
            mat.transparent = true;
            mat.depthWrite = false;
          } else {
            mat.color.copy(prevColor).lerp(DIM_COLOR, 0.25);
            mat.emissiveIntensity = prevInt * 0.4;
          }
          mat.needsUpdate = true;

          nextRestores.push(() => {
            mat.color.copy(prevColor);
            mat.emissive.copy(prevEmissive);
            mat.emissiveIntensity = prevInt;
            mat.opacity = prevOpacity;
            mat.transparent = prevTransparent;
            mat.depthWrite = prevDepthWrite;
            mat.needsUpdate = true;
          });
        }
      }
      restores = nextRestores;

      // Kamera odaklanması (yeni istasyonda veya Odaklan butonuna basıldığında)
      const stationKey = `${currentIndex}:${station.system}:${station.id}`;
      const needFocus =
        stationKey !== lastStationKeyRef.current ||
        refocusSeq !== lastRefocusRef.current;

      if (needFocus) {
        lastStationKeyRef.current = stationKey;
        lastRefocusRef.current = refocusSeq;
        const dist = THREE.MathUtils.clamp(sphere.radius * 3.4, 0.24, 1.05);
        animRef.current.goalTarget.copy(center);
        animRef.current.goalPos.copy(center).addScaledVector(dir, dist);
        animRef.current.active = true;
      }

      invalidate();
    }, 110);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      for (const r of restores) r();
      invalidate();
    };
  }, [
    stage,
    currentIndex,
    stations,
    dimSurrounding,
    refocusSeq,
    musclesStatus,
    jointsStatus,
    nervesStatus,
    vascularStatus,
    setBellPinPosition,
    invalidate,
  ]);

  const pinQuat = useMemo(() => {
    if (!pin) return new THREE.Quaternion();
    return new THREE.Quaternion().setFromUnitVectors(UP_VEC, pin.dir);
  }, [pin]);

  if (stage !== 'active' || !pin) return null;

  return (
    <group position={pin.position} quaternion={pinQuat} renderOrder={1000}>
      {/* İnce laboratuvar iğnesi (ucu tam yüzeyde, sapı dışarı doğru) */}
      <mesh position={[0, pin.length / 2, 0]}>
        <cylinderGeometry args={[pin.headRadius * 0.26, pin.headRadius * 0.08, pin.length, 8]} />
        <meshStandardMaterial
          color="#fef08a"
          emissive="#f59e0b"
          emissiveIntensity={0.85}
          roughness={0.25}
          metalness={0.65}
          depthTest={false}
        />
      </mesh>
      {/* Orantılı küçük kafa küresi */}
      <mesh position={[0, pin.length, 0]}>
        <sphereGeometry args={[pin.headRadius, 14, 14]} />
        <meshStandardMaterial
          color="#fbbf24"
          emissive="#f59e0b"
          emissiveIntensity={1.0}
          roughness={0.2}
          depthTest={false}
        />
      </mesh>
    </group>
  );
}
