import { Layers, Loader2, MapPin } from 'lucide-react';
import { getKeyPalpationLandmarks } from '../../data/landmarks';
import { useViewerStore } from '../../store/useViewerStore';
import type { LayerPreset } from '../../types/anatomy';

interface LayersControlPanelProps {
  compact?: boolean;
}

export function LayersControlPanel({ compact = false }: LayersControlPanelProps) {
  const showSkeleton = useViewerStore((s) => s.showSkeleton);
  const showMuscles = useViewerStore((s) => s.showMuscles);
  const showInsertions = useViewerStore((s) => s.showInsertions);
  const showAllInsertions = useViewerStore((s) => s.showAllInsertions);
  const musclesStatus = useViewerStore((s) => s.musclesStatus);
  const musclesLoadProgress = useViewerStore((s) => s.musclesLoadProgress);
  const insertionsStatus = useViewerStore((s) => s.insertionsStatus);
  const insertionsLoadProgress = useViewerStore((s) => s.insertionsLoadProgress);
  const skeletonOpacity = useViewerStore((s) => s.skeletonOpacity);
  const musclesOpacity = useViewerStore((s) => s.musclesOpacity);
  const showFascia = useViewerStore((s) => s.showFascia);
  const palpationMode = useViewerStore((s) => s.palpationMode);
  const landmarks = useViewerStore((s) => s.landmarks);
  const hiddenMeshNames = useViewerStore((s) => s.hiddenMeshNames);
  const selectedSystem = useViewerStore((s) => s.selectedSystem);
  const selectedMuscleId = useViewerStore((s) => s.selectedMuscleId);

  const applyLayerPreset = useViewerStore((s) => s.applyLayerPreset);
  const setShowSkeleton = useViewerStore((s) => s.setShowSkeleton);
  const setShowMuscles = useViewerStore((s) => s.setShowMuscles);
  const setShowInsertions = useViewerStore((s) => s.setShowInsertions);
  const setShowAllInsertions = useViewerStore((s) => s.setShowAllInsertions);
  const setSkeletonOpacity = useViewerStore((s) => s.setSkeletonOpacity);
  const setMusclesOpacity = useViewerStore((s) => s.setMusclesOpacity);
  const toggleFascia = useViewerStore((s) => s.toggleFascia);
  const togglePalpationMode = useViewerStore((s) => s.togglePalpationMode);

  const activePreset: LayerPreset | null =
    showSkeleton && !showMuscles && !showInsertions
      ? 'skeleton_only'
      : showSkeleton && showMuscles && !showInsertions
        ? 'skeleton_and_muscles'
        : showSkeleton && !showMuscles && showInsertions
          ? 'insertions_view'
          : !showSkeleton && showMuscles && !showInsertions
            ? 'muscles_only'
            : null;

  const isMusclesLoading =
    musclesStatus === 'checking' || musclesStatus === 'loading';
  const isInsertionsLoading =
    insertionsStatus === 'checking' || insertionsStatus === 'loading';

  const palpationCount =
    landmarks.length > 0
      ? getKeyPalpationLandmarks(landmarks, hiddenMeshNames).length
      : 0;

  const presets: Array<{ id: LayerPreset; label: string }> = [
    { id: 'skeleton_only', label: 'İskelet' },
    { id: 'skeleton_and_muscles', label: 'İskelet + Kas' },
    { id: 'insertions_view', label: 'Tutunma İzleri' },
    { id: 'muscles_only', label: 'Sadece Kas' },
  ];

  return (
    <div className={compact ? 'space-y-2.5' : 'space-y-3'}>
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

        {/* Alt satır: Fasyaları Gizle */}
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

      {/* Origo / Insertio Tutunma İzleri Katmanı */}
      <div className="rounded-xl border border-white/10 bg-slate-900/70 p-2.5">
        <div className="flex items-center justify-between gap-2">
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
        </div>
        <div className="mt-1.5 flex items-center gap-3 text-[11px] text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-red-500" />
            Origo (Başlangıç)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-blue-500" />
            Insertio (Sonlanma)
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
            Tüm iskeletteki {palpationCount} temel palpasyon noktasını gösterir.
          </p>
        </div>
      )}
    </div>
  );
}
