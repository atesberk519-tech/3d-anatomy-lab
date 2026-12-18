import { resolveMuscleMesh } from './muscleMeshMap';
import type {
  AnatomicalSide,
  InsertionAttachmentType,
  InsertionMappingSummary,
  InsertionMeshMatchResult,
} from '../types/anatomy';

const INSERTION_SUFFIX_RE = /\.(o|e)(\d*)([lr])$/i;

/**
 * Z-Anatomy `insertions.glb` (`2: Muscular insertions`, 701 mesh) içindeki bir tutunma izini
 * Origo (kırmızı) / Insertio (mavi), sağ/sol taraf ve mevcut `muscles.ts` çekirdek kas
 * kaydına eşler.
 * - Öncelikli tür sinyali: gerçek glTF materyal adı (`Origin_PBR` / `Insertion_PBR`).
 * - Yedek tür sinyali: mesh son eki (`.ol`/`.or`/`.o1r` = origin, `.el`/`.er`/`.e1r` = insertion).
 * - Çekirdek veri tabanında karşılığı olmayan kasları ASLA yanlış kasa bağlamaz.
 */
export function resolveInsertionMesh(
  rawMeshName: string,
  materialName?: string | null,
): InsertionMeshMatchResult {
  const cleanedRaw = rawMeshName.trim().replace(/\.\d{3,}$/g, '');
  const suffixMatch = cleanedRaw.match(INSERTION_SUFFIX_RE);

  let side: AnatomicalSide = 'midline';
  let suffixType: InsertionAttachmentType = 'unknown';

  if (suffixMatch) {
    const kindChar = suffixMatch[1].toLowerCase();
    const sideChar = suffixMatch[3].toLowerCase();
    suffixType = kindChar === 'o' ? 'origin' : 'insertion';
    side = sideChar === 'l' ? 'left' : sideChar === 'r' ? 'right' : 'midline';
  } else if (/[._\-\s]l$/i.test(cleanedRaw)) {
    side = 'left';
  } else if (/[._\-\s]r$/i.test(cleanedRaw)) {
    side = 'right';
  }

  let attachmentType: InsertionAttachmentType = suffixType;
  const matLower = (materialName ?? '').trim().toLowerCase();
  if (matLower.includes('origin')) {
    attachmentType = 'origin';
  } else if (matLower.includes('insertion')) {
    attachmentType = 'insertion';
  }

  const displayMuscleName = cleanedRaw
    .replace(INSERTION_SUFFIX_RE, '')
    .replace(/[._\-\s]+(l|r)$/i, '')
    .replace(/_/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const probeName = `${displayMuscleName}${
    side === 'left' ? '.l' : side === 'right' ? '.r' : ''
  }`;
  const muscleMatch = resolveMuscleMesh(probeName);

  return {
    matched: muscleMatch.matched,
    muscleId: muscleMatch.muscleId,
    attachmentType,
    side,
    displayMuscleName: displayMuscleName || rawMeshName,
    rawMeshName,
  };
}

export function summarizeInsertionMapping(
  entries: Array<{ meshName: string; materialName?: string | null }>,
): InsertionMappingSummary {
  let originCount = 0;
  let insertionCount = 0;
  let unknownCount = 0;
  let matchedCoreCount = 0;
  const coveredMuscles = new Set<string>();

  for (const entry of entries) {
    const res = resolveInsertionMesh(entry.meshName, entry.materialName);
    if (res.attachmentType === 'origin') originCount += 1;
    else if (res.attachmentType === 'insertion') insertionCount += 1;
    else unknownCount += 1;

    if (res.muscleId) {
      matchedCoreCount += 1;
      coveredMuscles.add(res.muscleId);
    }
  }

  return {
    totalMeshes: entries.length,
    originCount,
    insertionCount,
    unknownCount,
    matchedCoreCount,
    uniqueCoreMusclesCovered: coveredMuscles.size,
  };
}
