import { BONES_BY_ID, CORE_BONES_DATA } from '../data/bones';
import { MUSCLES_BY_ID, CORE_MUSCLES_DATA } from '../data/muscles';
import { JOINTS_BY_ID, CORE_JOINTS_DATA } from '../data/joints';
import { NERVES_BY_ID, CORE_NERVES_DATA } from '../data/nerves';
import {
  REGION_FOCUS_MAP,
  isBoneInRegionFocus,
  isJointInRegionFocus,
  isMuscleInRegionFocus,
  isNerveInRegionFocus,
} from '../data/regionFocus';
import type { AnatomicalSide, RegionFocusId } from '../types/anatomy';
import { useViewerStore } from '../store/useViewerStore';

export interface AIStructureData {
  system?: string;
  id?: string;
  nameTr?: string;
  nameLa?: string;
  side?: string | null;
  region?: string;
  origin?: string;
  insertion?: string;
  innervation?: string;
  roots?: string;
  function?: string;
  clinical?: string;
  summary?: string;
}

export type AIEntitySystem = 'bone' | 'muscle' | 'joint' | 'nerve';

export interface OralExamTarget {
  system: AIEntitySystem;
  id: string;
  data: AIStructureData;
}

function sideToLabel(side: AnatomicalSide | null): string | null {
  if (side === 'left') return 'Sol';
  if (side === 'right') return 'Sağ';
  if (side === 'midline') return 'Orta Hat';
  return null;
}

export function buildStructureDataById(
  system: AIEntitySystem,
  id: string,
  side?: AnatomicalSide | null,
): AIStructureData | null {
  const sideLabel = sideToLabel(side ?? null);

  if (system === 'bone') {
    const b = BONES_BY_ID[id];
    if (!b) return null;
    return {
      system: 'Kemik',
      id: b.id,
      nameTr: b.nameTr,
      nameLa: b.nameLa,
      side: sideLabel,
      region: b.region,
      summary: b.summary,
      function: b.muscleAttachmentsSummary,
      clinical: b.clinicalRelevance,
    };
  }

  if (system === 'muscle') {
    const m = MUSCLES_BY_ID[id];
    if (!m) return null;
    return {
      system: 'Kas / Fasya',
      id: m.id,
      nameTr: m.nameTr,
      nameLa: m.nameLa,
      side: sideLabel,
      region: m.region,
      summary: m.summary,
      origin: m.origo,
      insertion: m.insertio,
      innervation: m.innervation,
      function: m.actions.join('; '),
      clinical: m.clinicalRelevance,
    };
  }

  if (system === 'joint') {
    const j = JOINTS_BY_ID[id];
    if (!j) return null;
    return {
      system: 'Eklem / Bağ',
      id: j.id,
      nameTr: j.nameTr,
      nameLa: j.nameLa,
      side: sideLabel,
      region: j.jointRegion,
      origin: j.attachments,
      function: j.stabilizedMotion,
      clinical: j.clinicalRelevance,
    };
  }

  const n = NERVES_BY_ID[id];
  if (!n) return null;
  return {
    system: 'Sinir / Pleksus',
    id: n.id,
    nameTr: n.nameTr,
    nameLa: n.nameLa,
    side: sideLabel,
    region: n.plexus,
    roots: n.spinalRoots,
    summary: n.courseSummary,
    function: n.sensoryArea,
    clinical: n.clinicalRelevance,
  };
}

export interface ActiveAIContext {
  contextKey: string;
  labelTr: string;
  targetData?: AIStructureData;
  regionLabel?: string;
}

