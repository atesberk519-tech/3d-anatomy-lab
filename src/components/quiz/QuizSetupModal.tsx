import { useMemo } from 'react';
import {
  AlertCircle,
  Clock,
  Crosshair,
  GraduationCap,
  HelpCircle,
  Play,
  X,
} from 'lucide-react';
import { BONES_DATA, BONE_REGIONS } from '../../data/bones';
import { useProgressStore } from '../../store/useProgressStore';
import { getScopeBoneIds, useQuizStore } from '../../store/useQuizStore';
import { useViewerStore } from '../../store/useViewerStore';
import type {
  QuizMode,
  QuizNameFormat,
  QuizQuestionCountOption,
  QuizScope,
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
  const wrongBoneIds = useProgressStore((s) => s.wrongBoneIds);
  const quizStats = useProgressStore((s) => s.quizStats);

  const scopePool = useMemo(
    () => getScopeBoneIds(config),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [config.scope, config.region, starredBoneIds, wrongBoneIds],
  );

  if (stage !== 'setup') return null;

  const canStart = modelStatus === 'loaded' && scopePool.length > 0;
  const effectiveCount =
    config.questionCount === 'all'
      ? scopePool.length
      : Math.min(config.questionCount, scopePool.length);

  const modes: Array<{ id: QuizMode; title: string; desc: string }> = [
    {
      id: 'find_on_3d',
      title: '3D Üzerinde Bul',
      desc: 'İstenen kemiği (ve tarafı) 3D iskelet üzerinde bulup tıklayın.',
    },
    {
      id: 'identify_from_3d',
      title: '3D Üzerinden Tanı (Çan)',
      desc: 'Vurgulanan kemiği 4 akıllı şık arasından doğru seçin.',
    },
  ];

  const formats: Array<{ id: QuizNameFormat; label: string }> = [
    { id: 'both', label: 'Türkçe + Latince' },
    { id: 'latin', label: 'Sadece Latince' },
    { id: 'turkish', label: 'Sadece Türkçe' },
  ];

  const scopes: Array<{
    id: QuizScope;
    label: string;
    count: number;
    disabled: boolean;
  }> = [
    {
      id: 'all',
      label: 'Tüm Kemikler',
      count: BONES_DATA.length,
      disabled: false,
    },
    {
      id: 'region',
      label: 'Seçili Bölge',
      count: BONES_DATA.filter((b) => b.region === config.region).length,
      disabled: false,
    },
    {
      id: 'starred',
      label: 'Yıldızlılarım',
      count: starredBoneIds.length,
      disabled: starredBoneIds.length === 0,
    },
    {
      id: 'wrong',
      label: 'Yanlış Yaptıklarım',
      count: wrongBoneIds.length,
      disabled: wrongBoneIds.length === 0,
    },
  ];

  const countOptions: QuizQuestionCountOption[] = [5, 10, 15, 'all'];
  const timerOptions: Array<{ value: QuizTimerSeconds; label: string }> = [
    { value: 0, label: 'Süresiz' },
    { value: 30, label: '30 sn / soru' },
    { value: 60, label: '60 sn / soru' },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quiz-setup-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-xs sm:p-4"
      onClick={closeQuiz}
    >
      <div
        className="flex max-h-[90dvh] w-full max-w-lg flex-col rounded-2xl border border-slate-700/85 bg-slate-900 text-slate-100 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Başlık */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-800 px-4 py-3.5 sm:px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-sky-500/35 bg-sky-500/15 text-sky-400">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <h2 id="quiz-setup-title" className="text-base font-semibold text-slate-50">
                3D Pratik (Çan) Sınavı
              </h2>
              <p className="text-[11px] text-slate-400">
                {quizStats.completedQuizzes > 0
                  ? `${quizStats.completedQuizzes} sınav · ${quizStats.totalCorrect}/${quizStats.totalQuestionsSolved} doğru`
                  : 'İskelet anatomisi uygulamalı sınav kurulumu'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeQuiz}
            aria-label="Sınav penceresini kapat"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Ayarlar */}
        <div className="panel-scroll min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:px-5">
          {modelStatus !== 'loaded' && (
            <div className="flex items-start gap-2 rounded-xl border border-amber-500/35 bg-amber-500/10 p-3 text-xs text-amber-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              <p>
                3D pratik sınav için <code>public/models/skeleton.glb</code> modelinin
                yüklü olması gerekir.
              </p>
            </div>
          )}

          {/* 1) Sınav Modu */}
          <div>
            <p className="text-xs font-semibold text-slate-300">1. Sınav Modu</p>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {modes.map((m) => {
                const active = config.mode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => updateConfig({ mode: m.id })}
                    aria-pressed={active}
                    className={`rounded-xl border p-3 text-left transition-colors ${
                      active
                        ? 'border-sky-500 bg-sky-500/15 text-white'
                        : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:bg-slate-800/80'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-xs font-semibold">
                      {m.id === 'find_on_3d' ? (
                        <Crosshair className="h-3.5 w-3.5 text-sky-400" />
                      ) : (
                        <HelpCircle className="h-3.5 w-3.5 text-amber-400" />
                      )}
                      <span>{m.title}</span>
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                      {m.desc}
                    </p>
                  </button>
                );
              })}
            </div>

            {config.mode === 'find_on_3d' && (
              <label className="mt-2 flex cursor-pointer items-center justify-between rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2 text-xs text-slate-300">
                <span>Çift kemiklerde Sağ / Sol taraf ayrımı sor</span>
                <input
                  type="checkbox"
                  checked={config.askLaterality}
                  onChange={(e) => updateConfig({ askLaterality: e.target.checked })}
                  className="h-4 w-4 accent-sky-500"
                />
              </label>
            )}
          </div>

          {/* 2) Dil / İsim Formatı */}
          <div>
            <p className="text-xs font-semibold text-slate-300">2. İsim Formatı</p>
            <div className="mt-2 grid grid-cols-3 gap-1.5">
              {formats.map((f) => {
                const active = config.nameFormat === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => updateConfig({ nameFormat: f.id })}
                    aria-pressed={active}
                    className={`min-h-10 rounded-xl border px-2 text-xs font-medium transition-colors ${
                      active
                        ? 'border-sky-500 bg-sky-600 text-white'
                        : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3) Soru Kapsamı */}
          <div>
            <p className="text-xs font-semibold text-slate-300">3. Soru Kapsamı</p>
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
                    className={`flex min-h-10 items-center justify-between rounded-xl border px-3 text-xs font-medium transition-colors ${
                      sc.disabled
                        ? 'cursor-not-allowed border-slate-800/70 bg-slate-950/30 text-slate-600'
                        : active
                          ? 'border-sky-500 bg-sky-500/15 text-sky-100'
                          : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <span>{sc.label}</span>
                    <span className="rounded bg-slate-800/80 px-1.5 py-0.5 text-[10px]">
                      {sc.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {config.scope === 'region' && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {BONE_REGIONS.map((region) => {
                  const active = config.region === region.id;
                  const count = BONES_DATA.filter((b) => b.region === region.id).length;
                  return (
                    <button
                      key={region.id}
                      type="button"
                      onClick={() => updateConfig({ region: region.id })}
                      aria-pressed={active}
                      className={`min-h-8 rounded-lg border px-2.5 text-[11px] font-medium transition-colors ${
                        active
                          ? 'border-sky-500 bg-sky-600 text-white'
                          : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      {region.shortLabelTr} ({count})
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* 4) Soru Sayısı & 5) Süre */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <p className="text-xs font-semibold text-slate-300">
                4. Soru Sayısı{' '}
                <span className="font-normal text-slate-400">
                  (Mevcut: {scopePool.length})
                </span>
              </p>
              <div className="mt-2 grid grid-cols-4 gap-1">
                {countOptions.map((opt) => {
                  const active = config.questionCount === opt;
                  const exceeds = typeof opt === 'number' && opt > scopePool.length;
                  return (
                    <button
                      key={String(opt)}
                      type="button"
                      disabled={exceeds}
                      onClick={() => updateConfig({ questionCount: opt })}
                      aria-pressed={active}
                      className={`min-h-9 rounded-xl border text-xs font-medium transition-colors ${
                        exceeds
                          ? 'cursor-not-allowed border-slate-800/60 bg-slate-950/30 text-slate-600'
                          : active
                            ? 'border-sky-500 bg-sky-600 text-white'
                            : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      {opt === 'all' ? 'Tümü' : opt}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="flex items-center gap-1 text-xs font-semibold text-slate-300">
                <Clock className="h-3.5 w-3.5 text-slate-400" />
                <span>5. Süre (Çan Modu)</span>
              </p>
              <div className="mt-2 grid grid-cols-3 gap-1">
                {timerOptions.map((t) => {
                  const active = config.timerSeconds === t.value;
                  return (
                    <button
                      key={t.value}
                      type="button"
                      onClick={() => updateConfig({ timerSeconds: t.value })}
                      aria-pressed={active}
                      className={`min-h-9 rounded-xl border px-1 text-[11px] font-medium transition-colors ${
                        active
                          ? 'border-sky-500 bg-sky-600 text-white'
                          : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Alt Başlat Çubuğu */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-slate-800 px-4 py-3 sm:px-5">
          <p className="text-xs text-slate-400">
            {canStart
              ? `${effectiveCount} soruluk sınav hazır`
              : 'Başlatmak için uygun kapsam seçin'}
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
            <span>Sınavı Başlat</span>
          </button>
        </div>
      </div>
    </div>
  );
}
