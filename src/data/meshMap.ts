import { BONES_BY_ID } from './bones';
import type {
  AnatomicalSide,
  AuxiliaryStructureMeta,
  MeshMappingSummary,
  MeshMatchResult,
} from '../types/anatomy';

/**
 * Z-Anatomy iskelet modelinde yer alan, ancak 25 ana kemik grubunun dışında kalan
 * gerçek anatomik yardımcı yapılar (dişler, burun/larinks kıkırdakları, sesamoid kemikler).
 * Yanlış bir kemiğe zorla bağlanmak yerine kendi bilimsel adlarıyla gösterilir.
 */
export const AUXILIARY_STRUCTURES: Record<string, AuxiliaryStructureMeta> = {
  dentes_superiores: {
    id: 'dentes_superiores',
    nameTr: 'Üst Diş Arkı (Üst Dişler)',
    nameLa: 'Dentes superiores',
    categoryLabel: 'Ek Anatomik Yapı · Diş Sistemi',
    summary:
      'Üst çene kemiğinin (Maxilla) processus alveolaris yuvalarına (gomphosis) yerleşmiş kesici, köpek, küçük azı ve büyük azı dişleridir.',
    anatomicalNote:
      'Kemik dokusu değil, mine-dentin-sement yapısında özelleşmiş diş organlarıdır; üst çene (Cranium / Maxilla) ile fonksiyonel bütünlük oluşturur.',
    relatedBoneId: 'cranium',
    relatedBoneLabel: 'Kafatası (Cranium / Maxilla)',
  },
  dentes_inferiores: {
    id: 'dentes_inferiores',
    nameTr: 'Alt Diş Arkı (Alt Dişler)',
    nameLa: 'Dentes inferiores',
    categoryLabel: 'Ek Anatomik Yapı · Diş Sistemi',
    summary:
      'Alt çene kemiğinin (Mandibula) pars alveolaris yuvalarına yerleşmiş kesici, köpek, küçük azı ve büyük azı dişleridir.',
    anatomicalNote:
      'Temporomandibular eklem (TME) kapanış (oklüzyon) biyomekaniği ve çiğneme kasları dengesi açısından Mandibula ile birlikte değerlendirilir.',
    relatedBoneId: 'mandibula',
    relatedBoneLabel: 'Alt Çene Kemiği (Mandibula)',
  },
  cartilagines_nasi: {
    id: 'cartilagines_nasi',
    nameTr: 'Burun Kıkırdakları',
    nameLa: 'Cartilagines nasi',
    categoryLabel: 'Ek Anatomik Yapı · Kıkırdak',
    summary:
      'Burun ön çatısını ve septumun ön bölümünü oluşturan hiyalin kıkırdak yapılarıdır (septal kıkırdak, lateral uzantılar ve major alar kıkırdaklar).',
    anatomicalNote:
      'Kemik iskeletteki Os nasale, Maxilla ve Vomer’in önüne eklenerek üst solunum yolu girişine esneklik kazandırır.',
    relatedBoneId: 'cranium',
    relatedBoneLabel: 'Kafatası (Cranium)',
  },
  cartilagines_laryngis: {
    id: 'cartilagines_laryngis',
    nameTr: 'Larinks (Gırtlak) Kıkırdakları',
    nameLa: 'Cartilagines laryngis',
    categoryLabel: 'Ek Anatomik Yapı · Solunum Kıkırdağı',
    summary:
      'Boyun ön bölgesinde hava yolunu açık tutan ve ses üretimine katılan tiroid, krikoid, aritenoid ve kornikulat kıkırdaklardan oluşur.',
    anatomicalNote:
      'Kemik değildir; üstte Os hyoideum (hyoid kemik) ve arkada C3–C6 servikal omurlarla yakın anatomik komşuluk gösterir.',
    relatedBoneId: 'vertebrae_cervicales',
    relatedBoneLabel: 'Boyun Omurları (Vertebrae cervicales)',
  },
  ossa_sesamoidea_pedis: {
    id: 'ossa_sesamoidea_pedis',
    nameTr: 'Ayak Sesamoid Kemikleri',
    nameLa: 'Ossa sesamoidea pedis',
    categoryLabel: 'Ek Anatomik Yapı · Sesamoid Kemik',
    summary:
      'Birinci metatars (başparmak tarağı) başının plantar yüzünde m. flexor hallucis brevis tendonları içinde yer alan iki küçük sesamoid kemiktir.',
    anatomicalNote:
      'Yürümenin itme (push-off) fazında 1. metatars başındaki basıncı dağıtır ve başparmak fleksörlerinin mekanik kaldıraç kolunu artırır.',
    relatedBoneId: 'ossa_metatarsi',
    relatedBoneLabel: 'Ayak Tarağı Kemikleri (Ossa metatarsi)',
  },
};

