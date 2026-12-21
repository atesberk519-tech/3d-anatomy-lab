import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  GraduationCap,
  Info,
  Layers,
  PanelLeft,
  Search,
  X,
} from 'lucide-react';
import {
  formatMeshSummaryForCopy,
  summarizeMeshMapping,
} from '../../data/meshMap';
import { summarizeMuscleMapping } from '../../data/muscleMeshMap';
import { useViewerStore } from '../../store/useViewerStore';
import { useQuizStore } from '../../store/useQuizStore';
import { LayersControlPanel } from '../viewer/LayersControlPanel';

interface TopBarProps {
  isListOpen: boolean;
  onToggleList: () => void;
}

function formatBytes(bytes: number | null): string {
  if (bytes === null) return 'Bilinmiyor';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function TopBar({ isListOpen, onToggleList }: TopBarProps) {
  const modelStatus = useViewerStore((s) => s.modelStatus);
  const modelStats = useViewerStore((s) => s.modelStats);
  const musclesStatus = useViewerStore((s) => s.musclesStatus);
  const musclesStats = useViewerStore((s) => s.musclesStats);
  const insertionsStatus = useViewerStore((s) => s.insertionsStatus);
  const insertionsStats = useViewerStore((s) => s.insertionsStats);
  const insertionsSummary = useViewerStore((s) => s.insertionsSummary);
  const jointsStatus = useViewerStore((s) => s.jointsStatus);
  const jointsStats = useViewerStore((s) => s.jointsStats);
  const jointsSummary = useViewerStore((s) => s.jointsSummary);
  const nervesStatus = useViewerStore((s) => s.nervesStatus);
  const nervesStats = useViewerStore((s) => s.nervesStats);
  const nervesSummary = useViewerStore((s) => s.nervesSummary);

  const showMuscles = useViewerStore((s) => s.showMuscles);
  const showInsertions = useViewerStore((s) => s.showInsertions);
  const showJoints = useViewerStore((s) => s.showJoints);
  const showNerves = useViewerStore((s) => s.showNerves);
  const planes = useViewerStore((s) => s.planes);
  const palpationMode = useViewerStore((s) => s.palpationMode);
  const skeletonOpacity = useViewerStore((s) => s.skeletonOpacity);
  const musclesOpacity = useViewerStore((s) => s.musclesOpacity);
  const activeRegionFocus = useViewerStore((s) => s.activeRegionFocus);

  const quizStage = useQuizStore((s) => s.stage);
  const openQuizSetup = useQuizStore((s) => s.openSetup);

  const [layersMenuOpen, setLayersMenuOpen] = useState(false);
  const [infoModalOpen, setInfoModalOpen] = useState(false);
  const [infoTab, setInfoTab] = useState<'credits' | 'stats'>('credits');
  const [copiedSummary, setCopiedSummary] = useState(false);
  const layersPopoverRef = useRef<HTMLDivElement>(null);

  const isQuizActive = quizStage === 'active';

  // Dışarı tıklayınca veya sınav başlayınca Katmanlar menüsünü kapat
  useEffect(() => {
    if (isQuizActive) setLayersMenuOpen(false);
  }, [isQuizActive]);

  useEffect(() => {
    if (!layersMenuOpen) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (
        layersPopoverRef.current &&
        !layersPopoverRef.current.contains(e.target as Node)
      ) {
        setLayersMenuOpen(false);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [layersMenuOpen]);

  const mappingSummary = useMemo(
    () => (modelStats ? summarizeMeshMapping(modelStats.meshNames) : null),
    [modelStats],
  );

  const muscleMappingSummary = useMemo(
    () => (musclesStats ? summarizeMuscleMapping(musclesStats.meshNames) : null),
    [musclesStats],
  );

  const handleCopyMeshSummary = async () => {
    if (!mappingSummary) return;
    try {
      await navigator.clipboard.writeText(formatMeshSummaryForCopy(mappingSummary));
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 2000);
    } catch {
      // Pano erişimi kısıtlıysa sessizce geç
    }
  };

  const statusDotClass =
    modelStatus === 'loaded'
      ? 'bg-emerald-400'
      : modelStatus === 'error'
        ? 'bg-rose-400'
        : modelStatus === 'missing'
          ? 'bg-amber-400'
          : 'bg-sky-400';

  const statusTitle =
    modelStatus === 'loaded'
      ? 'İskelet Yüklendi'
      : modelStatus === 'error'
        ? 'Yükleme Hatası'
        : modelStatus === 'missing'
          ? 'Model Bekleniyor'
          : 'Kontrol Ediliyor';

  const hasCustomLayers =
    showMuscles ||
    showInsertions ||
    showJoints ||
    showNerves ||
    planes.sagittal ||
    planes.frontal ||
    planes.transverse ||
    planes.axes ||
    palpationMode ||
    activeRegionFocus !== 'all' ||
    skeletonOpacity < 100 ||
    musclesOpacity < 100;

  return (
    <>
      <header className="relative z-30 flex h-[52px] shrink-0 items-center justify-between gap-2 border-b border-white/10 bg-slate-950/90 px-2.5 backdrop-blur-md sm:px-4">
        {/* Sol: Yapılar düğmesi + Sade 3D ANATOMY LAB başlığı */}
        <div className="flex min-w-0 items-center gap-2">
          {!isQuizActive && (
            <button
              type="button"
              onClick={onToggleList}
              aria-expanded={isListOpen}
              aria-label="Yapılar listesi ve arama panelini aç veya kapat"
              className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border px-2.5 text-xs font-medium transition-colors ${
                isListOpen
                  ? 'border-sky-400/50 bg-sky-500/15 text-sky-100'
                  : 'border-white/10 bg-slate-900/90 text-slate-200 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <PanelLeft className="hidden h-4 w-4 xl:block" />
              <Search className="h-3.5 w-3.5 xl:hidden" />
              <span>Yapılar</span>
            </button>
          )}

          <div className="flex min-w-0 items-center gap-2">
            <span
              title={statusTitle}
              aria-label={statusTitle}
              className={`h-2 w-2 shrink-0 rounded-full ${statusDotClass}`}
            />
            <h1 className="truncate whitespace-nowrap text-[13px] font-semibold tracking-wide text-slate-100 sm:text-sm">
              3D ANATOMY LAB
            </h1>
          </div>
        </div>

        {/* Sağ: Yalnızca 3 net kontrol — Katmanlar, Sınav, Bilgi */}
        <div className="flex shrink-0 items-center gap-1.5">
          {!isQuizActive && (
            <div ref={layersPopoverRef} className="relative">
              <button
                type="button"
                onClick={() => setLayersMenuOpen((prev) => !prev)}
                aria-expanded={layersMenuOpen}
                aria-label="Katmanlar ve görünüm ayarları"
                className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-2.5 text-xs font-medium transition-colors ${
                  layersMenuOpen || hasCustomLayers
                    ? 'border-sky-400/55 bg-sky-500/20 text-sky-100'
                    : 'border-white/10 bg-slate-900/90 text-slate-200 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Layers className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                <span>Katmanlar</span>
              </button>

              {layersMenuOpen && (
                <div
                  role="region"
                  aria-label="Katman ve görünüm ayarları"
                  className="fixed top-[58px] right-2.5 z-50 max-h-[calc(100dvh-72px)] w-[min(calc(100vw-20px),320px)] overflow-y-auto rounded-2xl border border-white/12 bg-slate-950/92 p-3.5 text-slate-100 shadow-2xl backdrop-blur-xl sm:absolute sm:top-[calc(100%+8px)] sm:right-0 sm:w-[320px]"
                >
                  <div className="mb-2.5 flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-100">
                      Katmanlar ve Görünüm
                    </span>
                    <button
                      type="button"
                      onClick={() => setLayersMenuOpen(false)}
                      aria-label="Katmanlar menüsünü kapat"
                      className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <LayersControlPanel compact />
                </div>
              )}
            </div>
          )}

          {!isQuizActive ? (
            <button
              type="button"
              onClick={openQuizSetup}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-sky-400/45 bg-sky-500/15 px-2.5 text-xs font-semibold text-sky-100 transition-colors hover:bg-sky-500/25"
              title="3D Pratik (Çan) Sınav Modunu Başlat"
            >
              <GraduationCap className="h-4 w-4 shrink-0 text-sky-300" />
              <span>Sınav</span>
            </button>
          ) : (
            <span className="inline-flex h-8 items-center gap-1.5 rounded-full border border-amber-500/40 bg-amber-500/15 px-2.5 text-[11px] font-semibold text-amber-200">
              <GraduationCap className="h-3.5 w-3.5" />
              <span>Sınav Modu</span>
            </span>
          )}

          {!isQuizActive && (
            <button
              type="button"
              onClick={() => {
                setInfoTab('credits');
                setInfoModalOpen(true);
              }}
              aria-label="Model bilgisi ve lisans kaynakları"
              title="Model Bilgisi ve Lisans / Kaynak"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-slate-900/90 text-slate-300 transition-colors hover:bg-slate-800 hover:text-white sm:w-auto sm:gap-1.5 sm:px-2.5"
            >
              <Info className="h-4 w-4 shrink-0 text-slate-300" />
              <span className="hidden text-xs font-medium md:inline">Bilgi</span>
            </button>
          )}
        </div>
      </header>

      {/* Birleşik Bilgi Modalı: Lisans / Kaynak + Model ve Mesh Özeti */}
      {infoModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="info-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-xs"
          onClick={() => setInfoModalOpen(false)}
        >
          <div
            className="flex max-h-[85dvh] w-full max-w-xl flex-col rounded-2xl border border-white/12 bg-slate-950/95 p-5 text-slate-200 shadow-2xl backdrop-blur-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="info-modal-title"
                  className="text-base font-semibold text-slate-100"
                >
                  3D Anatomy Lab — Bilgi ve Lisans
                </h2>
                <p className="mt-0.5 text-xs text-slate-400">
                  Açık kaynak anatomi veri setleri ve yüklenen 3D model özeti
                </p>
              </div>
              <button
                type="button"
                aria-label="Kapat"
                onClick={() => setInfoModalOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Modal Sekmeleri */}
            <div className="mt-3 grid grid-cols-2 gap-1 rounded-xl border border-white/10 bg-slate-900/80 p-1">
              <button
                type="button"
                onClick={() => setInfoTab('credits')}
                className={`min-h-8 rounded-lg text-xs font-medium transition-colors ${
                  infoTab === 'credits'
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Lisans ve Kaynaklar
              </button>
              <button
                type="button"
                onClick={() => setInfoTab('stats')}
                className={`min-h-8 rounded-lg text-xs font-medium transition-colors ${
                  infoTab === 'stats'
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Model ve Mesh Özeti
              </button>
            </div>

            {infoTab === 'credits' ? (
              <div className="panel-scroll mt-4 space-y-3 overflow-y-auto text-xs leading-relaxed text-slate-300 sm:text-[13px]">
                <div className="rounded-xl border border-white/10 bg-slate-900/70 p-3.5">
                  <p className="font-medium text-slate-100">Aktif 3D Veri Setleri</p>
                  <ul className="mt-2 space-y-1.5">
                    <li
                      className={
                        modelStatus === 'loaded'
                          ? 'text-emerald-300'
                          : 'text-amber-300'
                      }
                    >
                      • <strong>İskelet:</strong> Z-Anatomy (
                      <code>1: Skeletal system</code>, Draco GLB)
                      {mappingSummary
                        ? ` — ${mappingSummary.totalMeshes} mesh (%${mappingSummary.matchPercentage} eşleşme)`
                        : ''}
                    </li>
                    <li
                      className={
                        musclesStatus === 'loaded'
                          ? 'text-emerald-300'
                          : 'text-slate-300'
                      }
                    >
                      • <strong>Kas Sistemi:</strong> Z-Anatomy (
                      <code>4: Muscular system</code>, Draco GLB, ~2,15 MB)
                      {muscleMappingSummary
                        ? ` — ${muscleMappingSummary.totalMeshes} mesh (${muscleMappingSummary.matchedCoreCount} çekirdek kas parçası)`
                        : ' — Katman açıldığında yüklenir'}
                    </li>
                    <li
                      className={
                        insertionsStatus === 'loaded'
                          ? 'text-emerald-300'
                          : 'text-slate-300'
                      }
                    >
                      • <strong>Origo / Insertio İzleri:</strong> Z-Anatomy (
                      <code>2: Muscular insertions</code>, Draco GLB, ~1,23 MB)
                      {insertionsSummary
                        ? ` — ${insertionsSummary.totalMeshes} iz (${insertionsSummary.originCount} Origo, ${insertionsSummary.insertionCount} Insertio · ${insertionsSummary.matchedCoreCount} çekirdek kas eşleşmesi)`
                        : ' — Katman açıldığında yüklenir (701 tutunma izi)'}
                    </li>
                    <li
                      className={
                        jointsStatus === 'loaded'
                          ? 'text-emerald-300'
                          : 'text-slate-300'
                      }
                    >
                      • <strong>Eklemler ve Bağlar:</strong> Z-Anatomy (
                      <code>3: Joints</code>, Draco GLB, ~849 KB)
                      {jointsSummary
                        ? ` — ${jointsSummary.totalMeshes} mesh (${jointsSummary.matchedCoreCount} çekirdek bağ/disk/kapsül parçası)`
                        : ' — Katman açıldığında yüklenir (409 mesh)'}
                    </li>
                    <li
                      className={
                        nervesStatus === 'loaded'
                          ? 'text-emerald-300'
                          : 'text-slate-300'
                      }
                    >
                      • <strong>Sinir Sistemi:</strong> Z-Anatomy (
                      <code>Peripheral nervous system</code> +{' '}
                      <code>Spinal cord</code>, Draco GLB, ~1,92 MB)
                      {nervesSummary
                        ? ` — ${nervesSummary.totalMeshes} mesh (${nervesSummary.matchedCoreCount} çekirdek sinir/pleksus parçası)`
                        : ' — Katman açıldığında yüklenir (380 mesh)'}
                    </li>
                    <li className="text-slate-300">
                      • <strong>Damar Sistemi:</strong> Z-Anatomy (
                      <code>5: Cardiovascular system</code>, Draco GLB, ~2,55 MB) — Katman açıldığında yüklenir (676 mesh: arterler, venler, kalp)
                    </li>
                  </ul>
                </div>

                <div>
                  <p className="font-medium text-slate-100">
                    Zorunlu Açık Kaynak Atıfları
                  </p>
                  <ul className="mt-1.5 list-disc space-y-1.5 pl-4 text-slate-300">
                    <li>
                      <span className="font-medium text-slate-200">Z-Anatomy</span> (
                      <code>Models-of-human-anatomy</code> ·{' '}
                      <em>1: Skeletal system</em>, <em>2: Muscular insertions</em>,{' '}
                      <em>3: Joints</em>, <em>4: Muscular system</em>,{' '}
                      <em>5: Cardiovascular system</em>,{' '}
                      <em>Peripheral nervous system</em> &amp; <em>Spinal cord</em>) —{' '}
                      <span className="font-medium text-sky-300">CC BY-SA 4.0</span>
                    </li>
                    <li>
                      <span className="font-medium text-slate-200">
                        BodyParts3D / DBCLS
                      </span>{' '}
                      (The Database Center for Life Science) —{' '}
                      <span className="font-medium text-sky-300">
                        CC BY-SA 2.1 Japan
                      </span>
                    </li>
                  </ul>
                </div>
              </div>
            ) : (
              <div className="panel-scroll mt-4 min-h-0 flex-1 space-y-3 overflow-y-auto text-xs">
                {modelStats && mappingSummary ? (
                  <>
                    <div className="grid grid-cols-2 gap-2 text-center sm:grid-cols-4">
                      <div className="rounded-xl border border-white/10 bg-slate-900/70 p-2.5">
                        <p className="text-[11px] text-slate-400">İskelet Mesh</p>
                        <p className="mt-0.5 text-sm font-semibold text-slate-100">
                          {mappingSummary.totalMeshes.toLocaleString('tr-TR')}
                        </p>
                      </div>
                      <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-2.5">
                        <p className="text-[11px] text-emerald-300">Ana Kemik</p>
                        <p className="mt-0.5 text-sm font-semibold text-emerald-200">
                          {mappingSummary.matchedBoneCount.toLocaleString('tr-TR')}
                        </p>
                      </div>
                      <div className="rounded-xl border border-teal-500/25 bg-teal-500/10 p-2.5">
                        <p className="text-[11px] text-teal-300">Ek Yapı</p>
                        <p className="mt-0.5 text-sm font-semibold text-teal-200">
                          {mappingSummary.matchedAuxiliaryCount.toLocaleString('tr-TR')}
                        </p>
                      </div>
                      <div className="rounded-xl border border-white/10 bg-slate-900/70 p-2.5">
                        <p className="text-[11px] text-slate-400">Eşleşme</p>
                        <p className="mt-0.5 text-sm font-semibold text-emerald-300">
                          %{mappingSummary.matchPercentage}
                        </p>
                      </div>
                    </div>

                    {muscleMappingSummary && musclesStats && (
                      <div className="rounded-xl border border-rose-500/25 bg-rose-950/20 p-3">
                        <p className="font-semibold text-rose-200">
                          Kas Sistemi (muscles.glb) ·{' '}
                          {formatBytes(musclesStats.fileSizeBytes)}
                        </p>
                        <p className="mt-1 text-slate-300">
                          {muscleMappingSummary.totalMeshes} mesh (
                          {muscleMappingSummary.byCategory.muscle} kas,{' '}
                          {muscleMappingSummary.byCategory.tendon} tendon,{' '}
                          {muscleMappingSummary.byCategory.fascia} fasya) ·{' '}
                          <strong>{muscleMappingSummary.matchedCoreCount}</strong>{' '}
                          çekirdek kas parçası (
                          {muscleMappingSummary.uniqueCoreMusclesCovered} çekirdek kas).
                        </p>
                      </div>
                    )}

                    {insertionsSummary && insertionsStats && (
                      <div className="rounded-xl border border-sky-500/25 bg-sky-950/20 p-3">
                        <p className="font-semibold text-sky-200">
                          Origo / Insertio (insertions.glb) ·{' '}
                          {formatBytes(insertionsStats.fileSizeBytes)}
                        </p>
                        <p className="mt-1 text-slate-300">
                          {insertionsSummary.totalMeshes} iz (
                          {insertionsSummary.originCount} Origo,{' '}
                          {insertionsSummary.insertionCount} Insertio) ·{' '}
                          <strong>{insertionsSummary.matchedCoreCount}</strong> iz{' '}
                          {insertionsSummary.uniqueCoreMusclesCovered} çekirdek kasa
                          bağlandı.
                        </p>
                      </div>
                    )}

                    {jointsSummary && jointsStats && (
                      <div className="rounded-xl border border-teal-500/25 bg-teal-950/20 p-3">
                        <p className="font-semibold text-teal-200">
                          Eklemler ve Bağlar (joints.glb) ·{' '}
                          {formatBytes(jointsStats.fileSizeBytes)}
                        </p>
                        <p className="mt-1 text-slate-300">
                          {jointsSummary.totalMeshes} mesh (
                          {jointsSummary.byType.ligament} bağ,{' '}
                          {jointsSummary.byType.capsule} kapsül,{' '}
                          {jointsSummary.byType.disc_meniscus} disk/menisküs,{' '}
                          {jointsSummary.byType.bursa} bursa) ·{' '}
                          <strong>{jointsSummary.matchedCoreCount}</strong> parça{' '}
                          {jointsSummary.uniqueCoreJointsCovered} çekirdek karta
                          bağlandı.
                        </p>
                      </div>
                    )}

                    {nervesSummary && nervesStats && (
                      <div className="rounded-xl border border-amber-500/25 bg-amber-950/20 p-3">
                        <p className="font-semibold text-amber-200">
                          Sinir Sistemi (nerves.glb) ·{' '}
                          {formatBytes(nervesStats.fileSizeBytes)}
                        </p>
                        <p className="mt-1 text-slate-300">
                          {nervesSummary.totalMeshes} mesh ·{' '}
                          <strong>{nervesSummary.matchedCoreCount}</strong> parça{' '}
                          {nervesSummary.uniqueCoreNervesCovered} çekirdek sinir
                          kartına bağlandı.
                        </p>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 text-slate-400">
                      <span>
                        Üçgen:{' '}
                        <strong className="text-slate-200">
                          {modelStats.triangleCount.toLocaleString('tr-TR')}
                        </strong>{' '}
                        · Boyut:{' '}
                        <strong className="text-slate-200">
                          {formatBytes(modelStats.fileSizeBytes)}
                        </strong>
                      </span>

                      <button
                        type="button"
                        onClick={handleCopyMeshSummary}
                        className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-sky-500/40 bg-sky-500/15 px-3 text-xs font-medium text-sky-200 hover:bg-sky-500/25"
                      >
                        {copiedSummary ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                            <span>Kopyalandı</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            <span>Özeti Kopyala</span>
                          </>
                        )}
                      </button>
                    </div>
                  </>
                ) : (
                  <p className="text-slate-400">
                    İskelet modeli henüz yüklenmedi.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
