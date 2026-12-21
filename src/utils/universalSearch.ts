import { BONES_DATA, normalizeTurkishSearch } from '../data/bones';
import { MUSCLES_DATA } from '../data/muscles';
import { JOINTS_DATA } from '../data/joints';
import { NERVES_DATA } from '../data/nerves';
import { VESSELS_DATA } from '../data/vessels';
import type { AnatomicalLandmark } from '../types/anatomy';

export type UniversalResultKind =
  | 'bone'
  | 'muscle'
  | 'joint'
  | 'nerve'
  | 'vessel'
  | 'landmark';

export interface UniversalSearchResult {
  key: string;
  kind: UniversalResultKind;
  id: string;
  titleTr: string;
  subtitleLa: string;
  badgeLabel: string;
  score: number;
  landmark?: AnatomicalLandmark;
}

/**
 * Yaygın FTR kısaltmaları ve klinik eş anlamlılarını hedef arama terimlerine genişletir.
 */
const FTR_SYNONYM_EXPANSIONS: Record<string, string[]> = {
  acl: ['anterior cruciate', 'on capraz'],
  pcl: ['posterior cruciate', 'arka capraz'],
  mcl: ['tibial collateral', 'medial kollateral'],
  lcl: ['fibular collateral', 'lateral kollateral'],
  atfl: ['anterior talofibular'],
  cfl: ['calcaneofibular'],
  ptfl: ['posterior talofibular'],
  sias: ['anterior superior iliac spine', 'on ust iliak'],
  sips: ['posterior superior iliac spine', 'arka ust iliak'],
  itb: ['iliotibial'],
  'it band': ['iliotibial'],
  scm: ['sternocleidomastoideus', 'sternokleidomastoid'],
  tfl: ['tensor fasciae latae'],
  tmj: ['temporomandibular', 'mandibula'],
  tme: ['temporomandibular', 'mandibula'],
  asil: ['calcaneus', 'gastrocnemius', 'soleus', 'calcaneal'],
  siyatik: ['ischiadicus', 'sciatic'],
  karpal: ['ossa carpi', 'scaphoideum', 'medianus', 'retinaculum carpi'],
  'rotator cuff': ['supraspinatus', 'infraspinatus', 'teres minor', 'subscapularis'],
  quadriceps: ['rectus femoris', 'vastus lateralis', 'vastus medialis', 'vastus intermedius'],
  hamstring: ['biceps femoris', 'semitendinosus', 'semimembranosus'],
  pazi: ['biceps brachii'],
  baldir: ['gastrocnemius', 'soleus'],
};

function computeMatchScore(
  normalizedQuery: string,
  expandedQueries: string[],
  primaryTitle: string,
  latinTitle: string,
  aliases: string[],
): number {
  const nPrimary = normalizeTurkishSearch(primaryTitle);
  const nLatin = normalizeTurkishSearch(latinTitle);
  const nAliases = aliases.map(normalizeTurkishSearch);

  let best = 0;
  for (const q of expandedQueries) {
    if (!q) continue;
    const isDirect = q === normalizedQuery;
    const boost = isDirect ? 1 : 0.85;

    if (nPrimary === q || nLatin === q) {
      best = Math.max(best, 110 * boost);
      continue;
    }
    if (nPrimary.startsWith(q) || nLatin.startsWith(q)) {
      best = Math.max(best, 92 * boost);
      continue;
    }
    if (nAliases.includes(q)) {
      best = Math.max(best, 80 * boost);
      continue;
    }
    if (nAliases.some((a) => a.startsWith(q))) {
      best = Math.max(best, 70 * boost);
      continue;
    }

    const tokens = q.split(' ').filter(Boolean);
    const primaryHaystack = `${nPrimary} ${nLatin}`;
    if (tokens.length > 0 && tokens.every((t) => primaryHaystack.includes(t))) {
      best = Math.max(best, 60 * boost);
      continue;
    }

    const aliasHaystack = nAliases.join(' ');
    if (tokens.length > 0 && tokens.every((t) => aliasHaystack.includes(t))) {
      best = Math.max(best, 45 * boost);
    }
  }
  return best;
}

/**
 * 5 anatomik kaynağı (Kemikler, Kaslar/Fasyalar, Bağlar, Sinirler, Temel Palpasyon Noktaları)
 * tek bir hızlı indekste arar ve önem sırasına göre döndürür.
 */
