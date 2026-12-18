import { Eye, Layers, Undo2 } from 'lucide-react';
import { useViewerStore } from '../../store/useViewerStore';

export function HiddenMeshesPill() {
  const hiddenMeshNames = useViewerStore((s) => s.hiddenMeshNames);
  const undoLastHide = useViewerStore((s) => s.undoLastHide);
  const showAllHidden = useViewerStore((s) => s.showAllHidden);

  if (hiddenMeshNames.length === 0) return null;

  return (
    <div
      role="region"
      aria-label="Gizlenen parçalar kontrolü"
      className="pointer-events-auto inline-flex max-w-full flex-wrap items-center gap-1.5 rounded-full border border-amber-500/40 bg-slate-950/92 px-3 py-1.5 text-xs text-slate-100 shadow-xl backdrop-blur-md"
    >
      <span className="inline-flex items-center gap-1.5 font-medium text-amber-200">
        <Layers className="h-3.5 w-3.5 shrink-0 text-amber-400" />
        <span>{hiddenMeshNames.length} parça gizli</span>
      </span>

      <span className="h-3.5 w-px bg-slate-700" aria-hidden="true" />

      <button
        type="button"
        onClick={undoLastHide}
        className="inline-flex h-7 items-center gap-1 rounded-full border border-slate-700/80 bg-slate-900 px-2.5 text-[11px] font-medium text-slate-200 transition-colors hover:bg-slate-800 hover:text-white"
        title="Son gizlenen parçayı geri getir"
      >
        <Undo2 className="h-3 w-3 shrink-0" />
        <span>Geri Al</span>
      </button>

      <button
        type="button"
        onClick={showAllHidden}
        className="inline-flex h-7 items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/15 px-2.5 text-[11px] font-medium text-amber-200 transition-colors hover:bg-amber-500/25 hover:text-white"
        title="Gizlenen tüm parçaları yeniden göster"
      >
        <Eye className="h-3 w-3 shrink-0" />
        <span>Tümünü Göster</span>
      </button>
    </div>
  );
}
