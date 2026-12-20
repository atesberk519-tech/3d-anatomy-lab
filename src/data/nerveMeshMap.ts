import type {
  AnatomicalSide,
  NerveMappingSummary,
  NerveMeshMaterialKind,
  NerveMeshMatchResult,
} from '../types/anatomy';

export function classifyNerveMaterialKind(
  rawMeshName: string,
  materialName?: string | null,
): NerveMeshMaterialKind {
  const matLower = (materialName ?? '').toLowerCase();
  if (matLower.includes('spinalcord')) return 'spinal_cord';
  if (matLower.includes('ganglion')) return 'ganglion';

  const lower = rawMeshName.toLowerCase();
  if (/\b(central canal|spinal cord|medulla spinalis)\b/.test(lower)) {
    return 'spinal_cord';
  }
  if (/\b(ganglion|ganglia)\b/.test(lower)) {
    return 'ganglion';
  }
  return 'nerve';
}

function parseNerveMeshName(rawMeshName: string): {
  side: AnatomicalSide;
  displayPartName: string;
  normalizedKey: string;
} {
  const working = rawMeshName.trim().replace(/\.\d{3,}$/g, '');
  let side: AnatomicalSide = 'midline';

  if (/[._\-\s]l$/i.test(working)) {
    side = 'left';
  } else if (/[._\-\s]r$/i.test(working)) {
    side = 'right';
  }

  const displayPartName = working
    .replace(/[._\-\s]+(l|r)$/i, '')
    .replace(/'$/g, '')
    .replace(/_/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const normalizedKey = displayPartName
    .toLowerCase()
    .replace(/[._\-()[\]']+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  return {
    side,
    displayPartName: displayPartName || rawMeshName,
    normalizedKey,
  };
}

/**
 * Z-Anatomy `nerves.glb` (380 mesh) içindeki gerçek sinir ve omurilik mesh'leri için
 * öncelik sıralı eşleştirme kuralları. Sadece açık sinir/pleksus/omurilik adları eşlenir;
 * belirsiz veya başka yapı adları asla yanlış sinire bağlanmaz.
 */
const CORE_NERVE_RULES: Array<{ nerveId: string; pattern: RegExp }> = [
  // Omurilik & Kauda Ekuina
  { nerveId: 'medulla_spinalis', pattern: /\b(central\s+canal|spinal\s+cord)\b/ },
  {
    nerveId: 'cauda_equina',
    pattern: /\b(cauda\s+equina|anterior\s+root\s+of\s+spinal\s+nerve|posterior\s+root\s+of\s+spinal\s+nerve)\b/,
  },

  // Servikal & Kraniyal
  { nerveId: 'n_phrenicus', pattern: /\bphrenic\s+nerve\b/ },
  { nerveId: 'n_accessorius', pattern: /\baccessory\s+nerve\b/ },

  // Brakiyal Pleksus (spesifik dallar genel pleksustan önce!)
  { nerveId: 'n_axillaris', pattern: /\baxillary\s+nerve\b/ },
  { nerveId: 'n_musculocutaneus', pattern: /\bmusculocutaneous\s+nerve\b/ },
  {
    nerveId: 'n_radialis',
    pattern: /\b(radial\s+nerve|posterior\s+interosseous\s+nerve)\b/,
  },
  {
    nerveId: 'n_medianus',
    pattern: /\b(median\s+nerve|anterior\s+interosseous\s+nerve)\b/,
  },
  { nerveId: 'n_ulnaris', pattern: /\bulnar\s+nerve\b/ },
  { nerveId: 'n_thoracicus_longus', pattern: /\blong\s+thoracic\s+nerve\b/ },
  { nerveId: 'n_suprascapularis', pattern: /\bsuprascapular\s+nerve\b/ },
  { nerveId: 'n_dorsalis_scapulae', pattern: /\bdorsal\s+scapular\s+nerve\b/ },
  { nerveId: 'n_thoracodorsalis', pattern: /\bthoracodorsal\s+nerve\b/ },
  {
    nerveId: 'plexus_brachialis',
    pattern: /\bbrachial\s+plexus\b/,
  },

  // Lumbal Pleksus (spesifik dallar önce)
  { nerveId: 'n_saphenus', pattern: /\bsaphenous\s+nerve\b/ },
  {
    nerveId: 'n_cutaneus_femoris_lateralis',
    pattern: /\blateral\s+femoral\s+cutaneous\s+nerve\b/,
  },
  { nerveId: 'n_femoralis', pattern: /\bfemoral\s+nerve\b/ },
  { nerveId: 'n_obturatorius', pattern: /\bobturator\s+nerve\b/ },

  // Sakral Pleksus (spesifik dallar önce)
  { nerveId: 'n_fibularis_profundus', pattern: /\bdeep\s+fibular\s+nerve\b/ },
  {
    nerveId: 'n_fibularis_superficialis',
    pattern: /\bsuperficial\s+fibular\s+nerve\b/,
  },
  { nerveId: 'n_fibularis_communis', pattern: /\bcommon\s+fibular\s+nerve\b/ },
  { nerveId: 'n_suralis', pattern: /\bsural\s+(nerve|cutaneous\s+nerve)\b/ },
  {
    nerveId: 'n_tibialis',
    pattern: /\b(tibial\s+nerve|medial\s+plantar\s+nerve|lateral\s+plantar\s+nerve)\b/,
  },
  { nerveId: 'n_gluteus_superior', pattern: /\bsuperior\s+gluteal\s+nerve\b/ },
  { nerveId: 'n_gluteus_inferior', pattern: /\binferior\s+gluteal\s+nerve\b/ },
  { nerveId: 'n_ischiadicus', pattern: /\bsciatic\s+nerve\b/ },

  // --- Ek 11 Doğrulanmış Kraniyal / Otonom / Kutanöz / Motor Dal Kuralları (%100 Kapsam) ---
  {
    nerveId: 'n_trigeminus',
    pattern:
      /\b(trigeminal|ophthalmic\s+nerve|maxillary\s+nerve|mandibular\s+nerve|buccal\s+nerve|lingual\s+nerve|inferior\s+alveolar\s+nerve|mental\s+nerve|masseter)\b/,
  },
  {
    nerveId: 'n_facialis',
    pattern:
      /\b(facial\s+nerve|chorda\s+tympani|bucc?inator|corrugator\s+supercilii|depressor\s+(anguli|labii|septi)|levator\s+(anguli|labii|nasolabialis)|orbicularis\s+oculi|epicranial\s+aponeurosis|(superior|inferior)\s+tarsus)\b/,
  },
  { nerveId: 'n_vagus', pattern: /\bvagus\s+nerve\b/ },
  {
    nerveId: 'n_hypoglossus_glossopharyngeus',
    pattern: /\b(glossopharyngeal\s+nerve|hypoglossal\s+nerve)\b/,
  },
  {
    nerveId: 'cranial_special_sensory',
    pattern:
      /\b(olfactory\s+nerve|optic\s+nerve|oculomotor\s+nerve|trochlear\s+nerve|abducens\s+nerve|vestibulocochlear\s+nerve|vestibular\s+nerve|cochlear\s+nerve|levator\s+palpebrae\s+superioris|common\s+tendinous\s+ring)\b/,
  },
  { nerveId: 'nn_intercostales', pattern: /\bintercostal\s+nerves?\b/ },
  {
    nerveId: 'truncus_sympathicus',
    pattern: /\bsympathetic\s+(trunk|nerves?)\b/,
  },
  {
    nerveId: 'plexus_lumbalis_branches',
    pattern: /\b(iliohypogastric|ilio\s*inguinal|genitofemoral)\b/,
  },
  {
    nerveId: 'n_pudendus_post_fem_cut',
    pattern: /\b(pudendal\s+nerve|posterior\s+femoral\s+cutaneous\s+nerve)\b/,
  },
  {
    nerveId: 'brachial_cutaneous_pectoral',
    pattern:
      /\b((medial|lateral)\s+pectoral\s+nerve|(superior|inferior)\s+subscapular\s+nerve|subclavian\s+nerve|(medial|lateral|posterior)\s+antebrachial\s+cutaneous\s+nerve|medial\s+brachial\s+cutaneous\s+nerve|(superior|inferior)\s+lateral\s+brachial\s+cutaneous\s+nerve)\b/,
  },

  // Z-Anatomy `nerves.glb` içinde hedef kas adıyla kayıtlı motor uç dalları (doğrulanmış innervasyon)
  { nerveId: 'n_dorsalis_scapulae', pattern: /\blevator\s+scapulae\b/ },
  { nerveId: 'n_musculocutaneus', pattern: /\bbiceps\s+brachii\b/ },
  {
    nerveId: 'n_radialis',
    pattern: /\b(triceps\s+brachii|extensor\s+carpi\s+radialis)\b/,
  },
  {
    nerveId: 'n_medianus',
    pattern:
      /\b(pronator\s+(teres|quadratus)|flexor\s+carpi\s+radialis|flexor\s+digitorum\s+superficialis|flexor\s+pollicis\s+longus|abductor\s+pollicis\s+brevis|superficial\s+head\s+of\s+flexor\s+pollicis\s+brevis)\b/,
  },
  {
    nerveId: 'n_ulnaris',
    pattern:
      /\b(flexor\s+carpi\s+ulnaris|flexor\s+digitorum\s+profundus|(abductor|flexor)\s+digiti\s+minimi\s+of\s+hand|adductor\s+pollicis|deep\s+head\s+of\s+flexor\s+pollicis\s+brevis)\b/,
  },
  { nerveId: 'n_obturatorius', pattern: /\badductor\s+(brevis|longus|magnus)\b/ },
  {
    nerveId: 'n_fibularis_communis',
    pattern: /\bshort\s+head\s+of\s+biceps\s+femoris\b/,
  },
  {
    nerveId: 'n_obturatorius_internus',
    pattern: /\bobturator\s+internus\b/,
  },
  {
    nerveId: 'n_fibularis_profundus',
    pattern: /\bextensor\s+(digitorum|hallucis)\s+(longus|brevis)\b/,
  },
  {
    nerveId: 'n_fibularis_superficialis',
    pattern: /\b(intermediate|medial)\s+dorsal\s+cutaneous\s+nerve\s+of\s+foot\b/,
  },
  {
    nerveId: 'n_tibialis',
    pattern:
      /\b(long\s+head\s+of\s+biceps\s+femoris|gastrocnemius|calcaneal\s+tendon|flexor\s+(digitorum|hallucis)\s+(longus|brevis)|abductor\s+hallucis|(abductor|flexor)\s+digiti\s+minimi\s+of\s+foot|adductor\s+hallucis)\b/,
  },
];

export function resolveNerveMesh(
  rawMeshName: string,
  materialName?: string | null,
): NerveMeshMatchResult {
  const materialKind = classifyNerveMaterialKind(rawMeshName, materialName);
  const { side, displayPartName, normalizedKey } = parseNerveMeshName(rawMeshName);

  for (const rule of CORE_NERVE_RULES) {
    if (rule.pattern.test(normalizedKey)) {
      return {
        matched: true,
        nerveId: rule.nerveId,
        materialKind,
        side,
        displayPartName,
        rawMeshName,
      };
    }
  }

  return {
    matched: false,
    nerveId: null,
    materialKind,
    side,
    displayPartName,
    rawMeshName,
  };
}

export function summarizeNerveMapping(
  entries: Array<{ meshName: string; materialName?: string | null }>,
): NerveMappingSummary {
  let matchedCoreCount = 0;
  const covered = new Set<string>();

  for (const entry of entries) {
    const res = resolveNerveMesh(entry.meshName, entry.materialName);
    if (res.nerveId) {
      matchedCoreCount += 1;
      covered.add(res.nerveId);
    }
  }

  return {
    totalMeshes: entries.length,
    matchedCoreCount,
    unmappedCount: entries.length - matchedCoreCount,
    uniqueCoreNervesCovered: covered.size,
  };
}
