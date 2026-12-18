import * as THREE from 'three';

export type ProceduralMaterialKind =
  | 'bone'
  | 'cartilage'
  | 'tooth'
  | 'muscle'
  | 'tendon'
  | 'fascia'
  | 'ligament'
  | 'capsule'
  | 'disc_meniscus'
  | 'bursa'
  | 'nerve'
  | 'ganglion'
  | 'spinal_cord';

interface TextureBundle {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  roughness: number;
  metalness: number;
  bumpScale: number;
  baseTint: THREE.Color;
}

let cachedLibrary: Record<ProceduralMaterialKind, TextureBundle> | null = null;

/** Deterministik hafif sahte rastgele sayı üreteci (her yüklemede tutarlı doku) */
function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0xffffffff;
  };
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  isColorMap: boolean,
  repeat = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.colorSpace = isColorMap ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = 4;
  tex.userData.isSharedProcedural = true;
  tex.needsUpdate = true;
  return tex;
}

function createCanvas(size = 256): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('2D canvas context oluşturulamadı');
  }
  return [canvas, ctx];
}

function buildBoneBundle(): TextureBundle {
  const size = 256;
  const rng = createRng(104729);

  // 1) Renk haritası: sıcak fildişi / krem organik kemik tonu
  const [mapCanvas, mapCtx] = createCanvas(size);
  mapCtx.fillStyle = '#e5dcc9';
  mapCtx.fillRect(0, 0, size, size);

  // Yumuşak mineral ton dalgalanmaları
  for (let i = 0; i < 90; i += 1) {
    const x = rng() * size;
    const y = rng() * size;
    const r = 14 + rng() * 40;
    const warm = rng() > 0.45;
    const grad = mapCtx.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, warm ? 'rgba(202, 184, 154, 0.14)' : 'rgba(248, 243, 232, 0.12)');
    grad.addColorStop(1, 'rgba(229, 220, 201, 0)');
    mapCtx.fillStyle = grad;
    mapCtx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // Çok ince kortikal mikro gözenek ve ince uzunlamasına lamella izleri
  for (let i = 0; i < 650; i += 1) {
    const x = rng() * size;
    const y = rng() * size;
    const w = 1 + rng() * 1.6;
    const h = 2 + rng() * 6;
    mapCtx.fillStyle =
      rng() > 0.5 ? 'rgba(168, 149, 121, 0.11)' : 'rgba(255, 250, 240, 0.09)';
    mapCtx.fillRect(x, y, w, h);
  }

  // 2) Bump haritası: ince kemik gözenek dokusu
  const [bumpCanvas, bumpCtx] = createCanvas(size);
  bumpCtx.fillStyle = '#808080';
  bumpCtx.fillRect(0, 0, size, size);
  for (let i = 0; i < 1200; i += 1) {
    const x = rng() * size;
    const y = rng() * size;
    const v = Math.floor(105 + rng() * 48);
    const radius = 0.8 + rng() * 2.1;
    bumpCtx.fillStyle = `rgb(${v},${v},${v})`;
    bumpCtx.beginPath();
    bumpCtx.arc(x, y, radius, 0, Math.PI * 2);
    bumpCtx.fill();
  }

  // 3) Roughness haritası: mat-yarı mat doğal kemik pürüzlülüğü
  const [roughCanvas, roughCtx] = createCanvas(size);
  roughCtx.fillStyle = '#b4b4b4';
  roughCtx.fillRect(0, 0, size, size);
  for (let i = 0; i < 220; i += 1) {
    const x = rng() * size;
    const y = rng() * size;
    const r = 8 + rng() * 26;
    const v = Math.floor(155 + rng() * 55);
    roughCtx.fillStyle = `rgba(${v},${v},${v},0.28)`;
    roughCtx.beginPath();
    roughCtx.arc(x, y, r, 0, Math.PI * 2);
    roughCtx.fill();
  }

  return {
    map: finalizeTexture(mapCanvas, true, 1),
    bumpMap: finalizeTexture(bumpCanvas, false, 1),
    roughnessMap: finalizeTexture(roughCanvas, false, 1),
    roughness: 0.62,
    metalness: 0.02,
    bumpScale: 0.0022,
    baseTint: new THREE.Color('#f7f1e6'),
  };
}

