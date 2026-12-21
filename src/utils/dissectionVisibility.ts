export type DissectionVisualMode =
  | 'visible'
  | 'hidden'
  | 'faded'
  | 'ref_skeleton';

export interface DissectionRuleInput {
  hiddenIds: string[];
  fadedIds: string[];
  isolatedIds: string[] | null;
  keepSkeletonOnIsolate: boolean;
  musclePeelLevel: 0 | 1 | 2 | 3;
}

/**
 * FAZ 2 diseksiyon görünürlük kurallarını tek bir kesin öncelik sırasıyla uygular:
 * 1) hiddenIds -> 'hidden'
 * 2) Kas için musclePeelLevel > 0 ve depthLayer <= musclePeelLevel -> 'hidden'
 * 3) isolatedIds !== null -> içindeyse 'visible', değilse (kemik && keepSkeletonOnIsolate ? 'ref_skeleton' : 'hidden')
 * 4) fadedIds -> 'faded' (X-Ray cam + tıklama geçirgen)
 * 5) Varsayılan -> 'visible'
 */
export function evaluateDissectionVisibility(
  id: string | null | undefined,
  system: 'bone' | 'muscle' | 'joint' | 'nerve' | 'insertion' | 'vessel',
  depthLayer: number | undefined,
  rules: DissectionRuleInput,
): DissectionVisualMode {
  if (id && rules.hiddenIds.includes(id)) {
    return 'hidden';
  }

  if (
    (system === 'muscle' || system === 'insertion') &&
    rules.musclePeelLevel > 0 &&
    typeof depthLayer === 'number' &&
    depthLayer <= rules.musclePeelLevel
  ) {
    return 'hidden';
  }

  if (rules.isolatedIds !== null) {
    if (id && rules.isolatedIds.includes(id)) {
      return id && rules.fadedIds.includes(id) ? 'faded' : 'visible';
    }
    if (system === 'bone' && rules.keepSkeletonOnIsolate) {
      return 'ref_skeleton';
    }
    return 'hidden';
  }

  if (id && rules.fadedIds.includes(id)) {
    return 'faded';
  }

  return 'visible';
}

export const XRAY_OPACITY = 0.16;
