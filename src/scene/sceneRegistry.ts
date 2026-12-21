import * as THREE from 'three';
import { disposeGeometryBvh } from '../utils/bvhSetup';
import type {
  AnatomicalLandmark,
  AnatomicalSide,
  InsertionAttachmentType,
  JointStructureType,
  MuscleMeshCategory,
  NerveMeshMaterialKind,
  VesselCategory,
} from '../types/anatomy';
import {
  applyProceduralPbrToMaterial,
  ensureGeometryUVs,
} from './proceduralTextures';
import type { ProceduralMaterialKind } from './proceduralTextures';

export interface OriginalMaterialSnapshot {
  material: THREE.Material;
  color: THREE.Color | null;
  emissive: THREE.Color | null;
  emissiveIntensity: number;
  opacity: number;
  transparent: boolean;
  depthWrite: boolean;
}

export interface IndexedBoneMesh {
  system: 'bone';
  mesh: THREE.Mesh;
  meshName: string;
  boneId: string | null;
  auxiliaryId: string | null;
  side: AnatomicalSide;
  partLabel: string;
  materials: OriginalMaterialSnapshot[];
}

export interface IndexedMuscleMesh {
  system: 'muscle';
  mesh: THREE.Mesh;
  meshName: string;
  muscleId: string | null;
  category: MuscleMeshCategory;
  side: AnatomicalSide;
  partLabel: string;
  materials: OriginalMaterialSnapshot[];
}

export interface IndexedInsertionMesh {
  system: 'insertion';
  mesh: THREE.Mesh;
  meshName: string;
  muscleId: string | null;
  attachmentType: InsertionAttachmentType;
  side: AnatomicalSide;
  displayMuscleName: string;
  materials: OriginalMaterialSnapshot[];
}

export interface IndexedJointMesh {
  system: 'joint';
  mesh: THREE.Mesh;
  meshName: string;
  jointId: string | null;
  structureType: JointStructureType;
  side: AnatomicalSide;
  partLabel: string;
  materials: OriginalMaterialSnapshot[];
}

export interface IndexedNerveMesh {
  system: 'nerve';
  mesh: THREE.Mesh;
  meshName: string;
  nerveId: string | null;
  materialKind: NerveMeshMaterialKind;
  side: AnatomicalSide;
  partLabel: string;
  materials: OriginalMaterialSnapshot[];
}

export interface IndexedVesselMesh {
  system: 'vessel';
  mesh: THREE.Mesh;
  meshName: string;
  vesselId: string | null;
  category: VesselCategory;
  side: AnatomicalSide;
  partLabel: string;
  materials: OriginalMaterialSnapshot[];
}

/**
 * İskelet, kas, tutunma izleri (Origo/Insertio), eklem/bağ, sinir, damar ve 3D çıkıntı
 * pinlerinin tek bir birleşik raycaster tarafından mesafe sıralı taranması için kayıt defteri.
 */
export const sceneRegistry = {
  skeletonMeshes: [] as IndexedBoneMesh[],
  muscleMeshes: [] as IndexedMuscleMesh[],
  insertionMeshes: [] as IndexedInsertionMesh[],
  jointMeshes: [] as IndexedJointMesh[],
  nerveMeshes: [] as IndexedNerveMesh[],
  vesselMeshes: [] as IndexedVesselMesh[],
  pinsInstancedMesh: null as THREE.InstancedMesh | null,
  visibleLandmarks: [] as AnatomicalLandmark[],
};

export interface GlbProbeResult {
  exists: boolean;
  fileSizeBytes: number | null;
}

/**
 * Bir .glb dosyasının gerçekten mevcut bir ikili glTF dosyası olduğunu doğrular.
 * Vite / SPA HTML fallback yanıtlarını veya bozuk küçük dosyaları reddeder.
 */
