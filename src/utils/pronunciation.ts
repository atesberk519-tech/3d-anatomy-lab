import { useEffect, useSyncExternalStore } from 'react';

export type PronunciationVoiceStrategy = 'it-IT' | 'tr-TR' | 'fallback';

export interface PronunciationState {
  isSpeaking: boolean;
  speakingText: string | null;
}

export interface PronunciationPlan {
  expandedLatin: string;
  spokenText: string;
  lang: string;
  rate: number;
  voice: SpeechSynthesisVoice | null;
  strategy: PronunciationVoiceStrategy;
}

const ABBREVIATION_RULES: Array<[RegExp, string]> = [
  // Çoğul ve daha uzun kısaltmalar tekillerden önce açılır
  [/(^|[\s,;/(\-])Mm\.(?=\s|$|[A-Za-zÀ-ÖØ-öø-ÿ])/gi, '$1Musculi '],
  [/(^|[\s,;/(\-])M\.(?=\s|$|[A-Za-zÀ-ÖØ-öø-ÿ])/gi, '$1Musculus '],
  [/(^|[\s,;/(\-])Nn\.(?=\s|$|[A-Za-zÀ-ÖØ-öø-ÿ])/gi, '$1Nervi '],
  [/(^|[\s,;/(\-])N\.(?=\s|$|[A-Za-zÀ-ÖØ-öø-ÿ])/gi, '$1Nervus '],
  [/(^|[\s,;/(\-])Ligg\.(?=\s|$|[A-Za-zÀ-ÖØ-öø-ÿ])/gi, '$1Ligamenta '],
  [/(^|[\s,;/(\-])Lig\.(?=\s|$|[A-Za-zÀ-ÖØ-öø-ÿ])/gi, '$1Ligamentum '],
  [/(^|[\s,;/(\-])Artt\.(?=\s|$|[A-Za-zÀ-ÖØ-öø-ÿ])/gi, '$1Articulationes '],
  [/(^|[\s,;/(\-])Art\.(?=\s|$|[A-Za-zÀ-ÖØ-öø-ÿ])/gi, '$1Articulatio '],
  [/(^|[\s,;/(\-])Procc\.(?=\s|$|[A-Za-zÀ-ÖØ-öø-ÿ])/gi, '$1Processus '],
  [/(^|[\s,;/(\-])Proc\.(?=\s|$|[A-Za-zÀ-ÖØ-öø-ÿ])/gi, '$1Processus '],
  [/(^|[\s,;/(\-])Rr\.(?=\s|$|[A-Za-zÀ-ÖØ-öø-ÿ])/gi, '$1Rami '],
  [/(^|[\s,;/(\-])R\.(?=\s|$|[A-Za-zÀ-ÖØ-öø-ÿ])/gi, '$1Ramus '],
  [/(^|[\s,;/(\-])Aa\.(?=\s|$|[A-Za-zÀ-ÖØ-öø-ÿ])/gi, '$1Arteriae '],
  [/(^|[\s,;/(\-])A\.(?=\s|$|[A-Za-zÀ-ÖØ-öø-ÿ])/gi, '$1Arteria '],
  [/(^|[\s,;/(\-])Vv\.(?=\s|$|[A-Za-zÀ-ÖØ-öø-ÿ])/gi, '$1Venae '],
  [/(^|[\s,;/(\-])V\.(?=\s|$|[A-Za-zÀ-ÖØ-öø-ÿ])/gi, '$1Vena '],
  [/(^|[\s,;/(\-])Tub\.(?=\s|$|[A-Za-zÀ-ÖØ-öø-ÿ])/gi, '$1Tuberculum '],
  [/(^|[\s,;/(\-])For\.(?=\s|$|[A-Za-zÀ-ÖØ-öø-ÿ])/gi, '$1Foramen '],
];

/**
 * Standart anatomik kısaltmaları tam Latince hallerine açar,
 * parantez içi açıklamaları, teknik `.l`/`.r` son eklerini ve kök/etiket eklerini temizler.
 */
export function expandAnatomicalAbbreviations(rawText: string): string {
  if (!rawText) return '';

  // Kök seviyesi veya alt başlık ayırıcısından (·) sonrasını at
  let text = rawText.split('·')[0] ?? rawText;

  // Parantez içindeki Türkçe/İngilizce ek açıklamaları kaldır (örn. (SIAS), (CN XI), (Louis Açısı))
  text = text.replace(/\([^)]*\)/g, ' ');

  // Teknik mesh son eklerini temizle (.l, .r, .ol, .or, .el, .er)
  text = text.replace(/(?:\.(?:ol|or|el|er|l|r))(?=\s|$|[,;/])/gi, '');

  // Anatomik kısaltmaları aç
  for (const [pattern, replacement] of ABBREVIATION_RULES) {
    text = text.replace(pattern, replacement);
  }

  // Eğik çizgi ayırıcılarını konuşma duraklamasına çevir
  text = text.replace(/\s*\/\s*/g, ', ');

  // Boşlukları ve sarkan noktalama işaretlerini temizle
  text = text
    .replace(/\s+,/g, ',')
    .replace(/\s+/g, ' ')
    .replace(/^[\s,;:\-–—]+|[\s,;:\-–—]+$/g, '')
    .trim();

  return text;
}

/**
 * İtalyanca ses bulunmadığında `tr-TR` ses motorunun akademik tıbbi Latinceyi
 * Türkiye FTR/tıp eğitimindeki okunuşa yakın seslendirmesi için hafif fonetik normalizasyon.
 */
export function normalizeLatinForTurkishTTS(expandedLatin: string): string {
  if (!expandedLatin) return '';

  return expandedLatin
    .toLowerCase()
    .replace(/tia/g, 'sya')
    .replace(/tio/g, 'syo')
    .replace(/ph/g, 'f')
    .replace(/th/g, 't')
    .replace(/ch/g, 'k')
    .replace(/qu/g, 'ku')
    .replace(/ae/g, 'e')
    .replace(/oe/g, 'e')
    .replace(/x/g, 'ks')
    .replace(/w/g, 'v')
    .replace(/cc(?=[ei])/g, 'ks')
    .replace(/c(?=[ei])/g, 's')
    .replace(/c/g, 'k');
}

export function isPronunciationSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.speechSynthesis !== 'undefined' &&
    typeof window.SpeechSynthesisUtterance !== 'undefined'
  );
}

let cachedVoices: SpeechSynthesisVoice[] = [];
let voicesListenerAttached = false;
let activeSessionId = 0;
let fallbackTimerId: number | null = null;

let currentState: PronunciationState = {
  isSpeaking: false,
  speakingText: null,
};

const listeners = new Set<() => void>();

function emitState(next: PronunciationState): void {
  if (
    currentState.isSpeaking === next.isSpeaking &&
    currentState.speakingText === next.speakingText
  ) {
    return;
  }
  currentState = next;
  listeners.forEach((listener) => listener());
}

function clearFallbackTimer(): void {
  if (fallbackTimerId !== null && typeof window !== 'undefined') {
    window.clearTimeout(fallbackTimerId);
    fallbackTimerId = null;
  }
}

function refreshVoices(): SpeechSynthesisVoice[] {
  if (!isPronunciationSupported()) return [];
  try {
    const list = window.speechSynthesis.getVoices();
    if (Array.isArray(list) && list.length > 0) {
      cachedVoices = list;
    }
  } catch {
    // Bazı gömülü WebView ortamlarında getVoices hata fırlatabilir
  }
  return cachedVoices;
}

export function ensureVoicesLoaded(): void {
  if (!isPronunciationSupported()) return;
  refreshVoices();
  if (voicesListenerAttached) return;
  voicesListenerAttached = true;

  const synth = window.speechSynthesis;
  const handleVoicesChanged = () => {
    refreshVoices();
  };

  if (typeof synth.addEventListener === 'function') {
    synth.addEventListener('voiceschanged', handleVoicesChanged);
  } else if ('onvoiceschanged' in synth) {
    synth.onvoiceschanged = handleVoicesChanged;
  }
}

function pickPreferredVoice(
  voices: SpeechSynthesisVoice[],
  langPrefix: string,
  exactLang: string,
): SpeechSynthesisVoice | null {
  const matches = voices.filter((v) =>
    (v.lang || '').toLowerCase().replace('_', '-').startsWith(langPrefix),
  );
  if (matches.length === 0) return null;

  const exact = matches.filter(
    (v) => (v.lang || '').toLowerCase().replace('_', '-') === exactLang,
  );
  const pool = exact.length > 0 ? exact : matches;

  // Yerel (localService) sesleri çevrimdışı hız ve kararlılık için öne al
  const local = pool.find((v) => v.localService);
  return local ?? pool[0] ?? null;
}

/**
 * Mevcut ses listesine göre en uygun tıbbi Latince seslendirme planını oluşturur.
 * Öncelik sırası: 1) it-IT (0.86x) -> 2) tr-TR + fonetik normalizasyon (0.88x) -> 3) de-DE / es-ES / sistem varsayılanı.
 */
export function buildPronunciationPlan(
  rawText: string,
  voicesInput?: SpeechSynthesisVoice[],
): PronunciationPlan | null {
  const expandedLatin = expandAnatomicalAbbreviations(rawText);
  if (!expandedLatin) return null;

  const voices = voicesInput ?? refreshVoices();

  const italianVoice = pickPreferredVoice(voices, 'it', 'it-it');
  if (italianVoice) {
    return {
      expandedLatin,
      spokenText: expandedLatin,
      lang: italianVoice.lang || 'it-IT',
      rate: 0.86,
      voice: italianVoice,
      strategy: 'it-IT',
    };
  }

  const turkishVoice = pickPreferredVoice(voices, 'tr', 'tr-tr');
  if (turkishVoice) {
    return {
      expandedLatin,
      spokenText: normalizeLatinForTurkishTTS(expandedLatin),
      lang: turkishVoice.lang || 'tr-TR',
      rate: 0.88,
      voice: turkishVoice,
      strategy: 'tr-TR',
    };
  }

  const germanOrSpanish =
    pickPreferredVoice(voices, 'de', 'de-de') ??
    pickPreferredVoice(voices, 'es', 'es-es');

  if (germanOrSpanish) {
    return {
      expandedLatin,
      spokenText: expandedLatin,
      lang: germanOrSpanish.lang,
      rate: 0.88,
      voice: germanOrSpanish,
      strategy: 'fallback',
    };
  }

  // Ses listesi henüz boşsa (ör. asenkron yükleniyorsa) it-IT dil etiketiyle sistem motoruna bırak
  return {
    expandedLatin,
    spokenText: expandedLatin,
    lang: 'it-IT',
    rate: 0.86,
    voice: null,
    strategy: voices.length === 0 ? 'it-IT' : 'fallback',
  };
}

export function stopPronunciation(): void {
  activeSessionId += 1;
  clearFallbackTimer();
  if (isPronunciationSupported()) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Sessizce geç
    }
  }
  emitState({ isSpeaking: false, speakingText: null });
}

/**
 * Kullanıcı tıklaması (onClick) içinde senkron olarak çağrılmalıdır (iOS Safari uyumu).
 * Aynı terim zaten okunuyorsa durdurur; farklı bir terime tıklandıysa eskisini kesip yenisini başlatır.
 */
export function speakPronunciation(rawText: string): boolean {
  if (!isPronunciationSupported()) return false;

  const plan = buildPronunciationPlan(rawText);
  if (!plan) return false;

  // Aynı terime tekrar tıklandıysa durdur
  if (
    currentState.isSpeaking &&
    currentState.speakingText === plan.expandedLatin
  ) {
    stopPronunciation();
    return false;
  }

  const synth = window.speechSynthesis;
  const sessionId = ++activeSessionId;
  clearFallbackTimer();

  try {
    synth.cancel();
    if (synth.paused) {
      synth.resume();
    }
  } catch {
    // Sessizce devam et
  }

  const utterance = new window.SpeechSynthesisUtterance(plan.spokenText);
  utterance.lang = plan.lang;
  utterance.rate = plan.rate;
  utterance.pitch = 1;
  if (plan.voice) {
    utterance.voice = plan.voice;
  }

  utterance.onstart = () => {
    if (sessionId !== activeSessionId) return;
    emitState({ isSpeaking: true, speakingText: plan.expandedLatin });
  };

  utterance.onend = () => {
    if (sessionId !== activeSessionId) return;
    clearFallbackTimer();
    emitState({ isSpeaking: false, speakingText: null });
  };

  utterance.onerror = () => {
    if (sessionId !== activeSessionId) return;
    clearFallbackTimer();
    emitState({ isSpeaking: false, speakingText: null });
  };

  // Bazı tarayıcılarda onstart hemen tetiklenmeyebilir; UI geri bildirimi anında aktifleşsin
  emitState({ isSpeaking: true, speakingText: plan.expandedLatin });

  // Bazı Android/Chrome sürümlerinde onend tetiklenmeme riskine karşı güvenli zaman aşımı
  const fallbackMs = Math.min(
    15000,
    Math.max(4500, plan.spokenText.length * 145 + 2500),
  );
  fallbackTimerId = window.setTimeout(() => {
    if (sessionId !== activeSessionId) return;
    emitState({ isSpeaking: false, speakingText: null });
  }, fallbackMs);

  try {
    synth.speak(utterance);
    return true;
  } catch {
    clearFallbackTimer();
    emitState({ isSpeaking: false, speakingText: null });
    return false;
  }
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): PronunciationState {
  return currentState;
}

const SERVER_SNAPSHOT: PronunciationState = {
  isSpeaking: false,
  speakingText: null,
};

function getServerSnapshot(): PronunciationState {
  return SERVER_SNAPSHOT;
}

export function usePronunciation() {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const supported = isPronunciationSupported();

  useEffect(() => {
    if (supported) {
      ensureVoicesLoaded();
    }
  }, [supported]);

  const isSpeakingText = (rawText: string | null | undefined): boolean => {
    if (!state.isSpeaking || !rawText) return false;
    const expanded = expandAnatomicalAbbreviations(rawText);
    return Boolean(expanded) && state.speakingText === expanded;
  };

  return {
    isSupported: supported,
    isSpeaking: state.isSpeaking,
    speakingText: state.speakingText,
    speak: speakPronunciation,
    stop: stopPronunciation,
    isSpeakingText,
  };
}
