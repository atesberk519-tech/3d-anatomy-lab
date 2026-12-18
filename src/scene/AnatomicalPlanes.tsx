import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { useViewerStore } from '../store/useViewerStore';
import { useQuizStore } from '../store/useQuizStore';

const NOOP_RAYCAST = () => null;

function createPlaneBorderGeometry(w: number, h: number): THREE.BufferGeometry {
  const hw = w / 2;
  const hh = h / 2;
  const pts = [
    new THREE.Vector3(-hw, -hh, 0),
    new THREE.Vector3(hw, -hh, 0),
    new THREE.Vector3(hw, hh, 0),
    new THREE.Vector3(-hw, hh, 0),
    new THREE.Vector3(-hw, -hh, 0),
  ];
  return new THREE.BufferGeometry().setFromPoints(pts);
}

function createAxisLineGeometry(
  from: [number, number, number],
  to: [number, number, number],
): THREE.BufferGeometry {
  return new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(...from),
    new THREE.Vector3(...to),
  ]);
}

/**
 * 3D Anatomik Düzlemler ve Hareket Eksenleri:
 * - Harici .glb kullanmadan doğrudan iskeletin merkezlenmiş dünya koordinatına (0,0,0)
 *   ve gerçek boyutlarına (`sceneFitRadius`) hizalanır.
 * - TÜM mesh ve çizgilerde `raycast={() => null}` ile tıklama geçirgenliği sağlanır;
 *   düzlemler açıkken arkadaki kemik, kas, bağ ve sinirlere sorunsuz tıklanabilir.
 * - Pratik Sınav aktifken otomatik gizlenir.
 */
