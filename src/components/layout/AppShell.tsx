import { Suspense, lazy, useEffect, useState } from 'react';
import {
  AlertCircle,
  Camera,
  ChevronDown,
  ChevronUp,
  Info,
  MapPin,
  RefreshCw,
  X,
} from 'lucide-react';
import { getKeyPalpationLandmarks } from '../../data/landmarks';
import { MUSCLES_BY_ID } from '../../data/muscles';
import { REGION_FOCUS_MAP } from '../../data/regionFocus';
import { useViewerStore } from '../../store/useViewerStore';
import { useQuizStore } from '../../store/useQuizStore';
import { useStudyStore } from '../../store/useStudyStore';
import { TopBar } from './TopBar';
import { WebGLErrorBoundary } from '../viewer/WebGLErrorBoundary';
import { AnatomyCanvas } from '../../scene/AnatomyCanvas';
import { LoadingOverlay } from '../ui/LoadingOverlay';
import { ViewerToolbar } from '../viewer/ViewerToolbar';
import { HiddenMeshesPill } from '../viewer/HiddenMeshesPill';
import { BoneListPanel } from '../panels/BoneListPanel';
import { BoneInfoPanel } from '../panels/BoneInfoPanel';
import { QuizSetupModal } from '../quiz/QuizSetupModal';
import { QuizOverlay } from '../quiz/QuizOverlay';
import { QuizSummaryModal } from '../quiz/QuizSummaryModal';
import { AITeacherBar } from '../AITeacherBar';
import { DissectionToolbar } from '../DissectionToolbar';
import { ActiveClinicalBanner } from '../ActiveClinicalBanner';

const BellExamMode = lazy(() =>
  import('../BellExamMode').then((m) => ({ default: m.BellExamMode })),
);

function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia(query).matches;
  });

  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = (event: MediaQueryListEvent) => setMatches(event.matches);
    setMatches(mql.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, [query]);

  return matches;
}