function buildCartilageBundle(): TextureBundle {
  const size = 256;
  const rng = createRng(203911);

  const [mapCanvas, mapCtx] = createCanvas(size);
  mapCtx.fillStyle = '#bdd0e0';
  mapCtx.fillRect(0, 0, size, size);
  for (let i = 0; i < 65; i += 1) {
    const x = rng() * size;
    const y = rng() * size;
    const r = 18 + rng() * 42;
    const grad = mapCtx.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, rng() > 0.5 ? 'rgba(232, 244, 252, 0.16)' : 'rgba(148, 178, 204, 0.14)');
    grad.addColorStop(1, 'rgba(189, 208, 224, 0)');
    mapCtx.fillStyle = grad;
    mapCtx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  const [bumpCanvas, bumpCtx] = createCanvas(size);
  bumpCtx.fillStyle = '#808080';
  bumpCtx.fillRect(0, 0, size, size);
  for (let i = 0; i < 320; i += 1) {
    const x = rng() * size;
    const y = rng() * size;
    const v = Math.floor(120 + rng() * 18);
    bumpCtx.fillStyle = `rgb(${v},${v},${v})`;
    bumpCtx.fillRect(x, y, 2, 2);
  }

  const [roughCanvas, roughCtx] = createCanvas(size);
  roughCtx.fillStyle = '#707070';
  roughCtx.fillRect(0, 0, size, size);

  return {
    map: finalizeTexture(mapCanvas, true, 1),
    bumpMap: finalizeTexture(bumpCanvas, false, 1),
    roughnessMap: finalizeTexture(roughCanvas, false, 1),
    roughness: 0.34,
    metalness: 0.02,
    bumpScale: 0.0007,
    baseTint: new THREE.Color('#dce9f4'),
  };
}

function buildToothBundle(): TextureBundle {
  const size = 128;
  const [mapCanvas, mapCtx] = createCanvas(size);
  mapCtx.fillStyle = '#eee9dc';
  mapCtx.fillRect(0, 0, size, size);

  const [bumpCanvas, bumpCtx] = createCanvas(size);
  bumpCtx.fillStyle = '#808080';
  bumpCtx.fillRect(0, 0, size, size);

  const [roughCanvas, roughCtx] = createCanvas(size);
  roughCtx.fillStyle = '#5c5c5c';
  roughCtx.fillRect(0, 0, size, size);

  return {
    map: finalizeTexture(mapCanvas, true, 1),
    bumpMap: finalizeTexture(bumpCanvas, false, 1),
    roughnessMap: finalizeTexture(roughCanvas, false, 1),
    roughness: 0.28,
    metalness: 0.02,
    bumpScale: 0.0004,
    baseTint: new THREE.Color('#f7f4ec'),
  };
}

