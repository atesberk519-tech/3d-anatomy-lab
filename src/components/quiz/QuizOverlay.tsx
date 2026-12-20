import { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Crosshair,
  Eye,
  EyeOff,
  HelpCircle,
  Loader2,
  RotateCcw,
  X,
  XCircle,
} from 'lucide-react';
import {
  formatEntityLabel,
  getQuizSystemBadge,
  useQuizStore,
} from '../../store/useQuizStore';
import { useViewerStore } from '../../store/useViewerStore';
import { PronounceButton } from '../PronounceButton';
import { stopPronunciation } from '../../utils/pronunciation';

export function QuizOverlay() {
  const stage = useQuizStore((s) => s.stage);
  const config = useQuizStore((s) => s.config);
  const questions = useQuizStore((s) => s.questions);
  const currentIndex = useQuizStore((s) => s.currentIndex);
  const currentAnswer = useQuizStore((s) => s.currentAnswer);
  const quizHideMode = useQuizStore((s) => s.quizHideMode);

  const submitOptionAnswer = useQuizStore((s) => s.submitOptionAnswer);
  const revealAnswer = useQuizStore((s) => s.revealAnswer);
  const submitTimeout = useQuizStore((s) => s.submitTimeout);
  const nextQuestion = useQuizStore((s) => s.nextQuestion);
  const closeQuiz = useQuizStore((s) => s.closeQuiz);
  const toggleQuizHideMode = useQuizStore((s) => s.toggleQuizHideMode);

  const hiddenMeshNames = useViewerStore((s) => s.hiddenMeshNames);
  const showAllHidden = useViewerStore((s) => s.showAllHidden);
  const undoLastHide = useViewerStore((s) => s.undoLastHide);
  const setPreset = useViewerStore((s) => s.setPreset);
  const resetCamera = useViewerStore((s) => s.resetCamera);
  const requestQuizFocus = useViewerStore((s) => s.requestQuizFocus);
  const musclesStatus = useViewerStore((s) => s.musclesStatus);
  const jointsStatus = useViewerStore((s) => s.jointsStatus);
  const nervesStatus = useViewerStore((s) => s.nervesStatus);

  const [secondsLeft, setSecondsLeft] = useState<number>(config.timerSeconds);

  const question = questions[currentIndex];
  const isLastQuestion = currentIndex >= questions.length - 1;

  // Yeni soruya geçildiğinde veya sınavdan çıkıldığında devam eden telaffuzu durdur
  useEffect(() => {
    stopPronunciation();
  }, [stage, currentIndex]);

  useEffect(() => {
    return () => {
      stopPronunciation();
    };
  }, []);

  useEffect(() => {
    if (stage !== 'active' || config.timerSeconds <= 0) {
      setSecondsLeft(0);
      return;
    }

    setSecondsLeft(config.timerSeconds);
    if (currentAnswer !== null) return;

    const timerId = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timerId);
          useQuizStore.getState().submitTimeout();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timerId);
  }, [stage, currentIndex, config.timerSeconds, currentAnswer, submitTimeout]);

  if (stage !== 'active' || !question) return null;

  const isLayerLoading =
    (question.system === 'muscle' &&
      (musclesStatus === 'checking' || musclesStatus === 'loading')) ||
    (question.system === 'joint' &&
      (jointsStatus === 'checking' || jointsStatus === 'loading')) ||
    (question.system === 'nerve' &&
      (nervesStatus === 'checking' || nervesStatus === 'loading'));

  const isMultipleChoice = config.mode !== 'find_on_3d';
  const systemBadge = getQuizSystemBadge(question.system);
  const targetLatinName = formatEntityLabel(
    question.system,
    question.targetId,
    'latin',
  );
  const showPromptPronounce =
    config.mode === 'find_on_3d' &&
    (config.nameFormat === 'both' || config.nameFormat === 'latin');

  return (
    <>
      {/* ÜST KOMPAKT SORU VE GERİ BİLDİRİM KARTI */}
      <div className="pointer-events-none absolute top-2 right-2 left-2 z-20 flex justify-center sm:top-3 sm:right-4 sm:left-4">
        <div className="pointer-events-auto w-full max-w-xl rounded-2xl border border-white/12 bg-slate-950/90 px-3 py-2 text-slate-100 shadow-2xl backdrop-blur-md sm:px-4 sm:py-2.5">
          <div className="flex items-center justify-between gap-1.5">
            <div className="flex items-center gap-1.5">
              <span className="rounded-lg bg-sky-500/20 px-2 py-0.5 text-[11px] font-semibold text-sky-200">
                {currentIndex + 1} / {questions.length}
              </span>
              <span className="rounded-lg border border-white/10 bg-slate-900 px-2 py-0.5 text-[10.5px] font-medium text-slate-300">
                {systemBadge}
              </span>

              {config.timerSeconds > 0 && (
                <span
                  className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 font-mono text-[11px] font-semibold ${
                    secondsLeft <= 5
                      ? 'bg-rose-500/20 text-rose-300'
                      : secondsLeft <= 10
                        ? 'bg-amber-500/20 text-amber-300'
                        : 'bg-slate-800 text-slate-200'
                  }`}
                >
                  <Clock className="h-3 w-3" />
                  <span>{secondsLeft}s</span>
                </span>
              )}
            </div>

            <div className="flex items-center gap-1">
              {currentAnswer === null && config.mode === 'find_on_3d' && (
                <>
                  <button
                    type="button"
                    onClick={toggleQuizHideMode}
                    aria-pressed={quizHideMode}
                    title="Üstteki katmanı geçici gizleyip derin yapıya ulaşmak için soyma modu"
                    className={`inline-flex h-8 items-center gap-1 rounded-lg border px-2 text-[11px] font-medium transition-colors ${
                      quizHideMode
                        ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                        : 'border-white/10 bg-slate-900 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <EyeOff className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">
                      {quizHideMode ? 'Soyma Açık' : 'Katman Soy'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={revealAnswer}
                    title="Doğru yapıyı 3D'de göster"
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/10 bg-slate-900 px-2 text-[11px] font-medium text-sky-300 hover:bg-slate-800"
                  >
                    <HelpCircle className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Göster</span>
                  </button>
                </>
              )}

              {hiddenMeshNames.length > 0 && (
                <button
                  type="button"
                  onClick={hiddenMeshNames.length === 1 ? undoLastHide : showAllHidden}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/15 px-2 text-[11px] font-medium text-amber-200 hover:bg-amber-500/25"
                  title="Gizlenen parçaları geri al"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>Geri Al ({hiddenMeshNames.length})</span>
                </button>
              )}

              <button
                type="button"
                onClick={closeQuiz}
                aria-label="Sınavdan çık"
                title="Sınavdan Çık"
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/10 bg-slate-900 px-2 text-[11px] font-medium text-slate-300 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Çık</span>
              </button>
            </div>
          </div>

          <div className="mt-1.5">
            {isLayerLoading ? (
              <p className="inline-flex items-center gap-2 text-xs text-sky-300">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>{systemBadge} 3D katmanı hazırlanıyor…</span>
              </p>
            ) : config.mode === 'find_on_3d' ? (
              <div className="flex items-center gap-1.5">
                <p className="min-w-0 flex-1 text-xs leading-snug text-slate-300 sm:text-sm">
                  <span className="text-slate-400">3D modelde bulun: </span>
                  <strong className="font-semibold text-white">
                    {question.promptText}
                  </strong>
                </p>
                {showPromptPronounce && (
                  <PronounceButton text={targetLatinName} size="xs" tone="sky" />
                )}
              </div>
            ) : (
              <p className="text-xs leading-snug text-slate-100 sm:text-sm">
                {question.promptText}
              </p>
            )}

            {quizHideMode && currentAnswer === null && (
              <p className="mt-1 text-[11px] text-amber-300">
                Katman soyma aktif: Dokunduğunuz yüzeyel yapı geçici gizlenir (cevap
                hakkı harcanmaz).
              </p>
            )}
          </div>

          {currentAnswer && (
            <div
              className={`mt-2 flex flex-col gap-2 rounded-xl border p-2.5 sm:flex-row sm:items-center sm:justify-between ${
                currentAnswer.status === 'correct'
                  ? 'border-emerald-500/40 bg-emerald-500/12 text-emerald-100'
                  : 'border-rose-500/40 bg-rose-500/12 text-rose-100'
              }`}
            >
              <div className="flex min-w-0 items-start gap-2">
                {currentAnswer.status === 'correct' ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                ) : (
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                )}
                <div className="min-w-0 text-xs leading-snug">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <p className="font-semibold">{currentAnswer.feedbackTitle}</p>
                    <span className="text-[11px] italic opacity-85">
                      · {targetLatinName}
                    </span>
                    <PronounceButton
                      text={targetLatinName}
                      size="xs"
                      tone={currentAnswer.status === 'correct' ? 'teal' : 'amber'}
                    />
                  </div>
                  <p className="mt-0.5 line-clamp-2 opacity-90">
                    {currentAnswer.feedbackDetail}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={nextQuestion}
                className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-sky-600 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-sky-500"
              >
                <span>{isLastQuestion ? 'Sonuçları Gör' : 'Sonraki'}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ALT 4 ŞIK IZGARASI (`3D'de Tanı` ve `FTR Klinik` modları) */}
      {isMultipleChoice && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex flex-col items-center gap-1.5 px-2 pb-[calc(0.55rem+env(safe-area-inset-bottom))] sm:px-4 sm:pb-3.5">
          <div className="pointer-events-auto inline-flex items-center gap-1 rounded-full border border-white/10 bg-slate-950/85 px-2 py-1 text-[11px] text-slate-300 shadow-lg backdrop-blur-md">
            <button
              type="button"
              onClick={() => setPreset('front')}
              className="rounded-full px-2 py-0.5 hover:bg-slate-800 hover:text-white"
            >
              Ön
            </button>
            <button
              type="button"
              onClick={() => setPreset('back')}
              className="rounded-full px-2 py-0.5 hover:bg-slate-800 hover:text-white"
            >
              Arka
            </button>
            <button
              type="button"
              onClick={() =>
                requestQuizFocus(
                  question.system,
                  question.targetId,
                  question.targetSide,
                )
              }
              className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-sky-300 hover:bg-slate-800"
            >
              <Crosshair className="h-3 w-3" />
              <span>Odaklan</span>
            </button>
            <button
              type="button"
              onClick={resetCamera}
              className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 hover:bg-slate-800 hover:text-white"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Sıfırla</span>
            </button>
          </div>

          <div
            role="group"
            aria-label="Sınav seçenekleri"
            className="pointer-events-auto grid w-full max-w-xl grid-cols-1 gap-1.5 sm:grid-cols-2"
          >
            {question.options.map((opt, idx) => {
              const isCorrectOption = opt.id === question.correctOptionId;
              const isPicked = currentAnswer?.pickedOptionId === opt.id;

              let btnStyle =
                'border-white/12 bg-slate-950/90 text-slate-100 hover:border-sky-400/60 hover:bg-slate-900';
              if (currentAnswer) {
                if (isCorrectOption) {
                  btnStyle =
                    'border-emerald-500 bg-emerald-600/25 text-emerald-100';
                } else if (isPicked) {
                  btnStyle = 'border-rose-500 bg-rose-600/25 text-rose-100';
                } else {
                  btnStyle =
                    'border-white/5 bg-slate-950/70 text-slate-500 opacity-75';
                }
              }

              const letter = ['A', 'B', 'C', 'D'][idx] ?? '';

              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={currentAnswer !== null}
                  onClick={() => submitOptionAnswer(opt.id)}
                  className={`flex min-h-11 items-center gap-2 rounded-xl border px-2.5 py-2 text-left text-xs font-medium shadow-lg backdrop-blur-md transition-colors sm:px-3 ${btnStyle}`}
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-slate-800/90 text-[11px] font-bold text-slate-200">
                    {letter}
                  </span>
                  <span className="line-clamp-2 leading-tight">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
}
