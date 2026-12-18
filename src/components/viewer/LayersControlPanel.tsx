import { Layers, Loader2 } from 'lucide-react';
import { useViewerStore } from '../../store/useViewerStore';
import type { LayerPreset } from '../../types/anatomy';

interface LayersControlPanelProps {
  compact?: boolean;
}

export function LayersControlPanel({ compact = false }: LayersControlPanelProps) {
  const showSkeleton = useViewerStore((s) => s.showSkeleton);
  const showMuscles = useViewerStore((s) => s.showMuscles);
  const musclesStatus = useViewerStore((s) => s.musclesStatus);
  const musclesLoadProgress = useViewerStore((s) => s.musclesLoadProgress);
  const skeletonOpacity = useViewerStore((s) => s.skeletonOpacity);
  const musclesOpacity = useViewerStore((s) => s.musclesOpacity);
  const showFascia = useViewerStore((s) => s.showFascia);

  const applyLayerPreset = useViewerStore((s) => s.applyLayerPreset);
  const setShowSkeleton = useViewerStore((s) => s.setShowSkeleton);
  const setShowMuscles = useViewerStore((s) => s.setShowMuscles);
  const setSkeletonOpacity = useViewerStore((s) => s.setSkeletonOpacity);
  const setMusclesOpacity = useViewerStore((s) => s.setMusclesOpacity);
  const toggleFascia = useViewerStore((s) => s.toggleFascia);

  const activePreset: LayerPreset | null =
    showSkeleton && !showMuscles
      ? 'skeleton_only'
      : showSkeleton && showMuscles
        ? 'skeleton_and_muscles'
        : !showSkeleton && showMuscles
          ? 'muscles_only'
          : null;

  const isMusclesLoading =
    musclesStatus === 'checking' || musclesStatus === 'loading';

  const presets: Array<{ id: LayerPreset; label: string }> = [
    { id: 'skeleton_only', label: 'Sadece İskelet' },
    { id: 'skeleton_and_muscles', label: 'İskelet + Kas' },
    { id: 'muscles_only', label: 'Sadece Kaslar' },
  ];

  return (
    <div className={compact ? 'space-y-2.5' : 'space-y-3'}>
      {/* Hızlı Görünüm Ön Ayarları */}
      <div>
        <p className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-300">
          <Layers className="h-3.5 w-3.5 text-sky-400" />
          <span>Hızlı Katman Görünümü</span>
        </p>
        <div className="mt-1.5 grid grid-cols-3 gap-1">
          {presets.map((preset) => {
            const active = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyLayerPreset(preset.id)}
                aria-pressed={active}
                className={`min-h-8 rounded-lg border px-1.5 py-1 text-[11px] font-medium transition-colors ${
                  active
                    ? 'border-sky-500 bg-sky-600 text-white'
                    : 'border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* İskelet Sistemi Katmanı */}
      <div className="rounded-xl border border-slate-800/90 bg-slate-950/60 p-2.5">
        <div className="flex items-center justify-between gap-2">
          <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-200">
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
      <div className="rounded-xl border border-slate-800/90 bg-slate-950/60 p-2.5">
        <div className="flex items-center justify-between gap-2">
          <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-200">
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

        {/* Fasya ve Kılıfları Göster / Gizle */}
        <label className="mt-2.5 flex cursor-pointer items-center justify-between gap-2 border-t border-slate-800/80 pt-2 text-[11px] text-slate-300">
          <span>Fasyalar, Bursalar ve Kılıflar</span>
          <span className="inline-flex items-center gap-1.5">
            <span className={showFascia ? 'text-amber-300' : 'text-slate-500'}>
              {showFascia ? 'Görünür' : 'Gizli'}
            </span>
            <input
              type="checkbox"
              checked={showFascia}
              onChange={toggleFascia}
              className="h-4 w-4 accent-amber-500"
            />
          </span>
        </label>
      </div>
    </div>
  );
}
