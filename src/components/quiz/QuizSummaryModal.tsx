import {
  Award,
  CheckCircle2,
  Clock,
  ExternalLink,
  Home,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { BONES_BY_ID } from '../../data/bones';
import { useQuizStore } from '../../store/useQuizStore';
import { useViewerStore } from '../../store/useViewerStore';

function formatDuration(ms: number): string {
  const totalSec = Math.max(0, Math.round(ms / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function QuizSummaryModal() {
  const stage = useQuizStore((s) => s.stage);
  const history = useQuizStore((s) => s.history);
  const startedAtMs = useQuizStore((s) => s.startedAtMs);
  const finishedAtMs = useQuizStore((s) => s.finishedAtMs);

  const startQuiz = useQuizStore((s) => s.startQuiz);
  const openSetup = useQuizStore((s) => s.openSetup);
  const closeQuiz = useQuizStore((s) => s.closeQuiz);
  const selectBoneFromList = useViewerStore((s) => s.selectBoneFromList);

  if (stage !== 'summary') return null;

  const total = history.length;
  const correctCount = history.filter((r) => r.status === 'correct').length;
  const wrongCount = history.filter((r) => r.status === 'wrong').length;
  const timeoutCount = history.filter((r) => r.status === 'timeout').length;
  const accuracy = total > 0 ? Math.round((correctCount / total) * 100) : 0;
  const elapsedMs =
    startedAtMs && finishedAtMs ? Math.max(0, finishedAtMs - startedAtMs) : 0;

  const missedBoneIds = Array.from(
    new Set(
      history
        .filter((r) => r.status !== 'correct')
        .map((r) => r.question.targetBoneId),
    ),
  );

  const handleInspectBone = (boneId: string) => {
    closeQuiz();
    selectBoneFromList(boneId);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quiz-summary-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-xs sm:p-4"
    >
      <div className="flex max-h-[90dvh] w-full max-w-lg flex-col rounded-2xl border border-slate-700/85 bg-slate-900 text-slate-100 shadow-2xl">
        {/* Başlık */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-800 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-500/35 bg-emerald-500/15 text-emerald-400">
              <Award className="h-5 w-5" />
            </div>
            <div>
              <h2 id="quiz-summary-title" className="text-base font-semibold text-slate-50">
                Pratik Sınav Özeti
              </h2>
              <p className="mt-0.5 inline-flex items-center gap-1.5 text-xs text-slate-400">
                <Clock className="h-3.5 w-3.5" />
                <span>Toplam Süre: {formatDuration(elapsedMs)}</span>
              </p>
            </div>
          </div>

          <div className="text-right">
            <p className="text-2xl font-bold text-sky-300">%{accuracy}</p>
            <p className="text-[11px] text-slate-400">Başarı</p>
          </div>
        </div>

        {/* İstatistikler ve yanlış yapılan kemikler */}
        <div className="panel-scroll min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-4">
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3">
              <p className="text-[11px] text-emerald-300">Doğru</p>
              <p className="mt-0.5 text-lg font-bold text-emerald-200">
                {correctCount}
              </p>
            </div>
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3">
              <p className="text-[11px] text-rose-300">Yanlış</p>
              <p className="mt-0.5 text-lg font-bold text-rose-200">{wrongCount}</p>
            </div>
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3">
              <p className="text-[11px] text-amber-300">Boş / Süre</p>
              <p className="mt-0.5 text-lg font-bold text-amber-200">
                {timeoutCount}
              </p>
            </div>
          </div>

          {missedBoneIds.length === 0 ? (
            <div className="flex items-center gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-xs text-emerald-200">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
              <p>Tüm soruları doğru yanıtladınız! Yanlış listesinde yeni kemik yok.</p>
            </div>
          ) : (
            <div>
              <p className="text-xs font-semibold text-slate-300">
                Tekrar Gerektiren Kemikler ({missedBoneIds.length})
              </p>
              <ul className="mt-2 space-y-1.5">
                {missedBoneIds.map((boneId) => {
                  const bone = BONES_BY_ID[boneId];
                  if (!bone) return null;
                  return (
                    <li
                      key={boneId}
                      className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-2"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <XCircle className="h-4 w-4 shrink-0 text-rose-400" />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-slate-100">
                            {bone.nameTr}
                          </p>
                          <p className="truncate text-[11px] italic text-slate-400">
                            {bone.nameLa}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleInspectBone(boneId)}
                        className="inline-flex min-h-8 shrink-0 items-center gap-1 rounded-lg border border-sky-500/40 bg-sky-500/15 px-2.5 text-[11px] font-medium text-sky-200 hover:bg-sky-500/25"
                      >
                        <span>İncele</span>
                        <ExternalLink className="h-3 w-3" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>

        {/* Alt aksiyonlar */}
        <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-slate-800 px-5 py-3.5">
          {missedBoneIds.length > 0 && (
            <button
              type="button"
              onClick={() =>
                startQuiz(missedBoneIds, {
                  scope: 'wrong',
                  questionCount: 'all',
                })
              }
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-amber-500/50 bg-amber-500/15 px-3.5 text-xs font-semibold text-amber-200 transition-colors hover:bg-amber-500/25"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Yanlışları Tekrar Çöz</span>
            </button>
          )}

          <button
            type="button"
            onClick={openSetup}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
          >
            Yeni Sınav
          </button>

          <button
            type="button"
            onClick={closeQuiz}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-sky-600 px-4 text-xs font-semibold text-white hover:bg-sky-500"
          >
            <Home className="h-3.5 w-3.5" />
            <span>Laboratuvara Dön</span>
          </button>
        </div>
      </div>
    </div>
  );
}