export interface ExactMeshTarget {
  kind: 'bone' | 'auxiliary';
  targetId: string;
  side?: AnatomicalSide;
}

/**
 * Kesin (birebir) mesh adı eşleştirme tablosu.
 * Özel istisnalar veya doğrudan overrides için önceliklidir.
 */
export const EXACT_MESH_MAP: Record<string, ExactMeshTarget> = {
  'Atlas (C1)': { kind: 'bone', targetId: 'atlas_c1', side: 'midline' },
  'Axis (C2)': { kind: 'bone', targetId: 'axis_c2', side: 'midline' },
  'Hyoid bone': { kind: 'bone', targetId: 'os_hyoideum', side: 'midline' },
  'Manubrium of sternum': { kind: 'bone', targetId: 'sternum', side: 'midline' },
  'Body of sternum': { kind: 'bone', targetId: 'sternum', side: 'midline' },
  'Xiphoid process': { kind: 'bone', targetId: 'sternum', side: 'midline' },
  Sacrum: { kind: 'bone', targetId: 'sacrum', side: 'midline' },
  Coccyx: { kind: 'bone', targetId: 'coccyx', side: 'midline' },
  Mandible: { kind: 'bone', targetId: 'mandibula', side: 'midline' },
  Vomer: { kind: 'bone', targetId: 'vomer_facial_bones', side: 'midline' },
  'Nasal septal cartilage': {
    kind: 'auxiliary',
    targetId: 'cartilagines_nasi',
    side: 'midline',
  },
  'Thyroid cartilage': {
    kind: 'auxiliary',
    targetId: 'cartilagines_laryngis',
    side: 'midline',
  },
  'Cricoid cartilage': {
    kind: 'auxiliary',
    targetId: 'cartilagines_laryngis',
    side: 'midline',
  },
};

const EXACT_MESH_MAP_LOWER: Record<string, ExactMeshTarget> = Object.fromEntries(
  Object.entries(EXACT_MESH_MAP).map(([key, value]) => [key.toLowerCase(), value]),
);

/**
 * Three.js PropertyBinding.sanitizeNodeName tarafından noktası silinip
 * sonuna yapışmış 'l'/'r' eklerini de (ör. "Femurl", "Hip_boner", "Claviclel")
 * orijinal Z-Anatomy isimleriyle birlikte güvenle ayrıştırır.
 */
