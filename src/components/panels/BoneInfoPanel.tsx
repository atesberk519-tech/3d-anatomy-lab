import { useEffect, useMemo, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Compass,
  Copy,
  Crosshair,
  Eye,
  EyeOff,
  Focus,
  Info,
  Link2,
  MapPin,
  Star,
  Tag,
  X,
} from 'lucide-react';
import {
  BONES_BY_ID,
  BONE_CLASS_LABELS,
  BONE_REGION_MAP,
} from '../../data/bones';
import {
  MUSCLES_BY_ID,
  MUSCLE_LAYER_LABELS,
  MUSCLE_REGION_MAP,
  getMusclesForBone,
} from '../../data/muscles';
import {
  JOINTS_BY_ID,
  JOINT_REGION_MAP,
  JOINT_TYPE_LABELS,
} from '../../data/joints';
import {
  NERVES_BY_ID,
  NERVE_PLEXUS_MAP,
  NERVE_TYPE_LABELS,
  getNervesForMuscle,
} from '../../data/nerves';
import { AUXILIARY_STRUCTURES } from '../../data/meshMap';
import { getLandmarksForSelection } from '../../data/landmarks';
import { useViewerStore } from '../../store/useViewerStore';
import { useProgressStore } from '../../store/useProgressStore';
import { PronounceButton } from '../PronounceButton';
import { CompartmentBreadcrumb } from './CompartmentBreadcrumb';
import { ClinicalEntityActions } from './ClinicalEntityActions';
import { VesselInfoView } from './VesselInfoView';
import { stopPronunciation } from '../../utils/pronunciation';
import type { AnatomicalSide, MuscleMeshCategory } from '../../types/anatomy';

interface BoneInfoPanelProps {
  /** 'sheet' mobil ve dikey tablette alttan açılır; 'sidebar' yatay tablet/masaüstünde sağa yerleşir */
  variant: 'sheet' | 'sidebar';
}

const SWIPE_THRESHOLD_PX = 32;
const LONG_SWIPE_THRESHOLD_PX = 140;

function getSideBadgeLabel(
  selectedSide: AnatomicalSide | null,
  bonePairing: 'paired' | 'unpaired' | null,
): string | null {
  if (selectedSide === 'left') return 'Sol (Sinister)';
  if (selectedSide === 'right') return 'Sağ (Dexter)';
  if (selectedSide === 'midline' || bonePairing === 'unpaired') {
    return 'Orta Hat (Tek)';
  }
  if (bonePairing === 'paired') return 'Çift Yapı (Sağ / Sol)';
  return null;
}

function getShortSideChip(selectedSide: AnatomicalSide | null): string | null {
  if (selectedSide === 'left') return 'Sol';
  if (selectedSide === 'right') return 'Sağ';
  return null;
}

function getMuscleCategoryLabel(cat: MuscleMeshCategory | null): string {
  if (cat === 'tendon') return 'Tendon / Aponevroz';
  if (cat === 'fascia') return 'Fasya / Bursa / Kılıf';
  return 'Kas Gövdesi';
}

