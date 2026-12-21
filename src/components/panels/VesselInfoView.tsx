import { ChevronDown, ChevronUp, HeartPulse, Sparkles, X } from 'lucide-react';
import { VESSELS_BY_ID, VESSEL_CATEGORY_LABELS } from '../../data/vessels';
import { useViewerStore } from '../../store/useViewerStore';
import { useAITeacherStore } from '../../store/useAITeacherStore';
import { PronounceButton } from '../PronounceButton';
import { CompartmentBreadcrumb } from './CompartmentBreadcrumb';

interface VesselInfoViewProps {
  variant: 'sheet' | 'sidebar';
}

export function VesselInfoView({ variant }: VesselInfoViewProps) {
  const selectedVesselId = useViewerStore((s) => s.selectedVesselId);
  const selectedVesselCategory = useViewerStore((s) => s.selectedVesselCategory);
  const selectedMeshName = useViewerStore((s) => s.selectedMeshName);
  const selectedPartLabel = useViewerStore((s) => s.selectedPartLabel);
  const selectedSide = useViewerStore((s) => s.selectedSide);
  const sheetState = useViewerStore((s) => s.sheetState);
  const setSheetState = useViewerStore((s) => s.setSheetState);
  const clearSelection = useViewerStore((s) => s.clearSelection);
  const setAICollapsed = useAITeacherStore((s) => s.setCollapsed);

  const vessel = selectedVesselId ? VESSELS_BY_ID[selectedVesselId] : null;
  const category = vessel?.category ?? selectedVesselCategory ?? 'artery';
  const catLabel = VESSEL_CATEGORY_LABELS[category];
  const titleTr = vessel?.nameTr ?? selectedPartLabel ?? selectedMeshName ?? 'Damar Yapısı';
  const nameLa = vessel?.nameLa ?? selectedPartLabel ?? selectedMeshName ?? '';
  const sideLabel =
    selectedSide === 'left'
      ? 'Sol'
      : selectedSide === 'right'
        ? 'Sağ'
        : null;

  const badgeClass =
    category === 'heart'
      ? 'border-rose-400/50 bg-rose-600/20 text-rose-200'
      : category === 'vein'
        ? 'border-blue-400/50 bg-blue-600/20 text-blue-200'
        : 'border-red-400/50 bg-red-600/20 text-red-200';

  const isSheet = variant === 'sheet';

  if (isSheet && sheetState === 'minimized') {
    return (
      <section
        aria-label="Damar bilgi şeridi"
        className="fixed inset-x-0 bottom-0 z-30 mx-auto flex w-full max-w-2xl items-center justify-between gap-2 rounded-t-2xl border-x border-t border-slate-700/85 bg-slate-950/98 px-3 py-2.5 text-slate-100 shadow-2xl backdrop-blur-md"
        style={{ paddingBottom: 'calc(0.5rem + env(safe-area-inset-bottom))' }}
      >
        <button
          type="button"
          onClick={() => setSheetState('half')}
          className="min-w-0 flex-1 text-left"
        >
          <p className="truncate text-xs font-semibold text-slate-50">{titleTr}</p>
          <p className="truncate text-[10.5px] text-slate-400">
            {catLabel}
            {sideLabel ? ` · ${sideLabel}` : ''}
            {nameLa && nameLa !== titleTr ? ` · ${nameLa}` : ''}
          </p>
        </button>
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => setSheetState('half')}
            aria-label="Bilgiyi aç"
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-red-500/40 bg-red-500/15 text-red-200"
          >
            <ChevronUp className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={clearSelection}
            aria-label="Seçimi temizle"
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-800 bg-slate-900 text-slate-300"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </section>
    );
  }

  const containerClass = isSheet
    ? `fixed inset-x-0 bottom-0 z-30 mx-auto flex w-full max-w-2xl flex-col rounded-t-2xl border-x border-t border-slate-700/85 bg-slate-950/98 text-slate-100 shadow-2xl backdrop-blur-md transition-[height] duration-200 ${
        sheetState === 'full' ? 'h-[88dvh]' : 'h-[45dvh]'
      }`
    : 'z-20 flex h-full w-[336px] shrink-0 flex-col border-l border-slate-800/90 bg-slate-950/98 text-slate-100 xl:w-[368px]';

  return (
    <section
      aria-label="Damar bilgi paneli"
      className={containerClass}
      style={isSheet ? { paddingBottom: 'env(safe-area-inset-bottom)' } : undefined}
    >
      <div className="shrink-0 border-b border-slate-800/90 px-4 pt-3 pb-3">
        {vessel?.compartment && <CompartmentBreadcrumb compartment={vessel.compartment} />}
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <div className="mb-1 flex items-center gap-1.5">
              <span className={`rounded-md border px-1.5 py-0.5 text-[10px] font-semibold ${badgeClass}`}>
                {catLabel}
              </span>
              {sideLabel && (
                <span className="rounded-md border border-white/10 bg-slate-900 px-1.5 py-0.5 text-[10px] font-medium text-slate-300">
                  {sideLabel}
                </span>
              )}
            </div>
            <h2 className="text-base font-semibold leading-snug text-slate-50">{titleTr}</h2>
            {nameLa && (
              <div className="mt-0.5 flex items-center gap-1.5">
                <p className="min-w-0 text-xs italic text-red-300/90">{nameLa}</p>
                <PronounceButton text={nameLa} size="sm" tone="rose" />
              </div>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-1">
            {isSheet && (
              <button
                type="button"
                onClick={() => setSheetState(sheetState === 'full' ? 'half' : 'minimized')}
                aria-label="Paneli küçült"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-800 bg-slate-900 text-slate-300"
              >
                <ChevronDown className="h-4 w-4" />
              </button>
            )}
            <button
              type="button"
              onClick={clearSelection}
              aria-label="Seçimi temizle"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-800 bg-slate-900 text-slate-300 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="panel-scroll min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-3 text-xs leading-relaxed">
        {vessel?.pulsePoint && (
          <div className="rounded-xl border border-red-400/35 bg-red-500/10 p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-red-200">
              <HeartPulse className="h-3.5 w-3.5 text-red-400" />
              <span>Nabız Palpasyon Noktası</span>
            </div>
            <p className="mt-1 text-slate-200">{vessel.pulsePoint}</p>
          </div>
        )}

        <div className="rounded-xl border border-white/10 bg-slate-900/60 p-3">
          <p className="text-[11px] font-semibold text-slate-300">Seyir ve Özet</p>
          <p className="mt-1 text-slate-200">
            {vessel
              ? vessel.summary
              : `${titleTr}, Z-Anatomy kardiyovasküler sistem modelindeki bir ${catLabel.toLowerCase()} dalıdır.`}
          </p>
        </div>

        {vessel?.clinicalNote && (
          <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 p-3">
            <p className="text-[11px] font-semibold text-amber-200">FTR Klinik Önemi</p>
            <p className="mt-1 text-amber-50/95">{vessel.clinicalNote}</p>
          </div>
        )}

        <button
          type="button"
          onClick={() => setAICollapsed(false)}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-sky-400/40 bg-sky-500/15 px-3 py-2 text-xs font-semibold text-sky-100 transition-colors hover:bg-sky-500/25"
        >
          <Sparkles className="h-3.5 w-3.5 text-sky-300" />
          <span>AI Öğretmen ile Anlat</span>
        </button>
      </div>
    </section>
  );
}
