import * as THREE from 'three';
import {
  acceleratedRaycast,
  computeBoundsTree,
  disposeBoundsTree,
} from 'three-mesh-bvh';

let bvhPatched = false;

interface BvhGeometryHandle {
  boundsTree?: unknown;
  computeBoundsTree?: () => unknown;
  disposeBoundsTree?: () => void;
}

/**
 * Three.js BufferGeometry ve Mesh prototiplerine three-mesh-bvh
 * hızlandırılmış raycasting metodlarını tek seferlik bağlar.
 */
export function ensureBvhPatched(): void {
  if (bvhPatched) return;

  Object.assign(THREE.BufferGeometry.prototype, {
    computeBoundsTree,
    disposeBoundsTree,
  });
  THREE.Mesh.prototype.raycast = acceleratedRaycast;

  bvhPatched = true;
}

export function buildGeometryBvh(geometry: THREE.BufferGeometry): void {
  ensureBvhPatched();
  const handle = geometry as unknown as BvhGeometryHandle;
  if (!handle.boundsTree && typeof handle.computeBoundsTree === 'function') {
    handle.computeBoundsTree();
  }
}

export function disposeGeometryBvh(geometry: THREE.BufferGeometry): void {
  const handle = geometry as unknown as BvhGeometryHandle;
  if (handle.boundsTree && typeof handle.disposeBoundsTree === 'function') {
    handle.disposeBoundsTree();
  }
}
