import { MUSCLES_BY_ID } from './muscles';
import type {
  AnatomicalSide,
  MuscleMappingSummary,
  MuscleMeshCategory,
  MuscleMeshMatchResult,
} from '../types/anatomy';

/**
 * 1) ÖNCE mesh türünü ayır: `fascia` (fasya/bursa/septum/kılıf) | `tendon` (tendon/aponevroz/retinaculum/tract) | `muscle` (kas gövdesi).
 * Bu sayede ör. "Deltoid fascia" veya "Bursa of piriformis muscle" asla yanlışlıkla kas gövdesiyle eşleşmez.
 */
export function classifyMuscleMeshCategory(rawMeshName: string): MuscleMeshCategory {
  const lower = rawMeshName.toLowerCase();

  // "Tensor fasciae latae" gerçek bir kastır; fasya değildir!
  if (lower.includes('tensor fasciae latae')) {
    return 'muscle';
  }

  // Fasya, bursa, kılıf (sheath), intermusküler septum ve bağlar
  if (
    /\b(fascia|fasciae|bursa|bursae|septum|sheath|sheaths|ligament|arch|tarsus)\b/i.test(
      lower,
    )
  ) {
    return 'fascia';
  }

  // Tendon, aponevroz, retinakulum, tract, linea alba
  if (
    /\b(tendon|aponeurosis|retinaculum|tract|linea alba|tendinous|trochlea)\b/i.test(
      lower,
    )
  ) {
    return 'tendon';
  }

  return 'muscle';
}

