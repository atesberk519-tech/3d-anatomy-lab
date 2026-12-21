import { Compass, Crosshair, Layers, Loader2, MapPin } from 'lucide-react';
import { getKeyPalpationLandmarks } from '../../data/landmarks';
import { REGION_FOCUS_OPTIONS } from '../../data/regionFocus';
import { useViewerStore } from '../../store/useViewerStore';
import type { AnatomicalPlanesState, LayerPreset } from '../../types/anatomy';

interface LayersControlPanelProps {
  compact?: boolean;
}

export function LayersControlPanel({ compact = false }: LayersControlPanelProps) {
  const showSkeleton = useViewerStore((s) => s.showSkeleton);
  const showMuscles = useViewerStore((s) => s.showMuscles);
  const showInsertions = useViewerStore((s) => s.showInsertions);
  const showAllInsertions = useViewerStore((s) => s.showAllInsertions);
  const showJoints = useViewerStore((s) => s.showJoints);
  const showNerves = useViewerStore((s) => s.showNerves);
  const showVascular = useViewerStore((s) => s.showVascular);
  const showArteries = useViewerStore((s) => s.showArteries);
  const showVeins = useViewerStore((s) => s.showVeins);
  const showHeart = useViewerStore((s) => s.showHeart);
  const vascularStatus = useViewerStore((s) => s.vascularStatus);
  const vascularLoadProgress = useViewerStore((s) => s.vascularLoadProgress);
  const vascularOpacity = useViewerStore((s) => s.vascularOpacity);

  const musclesStatus = useViewerStore((s) => s.musclesStatus);
  const musclesLoadProgress = useViewerStore((s) => s.musclesLoadProgress);
  const insertionsStatus = useViewerStore((s) => s.insertionsStatus);
  const insertionsLoadProgress = useViewerStore((s) => s.insertionsLoadProgress);
  const jointsStatus = useViewerStore((s) => s.jointsStatus);
  const jointsLoadProgress = useViewerStore((s) => s.jointsLoadProgress);
  const nervesStatus = useViewerStore((s) => s.nervesStatus);
  const nervesLoadProgress = useViewerStore((s) => s.nervesLoadProgress);

  const skeletonOpacity = useViewerStore((s) => s.skeletonOpacity);
  const musclesOpacity = useViewerStore((s) => s.musclesOpacity);
  const jointsOpacity = useViewerStore((s) => s.jointsOpacity);
  const nervesOpacity = useViewerStore((s) => s.nervesOpacity);
  const showFascia = useViewerStore((s) => s.showFascia);
  const palpationMode = useViewerStore((s) => s.palpationMode);
  const planes = useViewerStore((s) => s.planes);
  const activeRegionFocus = useViewerStore((s) => s.activeRegionFocus);
  const landmarks = useViewerStore((s) => s.landmarks);
  const hiddenMeshNames = useViewerStore((s) => s.hiddenMeshNames);
  const selectedSystem = useViewerStore((s) => s.selectedSystem);
  const selectedMuscleId = useViewerStore((s) => s.selectedMuscleId);

  const applyLayerPreset = useViewerStore((s) => s.applyLayerPreset);
  const setShowSkeleton = useViewerStore((s) => s.setShowSkeleton);
  const setShowMuscles = useViewerStore((s) => s.setShowMuscles);
  const setShowInsertions = useViewerStore((s) => s.setShowInsertions);
  const setShowAllInsertions = useViewerStore((s) => s.setShowAllInsertions);
  const setShowJoints = useViewerStore((s) => s.setShowJoints);
  const setShowNerves = useViewerStore((s) => s.setShowNerves);
  const setShowVascular = useViewerStore((s) => s.setShowVascular);
  const setVascularOpacity = useViewerStore((s) => s.setVascularOpacity);
  const toggleShowArteries = useViewerStore((s) => s.toggleShowArteries);
  const toggleShowVeins = useViewerStore((s) => s.toggleShowVeins);
  const toggleShowHeart = useViewerStore((s) => s.toggleShowHeart);
  const setSkeletonOpacity = useViewerStore((s) => s.setSkeletonOpacity);
  const setMusclesOpacity = useViewerStore((s) => s.setMusclesOpacity);
  const setJointsOpacity = useViewerStore((s) => s.setJointsOpacity);
  const setNervesOpacity = useViewerStore((s) => s.setNervesOpacity);
  const toggleFascia = useViewerStore((s) => s.toggleFascia);
  const togglePalpationMode = useViewerStore((s) => s.togglePalpationMode);
  const togglePlane = useViewerStore((s) => s.togglePlane);
  const setActiveRegionFocus = useViewerStore((s) => s.setActiveRegionFocus);

  const activePreset: LayerPreset | null =
    showSkeleton && !showMuscles && !showInsertions && !showJoints && !showNerves
      ? 'skeleton_only'
      : showSkeleton && showMuscles && !showInsertions && !showJoints && !showNerves
        ? 'skeleton_and_muscles'
        : showSkeleton && !showMuscles && !showInsertions && showJoints && !showNerves
          ? 'joints_view'
          : showSkeleton && !showMuscles && !showInsertions && !showJoints && showNerves
            ? 'nerves_view'
            : showSkeleton && !showMuscles && showInsertions && !showJoints && !showNerves
              ? 'insertions_view'
              : !showSkeleton && showMuscles && !showInsertions && !showJoints && !showNerves
                ? 'muscles_only'
                : null;

  const isMusclesLoading =
    musclesStatus === 'checking' || musclesStatus === 'loading';
  const isInsertionsLoading =
    insertionsStatus === 'checking' || insertionsStatus === 'loading';
  const isJointsLoading =
    jointsStatus === 'checking' || jointsStatus === 'loading';
  const isNervesLoading =
    nervesStatus === 'checking' || nervesStatus === 'loading';
  const isVascularLoading =
    vascularStatus === 'checking' || vascularStatus === 'loading';

  const palpationCount =
    landmarks.length > 0
      ? getKeyPalpationLandmarks(landmarks, hiddenMeshNames).length
      : 0;

  const presets: Array<{ id: LayerPreset; label: string }> = [
    { id: 'skeleton_only', label: 'İskelet' },
    { id: 'skeleton_and_muscles', label: 'İskelet + Kas' },
    { id: 'joints_view', label: 'Bağ & Eklem' },
    { id: 'nerves_view', label: 'Sinir & İskelet' },
    { id: 'insertions_view', label: 'Tutunma İzleri' },
    { id: 'muscles_only', label: 'Sadece Kas' },
  ];

  const planeChips: Array<{
    id: keyof AnatomicalPlanesState;
    label: string;
    activeClass: string;
  }> = [
    {
      id: 'sagittal',
      label: 'Sagittal',
      activeClass: 'border-sky-400/70 bg-sky-500/20 text-sky-100',
    },
    {
      id: 'frontal',
      label: 'Frontal',
      activeClass: 'border-emerald-400/70 bg-emerald-500/20 text-emerald-100',
    },
    {
      id: 'transverse',
      label: 'Transvers',
      activeClass: 'border-amber-400/70 bg-amber-500/20 text-amber-100',
    },
    {
      id: 'axes',
      label: 'Eksenler',
      activeClass: 'border-indigo-400/70 bg-indigo-500/20 text-indigo-100',
    },
  ];

  return (
    <div className={compact ? 'space-y-2.5' : 'space-y-3'}>
      {/* Tek Tıkla Bölgesel Odak Modu */}
      <div>
        <p className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-300">
          <Crosshair className="h-3.5 w-3.5 text-sky-400" />
          <span>Bölgesel Odak</span>
        </p>
        <div className="mt-1.5 grid grid-cols-2 gap-1">
          {REGION_FOCUS_OPTIONS.map((opt) => {
            const active = activeRegionFocus === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setActiveRegionFocus(opt.id)}
                aria-pressed={active}
                className={`min-h-7 rounded-lg border px-2 py-1 text-[11px] font-medium transition-colors ${
                  active
                    ? 'border-sky-400/75 bg-sky-500/20 text-sky-100'
                    : 'border-white/10 bg-slate-900/80 text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                {opt.shortLabelTr}
              </button>
            );
          })}
        </div>
      </div>

      {/* Hızlı Görünüm Ön Ayarları */}
      <div>
        <p className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-300">
          <Layers className="h-3.5 w-3.5 text-sky-400" />
          <span>Hızlı Görünüm</span>
        </p>
        <div className="mt-1.5 grid grid-cols-2 gap-1.5">
          {presets.map((preset) => {
            const active = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyLayerPreset(preset.id)}
                aria-pressed={active}
                className={`min-h-8 rounded-xl border px-2 py-1 text-[11px] font-medium transition-colors ${
                  active
                    ? 'border-sky-400/70 bg-sky-500/20 text-sky-100'
                    : 'border-white/10 bg-slate-900/80 text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* İskelet Sistemi Katmanı */}
      <div className="rounded-xl border border-white/10 bg-slate-900/70 p-2.5">
        <div className="flex items-center justify-between gap-2">
          <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-100">
            <input
              type="checkbox"
              checked={showSkeleton}
              onChange={(e) => setShowSkeleton(e.target.checked)}
              className="h-4 w-4 accent-sky-500"
            />
            <span>İskelet Sistemi</span>
          </label>
          <span className="font-mono text-[11px] text-sky-300">
            %{skeletonOpacity}
          </span>
        </div>
        <input
          type="range"
          min={15}
          max={100}
          step={5}
          disabled={!showSkeleton}
          value={skeletonOpacity}
          onChange={(e) => setSkeletonOpacity(Number(e.target.value))}
          aria-label="İskelet saydamlığı"
          className="mt-2 h-1.5 w-full cursor-pointer accent-sky-500 disabled:cursor-not-allowed disabled:opacity-40"
        />
      </div>

      {/* Kas Sistemi Katmanı */}
      <div className="rounded-xl border border-white/10 bg-slate-900/70 p-2.5">
        <div className="flex items-center justify-between gap-2">
          <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-100">
            <input
              type="checkbox"
              checked={showMuscles}
              onChange={(e) => setShowMuscles(e.target.checked)}
              className="h-4 w-4 accent-rose-500"
            />
            <span>Kas Sistemi</span>
            {isMusclesLoading && (
              <span className="inline-flex items-center gap-1 rounded bg-sky-500/20 px-1.5 py-0.5 text-[10px] text-sky-200">
                <Loader2 className="h-3 w-3 animate-spin" />%{musclesLoadProgress}
              </span>
            )}
          </label>
          <span className="font-mono text-[11px] text-rose-300">
            %{musclesOpacity}
          </span>
        </div>
        <input
          type="range"
          min={15}
          max={100}
          step={5}
          disabled={!showMuscles}
          value={musclesOpacity}
          onChange={(e) => setMusclesOpacity(Number(e.target.value))}
          aria-label="Kas sistemi saydamlığı"
          className="mt-2 h-1.5 w-full cursor-pointer accent-rose-500 disabled:cursor-not-allowed disabled:opacity-40"
        />

        <label className="mt-2.5 flex cursor-pointer items-center justify-between gap-2 border-t border-white/10 pt-2 text-[11px] text-slate-300">
          <span>Fasyaları Gizle</span>
          <input
            type="checkbox"
            checked={!showFascia}
            onChange={toggleFascia}
            className="h-4 w-4 accent-sky-500"
          />
        </label>
      </div>

      {/* Eklemler ve Bağlar Katmanı */}
      <div className="rounded-xl border border-white/10 bg-slate-900/70 p-2.5">
        <div className="flex items-center justify-between gap-2">
          <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-100">
            <input
              type="checkbox"
              checked={showJoints}
              onChange={(e) => setShowJoints(e.target.checked)}
              className="h-4 w-4 accent-teal-500"
            />
            <span>Eklemler ve Bağlar</span>
            {isJointsLoading && (
              <span className="inline-flex items-center gap-1 rounded bg-sky-500/20 px-1.5 py-0.5 text-[10px] text-sky-200">
                <Loader2 className="h-3 w-3 animate-spin" />%{jointsLoadProgress}
              </span>
            )}
          </label>
          <span className="font-mono text-[11px] text-teal-300">
            %{jointsOpacity}
          </span>
        </div>
        <input
          type="range"
          min={15}
          max={100}
          step={5}
          disabled={!showJoints}
          value={jointsOpacity}
          onChange={(e) => setJointsOpacity(Number(e.target.value))}
          aria-label="Eklemler ve bağlar saydamlığı"
          className="mt-2 h-1.5 w-full cursor-pointer accent-teal-500 disabled:cursor-not-allowed disabled:opacity-40"
        />
        {(jointsStatus === 'missing' || jointsStatus === 'error') && (
          <p className="mt-1.5 text-[10px] text-amber-300">
            joints.glb bulunamadı veya yüklenemedi.
          </p>
        )}
      </div>

      {/* Periferik Sinir Sistemi ve Omurilik Katmanı */}
      <div className="rounded-xl border border-white/10 bg-slate-900/70 p-2.5">
        <div className="flex items-center justify-between gap-2">
          <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-100">
            <input
              type="checkbox"
              checked={showNerves}
              onChange={(e) => setShowNerves(e.target.checked)}
              className="h-4 w-4 accent-amber-400"
            />
            <span>Sinir Sistemi</span>
            {isNervesLoading && (
              <span className="inline-flex items-center gap-1 rounded bg-sky-500/20 px-1.5 py-0.5 text-[10px] text-sky-200">
                <Loader2 className="h-3 w-3 animate-spin" />%{nervesLoadProgress}
              </span>
            )}
          </label>
          <span className="font-mono text-[11px] text-amber-300">
            %{nervesOpacity}
          </span>
        </div>
        <input
          type="range"
          min={15}
          max={100}
          step={5}
          disabled={!showNerves}
          value={nervesOpacity}
          onChange={(e) => setNervesOpacity(Number(e.target.value))}
          aria-label="Sinir sistemi saydamlığı"
          className="mt-2 h-1.5 w-full cursor-pointer accent-amber-400 disabled:cursor-not-allowed disabled:opacity-40"
        />
        {(nervesStatus === 'missing' || nervesStatus === 'error') && (
          <p className="mt-1.5 text-[10px] text-amber-300">
            nerves.glb bulunamadı veya yüklenemedi.
          </p>
        )}
      </div>

      {/* 6. Katman: Damar Sistemi (vascular.glb — lazy load) */}
      <div className="rounded-xl border border-white/10 bg-slate-900/70 p-2.5">
        <div className="flex items-center justify-between gap-2">
          <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-100">
            <input
              type="checkbox"
              checked={showVascular}
              onChange={(e) => setShowVascular(e.target.checked)}
              className="h-4 w-4 accent-red-500"
            />
            <span>Damar Sistemi</span>
            {isVascularLoading && (
              <span className="inline-flex items-center gap-1 rounded bg-red-500/20 px-1.5 py-0.5 text-[10px] text-red-200">
                <Loader2 className="h-3 w-3 animate-spin" />%
                {Math.round(vascularLoadProgress)}
              </span>
            )}
          </label>
          <span className="font-mono text-[11px] text-red-300">
            %{vascularOpacity}
          </span>
        </div>
        <input
          type="range"
          min={15}
          max={100}
          step={5}
          disabled={!showVascular}
          value={vascularOpacity}
          onChange={(e) => setVascularOpacity(Number(e.target.value))}
          aria-label="Damar sistemi saydamlığı"
          className="mt-2 h-1.5 w-full cursor-pointer accent-red-500 disabled:cursor-not-allowed disabled:opacity-40"
        />
        {showVascular && (
          <div className="mt-2 grid grid-cols-3 gap-1">
            <button
              type="button"
              onClick={toggleShowArteries}
              aria-pressed={showArteries}
              className={`rounded-lg border py-1 text-[10px] font-medium transition-colors ${
                showArteries
                  ? 'border-red-500/60 bg-red-600/25 text-red-100'
                  : 'border-white/10 bg-slate-950/60 text-slate-500'
              }`}
            >
              Arterler
            </button>
            <button
              type="button"
              onClick={toggleShowVeins}
              aria-pressed={showVeins}
              className={`rounded-lg border py-1 text-[10px] font-medium transition-colors ${
                showVeins
                  ? 'border-blue-500/60 bg-blue-600/25 text-blue-100'
                  : 'border-white/10 bg-slate-950/60 text-slate-500'
              }`}
            >
              Venler
            </button>
            <button
              type="button"
              onClick={toggleShowHeart}
              aria-pressed={showHeart}
              className={`rounded-lg border py-1 text-[10px] font-medium transition-colors ${
                showHeart
                  ? 'border-rose-500/60 bg-rose-700/30 text-rose-100'
                  : 'border-white/10 bg-slate-950/60 text-slate-500'
              }`}
            >
              Kalp
            </button>
          </div>
        )}
        {(vascularStatus === 'missing' || vascularStatus === 'error') && (
          <p className="mt-1.5 text-[10px] text-amber-300">
            vascular.glb bulunamadı veya yüklenemedi.
          </p>
        )}
      </div>

      {/* Origo / Insertio Tutunma İzleri */}
      <div className="rounded-xl border border-white/10 bg-slate-900/70 p-2.5">
        <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-100">
          <input
            type="checkbox"
            checked={showInsertions}
            onChange={(e) => setShowInsertions(e.target.checked)}
            className="h-4 w-4 accent-sky-500"
          />
          <span>Origo / Insertio İzleri</span>
          {isInsertionsLoading && (
            <span className="inline-flex items-center gap-1 rounded bg-sky-500/20 px-1.5 py-0.5 text-[10px] text-sky-200">
              <Loader2 className="h-3 w-3 animate-spin" />%
              {insertionsLoadProgress}
            </span>
          )}
        </label>
        <div className="mt-1.5 flex items-center gap-3 text-[11px] text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-red-500" />
            Origo
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-blue-500" />
            Insertio
          </span>
        </div>

        {showInsertions && selectedSystem === 'muscle' && selectedMuscleId && (
          <label className="mt-2 flex cursor-pointer items-center justify-between gap-2 border-t border-white/10 pt-2 text-[11px] text-slate-300">
            <span>Tüm iskelet izlerini göster</span>
            <input
              type="checkbox"
              checked={showAllInsertions}
              onChange={(e) => setShowAllInsertions(e.target.checked)}
              className="h-4 w-4 accent-sky-500"
            />
          </label>
        )}
      </div>

      {/* Anatomik Düzlemler ve Hareket Eksenleri */}
      <div className="rounded-xl border border-white/10 bg-slate-900/70 p-2.5">
        <p className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-200">
          <Compass className="h-3.5 w-3.5 text-sky-400" />
          <span>Anatomik Düzlemler &amp; Eksenler</span>
        </p>
        <div className="mt-2 grid grid-cols-2 gap-1.5">
          {planeChips.map((chip) => {
            const active = planes[chip.id];
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => togglePlane(chip.id)}
                aria-pressed={active}
                className={`min-h-8 rounded-lg border px-2 text-[11px] font-medium transition-colors ${
                  active
                    ? chip.activeClass
                    : 'border-white/10 bg-slate-950/70 text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* FTR Palpasyon Noktaları (Tüm İskelet) */}
      {palpationCount > 0 && (
        <div className="rounded-xl border border-white/10 bg-slate-900/70 p-2.5">
          <label
            className={`flex items-center justify-between gap-2 text-xs font-medium ${
              showSkeleton
                ? 'cursor-pointer text-slate-100'
                : 'cursor-not-allowed text-slate-500'
            }`}
          >
            <span className="flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5 text-sky-400" />
              <span>FTR Palpasyon Noktaları</span>
            </span>
            <input
              type="checkbox"
              disabled={!showSkeleton}
              checked={palpationMode && showSkeleton}
              onChange={togglePalpationMode}
              className="h-4 w-4 accent-sky-500 disabled:opacity-40"
            />
          </label>
          <p className="mt-1 text-[11px] text-slate-400">
            Tüm iskeletteki {palpationCount} temel palpasyon noktası.
          </p>
        </div>
      )}
    </div>
  );
}
