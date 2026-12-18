import { RotateCcw, X, ZoomIn, ZoomOut } from 'lucide-react';
import { useViewerStore } from '../../store/useViewerStore';
import type { CameraPreset } from '../../types/anatomy';

interface ViewerToolbarProps {
  /** Mobil minimized şeridin tam üstüne hizalanması için ofset modu */
  dockedAboveStrip?: boolean;
  /** Çıkıntı rehber şeridi (2 satır) açıkken ekstra alt boşluk */
  tallStrip?: boolean;
  /** Mobil açılır kamera menüsü kapatma çağrısı */
  onCloseDocked?: () => void;
}

const PRESET_ITEMS: Array<{ id: CameraPreset; label: string; title: string }> = [
  { id: 'front', label: 'Ön', title: 'Ön görünüm (Anterior)' },
  { id: 'back', label: 'Arka', title: 'Arka görünüm (Posterior)' },
  { id: 'right', label: 'Sağ', title: 'Sağ yan görünüm (Lateral)' },
  { id: 'left', label: 'Sol', title: 'Sol yan görünüm (Lateral)' },
  { id: 'top', label: 'Üst', title: 'Üst görünüm (Superior)' },
  { id: 'bottom', label: 'Alt', title: 'Alt görünüm (Inferior)' },
];

export function ViewerToolbar({
  dockedAboveStrip = false,
  tallStrip = false,
  onCloseDocked,
}: ViewerToolbarProps) {
  const activePreset = useViewerStore((s) => s.activePreset);
  const setPreset = useViewerStore((s) => s.setPreset);
  const zoomIn = useViewerStore((s) => s.zoomIn);
  const zoomOut = useViewerStore((s) => s.zoomOut);
  const resetCamera = useViewerStore((s) => s.resetCamera);

  const wrapperPositionClass = dockedAboveStrip
    ? `pointer-events-none absolute inset-x-0 z-20 flex flex-col items-center gap-2 px-2 sm:px-4 ${
        tallStrip
          ? 'bottom-[calc(7.1rem+env(safe-area-inset-bottom))]'
          : 'bottom-[calc(4.9rem+env(safe-area-inset-bottom))]'
      }`
    : 'pointer-events-none absolute inset-x-0 bottom-0 z-10 flex flex-col items-center gap-2 px-2 pb-[calc(0.6rem+env(safe-area-inset-bottom))] sm:px-4 sm:pb-3.5';

  return (
    <div className={wrapperPositionClass}>
      <nav
        aria-label="Kamera kontrolleri"
        className="pointer-events-auto flex w-full max-w-[356px] flex-col gap-1.5 rounded-2xl border border-white/10 bg-slate-950/80 p-1.5 shadow-2xl backdrop-blur-md sm:w-auto sm:max-w-[calc(100%-1rem)] sm:flex-row sm:items-center sm:gap-1.5 sm:p-1.5"
      >
        <div className="grid grid-cols-6 gap-1 sm:flex sm:shrink-0 sm:items-center">
          {PRESET_ITEMS.map((item) => {
            const isActive = activePreset === item.id;
            return (
              <button
                key={item.id}
                type="button"
                title={item.title}
                aria-pressed={isActive}
                onClick={() => setPreset(item.id)}
                className={`flex h-9 items-center justify-center rounded-xl px-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sky-400 sm:px-2.5 ${
                  isActive
                    ? 'bg-sky-500/25 text-sky-100 ring-1 ring-sky-400/50'
                    : 'bg-slate-900/75 text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div
          className="hidden h-5 w-px shrink-0 bg-white/10 sm:block"
          aria-hidden="true"
        />

        <div className="flex items-center justify-between gap-1 sm:shrink-0">
          <button
            type="button"
            title="Yakınlaş"
            aria-label="Yakınlaş"
            onClick={zoomIn}
            className="flex h-9 min-w-9 flex-1 items-center justify-center rounded-xl bg-slate-900/75 px-2 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-800 hover:text-white sm:flex-initial"
          >
            <ZoomIn className="h-4 w-4 shrink-0" />
          </button>

          <button
            type="button"
            title="Uzaklaş"
            aria-label="Uzaklaş"
            onClick={zoomOut}
            className="flex h-9 min-w-9 flex-1 items-center justify-center rounded-xl bg-slate-900/75 px-2 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-800 hover:text-white sm:flex-initial"
          >
            <ZoomOut className="h-4 w-4 shrink-0" />
          </button>

          <button
            type="button"
            title="Kamerayı sıfırla"
            aria-label="Sıfırla"
            onClick={resetCamera}
            className="flex h-9 min-w-9 flex-1 items-center justify-center gap-1 rounded-xl border border-white/10 bg-slate-900/75 px-2.5 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-800 hover:text-white sm:flex-initial"
          >
            <RotateCcw className="h-3.5 w-3.5 shrink-0" />
            <span className="sm:hidden lg:inline">Sıfırla</span>
          </button>

          {dockedAboveStrip && onCloseDocked && (
            <button
              type="button"
              onClick={onCloseDocked}
              aria-label="Kamera çubuğunu gizle"
              title="Kamera çubuğunu gizle"
              className="flex h-9 min-w-9 items-center justify-center rounded-xl border border-white/10 bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </nav>
    </div>
  );
}
