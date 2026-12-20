import { BONES_BY_ID } from './bones';
import { MUSCLES_BY_ID } from './muscles';
import { JOINTS_BY_ID } from './joints';
import { NERVES_BY_ID } from './nerves';
import type { AnatomicalLandmark, RegionFocusId } from '../types/anatomy';

export interface RegionFocusMeta {
  id: RegionFocusId;
  labelTr: string;
  shortLabelTr: string;
}

export const REGION_FOCUS_OPTIONS: RegionFocusMeta[] = [
  { id: 'all', labelTr: 'Tüm Vücut', shortLabelTr: 'Tüm Vücut' },
  { id: 'head_neck', labelTr: 'Baş & Boyun', shortLabelTr: 'Baş/Boyun' },
  { id: 'trunk_spine', labelTr: 'Gövde & Omurga', shortLabelTr: 'Gövde/Omurga' },
  { id: 'upper_limb', labelTr: 'Omuz & Üst Ekstremite', shortLabelTr: 'Üst Ekst.' },
  { id: 'hand_forearm', labelTr: 'Ön Kol & El', shortLabelTr: 'Ön Kol/El' },
  { id: 'hip_pelvis', labelTr: 'Pelvis & Kalça', shortLabelTr: 'Pelvis/Kalça' },
  { id: 'lower_limb', labelTr: 'Uyluk, Diz & Alt Ekstremite', shortLabelTr: 'Alt Ekst.' },
  { id: 'foot_ankle', labelTr: 'Ayak Bileği & Ayak', shortLabelTr: 'Ayak/Bilek' },
];

export const REGION_FOCUS_MAP: Record<RegionFocusId, RegionFocusMeta> =
  REGION_FOCUS_OPTIONS.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<RegionFocusId, RegionFocusMeta>,
  );

const HAND_FOREARM_BONES = new Set([
  'radius',
  'ulna',
  'ossa_carpi',
  'ossa_metacarpi',
  'phalanges_manus',
  'scaphoideum',
  'lunatum',
  'triquetrum',
  'pisiforme',
  'trapezium',
  'trapezoideum',
  'capitatum',
  'hamatum',
]);

const FOOT_ANKLE_BONES = new Set([
  'tibia',
  'fibula',
  'ossa_tarsi',
  'ossa_metatarsi',
  'phalanges_pedis',
  'talus',
  'calcaneus',
  'os_naviculare',
  'os_cuboideum',
  'os_cuneiforme_mediale',
  'os_cuneiforme_intermedium',
  'os_cuneiforme_laterale',
]);

const HEAD_NECK_BONES = new Set([
  'cranium',
  'mandibula',
  'atlas_c1',
  'axis_c2',
  'vertebrae_cervicales',
  'os_hyoideum',
  'os_frontale',
  'os_parietale',
  'os_occipitale',
  'os_temporale',
  'os_sphenoidale',
  'os_ethmoidale',
  'maxilla',
  'os_zygomaticum',
  'os_nasale',
  'vomer_facial_bones',
]);

export function isBoneInRegionFocus(
  boneId: string | null,
  auxiliaryId: string | null,
  focus: RegionFocusId,
): boolean {
  if (focus === 'all') return true;

  if (auxiliaryId) {
    if (
      auxiliaryId === 'dentes_superiores' ||
      auxiliaryId === 'dentes_inferiores' ||
      auxiliaryId === 'cartilagines_nasi' ||
      auxiliaryId === 'cartilagines_laryngis'
    ) {
      return focus === 'head_neck';
    }
    if (auxiliaryId === 'ossa_sesamoidea_pedis') {
      return focus === 'foot_ankle' || focus === 'lower_limb';
    }
    return false;
  }

  if (!boneId) return false;
  const bone = BONES_BY_ID[boneId];
  if (!bone) return false;

  switch (focus) {
    case 'head_neck':
      return HEAD_NECK_BONES.has(boneId);
    case 'trunk_spine':
      return (
        bone.region === 'spine' ||
        bone.region === 'thorax' ||
        boneId === 'clavicula'
      );
    case 'upper_limb':
      return bone.region === 'shoulder_girdle' || bone.region === 'upper_limb';
    case 'hand_forearm':
      return HAND_FOREARM_BONES.has(boneId);
    case 'hip_pelvis':
      return (
        bone.region === 'pelvis' ||
        boneId === 'sacrum' ||
        boneId === 'coccyx' ||
        boneId === 'femur' ||
        boneId === 'vertebrae_lumbales'
      );
    case 'lower_limb':
      return bone.region === 'lower_limb' || bone.region === 'pelvis';
    case 'foot_ankle':
      return FOOT_ANKLE_BONES.has(boneId);
    default:
      return true;
  }
}