export function runUniversalSearch(
  rawQuery: string,
  landmarks: AnatomicalLandmark[],
  limit = 40,
): UniversalSearchResult[] {
  const normalizedQuery = normalizeTurkishSearch(rawQuery);
  if (!normalizedQuery) return [];

  const expandedQueries = [normalizedQuery];
  const syn = FTR_SYNONYM_EXPANSIONS[normalizedQuery];
  if (syn) {
    for (const item of syn) expandedQueries.push(normalizeTurkishSearch(item));
  }

  const results: UniversalSearchResult[] = [];

  for (const bone of BONES_DATA) {
    const score = computeMatchScore(
      normalizedQuery,
      expandedQueries,
      bone.nameTr,
      bone.nameLa,
      bone.aliases ?? [],
    );
    if (score > 0) {
      results.push({
        key: `bone:${bone.id}`,
        kind: 'bone',
        id: bone.id,
        titleTr: bone.nameTr,
        subtitleLa: bone.nameLa,
        badgeLabel: 'Kemik',
        score,
      });
    }
  }

  for (const muscle of MUSCLES_DATA) {
    const score = computeMatchScore(
      normalizedQuery,
      expandedQueries,
      muscle.nameTr,
      muscle.nameLa,
      muscle.aliases ?? [],
    );
    if (score > 0) {
      results.push({
        key: `muscle:${muscle.id}`,
        kind: 'muscle',
        id: muscle.id,
        titleTr: muscle.nameTr,
        subtitleLa: muscle.nameLa,
        badgeLabel: 'Kas',
        score,
      });
    }
  }

  for (const joint of JOINTS_DATA) {
    const score = computeMatchScore(
      normalizedQuery,
      expandedQueries,
      joint.nameTr,
      joint.nameLa,
      joint.aliases ?? [],
    );
    if (score > 0) {
      results.push({
        key: `joint:${joint.id}`,
        kind: 'joint',
        id: joint.id,
        titleTr: joint.nameTr,
        subtitleLa: joint.nameLa,
        badgeLabel: 'Bağ',
        score,
      });
    }
  }

  for (const nerve of NERVES_DATA) {
    const score = computeMatchScore(
      normalizedQuery,
      expandedQueries,
      nerve.nameTr,
      nerve.nameLa,
      [...(nerve.aliases ?? []), nerve.spinalRoots],
    );
    if (score > 0) {
      results.push({
        key: `nerve:${nerve.id}`,
        kind: 'nerve',
        id: nerve.id,
        titleTr: nerve.nameTr,
        subtitleLa: `${nerve.nameLa} · ${nerve.spinalRoots}`,
        badgeLabel: 'Sinir',
        score,
      });
    }
  }

  for (const vessel of VESSELS_DATA) {
    const score = computeMatchScore(
      normalizedQuery,
      expandedQueries,
      vessel.nameTr,
      vessel.nameLa,
      [...(vessel.aliases ?? []), vessel.pulsePoint ?? ''],
    );
    if (score > 0) {
      results.push({
        key: `vessel:${vessel.id}`,
        kind: 'vessel',
        id: vessel.id,
        titleTr: vessel.nameTr,
        subtitleLa: vessel.nameLa,
        badgeLabel:
          vessel.category === 'heart'
            ? 'Kalp'
            : vessel.category === 'vein'
              ? 'Ven'
              : 'Arter',
        score,
      });
    }
  }

  // Temel FTR Palpasyon Noktaları (çift tarafta aynı ismi tekilleştirerek göster)
  const seenLandmarkNames = new Set<string>();
  for (const lm of landmarks) {
    if (!lm.isKeyPalpation) continue;
    const labelTr = lm.nameTr ?? lm.nameEn;
    const dedupKey = labelTr.toLowerCase();
    if (seenLandmarkNames.has(dedupKey)) continue;

    const score = computeMatchScore(
      normalizedQuery,
      expandedQueries,
      labelTr,
      lm.nameLa ?? lm.nameEn,
      [lm.nameEn, lm.clinicalNote ?? ''],
    );
    if (score > 0) {
      seenLandmarkNames.add(dedupKey);
      results.push({
        key: `landmark:${lm.id}`,
        kind: 'landmark',
        id: lm.id,
        titleTr: labelTr,
        subtitleLa: lm.nameLa ?? lm.nameEn,
        badgeLabel: 'Palpasyon',
        score: score - 2, // Aynı isimdeki kemik/bağ kartından hafifçe sonra gelsin
        landmark: lm,
      });
    }
  }

  results.sort((a, b) => b.score - a.score || a.titleTr.localeCompare(b.titleTr, 'tr-TR'));
  return results.slice(0, limit);
}
