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

  // --- Ek Doğrulanmış Kaslar (musclesExtra.ts) ---
  // Baş, Boyun & Çiğneme
  { muscleId: 'pterygoidei', pattern: /\bpterygoid\b/ },
  {
    muscleId: 'suboccipitales',
    pattern: /\b(obliquus\s+(inferior|superior)\s+capitis|rectus\s+posterior\s+(major|minor)\s+capitis)\b/,
  },
  {
    muscleId: 'longus_colli_capitis',
    pattern: /\b(longus\s+(colli|capitis)|rectus\s+(anterior|lateralis)\s+capitis)\b/,
  },
  {
    muscleId: 'suprahyoidei',
    pattern: /\b(digastric|mylohyoid|geniohyoid|stylohyoid)\b/,
  },
  {
    muscleId: 'infrahyoidei',
    pattern: /\b(sternohyoid|sternothyroid|omohyoid|thyrohyoid)\b/,
  },
  {
    muscleId: 'mimik_kaslari',
    pattern:
      /\b(frontalis|occipitalis|temporoparietalis|orbicularis\s+(oculi|oris)|bucc?inator|corrugator\s+supercilii|depressor\s+(anguli|labii|septi)|levator\s+(anguli|labii|nasolabialis)|mentalis|nasalis|platysma|procerus|risorius|zygomaticus\s+(major|minor))\b/,
  },
  {
    muscleId: 'ekstraokuler_kaslar',
    pattern:
      /\b((superior|inferior|medial|lateral)\s+rectus|(superior|inferior)\s+oblique|levator\s+palpebrae\s+superioris)\b/,
  },
  {
    muscleId: 'farenks_larenks_dil',
    pattern:
      /\b(genioglossus|hyoglossus|pharyngeal\s+constrictor|palatopharyngeus|stylopharyngeus|arytenoid|cricothyroid|crico\s*arytenoid|thyro\s*arytenoid|thyro\s*epiglottic|ary\s*epiglottic)\b/,
  },

  // Sırt, Göğüs, Karın & Pelvik Taban
  {
    muscleId: 'deep_spinal_transversospinales',
    pattern: /\b(semispinalis|rotatores|interspinales|intertransversarii|levatores\s+(breves|longi)\s+costarum|erector\s+spinae)\b/,
  },
  { muscleId: 'serratus_posterior', pattern: /\bserratus\s+posterior\b/ },
  {
    muscleId: 'intercostales',
    pattern: /\b(intercostal\s+muscles?|transversus\s+thoracis)\b/,
  },
  { muscleId: 'subclavius', pattern: /\bsubclavius\b/ },
  {
    muscleId: 'pelvic_floor_muscles',
    pattern: /\b(levator\s+ani|coccygeus|iliococcygeus|pubococcygeus|pubo\s*analis|external\s+anal\s+sphincter)\b/,
  },
  { muscleId: 'pyramidalis', pattern: /\bpyramidalis\b/ },

  // Ön Kol & El
  { muscleId: 'anconeus', pattern: /\banconeus\b/ },
  { muscleId: 'pronator_quadratus', pattern: /\bpronator\s+quadratus\b/ },
  { muscleId: 'palmaris_longus', pattern: /\bpalmaris\s+longus\b/ },
  {
    muscleId: 'flexor_digitorum_superficialis',
    pattern: /\bflexor\s+digitorum\s+superficialis\b/,
  },
  {
    muscleId: 'flexor_digitorum_profundus',
    pattern: /\bflexor\s+digitorum\s+profundus\b/,
  },
  { muscleId: 'flexor_pollicis_longus', pattern: /\bflexor\s+pollicis\s+longus\b/ },
  { muscleId: 'extensor_carpi_ulnaris', pattern: /\bextensor\s+carpi\s+ulnaris\b/ },
  {
    muscleId: 'extensor_pollicis_abductor_longus',
    pattern: /\b(abductor\s+pollicis\s+longus|extensor\s+pollicis\s+(longus|brevis))\b/,
  },
  {
    muscleId: 'extensor_indicis_digiti_minimi',
    pattern: /\b(extensor\s+indicis|extensor\s+digiti\s+minimi)\b/,
  },
  { muscleId: 'adductor_pollicis', pattern: /\badductor\s+pollicis\b/ },
  {
    muscleId: 'hypothenar_muscles',
    pattern: /\b((abductor|flexor|opponens)\s+digiti\s+minimi\s+(muscle\s+)?of\s+hand)\b/,
  },
  { muscleId: 'lumbricales_manus', pattern: /\blumbrical\s+muscles\s+of\s+hand\b/ },
  { muscleId: 'interossei_manus', pattern: /\bpalmar\s+interossei\b/ },

  // Kalça, Uyluk, Bacak & Ayak
  {
    muscleId: 'deep_hip_external_rotators',
    pattern: /\b(obturator\s+(internus|externus)|(superior|inferior)\s+gemellus|quadratus\s+femoris)\b/,
  },
  { muscleId: 'rectus_femoris', pattern: /\b(quadriceps\s+femoris|articularis\s+genus)\b/ },
  { muscleId: 'iliopsoas', pattern: /\biliopsoas\b/ },
  { muscleId: 'gastrocnemius', pattern: /\btriceps\s+surae\b/ },
  { muscleId: 'plantaris', pattern: /\bplantaris\b/ },
  {
    muscleId: 'flexor_digitorum_hallucis_longus',
    pattern: /\b(flexor\s+hallucis\s+longus|flexor\s+digitorum\s+longus)\b/,
  },
  {
    muscleId: 'extensor_digitorum_hallucis_longus',
    pattern: /\b(extensor\s+digitorum\s+longus|extensor\s+hallucis\s+longus|fibularis\s+tertius)\b/,
  },
  {
    muscleId: 'intrinsic_foot_muscles',
    pattern:
      /\b((abductor|flexor)\s+digiti\s+minimi\s+of\s+foot|flexor\s+hallucis\s+brevis|adductor\s+hallucis|quadratus\s+plantae|extensor\s+(digitorum|hallucis)\s+brevis|lumbrical\s+muscles\s+of\s+foot|(dorsal|plantar)\s+interossei\s+muscles(\s+of\s+foot)?)\b/,
  },
];