export function getCurrentViewerAIContext(): ActiveAIContext | null {
  const s = useViewerStore.getState();

  if (s.selectedSystem === 'bone' && s.selectedBoneId) {
    const d = buildStructureDataById('bone', s.selectedBoneId, s.selectedSide);
    if (d) {
      const sideSuffix = d.side && d.side !== 'Orta Hat' ? ` (${d.side})` : '';
      return {
        contextKey: `bone:${d.id}:${d.side ?? 'any'}`,
        labelTr: `${d.nameTr}${sideSuffix}`,
        targetData: d,
      };
    }
  }

  if (
    (s.selectedSystem === 'muscle' || s.selectedSystem === 'insertion') &&
    s.selectedMuscleId
  ) {
    const d = buildStructureDataById('muscle', s.selectedMuscleId, s.selectedSide);
    if (d) {
      const sideSuffix = d.side && d.side !== 'Orta Hat' ? ` (${d.side})` : '';
      return {
        contextKey: `muscle:${d.id}:${d.side ?? 'any'}`,
        labelTr: `${d.nameTr}${sideSuffix}`,
        targetData: d,
      };
    }
  }

  if (s.selectedSystem === 'joint' && s.selectedJointId) {
    const d = buildStructureDataById('joint', s.selectedJointId, s.selectedSide);
    if (d) {
      const sideSuffix = d.side && d.side !== 'Orta Hat' ? ` (${d.side})` : '';
      return {
        contextKey: `joint:${d.id}:${d.side ?? 'any'}`,
        labelTr: `${d.nameTr}${sideSuffix}`,
        targetData: d,
      };
    }
  }

  if (s.selectedSystem === 'nerve' && s.selectedNerveId) {
    const d = buildStructureDataById('nerve', s.selectedNerveId, s.selectedSide);
    if (d) {
      const sideSuffix = d.side && d.side !== 'Orta Hat' ? ` (${d.side})` : '';
      return {
        contextKey: `nerve:${d.id}:${d.side ?? 'any'}`,
        labelTr: `${d.nameTr}${sideSuffix}`,
        targetData: d,
      };
    }
  }

  if (s.activeRegionFocus !== 'all') {
    const label = REGION_FOCUS_MAP[s.activeRegionFocus].labelTr;
    return {
      contextKey: `region:${s.activeRegionFocus}`,
      labelTr: `Bölge: ${label}`,
      regionLabel: label,
    };
  }

  return null;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * 3D sözlü yoklama için açık katmanlardan (ve varsa aktif bölgeden) 5 hedef yapı seçer.
 */
export function pickOralExamTargets(count = 5): OralExamTarget[] {
  const s = useViewerStore.getState();
  const focus: RegionFocusId = s.activeRegionFocus;
  const pool: OralExamTarget[] = [];

  if (s.showSkeleton) {
    for (const b of CORE_BONES_DATA) {
      if (focus !== 'all' && !isBoneInRegionFocus(b.id, null, focus)) continue;
      const data = buildStructureDataById('bone', b.id, null);
      if (data) pool.push({ system: 'bone', id: b.id, data });
    }
  }

  if (s.showMuscles) {
    for (const m of CORE_MUSCLES_DATA) {
      if (focus !== 'all' && !isMuscleInRegionFocus(m.id, focus)) continue;
      const data = buildStructureDataById('muscle', m.id, null);
      if (data) pool.push({ system: 'muscle', id: m.id, data });
    }
  }

  if (s.showJoints) {
    for (const j of CORE_JOINTS_DATA) {
      if (focus !== 'all' && !isJointInRegionFocus(j.id, focus)) continue;
      const data = buildStructureDataById('joint', j.id, null);
      if (data) pool.push({ system: 'joint', id: j.id, data });
    }
  }

  if (s.showNerves) {
    for (const n of CORE_NERVES_DATA) {
      if (n.id === 'n_phrenicus') continue;
      if (focus !== 'all' && !isNerveInRegionFocus(n.id, focus)) continue;
      const data = buildStructureDataById('nerve', n.id, null);
      if (data) pool.push({ system: 'nerve', id: n.id, data });
    }
  }

  // Tüm katmanlar kapalıysa veya bölge çok küçükse tüm çekirdek kemiklere yedekle
  if (pool.length === 0) {
    for (const b of CORE_BONES_DATA) {
      const data = buildStructureDataById('bone', b.id, null);
      if (data) pool.push({ system: 'bone', id: b.id, data });
    }
  }

  return shuffle(pool).slice(0, Math.min(count, pool.length));
}