export function AppShell() {
  const modelStatus = useViewerStore((s) => s.modelStatus);
  const errorMessage = useViewerStore((s) => s.errorMessage);
  const selectedBoneId = useViewerStore((s) => s.selectedBoneId);
  const selectedMuscleId = useViewerStore((s) => s.selectedMuscleId);
  const selectedJointId = useViewerStore((s) => s.selectedJointId);
  const selectedNerveId = useViewerStore((s) => s.selectedNerveId);
  const selectedVesselId = useViewerStore((s) => s.selectedVesselId);
  const selectedAuxiliaryId = useViewerStore((s) => s.selectedAuxiliaryId);
  const selectedMeshName = useViewerStore((s) => s.selectedMeshName);
  const vascularStatus = useViewerStore((s) => s.vascularStatus);
  const sheetState = useViewerStore((s) => s.sheetState);
  const showSkeleton = useViewerStore((s) => s.showSkeleton);
  const showInsertions = useViewerStore((s) => s.showInsertions);
  const showAllInsertions = useViewerStore((s) => s.showAllInsertions);
  const focusedInsertionMuscleId = useViewerStore(
    (s) => s.focusedInsertionMuscleId,
  );
  const planes = useViewerStore((s) => s.planes);
  const activeRegionFocus = useViewerStore((s) => s.activeRegionFocus);
  const selectedSystem = useViewerStore((s) => s.selectedSystem);
  const showSelectedLandmarks = useViewerStore((s) => s.showSelectedLandmarks);
  const selectedLandmarkId = useViewerStore((s) => s.selectedLandmarkId);
  const palpationMode = useViewerStore((s) => s.palpationMode);
  const landmarks = useViewerStore((s) => s.landmarks);
  const hiddenMeshNames = useViewerStore((s) => s.hiddenMeshNames);
  const togglePalpationMode = useViewerStore((s) => s.togglePalpationMode);
  const setShowAllInsertions = useViewerStore((s) => s.setShowAllInsertions);
  const setActiveRegionFocus = useViewerStore((s) => s.setActiveRegionFocus);

  const quizStage = useQuizStore((s) => s.stage);
  const bellExamStage = useStudyStore((s) => s.bellExam.stage);
  const isBellExamActive = bellExamStage === 'active';
  const quizMode = useQuizStore((s) => s.config.mode);

  const isDesktop = useMediaQuery('(min-width: 1280px)');
  const isWideSidePanel = useMediaQuery('(min-width: 1024px)');

  const [desktopListOpen, setDesktopListOpen] = useState(true);
  const [drawerListOpen, setDrawerListOpen] = useState(false);
  const [noticeCollapsed, setNoticeCollapsed] = useState(false);
  const [mobileCameraOpen, setMobileCameraOpen] = useState(false);

  const isQuizActive = quizStage === 'active' || isBellExamActive;
  const isListOpen = !isQuizActive && (isDesktop ? desktopListOpen : drawerListOpen);
  const hasSelection =
    !isQuizActive &&
    Boolean(
      selectedBoneId ||
        selectedMuscleId ||
        selectedJointId ||
        selectedNerveId ||
        selectedVesselId ||
        selectedSystem === 'vessel' ||
        selectedAuxiliaryId ||
        selectedMeshName,
    );

  const activePlaneGuides = [
    planes.sagittal
      ? {
          id: 'sagittal',
          dot: 'bg-sky-400',
          text: 'Sagittal: Fleksiyon / Ekstansiyon · Mediolateral Eksen',
        }
      : null,
    planes.frontal
      ? {
          id: 'frontal',
          dot: 'bg-emerald-400',
          text: 'Frontal: Abdüksiyon / Addüksiyon · Anteroposterior Eksen',
        }
      : null,
    planes.transverse
      ? {
          id: 'transverse',
          dot: 'bg-amber-400',
          text: 'Transvers: İnt. / Ekst. Rotasyon · Vertikal Eksen',
        }
      : null,
  ].filter(Boolean) as Array<{ id: string; dot: string; text: string }>;

  useEffect(() => {
    if (!hasSelection || sheetState !== 'minimized') {
      setMobileCameraOpen(false);
    }
  }, [hasSelection, sheetState]);

  useEffect(() => {
    if (isQuizActive) {
      setDrawerListOpen(false);
    }
  }, [isQuizActive]);

  // Masaüstü Ctrl+K / Cmd+K kısayolu: Yapılar panelini açıp evrensel aramaya odaklan
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isQuizActive) return;
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (isDesktop) {
          setDesktopListOpen(true);
        } else {
          setDrawerListOpen(true);
        }
        window.setTimeout(() => {
          const input = document.getElementById(
            'anatomy-universal-search',
          ) as HTMLInputElement | null;
          input?.focus();
          input?.select();
        }, 40);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isDesktop, isQuizActive]);

  const handleToggleList = () => {
    if (isQuizActive) return;
    if (isDesktop) {
      setDesktopListOpen((prev) => !prev);
    } else {
      setDrawerListOpen((prev) => !prev);
    }
  };

  const isLandmarkGuideStripActive =
    hasSelection &&
    selectedSystem === 'bone' &&
    (Boolean(selectedLandmarkId) || showSelectedLandmarks);

  return (
    <div className="flex h-[100dvh] w-full flex-col overflow-hidden bg-slate-950 text-slate-100">
      <TopBar isListOpen={isListOpen} onToggleList={handleToggleList} />

      <div className="relative flex min-h-0 w-full flex-1 overflow-hidden">
        {/* Masaüstü (>= 1280px) sabit daraltılabilir sol kemik listesi — sınavda spoiler olmaması için gizli */}
        {!isQuizActive && isDesktop && desktopListOpen && (
          <div className="h-full w-[300px] shrink-0 border-r border-slate-800/90">
            <BoneListPanel />
          </div>
        )}

        {/* Telefon ve Tablet (< 1280px) açılır-kapanır sol çekmece */}
        {!isQuizActive && !isDesktop && drawerListOpen && (
          <div className="fixed inset-0 z-40 flex">
            <div
              className="fixed inset-0 bg-slate-950/65 backdrop-blur-[1px]"
              onClick={() => setDrawerListOpen(false)}
              aria-hidden="true"
            />
            <div className="relative z-10 h-full w-[min(88vw,340px)] max-w-full border-r border-slate-800 shadow-2xl">
              <BoneListPanel
                showCloseButton
                onClose={() => setDrawerListOpen(false)}
                onSelectBone={() => setDrawerListOpen(false)}
              />
            </div>
          </div>
        )}

        {/* Merkez 3D Görüntüleyici Alanı */}
        <main className="relative min-h-0 min-w-0 flex-1 overflow-hidden">
          <WebGLErrorBoundary>
            <AnatomyCanvas />
          </WebGLErrorBoundary>

          <LoadingOverlay />

          {/* Normal laboratuvar üst yığını: AI Öğretmen + Bölgesel Odak + Origo/Insertio + Düzlem Rehberi + Palpasyon + HiddenMeshesPill */}
          {!isQuizActive && (
            <div className="pointer-events-none absolute top-2.5 right-2.5 left-2.5 z-10 flex flex-col items-center gap-1.5 sm:top-3 sm:right-4 sm:left-4">
              <AITeacherBar />
              {(vascularStatus === 'checking' || vascularStatus === 'loading') && (
                <div className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-red-400/35 bg-slate-950/90 px-3 py-1 text-[11px] font-medium text-red-200 shadow-lg backdrop-blur-md">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-red-500" />
                  <span>Damar modeli yükleniyor...</span>
                </div>
              )}
              {activeRegionFocus !== 'all' && (
                <div className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-sky-400/45 bg-slate-950/85 px-3 py-1 text-[11px] text-sky-100 shadow-xl backdrop-blur-md">
                  <span>
                    Odak: <strong>{REGION_FOCUS_MAP[activeRegionFocus].labelTr}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveRegionFocus('all')}
                    className="inline-flex h-5 items-center gap-1 rounded-full border border-sky-400/40 bg-sky-500/20 px-2 text-[10px] font-medium text-sky-100 hover:bg-sky-500/35"
                  >
                    <span>Tüm Vücut</span>
                    <X className="h-3 w-3" />
                  </button>
                </div>
              )}

              {showInsertions && (
                <div className="pointer-events-auto inline-flex max-w-full flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-full border border-white/10 bg-slate-950/80 px-3 py-1 text-[11px] text-slate-200 shadow-xl backdrop-blur-md">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-red-500" />
                    <span>Origo (Başlangıç)</span>
                  </span>
                  <span className="text-slate-600">|</span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-blue-500" />
                    <span>Insertio (Sonlanma)</span>
                  </span>
                  {!showAllInsertions &&
                    (focusedInsertionMuscleId ||
                      (selectedSystem === 'muscle' && selectedMuscleId)) && (
                      <button
                        type="button"
                        onClick={() => setShowAllInsertions(true)}
                        className="rounded-full border border-white/15 bg-slate-800/90 px-2 py-0.5 text-[10px] font-medium text-sky-200 hover:bg-slate-700"
                      >
                        {MUSCLES_BY_ID[
                          focusedInsertionMuscleId || selectedMuscleId || ''
                        ]?.nameTr ?? 'Seçili Kas'}{' '}
                        · Tümü
                      </button>
                    )}
                </div>
              )}

              {activePlaneGuides.length > 0 && (
                <div className="pointer-events-auto inline-flex max-w-full flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-full border border-white/10 bg-slate-950/80 px-3 py-1 text-[10.5px] text-slate-200 shadow-xl backdrop-blur-md">
                  {activePlaneGuides.map((g) => (
                    <span key={g.id} className="inline-flex items-center gap-1.5">
                      <span className={`h-2 w-2 shrink-0 rounded-full ${g.dot}`} />
                      <span>{g.text}</span>
                    </span>
                  ))}
                </div>
              )}

              {showSkeleton && palpationMode && (
                <div className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-white/12 bg-slate-950/80 px-3 py-1 text-[11px] text-sky-100 shadow-xl backdrop-blur-md">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                  <span>
                    FTR Palpasyon (
                    {getKeyPalpationLandmarks(landmarks, hiddenMeshNames).length}{' '}
                    nokta)
                  </span>
                  <button
                    type="button"
                    onClick={togglePalpationMode}
                    aria-label="FTR Palpasyon Modunu kapat"
                    className="inline-flex h-5 items-center gap-1 rounded-full border border-sky-400/40 bg-sky-500/20 px-2 text-[10px] font-medium text-sky-100 hover:bg-sky-500/35"
                  >
                    <X className="h-3 w-3" />
                    <span>Kapat</span>
                  </button>
                </div>
              )}
              <HiddenMeshesPill />
            </div>
          )}

          {/* Aktif 3D Pratik (Çan) Sınav katmanı */}
          {isQuizActive && <QuizOverlay />}

          {/* Model Bekleniyor bilgi kartı */}
          {!isQuizActive && modelStatus === 'missing' && !hasSelection && (
            <div className="pointer-events-none absolute top-2.5 right-2.5 left-2.5 z-10 flex justify-start sm:top-3.5 sm:right-auto sm:left-3.5">
              <div className="pointer-events-auto w-full max-w-sm rounded-xl border border-amber-500/30 bg-slate-900/90 text-slate-200 shadow-xl backdrop-blur-md">
                <button
                  type="button"
                  onClick={() => setNoticeCollapsed((v) => !v)}
                  aria-expanded={!noticeCollapsed}
                  className="flex min-h-10 w-full items-center justify-between gap-2 px-3.5 py-2 text-left"
                >
                  <span className="flex items-center gap-2 text-xs font-semibold text-amber-300">
                    <Info className="h-4 w-4 shrink-0" />
                    Referans Sahne · Model Bekleniyor
                  </span>
                  {noticeCollapsed ? (
                    <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
                  ) : (
                    <ChevronUp className="h-4 w-4 shrink-0 text-slate-400" />
                  )}
                </button>

                {!noticeCollapsed && (
                  <div className="border-t border-slate-800/80 px-3.5 pt-2.5 pb-3 text-xs leading-relaxed text-slate-300">
                    <p>
                      Gerçek iskelet modeli (
                      <code className="rounded bg-slate-800 px-1 py-0.5 text-[11px] text-amber-200">
                        public/models/skeleton.glb
                      </code>
                      ) henüz eklenmedi.
                    </p>
                    <p className="mt-1.5 text-slate-400">
                      Kamera kontrollerini bu sahnede, 25 temel kemiğin anatomik
                      bilgilerini ise <strong>Kemikler</strong> panelinden hemen
                      inceleyebilirsiniz.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Model yükleme hatası bildirimi */}
          {modelStatus === 'error' && (
            <div
              role="alert"
              className="pointer-events-none absolute top-3 right-3 left-3 z-20 flex justify-center sm:top-4"
            >
              <div className="pointer-events-auto flex w-full max-w-md items-start gap-3 rounded-xl border border-rose-500/35 bg-slate-900/95 p-3.5 text-xs text-slate-200 shadow-xl backdrop-blur-md">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-rose-300">Model Yükleme Hatası</p>
                  <p className="mt-1 leading-relaxed text-slate-300">
                    {errorMessage ?? 'skeleton.glb dosyası yüklenirken hata oluştu.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="inline-flex min-h-9 shrink-0 items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 text-xs font-medium text-slate-100 hover:bg-slate-700"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Yenile
                </button>
              </div>
            </div>
          )}

          {/* Aktif Klinik Mod Rozeti (Üst-orta, AITeacherBar altında) */}
          <div className="pointer-events-none absolute top-3 inset-x-0 z-10 flex justify-center px-2">
            <ActiveClinicalBanner />
          </div>

          {/* Diseksiyon yüzen araç çubuğu (alt orta; üst AITeacherBar ve mobil Bottom Sheet ile çakışmaz) */}
          <div
            className={`pointer-events-none absolute inset-x-0 z-20 flex justify-center px-2 ${
              !isWideSidePanel && hasSelection && sheetState === 'minimized'
                ? isLandmarkGuideStripActive
                  ? 'bottom-[calc(10.1rem+env(safe-area-inset-bottom))]'
                  : 'bottom-[calc(7.9rem+env(safe-area-inset-bottom))]'
                : 'bottom-[calc(4.6rem+env(safe-area-inset-bottom))] sm:bottom-[calc(4.4rem+env(safe-area-inset-bottom))]'
            }`}
          >
            <DissectionToolbar
              hiddenBySheet={
                !isWideSidePanel && hasSelection && sheetState !== 'minimized'
              }
            />
          </div>

          {/* Alt Kamera Araç Çubuğu:
              - Sınavda 'find_on_3d' modunda her zaman erişilebilir; 'identify_from_3d' modunda 4 şıkla çakışmaması için gizli
              - Normal modda: masaüstü/yatay tablette veya mobil seçim yokken alt konumda
              - Mobil/dikey tablette panel minimized iken çakışmasız "Kamera" aç/kapa düğmesi */}
          {(isQuizActive
            ? quizMode === 'find_on_3d'
            : isWideSidePanel || !hasSelection) && <ViewerToolbar />}

          {!isQuizActive &&
            !isWideSidePanel &&
            hasSelection &&
            sheetState === 'minimized' &&
            !mobileCameraOpen && (
              <div
                className={`pointer-events-none absolute right-3 z-20 ${
                  isLandmarkGuideStripActive
                    ? 'bottom-[calc(7.1rem+env(safe-area-inset-bottom))]'
                    : 'bottom-[calc(4.9rem+env(safe-area-inset-bottom))]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setMobileCameraOpen(true)}
                  aria-label="Kamera ve görünüm kontrollerini aç"
                  className="pointer-events-auto inline-flex h-10 items-center gap-1.5 rounded-full border border-slate-700/85 bg-slate-900/92 px-3.5 text-xs font-medium text-slate-100 shadow-xl backdrop-blur-md transition-colors hover:bg-slate-800"
                >
                  <Camera className="h-4 w-4 text-sky-400" />
                  <span>Kamera</span>
                </button>
              </div>
            )}

          {!isQuizActive &&
            !isWideSidePanel &&
            hasSelection &&
            sheetState === 'minimized' &&
            mobileCameraOpen && (
              <ViewerToolbar
                dockedAboveStrip
                tallStrip={isLandmarkGuideStripActive}
                onCloseDocked={() => setMobileCameraOpen(false)}
              />
            )}
        </main>

        {/* Yatay Tablet (>= 1024px) ve Masaüstü (>= 1280px) Sağ Bilgi Paneli */}
        {!isQuizActive && isWideSidePanel && hasSelection && (
          <BoneInfoPanel variant="sidebar" />
        )}
      </div>

      {/* Telefon (< 768px) ve Dikey Tablet (768px–1023px) 3 Kademeli Alt Çekmece */}
      {!isQuizActive && !isWideSidePanel && hasSelection && (
        <BoneInfoPanel variant="sheet" />
      )}

      {/* Pratik Sınav Kurulum ve Bitiş Özeti Modalları */}
      <QuizSetupModal />
      <QuizSummaryModal />

      {/* FAZ 5 — 45 sn Yazılı Zil Sınavı (Lazy Chunk) */}
      <Suspense fallback={null}>
        <BellExamMode />
      </Suspense>
    </div>
  );
}
