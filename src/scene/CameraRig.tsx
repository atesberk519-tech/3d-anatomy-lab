import { useEffect, useRef } from 'react';
import type { ComponentRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { useViewerStore } from '../store/useViewerStore';
import { registerCameraBridge } from './cameraBridge';
import type { CameraPreset } from '../types/anatomy';

const ZERO_TARGET = new THREE.Vector3(0, 0, 0);

/**
 * Standart anatomik yönlere göre birim kamera yön vektörleri (+Z: Ön/Anterior).
 * Üst/Alt eksenlerinde OrbitControls gimbal kilidini önlemek için minimal Z kayması eklenir.
 */
const PRESET_DIRECTIONS: Record<CameraPreset, THREE.Vector3> = {
  front: new THREE.Vector3(0, 0, 1),
  back: new THREE.Vector3(0, 0, -1),
  right: new THREE.Vector3(-1, 0, 0),
  left: new THREE.Vector3(1, 0, 0),
  top: new THREE.Vector3(0, 1, 0.002).normalize(),
  bottom: new THREE.Vector3(0, -1, 0.002).normalize(),
};

interface AnimationState {
  active: boolean;
  goalPosition: THREE.Vector3;
  goalTarget: THREE.Vector3;
  goalSpherical: THREE.Spherical;
}

const currentOffset = new THREE.Vector3();
const currentSpherical = new THREE.Spherical();
const nextOffset = new THREE.Vector3();

export function CameraRig() {
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null);
  const { camera, invalidate } = useThree();

  const cameraCommand = useViewerStore((s) => s.cameraCommand);
  const sceneFitRadius = useViewerStore((s) => s.sceneFitRadius);
  const clearActivePreset = useViewerStore((s) => s.clearActivePreset);

  const animRef = useRef<AnimationState>({
    active: false,
    goalPosition: new THREE.Vector3(0, 0, 3.45),
    goalTarget: new THREE.Vector3(0, 0, 0),
    goalSpherical: new THREE.Spherical(3.45, Math.PI / 2, 0),
  });

  const lastSeqRef = useRef<number>(0);

  /**
   * Verilen yarı-yükseklik (halfHeight) için nesnenin dikey görünümün ~%78'ini
   * dolduracağı ideal kamera mesafesini hesaplar.
   */
  const computeFitDistance = (halfHeight: number, fillRatio = 0.78): number => {
    const fovDeg = camera instanceof THREE.PerspectiveCamera ? camera.fov : 42;
    const halfFovRad = THREE.MathUtils.degToRad(fovDeg / 2);
    return halfHeight / (fillRatio * Math.tan(halfFovRad));
  };

  const minDistance = Math.max(0.22, sceneFitRadius * 0.22);
  const maxDistance = Math.max(5.5, sceneFitRadius * 5.8);

  // Sahne ölçeği değiştiğinde (ör. gerçek iskelet yüklendiğinde) %78 kadraja oturt
  useEffect(() => {
    const dist = computeFitDistance(sceneFitRadius, 0.78);
    camera.position.set(0, 0, dist);
    if (controlsRef.current) {
      controlsRef.current.target.copy(ZERO_TARGET);
      controlsRef.current.update();
    }
    invalidate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sceneFitRadius]);

  // Kayıtlı Görünümler için canlı kamera köprüsünü kaydet
  useEffect(() => {
    return registerCameraBridge(
      () => {
        const controls = controlsRef.current;
        const tgt = controls ? controls.target : ZERO_TARGET;
        return {
          position: [
            Number(camera.position.x.toFixed(4)),
            Number(camera.position.y.toFixed(4)),
            Number(camera.position.z.toFixed(4)),
          ],
          target: [
            Number(tgt.x.toFixed(4)),
            Number(tgt.y.toFixed(4)),
            Number(tgt.z.toFixed(4)),
          ],
        };
      },
      (pose) => {
        animRef.current.active = false;
        camera.position.set(...pose.position);
        if (controlsRef.current) {
          controlsRef.current.target.set(...pose.target);
          controlsRef.current.update();
        }
        invalidate();
      },
    );
  }, [camera, invalidate]);

  // Toolbar ve odaklanma komutlarını yumuşak küresel geçişe çevir
  useEffect(() => {
    if (!cameraCommand || cameraCommand.seq === lastSeqRef.current) {
      return;
    }
    lastSeqRef.current = cameraCommand.seq;

    const controls = controlsRef.current;
    const currentTarget = controls ? controls.target.clone() : ZERO_TARGET.clone();
    const fitDistance = computeFitDistance(sceneFitRadius, 0.78);

    const startTransition = (target: THREE.Vector3, offset: THREE.Vector3) => {
      animRef.current.goalTarget.copy(target);
      animRef.current.goalPosition.copy(target).add(offset);
      animRef.current.goalSpherical.setFromVector3(offset);
      animRef.current.goalSpherical.makeSafe();
      animRef.current.active = true;
      invalidate();
    };

    if (cameraCommand.type === 'preset') {
      const offset = PRESET_DIRECTIONS[cameraCommand.preset]
        .clone()
        .multiplyScalar(fitDistance);
      startTransition(ZERO_TARGET, offset);
      return;
    }

    if (cameraCommand.type === 'reset') {
      const offset = PRESET_DIRECTIONS.front.clone().multiplyScalar(fitDistance);
      startTransition(ZERO_TARGET, offset);
      return;
    }

    if (cameraCommand.type === 'zoom') {
      const offset = camera.position.clone().sub(currentTarget);
      const currentDist = offset.length();
      if (currentDist < 1e-4) {
        offset.set(0, 0, fitDistance);
      } else {
        const factor = cameraCommand.direction === 'in' ? 0.78 : 1.28;
        const nextDist = THREE.MathUtils.clamp(
          currentDist * factor,
          minDistance,
          maxDistance,
        );
        offset.setLength(nextDist);
      }
      startTransition(currentTarget, offset);
      return;
    }

    if (cameraCommand.type === 'focus') {
      const target = new THREE.Vector3(...cameraCommand.center);
      const viewDir = camera.position.clone().sub(currentTarget);
      if (viewDir.lengthSq() < 1e-6) {
        viewDir.set(0, 0.08, 1);
      }
      viewDir.normalize();

      // Seçilen kemiği veya grubu rahat inceleme mesafesine yakınlaştır (~%58 doluluk)
      const focusDist = THREE.MathUtils.clamp(
        computeFitDistance(Math.max(cameraCommand.radius, 0.12), 0.56),
        minDistance,
        fitDistance * 0.92,
      );
      startTransition(target, viewDir.multiplyScalar(focusDist));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cameraCommand, sceneFitRadius, minDistance, maxDistance, invalidate]);

  // frameloop="demand" altında animasyon bitene kadar kare iste; bitince render döngüsünü durdur
  useFrame((_, delta) => {
    const anim = animRef.current;
    const controls = controlsRef.current;
    if (!anim.active || !controls) return;

    const alpha = 1 - Math.exp(-8.5 * Math.min(delta, 0.05));

    controls.target.lerp(anim.goalTarget, alpha);

    currentOffset.copy(camera.position).sub(controls.target);
    currentSpherical.setFromVector3(currentOffset);

    const deltaTheta = Math.atan2(
      Math.sin(anim.goalSpherical.theta - currentSpherical.theta),
      Math.cos(anim.goalSpherical.theta - currentSpherical.theta),
    );

    currentSpherical.radius = THREE.MathUtils.lerp(
      currentSpherical.radius,
      anim.goalSpherical.radius,
      alpha,
    );
    currentSpherical.phi = THREE.MathUtils.lerp(
      currentSpherical.phi,
      anim.goalSpherical.phi,
      alpha,
    );
    currentSpherical.theta += deltaTheta * alpha;
    currentSpherical.makeSafe();

    nextOffset.setFromSpherical(currentSpherical);
    camera.position.copy(controls.target).add(nextOffset);
    controls.update();

    const posDone = camera.position.distanceTo(anim.goalPosition) < 0.004;
    const targetDone = controls.target.distanceTo(anim.goalTarget) < 0.004;

    if (posDone && targetDone) {
      camera.position.copy(anim.goalPosition);
      controls.target.copy(anim.goalTarget);
      controls.update();
      anim.active = false;
      invalidate();
    } else {
      invalidate();
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      enablePan
      screenSpacePanning
      rotateSpeed={0.75}
      zoomSpeed={0.9}
      minDistance={minDistance}
      maxDistance={maxDistance}
      touches={{
        ONE: THREE.TOUCH.ROTATE,
        TWO: THREE.TOUCH.DOLLY_PAN,
      }}
      onStart={() => {
        if (animRef.current.active) {
          animRef.current.active = false;
        }
        clearActivePreset();
      }}
    />
  );
}
