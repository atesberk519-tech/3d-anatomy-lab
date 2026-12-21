import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  Loader2,
  MessageSquare,
  Mic,
  Minus,
  Radio,
  RefreshCw,
  Send,
  Sparkles,
  Square,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import { useViewerStore } from '../store/useViewerStore';
import { useAITeacherStore } from '../store/useAITeacherStore';
import { getCurrentViewerAIContext } from '../utils/aiContextBuilder';
import { useTurkishSpeech } from '../utils/turkishSpeech';
import { useOralExam } from '../hooks/useOralExam';

async function streamTeacherRequest(
  payload: Record<string, unknown>,
  signal: AbortSignal,
  onChunk: (chunk: string) => void,
): Promise<{ fullText: string; error?: string; code?: string }> {
  const res = await fetch('/api/ai-teacher', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    signal,
  });

  if (!res.ok) {
    const errJson = (await res.json().catch(() => ({}))) as {
      error?: string;
      code?: string;
    };
    return {
      fullText: '',
      error: errJson.error || `AI servisi hatası (HTTP ${res.status}).`,
      code: errJson.code || 'UPSTREAM_ERROR',
    };
  }

  if (!res.body) {
    return {
      fullText: '',
      error: 'AI servisinden boş yanıt akışı alındı.',
      code: 'UPSTREAM_ERROR',
    };
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let fullText = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() ?? '';

    for (const line of lines) {
      if (!line.startsWith('data:')) continue;
      const jsonStr = line.slice(5).trim();
      if (!jsonStr) continue;
      try {
        const parsed = JSON.parse(jsonStr) as {
          text?: string;
          done?: boolean;
        };
        if (parsed.text) {
          fullText += parsed.text;
          onChunk(parsed.text);
        }
      } catch {
        // Yarım satırları atla
      }
    }
  }

  return { fullText: fullText.trim() };
}