function parseMuscleMeshName(rawMeshName: string): {
  side: AnatomicalSide;
  displayPartName: string;
  normalizedKey: string;
} {
  let working = rawMeshName.trim().replace(/\.\d{3,}$/g, '');
  let side: AnatomicalSide = 'midline';

  if (
    /(?:^|[._\-\s(])(left|sinister|sinistra|sol)(?:$|[._\-\s)])/i.test(working) ||
    /[._\-\s]l(?:$|[._\-\s)])/i.test(working) ||
    /^l[._\-\s]/i.test(working)
  ) {
    side = 'left';
  } else if (
    /(?:^|[._\-\s(])(right|dexter|dextra|sag|sağ)(?:$|[._\-\s)])/i.test(working) ||
    /[._\-\s]r(?:$|[._\-\s)])/i.test(working) ||
    /^r[._\-\s]/i.test(working)
  ) {
    side = 'right';
  }

  const displayPartName = working
    .replace(/[._\-\s]+(left|right|sinister|sinistra|dexter|dextra|l|r)$/i, '')
    .replace(/^(left|right|l|r)[._\-\s]+/i, '')
    .replace(/_/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const normalizedKey = displayPartName
    .toLowerCase()
    .replace(/[._\-()[\]]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  return {
    side,
    displayPartName: displayPartName || rawMeshName,
    normalizedKey,
  };
}

/**
 * Z-Anatomy `muscles.glb` gerçek kas gövdesi mesh'leri için öncelik sıralı eşleştirme kuralları.
 * Yalnızca `category === 'muscle'` olan gerçek kas mesh'leri bu kurallarla eşleştirilir.
 */
const CORE_MUSCLE_RULES: Array<{ muscleId: string; pattern: RegExp }> = [
  // Baş ve Boyun
  { muscleId: 'sternocleidomastoideus', pattern: /\bsternocleidomastoid\b/ },
  { muscleId: 'scaleni', pattern: /\bscalenus\s+(anterior|medius|posterior)\b/ },
  { muscleId: 'splenius', pattern: /\bsplenius\s+(capitis|colli|cervicis)\b/ },
  { muscleId: 'masseter', pattern: /\bmasseter\b/ },
  { muscleId: 'temporalis', pattern: /\btemporalis\b/ },

  // Sırt
  { muscleId: 'trapezius', pattern: /\btrapezius\b/ },
  { muscleId: 'latissimus_dorsi', pattern: /\blatissimus\s+dorsi\b/ },
  { muscleId: 'rhomboideus', pattern: /\brhomboid\s+(major|minor)\b/ },
  { muscleId: 'levator_scapulae', pattern: /\blevator\s+scapulae\b/ },
  {
    muscleId: 'erector_spinae',
    pattern: /\b(iliocostalis|longissimus|spinalis)\b/,
  },
  { muscleId: 'multifidus', pattern: /\bmultifidus\b/ },

  // Göğüs
  { muscleId: 'pectoralis_major', pattern: /\bpectoralis\s+major\b/ },
  { muscleId: 'pectoralis_minor', pattern: /\bpectoralis\s+minor\b/ },
  { muscleId: 'serratus_anterior', pattern: /\bserratus\s+anterior\b/ },
  { muscleId: 'diaphragma', pattern: /\bdiaphragm\b/ },

  // Karın
  { muscleId: 'rectus_abdominis', pattern: /\brectus\s+abdominis\b/ },
  { muscleId: 'obliquus_externus', pattern: /\bexternal\s+abdominal\s+oblique\b/ },
  { muscleId: 'obliquus_internus', pattern: /\binternal\s+abdominal\s+oblique\b/ },
  { muscleId: 'transversus_abdominis', pattern: /\btransversus\s+abdominis\b/ },
  { muscleId: 'quadratus_lumborum', pattern: /\bquadratus\s+lumborum\b/ },

  // Omuz
  { muscleId: 'deltoideus', pattern: /\bdeltoid\b/ },
  { muscleId: 'supraspinatus', pattern: /\bsupraspinatus\b/ },
  { muscleId: 'infraspinatus', pattern: /\binfraspinatus\b/ },
  { muscleId: 'teres_minor', pattern: /\bteres\s+minor\b/ },
  { muscleId: 'subscapularis', pattern: /\bsubscapularis\b/ },
  { muscleId: 'teres_major', pattern: /\bteres\s+major\b/ },

  // Kol
  { muscleId: 'biceps_brachii', pattern: /\bbiceps\s+brachii\b/ },
  { muscleId: 'brachialis', pattern: /\bbrachialis\b/ },
  { muscleId: 'coracobrachialis', pattern: /\bcoracobrachialis\b/ },
  { muscleId: 'triceps_brachii', pattern: /\btriceps\s+brachii\b/ },

  // Önkol
  { muscleId: 'brachioradialis', pattern: /\bbrachioradialis\b/ },
  { muscleId: 'pronator_teres', pattern: /\bpronator\s+teres\b/ },
  { muscleId: 'supinator', pattern: /\bsupinator\b/ },
  { muscleId: 'flexor_carpi_radialis', pattern: /\bflexor\s+carpi\s+radialis\b/ },
  { muscleId: 'flexor_carpi_ulnaris', pattern: /\bflexor\s+carpi\s+ulnaris\b/ },
  {
    muscleId: 'extensor_carpi_radialis',
    pattern: /\bextensor\s+carpi\s+radialis\s+(longus|brevis)\b/,
  },
  {
    muscleId: 'extensor_digitorum',
    pattern: /^extensor\s+digitorum$/,
  },

  // El
  {
    muscleId: 'thenar_muscles',
    pattern: /\b(abductor\s+pollicis\s+brevis|flexor\s+pollicis\s+brevis|opponens\s+pollicis)\b/,
  },
  {
    muscleId: 'interossei_manus',
    pattern: /\b(dorsal|palmar)\s+interossei\s+muscles\s+of\s+hand\b/,
  },

  // Kalça ve Gluteal
  { muscleId: 'gluteus_maximus', pattern: /\bgluteus\s+maximus\b/ },
  { muscleId: 'gluteus_medius', pattern: /\bgluteus\s+medius\b/ },
  { muscleId: 'gluteus_minimus', pattern: /\bgluteus\s+minimus\b/ },
  { muscleId: 'piriformis', pattern: /\bpiriformis\b/ },
  { muscleId: 'iliopsoas', pattern: /\b(psoas\s+major|iliacus)\b/ },
  { muscleId: 'tensor_fasciae_latae', pattern: /\btensor\s+fasciae\s+latae\b/ },

  // Uyluk
  { muscleId: 'rectus_femoris', pattern: /\brectus\s+femoris\b/ },
  { muscleId: 'vastus_lateralis', pattern: /\bvastus\s+lateralis\b/ },
  { muscleId: 'vastus_medialis', pattern: /\bvastus\s+medialis\b/ },
  { muscleId: 'vastus_intermedius', pattern: /\bvastus\s+intermedius\b/ },
  { muscleId: 'sartorius', pattern: /\bsartorius\b/ },
  { muscleId: 'biceps_femoris', pattern: /\bbiceps\s+femoris\b/ },
  { muscleId: 'semitendinosus', pattern: /\bsemitendinosus\b/ },
  { muscleId: 'semimembranosus', pattern: /\bsemimembranosus\b/ },
  {
    muscleId: 'adductores_femoris',
    pattern: /\b(adductor\s+(magnus|longus|brevis)|pectineus)\b/,
  },
  { muscleId: 'gracilis', pattern: /\bgracilis\b/ },

  // Bacak
  { muscleId: 'tibialis_anterior', pattern: /\btibialis\s+anterior\b/ },
  { muscleId: 'gastrocnemius', pattern: /\bgastrocnemius\b/ },
  { muscleId: 'soleus', pattern: /\bsoleus\b/ },
  {
    muscleId: 'fibularis_longus_brevis',
    pattern: /\bfibularis\s+(longus|brevis)\b/,
  },
  { muscleId: 'tibialis_posterior', pattern: /\btibialis\s+posterior\b/ },
  { muscleId: 'popliteus', pattern: /\bpopliteus\b/ },

  // Ayak
  { muscleId: 'abductor_hallucis', pattern: /\babductor\s+hallucis\b/ },
  { muscleId: 'flexor_digitorum_brevis', pattern: /\bflexor\s+digitorum\s+brevis\b/ },
];

/**
 * Bir `muscles.glb` mesh adını tür + çekirdek kas kaydına eşler.
 * Çekirdek veri tabanında olmayan kas/tendon/fasya yapıları ASLA yanlış kasa bağlanmaz (`matched: false`).
 */
export function resolveMuscleMesh(rawMeshName: string): MuscleMeshMatchResult {
  const category = classifyMuscleMeshCategory(rawMeshName);
  const { side, displayPartName, normalizedKey } = parseMuscleMeshName(rawMeshName);

  // Fasya/bursa/tendon/aponevroz yapıları yanlışlıkla kas kartına atanmaz
  if (category !== 'muscle') {
    return {
      matched: false,
      muscleId: null,
      category,
      side,
      displayPartName,
      rawMeshName,
    };
  }

  for (const rule of CORE_MUSCLE_RULES) {
    if (rule.pattern.test(normalizedKey) && MUSCLES_BY_ID[rule.muscleId]) {
      return {
        matched: true,
        muscleId: rule.muscleId,
        category,
        side,
        displayPartName,
        rawMeshName,
      };
    }
  }

  return {
    matched: false,
    muscleId: null,
    category,
    side,
    displayPartName,
    rawMeshName,
  };
}

export function summarizeMuscleMapping(meshNames: string[]): MuscleMappingSummary {
  const byCategory: Record<MuscleMeshCategory, number> = {
    muscle: 0,
    tendon: 0,
    fascia: 0,
  };
  const coveredMuscles = new Set<string>();
  let matchedCoreCount = 0;

  for (const name of meshNames) {
    const res = resolveMuscleMesh(name);
    byCategory[res.category] += 1;
    if (res.matched && res.muscleId) {
      matchedCoreCount += 1;
      coveredMuscles.add(res.muscleId);
    }
  }

  return {
    totalMeshes: meshNames.length,
    matchedCoreCount,
    unmappedCount: meshNames.length - matchedCoreCount,
    byCategory,
    uniqueCoreMusclesCovered: coveredMuscles.size,
  };
}
