import { useMemo } from 'react';
import {
  AlertCircle,
  BookOpen,
  Clock,
  Crosshair,
  GraduationCap,
  HelpCircle,
  Play,
  X,
} from 'lucide-react';
import { REGION_FOCUS_OPTIONS } from '../../data/regionFocus';
import { useProgressStore } from '../../store/useProgressStore';
import { getQuizPool, useQuizStore } from '../../store/useQuizStore';
import { useViewerStore } from '../../store/useViewerStore';
import type {
  QuizMode,
  QuizNameFormat,
  QuizQuestionCountOption,
  QuizScope,
  QuizSystem,
  QuizTimerSeconds,
} from '../../types/anatomy';

export function QuizSetupModal() {
  const stage = useQuizStore((s) => s.stage);
  const config = useQuizStore((s) => s.config);
  const closeQuiz = useQuizStore((s) => s.closeQuiz);
  const updateConfig = useQuizStore((s) => s.updateConfig);
  const startQuiz = useQuizStore((s) => s.startQuiz);

  const modelStatus = useViewerStore((s) => s.modelStatus);
  const starredBoneIds = useProgressStore((s) => s.starredBoneIds);
  const starredMuscleIds = useProgressStore((s) => s.starredMuscleIds);
  const starredJointIds = useProgressStore((s) => s.starredJointIds);
  const starredNerveIds = useProgressStore((s) => s.starredNerveIds);
  const studiedBoneIds = useProgressStore((s) => s.studiedBoneIds);
  const studiedMuscleIds = useProgressStore((s) => s.studiedMuscleIds);
  const studiedJointIds = useProgressStore((s) => s.studiedJointIds);
  const studiedNerveIds = useProgressStore((s) => s.studiedNerveIds);
  const quizStats = useProgressStore((s) => s.quizStats);

  const scopePool = useMemo(
    () => getQuizPool(config),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      config.system,
      config.scope,
      config.regionFocus,
      starredBoneIds,
      starredMuscleIds,
      starredJointIds,
      starredNerveIds,
      studiedBoneIds,
      studiedMuscleIds,
      studiedJointIds,
      studiedNerveIds,
    ],
  );

  const allCount = useMemo(
    () => getQuizPool({ system: config.system, scope: 'all', regionFocus: 'all' }).length,
    [config.system],
  );
  const starredCount = useMemo(
    () =>
      getQuizPool({ system: config.system, scope: 'starred', regionFocus: 'all' })
        .length,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [config.system, starredBoneIds, starredMuscleIds, starredJointIds, starredNerveIds],
  );
  const unstudiedCount = useMemo(
    () =>
      getQuizPool({
        system: config.system,
        scope: 'unstudied',
        regionFocus: 'all',
      }).length,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [config.system, studiedBoneIds, studiedMuscleIds, studiedJointIds, studiedNerveIds],
  );

  if (stage !== 'setup') return null;

  const canStart = modelStatus === 'loaded' && scopePool.length > 0;
  const effectiveCount =
    config.questionCount === 'all'
      ? scopePool.length
      : Math.min(config.questionCount, scopePool.length);

  const systems: Array<{ id: QuizSystem; label: string }> = [
    { id: 'bones', label: 'Kemikler' },
    { id: 'muscles', label: 'Kaslar' },
    { id: 'joints', label: 'Bağlar' },
    { id: 'nerves', label: 'Sinirler' },
    { id: 'mixed', label: 'Karma' },
  ];

  const modes: Array<{ id: QuizMode; title: string; desc: string }> = [
    {
      id: 'find_on_3d',
      title: "3D'de Bul",
      desc: 'Sorulan yapıyı 3D modelde bulup tıklayın.',
    },
    {
      id: 'identify_from_3d',
      title: "3D'de Tanı",
      desc: 'Vurgulanan yapıyı 4 şıktan seçin.',
    },
    {
      id: 'ftr_clinical',
      title: 'FTR Klinik',
      desc: 'İnnervasyon, hareket, kök ve klinik soru.',
    },
  ];

  const formats: Array<{ id: QuizNameFormat; label: string }> = [
    { id: 'both', label: 'TR + LA' },
    { id: 'latin', label: 'Latince' },
    { id: 'turkish', label: 'Türkçe' },
  ];

  const scopes: Array<{
    id: QuizScope;
    label: string;
    count: number;
    disabled: boolean;
  }> = [
    { id: 'all', label: 'Tümü', count: allCount, disabled: false },
    {
      id: 'region',
      label: 'Bölge Seç',
      count:
        config.regionFocus === 'all'
          ? allCount
          : getQuizPool({
              system: config.system,
              scope: 'region',
              regionFocus: config.regionFocus,
            }).length,
      disabled: false,
    },
    {
      id: 'starred',
      label: 'Yıldızlılarım',
      count: starredCount,
      disabled: starredCount === 0,
    },
    {
      id: 'unstudied',
      label: 'Çalışmadıklarım',
      count: unstudiedCount,
      disabled: unstudiedCount === 0,
    },
  ];

  const countOptions: QuizQuestionCountOption[] = [5, 10, 15, 20];
  const timerOptions: Array<{ value: QuizTimerSeconds; label: string }> = [
    { value: 0, label: 'Süresiz' },
    { value: 30, label: '30 sn' },
    { value: 60, label: '60 sn' },
  ];

  const bestForSystem = quizStats.bestScoreBySystem?.[config.system];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quiz-setup-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-xs sm:p-4"
      onClick={closeQuiz}
    >
      <div
        className="flex max-h-[90dvh] w-full max-w-lg flex-col rounded-2xl border border-white/12 bg-slate-950/96 text-slate-100 shadow-2xl backdrop-blur-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Başlık */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-sky-400/35 bg-sky-500/15 text-sky-400">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <h2 id="quiz-setup-title" className="text-base font-semibold text-slate-50">
                3D Pratik &amp; FTR Sınavı
              </h2>
              <p className="text-[11px] text-slate-400">
                {bestForSystem !== undefined
                  ? `Bu sistemde en iyi skor: %${bestForSystem}`
                  : quizStats.completedQuizzes > 0
                    ? `${quizStats.completedQuizzes} sınav · ${quizStats.totalCorrect}/${quizStats.totalQuestionsSolved} doğru`
                    : 'Çoklu sistem uygulamalı anatomi sınavı'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeQuiz}
            aria-label="Sınav penceresini kapat"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 3 Hızlı Seçim */}
        <div className="panel-scroll min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:px-5">
          {modelStatus !== 'loaded' && (
            <div className="flex items-start gap-2 rounded-xl border border-amber-500/35 bg-amber-500/10 p-3 text-xs text-amber-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              <p>3D pratik sınav için 3D iskelet modelinin yüklü olması gerekir.</p>
            </div>
          )}

          {/* 1) Sistem Seçimi */}
          <div>
            <p className="text-xs font-semibold text-slate-300">1. Sistem Seçimi</p>
            <div className="mt-2 grid grid-cols-5 gap-1">
              {systems.map((sys) => {
                const active = config.system === sys.id;
                return (
                  <button
                    key={sys.id}
                    type="button"
                    onClick={() => updateConfig({ system: sys.id })}
                    aria-pressed={active}
                    className={`min-h-9 rounded-xl border px-1 text-[11px] font-semibold transition-colors ${
                      active
                        ? 'border-sky-400 bg-sky-500/20 text-sky-100'
                        : 'border-white/10 bg-slate-900/75 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    {sys.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2) Sınav Türü */}
          <div>
            <p className="text-xs font-semibold text-slate-300">2. Sınav Türü</p>
            <div className="mt-2 grid grid-cols-3 gap-1.5">
              {modes.map((m) => {
                const active = config.mode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => updateConfig({ mode: m.id })}
                    aria-pressed={active}
                    className={`rounded-xl border p-2.5 text-left transition-colors ${
                      active
                        ? 'border-sky-400 bg-sky-500/18 text-white'
                        : 'border-white/10 bg-slate-900/70 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-1 text-xs font-semibold">
                      {m.id === 'find_on_3d' ? (
                        <Crosshair className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                      ) : m.id === 'identify_from_3d' ? (
                        <HelpCircle className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                      ) : (
                        <BookOpen className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                      )}
                      <span className="truncate">{m.title}</span>
                    </div>
                    <p className="mt-1 text-[10.5px] leading-snug text-slate-400">
                      {m.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3) Kapsam & Bölge */}
          <div>
            <p className="text-xs font-semibold text-slate-300">3. Kapsam ve Filtre</p>
            <div className="mt-2 grid grid-cols-2 gap-1.5">
              {scopes.map((sc) => {
                const active = config.scope === sc.id;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    disabled={sc.disabled}
                    onClick={() => updateConfig({ scope: sc.id })}
                    aria-pressed={active}
                    className={`flex min-h-9 items-center justify-between rounded-xl border px-3 text-xs font-medium transition-colors ${
                      sc.disabled
                        ? 'cursor-not-allowed border-white/5 bg-slate-950/40 text-slate-600'
                        : active
                          ? 'border-sky-400 bg-sky-500/20 text-sky-100'
                          : 'border-white/10 bg-slate-900/75 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <span>{sc.label}</span>
                    <span className="rounded bg-slate-800/90 px-1.5 py-0.5 text-[10px]">
                      {sc.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {config.scope === 'region' && (
              <div className="mt-2 flex flex-wrap gap-1">
                {REGION_FOCUS_OPTIONS.filter((r) => r.id !== 'all').map((region) => {
                  const active = config.regionFocus === region.id;
                  return (
                    <button
                      key={region.id}
                      type="button"
                      onClick={() => updateConfig({ regionFocus: region.id })}
                      aria-pressed={active}
                      className={`min-h-7 rounded-lg border px-2 text-[11px] font-medium transition-colors ${
                        active
                          ? 'border-sky-400 bg-sky-600 text-white'
                          : 'border-white/10 bg-slate-900/75 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      {region.shortLabelTr}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Soru Sayısı, Süre ve Dil */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <p className="text-[11px] font-semibold text-slate-300">
                Soru ({scopePool.length})
              </p>
              <div className="mt-1.5 grid grid-cols-4 gap-1">
                {countOptions.map((opt) => {
                  const active = config.questionCount === opt;
                  return (
                    <button
                      key={String(opt)}
                      type="button"
                      onClick={() => updateConfig({ questionCount: opt })}
                      aria-pressed={active}
                      className={`min-h-8 rounded-lg border text-xs font-medium ${
                        active
                          ? 'border-sky-400 bg-sky-600 text-white'
                          : 'border-white/10 bg-slate-900/75 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="flex items-center gap-1 text-[11px] font-semibold text-slate-300">
                <Clock className="h-3 w-3 text-slate-400" />
                <span>Süre</span>
              </p>
              <div className="mt-1.5 grid grid-cols-3 gap-1">
                {timerOptions.map((t) => {
                  const active = config.timerSeconds === t.value;
                  return (
                    <button
                      key={t.value}
                      type="button"
                      onClick={() => updateConfig({ timerSeconds: t.value })}
                      aria-pressed={active}
                      className={`min-h-8 rounded-lg border px-1 text-[11px] font-medium ${
                        active
                          ? 'border-sky-400 bg-sky-600 text-white'
                          : 'border-white/10 bg-slate-900/75 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="text-[11px] font-semibold text-slate-300">İsim Dili</p>
              <div className="mt-1.5 grid grid-cols-3 gap-1">
                {formats.map((f) => {
                  const active = config.nameFormat === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => updateConfig({ nameFormat: f.id })}
                      aria-pressed={active}
                      className={`min-h-8 rounded-lg border px-1 text-[11px] font-medium ${
                        active
                          ? 'border-sky-400 bg-sky-600 text-white'
                          : 'border-white/10 bg-slate-900/75 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      {f.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Başlat */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-white/10 px-4 py-3 sm:px-5">
          <p className="text-xs text-slate-400">
            {canStart
              ? `${effectiveCount} soruluk sınav hazır`
              : `Seçili filtrede uygun kayıt yok (${scopePool.length})`}
          </p>

          <button
            type="button"
            disabled={!canStart}
            onClick={() => startQuiz()}
            className={`inline-flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors ${
              canStart
                ? 'bg-sky-600 text-white hover:bg-sky-500'
                : 'cursor-not-allowed bg-slate-800 text-slate-500'
            }`}
          >
            <Play className="h-4 w-4 fill-current" />
            <span>Başlat</span>
          </button>
        </div>
      </div>
    </div>
  );
}