export function isMuscleInRegionFocus(
  muscleId: string | null,
  focus: RegionFocusId,
): boolean {
  if (focus === 'all') return true;
  if (!muscleId) return false;
  const muscle = MUSCLES_BY_ID[muscleId];
  if (!muscle) return false;

  switch (focus) {
    case 'head_neck':
      return muscle.region === 'head_neck';
    case 'trunk_spine':
      return (
        muscle.region === 'back' ||
        muscle.region === 'thorax' ||
        muscle.region === 'abdomen'
      );
    case 'upper_limb':
      return (
        muscle.region === 'shoulder' ||
        muscle.region === 'arm' ||
        muscle.region === 'forearm' ||
        muscle.region === 'hand'
      );
    case 'hand_forearm':
      return muscle.region === 'forearm' || muscle.region === 'hand';
    case 'hip_pelvis':
      return muscle.region === 'hip_gluteal' || muscle.id === 'pelvic_floor_muscles';
    case 'lower_limb':
      return (
        muscle.region === 'hip_gluteal' ||
        muscle.region === 'thigh' ||
        muscle.region === 'leg' ||
        muscle.region === 'foot'
      );
    case 'foot_ankle':
      return muscle.region === 'leg' || muscle.region === 'foot';
    default:
      return true;
  }
}

export function isJointInRegionFocus(
  jointId: string | null,
  focus: RegionFocusId,
): boolean {
  if (focus === 'all') return true;
  if (!jointId) return false;
  const joint = JOINTS_BY_ID[jointId];
  if (!joint) return false;

  switch (focus) {
    case 'head_neck':
      return (
        joint.id === 'tmj_complex' ||
        joint.id === 'laryngeal_thyrohyoid_ligaments'
      );
    case 'trunk_spine':
      return (
        joint.jointRegion === 'spine' ||
        joint.id === 'costovertebral_thoracic_ligaments' ||
        joint.id === 'sternoclavicular_costoclavicular'
      );
    case 'upper_limb':
      return (
        joint.jointRegion === 'shoulder' ||
        joint.jointRegion === 'elbow_wrist'
      );
    case 'hand_forearm':
      return joint.jointRegion === 'elbow_wrist';
    case 'hip_pelvis':
      return joint.jointRegion === 'hip_pelvis';
    case 'lower_limb':
      return (
        joint.jointRegion === 'hip_pelvis' ||
        joint.jointRegion === 'knee' ||
        joint.jointRegion === 'ankle_foot'
      );
    case 'foot_ankle':
      return joint.jointRegion === 'ankle_foot';
    default:
      return true;
  }
}

const HAND_FOREARM_NERVES = new Set([
  'n_medianus',
  'n_ulnaris',
  'n_radialis',
  'brachial_cutaneous_pectoral',
]);

const FOOT_ANKLE_NERVES = new Set([
  'n_tibialis',
  'n_fibularis_communis',
  'n_fibularis_profundus',
  'n_fibularis_superficialis',
  'n_suralis',
  'n_saphenus',
]);

export function isNerveInRegionFocus(
  nerveId: string | null,
  focus: RegionFocusId,
): boolean {
  if (focus === 'all') return true;
  if (!nerveId) return false;
  const nerve = NERVES_BY_ID[nerveId];
  if (!nerve) return false;

  switch (focus) {
    case 'head_neck':
      return (
        nerve.plexus === 'cervical' ||
        nerve.plexus === 'cranial_other'
      );
    case 'trunk_spine':
      return (
        nerve.plexus === 'spinal_cord' ||
        nerve.id === 'nn_intercostales' ||
        nerve.id === 'truncus_sympathicus'
      );
    case 'upper_limb':
      return nerve.plexus === 'brachial';
    case 'hand_forearm':
      return HAND_FOREARM_NERVES.has(nerveId);
    case 'hip_pelvis':
      return (
        nerve.plexus === 'lumbar' ||
        nerve.id === 'n_ischiadicus' ||
        nerve.id === 'n_gluteus_superior' ||
        nerve.id === 'n_gluteus_inferior' ||
        nerve.id === 'n_pudendus_post_fem_cut' ||
        nerve.id === 'n_obturatorius_internus'
      );
    case 'lower_limb':
      return nerve.plexus === 'lumbar' || nerve.plexus === 'sacral';
    case 'foot_ankle':
      return FOOT_ANKLE_NERVES.has(nerveId);
    default:
      return true;
  }
}

export function isLandmarkInRegionFocus(
  landmark: AnatomicalLandmark,
  focus: RegionFocusId,
): boolean {
  if (focus === 'all') return true;
  return isBoneInRegionFocus(landmark.boneId, landmark.auxiliaryId, focus);
}