function buildMuscleBundle(): TextureBundle {
  const size = 256;
  const rng = createRng(314159);

  // 1) Yönlü kas lifi (striation) renk dokusu: derin anatomik kızıl-bordo
  const [mapCanvas, mapCtx] = createCanvas(size);
  mapCtx.fillStyle = '#8b2d2f';
  mapCtx.fillRect(0, 0, size, size);

  // Uzunlamasına kas demetleri
  for (let x = 0; x < size; x += 2) {
    const wave = Math.sin((x / size) * Math.PI * 16) * 0.5 + 0.5;
    const tone = rng();
    if (tone > 0.84) {
      // İnce açık renkli perimisyum bağ dokusu çizgisi
      mapCtx.fillStyle = `rgba(214, 152, 146, ${0.14 + wave * 0.1})`;
      mapCtx.fillRect(x, 0, 1.2, size);
    } else if (tone < 0.35) {
      mapCtx.fillStyle = `rgba(82, 20, 23, ${0.22 + wave * 0.14})`;
      mapCtx.fillRect(x, 0, 2, size);
    } else {
      mapCtx.fillStyle = `rgba(164, 56, 56, ${0.16 + wave * 0.1})`;
      mapCtx.fillRect(x, 0, 2, size);
    }
  }

  // Çok hafif organik derinlik tonlaması
  for (let i = 0; i < 45; i += 1) {
    const x = rng() * size;
    const y = rng() * size;
    const r = 16 + rng() * 34;
    const grad = mapCtx.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, rng() > 0.5 ? 'rgba(66, 16, 18, 0.14)' : 'rgba(182, 72, 68, 0.1)');
    grad.addColorStop(1, 'rgba(139, 45, 47, 0)');
    mapCtx.fillStyle = grad;
    mapCtx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // 2) Lifli bump haritası
  const [bumpCanvas, bumpCtx] = createCanvas(size);
  bumpCtx.fillStyle = '#808080';
  bumpCtx.fillRect(0, 0, size, size);
  for (let x = 0; x < size; x += 2) {
    const v = Math.floor(96 + Math.sin((x / size) * Math.PI * 24) * 26 + rng() * 20);
    bumpCtx.fillStyle = `rgb(${v},${v},${v})`;
    bumpCtx.fillRect(x, 0, 2, size);
  }

  // 3) Hafif nemli biyolojik doku roughness haritası
  const [roughCanvas, roughCtx] = createCanvas(size);
  roughCtx.fillStyle = '#929292';
  roughCtx.fillRect(0, 0, size, size);
  for (let x = 0; x < size; x += 3) {
    const v = Math.floor(118 + rng() * 44);
    roughCtx.fillStyle = `rgb(${v},${v},${v})`;
    roughCtx.fillRect(x, 0, 3, size);
  }

  return {
    map: finalizeTexture(mapCanvas, true, 1),
    bumpMap: finalizeTexture(bumpCanvas, false, 1),
    roughnessMap: finalizeTexture(roughCanvas, false, 1),
    roughness: 0.52,
    metalness: 0.0,
    bumpScale: 0.0038,
    baseTint: new THREE.Color('#d97876'),
  };
}

function buildTendonBundle(): TextureBundle {
  const size = 256;
  const rng = createRng(418273);

  const [mapCanvas, mapCtx] = createCanvas(size);
  mapCtx.fillStyle = '#ddd6c8';
  mapCtx.fillRect(0, 0, size, size);

  // Paralel parlak kollajen lifleri
  for (let x = 0; x < size; x += 2) {
    const bright = rng() > 0.45;
    mapCtx.fillStyle = bright
      ? `rgba(250, 246, 238, ${0.18 + rng() * 0.14})`
      : `rgba(176, 166, 150, ${0.14 + rng() * 0.12})`;
    mapCtx.fillRect(x, 0, 1.5, size);
  }

  const [bumpCanvas, bumpCtx] = createCanvas(size);
  bumpCtx.fillStyle = '#808080';
  bumpCtx.fillRect(0, 0, size, size);
  for (let x = 0; x < size; x += 2) {
    const v = Math.floor(108 + rng() * 40);
    bumpCtx.fillStyle = `rgb(${v},${v},${v})`;
    bumpCtx.fillRect(x, 0, 2, size);
  }

  const [roughCanvas, roughCtx] = createCanvas(size);
  roughCtx.fillStyle = '#787878';
  roughCtx.fillRect(0, 0, size, size);

  return {
    map: finalizeTexture(mapCanvas, true, 1),
    bumpMap: finalizeTexture(bumpCanvas, false, 1),
    roughnessMap: finalizeTexture(roughCanvas, false, 1),
    roughness: 0.38,
    metalness: 0.02,
    bumpScale: 0.002,
    baseTint: new THREE.Color('#ebe5da'),
  };
}

