import { useMemo, useState } from 'react';
import {
  Activity,
  ChevronDown,
  ChevronRight,
  Compass,
  Crosshair,
  Zap,
} from 'lucide-react';
import {
  MOVEMENT_TAG_GROUPS,
  TOPOGRAPHIC_REGIONS,
  resolveClinicalEntity,
} from '../../data/topographicRegions';
import { getStructuresByMovement } from '../../utils/anatomyRelations';
import { useViewerStore } from '../../store/useViewerStore';

type ClinicalSubTab = 'movements' | 'regions';

interface ClinicalPanelProps {
  onSelectAction?: () => void;
}

export function ClinicalPanel({ onSelectAction }: ClinicalPanelProps) {
  const [subTab, setSubTab] = useState<ClinicalSubTab>('movements');
  const [expandedGroupId, setExpandedGroupId] = useState<string>('shoulder');

  const activeClinicalMode = useViewerStore((s) => s.activeClinicalMode);
  const isolateMovementMuscles = useViewerStore((s) => s.isolateMovementMuscles);
  const isolateTopographicRegion = useViewerStore(
    (s) => s.isolateTopographicRegion,
  );
  const clearClinicalMode = useViewerStore((s) => s.clearClinicalMode);
  const selectUniversalEntity = useViewerStore((s) => s.selectUniversalEntity);
  const selectMuscleFromList = useViewerStore((s) => s.selectMuscleFromList);
  const selectVesselFromList = useViewerStore((s) => s.selectVesselFromList);

  const activeMovementTag =
    activeClinicalMode?.type === 'movement' ? activeClinicalMode.id : null;
  const activeRegionId =
    activeClinicalMode?.type === 'topographic' ? activeClinicalMode.id : null;

  const activeMovementMuscles = useMemo(
    () => (activeMovementTag ? getStructuresByMovement(activeMovementTag) : []),
    [activeMovementTag],
  );

  return (
    <div className="space-y-2.5 p-1">
      {/* Alt Sekmeler: Hareketler | Geçitler */}
      <div className="grid grid-cols-2 gap-1 rounded-xl border border-white/10 bg-slate-900/90 p-1">
        <button
          type="button"
          onClick={() => setSubTab('movements')}
          className={`inline-flex h-8 items-center justify-center gap-1.5 rounded-lg text-[11px] font-semibold transition-colors ${
            subTab === 'movements'
              ? 'bg-emerald-600 text-white'
              : 'text-slate-400 hover:text-slate-100'
          }`}
        >
          <Activity className="h-3.5 w-3.5" />
          <span>Hareketler</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('regions')}
          className={`inline-flex h-8 items-center justify-center gap-1.5 rounded-lg text-[11px] font-semibold transition-colors ${
            subTab === 'regions'
              ? 'bg-amber-500 text-slate-950'
              : 'text-slate-400 hover:text-slate-100'
          }`}
        >
          <Compass className="h-3.5 w-3.5" />
          <span>Geçitler (10)</span>
        </button>
      </div>

      {/* A) HAREKET İZOLATÖRÜ */}
      {subTab === 'movements' && (
        <div className="space-y-2">
          {activeMovementTag && activeMovementMuscles.length > 0 && (
            <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-2.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-semibold text-emerald-200">
                  {activeMovementTag} ({activeMovementMuscles.length} kas)
                </p>
                <button
                  type="button"
                  onClick={() => clearClinicalMode(true)}
                  className="text-[10.5px] font-medium text-emerald-300 hover:underline"
                >
                  Temizle
                </button>
              </div>
              <div className="mt-2 max-h-48 space-y-1 overflow-y-auto pr-0.5">
                {activeMovementMuscles.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      selectMuscleFromList(m.id);
                      onSelectAction?.();
                    }}
                    className="flex w-full items-center justify-between gap-2 rounded-lg border border-white/10 bg-slate-950/70 px-2.5 py-1.5 text-left transition-colors hover:border-emerald-400/50 hover:bg-slate-900"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-[11px] font-semibold text-slate-100">
                        {m.nameTr}
                      </p>
                      <p className="truncate text-[10px] text-slate-400">
                        {m.innervation}
                      </p>
                    </div>
                    {m.depthLayer && (
                      <span className="shrink-0 rounded border border-white/10 bg-slate-800 px-1.5 py-0.5 text-[9.5px] font-medium text-slate-300">
                        K{m.depthLayer}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {MOVEMENT_TAG_GROUPS.map((group) => {
            const expanded = expandedGroupId === group.id;
            return (
              <div
                key={group.id}
                className="overflow-hidden rounded-xl border border-white/10 bg-slate-900/55"
              >
                <button
                  type="button"
                  onClick={() =>
                    setExpandedGroupId(expanded ? '' : group.id)
                  }
                  className="flex w-full items-center justify-between px-3 py-2 text-left text-xs font-semibold text-slate-200 hover:bg-slate-900"
                >
                  <span>{group.label}</span>
                  {expanded ? (
                    <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                  ) : (
                    <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                  )}
                </button>
                {expanded && (
                  <div className="flex flex-wrap gap-1 border-t border-white/10 p-2">
                    {group.tags.map((tag) => {
                      const count = getStructuresByMovement(tag).length;
                      if (count === 0) return null;
                      const isActive = activeMovementTag === tag;
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => {
                            isolateMovementMuscles(tag);
                            onSelectAction?.();
                          }}
                          className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[10.5px] font-medium transition-colors ${
                            isActive
                              ? 'border-emerald-400 bg-emerald-600 text-white'
                              : 'border-white/10 bg-slate-950/75 text-slate-300 hover:border-emerald-500/50 hover:text-white'
                          }`}
                        >
                          <span>{tag}</span>
                          <span className="text-[9.5px] opacity-75">
                            ({count})
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* B) 10 TOPOGRAFİK GEÇİT & TUZAK BÖLGESİ */}
      {subTab === 'regions' && (
        <div className="space-y-2">
          {TOPOGRAPHIC_REGIONS.map((region) => {
            const isActive = activeRegionId === region.id;
            return (
              <div
                key={region.id}
                className={`rounded-xl border transition-colors ${
                  isActive
                    ? 'border-amber-400/70 bg-amber-500/10'
                    : 'border-white/10 bg-slate-900/55 hover:border-white/20'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    isolateTopographicRegion(region.id);
                    onSelectAction?.();
                  }}
                  className="flex w-full items-start justify-between gap-2 p-2.5 text-left"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <Zap className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                      <p className="truncate text-xs font-semibold text-slate-100">
                        {region.title}
                      </p>
                    </div>
                    <p className="mt-0.5 text-[10.5px] text-slate-400">
                      {region.region} · {region.structureIds.length} yapı
                    </p>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-amber-400/35 bg-amber-500/15 px-2 py-1 text-[10px] font-semibold text-amber-200">
                    <Crosshair className="h-3 w-3" />
                    Odakla
                  </span>
                </button>

                {isActive && (
                  <div className="space-y-2 border-t border-white/10 px-2.5 py-2 text-[11px] text-slate-200">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-amber-300">
                        Sınırlar
                      </p>
                      <ul className="mt-1 space-y-0.5 text-[10.5px] text-slate-300">
                        {region.boundaries.map((b) => (
                          <li key={b}>• {b}</li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-amber-300">
                        Kritik Yapılar
                      </p>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {region.structureIds.map((sid) => {
                          const ent = resolveClinicalEntity(sid);
                          if (!ent) return null;
                          return (
                            <button
                              key={sid}
                              type="button"
                              onClick={() => {
                                if (ent.system === 'vessel') {
                                  selectVesselFromList(ent.id);
                                } else {
                                  selectUniversalEntity({
                                    kind: ent.system,
                                    id: ent.id,
                                  });
                                }
                              }}
                              className={`rounded-md border px-1.5 py-0.5 text-[10px] font-medium transition-colors hover:brightness-110 ${
                                ent.system === 'nerve'
                                  ? 'border-amber-400/50 bg-amber-500/20 text-amber-100'
                                  : ent.system === 'vessel'
                                    ? 'border-red-400/50 bg-red-500/20 text-red-100'
                                    : ent.system === 'muscle'
                                      ? 'border-rose-400/40 bg-rose-500/15 text-rose-100'
                                      : ent.system === 'joint'
                                        ? 'border-teal-400/40 bg-teal-500/15 text-teal-100'
                                        : 'border-sky-400/40 bg-sky-500/15 text-sky-100'
                              }`}
                            >
                              {ent.nameTr}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="rounded-lg border border-amber-400/25 bg-slate-950/70 p-2 text-[10.5px] leading-relaxed text-amber-100/95">
                      {region.clinicalNote}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
