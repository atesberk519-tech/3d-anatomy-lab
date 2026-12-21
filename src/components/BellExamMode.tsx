import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  Clock,
  Crosshair,
  Eye,
  RotateCcw,
  SkipForward,
  Volume2,
  VolumeX,
  X,
  XCircle,
} from 'lucide-react';
import {
  buildStationsForConfig,
  getEligibleBellPool,
  useStudyStore,
} from '../store/useStudyStore';
import type { BellExamConfig } from '../store/useStudyStore';
import { useViewerStore } from '../store/useViewerStore';
import { evaluateBellAnswer } from '../utils/answerMatcher';
import type { StudyEntitySystem } from '../utils/answerMatcher';

const SYSTEM_FILTER_OPTIONS: Array<{ id: StudyEntitySystem; label: string }> = [
  { id: 'bone', label: 'Kemikler' },
  { id: 'muscle', label: 'Kaslar' },
  { id: 'joint', label: 'Eklem & Bağlar' },
  { id: 'nerve', label: 'Sinirler' },
  { id: 'vessel', label: 'Damarlar' },
];

const SYSTEM_BADGE_LABELS: Record<StudyEntitySystem, string> = {
  bone: 'Kemik',
  muscle: 'Kas',
  joint: 'Bağ',
  nerve: 'Sinir',
  vessel: 'Damar',
};

function playLabBellTone(): void {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1046.5, ctx.currentTime); // C6 lab bell
    gain.gain.setValueAtTime(0.18, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.55);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.56);
    window.setTimeout(() => void ctx.close(), 700);
  } catch {
    // Ses engellenirse sessizce geç
  }
}

