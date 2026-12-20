import { useEffect, useSyncExternalStore } from 'react';
import { stopPronunciation } from './pronunciation';

export interface TurkishSpeechState {
  isSpeaking: boolean;
}

const listeners = new Set<() => void>();
let state: TurkishSpeechState = { isSpeaking: false };
let activeSessionId = 0;
let queue: string[] = [];
let cachedTurkishVoice: SpeechSynthesisVoice | null = null;
let voiceListenerAttached = false;

function emit(next: TurkishSpeechState): void {
  if (state.isSpeaking === next.isSpeaking) return;
  state = next;
  listeners.forEach((l) => l());
}

export function isTurkishSpeechSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.speechSynthesis !== 'undefined' &&
    typeof window.SpeechSynthesisUtterance !== 'undefined'
  );
}

function pickBestTurkishVoice(): SpeechSynthesisVoice | null {
  if (!isTurkishSpeechSupported()) return null;
  try {
    const voices = window.speechSynthesis.getVoices();
    const trVoices = voices.filter((v) =>
      (v.lang || '').toLowerCase().replace('_', '-').startsWith('tr'),
    );
    if (trVoices.length === 0) return null;
    // Yerel veya doğal isimli tr-TR seslerini öne al
    const natural = trVoices.find((v) =>
      /natural|google|yelda|emel|tolga|online/i.test(v.name || ''),
    );
    const exact = trVoices.find(
      (v) => (v.lang || '').toLowerCase().replace('_', '-') === 'tr-tr',
    );
    return natural ?? exact ?? trVoices[0] ?? null;
  } catch {
    return null;
  }
}

function ensureVoiceLoaded(): void {
  if (!isTurkishSpeechSupported()) return;
  cachedTurkishVoice = pickBestTurkishVoice();
  if (voiceListenerAttached) return;
  voiceListenerAttached = true;

  const synth = window.speechSynthesis;
  const onChange = () => {
    cachedTurkishVoice = pickBestTurkishVoice();
  };
  if (typeof synth.addEventListener === 'function') {
    synth.addEventListener('voiceschanged', onChange);
  }
}

/**
 * Uzun Türkçe metni tarayıcıda kesilmemesi için cümle sınırlarından böler.
 */
export function splitTurkishSentences(text: string): string[] {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];
  const raw = cleaned.match(/[^.!?]+[.!?]*/g) ?? [cleaned];
  return raw.map((s) => s.trim()).filter((s) => s.length > 0);
}

export function stopTurkishSpeech(): void {
  activeSessionId += 1;
  queue = [];
  if (isTurkishSpeechSupported()) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Sessizce geç
    }
  }
  emit({ isSpeaking: false });
}

function speakNextChunk(sessionId: number): void {
  if (sessionId !== activeSessionId || !isTurkishSpeechSupported()) return;
  const chunk = queue.shift();
  if (!chunk) {
    emit({ isSpeaking: false });
    return;
  }

  const utterance = new window.SpeechSynthesisUtterance(chunk);
  utterance.lang = cachedTurkishVoice?.lang || 'tr-TR';
  utterance.rate = 1.03;
  utterance.pitch = 1.0;
  if (cachedTurkishVoice) {
    utterance.voice = cachedTurkishVoice;
  }

  utterance.onend = () => {
    if (sessionId !== activeSessionId) return;
    speakNextChunk(sessionId);
  };

  utterance.onerror = () => {
    if (sessionId !== activeSessionId) return;
    queue = [];
    emit({ isSpeaking: false });
  };

  try {
    window.speechSynthesis.speak(utterance);
  } catch {
    queue = [];
    emit({ isSpeaking: false });
  }
}

/**
 * Mevcut Latince telaffuzu temiz biçimde kesip Türkçe metni cümle cümle okur.
 */
export function speakTurkishText(rawText: string): boolean {
  if (!isTurkishSpeechSupported()) return false;
  const sentences = splitTurkishSentences(rawText);
  if (sentences.length === 0) return false;

  // Latince telaffuz aktifse onu da temiz durdur
  stopPronunciation();
  ensureVoiceLoaded();

  const sessionId = ++activeSessionId;
  queue = sentences;

  try {
    window.speechSynthesis.cancel();
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
    }
  } catch {
    // Sessizce devam et
  }

  emit({ isSpeaking: true });
  speakNextChunk(sessionId);
  return true;
}

function subscribe(l: () => void): () => void {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

const SERVER_SNAP: TurkishSpeechState = { isSpeaking: false };

export function useTurkishSpeech() {
  const snap = useSyncExternalStore(
    subscribe,
    () => state,
    () => SERVER_SNAP,
  );
  const supported = isTurkishSpeechSupported();

  useEffect(() => {
    if (supported) ensureVoiceLoaded();
  }, [supported]);

  return {
    isSupported: supported,
    isSpeaking: snap.isSpeaking,
    speak: speakTurkishText,
    stop: stopTurkishSpeech,
  };
}