function buildFasciaBundle(): TextureBundle {
  const size = 256;
  const rng = createRng(529107);

  const [mapCanvas, mapCtx] = createCanvas(size);
  mapCtx.fillStyle = '#c4ccd6';
  mapCtx.fillRect(0, 0, size, size);

  // İnce çapraz dokuma fasya lifleri
  mapCtx.strokeStyle = 'rgba(240, 244, 248, 0.14)';
  mapCtx.lineWidth = 1;
  for (let i = -size; i < size * 2; i += 9) {
    mapCtx.beginPath();
    mapCtx.moveTo(i, 0);
    mapCtx.lineTo(i + size * 0.5, size);
    mapCtx.stroke();
  }
  for (let i = 0; i < 200; i += 1) {
    const x = rng() * size;
    const y = rng() * size;
    mapCtx.fillStyle = 'rgba(148, 160, 176, 0.12)';
    mapCtx.fillRect(x, y, 3, 3);
  }

  const [bumpCanvas, bumpCtx] = createCanvas(size);
  bumpCtx.fillStyle = '#808080';
  bumpCtx.fillRect(0, 0, size, size);
  for (let i = 0; i < 400; i += 1) {
    const x = rng() * size;
    const y = rng() * size;
    const v = Math.floor(114 + rng() * 28);
    bumpCtx.fillStyle = `rgb(${v},${v},${v})`;
    bumpCtx.fillRect(x, y, 2, 2);
  }

  const [roughCanvas, roughCtx] = createCanvas(size);
  roughCtx.fillStyle = '#909090';
  roughCtx.fillRect(0, 0, size, size);

  return {
    map: finalizeTexture(mapCanvas, true, 1),
    bumpMap: finalizeTexture(bumpCanvas, false, 1),
    roughnessMap: finalizeTexture(roughCanvas, false, 1),
    roughness: 0.48,
    metalness: 0.02,
    bumpScale: 0.0014,
    baseTint: new THREE.Color('#d2dae3'),
  };
}

function buildLigamentBundle(): TextureBundle {
  const size = 256;
  const rng = createRng(612341);

  const [mapCanvas, mapCtx] = createCanvas(size);
  mapCtx.fillStyle = '#e4dbc8';
  mapCtx.fillRect(0, 0, size, size);
  for (let x = 0; x < size; x += 2) {
    const bright = rng() > 0.42;
    mapCtx.fillStyle = bright
      ? `rgba(252, 248, 238, ${0.18 + rng() * 0.14})`
      : `rgba(186, 173, 148, ${0.15 + rng() * 0.12})`;
    mapCtx.fillRect(x, 0, 1.5, size);
  }

  const [bumpCanvas, bumpCtx] = createCanvas(size);
  bumpCtx.fillStyle = '#808080';
  bumpCtx.fillRect(0, 0, size, size);
  for (let x = 0; x < size; x += 2) {
    const v = Math.floor(110 + rng() * 38);
    bumpCtx.fillStyle = `rgb(${v},${v},${v})`;
    bumpCtx.fillRect(x, 0, 2, size);
  }

  const [roughCanvas, roughCtx] = createCanvas(size);
  roughCtx.fillStyle = '#868686';
  roughCtx.fillRect(0, 0, size, size);

  return {
    map: finalizeTexture(mapCanvas, true, 1),
    bumpMap: finalizeTexture(bumpCanvas, false, 1),
    roughnessMap: finalizeTexture(roughCanvas, false, 1),
    roughness: 0.44,
    metalness: 0.02,
    bumpScale: 0.0022,
    baseTint: new THREE.Color('#efe7d6'),
  };
}

