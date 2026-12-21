import { useState } from 'react';
import { ChevronRight, Crosshair, EyeOff, Layers, CheckSquare, X } from 'lucide-react';
import { getStructuresByCompartment } from '../../utils/anatomyRelations';
import { useViewerStore } from '../../store/useViewerStore';

interface CompartmentBreadcrumbProps {
  compartment?: string;
}

export function CompartmentBreadcrumb({ compartment }: CompartmentBreadcrumbProps) {
  const [openPath, setOpenPath] = useState<string | null>(null);

  const setSelectedIds = useViewerStore((s) => s.setSelectedIds);
  const isolateDissectionIds = useViewerStore((s) => s.isolateDissectionIds);
  const fadeDissectionIds = useViewerStore((s) => s.fadeDissectionIds);
  const hideDissectionIds = useViewerStore((s) => s.hideDissectionIds);
  const setShowMuscles = useViewerStore((s) => s.setShowMuscles);
  const setShowNerves = useViewerStore((s) => s.setShowNerves);

  if (!compartment) return null;

  const parts = compartment
    .split('>')
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length === 0) return null;

  const crumbs = parts.map((label, idx) => ({
    label,
    path: parts.slice(0, idx + 1).join(' > '),
  }));

  const activeCollection = openPath ? getStructuresByCompartment(openPath) : null;
  const groupIds = activeCollection
    ? [
        ...activeCollection.bones.map((b) => b.id),
        ...activeCollection.muscles.map((m) => m.id),
        ...activeCollection.nerves.map((n) => n.id),
      ]
    : [];

  const ensureGroupLayers = () => {
    if (!activeCollection) return;
    if (activeCollection.muscles.length > 0) setShowMuscles(true);
    if (activeCollection.nerves.length > 0) setShowNerves(true);
  };

  return (
    <div className="relative mb-1.5">
      <nav
        aria-label="Anatomik kompartman yolu"
        className="flex flex-wrap items-center gap-0.5 text-[10.5px] text-slate-400"
      >
        {crumbs.map((c, idx) => {
          const isActive = openPath === c.path;
          return (
            <span key={c.path} className="inline-flex items-center gap-0.5">
              {idx > 0 && <ChevronRight className="h-3 w-3 shrink-0 text-slate-600" />}
              <button
                type="button"
                onClick={() => setOpenPath(isActive ? null : c.path)}
                className={`rounded px-1 py-0.5 transition-colors ${
                  isActive
                    ? 'bg-sky-500/20 font-medium text-sky-200'
                    : 'hover:bg-slate-800 hover:text-slate-200'
                }`}
              >
                {c.label}
              </button>
            </span>
          );
        })}
      </nav>

      {openPath && activeCollection && groupIds.length > 0 && (
        <div className="mt-1.5 rounded-xl border border-sky-500/35 bg-slate-900/95 p-2 shadow-xl">
          <div className="mb-1.5 flex items-center justify-between gap-2 text-[10.5px]">
            <span className="truncate font-semibold text-sky-200">
              {openPath} ({groupIds.length} yapı)
            </span>
            <button
              type="button"
              onClick={() => setOpenPath(null)}
              aria-label="Grup menüsünü kapat"
              className="rounded p-0.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-1">
            <button
              type="button"
              onClick={() => {
                ensureGroupLayers();
                setSelectedIds(groupIds);
                setOpenPath(null);
              }}
              className="inline-flex h-7 items-center justify-center gap-1 rounded-lg border border-indigo-400/35 bg-indigo-500/15 px-2 text-[10.5px] font-medium text-indigo-100 hover:bg-indigo-500/25"
            >
              <CheckSquare className="h-3 w-3" />
              <span>Grubu Seç ({groupIds.length})</span>
            </button>
            <button
              type="button"
              onClick={() => {
                ensureGroupLayers();
                isolateDissectionIds(groupIds);
                setOpenPath(null);
              }}
              className="inline-flex h-7 items-center justify-center gap-1 rounded-lg border border-sky-400/35 bg-sky-500/15 px-2 text-[10.5px] font-medium text-sky-100 hover:bg-sky-500/25"
            >
              <Crosshair className="h-3 w-3" />
              <span>Grubu İzole Et</span>
            </button>
            <button
              type="button"
              onClick={() => {
                fadeDissectionIds(groupIds);
                setOpenPath(null);
              }}
              className="inline-flex h-7 items-center justify-center gap-1 rounded-lg border border-cyan-400/35 bg-cyan-500/15 px-2 text-[10.5px] font-medium text-cyan-100 hover:bg-cyan-500/25"
            >
              <Layers className="h-3 w-3" />
              <span>Grubu Soldur</span>
            </button>
            <button
              type="button"
              onClick={() => {
                hideDissectionIds(groupIds);
                setOpenPath(null);
              }}
              className="inline-flex h-7 items-center justify-center gap-1 rounded-lg border border-amber-400/35 bg-amber-500/15 px-2 text-[10.5px] font-medium text-amber-100 hover:bg-amber-500/25"
            >
              <EyeOff className="h-3 w-3" />
              <span>Grubu Gizle</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