/**
 * Tendon, aponevroz, fasya, retinakulum, septum ve bursa mesh'lerini
 * kendi doğrulanmış klinik kartına veya ilgili ana kasa bağlayan kurallar.
 */
const TENDON_AND_FASCIA_RULES: Array<{ muscleId: string; pattern: RegExp }> = [
  // Sinovyal Bursalar
  { muscleId: 'clinical_bursae', pattern: /\bbursae?\b/ },

  // Belirli bir kasa ait tendonlar (ana kasın tam kartına bağlanır, Tendon rozeti korunur)
  { muscleId: 'gastrocnemius', pattern: /\bcalcaneal\s+tendon\b/ },
  {
    muscleId: 'extensor_digitorum_hallucis_longus',
    pattern: /\btendon\s+of\s+extensor\s+digitorum\s+longus\b/,
  },
  { muscleId: 'suprahyoidei', pattern: /\bintermediate\s+tendon\s+of\s+digastric\b/ },
  { muscleId: 'pelvic_floor_muscles', pattern: /\btendinous\s+arch\s+of\s+levator\s+ani\b/ },
  { muscleId: 'ekstraokuler_kaslar', pattern: /\b(common\s+tendinous\s+ring|trochlea\s+of\s+superior\s+oblique|(superior|inferior)\s+tarsus)\b/ },
  { muscleId: 'extensor_digitorum', pattern: /\bcommon\s+extensor\s+tendon\b/ },
  { muscleId: 'flexor_carpi_radialis', pattern: /\bcommon\s+flexor\s+tendon\b/ },
  { muscleId: 'rectus_femoris', pattern: /\bpatellar\s+ligament\b/ },

  // Büyük Klinik Fasyalar & Aponevrozlar
  { muscleId: 'tractus_iliotibialis', pattern: /\biliotibial\s+tract\b/ },
  { muscleId: 'fascia_thoracolumbalis', pattern: /\bthoracolumbar\s+fascia\b/ },
  { muscleId: 'aponeurosis_plantaris', pattern: /\bplantar\s+aponeurosis\b/ },
  {
    muscleId: 'fascia_lata',
    pattern: /\b(fascia\s+lata|(medial|lateral)\s+femoral\s+intermuscular\s+septum)\b/,
  },
  {
    muscleId: 'linea_alba_rectus_sheath',
    pattern:
      /\b(linea\s+alba|inguinal\s+ligament|iliopectineal\s+arch|investing\s+abdominal\s+fascia|transversalis\s+fascia|pectoral\s+fascia|diaphragmatic\s+fascia)\b/,
  },
  {
    muscleId: 'retinaculum_carpi',
    pattern:
      /\b((flexor|extensor)\s+retinaculum\s+of\s+wrist|palmar\s+aponeurosis|superficial\s+transverse\s+metacarpal\s+ligament)\b/,
  },
  {
    muscleId: 'retinaculum_pedis',
    pattern:
      /\b((flexor|extensor|fibular)\s+retinaculum(\s+of\s+ankle)?|tendon\s+sheath\s+of\s+(fibularis|extensor\s+digitorum\s+longus|flexor\s+digitorum\s+longus|flexor\s+hallucis\s+longus|tibialis)|common\s+tendon\s+sheath\s+of\s+fibularis|plantar\s+tendon\s+sheath|superficial\s+transverse\s+metatarsal\s+ligament)\b/,
  },
  {
    muscleId: 'galea_aponeurotica',
    pattern:
      /\b(epicranial\s+aponeurosis|temporal\s+fascia|masseteric\s+fascia|cervical\s+fascia)\b/,
  },
  {
    muscleId: 'upper_limb_fascia_sheaths',
    pattern:
      /\b(deltoid\s+fascia|clavipectoral\s+fascia|brachial\s+fascia|antebrachial\s+fascia|dorsal\s+fascia\s+of\s+hand|intermuscular\s+septum\s+of\s+arm|fibrous\s+sheath\s+of\s+digit|synovial\s+sheaths\s+of\s+digits|common\s+flexor\s+tendon\s+sheath|tendon\s+sheath.*(pollicis|extensor\s+digitorum\s+and|extensors\s+carpi))\b/,
  },
  {
    muscleId: 'lower_limb_fascia_retinacula',
    pattern:
      /\b(crural\s+fascia|popliteal\s+fascia|iliopsoas\s+fascia|piriformis\s+fascia|patellar\s+retinaculum|intermuscular\s+septum\s+of\s+leg)\b/,
  },
];

/**
 * Bir `muscles.glb` mesh adını tür + doğrulanmış kas/tendon/fasya/bursa kartına eşler.
 */
export function resolveMuscleMesh(rawMeshName: string): MuscleMeshMatchResult {
  const category = classifyMuscleMeshCategory(rawMeshName);
  const { side, displayPartName, normalizedKey } = parseMuscleMeshName(rawMeshName);

  if (category !== 'muscle') {
    for (const rule of TENDON_AND_FASCIA_RULES) {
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