function buildCapsuleBundle(): TextureBundle {
  const size = 256;
  const rng = createRng(723451);

  const [mapCanvas, mapCtx] = createCanvas(size);
  mapCtx.fillStyle = '#d8d5cc';
  mapCtx.fillRect(0, 0, size, size);
  for (let i = 0; i < 180; i += 1) {
    const x = rng() * size;
    const y = rng() * size;
    mapCtx.fillStyle =
      rng() > 0.5 ? 'rgba(244, 240, 232, 0.14)' : 'rgba(164, 160, 152, 0.12)';
    mapCtx.fillRect(x, y, 4, 2);
  }

  const [bumpCanvas, bumpCtx] = createCanvas(size);
  bumpCtx.fillStyle = '#808080';
  bumpCtx.fillRect(0, 0, size, size);

  const [roughCanvas, roughCtx] = createCanvas(size);
  roughCtx.fillStyle = '#a4a4a4';
  roughCtx.fillRect(0, 0, size, size);

  return {
    map: finalizeTexture(mapCanvas, true, 1),
    bumpMap: finalizeTexture(bumpCanvas, false, 1),
    roughnessMap: finalizeTexture(roughCanvas, false, 1),
    roughness: 0.58,
    metalness: 0.01,
    bumpScale: 0.0012,
    baseTint: new THREE.Color('#e2dfd6'),
  };
}

function buildBursaBundle(): TextureBundle {
  const size = 128;
  const [mapCanvas, mapCtx] = createCanvas(size);
  mapCtx.fillStyle = '#a7c8d1';
  mapCtx.fillRect(0, 0, size, size);

  const [bumpCanvas, bumpCtx] = createCanvas(size);
  bumpCtx.fillStyle = '#808080';
  bumpCtx.fillRect(0, 0, size, size);

  const [roughCanvas, roughCtx] = createCanvas(size);
  roughCtx.fillStyle = '#707070';
  roughCtx.fillRect(0, 0, size, size);

  return {
    map: finalizeTexture(mapCanvas, true, 1),
    bumpMap: finalizeTexture(bumpCanvas, false, 1),
    roughnessMap: finalizeTexture(roughCanvas, false, 1),
    roughness: 0.36,
    metalness: 0.02,
    bumpScale: 0.0006,
    baseTint: new THREE.Color('#b8d7df'),
  };
}

function buildNerveBundle(
  baseHex: string,
  tintHex: string,
  seed: number,
  roughness: number,
): TextureBundle {
  const size = 256;
  const rng = createRng(seed);

  const [mapCanvas, mapCtx] = createCanvas(size);
  mapCtx.fillStyle = baseHex;
  mapCtx.fillRect(0, 0, size, size);

  // İnce fasikül / epinöryum lif çizgileri
  for (let x = 0; x < size; x += 2) {
    mapCtx.fillStyle =
      rng() > 0.45
        ? `rgba(255, 248, 214, ${0.14 + rng() * 0.12})`
        : `rgba(161, 118, 22, ${0.12 + rng() * 0.1})`;
    mapCtx.fillRect(x, 0, 1.5, size);
  }

  const [bumpCanvas, bumpCtx] = createCanvas(size);
  bumpCtx.fillStyle = '#808080';
  bumpCtx.fillRect(0, 0, size, size);
  for (let x = 0; x < size; x += 2) {
    const v = Math.floor(114 + rng() * 28);
    bumpCtx.fillStyle = `rgb(${v},${v},${v})`;
    bumpCtx.fillRect(x, 0, 2, size);
  }

  const [roughCanvas, roughCtx] = createCanvas(size);
  roughCtx.fillStyle = '#7e7e7e';
  roughCtx.fillRect(0, 0, size, size);

  return {
    map: finalizeTexture(mapCanvas, true, 1),
    bumpMap: finalizeTexture(bumpCanvas, false, 1),
    roughnessMap: finalizeTexture(roughCanvas, false, 1),
    roughness,
    metalness: 0.03,
    bumpScale: 0.0014,
    baseTint: new THREE.Color(tintHex),
  };
}

