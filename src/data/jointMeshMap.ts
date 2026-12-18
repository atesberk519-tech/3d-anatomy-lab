import type {
  AnatomicalSide,
  JointMappingSummary,
  JointMeshMatchResult,
  JointStructureType,
} from '../types/anatomy';

export function classifyJointStructureType(
  rawMeshName: string,
  materialName?: string | null,
): JointStructureType {
  const matLower = (materialName ?? '').toLowerCase();
  if (matLower.includes('bursa')) return 'bursa';
  if (matLower.includes('disc')) return 'disc_meniscus';
  if (matLower.includes('capsule')) return 'capsule';

  const lower = rawMeshName.toLowerCase();
  if (/\b(bursa|fat pad|synovial)\b/.test(lower)) return 'bursa';
  if (
    /\b(meniscus|disc|nucleus pulposus|labrum|symphysis|triradiate cartilage)\b/.test(
      lower,
    )
  ) {
    return 'disc_meniscus';
  }
  if (/\b(capsule|capsules|membrane|retinaculum|frenula)\b/.test(lower)) {
    return 'capsule';
  }
  return 'ligament';
}

function parseJointMeshName(rawMeshName: string): {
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
 * Z-Anatomy `joints.glb` (`3: Joints`, 409 mesh) gerçek isimlerine göre öncelik sıralı eşleştirme.
 */
const CORE_JOINT_RULES: Array<{ jointId: string; pattern: RegExp }> = [
  // Diz
  { jointId: 'acl', pattern: /\banterior\s+cruciate\s+ligament\b/ },
  { jointId: 'pcl', pattern: /\bposterior\s+cruciate\s+ligament\b/ },
  { jointId: 'mcl', pattern: /\btibial\s+collateral\s+ligament\b/ },
  { jointId: 'lcl', pattern: /\bfibular\s+collateral\s+ligament\b/ },
  { jointId: 'medial_meniscus', pattern: /\bmedial\s+meniscus\b/ },
  { jointId: 'lateral_meniscus', pattern: /\blateral\s+meniscus\b/ },
  {
    jointId: 'patellar_ligament',
    pattern:
      /\b(patellar\s+ligament|articular\s+capsule\s+of\s+knee\s+joint|meniscopatellar|infrapatellar\s+fat\s+pad|oblique\s+popliteal|arcuate\s+popliteal)\b/,
  },

  // Omuz
  {
    jointId: 'glenohumeral_capsule_ligaments',
    pattern:
      /\b(glenohumeral\s+ligament|articular\s+capsule\s+of\s+glenohumeral\s+joint|coracohumeral\s+ligament|transverse\s+humeral\s+ligament)\b/,
  },
  { jointId: 'glenoid_labrum', pattern: /\bglenoid\s+labrum\b/ },
  {
    jointId: 'acromioclavicular_ligament',
    pattern:
      /\b(acromioclavicular\s+ligament|articular\s+capsule\s+of\s+acromioclavicular|articular\s+disc\s+of\s+acromioclavicular)\b/,
  },
  {
    jointId: 'coracoclavicular_ligament',
    pattern: /\b(conoid\s+ligament|trapezoid\s+ligament|coracoclavicular)\b/,
  },
  { jointId: 'coracoacromial_ligament', pattern: /\bcoraco\s*acromial\s+ligament\b/ },

  // Dirsek & El Bileği
  { jointId: 'annular_ligament_radius', pattern: /\bannular\s+ligament\s+of\s+radius\b/ },
  {
    jointId: 'elbow_ucl',
    pattern: /^ulnar\s+collateral\s+ligament$/,
  },
  {
    jointId: 'elbow_rcl',
    pattern: /^radial\s+collateral\s+ligament$/,
  },
  {
    jointId: 'flexor_retinaculum_wrist',
    pattern:
      /\b(flexor\s+retinaculum|articular\s+capsule\s+of\s+radiocarpal\s+joint|radiate\s+carpal\s+ligament|palmar\s+radiocarpal|dorsal\s+radiocarpal)\b/,
  },
  {
    jointId: 'interosseous_membrane_forearm',
    pattern: /\b(interosseous\s+membrane\s+of\s+forearm|oblique\s+cord)\b/,
  },

  // Omurga
  {
    jointId: 'intervertebral_discs',
    pattern: /\b(intervertebral\s+disc|nucleus\s+pulposus)\b/,
  },
  {
    jointId: 'anterior_longitudinal_ligament',
    pattern: /\banterior\s+longitudinal\s+ligament\b/,
  },
  {
    jointId: 'posterior_longitudinal_ligament',
    pattern: /\bposterior\s+longitudinal\s+ligament\b/,
  },
  { jointId: 'ligamentum_flavum', pattern: /\bligamenta?\s+flav(a|um)\b/ },
  {
    jointId: 'supraspinous_interspinous_ligaments',
    pattern: /\b(supraspinous\s+ligament|interspinous\s+ligament|nuchal\s+ligament)\b/,
  },

  // Kalça & Pelvis
  { jointId: 'iliofemoral_ligament', pattern: /\biliofemoral\s+ligament\b/ },
  { jointId: 'pubofemoral_ligament', pattern: /\bpubofemoral\s+ligament\b/ },
  { jointId: 'ischiofemoral_ligament', pattern: /\bischiofemoral\s+ligament\b/ },
  {
    jointId: 'acetabular_labrum',
    pattern: /\b(acetabular\s+labrum|transverse\s+acetabular\s+ligament)\b/,
  },
  {
    jointId: 'sacroiliac_ligaments',
    pattern: /\b(sacro\s*iliac\s+ligament|iliolumbar\s+ligament)\b/,
  },
  {
    jointId: 'sacrotuberous_sacrospinous_ligaments',
    pattern: /\b(sacrotuberous\s+ligament|sacrospinous\s+ligament)\b/,
  },
  {
    jointId: 'pubic_symphysis',
    pattern:
      /\b(pubic\s+symphysis|interpubic\s+disc|superior\s+pubic\s+ligament|inferior\s+pubic\s+ligament)\b/,
  },

  // Ayak Bileği & Ayak
  { jointId: 'atfl', pattern: /\banterior\s+talofibular\s+ligament\b/ },
  { jointId: 'cfl', pattern: /\bcalcaneofibular\s+ligament\b/ },
  { jointId: 'ptfl', pattern: /\bposterior\s+talofibular\s+ligament\b/ },
  {
    jointId: 'deltoid_ligament_ankle',
    pattern:
      /\b(tibiotalar\s+ligament|tibiocalcaneal\s+ligament|tibionavicular\s+ligament|deltoid\s+ligament)\b/,
  },
  {
    jointId: 'long_plantar_ligament',
    pattern:
      /\b(long\s+plantar\s+ligament|plantar\s+calcaneonavicular\s+ligament|plantar\s+calcaneocuboid\s+ligament)\b/,
  },

  // --- Ek 13 Eklem/Bağ Kompleksi (jointsExtra.ts — %100 kapsam) ---
  {
    jointId: 'tmj_complex',
    pattern:
      /\b(temporomandibular|sphenomandibular|stylomandibular|stylohyoid\s+ligament|pterygospinous\s+ligament)\b/,
  },
  {
    jointId: 'laryngeal_thyrohyoid_ligaments',
    pattern:
      /\b(thyrohyoid\s+ligament|cricothyroid\s+ligament|cricopharyngeal\s+ligament|quadrangular\s+membrane|intercornual\s+ligament)\b/,
  },
  {
    jointId: 'sternoclavicular_costoclavicular',
    pattern:
      /\b(sternoclavicular|costoclavicular\s+ligament|interclavicular\s+ligament)\b/,
  },
  {
    jointId: 'costovertebral_thoracic_ligaments',
    pattern:
      /\b(costotransverse\s+ligament|head\s+of\s+rib|intercostal\s+membrane)\b/,
  },
  {
    jointId: 'scapular_transverse_ligaments',
    pattern: /\btransverse\s+scapular\s+ligament\b/,
  },
  {
    jointId: 'elbow_capsule_quadrate',
    pattern: /\b(articular\s+capsule\s+of\s+elbow\s+joint|quadrate\s+ligament)\b/,
  },
  {
    jointId: 'druj_tfcc_wrist_ligaments',
    pattern:
      /\b(radio\s*ulnar|(radial|ulnar)\s+collateral\s+ligament\s+of\s+wrist|radiocapitate|radioscaphocapitate|ulnocapitate|ulnolunate|ulnopisiform|ulnotriquetral|dorsal\s+ulnocarpal)\b/,
  },
  {
    jointId: 'intercarpal_scapholunate_ligaments',
    pattern:
      /\b(scapholunate|lunotriquetral|scaphocapitate|scaphotriquetral|scaphotrapeziotrapezoidal|capitohamate|trapeziotrapezoidal|trapezoideocapitate|triquetrocapitate|triquetrohamate|pisohamate|pisometacarpal|pisotriquetral|intercarpal)\b/,
  },
  {
    jointId: 'hand_cmc_mcp_ip_joints',
    pattern:
      /\b(carpometacarpal|metacarpophalangeal|metacarpal|interphalangeal\s+ligaments\s+of\s+hand|palmar\s+interphalangeal|articular\s+capsules\s+of\s+(proximal|distal)\s+interphalangeal\s+joints$|intersesamoid\s+ligament)\b/,
  },
  {
    jointId: 'hip_capsule_ligamentum_teres',
    pattern:
      /\b(articular\s+capsule\s+of\s+hip|ligament\s+of\s+head\s+of\s+femur|obturator\s+membrane|triradiate\s+cartilage|frenula\s+capsulae|sacrococcygeal\s+symphysis)\b/,
  },
  {
    jointId: 'tibiofibular_syndesmosis',
    pattern:
      /\b(tibiofibular|fibular\s+head|interosseous\s+membrane\s+of\s+leg|popliteofibular|transverse\s+ligament\s+of\s+knee)\b/,
  },
  {
    jointId: 'subtalar_midtarsal_ligaments',
    pattern:
      /\b(talocalcaneal|talonavicular|calcaneocuboid|calcaneonavicular|cuboideonavicular|cuneocuboid|cuneonavicular|intercuneiform)\b/,
  },
  {
    jointId: 'foot_lisfranc_mtp_ip_joints',
    pattern:
      /\b(tarsometatarsal|cuneometatarsal|metatarsophalangeal|metatarsal|interphalangeal.*(foot|great\s+toe)|plantar\s+interphalangeal)\b/,
  },
  {
    jointId: 'supraspinous_interspinous_ligaments',
    pattern: /\binterspinous\b/,
  },
];

export function resolveJointMesh(
  rawMeshName: string,
  materialName?: string | null,
): JointMeshMatchResult {
  const structureType = classifyJointStructureType(rawMeshName, materialName);
  const { side, displayPartName, normalizedKey } = parseJointMeshName(rawMeshName);

  for (const rule of CORE_JOINT_RULES) {
    if (rule.pattern.test(normalizedKey)) {
      return {
        matched: true,
        jointId: rule.jointId,
        structureType,
        side,
        displayPartName,
        rawMeshName,
      };
    }
  }

  return {
    matched: false,
    jointId: null,
    structureType,
    side,
    displayPartName,
    rawMeshName,
  };
}

export function summarizeJointMapping(
  entries: Array<{ meshName: string; materialName?: string | null }>,
): JointMappingSummary {
  const byType: Record<JointStructureType, number> = {
    ligament: 0,
    capsule: 0,
    disc_meniscus: 0,
    bursa: 0,
  };
  let matchedCoreCount = 0;
  const covered = new Set<string>();

  for (const entry of entries) {
    const res = resolveJointMesh(entry.meshName, entry.materialName);
    byType[res.structureType] += 1;
    if (res.jointId) {
      matchedCoreCount += 1;
      covered.add(res.jointId);
    }
  }

  return {
    totalMeshes: entries.length,
    matchedCoreCount,
    unmappedCount: entries.length - matchedCoreCount,
    byType,
    uniqueCoreJointsCovered: covered.size,
  };
}
