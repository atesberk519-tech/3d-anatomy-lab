import { FlipHorizontal2, Eye, EyeOff, Scissors } from 'lucide-react';
import { useViewerStore } from '../../store/useViewerStore';
import type { ClippingAxis } from '../../types/anatomy';

const AXIS_RANGES: Record<ClippingAxis, { label: string; min: number; max: number; step: number }> = {
  axial: { label: 'Aksiyel (Y)', min: 0.0, max: 1.72, step: 0.01 },
  sagittal: { label: 'Sagittal (X)', min: -0.35, max: 0.35, step: 0.005 },
  coronal: { label: 'Koronal (Z)', min: -0.16, max: 0.16, step: 0.005 },
};

const PRESETS: Array<{ label: string; axis: ClippingAxis; pos: number; flipped?: boolean }> = [
  { label: 'Yarım Vücut', axis: 'sagittal', pos: 0.0 },
  { label: 'Toraks / Omuz', axis: 'axial', pos: 1.32 },
  { label: 'Ön Kol Ortası', axis: 'axial', pos: 0.98 },
  { label: 'Uyluk Ortası', axis: 'axial', pos: 0.66 },
  { label: 'Bacak Ortası', axis: 'axial', pos: 0.28 },
];

export function ClippingControls() {
  const clippingEnabled = useViewerStore((s) => s.clippingEnabled);
  const clippingAxis = useViewerStore((s) => s.clippingAxis);
  const clippingPosition = useViewerStore((s) => s.clippingPosition);
  const clippingFlipped = useViewerStore((s) => s.clippingFlipped);
  const showClippingGuide = useViewerStore((s) => s.showClippingGuide);

  const setClippingEnabled = useViewerStore((s) => s.setClippingEnabled);
  const setClippingAxis = useViewerStore((s) => s.setClippingAxis);
  const setClippingPosition = useViewerStore((s) => s.setClippingPosition);
  const toggleClippingFlipped = useViewerStore((s) => s.toggleClippingFlipped);
  const toggleShowClippingGuide = useViewerStore((s) => s.toggleShowClippingGuide);
  const applyClippingPreset = useViewerStore((s) => s.applyClippingPreset);

  const range = AXIS_RANGES[clippingAxis];

  return (
    <div className="space-y-2 rounded-xl border border-sky-500/25 bg-slate-900/75 p-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-sky-200">
          <Scissors className="h-3.5 w-3.5 text-sky-400" />
          <span>Canlı 3D Kesit</span>
        </div>
        <button
          type="button"
          onClick={() => setClippingEnabled(!clippingEnabled)}
          aria-pressed={clippingEnabled}
          className={`rounded-lg border px-2 py-0.5 text-[10px] font-semibold transition-colors ${
            clippingEnabled
              ? 'border-sky-400 bg-sky-500 text-slate-950'
              : 'border-white/10 bg-slate-800 text-slate-300 hover:bg-slate-700'
          }`}
        >
          {clippingEnabled ? 'Açık' : 'Kapalı'}
        </button>
      </div>

      {/* 3 Eksen Hapı */}
      <div className="grid grid-cols-3 gap-1">
        {(Object.keys(AXIS_RANGES) as ClippingAxis[]).map((axis) => {
          const active = clippingAxis === axis;
          return (
            <button
              key={axis}
              type="button"
              onClick={() => {
                if (!clippingEnabled) setClippingEnabled(true);
                setClippingAxis(axis);
              }}
              className={`rounded-lg border py-1 text-[10px] font-medium transition-colors ${
                active && clippingEnabled
                  ? 'border-sky-400 bg-sky-600/30 text-sky-100'
                  : 'border-white/10 bg-slate-950/60 text-slate-400 hover:text-slate-100'
              }`}
            >
              {AXIS_RANGES[axis].label}
            </button>
          );
        })}
      </div>

      {clippingEnabled && (
        <>
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[10px] text-slate-400">
              <span>Konum ({clippingAxis === 'axial' ? 'Y' : clippingAxis === 'sagittal' ? 'X' : 'Z'})</span>
              <span className="font-mono text-sky-300">{clippingPosition.toFixed(2)} m</span>
            </div>
            <input
              type="range"
              min={range.min}
              max={range.max}
              step={range.step}
              value={clippingPosition}
              onChange={(e) => setClippingPosition(Number.parseFloat(e.target.value))}
              className="h-1.5 w-full cursor-pointer accent-sky-400"
            />
          </div>

          <div className="grid grid-cols-2 gap-1">
            <button
              type="button"
              onClick={toggleClippingFlipped}
              aria-pressed={clippingFlipped}
              className={`inline-flex items-center justify-center gap-1 rounded-lg border py-1 text-[10px] font-medium transition-colors ${
                clippingFlipped
                  ? 'border-amber-400/60 bg-amber-500/20 text-amber-200'
                  : 'border-white/10 bg-slate-950/60 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <FlipHorizontal2 className="h-3 w-3" />
              <span>Yönü Çevir</span>
            </button>
            <button
              type="button"
              onClick={toggleShowClippingGuide}
              aria-pressed={showClippingGuide}
              className={`inline-flex items-center justify-center gap-1 rounded-lg border py-1 text-[10px] font-medium transition-colors ${
                showClippingGuide
                  ? 'border-sky-400/50 bg-sky-500/15 text-sky-200'
                  : 'border-white/10 bg-slate-950/60 text-slate-400 hover:bg-slate-800'
              }`}
            >
              {showClippingGuide ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
              <span>Kılavuz</span>
            </button>
          </div>
        </>
      )}

      {/* 5 Hızlı FTR Kesit Ön Ayarı */}
      <div className="flex flex-wrap gap-1 pt-0.5">
        {PRESETS.map((p) => {
          const isCurrent =
            clippingEnabled &&
            clippingAxis === p.axis &&
            Math.abs(clippingPosition - p.pos) < 0.015;
          return (
            <button
              key={p.label}
              type="button"
              onClick={() => applyClippingPreset(p.axis, p.pos, p.flipped ?? false)}
              className={`rounded-md border px-1.5 py-0.5 text-[9.5px] font-medium transition-colors ${
                isCurrent
                  ? 'border-sky-400 bg-sky-500/30 text-sky-100'
                  : 'border-white/10 bg-slate-950/70 text-slate-300 hover:border-sky-400/40 hover:text-white'
              }`}
            >
              {p.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
