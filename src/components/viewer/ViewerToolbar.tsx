import { useState } from 'react';
import {
  Layers,
  MapPin,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useViewerStore } from '../../store/useViewerStore';
import { useQuizStore } from '../../store/useQuizStore';
import { LayersControlPanel } from './LayersControlPanel';
import type { CameraPreset } from '../../types/anatomy';

interface ViewerToolbarProps {
  /** Mobil minimized şeridin tam üstüne hizalanması için ofset modu */
  dockedAboveStrip?: boolean;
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
  onCloseDocked,
}: ViewerToolbarProps) {
  const activePreset = useViewerStore((s) => s.activePreset);
  const showSkeleton = useViewerStore((s) => s.showSkeleton);
  const showMuscles = useViewerStore((s) => s.showMuscles);
  const skeletonOpacity = useViewerStore((s) => s.skeletonOpacity);
  const musclesOpacity = useViewerStore((s) => s.musclesOpacity);
  const landmarksCount = useViewerStore((s) => s.landmarks.length);
  const palpationMode = useViewerStore((s) => s.palpationMode);
  const quizStage = useQuizStore((s) => s.stage);

  const setPreset = useViewerStore((s) => s.setPreset);
  const zoomIn = useViewerStore((s) => s.zoomIn);
  const zoomOut = useViewerStore((s) => s.zoomOut);
  const resetCamera = useViewerStore((s) => s.resetCamera);
  const togglePalpationMode = useViewerStore((s) => s.togglePalpationMode);

  const [layersPopoverOpen, setLayersPopoverOpen] = useState(false);

  const isQuizActive = quizStage === 'active';
  const showPalpationBtn = !isQuizActive && showSkeleton && landmarksCount > 0;
  const showLayersBtn = !isQuizActive;

  const wrapperPositionClass = dockedAboveStrip
    ? 'pointer-events-none absolute inset-x-0 bottom-[calc(4.9rem+env(safe-area-inset-bottom))] z-20 flex flex-col items-center gap-2 px-2 sm:px-4'
    : 'pointer-events-none absolute inset-x-0 bottom-0 z-10 flex flex-col items-center gap-2 px-2 pb-[calc(0.6rem+env(safe-area-inset-bottom))] sm:px-4 sm:pb-4';

  const layersActiveHighlight =
    layersPopoverOpen ||
    showMuscles ||
    skeletonOpacity < 100 ||
    musclesOpacity < 100;

  return (
    <div className={wrapperPositionClass}>
      {/* Katmanlar & Bağımsız Saydamlık Açılır Kartı */}
      {showLayersBtn && layersPopoverOpen && (
        <div
          role="region"
          aria-label="Katman ve saydamlık ayarları"
          className="pointer-events-auto w-full max-w-[360px] rounded-2xl border border-slate-700/85 bg-slate-900/96 p-3.5 text-slate-100 shadow-2xl backdrop-blur-md"
        >
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-100">
              Katmanlar ve Saydamlık
            </span>
            <button
              type="button"
              onClick={() => setLayersPopoverOpen(false)}
              aria-label="Katman ayarlarını kapat"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <LayersControlPanel compact />
        </div>
      )}

      {/* Ana Kamera ve Katman Araç Çubuğu */}
      <nav
        aria-label="Kamera ve katman kontrolleri"
        className="pointer-events-auto flex w-full max-w-[360px] flex-col gap-1.5 overflow-x-auto rounded-2xl border border-slate-700/80 bg-slate-900/94 p-1.5 shadow-2xl backdrop-blur-md sm:w-auto sm:max-w-[calc(100%-1rem)] sm:flex-row sm:items-center sm:gap-2 sm:p-2"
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
                className={`flex h-10 items-center justify-center rounded-xl px-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sky-400 sm:px-2.5 ${
                  isActive
                    ? 'bg-sky-600 text-white shadow-xs'
                    : 'bg-slate-800/85 text-slate-200 hover:bg-slate-700/90 hover:text-white active:bg-slate-700'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div
          className="hidden h-6 w-px shrink-0 bg-slate-700/80 sm:block"
          aria-hidden="true"
        />

        <div className="flex items-center justify-between gap-1 sm:shrink-0">
          <button
            type="button"
            title="Yakınlaş"
            aria-label="Yakınlaş"
            onClick={zoomIn}
            className="flex h-10 min-w-10 flex-1 items-center justify-center gap-1 rounded-xl bg-slate-800/85 px-2 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-700/90 hover:text-white active:bg-slate-700 sm:flex-initial sm:px-2.5"
          >
            <ZoomIn className="h-4 w-4 shrink-0" />
            <span className="hidden 2xl:inline">Yakınlaş</span>
          </button>

          <button
            type="button"
            title="Uzaklaş"
            aria-label="Uzaklaş"
            onClick={zoomOut}
            className="flex h-10 min-w-10 flex-1 items-center justify-center gap-1 rounded-xl bg-slate-800/85 px-2 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-700/90 hover:text-white active:bg-slate-700 sm:flex-initial sm:px-2.5"
          >
            <ZoomOut className="h-4 w-4 shrink-0" />
            <span className="hidden 2xl:inline">Uzaklaş</span>
          </button>

          <button
            type="button"
            title="Kamerayı sıfırla"
            aria-label="Sıfırla"
            onClick={resetCamera}
            className="flex h-10 min-w-10 flex-1 items-center justify-center gap-1 rounded-xl border border-slate-700/80 bg-slate-800/60 px-2 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-700/90 hover:text-white active:bg-slate-700 sm:flex-initial sm:px-2.5"
          >
            <RotateCcw className="h-3.5 w-3.5 shrink-0" />
            <span className="hidden 2xl:inline">Sıfırla</span>
          </button>

          {showLayersBtn && (
            <button
              type="button"
              title="Katmanlar (İskelet / Kas / Fasya) ve saydamlık"
              aria-label="Katmanlar ve saydamlık"
              aria-expanded={layersPopoverOpen}
              onClick={() => setLayersPopoverOpen((prev) => !prev)}
              className={`flex h-10 flex-1 items-center justify-center gap-1 rounded-xl border px-2 text-xs font-medium transition-colors sm:flex-initial sm:px-2.5 ${
                layersActiveHighlight
                  ? 'border-sky-500/60 bg-sky-600/20 text-sky-100'
                  : 'border-slate-700/80 bg-slate-800/60 text-slate-200 hover:bg-slate-700/90 hover:text-white'
              }`}
            >
              <Layers className="h-3.5 w-3.5 shrink-0 text-sky-400" />
              <span className="hidden md:inline">Katmanlar</span>
            </button>
          )}

          {showPalpationBtn && (
            <button
              type="button"
              onClick={togglePalpationMode}
              aria-pressed={palpationMode}
              title="FTR Palpasyon Modu — Tüm iskeletteki temel palpasyon noktalarını göster"
              aria-label="FTR Palpasyon Modu"
              className={`flex h-10 flex-1 items-center justify-center gap-1 rounded-xl border px-2 text-xs font-medium transition-colors sm:flex-initial sm:px-2.5 ${
                palpationMode
                  ? 'border-amber-500 bg-amber-500/25 text-amber-100'
                  : 'border-slate-700/80 bg-slate-800/60 text-amber-200 hover:bg-slate-700/90 hover:text-amber-100'
              }`}
            >
              <MapPin className="h-3.5 w-3.5 shrink-0 text-amber-400" />
              <span className="hidden lg:inline">Palpasyon</span>
            </button>
          )}

          {dockedAboveStrip && onCloseDocked && (
            <button
              type="button"
              onClick={onCloseDocked}
              aria-label="Kamera çubuğunu gizle"
              title="Kamera çubuğunu gizle"
              className="flex h-10 min-w-10 items-center justify-center rounded-xl border border-slate-700/80 bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </nav>
    </div>
  );
}