export function BoneInfoPanel({ variant }: BoneInfoPanelProps) {
  const selectedSystem = useViewerStore((s) => s.selectedSystem);
  const selectedBoneId = useViewerStore((s) => s.selectedBoneId);
  const selectedAuxiliaryId = useViewerStore((s) => s.selectedAuxiliaryId);
  const selectedMuscleId = useViewerStore((s) => s.selectedMuscleId);
  const selectedMuscleMeshCategory = useViewerStore(
    (s) => s.selectedMuscleMeshCategory,
  );
  const selectedInsertionType = useViewerStore((s) => s.selectedInsertionType);
  const selectedJointId = useViewerStore((s) => s.selectedJointId);
  const selectedJointType = useViewerStore((s) => s.selectedJointType);
  const selectedNerveId = useViewerStore((s) => s.selectedNerveId);
  const selectedMeshName = useViewerStore((s) => s.selectedMeshName);
  const selectedPartLabel = useViewerStore((s) => s.selectedPartLabel);
  const selectedSide = useViewerStore((s) => s.selectedSide);
  const isIsolated = useViewerStore((s) => s.isIsolated);

  if (selectedSystem === 'vessel') {
    return <VesselInfoView variant={variant} />;
  }
  const showReferenceSkeletonOnMuscleIsolate = useViewerStore(
    (s) => s.showReferenceSkeletonOnMuscleIsolate,
  );
  const show3DLabel = useViewerStore((s) => s.show3DLabel);
  const showSelectedLandmarks = useViewerStore((s) => s.showSelectedLandmarks);
  const showAllLandmarkDetails = useViewerStore((s) => s.showAllLandmarkDetails);
  const landmarks = useViewerStore((s) => s.landmarks);
  const selectedLandmarkId = useViewerStore((s) => s.selectedLandmarkId);
  const hiddenMeshNames = useViewerStore((s) => s.hiddenMeshNames);
  const modelStatus = useViewerStore((s) => s.modelStatus);
  const musclesStatus = useViewerStore((s) => s.musclesStatus);
  const jointsStatus = useViewerStore((s) => s.jointsStatus);
  const nervesStatus = useViewerStore((s) => s.nervesStatus);
  const studyMode = useViewerStore((s) => s.studyMode);
  const sheetState = useViewerStore((s) => s.sheetState);

  const clearSelection = useViewerStore((s) => s.clearSelection);
  const toggleIsolation = useViewerStore((s) => s.toggleIsolation);
  const toggleReferenceSkeletonOnMuscleIsolate = useViewerStore(
    (s) => s.toggleReferenceSkeletonOnMuscleIsolate,
  );
  const requestHideSelection = useViewerStore((s) => s.requestHideSelection);
  const reFocusSelected = useViewerStore((s) => s.reFocusSelected);
  const toggle3DLabel = useViewerStore((s) => s.toggle3DLabel);
  const toggleShowSelectedLandmarks = useViewerStore(
    (s) => s.toggleShowSelectedLandmarks,
  );
  const toggleShowAllLandmarkDetails = useViewerStore(
    (s) => s.toggleShowAllLandmarkDetails,
  );
  const selectLandmark = useViewerStore((s) => s.selectLandmark);
  const clearSelectedLandmark = useViewerStore((s) => s.clearSelectedLandmark);
  const selectBoneFromList = useViewerStore((s) => s.selectBoneFromList);
  const jumpFromMuscleToBone = useViewerStore((s) => s.jumpFromMuscleToBone);
  const jumpFromBoneToMuscle = useViewerStore((s) => s.jumpFromBoneToMuscle);
  const viewMuscleInsertionsOnBone = useViewerStore(
    (s) => s.viewMuscleInsertionsOnBone,
  );
  const jumpFromInsertionToMuscle = useViewerStore(
    (s) => s.jumpFromInsertionToMuscle,
  );
  const jumpFromMuscleToNerve = useViewerStore((s) => s.jumpFromMuscleToNerve);
  const jumpFromNerveToMuscle = useViewerStore((s) => s.jumpFromNerveToMuscle);
  const isolateNerveWithInnervatedMuscles = useViewerStore(
    (s) => s.isolateNerveWithInnervatedMuscles,
  );
  const jumpFromJointToBone = useViewerStore((s) => s.jumpFromJointToBone);
  const setShowMuscles = useViewerStore((s) => s.setShowMuscles);
  const setStudyMode = useViewerStore((s) => s.setStudyMode);
  const setSheetState = useViewerStore((s) => s.setSheetState);

  const studiedBoneIds = useProgressStore((s) => s.studiedBoneIds);
  const starredBoneIds = useProgressStore((s) => s.starredBoneIds);
  const wrongBoneIds = useProgressStore((s) => s.wrongBoneIds);
  const studiedMuscleIds = useProgressStore((s) => s.studiedMuscleIds);
  const starredMuscleIds = useProgressStore((s) => s.starredMuscleIds);
  const studiedJointIds = useProgressStore((s) => s.studiedJointIds);
  const starredJointIds = useProgressStore((s) => s.starredJointIds);
  const studiedNerveIds = useProgressStore((s) => s.studiedNerveIds);
  const starredNerveIds = useProgressStore((s) => s.starredNerveIds);
  const toggleStudied = useProgressStore((s) => s.toggleStudied);
  const toggleStarred = useProgressStore((s) => s.toggleStarred);
  const toggleMuscleStudied = useProgressStore((s) => s.toggleMuscleStudied);
  const toggleMuscleStarred = useProgressStore((s) => s.toggleMuscleStarred);
  const toggleJointStudied = useProgressStore((s) => s.toggleJointStudied);
  const toggleJointStarred = useProgressStore((s) => s.toggleJointStarred);
  const toggleNerveStudied = useProgressStore((s) => s.toggleNerveStudied);
  const toggleNerveStarred = useProgressStore((s) => s.toggleNerveStarred);
  const clearBoneWrong = useProgressStore((s) => s.clearBoneWrong);

  const [copiedMesh, setCopiedMesh] = useState(false);
  const [showLandmarksTab, setShowLandmarksTab] = useState(false);
  const dragStartRef = useRef<{ y: number; pointerId: number } | null>(null);

  // Seçim değiştiğinde veya bilgi paneli kapandığında devam eden telaffuzu otomatik durdur
  useEffect(() => {
    stopPronunciation();
  }, [
    selectedSystem,
    selectedBoneId,
    selectedMuscleId,
    selectedJointId,
    selectedNerveId,
    selectedAuxiliaryId,
    selectedMeshName,
    selectedLandmarkId,
  ]);

  useEffect(() => {
    return () => {
      stopPronunciation();
    };
  }, []);

  const selectionLandmarks = useMemo(
    () =>
      selectedSystem === 'bone'
        ? getLandmarksForSelection(landmarks, {
            selectedMeshName,
            selectedBoneId,
            selectedAuxiliaryId,
            hiddenMeshNames,
            keyOnly: !showAllLandmarkDetails,
          })
        : [],
    [
      selectedSystem,
      landmarks,
      selectedMeshName,
      selectedBoneId,
      selectedAuxiliaryId,
      hiddenMeshNames,
      showAllLandmarkDetails,
    ],
  );

  const keyOnlyLandmarksCount = useMemo(
    () =>
      selectedSystem === 'bone'
        ? getLandmarksForSelection(landmarks, {
            selectedMeshName,
            selectedBoneId,
            selectedAuxiliaryId,
            hiddenMeshNames,
            keyOnly: true,
          }).length
        : 0,
    [
      selectedSystem,
      landmarks,
      selectedMeshName,
      selectedBoneId,
      selectedAuxiliaryId,
      hiddenMeshNames,
    ],
  );

  const allDetailLandmarksCount = useMemo(
    () =>
      selectedSystem === 'bone'
        ? getLandmarksForSelection(landmarks, {
            selectedMeshName,
            selectedBoneId,
            selectedAuxiliaryId,
            hiddenMeshNames,
            keyOnly: false,
          }).length
        : 0,
    [
      selectedSystem,
      landmarks,
      selectedMeshName,
      selectedBoneId,
      selectedAuxiliaryId,
      hiddenMeshNames,
    ],
  );

  const activeLandmarkIndex = useMemo(
    () => selectionLandmarks.findIndex((lm) => lm.id === selectedLandmarkId),
    [selectionLandmarks, selectedLandmarkId],
  );

  const activeLandmark = useMemo(
    () =>
      (activeLandmarkIndex >= 0
        ? selectionLandmarks[activeLandmarkIndex]
        : landmarks.find((lm) => lm.id === selectedLandmarkId)) ?? null,
    [selectionLandmarks, activeLandmarkIndex, landmarks, selectedLandmarkId],
  );

  const relatedMusclesForBone = useMemo(
    () => (selectedBoneId ? getMusclesForBone(selectedBoneId) : []),
    [selectedBoneId],
  );

  const relatedNervesForMuscle = useMemo(
    () => (selectedMuscleId ? getNervesForMuscle(selectedMuscleId) : []),
    [selectedMuscleId],
  );

  const hasSelection = Boolean(
    selectedBoneId ||
      selectedMuscleId ||
      selectedJointId ||
      selectedNerveId ||
      selectedAuxiliaryId ||
      selectedMeshName,
  );
  if (!hasSelection) {
    return null;
  }

  const isMuscleSelection = selectedSystem === 'muscle';
  const isInsertionSelection = selectedSystem === 'insertion';
  const isJointSelection = selectedSystem === 'joint';
  const isNerveSelection = selectedSystem === 'nerve';
  const bone =
    selectedSystem === 'bone' && selectedBoneId
      ? BONES_BY_ID[selectedBoneId] ?? null
      : null;
  const auxiliary =
    selectedSystem === 'bone' && selectedAuxiliaryId
      ? AUXILIARY_STRUCTURES[selectedAuxiliaryId] ?? null
      : null;
  const muscle =
    (isMuscleSelection || isInsertionSelection) && selectedMuscleId
      ? MUSCLES_BY_ID[selectedMuscleId] ?? null
      : null;
  const joint =
    isJointSelection && selectedJointId
      ? JOINTS_BY_ID[selectedJointId] ?? null
      : null;
  const nerve =
    isNerveSelection && selectedNerveId
      ? NERVES_BY_ID[selectedNerveId] ?? null
      : null;

  const isStudied = bone
    ? studiedBoneIds.includes(bone.id)
    : muscle
      ? studiedMuscleIds.includes(muscle.id)
      : joint
        ? studiedJointIds.includes(joint.id)
        : nerve
          ? studiedNerveIds.includes(nerve.id)
          : false;
  const isStarred = bone
    ? starredBoneIds.includes(bone.id)
    : muscle
      ? starredMuscleIds.includes(muscle.id)
      : joint
        ? starredJointIds.includes(joint.id)
        : nerve
          ? starredNerveIds.includes(nerve.id)
          : false;
  const isWrong = bone ? wrongBoneIds.includes(bone.id) : false;

  const sideLabel = getSideBadgeLabel(selectedSide, bone ? bone.side : null);
  const shortSideChip = getShortSideChip(selectedSide);
  const isSheet = variant === 'sheet';
  const is3DReady = isMuscleSelection
    ? musclesStatus === 'loaded'
    : isJointSelection
      ? jointsStatus === 'loaded'
      : isNerveSelection
        ? nervesStatus === 'loaded'
        : modelStatus === 'loaded';

  const primaryTitle = activeLandmark
    ? activeLandmark.nameTr ?? activeLandmark.nameEn
    : isInsertionSelection
      ? muscle
        ? muscle.nameTr
        : selectedPartLabel || 'Kas Tutunma İzi'
      : joint
        ? joint.nameTr
        : isJointSelection
          ? selectedPartLabel || selectedMeshName || 'Eklem / Bağ Yapısı'
          : nerve
            ? nerve.nameTr
            : isNerveSelection
              ? selectedPartLabel || selectedMeshName || 'Sinir Yapısı'
              : muscle
                ? muscle.nameTr
                : bone
                  ? bone.nameTr
                  : auxiliary
                    ? auxiliary.nameTr
                    : selectedPartLabel || '3D Anatomik Yapı';

  const secondaryTitle = activeLandmark
    ? activeLandmark.nameLa ?? `${bone ? bone.nameTr : activeLandmark.meshName}`
    : isInsertionSelection
      ? selectedInsertionType === 'origin'
        ? `Origo (Başlangıç)${muscle ? ` · ${muscle.nameLa}` : ''}`
        : selectedInsertionType === 'insertion'
          ? `Insertio (Sonlanma)${muscle ? ` · ${muscle.nameLa}` : ''}`
          : muscle?.nameLa ?? 'Tutunma İzi'
      : joint
        ? joint.nameLa
        : isJointSelection
          ? selectedJointType
            ? JOINT_TYPE_LABELS[selectedJointType]
            : 'Eklem / Bağ'
          : nerve
            ? `${nerve.nameLa} · ${nerve.spinalRoots}`
            : isNerveSelection
              ? 'Periferik Sinir Sistemi'
              : muscle
                ? muscle.nameLa
                : bone
                  ? bone.nameLa
                  : auxiliary
                    ? auxiliary.nameLa
                    : isMuscleSelection
                      ? getMuscleCategoryLabel(selectedMuscleMeshCategory)
                      : selectedMeshName || '';

  const pronounceableLatin: string | null = activeLandmark
    ? activeLandmark.nameLa
    : isInsertionSelection
      ? muscle?.nameLa ?? null
      : joint
        ? joint.nameLa
        : nerve
          ? nerve.nameLa
          : muscle
            ? muscle.nameLa
            : bone
              ? bone.nameLa
              : auxiliary
                ? auxiliary.nameLa
                : null;

  const pronounceTone: 'sky' | 'rose' | 'teal' | 'amber' = activeLandmark
    ? 'sky'
    : joint
      ? 'teal'
      : nerve
        ? 'amber'
        : muscle
          ? 'rose'
          : 'sky';

  const handleCopyMeshName = async () => {
    if (!selectedMeshName) return;
    try {
      await navigator.clipboard.writeText(selectedMeshName);
      setCopiedMesh(true);
      window.setTimeout(() => setCopiedMesh(false), 1800);
    } catch {
      // Pano erişimi kısıtlıysa sessizce geç
    }
  };

  const handleSwipeStart = (event: ReactPointerEvent<HTMLElement>) => {
    if (!event.isPrimary) return;
    dragStartRef.current = { y: event.clientY, pointerId: event.pointerId };
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Bazı tarayıcılarda capture desteklenmeyebilir
    }
  };

  const handleSwipeEnd = (event: ReactPointerEvent<HTMLElement>) => {
    const start = dragStartRef.current;
    if (!start || start.pointerId !== event.pointerId) return;
    dragStartRef.current = null;

    const deltaY = event.clientY - start.y;

    if (deltaY >= SWIPE_THRESHOLD_PX) {
      if (sheetState === 'full') {
        setSheetState(deltaY >= LONG_SWIPE_THRESHOLD_PX ? 'minimized' : 'half');
      } else if (sheetState === 'half') {
        setSheetState('minimized');
      }
      return;
    }

    if (deltaY <= -SWIPE_THRESHOLD_PX) {
      if (sheetState === 'minimized') {
        setSheetState(deltaY <= -LONG_SWIPE_THRESHOLD_PX ? 'full' : 'half');
      } else if (sheetState === 'half') {
        setSheetState('full');
      }
      return;
    }

    if (Math.abs(deltaY) < 12) {
      if (sheetState === 'minimized') {
        setSheetState('half');
      } else if (sheetState === 'half') {
        setSheetState('full');
      } else {
        setSheetState('half');
      }
    }
  };

  const handleStepDown = () => {
    if (sheetState === 'full') {
      setSheetState('half');
    } else {
      setSheetState('minimized');
    }
  };

  const handleStepUp = () => {
    if (sheetState === 'minimized') {
      setSheetState('half');
    } else if (sheetState === 'half') {
      setSheetState('full');
    }
  };

  const handleStepLandmark = (direction: -1 | 1) => {
    if (selectionLandmarks.length === 0) return;
    if (!showSelectedLandmarks) {
      toggleShowSelectedLandmarks();
    }
    const nextIdx =
      activeLandmarkIndex === -1
        ? direction > 0
          ? 0
          : selectionLandmarks.length - 1
        : (activeLandmarkIndex + direction + selectionLandmarks.length) %
          selectionLandmarks.length;
    selectLandmark(selectionLandmarks[nextIdx], {
      focus: true,
      from3D: isSheet && sheetState === 'minimized',
    });
  };

  // ===================== 1) MOBİL / DİKEY TABLET — MİNİMİZE ŞERİT (~70px / Çıkıntı Rehberi ~96px) =====================
  if (isSheet && sheetState === 'minimized') {
    const showLandmarkGuideBar =
      !isMuscleSelection &&
      (Boolean(activeLandmark) ||
        (showSelectedLandmarks && selectionLandmarks.length > 0));

    return (
      <section
        aria-label={
          showLandmarkGuideBar
            ? 'Anatomik çıkıntı rehber şeridi'
            : 'Seçili yapı alt şeridi'
        }
        className="fixed inset-x-0 bottom-0 z-30 mx-auto w-full max-w-2xl rounded-t-2xl border-x border-t border-sky-500/40 bg-slate-950/96 text-slate-100 shadow-2xl backdrop-blur-md"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <div
          onPointerDown={handleSwipeStart}
          onPointerUp={handleSwipeEnd}
          onPointerCancel={() => {
            dragStartRef.current = null;
          }}
          className="flex w-full cursor-grab touch-none items-center justify-center pt-1.5 pb-0.5 active:cursor-grabbing"
          aria-hidden="true"
        >
          <span className="h-1 w-9 rounded-full bg-slate-600" />
        </div>

        {showLandmarkGuideBar ? (
          <div className="px-3 pb-2">
            {/* Üst satır: Numara + Türkçe/Latince Ad + < / > Oklar + Pin Kapat / Aç / Temizle */}
            <div className="flex min-h-[42px] items-center justify-between gap-1.5">
              <div className="flex min-w-0 flex-1 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSheetState('half')}
                  className="flex min-w-0 flex-1 items-center gap-2 py-0.5 text-left"
                  title="Detaylı anatomik bilgiyi aç"
                >
                  <span className="flex h-6 min-w-6 shrink-0 items-center justify-center rounded-full bg-sky-400 px-1 text-[11px] font-bold text-slate-950">
                    {activeLandmarkIndex >= 0 ? activeLandmarkIndex + 1 : '•'}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-[13px] font-semibold text-slate-50">
                        {activeLandmark
                          ? activeLandmark.nameTr ?? activeLandmark.nameEn
                          : `${bone ? bone.nameTr : primaryTitle} · Çıkıntılar`}
                      </span>
                      {shortSideChip && (
                        <span className="shrink-0 rounded bg-sky-500/20 px-1 py-0.5 text-[10px] font-semibold text-sky-200">
                          {shortSideChip}
                        </span>
                      )}
                    </div>
                    <p className="truncate text-[11px] italic text-sky-300/90">
                      {activeLandmark
                        ? activeLandmark.nameLa ??
                          (bone ? bone.nameTr : activeLandmark.meshName)
                        : `${selectionLandmarks.length} temel FTR noktası`}
                    </p>
                  </div>
                </button>

                {activeLandmark?.nameLa && (
                  <PronounceButton
                    text={activeLandmark.nameLa}
                    size="md"
                    tone="sky"
                  />
                )}
              </div>

              <div className="flex shrink-0 items-center gap-1">
                {selectionLandmarks.length > 0 && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleStepLandmark(-1)}
                      aria-label="Önceki çıkıntı"
                      title="Önceki Çıkıntı"
                      className="flex h-9 w-8 items-center justify-center rounded-xl border border-slate-700/90 bg-slate-900 text-slate-100 transition-colors hover:bg-slate-800"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>

                    <span className="min-w-[30px] text-center text-[11px] font-semibold text-sky-200 tabular-nums">
                      {activeLandmarkIndex >= 0 ? activeLandmarkIndex + 1 : 0}/
                      {selectionLandmarks.length}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleStepLandmark(1)}
                      aria-label="Sonraki çıkıntı"
                      title="Sonraki Çıkıntı"
                      className="flex h-9 w-8 items-center justify-center rounded-xl border border-slate-700/90 bg-slate-900 text-slate-100 transition-colors hover:bg-slate-800"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </>
                )}

                {showSelectedLandmarks && (
                  <button
                    type="button"
                    onClick={toggleShowSelectedLandmarks}
                    aria-pressed={true}
                    aria-label="Çıkıntı pinlerini gizle"
                    title="Çıkıntı Pinlerini Gizle"
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-sky-400/60 bg-sky-500/20 text-sky-200 transition-colors hover:bg-sky-500/30"
                  >
                    <MapPin className="h-4 w-4" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleStepUp}
                  aria-label="Bilgi panelini aç"
                  title="Bilgiyi Aç"
                  className="flex h-9 w-8 items-center justify-center rounded-xl border border-sky-500/45 bg-sky-600/20 text-sky-200 transition-colors hover:bg-sky-600/35"
                >
                  <ChevronUp className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={clearSelection}
                  aria-label="Seçimi temizle"
                  title="Seçimi Temizle"
                  className="flex h-9 w-8 items-center justify-center rounded-xl border border-slate-800 bg-slate-900 text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Alt satır: 1 cümlelik palpasyon/konum açıklaması */}
            <p className="mt-1 line-clamp-2 border-t border-slate-800/80 pt-1 text-[11px] leading-snug text-slate-300">
              {activeLandmark
                ? activeLandmark.clinicalNote ??
                  `${bone ? bone.nameTr : activeLandmark.meshName} üzerindeki Z-Anatomy çıkıntı noktası.`
                : `1–${selectionLandmarks.length} arası çıkıntıları sırayla görmek için numaraya veya > okuna dokunun.`}
            </p>
          </div>
        ) : (
          <div className="flex min-h-[56px] items-center justify-between gap-1.5 px-2.5 pb-2">
            <div className="flex min-w-0 flex-1 items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSheetState('half')}
                className="min-w-0 flex-1 py-0.5 text-left"
                title="Anatomik bilgi panelini aç"
              >
                <div className="flex items-center gap-1.5">
                  <span className="truncate text-[13px] font-semibold text-slate-50">
                    {primaryTitle}
                  </span>
                  {shortSideChip && (
                    <span className="shrink-0 rounded bg-sky-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-sky-200">
                      {shortSideChip}
                    </span>
                  )}
                </div>
                <p className="truncate text-[11px] italic text-sky-300/90">
                  {secondaryTitle}
                </p>
              </button>

              {pronounceableLatin && (
                <PronounceButton
                  text={pronounceableLatin}
                  size="md"
                  tone={pronounceTone}
                />
              )}
            </div>

            <div className="flex shrink-0 items-center gap-1">
              {isInsertionSelection && muscle && (
                <button
                  type="button"
                  onClick={() => jumpFromInsertionToMuscle(muscle.id)}
                  className="inline-flex h-8 items-center gap-1 rounded-xl border border-rose-400/50 bg-rose-500/20 px-2 text-[11px] font-semibold text-rose-100 transition-colors hover:bg-rose-500/30 sm:h-9 sm:px-2.5"
                >
                  <span>Kası Göster</span>
                </button>
              )}

              {!isMuscleSelection &&
                !isInsertionSelection &&
                is3DReady &&
                selectionLandmarks.length > 0 && (
                  <button
                    type="button"
                    onClick={toggleShowSelectedLandmarks}
                    aria-pressed={showSelectedLandmarks}
                    aria-label={`Çıkıntıları göster (${selectionLandmarks.length} nokta)`}
                    title={`Çıkıntılar (${selectionLandmarks.length})`}
                    className="inline-flex h-8 items-center gap-1 rounded-xl border border-sky-500/40 bg-sky-500/12 px-1.5 text-xs font-semibold text-sky-200 transition-colors hover:bg-sky-500/25 sm:h-9 sm:px-2"
                  >
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                    <span className="text-[11px] tabular-nums">
                      {selectionLandmarks.length}
                    </span>
                  </button>
                )}

              {!isInsertionSelection && (
                <button
                  type="button"
                  onClick={toggleIsolation}
                  aria-pressed={isIsolated}
                  aria-label={isIsolated ? 'İzolasyonu kapat' : 'Yapıyı izole et'}
                  title={isIsolated ? 'İzolasyon Açık' : 'İzole Et'}
                  className={`flex h-8 w-8 items-center justify-center rounded-xl border transition-colors sm:h-9 sm:w-9 ${
                    isIsolated
                      ? 'border-sky-500 bg-sky-600 text-white'
                      : 'border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  {isIsolated ? <Eye className="h-4 w-4" /> : <Focus className="h-4 w-4" />}
                </button>
              )}

              {!isInsertionSelection && is3DReady && (
                <button
                  type="button"
                  onClick={requestHideSelection}
                  aria-label="Seçili parçayı gizle"
                  title="Gizle"
                  className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-800 bg-slate-900 text-amber-400 transition-colors hover:bg-slate-800 hover:text-amber-300 sm:h-9 sm:w-9"
                >
                  <EyeOff className="h-4 w-4" />
                </button>
              )}

              {!isInsertionSelection &&
                is3DReady &&
                (isMuscleSelection || selectionLandmarks.length === 0) && (
                  <button
                    type="button"
                    onClick={reFocusSelected}
                    aria-label="Seçili yapıya odaklan"
                    title="Odaklan"
                    className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-800 bg-slate-900 text-sky-400 transition-colors hover:bg-slate-800 hover:text-sky-300 sm:h-9 sm:w-9"
                  >
                    <Crosshair className="h-4 w-4" />
                  </button>
                )}

              <button
                type="button"
                onClick={handleStepUp}
                aria-label="Bilgiyi aç"
                title="Bilgiyi Aç"
                className="flex h-8 w-8 items-center justify-center rounded-xl border border-sky-500/50 bg-sky-600/20 text-sky-200 transition-colors hover:bg-sky-600/35 hover:text-white sm:h-9 sm:w-9"
              >
                <ChevronUp className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={clearSelection}
                aria-label="Seçimi temizle"
                title="Seçimi Temizle"
                className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-800 bg-slate-900 text-slate-300 transition-colors hover:bg-slate-800 hover:text-white sm:h-9 sm:w-9"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </section>
    );
  }

  // ===================== 2) YARIM / TAM EKRAN SHEET VEYA MASAÜSTÜ SAĞ PANEL =====================
  const containerClass = isSheet
    ? `fixed inset-x-0 bottom-0 z-30 mx-auto flex w-full max-w-2xl flex-col rounded-t-2xl border-x border-t border-slate-700/85 bg-slate-950/98 text-slate-100 shadow-2xl backdrop-blur-md transition-[height] duration-200 ${
        sheetState === 'full' ? 'h-[88dvh]' : 'h-[45dvh]'
      }`
    : 'z-20 flex h-full w-[336px] shrink-0 flex-col border-l border-slate-800/90 bg-slate-950/98 text-slate-100 xl:w-[368px]';

  return (
    <section
      aria-label="Anatomik bilgi paneli"
      className={containerClass}
      style={
        isSheet ? { paddingBottom: 'env(safe-area-inset-bottom)' } : undefined
      }
    >
      {isSheet && (
        <div
          onPointerDown={handleSwipeStart}
          onPointerUp={handleSwipeEnd}
          onPointerCancel={() => {
            dragStartRef.current = null;
          }}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setSheetState(sheetState === 'full' ? 'half' : 'full');
            }
          }}
          aria-label="Bilgi paneli boyutunu değiştirmek için yukarı veya aşağı kaydırın"
          className="flex w-full shrink-0 cursor-grab touch-none flex-col items-center justify-center gap-1 pt-2 pb-1 text-slate-400 hover:text-slate-200 active:cursor-grabbing"
        >
          <span className="h-1 w-10 rounded-full bg-slate-600" />
          <span className="text-[10px] font-medium text-slate-400">
            {sheetState === 'full'
              ? 'Küçültmek için aşağı kaydırın'
              : 'Yukarı kaydırın veya aşağı indirin'}
          </span>
        </div>
      )}

      {/* Panel üst başlığı */}
      <div className="shrink-0 border-b border-slate-800/90 px-4 pt-2 pb-3">
        <CompartmentBreadcrumb
          compartment={bone?.compartment ?? muscle?.compartment ?? nerve?.compartment}
        />
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            {isInsertionSelection && !muscle ? (
              <>
                <h2 className="text-base font-semibold leading-snug text-slate-50">
                  {selectedPartLabel || selectedMeshName || 'Kas Tutunma İzi'}
                </h2>
                <p
                  className={`mt-0.5 text-xs font-medium ${
                    selectedInsertionType === 'origin'
                      ? 'text-red-300'
                      : 'text-blue-300'
                  }`}
                >
                  {selectedInsertionType === 'origin'
                    ? 'Origo · Başlangıç Tutunması'
                    : 'Insertio · Sonlanma Tutunması'}
                </p>
              </>
            ) : joint ? (
              <>
                <h2 className="text-base font-semibold leading-snug text-slate-50">
                  {joint.nameTr}
                </h2>
                <div className="mt-0.5 flex items-center gap-1.5">
                  <p className="min-w-0 text-xs italic text-teal-300/90">
                    {joint.nameLa}
                  </p>
                  <PronounceButton text={joint.nameLa} size="sm" tone="teal" />
                </div>
              </>
            ) : isJointSelection ? (
              <>
                <h2 className="text-base font-semibold leading-snug text-slate-50">
                  {selectedPartLabel || selectedMeshName || 'Eklem / Bağ Yapısı'}
                </h2>
                <p className="mt-0.5 text-xs text-teal-300/85">
                  {selectedJointType
                    ? JOINT_TYPE_LABELS[selectedJointType]
                    : 'Eklem ve Bağ Yapısı'}
                </p>
              </>
            ) : nerve ? (
              <>
                <h2 className="text-base font-semibold leading-snug text-slate-50">
                  {nerve.nameTr}
                </h2>
                <div className="mt-0.5 flex items-center gap-1.5">
                  <p className="min-w-0 text-xs italic text-amber-300/95">
                    {nerve.nameLa} · {nerve.spinalRoots}
                  </p>
                  <PronounceButton text={nerve.nameLa} size="sm" tone="amber" />
                </div>
              </>
            ) : isNerveSelection ? (
              <>
                <h2 className="text-base font-semibold leading-snug text-slate-50">
                  {selectedPartLabel || selectedMeshName || 'Sinir Yapısı'}
                </h2>
                <p className="mt-0.5 text-xs text-amber-300/85">
                  Periferik Sinir Sistemi
                </p>
              </>
            ) : muscle ? (
              <>
                <h2 className="text-base font-semibold leading-snug text-slate-50">
                  {muscle.nameTr}
                </h2>
                <div className="mt-0.5 flex items-center gap-1.5">
                  <p className="min-w-0 text-xs italic text-rose-300/90">
                    {muscle.nameLa}
                  </p>
                  <PronounceButton text={muscle.nameLa} size="sm" tone="rose" />
                </div>
              </>
            ) : isMuscleSelection ? (
              <>
                <h2 className="text-base font-semibold leading-snug text-slate-50">
                  {selectedPartLabel || selectedMeshName || 'Kas Sistemi Yapısı'}
                </h2>
                <p className="mt-0.5 text-xs text-rose-300/85">
                  {getMuscleCategoryLabel(selectedMuscleMeshCategory)}
                </p>
              </>
            ) : bone ? (
              <>
                <h2 className="text-base font-semibold leading-snug text-slate-50">
                  {bone.nameTr}
                </h2>
                <div className="mt-0.5 flex items-center gap-1.5">
                  <p className="min-w-0 text-xs italic text-sky-300/90">
                    {bone.nameLa}
                  </p>
                  <PronounceButton text={bone.nameLa} size="sm" tone="sky" />
                </div>
              </>
            ) : auxiliary ? (
              <>
                <h2 className="text-base font-semibold leading-snug text-slate-50">
                  {auxiliary.nameTr}
                </h2>
                <div className="mt-0.5 flex items-center gap-1.5">
                  <p className="min-w-0 text-xs italic text-sky-300/90">
                    {auxiliary.nameLa}
                  </p>
                  <PronounceButton text={auxiliary.nameLa} size="sm" tone="sky" />
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center gap-1.5 text-amber-300">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <h2 className="text-base font-semibold">Eşleşmeyen 3D Yapı</h2>
                </div>
                <p className="mt-0.5 text-xs text-slate-400">
                  Veri tabanında kayıtlı eşleşme bulunamadı
                </p>
              </>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1">
            {isSheet && sheetState === 'half' && (
              <button
                type="button"
                onClick={handleStepUp}
                aria-label="Tam ekran aç"
                title="Tam Ekran Aç"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white"
              >
                <ChevronUp className="h-4 w-4" />
              </button>
            )}

            {isSheet && (
              <button
                type="button"
                onClick={handleStepDown}
                aria-label={
                  sheetState === 'full'
                    ? 'Yarım ekrana indir (seçim korunur)'
                    : 'Aşağı indir / küçült (seçim korunur)'
                }
                title={
                  sheetState === 'full'
                    ? 'Yarım Ekrana İndir'
                    : 'Aşağı İndir / Küçült'
                }
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-sky-500/40 bg-sky-500/15 text-sky-200 hover:bg-sky-500/25 hover:text-white"
              >
                <ChevronDown className="h-4 w-4" />
              </button>
            )}

            <button
              type="button"
              onClick={clearSelection}
              aria-label="Seçimi temizle ve paneli kapat"
              title="Seçimi Temizle"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* FAZ 3 — FTR Klinik Bağlantı Aksiyonları (Sinir-Kas İzolasyonu / Kemik I/O Haritası) */}
        <ClinicalEntityActions
          system={
            bone ? 'bone' : muscle ? 'muscle' : nerve ? 'nerve' : null
          }
          id={bone?.id ?? muscle?.id ?? nerve?.id ?? null}
        />

        {/* Çalışıldı / Yıldızla (Kemik, Kas, Bağ ve Sinir için localStorage kalıcı) */}
        {(bone || muscle || joint || nerve) && (
          <div className="mt-2.5 flex items-center gap-1.5">
            <button
              type="button"
              onClick={() =>
                bone
                  ? toggleStudied(bone.id)
                  : muscle
                    ? toggleMuscleStudied(muscle.id)
                    : joint
                      ? toggleJointStudied(joint.id)
                      : nerve && toggleNerveStudied(nerve.id)
              }
              aria-pressed={isStudied}
              className={`inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-xl border px-2.5 text-xs font-medium transition-colors ${
                isStudied
                  ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200'
                  : 'border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <CheckCircle2
                className={`h-4 w-4 shrink-0 ${
                  isStudied ? 'text-emerald-400' : 'text-slate-500'
                }`}
              />
              <span>{isStudied ? 'Çalışıldı' : 'Çalışıldı İşaretle'}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                bone
                  ? toggleStarred(bone.id)
                  : muscle
                    ? toggleMuscleStarred(muscle.id)
                    : joint
                      ? toggleJointStarred(joint.id)
                      : nerve && toggleNerveStarred(nerve.id)
              }
              aria-pressed={isStarred}
              className={`inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-xl border px-2.5 text-xs font-medium transition-colors ${
                isStarred
                  ? 'border-amber-500/50 bg-amber-500/15 text-amber-200'
                  : 'border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Star
                className={`h-4 w-4 shrink-0 ${
                  isStarred ? 'fill-amber-400 text-amber-400' : 'text-slate-500'
                }`}
              />
              <span>{isStarred ? 'Yıldızlı' : 'Yıldızla'}</span>
            </button>
          </div>
        )}

        {bone && isWrong && (
          <div className="mt-2 flex items-center justify-between gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-[11px] text-rose-200">
            <span>Sınavda yanlış yapıldı — tekrar listesinde</span>
            <button
              type="button"
              onClick={() => clearBoneWrong(bone.id)}
              className="shrink-0 rounded bg-rose-500/20 px-2 py-0.5 text-[10px] font-medium text-rose-100 hover:bg-rose-500/35"
            >
              Listeden Çıkar
            </button>
          </div>
        )}

        {selectedMeshName && selectedPartLabel && (
          <div className="mt-2 flex flex-wrap items-center gap-1.5 rounded-lg border border-sky-500/30 bg-sky-500/10 px-2.5 py-1.5 text-[11px]">
            <span className="font-medium text-sky-200">
              Seçili Parça: {selectedPartLabel}
            </span>
            {sideLabel && (
              <span className="rounded bg-sky-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-sky-100">
                {sideLabel}
              </span>
            )}
            {isMuscleSelection &&
              selectedMuscleMeshCategory &&
              selectedMuscleMeshCategory !== 'muscle' && (
                <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-amber-200">
                  {getMuscleCategoryLabel(selectedMuscleMeshCategory)}
                </span>
              )}
          </div>
        )}

        {/* Etiket rozetleri */}
        {muscle && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            <span className="rounded-md border border-rose-500/35 bg-rose-500/10 px-2 py-0.5 text-[11px] font-medium text-rose-300">
              {MUSCLE_REGION_MAP[muscle.region].labelTr}
            </span>
            <span className="rounded-md border border-slate-700/80 bg-slate-900 px-2 py-0.5 text-[11px] text-slate-300">
              {MUSCLE_LAYER_LABELS[muscle.layer]}
            </span>
            {!selectedMeshName && (
              <span className="rounded-md border border-slate-700/80 bg-slate-900 px-2 py-0.5 text-[11px] text-slate-300">
                Çift Kas (Sağ / Sol)
              </span>
            )}
          </div>
        )}

        {isMuscleSelection && !muscle && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            <span className="rounded-md border border-rose-500/35 bg-rose-500/10 px-2 py-0.5 text-[11px] font-medium text-rose-300">
              {getMuscleCategoryLabel(selectedMuscleMeshCategory)}
            </span>
            {sideLabel && (
              <span className="rounded-md border border-slate-700/80 bg-slate-900 px-2 py-0.5 text-[11px] text-slate-300">
                {sideLabel}
              </span>
            )}
          </div>
        )}

        {bone && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            <span className="rounded-md border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 text-[11px] font-medium text-sky-300">
              {BONE_REGION_MAP[bone.region].labelTr}
            </span>
            <span className="rounded-md border border-slate-700/80 bg-slate-900 px-2 py-0.5 text-[11px] text-slate-300">
              {BONE_CLASS_LABELS[bone.boneClass]}
            </span>
            {!selectedMeshName && sideLabel && (
              <span className="rounded-md border border-slate-700/80 bg-slate-900 px-2 py-0.5 text-[11px] text-slate-300">
                {sideLabel}
              </span>
            )}
          </div>
        )}

        {auxiliary && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            <span className="rounded-md border border-teal-500/35 bg-teal-500/10 px-2 py-0.5 text-[11px] font-medium text-teal-300">
              {auxiliary.categoryLabel}
            </span>
          </div>
        )}

        {/* Hızlı kontrol butonları: İzole Et + Gizle + Odaklan + Çıkıntılar + Etiket (Tek Merkez) */}
        {!isInsertionSelection && (
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={toggleIsolation}
              aria-pressed={isIsolated}
              className={`inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-xl border px-2 text-xs font-medium transition-colors ${
                isIsolated
                  ? 'border-sky-500 bg-sky-600 text-white'
                  : 'border-white/10 bg-slate-900 text-slate-200 hover:bg-slate-800'
              }`}
            >
              {isIsolated ? (
                <>
                  <Eye className="h-3.5 w-3.5 shrink-0" />
                  <span>İzole Açık</span>
                </>
              ) : (
                <>
                  <Focus className="h-3.5 w-3.5 shrink-0" />
                  <span>İzole Et</span>
                </>
              )}
            </button>

            {is3DReady && (
              <>
                <button
                  type="button"
                  onClick={requestHideSelection}
                  className="inline-flex min-h-9 items-center justify-center gap-1 rounded-xl border border-white/10 bg-slate-900 px-2.5 text-xs font-medium text-amber-200 transition-colors hover:bg-slate-800 hover:text-amber-100"
                  title="Seçili yapıyı gizle (altındaki yapıyı görmek için)"
                >
                  <EyeOff className="h-3.5 w-3.5 text-amber-400" />
                  <span>Gizle</span>
                </button>

                <button
                  type="button"
                  onClick={reFocusSelected}
                  className="inline-flex min-h-9 items-center justify-center gap-1 rounded-xl border border-white/10 bg-slate-900 px-2.5 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-800 hover:text-white"
                  title="Kamerayı seçili yapıya odakla"
                >
                  <Crosshair className="h-3.5 w-3.5 text-sky-400" />
                  <span>Odaklan</span>
                </button>

                {!isMuscleSelection && selectionLandmarks.length > 0 && (
                  <button
                    type="button"
                    onClick={toggleShowSelectedLandmarks}
                    aria-pressed={showSelectedLandmarks}
                    title={
                      showSelectedLandmarks
                        ? '3D çıkıntı pinlerini gizle'
                        : `${selectionLandmarks.length} çıkıntı pinini göster`
                    }
                    className={`inline-flex h-9 items-center gap-1 rounded-xl border px-2 text-xs font-medium transition-colors ${
                      showSelectedLandmarks
                        ? 'border-sky-400/60 bg-sky-500/20 text-sky-100'
                        : 'border-white/10 bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                    <span className="tabular-nums">{selectionLandmarks.length}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={toggle3DLabel}
                  aria-pressed={show3DLabel}
                  aria-label="3D etiketi aç veya kapat"
                  title={show3DLabel ? '3D Etiketi Gizle' : '3D Etiketi Göster'}
                  className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-colors ${
                    show3DLabel
                      ? 'border-sky-400/50 bg-sky-500/15 text-sky-200'
                      : 'border-white/10 bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                  }`}
                >
                  <Tag className="h-3.5 w-3.5" />
                </button>
              </>
            )}
          </div>
        )}

        {/* Kas izole edildiğinde Referans İskelet (%35) aç/kapa seçeneği */}
        {isMuscleSelection && isIsolated && (
          <label className="mt-2 flex cursor-pointer items-center justify-between rounded-lg border border-sky-500/30 bg-sky-500/10 px-2.5 py-1.5 text-[11px] text-sky-200">
            <span>Tutunma referansı için iskeleti (%35) göster</span>
            <input
              type="checkbox"
              checked={showReferenceSkeletonOnMuscleIsolate}
              onChange={toggleReferenceSkeletonOnMuscleIsolate}
              className="h-4 w-4 accent-sky-500"
            />
          </label>
        )}

        {/* Kemik sekmeleri: Bilgi / 3D Çıkıntılar / Sağ-Sol */}
        {bone && (
          <div
            role="tablist"
            aria-label="Çalışma modu"
            className={`mt-2.5 grid gap-1 rounded-xl border border-slate-800 bg-slate-900/90 p-1 ${
              selectionLandmarks.length > 0 ? 'grid-cols-3' : 'grid-cols-2'
            }`}
          >
            <button
              type="button"
              role="tab"
              aria-selected={!showLandmarksTab && studyMode === 'explore'}
              onClick={() => {
                setShowLandmarksTab(false);
                setStudyMode('explore');
              }}
              className={`flex min-h-9 items-center justify-center gap-1 rounded-lg px-1.5 text-[11px] font-medium transition-colors sm:text-xs ${
                !showLandmarksTab && studyMode === 'explore'
                  ? 'bg-slate-800 text-white shadow-xs'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">Bilgi</span>
            </button>

            {selectionLandmarks.length > 0 && (
              <button
                type="button"
                role="tab"
                aria-selected={showLandmarksTab}
                onClick={() => setShowLandmarksTab(true)}
                className={`flex min-h-9 items-center justify-center gap-1 rounded-lg px-1.5 text-[11px] font-medium transition-colors sm:text-xs ${
                  showLandmarksTab
                    ? 'bg-slate-800 text-sky-200 shadow-xs'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <MapPin className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                <span className="truncate">
                  Çıkıntılar ({selectionLandmarks.length})
                </span>
              </button>
            )}

            <button
              type="button"
              role="tab"
              aria-selected={!showLandmarksTab && studyMode === 'laterality'}
              onClick={() => {
                setShowLandmarksTab(false);
                setStudyMode('laterality');
              }}
              className={`flex min-h-9 items-center justify-center gap-1 rounded-lg px-1.5 text-[11px] font-medium transition-colors sm:text-xs ${
                !showLandmarksTab && studyMode === 'laterality'
                  ? 'bg-slate-800 text-white shadow-xs'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Compass className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">Sağ / Sol</span>
            </button>
          </div>
        )}
      </div>

      {/* Kaydırılabilir içerik alanı */}
      <div className="panel-scroll min-h-0 flex-1 space-y-3.5 overflow-y-auto p-4 text-xs leading-relaxed text-slate-300 sm:text-[13px]">
        {/* ===================== ORİGO / İNSERTİO TUTUNMA İZİ KARTI ===================== */}
        {isInsertionSelection && (
          <div className="space-y-3">
            <div
              className={`rounded-xl border p-3.5 ${
                selectedInsertionType === 'origin'
                  ? 'border-red-500/40 bg-red-950/25'
                  : 'border-blue-500/40 bg-blue-950/25'
              }`}
            >
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                    selectedInsertionType === 'origin'
                      ? 'border-red-500/50 bg-red-500/20 text-red-200'
                      : 'border-blue-500/50 bg-blue-500/20 text-blue-200'
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      selectedInsertionType === 'origin'
                        ? 'bg-red-400'
                        : 'bg-blue-400'
                    }`}
                  />
                  {selectedInsertionType === 'origin'
                    ? 'Origo · Başlangıç Tutunması'
                    : 'Insertio · Sonlanma Tutunması'}
                </span>
                {sideLabel && (
                  <span className="rounded-md border border-white/10 bg-slate-900/80 px-2 py-0.5 text-[11px] text-slate-300">
                    {sideLabel}
                  </span>
                )}
              </div>

              <p className="mt-2.5 text-sm font-semibold text-white">
                {muscle ? muscle.nameTr : selectedPartLabel || selectedMeshName}
              </p>
              {muscle && (
                <div className="mt-0.5 flex items-center gap-1.5">
                  <p className="min-w-0 text-xs italic text-slate-300">
                    {muscle.nameLa}
                  </p>
                  <PronounceButton text={muscle.nameLa} size="xs" tone="rose" />
                </div>
              )}
              {selectedPartLabel && muscle && (
                <p className="mt-1 text-[11px] text-slate-400">
                  Z-Anatomy İzi: {selectedPartLabel}
                </p>
              )}

              {muscle ? (
                <button
                  type="button"
                  onClick={() => jumpFromInsertionToMuscle(muscle.id)}
                  className="mt-3 inline-flex min-h-9 w-full items-center justify-center gap-2 rounded-xl border border-rose-400/50 bg-rose-500/20 px-3 text-xs font-semibold text-rose-100 transition-colors hover:bg-rose-500/30"
                >
                  <Link2 className="h-3.5 w-3.5" />
                  <span>Bu Kası 3D&apos;de Göster</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowMuscles(true)}
                  className="mt-3 inline-flex min-h-9 w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-slate-900/80 px-3 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-800"
                >
                  <Eye className="h-3.5 w-3.5 text-rose-400" />
                  <span>Kas Katmanını Aç</span>
                </button>
              )}
            </div>

            {!muscle && (
              <div className="flex items-start gap-2 rounded-xl border border-white/10 bg-slate-900/70 p-3 text-xs text-slate-300">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
                <p>
                  Bu tutunma alanı Z-Anatomy iskelet tutunma haritasında tanımlı bir
                  bağ/tendon izidir; çevre kemik ve kas katmanlarıyla birlikte 3D
                  sahnede incelenebilir.
                </p>
              </div>
            )}
          </div>
        )}

        {/* ===================== KAS BİLGİ KARTI ===================== */}
        {muscle && (
          <>
            {isMuscleSelection && (
              <button
                type="button"
                onClick={() => viewMuscleInsertionsOnBone(muscle.id)}
                className="flex min-h-10 w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-slate-900/90 px-3 py-2 text-xs font-semibold text-slate-100 transition-colors hover:border-sky-400/50 hover:bg-slate-800"
              >
                <span className="inline-flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-red-500" />
                  <span className="h-2 w-2 rounded-full bg-blue-500" />
                </span>
                <span>Tutunma İzlerini Kemikte Gör</span>
              </button>
            )}
            <div className="rounded-xl border border-slate-800/90 bg-slate-900/60 p-3.5">
              <h3 className="text-xs font-semibold tracking-wide text-slate-200 uppercase">
                Genel Bakış
              </h3>
              <p className="mt-1.5 text-slate-300">{muscle.summary}</p>
            </div>

            <div className="rounded-xl border border-slate-800/90 bg-slate-900/60 p-3.5">
              <h3 className="text-xs font-semibold tracking-wide text-rose-300 uppercase">
                Origo (Başlangıç)
              </h3>
              <p className="mt-1.5 text-slate-200">{muscle.origo}</p>
            </div>

            <div className="rounded-xl border border-slate-800/90 bg-slate-900/60 p-3.5">
              <h3 className="text-xs font-semibold tracking-wide text-rose-300 uppercase">
                Insertio (Sonlanma)
              </h3>
              <p className="mt-1.5 text-slate-200">{muscle.insertio}</p>
            </div>

            <div className="rounded-xl border border-slate-800/90 bg-slate-900/60 p-3.5">
              <h3 className="text-xs font-semibold tracking-wide text-amber-300 uppercase">
                İnnervasyon
              </h3>
              <p className="mt-1.5 text-slate-200">{muscle.innervation}</p>
              {relatedNervesForMuscle.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {relatedNervesForMuscle.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => jumpFromMuscleToNerve(n.id)}
                      className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-amber-400/45 bg-amber-500/15 px-2.5 py-1 text-xs font-medium text-amber-100 transition-colors hover:bg-amber-500/25"
                    >
                      <Link2 className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                      <span>
                        {n.nameLa} · 3D&apos;de Gör
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-xl border border-slate-800/90 bg-slate-900/60 p-3.5">
              <h3 className="text-xs font-semibold tracking-wide text-slate-200 uppercase">
                Fonksiyon ve Hareketler
              </h3>
              <ul className="mt-2 list-disc space-y-1.5 pl-4 text-slate-300">
                {muscle.actions.map((action) => (
                  <li key={action}>{action}</li>
                ))}
              </ul>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-800/90 bg-slate-900/60 p-3">
                <h3 className="text-[11px] font-semibold tracking-wide text-emerald-300 uppercase">
                  Sinerjist Kaslar
                </h3>
                <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-slate-300">
                  {muscle.synergists.map((syn) => (
                    <li key={syn}>{syn}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl border border-slate-800/90 bg-slate-900/60 p-3">
                <h3 className="text-[11px] font-semibold tracking-wide text-rose-300 uppercase">
                  Antagonist Kaslar
                </h3>
                <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-slate-300">
                  {muscle.antagonists.map((ant) => (
                    <li key={ant}>{ant}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800/90 bg-slate-900/60 p-3.5">
              <h3 className="text-xs font-semibold tracking-wide text-slate-200 uppercase">
                İlişkili Eklemler
              </h3>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {muscle.relatedJoints.map((joint) => (
                  <span
                    key={joint}
                    className="rounded-lg border border-slate-800 bg-slate-950/70 px-2.5 py-1 text-xs text-slate-300"
                  >
                    {joint}
                  </span>
                ))}
              </div>
            </div>

            {/* SİSTEMLER ARASI KÖPRÜ: Kas -> İlişkili Kemikler */}
            <div className="rounded-xl border border-sky-500/30 bg-sky-950/20 p-3.5">
              <h3 className="text-xs font-semibold tracking-wide text-sky-300 uppercase">
                İlişkili Kemikler (Tutunma Köprüsü)
              </h3>
              <p className="mt-1 text-[11px] text-slate-400">
                Bir kemiğe tıkladığınızda iskelet öne çıkar ve kaslar geçici saydamlaşır.
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {muscle.relatedBoneIds.map((bid) => {
                  const targetBone = BONES_BY_ID[bid];
                  if (!targetBone) return null;
                  return (
                    <button
                      key={bid}
                      type="button"
                      onClick={() => jumpFromMuscleToBone(bid)}
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-sky-500/40 bg-sky-500/15 px-2.5 py-1 text-xs font-medium text-sky-100 transition-colors hover:bg-sky-500/30"
                    >
                      <Link2 className="h-3.5 w-3.5 shrink-0 text-sky-300" />
                      <span>{targetBone.nameTr}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-xl border border-rose-500/25 bg-rose-950/20 p-3.5">
              <h3 className="text-xs font-semibold tracking-wide text-rose-300 uppercase">
                FTR ve Klinik Önem
              </h3>
              <p className="mt-1.5 text-slate-200">{muscle.clinicalRelevance}</p>
            </div>
          </>
        )}

        {/* ÇEKİRDEK VERİ TABANINDA DETAY KARTI HENÜZ OLMAYAN GERÇEK KAS/TENDON/FASYA */}
        {isMuscleSelection && !muscle && (
          <div className="space-y-3">
            <div className="flex items-start gap-2 rounded-xl border border-slate-700/80 bg-slate-900/75 p-3.5 text-xs text-slate-200">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
              <p>
                Bu yapı Z-Anatomy kas/bağ dokusu katmanında yer almaktadır. 3D sahnede
                inceleyebilir, izole edebilir veya gizleyerek altındaki derin katmanlara
                geçebilirsiniz.
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3.5 text-xs">
              <p className="text-[11px] text-slate-400">Gerçek Z-Anatomy Yapı Adı</p>
              <p className="mt-1 font-medium text-slate-100">
                {selectedPartLabel || selectedMeshName}
              </p>
              <div className="mt-2 flex flex-wrap gap-2 text-[11px] text-slate-400">
                <span>
                  Tür:{' '}
                  <strong className="text-slate-200">
                    {getMuscleCategoryLabel(selectedMuscleMeshCategory)}
                  </strong>
                </span>
                {sideLabel && (
                  <span>
                    · Taraf: <strong className="text-slate-200">{sideLabel}</strong>
                  </span>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ===================== AKTİF 3D ÇIKINTI KARTI (KEMİK) ===================== */}
        {!isMuscleSelection && activeLandmark && (
          <div className="rounded-xl border border-sky-500/45 bg-sky-500/10 p-3.5 text-sky-100">
            <div className="flex items-start justify-between gap-2">
              <div className="flex min-w-0 flex-1 items-start gap-2.5">
                <span className="mt-0.5 flex h-6 min-w-6 shrink-0 items-center justify-center rounded-full bg-sky-400 px-1 text-xs font-bold text-slate-950">
                  {activeLandmarkIndex >= 0 ? activeLandmarkIndex + 1 : '•'}
                </span>
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] font-semibold tracking-wide text-sky-300 uppercase">
                    {activeLandmark.isKeyPalpation
                      ? 'Temel FTR Palpasyon Noktası'
                      : '3D Anatomik Çıkıntı'}
                  </span>
                  <p className="mt-0.5 text-sm font-semibold text-white">
                    {activeLandmark.nameTr ?? activeLandmark.nameEn}
                  </p>
                  {activeLandmark.nameLa && (
                    <div className="mt-0.5 flex items-center gap-1.5">
                      <p className="min-w-0 text-xs italic text-sky-200/95">
                        {activeLandmark.nameLa}
                      </p>
                      <PronounceButton
                        text={activeLandmark.nameLa}
                        size="xs"
                        tone="sky"
                      />
                    </div>
                  )}
                  {activeLandmark.nameTr && (
                    <p className="mt-0.5 text-[11px] text-sky-200/70">
                      Z-Anatomy: {activeLandmark.nameEn}
                    </p>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={clearSelectedLandmark}
                aria-label="Seçili çıkıntıyı kapat"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sky-200/80 hover:bg-sky-500/20 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {activeLandmark.clinicalNote && (
              <p className="mt-2 text-xs leading-relaxed text-slate-100">
                {activeLandmark.clinicalNote}
              </p>
            )}

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-sky-500/20 pt-2.5">
              {selectionLandmarks.length > 1 ? (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleStepLandmark(-1)}
                    aria-label="Önceki çıkıntı"
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-sky-400/35 bg-slate-900/80 px-2 text-[11px] font-medium text-sky-100 hover:bg-sky-500/20"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    <span>Önceki</span>
                  </button>
                  <span className="px-1.5 text-[11px] font-semibold text-sky-200 tabular-nums">
                    {activeLandmarkIndex >= 0 ? activeLandmarkIndex + 1 : 0} /{' '}
                    {selectionLandmarks.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleStepLandmark(1)}
                    aria-label="Sonraki çıkıntı"
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-sky-400/35 bg-slate-900/80 px-2 text-[11px] font-medium text-sky-100 hover:bg-sky-500/20"
                  >
                    <span>Sonraki</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <span className="truncate text-[11px] text-sky-200/80">
                  Kemik: {bone ? bone.nameTr : activeLandmark.meshName}
                  {sideLabel ? ` · ${sideLabel}` : ''}
                </span>
              )}

              <button
                type="button"
                onClick={() =>
                  selectLandmark(activeLandmark, { focus: true, from3D: false })
                }
                className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border border-sky-400/45 bg-sky-500/20 px-2.5 text-[11px] font-medium text-sky-100 hover:bg-sky-500/30"
              >
                <Crosshair className="h-3 w-3" />
                <span>Odaklan</span>
              </button>
            </div>
          </div>
        )}

        {/* 3D ÇIKINTILAR SEKMESİ */}
        {bone && showLandmarksTab && selectionLandmarks.length > 0 && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900/75 px-3 py-2">
              <span className="text-xs font-medium text-slate-200">
                {showAllLandmarkDetails
                  ? `Tüm Z-Anatomy Noktaları (${selectionLandmarks.length})`
                  : `Temel FTR Noktaları (${selectionLandmarks.length})`}
              </span>
              <button
                type="button"
                onClick={toggleShowSelectedLandmarks}
                aria-pressed={showSelectedLandmarks}
                className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-[11px] font-medium transition-colors ${
                  showSelectedLandmarks
                    ? 'border-sky-400/60 bg-sky-500/20 text-sky-100'
                    : 'border-slate-700 bg-slate-800 text-slate-300 hover:text-white'
                }`}
              >
                <MapPin className="h-3.5 w-3.5 text-sky-400" />
                <span>{showSelectedLandmarks ? 'Pinler Açık' : 'Pinleri Göster'}</span>
              </button>
            </div>

            {(allDetailLandmarksCount > keyOnlyLandmarksCount ||
              showAllLandmarkDetails) && (
              <label className="flex cursor-pointer items-center justify-between gap-2 rounded-xl border border-slate-800/80 bg-slate-900/50 px-3 py-2 text-[11px] text-slate-300">
                <span className="min-w-0">
                  <span className="block font-medium text-slate-200">
                    Tüm Z-Anatomy Noktaları (Detay)
                  </span>
                  <span className="text-[10px] text-slate-400">
                    {allDetailLandmarksCount} ayrık nokta (≥ 1.2 cm çakışma filtreli)
                  </span>
                </span>
                <input
                  type="checkbox"
                  checked={showAllLandmarkDetails}
                  onChange={toggleShowAllLandmarkDetails}
                  className="h-4 w-4 shrink-0 accent-sky-500"
                />
              </label>
            )}

            <ul className="space-y-1.5">
              {selectionLandmarks.map((lm, index) => {
                const isSelectedPin = lm.id === selectedLandmarkId;
                const lmSide = getShortSideChip(lm.side);
                const pinNumber = index + 1;
                return (
                  <li key={lm.id}>
                    <button
                      type="button"
                      onClick={() => {
                        if (!showSelectedLandmarks) {
                          toggleShowSelectedLandmarks();
                        }
                        selectLandmark(lm, { focus: true, from3D: false });
                      }}
                      className={`flex w-full items-start justify-between gap-2.5 rounded-xl border px-3 py-2 text-left transition-colors ${
                        isSelectedPin
                          ? 'border-sky-400/70 bg-sky-500/15 text-white'
                          : 'border-slate-800/80 bg-slate-900/55 text-slate-200 hover:border-slate-700 hover:bg-slate-900'
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full px-1 text-[10px] font-bold ${
                          isSelectedPin
                            ? 'bg-sky-400 text-slate-950'
                            : 'border border-slate-600 bg-slate-950 text-slate-200'
                        }`}
                      >
                        {pinNumber}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="truncate text-xs font-medium">
                            {lm.nameTr ?? lm.nameEn}
                          </span>
                          {lmSide && (
                            <span className="shrink-0 rounded bg-slate-800 px-1 py-0.5 text-[10px] text-slate-300">
                              {lmSide}
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 truncate text-[11px] text-slate-400">
                          {lm.nameLa ? (
                            <span className="italic text-sky-300/85">
                              {lm.nameLa}
                            </span>
                          ) : (
                            lm.meshName
                          )}
                        </p>
                        {lm.clinicalNote && (
                          <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-slate-300/90">
                            {lm.clinicalNote}
                          </p>
                        )}
                      </div>
                      <Crosshair
                        className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                          isSelectedPin ? 'text-sky-300' : 'text-slate-500'
                        }`}
                      />
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {modelStatus !== 'loaded' && bone && (
          <div className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <p>3D model yüklendiğinde bu kemik sahnede vurgulanacaktır.</p>
          </div>
        )}

        {/* EK ANATOMİK YAPI KARTI (Dişler/Kıkırdaklar) */}
        {!isMuscleSelection && !bone && auxiliary && (
          <div className="space-y-3">
            <div className="rounded-xl border border-slate-800/90 bg-slate-900/60 p-3.5">
              <h3 className="text-xs font-semibold tracking-wide text-slate-200 uppercase">
                Anatomik Tanım
              </h3>
              <p className="mt-1.5 text-slate-300">{auxiliary.summary}</p>
            </div>

            <div className="rounded-xl border border-teal-500/25 bg-teal-950/20 p-3.5">
              <h3 className="text-xs font-semibold tracking-wide text-teal-300 uppercase">
                İskelet İlişkisi ve Klinik Not
              </h3>
              <p className="mt-1.5 text-slate-200">{auxiliary.anatomicalNote}</p>
            </div>

            {auxiliary.relatedBoneId && BONES_BY_ID[auxiliary.relatedBoneId] && (
              <div className="rounded-xl border border-slate-800/90 bg-slate-900/60 p-3.5">
                <h3 className="text-xs font-semibold tracking-wide text-slate-200 uppercase">
                  İlişkili Ana Kemik Yapısı
                </h3>
                <button
                  type="button"
                  onClick={() => selectBoneFromList(auxiliary.relatedBoneId!)}
                  className="mt-2 inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-sky-500/35 bg-sky-500/10 px-3 py-1.5 text-xs font-medium text-sky-200 transition-colors hover:bg-sky-500/20 hover:text-white"
                >
                  <Link2 className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                  <span>
                    {auxiliary.relatedBoneLabel ??
                      BONES_BY_ID[auxiliary.relatedBoneId].nameTr}
                  </span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* ===================== EKLEM & BAĞ BİLGİ KARTI ===================== */}
        {joint && (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-1.5">
              <span className="rounded-md border border-teal-500/35 bg-teal-500/10 px-2 py-0.5 text-[11px] font-medium text-teal-200">
                {JOINT_REGION_MAP[joint.jointRegion].labelTr}
              </span>
              <span className="rounded-md border border-white/10 bg-slate-900 px-2 py-0.5 text-[11px] text-slate-300">
                {JOINT_TYPE_LABELS[joint.structureType]}
              </span>
            </div>

            <div className="rounded-xl border border-white/10 bg-slate-900/60 p-3.5">
              <h3 className="text-xs font-semibold tracking-wide text-teal-300 uppercase">
                Tutunma Noktaları
              </h3>
              <p className="mt-1.5 text-slate-200">{joint.attachments}</p>
            </div>

            <div className="rounded-xl border border-white/10 bg-slate-900/60 p-3.5">
              <h3 className="text-xs font-semibold tracking-wide text-slate-200 uppercase">
                Stabilize Ettiği / Kısıtladığı Hareket
              </h3>
              <p className="mt-1.5 text-slate-200">{joint.stabilizedMotion}</p>
            </div>

            <div className="rounded-xl border border-teal-500/25 bg-teal-950/20 p-3.5">
              <h3 className="text-xs font-semibold tracking-wide text-teal-300 uppercase">
                FTR Klinik Testleri ve Yaralanmalar
              </h3>
              <p className="mt-1.5 text-slate-200">{joint.clinicalRelevance}</p>
            </div>

            {joint.relatedBoneIds.length > 0 && (
              <div className="rounded-xl border border-sky-500/25 bg-sky-950/20 p-3.5">
                <h3 className="text-xs font-semibold tracking-wide text-sky-300 uppercase">
                  İlişkili Kemikler
                </h3>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {joint.relatedBoneIds.map((bid) => {
                    const b = BONES_BY_ID[bid];
                    if (!b) return null;
                    return (
                      <button
                        key={bid}
                        type="button"
                        onClick={() => jumpFromJointToBone(bid)}
                        className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-sky-500/40 bg-sky-500/15 px-2.5 py-1 text-xs font-medium text-sky-100 hover:bg-sky-500/25"
                      >
                        <Link2 className="h-3.5 w-3.5 shrink-0 text-sky-300" />
                        <span>{b.nameTr}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {isJointSelection && !joint && (
          <div className="space-y-3">
            <div className="flex items-start gap-2 rounded-xl border border-white/10 bg-slate-900/75 p-3.5 text-xs text-slate-200">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" />
              <p>
                Bu eklem/bağ yapısı Z-Anatomy eklem katmanında yer almaktadır; 3D
                sahnede izole edebilir veya gizleyerek altındaki kemik eklem yüzlerini
                inceleyebilirsiniz.
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-slate-900/80 p-3.5 text-xs">
              <p className="text-[11px] text-slate-400">Gerçek Z-Anatomy Yapı Adı</p>
              <p className="mt-1 font-medium text-slate-100">
                {selectedPartLabel || selectedMeshName}
              </p>
            </div>
          </div>
        )}

        {/* ===================== PERİFERİK SİNİR BİLGİ KARTI ===================== */}
        {nerve && (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-1.5">
              <span className="rounded-md border border-amber-400/40 bg-amber-500/15 px-2 py-0.5 text-[11px] font-medium text-amber-200">
                {NERVE_PLEXUS_MAP[nerve.plexus].labelTr}
              </span>
              <span className="rounded-md border border-white/10 bg-slate-900 px-2 py-0.5 text-[11px] font-semibold text-amber-300">
                Kökler: {nerve.spinalRoots}
              </span>
              <span className="rounded-md border border-white/10 bg-slate-900 px-2 py-0.5 text-[11px] text-slate-300">
                {NERVE_TYPE_LABELS[nerve.nerveType]}
              </span>
            </div>

            {nerve.innervatedMuscleIds.length > 0 && (
              <button
                type="button"
                onClick={() => isolateNerveWithInnervatedMuscles(nerve.id)}
                className="flex min-h-10 w-full items-center justify-center gap-2 rounded-xl border border-amber-400/50 bg-amber-500/15 px-3 py-2 text-xs font-semibold text-amber-100 transition-colors hover:bg-amber-500/25"
              >
                <Focus className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                <span>Sinir + İlgili Kasları İzole Et</span>
              </button>
            )}

            <div className="rounded-xl border border-white/10 bg-slate-900/60 p-3.5">
              <h3 className="text-xs font-semibold tracking-wide text-amber-300 uppercase">
                Anatomik Seyir ve Geçitler
              </h3>
              <p className="mt-1.5 text-slate-200">{nerve.courseSummary}</p>
            </div>

            {nerve.innervatedMuscleIds.length > 0 && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-950/20 p-3.5">
                <h3 className="text-xs font-semibold tracking-wide text-rose-300 uppercase">
                  İnnerve Ettiği Kaslar ({nerve.innervatedMuscleIds.length})
                </h3>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {nerve.innervatedMuscleIds.map((mid) => {
                    const m = MUSCLES_BY_ID[mid];
                    if (!m) return null;
                    return (
                      <button
                        key={mid}
                        type="button"
                        onClick={() => jumpFromNerveToMuscle(mid)}
                        className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-rose-500/40 bg-rose-500/15 px-2.5 py-1 text-xs font-medium text-rose-100 hover:bg-rose-500/25"
                      >
                        <Link2 className="h-3 w-3 shrink-0 text-rose-300" />
                        <span>{m.nameTr}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="rounded-xl border border-white/10 bg-slate-900/60 p-3.5">
              <h3 className="text-xs font-semibold tracking-wide text-slate-200 uppercase">
                Duyu Alanı (Dermatom / Kutanöz)
              </h3>
              <p className="mt-1.5 text-slate-200">{nerve.sensoryArea}</p>
            </div>

            <div className="rounded-xl border border-amber-500/30 bg-amber-950/20 p-3.5">
              <h3 className="text-xs font-semibold tracking-wide text-amber-300 uppercase">
                Tuzak Nöropatiler ve FTR Klinik Bulguları
              </h3>
              <p className="mt-1.5 text-slate-200">{nerve.clinicalRelevance}</p>
            </div>
          </div>
        )}

        {isNerveSelection && !nerve && (
          <div className="space-y-3">
            <div className="flex items-start gap-2 rounded-xl border border-white/10 bg-slate-900/75 p-3.5 text-xs text-slate-200">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              <p>
                Bu sinir dalı Z-Anatomy periferik sinir katmanında yer almaktadır; 3D
                sahnede seyrini takip edebilir ve izole edebilirsiniz.
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-slate-900/80 p-3.5 text-xs">
              <p className="text-[11px] text-slate-400">Gerçek Z-Anatomy Yapı Adı</p>
              <p className="mt-1 font-medium text-slate-100">
                {selectedPartLabel || selectedMeshName}
              </p>
            </div>
          </div>
        )}

        {/* EŞLEŞMEYEN KEMİK MESH'İ */}
        {selectedSystem === 'bone' &&
          !bone &&
          !auxiliary &&
          selectedMeshName && (
          <div className="space-y-3">
            <p className="text-slate-300">
              Tıkladığınız 3D mesh henüz anatomik veri tabanında eşleştirilmedi.
            </p>
            <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-3">
              <p className="text-[11px] font-medium text-slate-400">
                Gerçek 3D Mesh Adı
              </p>
              <div className="mt-1.5 flex items-center justify-between gap-2">
                <code className="break-all font-mono text-xs text-amber-300">
                  {selectedMeshName}
                </code>
                <button
                  type="button"
                  onClick={handleCopyMeshName}
                  className="inline-flex min-h-9 shrink-0 items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 text-xs text-slate-200 hover:bg-slate-700"
                >
                  {copiedMesh ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      <span>Kopyalandı</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Kopyala</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* KEMİK — NORMAL İNCELEME MODU + TERS KÖPRÜ (İLİŞKİLİ KASLAR) */}
        {bone &&
          (!showLandmarksTab || selectionLandmarks.length === 0) &&
          studyMode === 'explore' && (
            <>
              <div className="rounded-xl border border-slate-800/90 bg-slate-900/60 p-3.5">
                <h3 className="text-xs font-semibold tracking-wide text-slate-200 uppercase">
                  Genel Bakış
                </h3>
                <p className="mt-1.5 text-slate-300">{bone.summary}</p>
              </div>

              <div className="rounded-xl border border-slate-800/90 bg-slate-900/60 p-3.5">
                <h3 className="text-xs font-semibold tracking-wide text-slate-200 uppercase">
                  Anatomik Konum
                </h3>
                <p className="mt-1.5 text-slate-300">{bone.anatomicalLocation}</p>
              </div>

              <div className="rounded-xl border border-slate-800/90 bg-slate-900/60 p-3.5">
                <h3 className="text-xs font-semibold tracking-wide text-slate-200 uppercase">
                  Anatomik Bölümler
                </h3>
                <ul className="mt-2 list-disc space-y-1.5 pl-4 text-slate-300">
                  {bone.parts.map((part) => (
                    <li key={part}>{part}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-slate-800/90 bg-slate-900/60 p-3.5">
                <h3 className="text-xs font-semibold tracking-wide text-slate-200 uppercase">
                  Önemli Anatomik Oluşumlar ve Çıkıntılar
                </h3>
                <ul className="mt-2 list-disc space-y-1.5 pl-4 text-slate-300">
                  {bone.landmarks.map((landmark) => (
                    <li key={landmark}>{landmark}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-slate-800/90 bg-slate-900/60 p-3.5">
                <h3 className="text-xs font-semibold tracking-wide text-slate-200 uppercase">
                  Eklem Yaptığı Kemikler
                </h3>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {bone.articulations.map((art) =>
                    art.boneId && BONES_BY_ID[art.boneId] ? (
                      <button
                        key={art.label}
                        type="button"
                        onClick={() => selectBoneFromList(art.boneId!)}
                        className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-sky-500/35 bg-sky-500/10 px-2.5 py-1 text-left text-xs font-medium text-sky-200 transition-colors hover:bg-sky-500/20 hover:text-white"
                      >
                        <Link2 className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                        <span>{art.label}</span>
                      </button>
                    ) : (
                      <span
                        key={art.label}
                        className="inline-flex min-h-8 items-center rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1 text-xs text-slate-300"
                      >
                        {art.label}
                      </span>
                    ),
                  )}
                </div>
              </div>

              {/* TERS KÖPRÜ: Bu kemiğe tutunan çekirdek kaslar */}
              {relatedMusclesForBone.length > 0 && (
                <div className="rounded-xl border border-rose-500/30 bg-rose-950/20 p-3.5">
                  <h3 className="text-xs font-semibold tracking-wide text-rose-300 uppercase">
                    İlişkili Kaslar ({relatedMusclesForBone.length})
                  </h3>
                  <p className="mt-1 text-[11px] text-slate-400">
                    Bir kasa tıkladığınızda kas katmanı açılır ve kamerayla odaklanılır.
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {relatedMusclesForBone.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => jumpFromBoneToMuscle(m.id)}
                        className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-rose-500/35 bg-rose-500/15 px-2.5 py-1 text-left text-xs font-medium text-rose-100 transition-colors hover:bg-rose-500/30"
                      >
                        <Link2 className="h-3 w-3 shrink-0 text-rose-300" />
                        <span>{m.nameTr}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="rounded-xl border border-slate-800/90 bg-slate-900/60 p-3.5">
                <h3 className="text-xs font-semibold tracking-wide text-slate-200 uppercase">
                  Temel Kas Tutunma Noktaları
                </h3>
                <p className="mt-1.5 text-slate-300">
                  {bone.muscleAttachmentsSummary}
                </p>
              </div>

              <div className="rounded-xl border border-sky-500/25 bg-sky-950/25 p-3.5">
                <h3 className="text-xs font-semibold tracking-wide text-sky-300 uppercase">
                  FTR ve Ortopedik Klinik Önem
                </h3>
                <p className="mt-1.5 text-slate-200">{bone.clinicalRelevance}</p>
              </div>
            </>
          )}

        {/* KEMİK — SAĞ / SOL AYRIM ÇALIŞMA MODU */}
        {bone &&
          (!showLandmarksTab || selectionLandmarks.length === 0) &&
          studyMode === 'laterality' && (
            <div className="space-y-3">
              {bone.side === 'unpaired' || bone.lateralityTips.length === 0 ? (
                <div className="rounded-xl border border-slate-700/80 bg-slate-900/80 p-4">
                  <p className="text-sm font-semibold text-slate-100">
                    Tek (Orta Hat) Kemik
                  </p>
                  <p className="mt-1.5 text-slate-300">
                    <strong>{bone.nameTr}</strong> ({bone.nameLa}) vücudun orta
                    hattında yer alan tek bir anatomik yapıdır; sağ veya sol
                    taraf ayrımı yapılmaz.
                  </p>
                  <p className="mt-2 text-xs text-slate-400">
                    Konum referansı: {bone.anatomicalLocation}
                  </p>
                </div>
              ) : (
                <>
                  <div className="rounded-xl border border-sky-500/25 bg-sky-950/25 p-3.5">
                    <p className="text-xs font-semibold text-sky-300">
                      Adım Adım Sağ / Sol Yönelim Kriterleri
                    </p>
                    <p className="mt-1 text-xs text-slate-300">
                      Kemiği elinizde veya 3D sahnede standart anatomik pozisyona
                      getirmek için aşağıdaki üç ekseni sırayla doğrulayın:
                    </p>
                  </div>

                  <ol className="space-y-2.5">
                    {bone.lateralityTips.map((tip, index) => (
                      <li
                        key={tip.axis}
                        className="rounded-xl border border-slate-800 bg-slate-900/75 p-3.5"
                      >
                        <div className="flex items-center gap-2">
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sky-600/25 text-xs font-semibold text-sky-300">
                            {index + 1}
                          </span>
                          <span className="text-xs font-semibold text-slate-100">
                            {tip.axis}
                          </span>
                        </div>
                        <p className="mt-2 text-slate-300">{tip.criterion}</p>
                      </li>
                    ))}
                  </ol>
                </>
              )}
            </div>
          )}
      </div>
    </section>
  );
}
