import { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Crosshair,
  Eye,
  EyeOff,
  RotateCcw,
  X,
  XCircle,
} from 'lucide-react';
import { formatBoneLabel, useQuizStore } from '../../store/useQuizStore';
import { useViewerStore } from '../../store/useViewerStore';

export function QuizOverlay() {
  const stage = useQuizStore((s) => s.stage);
  const config = useQuizStore((s) => s.config);
  const questions = useQuizStore((s) => s.questions);
  const currentIndex = useQuizStore((s) => s.currentIndex);
  const currentAnswer = useQuizStore((s) => s.currentAnswer);
  const quizHideMode = useQuizStore((s) => s.quizHideMode);

  const submitOptionAnswer = useQuizStore((s) => s.submitOptionAnswer);
  const submitTimeout = useQuizStore((s) => s.submitTimeout);
  const nextQuestion = useQuizStore((s) => s.nextQuestion);
  const closeQuiz = useQuizStore((s) => s.closeQuiz);
  const toggleQuizHideMode = useQuizStore((s) => s.toggleQuizHideMode);

  const hiddenMeshNames = useViewerStore((s) => s.hiddenMeshNames);
  const showAllHidden = useViewerStore((s) => s.showAllHidden);
  const setPreset = useViewerStore((s) => s.setPreset);
  const resetCamera = useViewerStore((s) => s.resetCamera);
  const requestQuizFocus = useViewerStore((s) => s.requestQuizFocus);

  const [secondsLeft, setSecondsLeft] = useState<number>(config.timerSeconds);

  const question = questions[currentIndex];
  const isLastQuestion = currentIndex >= questions.length - 1;

  // Her yeni soruda geri sayımı sıfırla ve çalıştır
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

  const targetPromptLabel = formatBoneLabel(
    question.targetBoneId,
    config.nameFormat,
    question.targetSide,
  );

  return (
    <>
      {/* ÜST KOMPAKT SORU VE GERİ BİLDİRİM KARTI (3D alanı daraltmaz) */}
      <div className="pointer-events-none absolute top-2 right-2 left-2 z-20 flex justify-center sm:top-3 sm:right-4 sm:left-4">
        <div className="pointer-events-auto w-full max-w-xl rounded-2xl border border-slate-700/85 bg-slate-950/92 px-3 py-2 text-slate-100 shadow-2xl backdrop-blur-md sm:px-4 sm:py-2.5">
          {/* Üst satır: Soru no + Sayaç + Geçici Gizle + Çık */}
          <div className="flex items-center justify-between gap-1.5">
            <div className="flex items-center gap-2">
              <span className="rounded-lg bg-sky-500/20 px-2 py-0.5 text-[11px] font-semibold text-sky-200">
                Soru {currentIndex + 1} / {questions.length}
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
                  <span>{secondsLeft} sn</span>
                </span>
              )}
            </div>

            <div className="flex items-center gap-1">
              {currentAnswer === null && (
                <button
                  type="button"
                  onClick={toggleQuizHideMode}
                  aria-pressed={quizHideMode}
                  title="Üstteki bir kemiği geçici gizleyip derin yapıyı görmek için açın"
                  className={`inline-flex h-8 items-center gap-1 rounded-lg border px-2 text-[11px] font-medium transition-colors ${
                    quizHideMode
                      ? 'border-amber-500 bg-amber-500/20 text-amber-200'
                      : 'border-slate-700/80 bg-slate-900 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <EyeOff className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">
                    {quizHideMode ? 'Gizleme Açık' : 'Parça Gizle'}
                  </span>
                </button>
              )}

              {hiddenMeshNames.length > 0 && (
                <button
                  type="button"
                  onClick={showAllHidden}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/15 px-2 text-[11px] font-medium text-amber-200 hover:bg-amber-500/25"
                  title="Geçici gizlenen tüm parçaları göster"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>Göster ({hiddenMeshNames.length})</span>
                </button>
              )}

              <button
                type="button"
                onClick={closeQuiz}
                aria-label="Sınavdan çık"
                title="Sınavdan Çık"
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-700/80 bg-slate-900 px-2 text-[11px] font-medium text-slate-300 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Çık</span>
              </button>
            </div>
          </div>

          {/* Soru metni */}
          <div className="mt-1.5">
            {config.mode === 'find_on_3d' ? (
              <p className="text-xs leading-snug text-slate-300 sm:text-sm">
                <span className="text-slate-400">3D iskelette bulun: </span>
                <strong className="font-semibold text-white">
                  {targetPromptLabel}
                </strong>
              </p>
            ) : (
              <p className="text-xs leading-snug text-slate-200 sm:text-sm">
                <span className="font-semibold text-amber-300">Kehribar</span> renkle
                vurgulanan kemik hangisidir?
              </p>
            )}

            {quizHideMode && currentAnswer === null && (
              <p className="mt-1 text-[11px] text-amber-300">
                Geçici gizleme aktif: Dokunduğunuz parça gizlenir (cevap hakkınız
                harcanmaz).
              </p>
            )}
          </div>

          {/* Cevap sonrası geri bildirim + Sonraki Soru */}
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
                  <p className="font-semibold">{currentAnswer.feedbackTitle}</p>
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
                <span>{isLastQuestion ? 'Sonuçları Gör' : 'Sonraki Soru'}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ALT 4 ŞIK IZGARASI (Yalnızca 3D Üzerinden Tanı / Çan Sınavı modunda) */}
      {config.mode === 'identify_from_3d' && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex flex-col items-center gap-1.5 px-2 pb-[calc(0.55rem+env(safe-area-inset-bottom))] sm:px-4 sm:pb-3.5">
          {/* Kompakt kamera yardımcı şeridi (3D modeli kapatmadan döndürme/sıfırlama) */}
          <div className="pointer-events-auto inline-flex items-center gap-1 rounded-full border border-slate-700/80 bg-slate-950/88 px-2 py-1 text-[11px] text-slate-300 shadow-lg backdrop-blur-md">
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
                requestQuizFocus(question.targetBoneId, question.targetSide)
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

          {/* 2x2 Kompakt Şık Kartları */}
          <div
            role="group"
            aria-label="Sınav seçenekleri"
            className="pointer-events-auto grid w-full max-w-xl grid-cols-2 gap-1.5"
          >
            {question.options.map((optionBoneId, idx) => {
              const label = formatBoneLabel(optionBoneId, config.nameFormat);
              const isCorrectOption = optionBoneId === question.targetBoneId;
              const isPicked = currentAnswer?.pickedBoneId === optionBoneId;

              let btnStyle =
                'border-slate-700/85 bg-slate-950/92 text-slate-100 hover:border-sky-500/60 hover:bg-slate-900';
              if (currentAnswer) {
                if (isCorrectOption) {
                  btnStyle =
                    'border-emerald-500 bg-emerald-600/25 text-emerald-100';
                } else if (isPicked) {
                  btnStyle = 'border-rose-500 bg-rose-600/25 text-rose-100';
                } else {
                  btnStyle =
                    'border-slate-800 bg-slate-950/75 text-slate-500 opacity-75';
                }
              }

              const letter = ['A', 'B', 'C', 'D'][idx] ?? '';

              return (
                <button
                  key={optionBoneId}
                  type="button"
                  disabled={currentAnswer !== null}
                  onClick={() => submitOptionAnswer(optionBoneId)}
                  className={`flex min-h-12 items-center gap-2 rounded-xl border px-2.5 py-2 text-left text-xs font-medium shadow-lg backdrop-blur-md transition-colors sm:px-3 sm:text-[13px] ${btnStyle}`}
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-slate-800/90 text-[11px] font-bold text-slate-200">
                    {letter}
                  </span>
                  <span className="line-clamp-2 leading-tight">{label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
}
