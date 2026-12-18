import { Loader2 } from 'lucide-react';
import { useViewerStore } from '../../store/useViewerStore';

export function LoadingOverlay() {
  const modelStatus = useViewerStore((s) => s.modelStatus);
  const loadProgress = useViewerStore((s) => s.loadProgress);
  const musclesStatus = useViewerStore((s) => s.musclesStatus);
  const musclesLoadProgress = useViewerStore((s) => s.musclesLoadProgress);

  // 1) İlk açılışta İskelet yükleme ekranı
  if (modelStatus === 'checking' || modelStatus === 'loading') {
    const isChecking = modelStatus === 'checking';
    return (
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-[2px]"
      >
        <div className="w-full max-w-xs rounded-xl border border-slate-700/80 bg-slate-900/95 p-5 shadow-2xl">
          <div className="flex items-center gap-3">
            <Loader2 className="h-5 w-5 shrink-0 animate-spin text-sky-400" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-slate-100">
                {isChecking ? 'Model kontrol ediliyor' : 'İskelet modeli yükleniyor'}
              </p>
              <p className="mt-0.5 text-xs text-slate-400">
                {isChecking
                  ? 'public/models/skeleton.glb doğrulanıyor'
                  : `Draco çözümleme · %${loadProgress}`}
              </p>
            </div>
          </div>

          {!isChecking && (
            <div className="mt-3.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-sky-500 transition-[width] duration-150"
                style={{ width: `${Math.max(loadProgress, 4)}%` }}
              />
            </div>
          )}
        </div>
      </div>
    );
  }

  // 2) Kas Sistemi lazy-load kompakt yükleme göstergesi (iskeleti engellemez)
  if (musclesStatus === 'checking' || musclesStatus === 'loading') {
    return (
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none absolute top-14 right-3 left-3 z-20 flex justify-center sm:top-16"
      >
        <div className="inline-flex items-center gap-2.5 rounded-full border border-rose-500/40 bg-slate-950/92 px-3.5 py-2 text-xs text-slate-100 shadow-xl backdrop-blur-md">
          <Loader2 className="h-4 w-4 shrink-0 animate-spin text-rose-400" />
          <span>
            {musclesStatus === 'checking'
              ? 'Kas modeli doğrulanıyor...'
              : `Kas sistemi yükleniyor · %${musclesLoadProgress}`}
          </span>
        </div>
      </div>
    );
  }

  return null;
}