function formatTimer(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function BellExamMode() {
  const bellExam = useStudyStore((s) => s.bellExam);
  const studyLists = useStudyStore((s) => s.studyLists);
  const weakSpots = useStudyStore((s) => s.weakSpots);
  const closeBellExam = useStudyStore((s) => s.closeBellExam);
  const startBellExam = useStudyStore((s) => s.startBellExam);
  const recordBellAnswer = useStudyStore((s) => s.recordBellAnswer);
  const toggleBellDimSurrounding = useStudyStore((s) => s.toggleBellDimSurrounding);
  const triggerBellRefocus = useStudyStore((s) => s.triggerBellRefocus);
  const selectUniversalEntity = useViewerStore((s) => s.selectUniversalEntity);
  const selectVesselFromList = useViewerStore((s) => s.selectVesselFromList);

  const [poolType, setPoolType] = useState<BellExamConfig['poolType']>('all');
  const [poolRegion, setPoolRegion] = useState<NonNullable<BellExamConfig['poolRegion']>>('upper');
  const [selectedSystems, setSelectedSystems] = useState<StudyEntitySystem[]>([
    'bone',
    'muscle',
  ]);
  const [studyListId, setStudyListId] = useState<string>('');
  const [stationCount, setStationCount] = useState<10 | 15 | 20>(15);
  const [durationSec, setDurationSec] = useState<0 | 30 | 45 | 60>(45);
  const [strictLatin, setStrictLatin] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const [answerInput, setAnswerInput] = useState('');
  const [remainingSec, setRemainingSec] = useState(45);
  const startedAtRef = useRef<number>(Date.now());
  const inputRef = useRef<HTMLInputElement>(null);

  const submitCurrent = (overrideRaw?: string) => {
    const station = bellExam.stations[bellExam.currentIndex];
    if (!station) return;
    const raw = overrideRaw !== undefined ? overrideRaw : answerInput;
    const elapsedSec = Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000));
    const evalResult = evaluateBellAnswer(
      raw,
      station.system,
      station.id,
      bellExam.strictLatin,
    );
    setAnswerInput('');
    recordBellAnswer({
      station,
      rawAnswer: raw.trim(),
      verdict: evalResult.verdict,
      correctLatin: evalResult.correctLatin,
      correctTurkish: evalResult.correctTurkish,
      elapsedSec,
    });
  };

  // İstasyon değiştiğinde sayacı ve odağı sıfırla
  useEffect(() => {
    if (bellExam.stage !== 'active') return;
    setAnswerInput('');
    setRemainingSec(bellExam.durationSec);
    startedAtRef.current = Date.now();
    window.setTimeout(() => inputRef.current?.focus(), 80);
  }, [bellExam.stage, bellExam.currentIndex, bellExam.durationSec]);

  // Sadece React state geri sayımı (3D sahneyi re-render etmez!)
  useEffect(() => {
    if (bellExam.stage !== 'active' || bellExam.durationSec === 0) return;
    const id = window.setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          if (bellExam.soundEnabled) playLabBellTone();
          submitCurrent();
          return bellExam.durationSec;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bellExam.stage, bellExam.currentIndex, bellExam.durationSec, bellExam.soundEnabled]);

  if (bellExam.stage === 'idle') return null;

  // ===================== 1) KURULUM EKRANI =====================
  if (bellExam.stage === 'setup') {
    const weakCount = Object.keys(weakSpots).length;
    const config: BellExamConfig = {
      poolType,
      poolRegion,
      systems: selectedSystems,
      studyListId: studyListId || studyLists[0]?.id,
      stationCount,
      durationSec,
      strictLatin,
      soundEnabled,
    };
    const eligiblePool = getEligibleBellPool(config, studyLists, weakSpots);
    const previewCount = Math.min(stationCount, eligiblePool.length);

    const toggleSystem = (sys: StudyEntitySystem) => {
      setSelectedSystems((prev) =>
        prev.includes(sys) ? prev.filter((x) => x !== sys) : [...prev, sys],
      );
    };
    const allSelected = selectedSystems.length === SYSTEM_FILTER_OPTIONS.length;

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-3 backdrop-blur-sm">
        <div className="w-full max-w-md rounded-2xl border border-amber-400/35 bg-slate-950 p-4 text-slate-100 shadow-2xl">
          <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2.5">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-amber-400" />
              <h2 className="text-sm font-semibold">Yazılı Zil Sınavı Kurulumu</h2>
            </div>
            <button
              type="button"
              onClick={() => closeBellExam(false)}
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-slate-300 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-3 space-y-3 text-xs">
            <div>
              <p className="mb-1.5 text-[11px] font-semibold text-slate-300">Soru Havuzu</p>
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    ['all', 'Tüm Atlas'],
                    ['region', 'Bölge Seç'],
                    ['study_list', 'Ders Listesi'],
                    ['weak_spots', `Zayıf Noktalar (${weakCount})`],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    disabled={id === 'weak_spots' && weakCount === 0}
                    onClick={() => setPoolType(id)}
                    className={`rounded-xl border px-2.5 py-2 text-[11px] font-medium transition-colors disabled:opacity-40 ${
                      poolType === id
                        ? 'border-amber-400 bg-amber-500/20 text-amber-100'
                        : 'border-white/10 bg-slate-900 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {poolType === 'region' && (
              <select
                value={poolRegion}
                onChange={(e) => setPoolRegion(e.target.value as NonNullable<BellExamConfig['poolRegion']>)}
                className="w-full rounded-xl border border-white/10 bg-slate-900 px-3 py-2 text-xs text-slate-100"
              >
                <option value="upper">Üst Ekstremite</option>
                <option value="lower">Alt Ekstremite</option>
                <option value="trunk">Gövde & Omurga</option>
                <option value="head_neck">Baş & Boyun</option>
                <option value="nerves">Sinir Sistemi</option>
                <option value="vessels">Damar Sistemi</option>
              </select>
            )}

            {poolType === 'study_list' && (
              <select
                value={studyListId || studyLists[0]?.id || ''}
                onChange={(e) => setStudyListId(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-slate-900 px-3 py-2 text-xs text-slate-100"
              >
                {studyLists.length === 0 ? (
                  <option value="">Henüz kayıtlı ders listesi yok</option>
                ) : (
                  studyLists.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.title} ({l.structureIds.length} yapı)
                    </option>
                  ))
                )}
              </select>
            )}

            {/* Çoklu Seçilebilir Sistem Filtresi */}
            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <p className="text-[11px] font-semibold text-slate-300">Sistem Filtresi</p>
                <div className="flex items-center gap-2">
                  <span className="text-[10.5px] font-medium text-amber-300">
                    Uygun havuz: {eligiblePool.length} yapı
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedSystems(
                        allSelected
                          ? ['bone', 'muscle']
                          : SYSTEM_FILTER_OPTIONS.map((o) => o.id),
                      )
                    }
                    className="rounded-md border border-white/10 bg-slate-900 px-1.5 py-0.5 text-[10px] font-semibold text-slate-300 hover:text-white"
                  >
                    {allSelected ? 'Varsayılan' : 'Tümü'}
                  </button>
                </div>
              </div>
              <div className="flex flex-wrap gap-1">
                {SYSTEM_FILTER_OPTIONS.map((opt) => {
                  const active = selectedSystems.includes(opt.id);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => toggleSystem(opt.id)}
                      aria-pressed={active}
                      className={`rounded-lg border px-2 py-1 text-[10.5px] font-medium transition-colors ${
                        active
                          ? 'border-amber-400 bg-amber-500/20 text-amber-100'
                          : 'border-white/10 bg-slate-900 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
              {eligiblePool.length === 0 && (
                <p className="mt-1.5 rounded-lg border border-rose-500/35 bg-rose-950/35 px-2.5 py-1.5 text-[10.5px] text-rose-200">
                  Bu bölge ve sistem seçimine uygun 3D yapı bulunamadı; en az bir sistem açın.
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <p className="mb-1 text-[11px] font-semibold text-slate-300">İstasyon</p>
                <div className="flex gap-1">
                  {([10, 15, 20] as const).map((cnt) => (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => setStationCount(cnt)}
                      className={`flex-1 rounded-lg border py-1.5 text-[11px] font-semibold ${
                        stationCount === cnt
                          ? 'border-amber-400 bg-amber-500 text-slate-950'
                          : 'border-white/10 bg-slate-900 text-slate-300'
                      }`}
                    >
                      {cnt}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="mb-1 text-[11px] font-semibold text-slate-300">Süre</p>
                <div className="flex gap-1">
                  {([30, 45, 60, 0] as const).map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => setDurationSec(sec)}
                      className={`flex-1 rounded-lg border py-1.5 text-[10.5px] font-semibold ${
                        durationSec === sec
                          ? 'border-amber-400 bg-amber-500 text-slate-950'
                          : 'border-white/10 bg-slate-900 text-slate-300'
                      }`}
                    >
                      {sec === 0 ? '∞' : `${sec}s`}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-slate-900/70 px-3 py-2">
              <label className="flex cursor-pointer items-center gap-2 text-[11px]">
                <input
                  type="checkbox"
                  checked={strictLatin}
                  onChange={(e) => setStrictLatin(e.target.checked)}
                  className="h-3.5 w-3.5 accent-amber-400"
                />
                <span>Sadece Latince (Sıkı Mod)</span>
              </label>
              <button
                type="button"
                onClick={() => setSoundEnabled((p) => !p)}
                className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-slate-800 px-2 py-1 text-[10.5px] text-slate-200"
              >
                {soundEnabled ? <Volume2 className="h-3.5 w-3.5 text-amber-300" /> : <VolumeX className="h-3.5 w-3.5 text-slate-500" />}
                <span>Zil</span>
              </button>
            </div>

            <button
              type="button"
              disabled={eligiblePool.length === 0 || selectedSystems.length === 0}
              onClick={() => {
                const stations = buildStationsForConfig(config, studyLists, weakSpots);
                if (stations.length > 0) startBellExam(stations, config);
              }}
              className="w-full rounded-xl bg-amber-500 py-2.5 text-xs font-bold text-slate-950 transition-colors hover:bg-amber-400 disabled:opacity-40"
            >
              Zil Sınavını Başlat ({previewCount} İstasyon)
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ===================== 2) AKTİF İSTASYON ŞERİDİ =====================
  if (bellExam.stage === 'active') {
    const total = bellExam.stations.length;
    const isLowTime = bellExam.durationSec > 0 && remainingSec <= 10;
    const pct =
      bellExam.durationSec > 0
        ? Math.max(0, Math.min(100, (remainingSec / bellExam.durationSec) * 100))
        : 100;

    const currentStation = bellExam.stations[bellExam.currentIndex];
    const typeBadge = currentStation
      ? SYSTEM_BADGE_LABELS[currentStation.system]
      : '';

    return (
      <div
        className="pointer-events-auto fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-xl px-2 pb-2"
        style={{ paddingBottom: 'calc(0.5rem + env(safe-area-inset-bottom))' }}
      >
        <div className="rounded-2xl border border-amber-400/45 bg-slate-950/95 p-2.5 text-slate-100 shadow-2xl backdrop-blur-md sm:p-3">
          <div className="flex flex-wrap items-center justify-between gap-1.5 text-[10.5px] sm:text-[11px]">
            <div className="flex items-center gap-1.5">
              <span className="inline-flex items-center gap-1 font-semibold text-amber-300">
                <Bell className="h-3.5 w-3.5" />
                {bellExam.currentIndex + 1}/{total}
              </span>
              {typeBadge && (
                <span className="rounded-md border border-sky-400/40 bg-sky-500/15 px-1.5 py-0.5 text-[9.5px] font-semibold text-sky-200">
                  {typeBadge}
                </span>
              )}
              <button
                type="button"
                onClick={triggerBellRefocus}
                title="Kamerayı tekrar hedefe odakla"
                className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-slate-900 px-1.5 py-0.5 text-[10px] font-medium text-sky-200 hover:bg-slate-800"
              >
                <Crosshair className="h-3 w-3" />
                <span>Odaklan</span>
              </button>
              <button
                type="button"
                onClick={toggleBellDimSurrounding}
                aria-pressed={bellExam.dimSurrounding}
                title="Çevre yapıları %14 X-Ray saydamlaştır"
                className={`inline-flex items-center gap-1 rounded-lg border px-1.5 py-0.5 text-[10px] font-medium transition-colors ${
                  bellExam.dimSurrounding
                    ? 'border-amber-400/70 bg-amber-500/25 text-amber-100'
                    : 'border-white/10 bg-slate-900 text-slate-300 hover:bg-slate-800'
                }`}
              >
                <Eye className="h-3 w-3" />
                <span>Gölgele</span>
              </button>
            </div>
            <div className="flex items-center gap-1.5">
              {bellExam.durationSec > 0 && (
                <span
                  className={`inline-flex items-center gap-1 font-mono text-xs font-bold ${
                    isLowTime ? 'animate-pulse text-rose-400' : 'text-amber-200'
                  }`}
                >
                  <Clock className="h-3.5 w-3.5" />
                  {formatTimer(remainingSec)}
                </span>
              )}
              <button
                type="button"
                onClick={() => closeBellExam(true)}
                className="rounded-lg border border-white/10 bg-slate-900 px-2 py-0.5 text-[10px] font-medium text-slate-300 hover:text-white"
              >
                Bitir
              </button>
            </div>
          </div>

          {bellExam.durationSec > 0 && (
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className={`h-full transition-[width] duration-300 ${
                  isLowTime ? 'bg-rose-500' : 'bg-amber-400'
                }`}
                style={{ width: `${pct}%` }}
              />
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitCurrent();
            }}
            className="mt-2 flex items-center gap-1.5"
          >
            <input
              ref={inputRef}
              type="text"
              value={answerInput}
              onChange={(e) => setAnswerInput(e.target.value)}
              placeholder={
                bellExam.strictLatin
                  ? 'İğneli yapının Latince adını yazın...'
                  : 'Latince veya Türkçe adını yazın...'
              }
              className="h-10 min-w-0 flex-1 rounded-xl border border-white/15 bg-slate-900 px-3 text-xs text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
            />
            <button
              type="submit"
              className="h-10 shrink-0 rounded-xl bg-amber-500 px-3 text-xs font-bold text-slate-950 hover:bg-amber-400"
            >
              Onayla
            </button>
            <button
              type="button"
              onClick={() => submitCurrent('')}
              title="Pas Geç"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-slate-900 text-slate-300 hover:bg-slate-800"
            >
              <SkipForward className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    );
  }

  // ===================== 3) SINAV SONU KARNE EKRANI =====================
  const total = bellExam.answers.length;
  const correctCount = bellExam.answers.filter(
    (a) => a.verdict === 'correct' || a.verdict === 'correct_typo',
  ).length;
  const typoCount = bellExam.answers.filter((a) => a.verdict === 'correct_typo').length;
  const pct = total > 0 ? Math.round((correctCount / total) * 100) : 0;
  const avgSec =
    total > 0
      ? Math.round(bellExam.answers.reduce((acc, a) => acc + a.elapsedSec, 0) / total)
      : 0;
  const wrongStations = bellExam.answers
    .filter((a) => a.verdict === 'wrong' || a.verdict === 'empty')
    .map((a) => a.station);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-sm">
      <div className="flex max-h-[88dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-amber-400/35 bg-slate-950 text-slate-100 shadow-2xl">
        <div className="flex items-center justify-between gap-2 border-b border-white/10 px-4 py-3">
          <div>
            <h2 className="text-sm font-bold text-amber-300">Zil Sınavı Karnesi</h2>
            <p className="text-[11px] text-slate-400">
              {correctCount} / {total} (%{pct}) · Ort. {avgSec} sn · Yazım Uyarılı: {typoCount}
            </p>
          </div>
          <button
            type="button"
            onClick={() => closeBellExam(true)}
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-slate-300 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="panel-scroll min-h-0 flex-1 space-y-1.5 overflow-y-auto p-3">
          {bellExam.answers.map((ans, idx) => (
            <div
              key={`${ans.station.id}-${idx}`}
              className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-slate-900/65 px-3 py-2 text-[11px]"
            >
              <div className="flex min-w-0 flex-1 items-start gap-2">
                <span className="mt-0.5 shrink-0 font-mono text-[10px] text-slate-500">
                  #{idx + 1}
                </span>
                {ans.verdict === 'correct' ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                ) : ans.verdict === 'correct_typo' ? (
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                ) : (
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-slate-100">
                    {ans.correctTurkish}{' '}
                    <span className="font-normal italic text-amber-200">
                      ({ans.correctLatin})
                    </span>
                  </p>
                  <p className="truncate text-[10px] text-slate-400">
                    Senin cevabın: {ans.rawAnswer || '— (Boş)'}
                    {ans.verdict === 'correct_typo' && (
                      <span className="ml-1.5 text-amber-300">· Yazım uyarılı doğru</span>
                    )}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  closeBellExam(true);
                  if (ans.station.system === 'vessel') {
                    selectVesselFromList(ans.station.id);
                  } else {
                    selectUniversalEntity({ kind: ans.station.system, id: ans.station.id });
                  }
                }}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-white/10 bg-slate-800 px-2 py-1 text-[10px] font-medium text-sky-200 hover:bg-slate-700"
              >
                <Crosshair className="h-3 w-3" />
                <span>3D</span>
              </button>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-white/10 px-4 py-3">
          {wrongStations.length > 0 && (
            <button
              type="button"
              onClick={() =>
                startBellExam(wrongStations, {
                  poolType: 'weak_spots',
                  stationCount: 20,
                  durationSec: bellExam.durationSec,
                  strictLatin: bellExam.strictLatin,
                  soundEnabled: bellExam.soundEnabled,
                })
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Yanlışlarla Tekrar Başla ({wrongStations.length})</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => closeBellExam(true)}
            className="rounded-xl border border-white/15 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800"
          >
            Atlasa Dön
          </button>
        </div>
      </div>
    </div>
  );
}
