import { useEffect, useState } from 'react';
import {
  Award,
  Check,
  CheckCircle2,
  Clock,
  ExternalLink,
  Home,
  RotateCcw,
  Star,
  XCircle,
} from 'lucide-react';
import {
  formatEntityLabel,
  getQuizSystemBadge,
  useQuizStore,
} from '../../store/useQuizStore';
import type { QuizPoolCandidate } from '../../store/useQuizStore';
import { useProgressStore } from '../../store/useProgressStore';
import { useViewerStore } from '../../store/useViewerStore';
import { PronounceButton } from '../PronounceButton';
import { stopPronunciation } from '../../utils/pronunciation';

function formatDuration(ms: number): string {
  const totalSec = Math.max(0, Math.round(ms / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function QuizSummaryModal() {
  const stage = useQuizStore((s) => s.stage);
  const config = useQuizStore((s) => s.config);
  const history = useQuizStore((s) => s.history);
  const startedAtMs = useQuizStore((s) => s.startedAtMs);
  const finishedAtMs = useQuizStore((s) => s.finishedAtMs);

  const startQuiz = useQuizStore((s) => s.startQuiz);
  const openSetup = useQuizStore((s) => s.openSetup);
  const closeQuiz = useQuizStore((s) => s.closeQuiz);

  const selectUniversalEntity = useViewerStore((s) => s.selectUniversalEntity);
  const quizStats = useProgressStore((s) => s.quizStats);
  const starQuizEntities = useProgressStore((s) => s.starQuizEntities);
  const starredBoneIds = useProgressStore((s) => s.starredBoneIds);
  const starredMuscleIds = useProgressStore((s) => s.starredMuscleIds);
  const starredJointIds = useProgressStore((s) => s.starredJointIds);
  const starredNerveIds = useProgressStore((s) => s.starredNerveIds);
  const toggleStarred = useProgressStore((s) => s.toggleStarred);
  const toggleMuscleStarred = useProgressStore((s) => s.toggleMuscleStarred);
  const toggleJointStarred = useProgressStore((s) => s.toggleJointStarred);
  const toggleNerveStarred = useProgressStore((s) => s.toggleNerveStarred);

  const [starredAllDone, setStarredAllDone] = useState(false);

  useEffect(() => {
    if (stage !== 'summary') {
      stopPronunciation();
    }
    return () => {
      stopPronunciation();
    };
  }, [stage]);

  if (stage !== 'summary') return null;

  const total = history.length;
  const correctCount = history.filter((r) => r.status === 'correct').length;
  const wrongCount = history.filter((r) => r.status === 'wrong').length;
  const timeoutCount = history.filter((r) => r.status === 'timeout').length;
  const accuracy = total > 0 ? Math.round((correctCount / total) * 100) : 0;
  const elapsedMs =
    startedAtMs && finishedAtMs ? Math.max(0, finishedAtMs - startedAtMs) : 0;
  const bestScore = quizStats.bestScoreBySystem?.[config.system];

  const missedMap = new Map<string, QuizPoolCandidate>();
  for (const r of history) {
    if (r.status !== 'correct') {
      const key = `${r.question.system}:${r.question.targetId}`;
      if (!missedMap.has(key)) {
        missedMap.set(key, {
          system: r.question.system,
          id: r.question.targetId,
        });
      }
    }
  }
  const missedItems = Array.from(missedMap.values());

  const isEntityStarred = (item: QuizPoolCandidate): boolean => {
    if (item.system === 'bone') return starredBoneIds.includes(item.id);
    if (item.system === 'muscle') return starredMuscleIds.includes(item.id);
    if (item.system === 'joint') return starredJointIds.includes(item.id);
    return starredNerveIds.includes(item.id);
  };

  const toggleEntityStar = (item: QuizPoolCandidate) => {
    if (item.system === 'bone') toggleStarred(item.id);
    else if (item.system === 'muscle') toggleMuscleStarred(item.id);
    else if (item.system === 'joint') toggleJointStarred(item.id);
    else toggleNerveStarred(item.id);
  };

  const handleInspectEntity = (item: QuizPoolCandidate) => {
    closeQuiz();
    selectUniversalEntity({ kind: item.system, id: item.id });
  };

  const handleStarAllWrong = () => {
    starQuizEntities(missedItems);
    setStarredAllDone(true);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quiz-summary-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-xs sm:p-4"
    >
      <div className="flex max-h-[90dvh] w-full max-w-lg flex-col rounded-2xl border border-white/12 bg-slate-950/96 text-slate-100 shadow-2xl backdrop-blur-xl">
        {/* Başlık */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-500/35 bg-emerald-500/15 text-emerald-400">
              <Award className="h-5 w-5" />
            </div>
            <div>
              <h2 id="quiz-summary-title" className="text-base font-semibold text-slate-50">
                Pratik Sınav Özeti
              </h2>
              <p className="mt-0.5 inline-flex items-center gap-2 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {formatDuration(elapsedMs)}
                </span>
                {bestScore !== undefined && (
                  <span className="text-sky-300">· En iyi: %{bestScore}</span>
                )}
              </p>
            </div>
          </div>

          <div className="text-right">
            <p className="text-xl font-bold text-sky-300">
              {correctCount}/{total} · %{accuracy}
            </p>
            <p className="text-[11px] text-slate-400">Skor</p>
          </div>
        </div>

        {/* İstatistikler ve yanlış yapılan yapılar */}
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
              <p className="text-[11px] text-amber-300">Boş / Göster</p>
              <p className="mt-0.5 text-lg font-bold text-amber-200">
                {timeoutCount}
              </p>
            </div>
          </div>

          {missedItems.length === 0 ? (
            <div className="flex items-center gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-xs text-emerald-200">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
              <p>Tüm soruları doğru yanıtladınız!</p>
            </div>
          ) : (
            <div>
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-slate-300">
                  Yanlış Yapılan Yapılar ({missedItems.length})
                </p>
                <button
                  type="button"
                  onClick={handleStarAllWrong}
                  className="inline-flex h-7 items-center gap-1 rounded-lg border border-amber-400/45 bg-amber-500/15 px-2.5 text-[11px] font-medium text-amber-200 hover:bg-amber-500/25"
                >
                  {starredAllDone ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      <span>Yıldızlandı</span>
                    </>
                  ) : (
                    <>
                      <Star className="h-3.5 w-3.5" />
                      <span>Yanlışları Yıldızla</span>
                    </>
                  )}
                </button>
              </div>

              <ul className="mt-2 space-y-1.5">
                {missedItems.map((item) => {
                  const starred = isEntityStarred(item);
                  return (
                    <li
                      key={`${item.system}:${item.id}`}
                      className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-slate-900/70 px-3 py-2"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <XCircle className="h-4 w-4 shrink-0 text-rose-400" />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-slate-100">
                            {formatEntityLabel(item.system, item.id, 'turkish')}
                          </p>
                          <p className="truncate text-[11px] text-slate-400">
                            {getQuizSystemBadge(item.system)} ·{' '}
                            <span className="italic">
                              {formatEntityLabel(item.system, item.id, 'latin')}
                            </span>
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        <PronounceButton
                          text={formatEntityLabel(item.system, item.id, 'latin')}
                          size="sm"
                          tone="sky"
                        />
                        <button
                          type="button"
                          onClick={() => toggleEntityStar(item)}
                          aria-label="Yıldızla"
                          className={`flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
                            starred
                              ? 'border-amber-400/50 bg-amber-500/20 text-amber-300'
                              : 'border-white/10 bg-slate-950 text-slate-400 hover:text-amber-200'
                          }`}
                        >
                          <Star
                            className={`h-3.5 w-3.5 ${starred ? 'fill-amber-400' : ''}`}
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleInspectEntity(item)}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-sky-500/40 bg-sky-500/15 px-2 text-[11px] font-medium text-sky-200 hover:bg-sky-500/25"
                        >
                          <span>İncele</span>
                          <ExternalLink className="h-3 w-3" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>

        {/* Alt aksiyonlar */}
        <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-white/10 px-5 py-3.5">
          {missedItems.length > 0 && (
            <button
              type="button"
              onClick={() =>
                startQuiz(missedItems, {
                  questionCount: 'all',
                })
              }
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-amber-400/50 bg-amber-500/15 px-3.5 text-xs font-semibold text-amber-200 transition-colors hover:bg-amber-500/25"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Sadece Yanlışları Tekrarla</span>
            </button>
          )}

          <button
            type="button"
            onClick={openSetup}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/12 bg-slate-900 px-3.5 text-xs font-medium text-slate-200 hover:bg-slate-800"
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