function parseMeshName(rawMeshName: string): {
  side: AnatomicalSide;
  normalizedKey: string;
  displayPartName: string;
} {
  let working = rawMeshName.trim().replace(/\.\d{3,}$/g, '');
  let side: AnatomicalSide = 'midline';

  // 1) Standart ayraçlı taraf ekleri: ".l", ".r", "_left", "Right_", vb.
  if (/(?:^|[._\-\s(])(left|sinister|sinistra|sin|sol)(?:$|[._\-\s)])/i.test(working) ||
      /[._\-\s]l(?:$|[._\-\s)])/i.test(working) ||
      /^l[._\-\s]/i.test(working)) {
    side = 'left';
  } else if (
    /(?:^|[._\-\s(])(right|dexter|dextra|dex|sag|sağ)(?:$|[._\-\s)])/i.test(working) ||
    /[._\-\s]r(?:$|[._\-\s)])/i.test(working) ||
    /^r[._\-\s]/i.test(working)
  ) {
    side = 'right';
  } else {
    // 2) GLTFLoader sanitizeNodeName fallback: nokta silinip sonuna yapışan l/r (ör. Femurl, Tibiar, Hip_bonel)
    const gluedMatch = working.match(
      /^(.*(?:bone|rib|clavicle|scapula|humerus|radius|ulna|femur|patella|tibia|fibula|talus|calcaneus|hand|foot|maxilla|malleus|incus|stapes|cartilage|incisor|canine|premolar|tooth))([lr])$/i,
    );
    if (gluedMatch) {
      working = gluedMatch[1];
      side = gluedMatch[2].toLowerCase() === 'l' ? 'left' : 'right';
    }
  }

  // Görüntülenecek temiz alt parça adı (taraf eki çıkarılmış, okunabilir)
  const displayPartName = working
    .replace(/[._\-\s]+(left|right|sinister|sinistra|dexter|dextra|l|r)$/i, '')
    .replace(/^(left|right|l|r)[._\-\s]+/i, '')
    .replace(/_/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  // Desen eşleştirme için normalize anahtar
  const normalizedKey = displayPartName
    .toLowerCase()
    .replace(/[._\-()[\]]+/g, ' ')
    .replace(/\b(left|right|sinister|sinistra|sin|dexter|dextra|dex|sol|sag|sağ)\b/g, ' ')
    .replace(/\b[lr]\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  return {
    side,
    normalizedKey,
    displayPartName: displayPartName || rawMeshName,
  };
}

/**
 * Öncelik sıralı eşleştirme kuralları (Z-Anatomy 277 mesh'in tamamı doğrulanmıştır).
 * Kıkırdaklar, dişler ve sesamoid kemikler yanlış kemiğe düşmeden önce kendi kurallarıyla yakalanır.
 */
const RULE_LIST: Array<{
  kind: 'bone' | 'auxiliary';
  targetId: string;
  pattern: RegExp;
}> = [
  // --- 1) Ek Anatomik Yapılar (Dişler, Burun/Larinks Kıkırdakları, Ayak Sesamoidleri) ---
  {
    kind: 'auxiliary',
    targetId: 'dentes_superiores',
    pattern: /\bupper\b.*\b(incisor|canine|premolar|molar)\b/,
  },
  {
    kind: 'auxiliary',
    targetId: 'dentes_inferiores',
    pattern: /\blower\b.*\b(incisor|canine|premolar|molar)\b/,
  },
  {
    kind: 'auxiliary',
    targetId: 'cartilagines_nasi',
    pattern: /\b(major alar cartilage|nasal septal cartilage)\b/,
  },
  {
    kind: 'auxiliary',
    targetId: 'cartilagines_laryngis',
    pattern: /\b(thyroid|cricoid|arytenoid|corniculate)\s+cartilage\b/,
  },
  {
    kind: 'auxiliary',
    targetId: 'ossa_sesamoidea_pedis',
    pattern: /\bsesamoid\s+bones?\s+of\s+foot\b/,
  },

  // --- 2) El / Ayak Kemikleri (Önce metakarp/metatars/falanks, sonra karp/tars) ---
  {
    kind: 'bone',
    targetId: 'ossa_metacarpi',
    pattern: /\b(metacarp\w*|os\s+metacarpale\w*)\b/,
  },
  {
    kind: 'bone',
    targetId: 'ossa_metatarsi',
    pattern: /\b(metatars\w*|os\s+metatarsale\w*)\b/,
  },
  {
    kind: 'bone',
    targetId: 'phalanges_manus',
    pattern:
      /\b((phalan\w*).*(hand|manus|pollic\w*|thumb)|(hand|manus|pollic\w*).*(phalan\w*))\b/,
  },
  {
    kind: 'bone',
    targetId: 'phalanges_pedis',
    pattern:
      /\b((phalan\w*).*(foot|pedis|halluc\w*|toe)|(foot|pedis|halluc\w*).*(phalan\w*))\b/,
  },
  // --- 2b) Tekil Karpal (El Bileği) Kemikleri (8 kart) ---
  { kind: 'bone', targetId: 'scaphoideum', pattern: /\bscaphoid\w*\b/ },
  { kind: 'bone', targetId: 'lunatum', pattern: /\blunat\w*\b/ },
  { kind: 'bone', targetId: 'triquetrum', pattern: /\btriquetr\w*\b/ },
  { kind: 'bone', targetId: 'pisiforme', pattern: /\bpisiform\w*\b/ },
  { kind: 'bone', targetId: 'trapezium', pattern: /\btrapezium\b/ },
  { kind: 'bone', targetId: 'trapezoideum', pattern: /\btrapezoid\w*\b/ },
  { kind: 'bone', targetId: 'capitatum', pattern: /\bcapitat\w*\b/ },
  { kind: 'bone', targetId: 'hamatum', pattern: /\bhamat\w*\b/ },
  { kind: 'bone', targetId: 'ossa_carpi', pattern: /\b(ossa\s+carpi|carpal\w*)\b/ },

  // --- 2c) Tekil Tarsal (Ayak Bileği) Kemikleri (7 kart) ---
  { kind: 'bone', targetId: 'talus', pattern: /\btalus\b/ },
  { kind: 'bone', targetId: 'calcaneus', pattern: /\bcalcane\w*\b/ },
  { kind: 'bone', targetId: 'os_naviculare', pattern: /\bnavicular\w*\b/ },
  { kind: 'bone', targetId: 'os_cuboideum', pattern: /\bcuboid\w*\b/ },
  { kind: 'bone', targetId: 'os_cuneiforme_mediale', pattern: /\bmedial\s+cuneiform\b/ },
  { kind: 'bone', targetId: 'os_cuneiforme_intermedium', pattern: /\bintermediate\s+cuneiform\b/ },
  { kind: 'bone', targetId: 'os_cuneiforme_laterale', pattern: /\blateral\s+cuneiform\b/ },
  { kind: 'bone', targetId: 'ossa_tarsi', pattern: /\b(ossa\s+tarsi|tarsal\w*|cuneiform\w*)\b/ },

  // --- 3) Alt Ekstremite ---
  { kind: 'bone', targetId: 'femur', pattern: /\b(femur|os\s+femoris|femor\w*)\b/ },
  { kind: 'bone', targetId: 'patella', pattern: /\b(patella|kneecap)\b/ },
  { kind: 'bone', targetId: 'tibia', pattern: /\b(tibia)\b/ },
  { kind: 'bone', targetId: 'fibula', pattern: /\b(fibula)\b/ },

  // --- 4) Pelvis ---
  {
    kind: 'bone',
    targetId: 'os_coxae',
    pattern: /\b(hip\s+bone|os\s+coxae|coxae|coxa|innominate|ilium|ischium|pubis|pelvis)\b/,
  },

  // --- 5) Üst Ekstremite ve Omuz Kuşağı ---
  { kind: 'bone', targetId: 'clavicula', pattern: /\b(clavicle|clavicul\w*)\b/ },
  { kind: 'bone', targetId: 'scapula', pattern: /\b(scapul\w*)\b/ },
  { kind: 'bone', targetId: 'humerus', pattern: /\b(humerus)\b/ },
  { kind: 'bone', targetId: 'radius', pattern: /\b(radius)\b/ },
  { kind: 'bone', targetId: 'ulna', pattern: /\b(ulna)\b/ },

  // --- 6) Göğüs Kafesi ---
  {
    kind: 'bone',
    targetId: 'sternum',
    pattern: /\b(sternum|manubrium|xiphoid\w*)\b/,
  },
  {
    kind: 'bone',
    targetId: 'costae',
    pattern: /\b(costal\s+cartilage|costa\w*|rib\w*)\b/,
  },

  // --- 7) Omurga ---
  { kind: 'bone', targetId: 'sacrum', pattern: /\b(sacrum|os\s+sacrum|sacral\w*)\b/ },
  { kind: 'bone', targetId: 'coccyx', pattern: /\b(coccyx|os\s+coccygis|coccyg\w*)\b/ },
  { kind: 'bone', targetId: 'atlas_c1', pattern: /\b(atlas|c1)\b/ },
  { kind: 'bone', targetId: 'axis_c2', pattern: /\b(axis|c2)\b/ },
  {
    kind: 'bone',
    targetId: 'vertebrae_cervicales',
    pattern: /\b(cervical\w*|vertebra\s+c[1-7]|c[3-7])\b/,
  },
  {
    kind: 'bone',
    targetId: 'vertebrae_thoracicae',
    pattern: /\b(thoracic\w*|thoracica\w*|vertebra\s+t(1[0-2]|[1-9])|t(1[0-2]|[1-9]))\b/,
  },
  {
    kind: 'bone',
    targetId: 'vertebrae_lumbales',
    pattern: /\b(lumbar\w*|lumbal\w*|vertebra\s+l[1-5]|l[1-5])\b/,
  },

  // --- 8) Kafa ve Yüz Kemikleri (Tekil Kartlar) ---
  { kind: 'bone', targetId: 'mandibula', pattern: /\b(mandible|mandibul\w*)\b/ },
  { kind: 'bone', targetId: 'os_hyoideum', pattern: /\bhyoid\b/ },
  { kind: 'bone', targetId: 'os_frontale', pattern: /\bfrontal\w*\b/ },
  { kind: 'bone', targetId: 'os_parietale', pattern: /\bparietal\w*\b/ },
  { kind: 'bone', targetId: 'os_occipitale', pattern: /\boccipital\w*\b/ },
  { kind: 'bone', targetId: 'os_temporale', pattern: /\btemporal\w*\b/ },
  { kind: 'bone', targetId: 'os_sphenoidale', pattern: /\bsphenoid\w*\b/ },
  { kind: 'bone', targetId: 'os_ethmoidale', pattern: /\bethmoid\w*\b/ },
  { kind: 'bone', targetId: 'maxilla', pattern: /\bmaxilla\w*\b/ },
  { kind: 'bone', targetId: 'os_zygomaticum', pattern: /\bzygomatic\w*\b/ },
  { kind: 'bone', targetId: 'os_nasale', pattern: /\bnasal\s+bone\b/ },
  {
    kind: 'bone',
    targetId: 'vomer_facial_bones',
    pattern: /\b(vomer|lacrimal\w*|palatin\w*|concha\w*)\b/,
  },
  {
    kind: 'bone',
    targetId: 'cranium',
    pattern: /\b(cranium|skull|calvaria|malleus|incus|stapes|neurocranium|viscerocranium)\b/,
  },
];

const ROMAN_NUMERALS = [
  '',
  'I',
  'II',
  'III',
  'IV',
  'V',
  'VI',
  'VII',
  'VIII',
  'IX',
  'X',
  'XI',
  'XII',
];

const ORDINAL_WORD_TO_NUM: Record<string, number> = {
  first: 1,
  second: 2,
  third: 3,
  fourth: 4,
  fifth: 5,
  sixth: 6,
  seventh: 7,
  eighth: 8,
  ninth: 9,
  tenth: 10,
  eleventh: 11,
  twelfth: 12,
};

function localizeBonePartLabel(cleanName: string): string {
  const lower = cleanName.toLowerCase();

  // Tekil omurlar: "Thoracic vertebra (T4)" veya "4th thoracic vertebra"
  const cMatch = lower.match(/\bc([1-7])\b/) ?? lower.match(/\b([1-7])(?:st|nd|rd|th)\s+cervical/);
  if (cMatch && lower.includes('cervical')) {
    const n = Number(cMatch[1]);
    if (n === 7) return '7. Boyun Omuru (Vertebra prominens) · C7';
    return `${n}. Boyun Omuru · Vertebra cervicalis ${ROMAN_NUMERALS[n] ?? n}`;
  }
  const tMatch = lower.match(/\bt(1[0-2]|[1-9])\b/) ?? lower.match(/\b(1[0-2]|[1-9])(?:st|nd|rd|th)\s+thoracic/);
  if (tMatch && lower.includes('thoracic')) {
    const n = Number(tMatch[1]);
    return `${n}. Torakal Omur · Vertebra thoracica ${ROMAN_NUMERALS[n] ?? n}`;
  }
  const lMatch = lower.match(/\bl([1-5])\b/) ?? lower.match(/\b([1-5])(?:st|nd|rd|th)\s+lumbar/);
  if (lMatch && lower.includes('lumbar')) {
    const n = Number(lMatch[1]);
    return `${n}. Bel Omuru · Vertebra lumbalis ${ROMAN_NUMERALS[n] ?? n}`;
  }

  // Kostal kıkırdaklar: "Costal cartilage of fifth rib"
  const cartWordMatch = lower.match(
    /costal\s+cartilage\s+of\s+(first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|eleventh|twelfth)\s+rib/,
  );
  if (cartWordMatch) {
    const n = ORDINAL_WORD_TO_NUM[cartWordMatch[1]];
    return `${n}. Kostal Kıkırdak · Cartilago costalis ${ROMAN_NUMERALS[n]}`;
  }

  // Tekil kaburgalar: "Fifth rib" veya "5th rib"
  const ribWordMatch = lower.match(
    /\b(first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|eleventh|twelfth)\s+rib\b/,
  );
  if (ribWordMatch) {
    const n = ORDINAL_WORD_TO_NUM[ribWordMatch[1]];
    return `${n}. Kaburga · Costa ${ROMAN_NUMERALS[n]}`;
  }
  const ribNumMatch = lower.match(/\b(1[0-2]|[1-9])(?:st|nd|rd|th)\s+rib\b/);
  if (ribNumMatch) {
    const n = Number(ribNumMatch[1]);
    return `${n}. Kaburga · Costa ${ROMAN_NUMERALS[n]}`;
  }

  if (lower.includes('manubrium')) return 'Manubrium sterni (Sternum Üst Parçası)';
  if (lower.includes('body of sternum')) return 'Corpus sterni (Sternum Gövdesi)';
  if (lower.includes('xiphoid')) return 'Processus xiphoideus (Ksifoid Çıkıntı)';

  return cleanName;
}

/**
 * Bir 3D mesh adını güvenli şekilde 53 kemik kaydına veya tanımlı yardımcı anatomik yapıya eşler.
 * Karşılığı olmayan mesh'ler için ASLA rastgele kemik döndürmez (`matched: false`).
 */
export function resolveMeshToBone(rawMeshName: string): MeshMatchResult {
  const { side: parsedSide, normalizedKey, displayPartName: rawDisplayPart } =
    parseMeshName(rawMeshName);
  const displayPartName = localizeBonePartLabel(rawDisplayPart);

  // 1) Birebir eşleştirme kontrolü
  const exact =
    EXACT_MESH_MAP[rawMeshName] ?? EXACT_MESH_MAP_LOWER[rawMeshName.toLowerCase()];

  if (exact) {
    if (exact.kind === 'bone' && BONES_BY_ID[exact.targetId]) {
      const bone = BONES_BY_ID[exact.targetId];
      const side: AnatomicalSide =
        bone.side === 'unpaired' ? 'midline' : exact.side ?? parsedSide;
      return {
        matched: true,
        kind: 'bone',
        boneId: bone.id,
        auxiliaryId: null,
        side,
        displayPartName,
        normalizedKey,
        rawMeshName,
      };
    }

    if (exact.kind === 'auxiliary' && AUXILIARY_STRUCTURES[exact.targetId]) {
      return {
        matched: true,
        kind: 'auxiliary',
        boneId: null,
        auxiliaryId: exact.targetId,
        side: exact.side ?? parsedSide,
        displayPartName,
        normalizedKey,
        rawMeshName,
      };
    }
  }

  // 2) Normalize desen eşleştirmesi
  for (const rule of RULE_LIST) {
    if (!rule.pattern.test(normalizedKey)) continue;

    if (rule.kind === 'bone') {
      const bone = BONES_BY_ID[rule.targetId];
      if (!bone) continue;
      // Cranium içindeki çift kafa kemikleri (Parietal.l, Temporal.r vb.) için
      // tıklanan alt parçanın gerçek sağ/sol taraf bilgisini koru!
      const side: AnatomicalSide =
        parsedSide !== 'midline'
          ? parsedSide
          : bone.side === 'unpaired'
            ? 'midline'
            : 'midline';

      return {
        matched: true,
        kind: 'bone',
        boneId: bone.id,
        auxiliaryId: null,
        side,
        displayPartName,
        normalizedKey,
        rawMeshName,
      };
    }

    if (rule.kind === 'auxiliary' && AUXILIARY_STRUCTURES[rule.targetId]) {
      return {
        matched: true,
        kind: 'auxiliary',
        boneId: null,
        auxiliaryId: rule.targetId,
        side: parsedSide,
        displayPartName,
        normalizedKey,
        rawMeshName,
      };
    }
  }

  // 3) Eşleşmeyen yapı — dürüstçe döndür
  return {
    matched: false,
    kind: 'unmatched',
    boneId: null,
    auxiliaryId: null,
    side: parsedSide,
    displayPartName,
    normalizedKey,
    rawMeshName,
  };
}

/**
 * Yüklenen modeldeki tüm mesh adlarını tarayarak eşleşme oranını ve özetini üretir.
 */
export function summarizeMeshMapping(meshNames: string[]): MeshMappingSummary {
  const matchedEntries: MeshMappingSummary['matchedEntries'] = [];
  const unmatchedMeshNames: string[] = [];
  let matchedBoneCount = 0;
  let matchedAuxiliaryCount = 0;

  for (const name of meshNames) {
    const result = resolveMeshToBone(name);
    if (result.kind === 'bone' && result.boneId) {
      matchedBoneCount += 1;
      matchedEntries.push({
        meshName: name,
        kind: 'bone',
        targetId: result.boneId,
        side: result.side,
        partLabel: result.displayPartName,
      });
    } else if (result.kind === 'auxiliary' && result.auxiliaryId) {
      matchedAuxiliaryCount += 1;
      matchedEntries.push({
        meshName: name,
        kind: 'auxiliary',
        targetId: result.auxiliaryId,
        side: result.side,
        partLabel: result.displayPartName,
      });
    } else {
      unmatchedMeshNames.push(name);
    }
  }

  const totalMeshes = meshNames.length;
  const matchedCount = matchedBoneCount + matchedAuxiliaryCount;
  const matchPercentage =
    totalMeshes > 0 ? Math.round((matchedCount / totalMeshes) * 1000) / 10 : 0;

  return {
    totalMeshes,
    matchedBoneCount,
    matchedAuxiliaryCount,
    matchedCount,
    unmatchedCount: unmatchedMeshNames.length,
    matchPercentage,
    matchedEntries,
    unmatchedMeshNames,
  };
}

/**
 * Tek tıkla kopyalanabilir geliştirici mesh özet metni üretir.
 */
export function formatMeshSummaryForCopy(summary: MeshMappingSummary): string {
  const lines: string[] = [
    `3D ANATOMY LAB — Mesh Eşleştirme Özeti`,
    `Toplam Mesh: ${summary.totalMeshes} | Eşleşen: ${summary.matchedCount} (%${summary.matchPercentage}) | Ana Kemik: ${summary.matchedBoneCount} | Ek Yapı: ${summary.matchedAuxiliaryCount} | Eşleşmeyen: ${summary.unmatchedCount}`,
    '',
    '--- EŞLEŞMEYEN MESH İSİMLERİ ---',
    ...(summary.unmatchedMeshNames.length > 0
      ? summary.unmatchedMeshNames.map((name) => `- ${name}`)
      : ['(Yok — tüm meshler %100 eşleşti)']),
    '',
    '--- EŞLEŞEN MESH İSİMLERİ ---',
    ...summary.matchedEntries.map(
      (entry) => `- ${entry.meshName} -> [${entry.kind}] ${entry.targetId} (${entry.side})`,
    ),
  ];

  return lines.join('\n');
}