export function getProceduralTextureBundle(
  kind: ProceduralMaterialKind,
): TextureBundle | null {
  if (typeof document === 'undefined') return null;
  if (!cachedLibrary) {
    const cartilageBundle = buildCartilageBundle();
    cachedLibrary = {
      bone: buildBoneBundle(),
      cartilage: cartilageBundle,
      tooth: buildToothBundle(),
      muscle: buildMuscleBundle(),
      tendon: buildTendonBundle(),
      fascia: buildFasciaBundle(),
      ligament: buildLigamentBundle(),
      capsule: buildCapsuleBundle(),
      disc_meniscus: cartilageBundle,
      bursa: buildBursaBundle(),
      nerve: buildNerveBundle('#e8be3a', '#f7d55c', 819201, 0.38),
      ganglion: buildNerveBundle('#d99326', '#f2b144', 829201, 0.42),
      spinal_cord: buildNerveBundle('#f0e2b6', '#f7ecc9', 839201, 0.46),
    };
  }
  return cachedLibrary[kind];
}

/**
 * Z-Anatomy mesh'lerinin çoğunda (`skeleton.glb` %79, `muscles.glb` %88) UV koordinatı
 * bulunmadığından, prosedürel kemik/kas dokularının her yüzeyde net görünmesi için
 * kutu projeksiyonlu (triplanar benzeri) hafif UV üretir.
 */
export function ensureGeometryUVs(
  geometry: THREE.BufferGeometry,
  uvScale = 9.5,
): void {
  if (geometry.getAttribute('uv')) return;

  const pos = geometry.getAttribute('position');
  if (!pos || pos.count === 0) return;

  let norm = geometry.getAttribute('normal');
  if (!norm) {
    geometry.computeVertexNormals();
    norm = geometry.getAttribute('normal');
  }

  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);

    const ax = norm ? Math.abs(norm.getX(i)) : 0;
    const ay = norm ? Math.abs(norm.getY(i)) : 0;
    const az = norm ? Math.abs(norm.getZ(i)) : 1;

    if (ay >= ax && ay >= az) {
      uvs[i * 2] = x * uvScale;
      uvs[i * 2 + 1] = z * uvScale;
    } else if (ax >= ay && ax >= az) {
      uvs[i * 2] = z * uvScale;
      uvs[i * 2 + 1] = y * uvScale;
    } else {
      uvs[i * 2] = x * uvScale;
      uvs[i * 2 + 1] = y * uvScale;
    }
  }

  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
}

/**
 * Klonlanmış bir Standard/Physical materyale paylaşılan prosedürel PBR doku setini uygular.
 */
export function applyProceduralPbrToMaterial(
  mat: THREE.Material,
  kind: ProceduralMaterialKind,
): void {
  if (!(mat instanceof THREE.MeshStandardMaterial)) return;
  const bundle = getProceduralTextureBundle(kind);
  if (!bundle) return;

  mat.map = bundle.map;
  mat.bumpMap = bundle.bumpMap;
  mat.bumpScale = bundle.bumpScale;
  mat.roughnessMap = bundle.roughnessMap;
  mat.roughness = bundle.roughness;
  mat.metalness = bundle.metalness;
  mat.color.copy(bundle.baseTint);
  mat.envMapIntensity = kind === 'cartilage' || kind === 'tooth' ? 0.95 : 0.72;
  mat.needsUpdate = true;
}

export function disposeProceduralTextureLibrary(): void {
  if (!cachedLibrary) return;
  for (const bundle of Object.values(cachedLibrary)) {
    bundle.map.dispose();
    bundle.bumpMap.dispose();
    bundle.roughnessMap.dispose();
  }
  cachedLibrary = null;
}