export function AITeacherBar() {
  // Seçim / bölge değişikliklerini dinlemek için viewer store abonelikleri
  const selectedSystem = useViewerStore((s) => s.selectedSystem);
  const selectedBoneId = useViewerStore((s) => s.selectedBoneId);
  const selectedMuscleId = useViewerStore((s) => s.selectedMuscleId);
  const selectedJointId = useViewerStore((s) => s.selectedJointId);
  const selectedNerveId = useViewerStore((s) => s.selectedNerveId);
  const selectedSide = useViewerStore((s) => s.selectedSide);
  const activeRegionFocus = useViewerStore((s) => s.activeRegionFocus);
  const activeClinicalMode = useViewerStore((s) => s.activeClinicalMode);
  const selectUniversalEntity = useViewerStore((s) => s.selectUniversalEntity);

  const isCollapsed = useAITeacherStore((s) => s.isCollapsed);
  const liveFollow = useAITeacherStore((s) => s.liveFollow);
  const autoSpeak = useAITeacherStore((s) => s.autoSpeak);
  const text = useAITeacherStore((s) => s.text);
  const isStreaming = useAITeacherStore((s) => s.isStreaming);
  const error = useAITeacherStore((s) => s.error);
  const lastContextKey = useAITeacherStore((s) => s.lastContextKey);

  const setCollapsed = useAITeacherStore((s) => s.setCollapsed);
  const toggleLiveFollow = useAITeacherStore((s) => s.toggleLiveFollow);
  const toggleAutoSpeak = useAITeacherStore((s) => s.toggleAutoSpeak);
  const setTeacherText = useAITeacherStore((s) => s.setTeacherText);
  const appendTeacherText = useAITeacherStore((s) => s.appendTeacherText);
  const setStreaming = useAITeacherStore((s) => s.setStreaming);
  const setError = useAITeacherStore((s) => s.setError);
  const saveToCache = useAITeacherStore((s) => s.saveToCache);
  const getFromCache = useAITeacherStore((s) => s.getFromCache);

  const speech = useTurkishSpeech();
  const {
    oralExam,
    startOralExam,
    revealCurrentQuestion,
    nextOralQuestion,
    finishOralExam,
  } = useOralExam();

  const [askOpen, setAskOpen] = useState(false);
  const [questionInput, setQuestionInput] = useState('');
  const abortRef = useRef<AbortController | null>(null);
  const debounceRef = useRef<number | null>(null);

  const activeContext = useMemo(
    () => getCurrentViewerAIContext(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      selectedSystem,
      selectedBoneId,
      selectedMuscleId,
      selectedJointId,
      selectedNerveId,
      selectedSide,
      activeRegionFocus,
      activeClinicalMode,
    ],
  );

  const cancelOngoingRequest = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    if (debounceRef.current !== null) {
      window.clearTimeout(debounceRef.current);
      debounceRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      cancelOngoingRequest();
      speech.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const runExplain = useCallback(
    async (forceRefresh = false) => {
      const ctx = getCurrentViewerAIContext();
      if (!ctx) return;

      cancelOngoingRequest();
      speech.stop();

      if (!forceRefresh) {
        const cached = getFromCache(ctx.contextKey);
        if (cached) {
          setTeacherText(cached, ctx.contextKey);
          setStreaming(false);
          if (useAITeacherStore.getState().autoSpeak) {
            speech.speak(cached);
          }
          return;
        }
      }

      const controller = new AbortController();
      abortRef.current = controller;
      setTeacherText('', ctx.contextKey);
      setStreaming(true);

      try {
        const result = await streamTeacherRequest(
          {
            mode: 'explain',
            targetData: ctx.targetData,
            regionLabel: ctx.regionLabel,
          },
          controller.signal,
          (chunk) => appendTeacherText(chunk),
        );

        if (controller.signal.aborted) return;

        if (result.error) {
          setError(result.error, result.code ?? null);
          return;
        }

        setStreaming(false);
        if (result.fullText) {
          saveToCache(ctx.contextKey, result.fullText);
          if (useAITeacherStore.getState().autoSpeak) {
            speech.speak(result.fullText);
          }
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setError(
          'AI servisine bağlanılamadı. Lütfen tekrar deneyin.',
          'UPSTREAM_ERROR',
        );
      } finally {
        if (abortRef.current === controller) {
          abortRef.current = null;
        }
      }
    },
    [
      appendTeacherText,
      cancelOngoingRequest,
      getFromCache,
      saveToCache,
      setError,
      setStreaming,
      setTeacherText,
      speech,
    ],
  );

  // Canlı Takip açıkken yeni yapı seçilince 800ms debounce ile otomatik anlat
  useEffect(() => {
    if (!liveFollow || oralExam.active || !activeContext) return;
    if (activeContext.contextKey === lastContextKey && text) return;

    if (debounceRef.current !== null) {
      window.clearTimeout(debounceRef.current);
    }
    debounceRef.current = window.setTimeout(() => {
      void runExplain(false);
    }, 800);

    return () => {
      if (debounceRef.current !== null) {
        window.clearTimeout(debounceRef.current);
        debounceRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [liveFollow, activeContext?.contextKey, oralExam.active]);

  const handleAskSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const q = questionInput.trim();
    if (!q || !activeContext) return;

    cancelOngoingRequest();
    speech.stop();

    const controller = new AbortController();
    abortRef.current = controller;
    setTeacherText('', activeContext.contextKey);
    setStreaming(true);

    try {
      const result = await streamTeacherRequest(
        {
          mode: 'ask',
          targetData: activeContext.targetData,
          regionLabel: activeContext.regionLabel,
          question: q,
        },
        controller.signal,
        (chunk) => appendTeacherText(chunk),
      );
      if (controller.signal.aborted) return;
      if (result.error) {
        setError(result.error, result.code ?? null);
        return;
      }
      setStreaming(false);
      setQuestionInput('');
      if (result.fullText && useAITeacherStore.getState().autoSpeak) {
        speech.speak(result.fullText);
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      setError('Soru yanıtlanırken bağlantı hatası oluştu.', 'UPSTREAM_ERROR');
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
    }
  };

  // Başlangıç boş genel görünümde ekranı kalabalıklaştırma
  const shouldShow =
    Boolean(activeContext) || oralExam.active || Boolean(text) || Boolean(error);
  if (!shouldShow) return null;

  // Daraltılmış küçük hap butonu
  if (isCollapsed && !oralExam.active) {
    return (
      <div className="pointer-events-auto flex justify-end self-end">
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          className="inline-flex h-8 items-center gap-1.5 rounded-full border border-indigo-400/45 bg-slate-950/88 px-3 text-[11px] font-semibold text-indigo-100 shadow-xl backdrop-blur-md transition-colors hover:bg-indigo-950/80"
        >
          <Sparkles className="h-3.5 w-3.5 text-indigo-300" />
          <span>AI Hoca</span>
        </button>
      </div>
    );
  }

  // ---- A) 3D TIKLAMALI SÖZLÜ YOKLAMA MODU ----
  if (oralExam.active) {
    const qTotal = oralExam.questions.length;
    const isLast = oralExam.currentIndex >= qTotal - 1;
    const activeSpeechText = oralExam.feedbackText || oralExam.promptText;

    return (
      <div
        role="region"
        aria-label="AI Öğretmen 3D sözlü yoklama"
        className="pointer-events-auto w-full max-w-2xl rounded-2xl border border-indigo-400/45 bg-slate-950/92 px-3 py-2.5 text-slate-100 shadow-2xl backdrop-blur-xl sm:px-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-lg bg-indigo-500/25 px-2 py-0.5 text-[11px] font-semibold text-indigo-100">
              <Mic className="h-3 w-3 text-indigo-300" />
              <span>
                Sözlü {Math.min(oralExam.currentIndex + 1, qTotal)}/{qTotal}
              </span>
            </span>
            <span className="text-[11px] font-medium text-emerald-300">
              Skor: {oralExam.score}/{qTotal}
            </span>
            {oralExam.status === 'waiting_click' && (
              <span className="rounded-lg border border-white/10 bg-slate-900 px-2 py-0.5 text-[10.5px] text-amber-200">
                Deneme: {oralExam.attemptsLeft}/{oralExam.maxAttempts}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1">
            {speech.isSupported && activeSpeechText && (
              <button
                type="button"
                onClick={() =>
                  speech.isSpeaking
                    ? speech.stop()
                    : speech.speak(activeSpeechText)
                }
                aria-label={speech.isSpeaking ? 'Okumayı durdur' : 'Sesli oku'}
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-slate-900 text-sky-300 hover:bg-slate-800"
              >
                {speech.isSpeaking ? (
                  <Square className="h-3 w-3 fill-current" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5" />
                )}
              </button>
            )}

            <button
              type="button"
              onClick={finishOralExam}
              className="inline-flex h-7 items-center gap-1 rounded-lg border border-white/10 bg-slate-900 px-2 text-[11px] font-medium text-slate-300 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
              <span>Bitir</span>
            </button>
          </div>
        </div>

        {oralExam.status === 'summary' ? (
          <div className="mt-2.5 space-y-2.5">
            <div className="flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs">
              <span className="font-semibold text-emerald-100">
                Sözlü Yoklama Tamamlandı
              </span>
              <span className="font-mono text-sm font-bold text-emerald-300">
                {oralExam.score}/{qTotal} Doğru
              </span>
            </div>

            {oralExam.missedItems.length > 0 && (
              <div className="space-y-1">
                <p className="text-[11px] font-medium text-slate-400">
                  Tekrar edilecek yapılar:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {oralExam.missedItems.map((item) => (
                    <button
                      key={`${item.system}:${item.id}`}
                      type="button"
                      onClick={() => {
                        finishOralExam();
                        selectUniversalEntity({ kind: item.system, id: item.id });
                      }}
                      className="rounded-lg border border-rose-500/35 bg-rose-950/35 px-2.5 py-1 text-[11px] text-rose-100 hover:bg-rose-900/50"
                    >
                      {item.nameTr}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={startOralExam}
                className="inline-flex h-8 items-center gap-1 rounded-xl bg-indigo-600 px-3 text-xs font-semibold text-white hover:bg-indigo-500"
              >
                Yeni Yoklama
              </button>
              <button
                type="button"
                onClick={finishOralExam}
                className="inline-flex h-8 items-center gap-1 rounded-xl border border-white/12 bg-slate-900 px-3 text-xs font-medium text-slate-200 hover:bg-slate-800"
              >
                Bitir
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-2 space-y-2">
            {oralExam.status === 'loading_question' ? (
              <p className="inline-flex items-center gap-2 text-xs text-indigo-200">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>AI Hoca yeni sözlü sorusunu hazırlıyor…</span>
              </p>
            ) : (
              <p className="text-xs leading-relaxed text-slate-100 sm:text-[13px]">
                {oralExam.promptText}
              </p>
            )}

            {oralExam.status === 'loading_feedback' && (
              <p className="inline-flex items-center gap-2 text-xs text-amber-200">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Tıkladığın yapı değerlendiriliyor…</span>
              </p>
            )}

            {oralExam.feedbackText && (
              <div
                className={`flex items-start gap-2 rounded-xl border px-2.5 py-2 text-xs leading-snug ${
                  oralExam.status === 'answered_correct'
                    ? 'border-emerald-500/40 bg-emerald-500/12 text-emerald-100'
                    : oralExam.status === 'revealed'
                      ? 'border-sky-500/40 bg-sky-500/12 text-sky-100'
                      : 'border-rose-500/40 bg-rose-500/12 text-rose-100'
                }`}
              >
                {oralExam.status === 'answered_correct' ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                ) : (
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                )}
                <p className="min-w-0 flex-1">{oralExam.feedbackText}</p>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-1.5 pt-0.5">
              {oralExam.status === 'waiting_click' ? (
                <>
                  <span className="text-[11px] text-slate-400">
                    3D model üzerinde hedef yapıya tıkla
                  </span>
                  <button
                    type="button"
                    onClick={revealCurrentQuestion}
                    className="inline-flex h-8 items-center gap-1 rounded-xl border border-white/12 bg-slate-900 px-2.5 text-[11px] font-medium text-sky-300 hover:bg-slate-800"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Göster / Pas Geç</span>
                  </button>
                </>
              ) : oralExam.status === 'answered_correct' ||
                oralExam.status === 'revealed' ? (
                <div className="ml-auto flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={finishOralExam}
                    className="inline-flex h-8 items-center rounded-xl border border-white/12 bg-slate-900 px-2.5 text-[11px] font-medium text-slate-200 hover:bg-slate-800"
                  >
                    Kartı İncele
                  </button>
                  <button
                    type="button"
                    onClick={nextOralQuestion}
                    className="inline-flex h-8 items-center gap-1 rounded-xl bg-indigo-600 px-3 text-xs font-semibold text-white hover:bg-indigo-500"
                  >
                    <span>{isLast ? 'Sonuçlar' : 'Sonraki Soru'}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        )}
      </div>
    );
  }

  // ---- B) NORMAL AI ÖĞRETMEN ŞERİDİ ----
  const isCachedCurrent =
    Boolean(activeContext) && Boolean(getFromCache(activeContext!.contextKey));

  return (
    <div
      role="region"
      aria-label="AI Öğretmen üst şeridi"
      className="pointer-events-auto w-full max-w-2xl rounded-2xl border border-indigo-400/35 bg-slate-950/88 px-2.5 py-2 text-slate-100 shadow-2xl backdrop-blur-xl sm:px-3.5"
    >
      {/* Tek satırlı kompakt kontrol çubuğu (375px mobilde taşmadan sarar) */}
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <div className="flex min-w-0 items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5 shrink-0 text-indigo-300" />
          <span className="truncate text-[11.5px] font-semibold text-indigo-100">
            {activeContext ? activeContext.labelTr : 'AI Öğretmen'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            disabled={!activeContext || isStreaming}
            onClick={() => void runExplain(false)}
            className="inline-flex h-7 items-center gap-1 rounded-lg bg-indigo-600 px-2.5 text-[11px] font-semibold text-white transition-colors hover:bg-indigo-500 disabled:opacity-50"
          >
            {isStreaming ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <Sparkles className="h-3 w-3" />
            )}
            <span>Anlat</span>
          </button>

          {isCachedCurrent && !isStreaming && (
            <button
              type="button"
              onClick={() => void runExplain(true)}
              title="Yeniden anlat (önbelleği yenile)"
              aria-label="Yeniden anlat"
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white"
            >
              <RefreshCw className="h-3 w-3" />
            </button>
          )}

          <button
            type="button"
            onClick={toggleLiveFollow}
            aria-pressed={liveFollow}
            title="Canlı Takip: 3D'de yeni bir yapıya tıklayınca 800ms sonra otomatik anlatır"
            className={`inline-flex h-7 items-center gap-1 rounded-lg border px-2 text-[10.5px] font-medium transition-colors ${
              liveFollow
                ? 'border-emerald-400/55 bg-emerald-500/20 text-emerald-100'
                : 'border-white/10 bg-slate-900 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Radio className="h-3 w-3" />
            <span className="hidden sm:inline">Canlı Takip</span>
          </button>

          {speech.isSupported && (
            <>
              <button
                type="button"
                disabled={!text && !speech.isSpeaking}
                onClick={() =>
                  speech.isSpeaking ? speech.stop() : speech.speak(text)
                }
                aria-label={speech.isSpeaking ? 'Okumayı durdur' : 'Sesli oku'}
                title={speech.isSpeaking ? 'Durdur' : 'Sesli Oku'}
                className={`inline-flex h-7 items-center gap-1 rounded-lg border px-2 text-[10.5px] font-medium transition-colors disabled:opacity-45 ${
                  speech.isSpeaking
                    ? 'border-cyan-400/60 bg-cyan-500/20 text-cyan-100'
                    : 'border-white/10 bg-slate-900 text-slate-200 hover:bg-slate-800'
                }`}
              >
                {speech.isSpeaking ? (
                  <Square className="h-3 w-3 fill-current" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5 text-sky-300" />
                )}
                <span className="hidden md:inline">
                  {speech.isSpeaking ? 'Durdur' : 'Oku'}
                </span>
              </button>

              <button
                type="button"
                onClick={toggleAutoSpeak}
                aria-pressed={autoSpeak}
                title="Oto-Ses: Anlatım bitince otomatik sesli okur"
                className={`inline-flex h-7 items-center rounded-lg border px-1.5 text-[10px] font-medium transition-colors ${
                  autoSpeak
                    ? 'border-sky-400/55 bg-sky-500/20 text-sky-100'
                    : 'border-white/10 bg-slate-900 text-slate-400 hover:text-slate-200'
                }`}
              >
                Oto
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => setAskOpen((v) => !v)}
            aria-expanded={askOpen}
            title="Bu yapı hakkında hızlı soru sor"
            className={`inline-flex h-7 w-7 items-center justify-center rounded-lg border transition-colors ${
              askOpen
                ? 'border-indigo-400/55 bg-indigo-500/20 text-indigo-100'
                : 'border-white/10 bg-slate-900 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <MessageSquare className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={startOralExam}
            className="inline-flex h-7 items-center gap-1 rounded-lg border border-amber-400/45 bg-amber-500/15 px-2 text-[10.5px] font-semibold text-amber-100 transition-colors hover:bg-amber-500/25"
          >
            <Mic className="h-3 w-3 text-amber-300" />
            <span>Yokla</span>
          </button>

          <button
            type="button"
            onClick={() => setCollapsed(true)}
            aria-label="AI Öğretmen şeridini küçült"
            title="Küçült"
            className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Hata mesajı (uygulamayı çökertmez) */}
      {error && (
        <div className="mt-2 rounded-xl border border-amber-500/35 bg-amber-950/35 px-2.5 py-1.5 text-[11px] leading-snug text-amber-100">
          {error}
        </div>
      )}

      {/* Streaming anlatım metni */}
      {(text || isStreaming) && (
        <div className="mt-2 max-h-28 overflow-y-auto rounded-xl border border-white/8 bg-slate-900/75 px-3 py-2 text-xs leading-relaxed text-slate-100 sm:text-[12.5px]">
          {text || (
            <span className="inline-flex items-center gap-1.5 text-indigo-200">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              <span>Anlatım hazırlanıyor…</span>
            </span>
          )}
          {isStreaming && text && (
            <span className="ml-0.5 inline-block h-3 w-1.5 animate-pulse bg-indigo-300 align-middle" />
          )}
        </div>
      )}

      {/* Katlanabilir hızlı soru satırı */}
      {askOpen && (
        <form onSubmit={handleAskSubmit} className="mt-2 flex items-center gap-1.5">
          <input
            type="text"
            value={questionInput}
            onChange={(e) => setQuestionInput(e.target.value)}
            placeholder="Örn: Bunu ulnadan nasıl ayırırım? Hasarında ne olur?"
            className="h-8 min-w-0 flex-1 rounded-xl border border-white/12 bg-slate-900 px-2.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-indigo-400/60 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!questionInput.trim() || !activeContext || isStreaming}
            aria-label="Soruyu gönder"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white hover:bg-indigo-500 disabled:opacity-45"
          >
            <Send className="h-3.5 w-3.5" />
          </button>
        </form>
      )}
    </div>
  );
}
