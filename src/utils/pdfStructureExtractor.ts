import { BONES_DATA } from '../data/bones';
import { MUSCLES_DATA } from '../data/muscles';
import { JOINTS_DATA } from '../data/joints';
import { NERVES_DATA } from '../data/nerves';
import { VESSELS_DATA } from '../data/vessels';
import type { AnatomicalLandmark } from '../types/anatomy';
import { normalizeAnatomyText } from './answerMatcher';
import type { StudyEntitySystem } from './answerMatcher';

export interface ExtractedStudyItem {
  id: string;
  system: StudyEntitySystem | 'landmark';
  nameTr: string;
  nameLa: string;
  matchedTerm: string;
}

export interface PdfExtractionResult {
  items: ExtractedStudyItem[];
  rawTextLength: number;
  isScannedWarning: boolean;
  sourceType: 'pdf' | 'text';
}

const AMBIGUOUS_SHORT_TERMS = new Set([
  'el',
  'kol',
  'bas',
  'bel',
  'diz',
  'ayak',
  'sirt',
  'boyun',
  'kalp',
  'dis',
  'yuz',
  'kas',
  'bag',
  'sinir',
  'damar',
  'kemik',
  'yan',
  'ust',
  'alt',
  'on',
  'arka',
]);

interface SearchPattern {
  id: string;
  system: StudyEntitySystem | 'landmark';
  nameTr: string;
  nameLa: string;
  term: string;
  regex: RegExp;
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildPatternList(landmarks: AnatomicalLandmark[] = []): SearchPattern[] {
  const patterns: SearchPattern[] = [];

  const pushEntity = (
    system: StudyEntitySystem | 'landmark',
    id: string,
    nameTr: string,
    nameLa: string,
    rawTerms: string[],
  ) => {
    const seen = new Set<string>();
    for (const raw of rawTerms) {
      const norm = normalizeAnatomyText(raw);
      if (!norm || norm.length < 4) continue;
      if (AMBIGUOUS_SHORT_TERMS.has(norm)) continue;
      if (seen.has(norm)) continue;
      seen.add(norm);
      patterns.push({
        id,
        system,
        nameTr,
        nameLa,
        term: norm,
        regex: new RegExp(`(?:^|\\s)${escapeRegExp(norm)}(?:$|\\s)`),
      });
    }
  };

  for (const b of BONES_DATA) {
    pushEntity('bone', b.id, b.nameTr, b.nameLa, [b.nameTr, b.nameLa, ...(b.aliases ?? [])]);
  }
  for (const m of MUSCLES_DATA) {
    pushEntity('muscle', m.id, m.nameTr, m.nameLa, [m.nameTr, m.nameLa, ...(m.aliases ?? [])]);
  }
  for (const j of JOINTS_DATA) {
    pushEntity('joint', j.id, j.nameTr, j.nameLa, [j.nameTr, j.nameLa, ...(j.aliases ?? [])]);
  }
  for (const n of NERVES_DATA) {
    pushEntity('nerve', n.id, n.nameTr, n.nameLa, [n.nameTr, n.nameLa, ...(n.aliases ?? [])]);
  }
  for (const v of VESSELS_DATA) {
    pushEntity('vessel', v.id, v.nameTr, v.nameLa, [v.nameTr, v.nameLa, ...(v.aliases ?? [])]);
  }

  // Temel palpasyon noktaları
  const seenLm = new Set<string>();
  for (const lm of landmarks) {
    if (!lm.isKeyPalpation) continue;
    const labelTr = lm.nameTr ?? lm.nameEn;
    const key = labelTr.toLowerCase();
    if (seenLm.has(key)) continue;
    seenLm.add(key);
    pushEntity('landmark', lm.id, labelTr, lm.nameLa ?? lm.nameEn, [
      labelTr,
      lm.nameLa ?? '',
      lm.nameEn,
    ]);
  }

  // Çok kelimeli uzun terimler önce gelsin
  patterns.sort((a, b) => b.term.length - a.term.length);
  return patterns;
}

/**
 * Ham ders notu metninden anatomik yapıları yanlış-pozitif üretmeden çıkarır.
 */
export function extractStructuresFromText(
  rawText: string,
  landmarks: AnatomicalLandmark[] = [],
  sourceType: 'pdf' | 'text' = 'text',
): PdfExtractionResult {
  const trimmedLen = rawText.trim().length;
  const isScannedWarning = sourceType === 'pdf' && trimmedLen < 30;
  const haystack = ` ${normalizeAnatomyText(rawText)} `;

  const patterns = buildPatternList(landmarks);
  const foundMap = new Map<string, ExtractedStudyItem>();

  for (const p of patterns) {
    const mapKey = `${p.system}:${p.id}`;
    if (foundMap.has(mapKey)) continue;
    if (p.regex.test(haystack)) {
      foundMap.set(mapKey, {
        id: p.id,
        system: p.system,
        nameTr: p.nameTr,
        nameLa: p.nameLa,
        matchedTerm: p.term,
      });
    }
  }

  // Sistem bazında düzenli sırala
  const order: Record<string, number> = {
    bone: 1,
    muscle: 2,
    joint: 3,
    nerve: 4,
    vessel: 5,
    landmark: 6,
  };
  const items = Array.from(foundMap.values()).sort(
    (a, b) =>
      (order[a.system] ?? 9) - (order[b.system] ?? 9) ||
      a.nameTr.localeCompare(b.nameTr, 'tr-TR'),
  );

  return {
    items,
    rawTextLength: trimmedLen,
    isScannedWarning,
    sourceType,
  };
}

/**
 * Tarayıcı içi PDF metin çıkarıcı (`pdfjs-dist` YALNIZCA dinamik import ile lazy-load edilir!).
 * Harici CDN kullanmaz; yerel Vite worker URL'sini kullanır.
 */
export async function extractStructuresFromPdfFile(
  file: File,
  landmarks: AnatomicalLandmark[] = [],
): Promise<PdfExtractionResult> {
  if (file.name.toLowerCase().endsWith('.txt')) {
    const text = await file.text();
    return extractStructuresFromText(text, landmarks, 'text');
  }

  const pdfjs = await import('pdfjs-dist');
  pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    'pdfjs-dist/build/pdf.worker.min.mjs',
    import.meta.url,
  ).toString();

  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjs.getDocument({ data: arrayBuffer });
  const pdf = await loadingTask.promise;

  const pageTexts: string[] = [];
  const maxPages = Math.min(pdf.numPages, 60);
  for (let i = 1; i <= maxPages; i += 1) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const joined = content.items
      .map((item) => ('str' in item ? item.str : ''))
      .join(' ');
    pageTexts.push(joined);
  }

  return extractStructuresFromText(pageTexts.join('\n'), landmarks, 'pdf');
}