export function AnatomicalPlanes() {
  const { invalidate } = useThree();
  const planes = useViewerStore((s) => s.planes);
  const sceneFitRadius = useViewerStore((s) => s.sceneFitRadius);
  const quizStage = useQuizStore((s) => s.stage);

  const isQuizActive = quizStage === 'active';
  const anyVisible =
    !isQuizActive &&
    (planes.sagittal || planes.frontal || planes.transverse || planes.axes);

  const dims = useMemo(() => {
    const height = Math.max(sceneFitRadius * 2.18, 2.25);
    const width = Math.max(sceneFitRadius * 1.12, 1.15);
    const depth = Math.max(sceneFitRadius * 0.96, 1.0);
    return { height, width, depth };
  }, [sceneFitRadius]);

  const geometries = useMemo(() => {
    const sagBorder = createPlaneBorderGeometry(dims.depth, dims.height);
    const frontBorder = createPlaneBorderGeometry(dims.width, dims.height);
    const transBorder = createPlaneBorderGeometry(dims.width, dims.depth);

    const axisX = createAxisLineGeometry(
      [-dims.width * 0.65, 0, 0],
      [dims.width * 0.65, 0, 0],
    );
    const axisY = createAxisLineGeometry(
      [0, -dims.height * 0.56, 0],
      [0, dims.height * 0.56, 0],
    );
    const axisZ = createAxisLineGeometry(
      [0, 0, -dims.depth * 0.68],
      [0, 0, dims.depth * 0.68],
    );

    return { sagBorder, frontBorder, transBorder, axisX, axisY, axisZ };
  }, [dims]);

  useEffect(() => {
    return () => {
      geometries.sagBorder.dispose();
      geometries.frontBorder.dispose();
      geometries.transBorder.dispose();
      geometries.axisX.dispose();
      geometries.axisY.dispose();
      geometries.axisZ.dispose();
    };
  }, [geometries]);

  useEffect(() => {
    invalidate();
  }, [planes, isQuizActive, invalidate]);

  if (!anyVisible) return null;

  return (
    <group name="anatomical_planes_group">
      {/* 1) Sagittal (Median) Düzlem — Sağ / Sol (Mavi/Camgöbeği) */}
      {planes.sagittal && (
        <group rotation={[0, Math.PI / 2, 0]}>
          <mesh raycast={NOOP_RAYCAST} renderOrder={2}>
            <planeGeometry args={[dims.depth, dims.height]} />
            <meshBasicMaterial
              color="#38bdf8"
              transparent
              opacity={0.14}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
          <lineLoop geometry={geometries.sagBorder} raycast={NOOP_RAYCAST}>
            <lineBasicMaterial color="#38bdf8" transparent opacity={0.62} />
          </lineLoop>
        </group>
      )}

      {/* 2) Frontal (Koronal) Düzlem — Ön / Arka (Zümrüt/Yeşil) */}
      {planes.frontal && (
        <group>
          <mesh raycast={NOOP_RAYCAST} renderOrder={2}>
            <planeGeometry args={[dims.width, dims.height]} />
            <meshBasicMaterial
              color="#10b981"
              transparent
              opacity={0.14}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
          <lineLoop geometry={geometries.frontBorder} raycast={NOOP_RAYCAST}>
            <lineBasicMaterial color="#10b981" transparent opacity={0.62} />
          </lineLoop>
        </group>
      )}

      {/* 3) Transvers (Horizontal) Düzlem — Üst / Alt (Amber/Turuncu) */}
      {planes.transverse && (
        <group rotation={[Math.PI / 2, 0, 0]}>
          <mesh raycast={NOOP_RAYCAST} renderOrder={2}>
            <planeGeometry args={[dims.width, dims.depth]} />
            <meshBasicMaterial
              color="#f59e0b"
              transparent
              opacity={0.14}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
          <lineLoop geometry={geometries.transBorder} raycast={NOOP_RAYCAST}>
            <lineBasicMaterial color="#f59e0b" transparent opacity={0.65} />
          </lineLoop>
        </group>
      )}

      {/* 4) 3 Dik Hareket Ekseni (Mediolateral X, Vertikal Y, Anteroposterior Z) */}
      {planes.axes && (
        <group>
          {/* Mediolateral (X) — Sagittal düzlem hareket ekseni */}
          <lineSegments geometry={geometries.axisX} raycast={NOOP_RAYCAST}>
            <lineBasicMaterial color="#38bdf8" transparent opacity={0.85} />
          </lineSegments>
          <mesh
            position={[dims.width * 0.65, 0, 0]}
            rotation={[0, 0, -Math.PI / 2]}
            raycast={NOOP_RAYCAST}
          >
            <coneGeometry args={[0.018, 0.055, 10]} />
            <meshBasicMaterial color="#38bdf8" />
          </mesh>
          <mesh
            position={[-dims.width * 0.65, 0, 0]}
            rotation={[0, 0, Math.PI / 2]}
            raycast={NOOP_RAYCAST}
          >
            <coneGeometry args={[0.018, 0.055, 10]} />
            <meshBasicMaterial color="#38bdf8" />
          </mesh>

          {/* Vertikal (Y) — Transvers düzlem rotasyon ekseni */}
          <lineSegments geometry={geometries.axisY} raycast={NOOP_RAYCAST}>
            <lineBasicMaterial color="#f59e0b" transparent opacity={0.85} />
          </lineSegments>
          <mesh position={[0, dims.height * 0.56, 0]} raycast={NOOP_RAYCAST}>
            <coneGeometry args={[0.018, 0.055, 10]} />
            <meshBasicMaterial color="#f59e0b" />
          </mesh>
          <mesh
            position={[0, -dims.height * 0.56, 0]}
            rotation={[Math.PI, 0, 0]}
            raycast={NOOP_RAYCAST}
          >
            <coneGeometry args={[0.018, 0.055, 10]} />
            <meshBasicMaterial color="#f59e0b" />
          </mesh>

          {/* Anteroposterior (Z) — Frontal düzlem abdüksiyon/addüksiyon ekseni */}
          <lineSegments geometry={geometries.axisZ} raycast={NOOP_RAYCAST}>
            <lineBasicMaterial color="#10b981" transparent opacity={0.85} />
          </lineSegments>
          <mesh
            position={[0, 0, dims.depth * 0.68]}
            rotation={[Math.PI / 2, 0, 0]}
            raycast={NOOP_RAYCAST}
          >
            <coneGeometry args={[0.018, 0.055, 10]} />
            <meshBasicMaterial color="#10b981" />
          </mesh>
          <mesh
            position={[0, 0, -dims.depth * 0.68]}
            rotation={[-Math.PI / 2, 0, 0]}
            raycast={NOOP_RAYCAST}
          >
            <coneGeometry args={[0.018, 0.055, 10]} />
            <meshBasicMaterial color="#10b981" />
          </mesh>
        </group>
      )}
    </group>
  );
}
