import { useMemo, useState } from 'react';
import {
  BookOpen,
  Box,
  Check,
  Copy,
  GraduationCap,
  Layers,
  PanelLeft,
  Search,
  X,
} from 'lucide-react';
import { BONES_DATA } from '../../data/bones';
import { MUSCLES_DATA } from '../../data/muscles';
import {
  formatMeshSummaryForCopy,
  summarizeMeshMapping,
} from '../../data/meshMap';
import { summarizeMuscleMapping } from '../../data/muscleMeshMap';
import { useViewerStore } from '../../store/useViewerStore';
import { useQuizStore } from '../../store/useQuizStore';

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

  const quizStage = useQuizStore((s) => s.stage);
  const openQuizSetup = useQuizStore((s) => s.openSetup);

  const [creditsOpen, setCreditsOpen] = useState(false);
  const [statsOpen, setStatsOpen] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const isQuizActive = quizStage === 'active';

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

  const statusMeta = (() => {
    switch (modelStatus) {
      case 'loaded':
        return {
          label: 'İskelet Yüklendi',
          dotClass: 'bg-emerald-400',
          badgeClass: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
        };
      case 'missing':
        return {
          label: 'Model Bekleniyor',
          dotClass: 'bg-amber-400',
          badgeClass: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
        };
      case 'error':
        return {
          label: 'Yükleme Hatası',
          dotClass: 'bg-rose-400',
          badgeClass: 'border-rose-500/30 bg-rose-500/10 text-rose-300',
        };
      default:
        return {
          label: 'Kontrol Ediliyor',
          dotClass: 'bg-sky-400',
          badgeClass: 'border-sky-500/30 bg-sky-500/10 text-sky-300',
        };
    }
  })();

  return (
    <>
      <header className="z-20 flex h-14 shrink-0 items-center justify-between gap-1.5 border-b border-slate-800/90 bg-slate-950/95 px-2 sm:gap-2 sm:px-4">
        {/* Sol: Kemikler düğmesi + Tam okunabilir başlık */}
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
          {!isQuizActive && (
            <button
              type="button"
              onClick={onToggleList}
              aria-expanded={isListOpen}
              aria-label="Kemik listesi ve arama panelini aç veya kapat"
              className={`inline-flex h-9 shrink-0 items-center gap-1 rounded-xl border px-2 text-xs font-medium transition-colors sm:h-10 sm:gap-1.5 sm:px-2.5 ${
                isListOpen
                  ? 'border-sky-500/50 bg-sky-500/15 text-sky-200'
                  : 'border-slate-700/80 bg-slate-900 text-slate-200 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <PanelLeft className="hidden h-4 w-4 xl:block" />
              <Search className="h-3.5 w-3.5 sm:h-4 sm:w-4 xl:hidden" />
              <span>Yapılar</span>
              <span className="hidden rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300 sm:inline">
                {BONES_DATA.length + MUSCLES_DATA.length}
              </span>
            </button>
          )}

          <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
            <div
              aria-hidden="true"
              className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-sky-500/30 bg-sky-500/10 text-sky-400 sm:flex"
            >
              <Box className="h-4 w-4" />
            </div>
            {/* Dar telefonda başlığın yanında sade durum noktası */}
            <span
              title={statusMeta.label}
              aria-label={statusMeta.label}
              className={`h-2 w-2 shrink-0 rounded-full sm:hidden ${statusMeta.dotClass}`}
            />
            <div className="min-w-0">
              <h1 className="whitespace-nowrap text-[12.5px] font-semibold tracking-tight text-slate-100 sm:text-sm sm:tracking-wide md:text-base">
                3D ANATOMY LAB
              </h1>
              <p className="hidden text-[11px] text-slate-400 md:block">
                Etkileşimli İnsan İskeleti Laboratuvarı
              </p>
            </div>
          </div>
        </div>

        {/* Sağ: Pratik Sınav + Durum Rozeti (sm+) + Model Bilgisi + Lisans */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          {!isQuizActive ? (
            <button
              type="button"
              onClick={openQuizSetup}
              className="inline-flex h-9 items-center gap-1 rounded-xl border border-sky-500/50 bg-sky-600/20 px-2 text-[11px] font-semibold text-sky-100 transition-colors hover:bg-sky-600/35 sm:h-10 sm:gap-1.5 sm:px-3 sm:text-xs"
              title="3D Pratik (Çan) Sınav Modunu Başlat"
            >
              <GraduationCap className="h-4 w-4 shrink-0 text-sky-300" />
              <span className="sm:hidden">Sınav</span>
              <span className="hidden sm:inline">Pratik Sınav</span>
            </button>
          ) : (
            <span className="inline-flex h-8 items-center gap-1.5 rounded-full border border-amber-500/40 bg-amber-500/15 px-2.5 text-[11px] font-semibold text-amber-200 sm:text-xs">
              <GraduationCap className="h-3.5 w-3.5" />
              <span>Sınav Modu</span>
            </span>
          )}

          <div
            title={statusMeta.label}
            aria-label={statusMeta.label}
            className={`hidden h-8 items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium sm:inline-flex ${statusMeta.badgeClass}`}
          >
            <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${statusMeta.dotClass}`} />
            <span>{statusMeta.label}</span>
          </div>

          {!isQuizActive && modelStatus === 'loaded' && modelStats && mappingSummary && (
            <button
              type="button"
              onClick={() => setStatsOpen(true)}
              aria-label="Model bilgisi ve mesh eşleştirme özeti"
              className="inline-flex h-9 w-8 items-center justify-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-900 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-800 hover:text-white sm:h-10 sm:w-auto sm:px-2.5"
              title="Yüklenen 3D model ve mesh eşleştirme özeti"
            >
              <Layers className="h-4 w-4 text-sky-400" />
              <span className="hidden lg:inline">
                Model Bilgisi (%{mappingSummary.matchPercentage})
              </span>
            </button>
          )}

          {!isQuizActive && (
            <button
              type="button"
              onClick={() => setCreditsOpen(true)}
              aria-label="Lisans ve kaynak bilgisi"
              className="inline-flex h-9 w-8 items-center justify-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-900 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white sm:h-10 sm:w-auto sm:px-2.5"
              title="Kaynak ve lisans bilgisi"
            >
              <BookOpen className="h-4 w-4 text-slate-400" />
              <span className="hidden lg:inline">Lisans / Kaynak</span>
            </button>
          )}
        </div>
      </header>

      {/* Lisans / Kaynak Modalı */}
      {creditsOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="credits-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-xs"
          onClick={() => setCreditsOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-slate-700/80 bg-slate-900 p-5 text-slate-200 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="credits-modal-title"
                  className="text-base font-semibold text-slate-100"
                >
                  Kaynak ve Lisans Bilgisi
                </h2>
                <p className="mt-0.5 text-xs text-slate-400">
                  public/models/CREDITS.md ile uyumlu açık kaynak atıf kaydı
                </p>
              </div>
              <button
                type="button"
                aria-label="Kapat"
                onClick={() => setCreditsOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs leading-relaxed text-slate-300 sm:text-sm">
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
                <p className="font-medium text-slate-100">Aktif Model Durumu</p>
                {modelStatus === 'loaded' ? (
                  <ul className="mt-1.5 space-y-1 text-emerald-300">
                    <li>
                      • <strong>İskelet:</strong> Z-Anatomy (
                      <code>1: Skeletal system</code>, Draco GLB)
                      {mappingSummary && (
                        <>
                          {' '}
                          — <strong>{mappingSummary.totalMeshes}</strong> mesh (%
                          {mappingSummary.matchPercentage} eşleşme)
                        </>
                      )}
                    </li>
                    <li className={musclesStatus === 'loaded' ? 'text-emerald-300' : 'text-slate-300'}>
                      • <strong>Kas Sistemi:</strong> Z-Anatomy (
                      <code>4: Muscular system</code>, Draco GLB, ~2,15 MB)
                      {muscleMappingSummary
                        ? ` — ${muscleMappingSummary.totalMeshes} mesh (${muscleMappingSummary.matchedCoreCount} çekirdek kas parçası / ${muscleMappingSummary.uniqueCoreMusclesCovered} çekirdek kas)`
                        : ' — Katman açıldığında isteğe bağlı yüklenir'}
                    </li>
                  </ul>
                ) : (
                  <p className="mt-1 text-amber-300">
                    Gerçek iskelet modeli (<code>public/models/skeleton.glb</code>) henüz
                    yüklenmedi.
                  </p>
                )}
              </div>

              <div>
                <p className="font-medium text-slate-100">Zorunlu Açık Kaynak Atıfları</p>
                <ul className="mt-1.5 list-disc space-y-1.5 pl-4 text-slate-300">
                  <li>
                    <span className="font-medium text-slate-200">Z-Anatomy</span> (
                    <code>Models-of-human-anatomy</code> · <em>1: Skeletal system</em> ve{' '}
                    <em>4: Muscular system</em>) —{' '}
                    <span className="font-medium text-sky-300">CC BY-SA 4.0</span>
                  </li>
                  <li>
                    <span className="font-medium text-slate-200">
                      BodyParts3D / DBCLS
                    </span>{' '}
                    (The Database Center for Life Science — temel anatomi veri seti) —{' '}
                    <span className="font-medium text-sky-300">CC BY-SA 2.1 Japan</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Model Bilgisi ve Mesh Eşleştirme Müfettişi Modalı */}
      {statsOpen && modelStats && mappingSummary && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="model-stats-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-xs"
          onClick={() => setStatsOpen(false)}
        >
          <div
            className="flex max-h-[85dvh] w-full max-w-xl flex-col rounded-2xl border border-slate-700/80 bg-slate-900 p-5 text-slate-200 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="model-stats-title"
                  className="text-base font-semibold text-slate-100"
                >
                  Model Bilgisi ve Mesh Eşleştirme Özeti
                </h2>
                <p className="mt-0.5 text-xs text-slate-400">
                  Z-Anatomy · 1: Skeletal system · Eşleşme oranı: %
                  {mappingSummary.matchPercentage}
                </p>
              </div>
              <button
                type="button"
                aria-label="Kapat"
                onClick={() => setStatsOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2 text-center sm:grid-cols-4">
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-2.5">
                <p className="text-[11px] text-slate-400">Toplam Mesh</p>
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
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-2.5">
                <p className="text-[11px] text-slate-400">Eşleşmeyen</p>
                <p
                  className={`mt-0.5 text-sm font-semibold ${
                    mappingSummary.unmatchedCount === 0
                      ? 'text-emerald-300'
                      : 'text-amber-300'
                  }`}
                >
                  {mappingSummary.unmatchedCount.toLocaleString('tr-TR')}
                </p>
              </div>
            </div>

            {muscleMappingSummary && musclesStats && (
              <div className="mt-3 rounded-xl border border-rose-500/25 bg-rose-950/20 p-3 text-xs">
                <p className="font-semibold text-rose-200">
                  Kas Sistemi Modeli (muscles.glb) ·{' '}
                  {formatBytes(musclesStats.fileSizeBytes)}
                </p>
                <p className="mt-1 text-slate-300">
                  Toplam <strong>{muscleMappingSummary.totalMeshes}</strong> mesh (
                  {muscleMappingSummary.byCategory.muscle} kas gövdesi,{' '}
                  {muscleMappingSummary.byCategory.tendon} tendon,{' '}
                  {muscleMappingSummary.byCategory.fascia} fasya/kılıf) · Çekirdek
                  eşleşen: <strong>{muscleMappingSummary.matchedCoreCount}</strong> parça
                  ({muscleMappingSummary.uniqueCoreMusclesCovered} çekirdek FTR kası).
                </p>
              </div>
            )}

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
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
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-sky-500/40 bg-sky-500/15 px-3 text-xs font-medium text-sky-200 hover:bg-sky-500/25"
              >
                {copiedSummary ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    <span>Özet Kopyalandı</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Mesh Özetini Kopyala</span>
                  </>
                )}
              </button>
            </div>

            <div className="panel-scroll mt-3 min-h-0 flex-1 space-y-3 overflow-y-auto rounded-xl border border-slate-800 bg-slate-950/80 p-3 font-mono text-[11px]">
              {mappingSummary.unmatchedMeshNames.length > 0 && (
                <div>
                  <p className="font-sans text-xs font-semibold text-amber-300">
                    Eşleşmeyen Mesh İsimleri ({mappingSummary.unmatchedCount})
                  </p>
                  <div className="mt-1 space-y-1 text-amber-200/90">
                    {mappingSummary.unmatchedMeshNames.map((name, idx) => (
                      <div key={`unmatched-${name}-${idx}`} className="truncate">
                        • {name}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <p className="font-sans text-xs font-semibold text-emerald-300">
                  Eşleşen Mesh İsimleri ({mappingSummary.matchedCount} /{' '}
                  {mappingSummary.totalMeshes})
                </p>
                <div className="mt-1 space-y-1 text-slate-300">
                  {mappingSummary.matchedEntries.map((entry, idx) => (
                    <div key={`matched-${entry.meshName}-${idx}`} className="truncate">
                      • {entry.meshName} → [{entry.kind}] {entry.targetId} ({entry.side})
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
