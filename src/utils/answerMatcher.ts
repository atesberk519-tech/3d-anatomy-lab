import { BONES_BY_ID } from '../data/bones';
import { MUSCLES_BY_ID } from '../data/muscles';
import { JOINTS_BY_ID } from '../data/joints';
import { NERVES_BY_ID } from '../data/nerves';
import { VESSELS_BY_ID } from '../data/vessels';

export type StudyEntitySystem = 'bone' | 'muscle' | 'joint' | 'nerve' | 'vessel';

export type AnswerVerdict = 'correct' | 'correct_typo' | 'wrong' | 'empty';

export interface AnswerEvaluation {
  verdict: AnswerVerdict;
  distance: number;
  matchedCandidate: string | null;
  correctLatin: string;
  correctTurkish: string;
}

export function normalizeAnatomyText(input: string): string {
  return input
    .toLowerCase()
    .replace(/i̇/g, 'i')
    .replace(/İ/g, 'i')
    .replace(/ı/g, 'i')
    .replace(/ç/g, 'c')
    .replace(/ğ/g, 'g')
    .replace(/ö/g, 'o')
    .replace(/ş/g, 's')
    .replace(/ü/g, 'u')
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\b(musculi|musculus|nervi|nervus|arteriae|arteria|venae|vena|ligamenta|ligamentum|articulationes|articulatio|ossa|os|mm|nn|aa|vv|ligg|lig|artt|art|m|n|a|v)\b\.?/g, ' ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function levenshteinDistance(a: string, b: string): number {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  const prev = new Array<number>(b.length + 1);
  const curr = new Array<number>(b.length + 1);
  for (let j = 0; j <= b.length; j += 1) prev[j] = j;

  for (let i = 1; i <= a.length; i += 1) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= b.length; j += 1) prev[j] = curr[j];
  }
  return prev[b.length];
}

export function getEntityNames(
  system: StudyEntitySystem,
  id: string,
): { nameTr: string; nameLa: string; aliases: string[] } | null {
  const entry =
    system === 'bone'
      ? BONES_BY_ID[id]
      : system === 'muscle'
        ? MUSCLES_BY_ID[id]
        : system === 'joint'
          ? JOINTS_BY_ID[id]
          : system === 'nerve'
            ? NERVES_BY_ID[id]
            : VESSELS_BY_ID[id];
  if (!entry) return null;
  return {
    nameTr: entry.nameTr,
    nameLa: entry.nameLa,
    aliases: entry.aliases ?? [],
  };
}

export function resolveAnyEntity(
  id: string,
): { system: StudyEntitySystem; id: string; nameTr: string; nameLa: string } | null {
  if (BONES_BY_ID[id]) return { system: 'bone', id, nameTr: BONES_BY_ID[id].nameTr, nameLa: BONES_BY_ID[id].nameLa };
  if (MUSCLES_BY_ID[id]) return { system: 'muscle', id, nameTr: MUSCLES_BY_ID[id].nameTr, nameLa: MUSCLES_BY_ID[id].nameLa };
  if (JOINTS_BY_ID[id]) return { system: 'joint', id, nameTr: JOINTS_BY_ID[id].nameTr, nameLa: JOINTS_BY_ID[id].nameLa };
  if (NERVES_BY_ID[id]) return { system: 'nerve', id, nameTr: NERVES_BY_ID[id].nameTr, nameLa: NERVES_BY_ID[id].nameLa };
  if (VESSELS_BY_ID[id]) return { system: 'vessel', id, nameTr: VESSELS_BY_ID[id].nameTr, nameLa: VESSELS_BY_ID[id].nameLa };
  return null;
}

/**
 * Zil Sınavı cevap değerlendirici:
 * - Türkçe karakter, büyük/küçük harf ve Latince önekleri normalize eder.
 * - Sıkı mod kapalıysa Latince + Türkçe + aliases kabul eder; sıkı modda yalnızca Latince.
 * - Levenshtein <= 1 (>= 6 harf) veya <= 2 (>= 12 harf) -> 'correct_typo'.
 */
export function evaluateBellAnswer(
  rawAnswer: string,
  system: StudyEntitySystem,
  targetId: string,
  strictLatin = false,
): AnswerEvaluation {
  const names = getEntityNames(system, targetId);
  if (!names) {
    return {
      verdict: 'wrong',
      distance: 99,
      matchedCandidate: null,
      correctLatin: targetId,
      correctTurkish: targetId,
    };
  }

  const normAnswer = normalizeAnatomyText(rawAnswer);
  if (!normAnswer) {
    return {
      verdict: 'empty',
      distance: 99,
      matchedCandidate: null,
      correctLatin: names.nameLa,
      correctTurkish: names.nameTr,
    };
  }

  const latinParts = names.nameLa.split('/').map((p) => p.trim());
  const rawCandidates = strictLatin
    ? [...latinParts, ...names.aliases.filter((a) => /^[a-zA-Z\s.-]+$/.test(a))]
    : [names.nameTr, ...latinParts, ...names.aliases];

  const candidates = Array.from(
    new Set(rawCandidates.map(normalizeAnatomyText).filter((c) => c.length >= 2)),
  );

  let bestDist = 999;
  let bestCandidate: string | null = null;

  for (const cand of candidates) {
    if (normAnswer === cand) {
      return {
        verdict: 'correct',
        distance: 0,
        matchedCandidate: cand,
        correctLatin: names.nameLa,
        correctTurkish: names.nameTr,
      };
    }
    const dist = levenshteinDistance(normAnswer, cand);
    if (dist < bestDist) {
      bestDist = dist;
      bestCandidate = cand;
    }
  }

  const maxTypo =
    normAnswer.length >= 12 ? 2 : normAnswer.length >= 6 ? 1 : 0;

  if (maxTypo > 0 && bestDist <= maxTypo) {
    return {
      verdict: 'correct_typo',
      distance: bestDist,
      matchedCandidate: bestCandidate,
      correctLatin: names.nameLa,
      correctTurkish: names.nameTr,
    };
  }

  return {
    verdict: 'wrong',
    distance: bestDist,
    matchedCandidate: bestCandidate,
    correctLatin: names.nameLa,
    correctTurkish: names.nameTr,
  };
}