export async function probeGlbAsset(
  url: string,
  signal: AbortSignal,
): Promise<GlbProbeResult> {
  try {
    const headRes = await fetch(url, {
      method: 'HEAD',
      cache: 'no-store',
      signal,
    });

    if (!headRes.ok) {
      return { exists: false, fileSizeBytes: null };
    }

    const contentType = (headRes.headers.get('content-type') ?? '').toLowerCase();
    if (
      contentType.includes('text/html') ||
      contentType.includes('text/plain') ||
      contentType.includes('application/xhtml') ||
      contentType.includes('javascript')
    ) {
      return { exists: false, fileSizeBytes: null };
    }

    const contentLengthHeader = headRes.headers.get('content-length');
    const parsedLength = contentLengthHeader
      ? Number.parseInt(contentLengthHeader, 10)
      : NaN;
    const fileSizeBytes = Number.isFinite(parsedLength) ? parsedLength : null;

    if (fileSizeBytes !== null && fileSizeBytes < 12) {
      return { exists: false, fileSizeBytes: null };
    }

    const rangeRes = await fetch(url, {
      method: 'GET',
      headers: { Range: 'bytes=0-3' },
      cache: 'no-store',
      signal,
    });

    if (!rangeRes.ok) {
      return { exists: false, fileSizeBytes: null };
    }

    const rangeType = (rangeRes.headers.get('content-type') ?? '').toLowerCase();
    if (rangeType.includes('text/html') || rangeType.includes('text/plain')) {
      return { exists: false, fileSizeBytes: null };
    }

    const reader = rangeRes.body?.getReader();
    let headerBytes: Uint8Array;
    if (reader) {
      const { value } = await reader.read();
      await reader.cancel();
      headerBytes = value ?? new Uint8Array(0);
    } else {
      const buf = await rangeRes.arrayBuffer();
      headerBytes = new Uint8Array(buf, 0, Math.min(4, buf.byteLength));
    }

    const isGlbMagic =
      headerBytes.length >= 4 &&
      headerBytes[0] === 0x67 &&
      headerBytes[1] === 0x6c &&
      headerBytes[2] === 0x54 &&
      headerBytes[3] === 0x46;

    return {
      exists: isGlbMagic,
      fileSizeBytes: isGlbMagic ? fileSizeBytes : null,
    };
  } catch {
    return { exists: false, fileSizeBytes: null };
  }
}

export function disposeObject3D(root: THREE.Object3D): void {
  const textureKeys = [
    'map',
    'normalMap',
    'roughnessMap',
    'metalnessMap',
    'aoMap',
    'emissiveMap',
    'bumpMap',
    'alphaMap',
    'lightMap',
  ] as const;

  const disposedTextures = new Set<THREE.Texture>();

  root.traverse((node) => {
    if (!(node instanceof THREE.Mesh)) return;

    if (node.geometry instanceof THREE.BufferGeometry) {
      disposeGeometryBvh(node.geometry);
      node.geometry.dispose();
    }

    const materials = Array.isArray(node.material) ? node.material : [node.material];
    for (const mat of materials) {
      if (!mat) continue;
      const matRecord = mat as unknown as Record<string, unknown>;
      for (const key of textureKeys) {
        const value = matRecord[key];
        if (
          value instanceof THREE.Texture &&
          !value.userData?.isSharedProcedural &&
          !disposedTextures.has(value)
        ) {
          disposedTextures.add(value);
          value.dispose();
        }
      }
      mat.dispose();
    }
  });
}

export function snapshotAndCloneMaterials(
  mesh: THREE.Mesh,
  roughnessBounds: [number, number] = [0.45, 0.75],
  proceduralKind?: ProceduralMaterialKind,
): OriginalMaterialSnapshot[] {
  if (proceduralKind && mesh.geometry instanceof THREE.BufferGeometry) {
    ensureGeometryUVs(mesh.geometry, proceduralKind === 'muscle' ? 11.5 : 9.0);
  }

  const rawMaterials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
  const clonedMaterials = rawMaterials.map((mat) => {
    const cloned = mat.clone();
    if (proceduralKind) {
      applyProceduralPbrToMaterial(cloned, proceduralKind);
    } else if (cloned instanceof THREE.MeshStandardMaterial) {
      cloned.roughness = Math.max(
        roughnessBounds[0],
        Math.min(roughnessBounds[1], cloned.roughness),
      );
      cloned.metalness = Math.min(0.08, cloned.metalness);
    }
    return cloned;
  });

  mesh.material = Array.isArray(mesh.material) ? clonedMaterials : clonedMaterials[0];

  return clonedMaterials.map((mat) => {
    const std = mat as THREE.MeshStandardMaterial;
    return {
      material: mat,
      color: 'color' in std && std.color instanceof THREE.Color ? std.color.clone() : null,
      emissive:
        'emissive' in std && std.emissive instanceof THREE.Color
          ? std.emissive.clone()
          : null,
      emissiveIntensity:
        'emissiveIntensity' in std && typeof std.emissiveIntensity === 'number'
          ? std.emissiveIntensity
          : 0,
      opacity: mat.opacity,
      transparent: mat.transparent,
      depthWrite: mat.depthWrite,
    };
  });
}

export function applyMaterialTint(
  snap: OriginalMaterialSnapshot,
  color: THREE.Color,
  colorMix: number,
  emissive: THREE.Color,
  emissiveIntensity: number,
): void {
  const std = snap.material as THREE.MeshStandardMaterial;
  if (snap.color && 'color' in std && std.color instanceof THREE.Color) {
    std.color.copy(snap.color).lerp(color, colorMix);
  }
  if (snap.emissive && 'emissive' in std && std.emissive instanceof THREE.Color) {
    std.emissive.copy(emissive);
    std.emissiveIntensity = emissiveIntensity;
  }
  snap.material.opacity = 1;
  snap.material.transparent = false;
  snap.material.depthWrite = true;
}
