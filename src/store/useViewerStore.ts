import { create } from 'zustand';
import { BONES_BY_ID } from '../data/bones';
import { MUSCLES_BY_ID } from '../data/muscles';
import { JOINTS_BY_ID } from '../data/joints';
import { NERVES_BY_ID } from '../data/nerves';
import { VESSELS_BY_ID } from '../data/vessels';
import type {
  AnatomicalLandmark,
  AnatomicalPlanesState,
  AnatomicalSide,
  AnatomyListTab,
  BoneProgressFilter,
  BoneRegion,
  CameraCommand,
  CameraPreset,
  ClippingAxis,
  InsertionAttachmentType,
  InsertionMappingSummary,
  JointMappingSummary,
  JointRegion,
  JointStructureType,
  LayerPreset,
  MobileSheetState,
  ModelInspectionStats,
  ModelLoadStatus,
  MuscleMeshCategory,
  MuscleRegion,
  NerveMappingSummary,
  NerveMeshMaterialKind,
  NervePlexus,
  QuizEntitySystem,
  RegionFocusId,
  StudyMode,
  VesselCategory,
  VesselMappingSummary,
} from '../types/anatomy';
import {
  isBoneInRegionFocus,
  isJointInRegionFocus,
  isLandmarkInRegionFocus,
  isMuscleInRegionFocus,
  isNerveInRegionFocus,
} from '../data/regionFocus';
import { TOPOGRAPHIC_REGIONS_BY_ID } from '../data/topographicRegions';

export type ClinicalModeType = 'nerve_muscle' | 'bone_io' | 'movement' | 'topographic';

export interface ActiveClinicalMode {
  type: ClinicalModeType;
  id: string;
  label: string;
  count?: number;
  muscleHighlightIds?: string[];
  nerveHighlightIds?: string[];
  boneIoBoneId?: string | null;
}

export interface BoneSideAvailability {
  left: boolean;
  right: boolean;
  any: boolean;
}

export interface QuizFocusRequest {
  system: QuizEntitySystem;
  targetId: string;
  side: 'left' | 'right' | null;
  seq: number;
}

export interface DissectionSnapshot {
  hiddenIds: string[];
  fadedIds: string[];
  isolatedIds: string[] | null;
  keepSkeletonOnIsolate: boolean;
  musclePeelLevel: 0 | 1 | 2 | 3;
}

const MAX_DISSECTION_HISTORY = 30;

function makeDissectionSnapshot(state: {
  hiddenIds: string[];
  fadedIds: string[];
  isolatedIds: string[] | null;
  keepSkeletonOnIsolate: boolean;
  musclePeelLevel: 0 | 1 | 2 | 3;
}): DissectionSnapshot {
  return {
    hiddenIds: [...state.hiddenIds],
    fadedIds: [...state.fadedIds],
    isolatedIds: state.isolatedIds ? [...state.isolatedIds] : null,
    keepSkeletonOnIsolate: state.keepSkeletonOnIsolate,
    musclePeelLevel: state.musclePeelLevel,
  };
}

function pushDissectionHistory(
  history: DissectionSnapshot[],
  snapshot: DissectionSnapshot,
): DissectionSnapshot[] {
  const next = [...history, snapshot];
  return next.length > MAX_DISSECTION_HISTORY
    ? next.slice(next.length - MAX_DISSECTION_HISTORY)
    : next;
}

export interface SharedModelTransform {
  position: [number, number, number];
  scale: number;
}

interface ViewerState {
  // FAZ 1 — Kamera ve iskelet modeli durumu
  activePreset: CameraPreset | null;
  cameraCommand: CameraCommand | null;
  commandSeq: number;

  modelStatus: ModelLoadStatus;
  loadProgress: number;
  modelStats: ModelInspectionStats | null;
  errorMessage: string | null;
  webglContextLost: boolean;
  sceneFitRadius: number;
  floorY: number;
  /** İskelet, palpasyon pinleri ve kasların paylaştığı TEK ortak transform */
  modelTransform: SharedModelTransform;

  // FAZ 3 — Katman yönetimi (İskelet + Kas Sistemi + Fasya + Bağımsız Saydamlık)
  showSkeleton: boolean;
  showMuscles: boolean;
  musclesEverEnabled: boolean;
  musclesStatus: ModelLoadStatus;
  musclesLoadProgress: number;
  musclesStats: ModelInspectionStats | null;
  musclesErrorMessage: string | null;
  skeletonOpacity: number;
  musclesOpacity: number;
  showFascia: boolean;
  showReferenceSkeletonOnMuscleIsolate: boolean;

  // Origo / Insertio 3D Tutunma İzleri Katmanı (insertions.glb)
  showInsertions: boolean;
  insertionsEverEnabled: boolean;
  insertionsStatus: ModelLoadStatus;
  insertionsLoadProgress: number;
  insertionsStats: ModelInspectionStats | null;
  insertionsSummary: InsertionMappingSummary | null;
  insertionsErrorMessage: string | null;
  /** True olduğunda kas seçili olsa bile tüm iskeletteki 701 tutunma izi görünür */
  showAllInsertions: boolean;
  /** Sadece belirli bir kasın kemik üstündeki tutunma izlerine odaklanmak için (opsiyonel filtre) */
  focusedInsertionMuscleId: string | null;

  // Eklemler ve Bağlar Katmanı (`joints.glb`)
  showJoints: boolean;
  jointsEverEnabled: boolean;
  jointsStatus: ModelLoadStatus;
  jointsLoadProgress: number;
  jointsStats: ModelInspectionStats | null;
  jointsSummary: JointMappingSummary | null;
  jointsErrorMessage: string | null;
  jointsOpacity: number;

  // Periferik Sinir Sistemi ve Omurilik Katmanı (`nerves.glb`)
  showNerves: boolean;
  nervesEverEnabled: boolean;
  nervesStatus: ModelLoadStatus;
  nervesLoadProgress: number;
  nervesStats: ModelInspectionStats | null;
  nervesSummary: NerveMappingSummary | null;
  nervesErrorMessage: string | null;
  nervesOpacity: number;
  /** Sinir + İlgili Kasları İzole Et modu için hedeflenen kas ID listesi */
  nerveIsolatedMuscleIds: string[];

  // 6. Katman — Damar Sistemi (`vascular.glb`) — varsayılan KAPALI (lazy-load)
  showVascular: boolean;
  vascularEverEnabled: boolean;
  vascularStatus: ModelLoadStatus;
  vascularLoadProgress: number;
  vascularStats: ModelInspectionStats | null;
  vascularSummary: VesselMappingSummary | null;
  vascularErrorMessage: string | null;
  vascularOpacity: number;
  showArteries: boolean;
  showVeins: boolean;
  showHeart: boolean;

  // Canlı 3D Kesit Dilimleyici (`THREE.Plane` / `localClippingEnabled`)
  clippingEnabled: boolean;
  clippingAxis: ClippingAxis;
  clippingPosition: number;
  clippingFlipped: boolean;
  showClippingGuide: boolean;

  // 3D Anatomik Düzlemler ve Hareket Eksenleri
  planes: AnatomicalPlanesState;

  // FAZ 2 — Profesyonel Diseksiyon Çubuğu & Undo Yığını
  hiddenIds: string[];
  fadedIds: string[];
  isolatedIds: string[] | null;
  keepSkeletonOnIsolate: boolean;
  multiSelectMode: boolean;
  selectedIds: string[];
  musclePeelLevel: 0 | 1 | 2 | 3;
  dissectionHistory: DissectionSnapshot[];

  // FAZ 3 — FTR Klinik Bağlantı Motoru
  activeClinicalMode: ActiveClinicalMode | null;
  hoveredPreviewMuscleId: string | null;
  boneIoMatchedPatchCount: number | null;
  clinicalFocusSeq: number;

  // Tek Tıkla Bölgesel Odak Modu (Regional Focus)
  activeRegionFocus: RegionFocusId;
  regionFocusSeq: number;

  // Birleşik Seçim (Kemik, Kas, Tutunma İzi, Eklem/Bağ, Sinir veya Damar)
  selectedSystem: 'bone' | 'muscle' | 'insertion' | 'joint' | 'nerve' | 'vessel' | null;
  selectedBoneId: string | null;
  selectedAuxiliaryId: string | null;
  selectedMuscleId: string | null;
  selectedMuscleMeshCategory: MuscleMeshCategory | null;
  selectedInsertionType: InsertionAttachmentType | null;
  selectedJointId: string | null;
  selectedJointType: JointStructureType | null;
  selectedNerveId: string | null;
  selectedNerveMaterialKind: NerveMeshMaterialKind | null;
  selectedVesselId: string | null;
  selectedVesselCategory: VesselCategory | null;
  selectedMeshName: string | null;
  selectedPartLabel: string | null;
  selectedSide: AnatomicalSide | null;
  isIsolated: boolean;
  show3DLabel: boolean;
  sheetState: MobileSheetState;
  focusRequestSeq: number;

  // Sol Panel Sekmeleri, Arama ve Filtreler
  activeListTab: AnatomyListTab;
  searchQuery: string;
  activeRegion: BoneRegion | 'all';
  progressFilter: BoneProgressFilter;
  muscleSearchQuery: string;
  activeMuscleRegion: MuscleRegion | 'all';
  muscleProgressFilter: 'all' | 'starred' | 'unstudied';
  jointSearchQuery: string;
  activeJointRegion: JointRegion | 'all';
  jointProgressFilter: 'all' | 'starred' | 'unstudied';
  nerveSearchQuery: string;
  activeNervePlexus: NervePlexus | 'all';
  nerveProgressFilter: 'all' | 'starred' | 'unstudied';
  studyMode: StudyMode;

  // Katman Soyma (Tekil / Grup Gizleme — hem kemik hem kas)
  hiddenHistory: string[][];
  hiddenMeshNames: string[];
  hideSelectionSeq: number;

  // 3D sahnede bulunan kemik/taraf bilgisi ve sınav odaklama tetikleyicisi
  availableBoneSides: Record<string, BoneSideAvailability>;
  quizFocusRequest: QuizFocusRequest | null;

  // 3D Anatomik Çıkıntılar (Landmark / FTR Palpasyon Pinleri)
  landmarks: AnatomicalLandmark[];
  showSelectedLandmarks: boolean;
  showAllLandmarkDetails: boolean;
  palpationMode: boolean;
  selectedLandmarkId: string | null;
  landmarkFocusSeq: number;

  // Kamera Aksiyonları
  setPreset: (preset: CameraPreset) => void;
  clearActivePreset: () => void;
  zoomIn: () => void;
  zoomOut: () => void;
  resetCamera: () => void;
  focusOnBounds: (center: [number, number, number], radius: number) => void;

  // Model Yükleme Aksiyonları
  setModelStatus: (status: ModelLoadStatus) => void;
  setLoadProgress: (progress: number) => void;
  setModelStats: (stats: ModelInspectionStats | null) => void;
  setErrorMessage: (message: string | null) => void;
  setWebglContextLost: (lost: boolean) => void;
  setSceneFitRadius: (radius: number) => void;
  setFloorY: (y: number) => void;
  setModelTransform: (transform: SharedModelTransform) => void;
  setAvailableBoneSides: (map: Record<string, BoneSideAvailability>) => void;

  setMusclesStatus: (status: ModelLoadStatus) => void;
  setMusclesLoadProgress: (progress: number) => void;
  setMusclesStats: (stats: ModelInspectionStats | null) => void;
  setMusclesErrorMessage: (message: string | null) => void;

  setInsertionsStatus: (status: ModelLoadStatus) => void;
  setInsertionsLoadProgress: (progress: number) => void;
  setInsertionsStats: (stats: ModelInspectionStats | null) => void;
  setInsertionsSummary: (summary: InsertionMappingSummary | null) => void;
  setInsertionsErrorMessage: (message: string | null) => void;

  setJointsStatus: (status: ModelLoadStatus) => void;
  setJointsLoadProgress: (progress: number) => void;
  setJointsStats: (stats: ModelInspectionStats | null) => void;
  setJointsSummary: (summary: JointMappingSummary | null) => void;
  setJointsErrorMessage: (message: string | null) => void;

  setNervesStatus: (status: ModelLoadStatus) => void;
  setNervesLoadProgress: (progress: number) => void;
  setNervesStats: (stats: ModelInspectionStats | null) => void;
  setNervesSummary: (summary: NerveMappingSummary | null) => void;
  setNervesErrorMessage: (message: string | null) => void;

  // Katman Kontrol Aksiyonları
  applyLayerPreset: (preset: LayerPreset) => void;
  setShowSkeleton: (show: boolean) => void;
  setShowMuscles: (show: boolean) => void;
  setShowInsertions: (show: boolean) => void;
  setShowAllInsertions: (showAll: boolean) => void;
  setShowJoints: (show: boolean) => void;
  setShowNerves: (show: boolean) => void;
  setSkeletonOpacity: (opacity: number) => void;
  setMusclesOpacity: (opacity: number) => void;
  setJointsOpacity: (opacity: number) => void;
  setNervesOpacity: (opacity: number) => void;
  toggleFascia: () => void;
  toggleReferenceSkeletonOnMuscleIsolate: () => void;
  togglePlane: (plane: keyof AnatomicalPlanesState) => void;
  setActiveRegionFocus: (focus: RegionFocusId) => void;
  selectUniversalEntity: (params: {
    kind: 'bone' | 'muscle' | 'joint' | 'nerve' | 'landmark';
    id: string;
    landmark?: AnatomicalLandmark;
  }) => void;

  // Seçim ve Köprü Aksiyonları
  selectBoneFromList: (boneId: string) => void;
  selectMeshFromScene: (
    meshName: string,
    boneId: string | null,
    auxiliaryId: string | null,
    side: AnatomicalSide,
    partLabel: string,
  ) => void;
  selectMuscleFromList: (muscleId: string) => void;
  selectMuscleMeshFromScene: (
    meshName: string,
    muscleId: string | null,
    category: MuscleMeshCategory,
    side: AnatomicalSide,
    partLabel: string,
  ) => void;
  selectInsertionFromScene: (
    meshName: string,
    muscleId: string | null,
    attachmentType: InsertionAttachmentType,
    side: AnatomicalSide,
    displayMuscleName: string,
  ) => void;
  viewMuscleInsertionsOnBone: (muscleId: string) => void;
  jumpFromInsertionToMuscle: (muscleId: string) => void;
  selectJointFromList: (jointId: string) => void;
  selectJointMeshFromScene: (
    meshName: string,
    jointId: string | null,
    structureType: JointStructureType,
    side: AnatomicalSide,
    partLabel: string,
  ) => void;
  selectNerveFromList: (nerveId: string) => void;
  selectNerveMeshFromScene: (
    meshName: string,
    nerveId: string | null,
    materialKind: NerveMeshMaterialKind,
    side: AnatomicalSide,
    partLabel: string,
  ) => void;
  jumpFromMuscleToNerve: (nerveId: string) => void;
  jumpFromNerveToMuscle: (muscleId: string) => void;
  isolateNerveWithInnervatedMuscles: (nerveId: string) => void;
  jumpFromJointToBone: (boneId: string) => void;
  jumpFromMuscleToBone: (boneId: string) => void;
  jumpFromBoneToMuscle: (muscleId: string) => void;
  reFocusSelected: () => void;
  clearSelection: () => void;
  setIsolated: (isolated: boolean) => void;
  toggleIsolation: () => void;
  toggle3DLabel: () => void;

  // Liste, Arama, Filtre, Sheet Aksiyonları
  setActiveListTab: (tab: AnatomyListTab) => void;
  setSearchQuery: (query: string) => void;
  setActiveRegion: (region: BoneRegion | 'all') => void;
  setProgressFilter: (filter: BoneProgressFilter) => void;
  setMuscleSearchQuery: (query: string) => void;
  setActiveMuscleRegion: (region: MuscleRegion | 'all') => void;
  setMuscleProgressFilter: (filter: 'all' | 'starred' | 'unstudied') => void;
  setJointSearchQuery: (query: string) => void;
  setActiveJointRegion: (region: JointRegion | 'all') => void;
  setJointProgressFilter: (filter: 'all' | 'starred' | 'unstudied') => void;
  setNerveSearchQuery: (query: string) => void;
  setActiveNervePlexus: (plexus: NervePlexus | 'all') => void;
  setNerveProgressFilter: (filter: 'all' | 'starred' | 'unstudied') => void;
  setStudyMode: (mode: StudyMode) => void;
  setSheetState: (sheetState: MobileSheetState) => void;

  // Katman Soyma Aksiyonları
  requestHideSelection: () => void;
  hideMeshBatch: (meshNames: string[], clearCurrentSelection?: boolean) => void;
  undoLastHide: () => void;
  showAllHidden: () => void;

  // Sınav kamera odaklaması
  requestQuizFocus: (
    system: QuizEntitySystem,
    targetId: string,
    side: 'left' | 'right' | null,
  ) => void;

  // Çıkıntı / Palpasyon Aksiyonları
  setLandmarks: (landmarks: AnatomicalLandmark[]) => void;
  toggleShowSelectedLandmarks: () => void;
  toggleShowAllLandmarkDetails: () => void;
  togglePalpationMode: () => void;
  selectLandmark: (
    landmark: AnatomicalLandmark,
    options?: { focus?: boolean; from3D?: boolean },
  ) => void;
  clearSelectedLandmark: () => void;

  // FAZ 2 — Diseksiyon aksiyonları
  hideDissectionIds: (ids: string[]) => void;
  fadeDissectionIds: (ids: string[]) => void;
  isolateDissectionIds: (ids: string[]) => void;
  clearIsolation: () => void;
  toggleKeepSkeletonOnIsolate: () => void;
  toggleMultiSelectMode: () => void;
  toggleSelectedId: (id: string) => void;
  setSelectedIds: (ids: string[]) => void;
  setMusclePeelLevel: (level: 0 | 1 | 2 | 3) => void;
  unhideStructure: (id: string) => void;
  unfadeStructure: (id: string) => void;
  undoDissection: () => void;
  resetDissection: () => void;

  // FAZ 3 — Klinik Bağlantı Aksiyonları
  setHoveredPreviewMuscleId: (id: string | null) => void;
  setBoneIoMatchedPatchCount: (count: number | null) => void;
  clearClinicalMode: (restoreDissection?: boolean) => void;
  isolateMuscleInnervation: (muscleId: string) => void;
  isolateNerveMuscles: (nerveId: string) => void;
  toggleBoneIoMap: (boneId: string) => void;
  isolateMovementMuscles: (movementTag: string) => void;
  isolateTopographicRegion: (regionId: string) => void;

  // 6. Katman Damar Sistemi Aksiyonları
  setShowVascular: (show: boolean) => void;
  setVascularStatus: (status: ModelLoadStatus) => void;
  setVascularLoadProgress: (progress: number) => void;
  setVascularStats: (stats: ModelInspectionStats | null) => void;
  setVascularSummary: (summary: VesselMappingSummary | null) => void;
  setVascularErrorMessage: (message: string | null) => void;
  setVascularOpacity: (opacity: number) => void;
  toggleShowArteries: () => void;
  toggleShowVeins: () => void;
  toggleShowHeart: () => void;
  selectVesselFrom3D: (payload: {
    vesselId: string | null;
    category: VesselCategory;
    meshName: string;
    partLabel: string;
    side: AnatomicalSide;
  }) => void;
  selectVesselFromList: (vesselId: string) => void;

  // Canlı 3D Kesit Dilimleyici Aksiyonları
  setClippingEnabled: (enabled: boolean) => void;
  setClippingAxis: (axis: ClippingAxis) => void;
  setClippingPosition: (position: number) => void;
  toggleClippingFlipped: () => void;
  toggleShowClippingGuide: () => void;
  applyClippingPreset: (axis: ClippingAxis, position: number, flipped?: boolean) => void;
}

function flattenHiddenHistory(history: string[][]): string[] {
  const seen = new Set<string>();
  const flat: string[] = [];
  for (const batch of history) {
    for (const name of batch) {
      if (!seen.has(name)) {
        seen.add(name);
        flat.push(name);
      }
    }
  }
  return flat;
}

export const useViewerStore = create<ViewerState>((set) => ({
  activePreset: 'front',
  cameraCommand: null,
  commandSeq: 0,

  modelStatus: 'checking',
  loadProgress: 0,
  modelStats: null,
  errorMessage: null,
  webglContextLost: false,
  sceneFitRadius: 1.0,
  floorY: -1.0,
  modelTransform: { position: [0, 0, 0], scale: 1 },

  showSkeleton: true,
  showMuscles: false,
  musclesEverEnabled: false,
  musclesStatus: 'idle',
  musclesLoadProgress: 0,
  musclesStats: null,
  musclesErrorMessage: null,
  skeletonOpacity: 100,
  musclesOpacity: 100,
  showFascia: false,
  showReferenceSkeletonOnMuscleIsolate: true,

  showInsertions: false,
  insertionsEverEnabled: false,
  insertionsStatus: 'idle',
  insertionsLoadProgress: 0,
  insertionsStats: null,
  insertionsSummary: null,
  insertionsErrorMessage: null,
  showAllInsertions: false,
  focusedInsertionMuscleId: null,

  showJoints: false,
  jointsEverEnabled: false,
  jointsStatus: 'idle',
  jointsLoadProgress: 0,
  jointsStats: null,
  jointsSummary: null,
  jointsErrorMessage: null,
  jointsOpacity: 100,

  showNerves: false,
  nervesEverEnabled: false,
  nervesStatus: 'idle',
  nervesLoadProgress: 0,
  nervesStats: null,
  nervesSummary: null,
  nervesErrorMessage: null,
  nervesOpacity: 100,
  nerveIsolatedMuscleIds: [],

  showVascular: false,
  vascularEverEnabled: false,
  vascularStatus: 'idle',
  vascularLoadProgress: 0,
  vascularStats: null,
  vascularSummary: null,
  vascularErrorMessage: null,
  vascularOpacity: 100,
  showArteries: true,
  showVeins: true,
  showHeart: true,

  clippingEnabled: false,
  clippingAxis: 'axial',
  clippingPosition: 0.98,
  clippingFlipped: false,
  showClippingGuide: true,

  planes: {
    sagittal: false,
    frontal: false,
    transverse: false,
    axes: false,
  },

  hiddenIds: [],
  fadedIds: [],
  isolatedIds: null,
  keepSkeletonOnIsolate: true,
  multiSelectMode: false,
  selectedIds: [],
  musclePeelLevel: 0,
  dissectionHistory: [],

  activeClinicalMode: null,
  hoveredPreviewMuscleId: null,
  boneIoMatchedPatchCount: null,
  clinicalFocusSeq: 0,

  activeRegionFocus: 'all',
  regionFocusSeq: 0,

  selectedSystem: null,
  selectedBoneId: null,
  selectedAuxiliaryId: null,
  selectedMuscleId: null,
  selectedMuscleMeshCategory: null,
  selectedInsertionType: null,
  selectedJointId: null,
  selectedJointType: null,
  selectedNerveId: null,
  selectedNerveMaterialKind: null,
  selectedVesselId: null,
  selectedVesselCategory: null,
  selectedMeshName: null,
  selectedPartLabel: null,
  selectedSide: null,
  isIsolated: false,
  show3DLabel: false,
  sheetState: 'minimized',
  focusRequestSeq: 0,

  activeListTab: 'bones',
  searchQuery: '',
  activeRegion: 'all',
  progressFilter: 'all',
  muscleSearchQuery: '',
  activeMuscleRegion: 'all',
  muscleProgressFilter: 'all',
  jointSearchQuery: '',
  activeJointRegion: 'all',
  jointProgressFilter: 'all',
  nerveSearchQuery: '',
  activeNervePlexus: 'all',
  nerveProgressFilter: 'all',
  studyMode: 'explore',

  hiddenHistory: [],
  hiddenMeshNames: [],
  hideSelectionSeq: 0,

  availableBoneSides: {},
  quizFocusRequest: null,

  landmarks: [],
  showSelectedLandmarks: false,
  showAllLandmarkDetails: false,
  palpationMode: false,
  selectedLandmarkId: null,
  landmarkFocusSeq: 0,

  setPreset: (preset) =>
    set((state) => {
      const seq = state.commandSeq + 1;
      return {
        activePreset: preset,
        commandSeq: seq,
        cameraCommand: { type: 'preset', preset, seq },
      };
    }),

  clearActivePreset: () => set({ activePreset: null }),

  zoomIn: () =>
    set((state) => {
      const seq = state.commandSeq + 1;
      return {
        commandSeq: seq,
        cameraCommand: { type: 'zoom', direction: 'in', seq },
      };
    }),

  zoomOut: () =>
    set((state) => {
      const seq = state.commandSeq + 1;
      return {
        commandSeq: seq,
        cameraCommand: { type: 'zoom', direction: 'out', seq },
      };
    }),

  resetCamera: () =>
    set((state) => {
      const seq = state.commandSeq + 1;
      return {
        activePreset: 'front',
        commandSeq: seq,
        cameraCommand: { type: 'reset', seq },
      };
    }),

  focusOnBounds: (center, radius) =>
    set((state) => {
      const seq = state.commandSeq + 1;
      return {
        activePreset: null,
        commandSeq: seq,
        cameraCommand: { type: 'focus', center, radius, seq },
      };
    }),

  setModelStatus: (modelStatus) => set({ modelStatus }),
  setLoadProgress: (loadProgress) =>
    set({ loadProgress: Math.max(0, Math.min(100, Math.round(loadProgress))) }),
  setModelStats: (modelStats) => set({ modelStats }),
  setErrorMessage: (errorMessage) => set({ errorMessage }),
  setWebglContextLost: (webglContextLost) => set({ webglContextLost }),
  setSceneFitRadius: (sceneFitRadius) => set({ sceneFitRadius }),
  setFloorY: (floorY) => set({ floorY }),
  setModelTransform: (modelTransform) => set({ modelTransform }),
  setAvailableBoneSides: (availableBoneSides) => set({ availableBoneSides }),

  setMusclesStatus: (musclesStatus) => set({ musclesStatus }),
  setMusclesLoadProgress: (musclesLoadProgress) =>
    set({
      musclesLoadProgress: Math.max(0, Math.min(100, Math.round(musclesLoadProgress))),
    }),
  setMusclesStats: (musclesStats) => set({ musclesStats }),
  setMusclesErrorMessage: (musclesErrorMessage) => set({ musclesErrorMessage }),

  setInsertionsStatus: (insertionsStatus) => set({ insertionsStatus }),
  setInsertionsLoadProgress: (insertionsLoadProgress) =>
    set({
      insertionsLoadProgress: Math.max(
        0,
        Math.min(100, Math.round(insertionsLoadProgress)),
      ),
    }),
  setInsertionsStats: (insertionsStats) => set({ insertionsStats }),
  setInsertionsSummary: (insertionsSummary) => set({ insertionsSummary }),
  setInsertionsErrorMessage: (insertionsErrorMessage) =>
    set({ insertionsErrorMessage }),

  setJointsStatus: (jointsStatus) => set({ jointsStatus }),
  setJointsLoadProgress: (jointsLoadProgress) =>
    set({
      jointsLoadProgress: Math.max(0, Math.min(100, Math.round(jointsLoadProgress))),
    }),
  setJointsStats: (jointsStats) => set({ jointsStats }),
  setJointsSummary: (jointsSummary) => set({ jointsSummary }),
  setJointsErrorMessage: (jointsErrorMessage) => set({ jointsErrorMessage }),

  setNervesStatus: (nervesStatus) => set({ nervesStatus }),
  setNervesLoadProgress: (nervesLoadProgress) =>
    set({
      nervesLoadProgress: Math.max(0, Math.min(100, Math.round(nervesLoadProgress))),
    }),
  setNervesStats: (nervesStats) => set({ nervesStats }),
  setNervesSummary: (nervesSummary) => set({ nervesSummary }),
  setNervesErrorMessage: (nervesErrorMessage) => set({ nervesErrorMessage }),

  applyLayerPreset: (preset) =>
    set((state) => {
      if (preset === 'skeleton_only') {
        return {
          showSkeleton: true,
          showMuscles: false,
          showInsertions: false,
          showJoints: false,
          showNerves: false,
          focusedInsertionMuscleId: null,
          nerveIsolatedMuscleIds: [],
        };
      }
      if (preset === 'skeleton_and_muscles') {
        return {
          showSkeleton: true,
          showMuscles: true,
          musclesEverEnabled: true,
          musclesOpacity: state.musclesOpacity < 30 ? 100 : state.musclesOpacity,
          showInsertions: false,
          showJoints: false,
          showNerves: false,
          focusedInsertionMuscleId: null,
          nerveIsolatedMuscleIds: [],
        };
      }
      if (preset === 'insertions_view') {
        return {
          showSkeleton: true,
          showMuscles: false,
          showInsertions: true,
          insertionsEverEnabled: true,
          showAllInsertions: true,
          showJoints: false,
          showNerves: false,
          focusedInsertionMuscleId: null,
          nerveIsolatedMuscleIds: [],
        };
      }
      if (preset === 'joints_view') {
        return {
          showSkeleton: true,
          showMuscles: false,
          showInsertions: false,
          showJoints: true,
          jointsEverEnabled: true,
          showNerves: false,
          focusedInsertionMuscleId: null,
          nerveIsolatedMuscleIds: [],
        };
      }
      if (preset === 'nerves_view') {
        return {
          showSkeleton: true,
          skeletonOpacity: Math.min(state.skeletonOpacity, 85),
          showMuscles: false,
          showInsertions: false,
          showJoints: false,
          showNerves: true,
          nervesEverEnabled: true,
          focusedInsertionMuscleId: null,
          nerveIsolatedMuscleIds: [],
        };
      }
      return {
        showSkeleton: false,
        showMuscles: true,
        musclesEverEnabled: true,
        musclesOpacity: state.musclesOpacity < 30 ? 100 : state.musclesOpacity,
        showInsertions: false,
        showJoints: false,
        showNerves: false,
        focusedInsertionMuscleId: null,
        nerveIsolatedMuscleIds: [],
        palpationMode: false,
        selectedLandmarkId: state.selectedLandmarkId ? null : null,
      };
    }),

  setShowSkeleton: (showSkeleton) =>
    set((state) => ({
      showSkeleton,
      palpationMode: showSkeleton ? state.palpationMode : false,
      selectedLandmarkId: showSkeleton ? state.selectedLandmarkId : null,
    })),

  setShowMuscles: (showMuscles) =>
    set((state) => ({
      showMuscles,
      musclesEverEnabled: showMuscles ? true : state.musclesEverEnabled,
    })),

  setShowInsertions: (showInsertions) =>
    set((state) => ({
      showInsertions,
      insertionsEverEnabled: showInsertions ? true : state.insertionsEverEnabled,
      showSkeleton: showInsertions ? true : state.showSkeleton,
      focusedInsertionMuscleId: showInsertions
        ? state.focusedInsertionMuscleId
        : null,
    })),

  setShowAllInsertions: (showAllInsertions) =>
    set((state) => ({
      showAllInsertions,
      focusedInsertionMuscleId: showAllInsertions
        ? null
        : state.focusedInsertionMuscleId,
    })),

  setShowJoints: (showJoints) =>
    set((state) => ({
      showJoints,
      jointsEverEnabled: showJoints ? true : state.jointsEverEnabled,
    })),

  setShowNerves: (showNerves) =>
    set((state) => ({
      showNerves,
      nervesEverEnabled: showNerves ? true : state.nervesEverEnabled,
      nerveIsolatedMuscleIds: showNerves ? state.nerveIsolatedMuscleIds : [],
    })),

  setSkeletonOpacity: (opacity) =>
    set({ skeletonOpacity: Math.max(15, Math.min(100, Math.round(opacity))) }),

  setMusclesOpacity: (opacity) =>
    set({ musclesOpacity: Math.max(15, Math.min(100, Math.round(opacity))) }),

  setJointsOpacity: (opacity) =>
    set({ jointsOpacity: Math.max(15, Math.min(100, Math.round(opacity))) }),

  setNervesOpacity: (opacity) =>
    set({ nervesOpacity: Math.max(15, Math.min(100, Math.round(opacity))) }),

  toggleFascia: () => set((state) => ({ showFascia: !state.showFascia })),

  toggleReferenceSkeletonOnMuscleIsolate: () =>
    set((state) => ({
      showReferenceSkeletonOnMuscleIsolate:
        !state.showReferenceSkeletonOnMuscleIsolate,
    })),

  togglePlane: (plane) =>
    set((state) => ({
      showVascular: false,
  vascularEverEnabled: false,
  vascularStatus: 'idle',
  vascularLoadProgress: 0,
  vascularStats: null,
  vascularSummary: null,
  vascularErrorMessage: null,
  vascularOpacity: 100,
  showArteries: true,
  showVeins: true,
  showHeart: true,

  clippingEnabled: false,
  clippingAxis: 'axial',
  clippingPosition: 0.98,
  clippingFlipped: false,
  showClippingGuide: true,

  planes: {
        ...state.planes,
        [plane]: !state.planes[plane],
      },
    })),

  setActiveRegionFocus: (focus) =>
    set((state) => {
      if (focus === 'all') {
        const seq = state.commandSeq + 1;
        return {
          activeRegionFocus: 'all',
          regionFocusSeq: state.regionFocusSeq + 1,
          activePreset: 'front',
          commandSeq: seq,
          cameraCommand: { type: 'reset', seq },
        };
      }
      return {
        activeRegionFocus: focus,
        regionFocusSeq: state.regionFocusSeq + 1,
      };
    }),

  selectUniversalEntity: ({ kind, id, landmark }) =>
    set((state) => {
      if (kind === 'landmark' && landmark) {
        const keepFocus = isLandmarkInRegionFocus(landmark, state.activeRegionFocus);
        const partLabel = landmark.meshName.replace(/\.[lr]$/i, '').trim();
        return {
          activeRegionFocus: keepFocus ? state.activeRegionFocus : 'all',
          showSkeleton: true,
          musclesOpacity: state.showMuscles
            ? Math.min(state.musclesOpacity, 25)
            : state.musclesOpacity,
          selectedSystem: 'bone',
          selectedLandmarkId: landmark.id,
          selectedBoneId: landmark.boneId,
          selectedAuxiliaryId: landmark.auxiliaryId,
          selectedMuscleId: null,
          selectedJointId: null,
          selectedNerveId: null,
          selectedMeshName: landmark.meshName,
          selectedPartLabel: partLabel,
          selectedSide: landmark.side,
          showSelectedLandmarks: true,
          sheetState: 'minimized',
          landmarkFocusSeq: state.landmarkFocusSeq + 1,
        };
      }

      if (kind === 'bone') {
        const bone = BONES_BY_ID[id];
        if (!bone) return state;
        const keepFocus = isBoneInRegionFocus(bone.id, null, state.activeRegionFocus);
        return {
          activeRegionFocus: keepFocus ? state.activeRegionFocus : 'all',
          showSkeleton: true,
          musclesOpacity: state.showMuscles
            ? Math.min(state.musclesOpacity, 25)
            : state.musclesOpacity,
          isIsolated: false,
          nerveIsolatedMuscleIds: [],
          selectedSystem: 'bone',
          selectedBoneId: bone.id,
          selectedAuxiliaryId: null,
          selectedMuscleId: null,
          selectedJointId: null,
          selectedNerveId: null,
          selectedMeshName: null,
          selectedPartLabel: null,
          selectedSide: bone.side === 'unpaired' ? 'midline' : null,
          selectedLandmarkId: null,
          showSelectedLandmarks: false,
          showAllLandmarkDetails: false,
          activeListTab: 'bones',
          sheetState: 'half',
          focusRequestSeq: state.focusRequestSeq + 1,
        };
      }

      if (kind === 'muscle') {
        const muscle = MUSCLES_BY_ID[id];
        if (!muscle) return state;
        const keepFocus = isMuscleInRegionFocus(muscle.id, state.activeRegionFocus);
        return {
          activeRegionFocus: keepFocus ? state.activeRegionFocus : 'all',
          showMuscles: true,
          musclesEverEnabled: true,
          musclesOpacity: state.musclesOpacity < 60 ? 100 : state.musclesOpacity,
          isIsolated: false,
          nerveIsolatedMuscleIds: [],
          selectedSystem: 'muscle',
          selectedMuscleId: muscle.id,
          selectedMuscleMeshCategory: 'muscle',
          selectedBoneId: null,
          selectedAuxiliaryId: null,
          selectedJointId: null,
          selectedNerveId: null,
          selectedMeshName: null,
          selectedPartLabel: null,
          selectedSide: null,
          selectedLandmarkId: null,
          activeListTab: 'muscles',
          sheetState: 'half',
          focusRequestSeq: state.focusRequestSeq + 1,
        };
      }

      if (kind === 'joint') {
        const joint = JOINTS_BY_ID[id];
        if (!joint) return state;
        const keepFocus = isJointInRegionFocus(joint.id, state.activeRegionFocus);
        return {
          activeRegionFocus: keepFocus ? state.activeRegionFocus : 'all',
          showSkeleton: true,
          showJoints: true,
          jointsEverEnabled: true,
          musclesOpacity: state.showMuscles
            ? Math.min(state.musclesOpacity, 20)
            : state.musclesOpacity,
          isIsolated: false,
          nerveIsolatedMuscleIds: [],
          selectedSystem: 'joint',
          selectedJointId: joint.id,
          selectedJointType: joint.structureType,
          selectedBoneId: null,
          selectedAuxiliaryId: null,
          selectedMuscleId: null,
          selectedNerveId: null,
          selectedMeshName: null,
          selectedPartLabel: null,
          selectedSide: null,
          selectedLandmarkId: null,
          activeListTab: 'joints',
          sheetState: 'half',
          focusRequestSeq: state.focusRequestSeq + 1,
        };
      }

      if (kind === 'nerve') {
        const nerve = NERVES_BY_ID[id];
        if (!nerve) return state;
        const keepFocus = isNerveInRegionFocus(nerve.id, state.activeRegionFocus);
        return {
          activeRegionFocus: keepFocus ? state.activeRegionFocus : 'all',
          showSkeleton: true,
          showNerves: true,
          nervesEverEnabled: true,
          musclesOpacity: state.showMuscles
            ? Math.min(state.musclesOpacity, 20)
            : state.musclesOpacity,
          isIsolated: false,
          nerveIsolatedMuscleIds: [],
          selectedSystem: 'nerve',
          selectedNerveId: nerve.id,
          selectedNerveMaterialKind:
            nerve.id === 'medulla_spinalis' ? 'spinal_cord' : 'nerve',
          selectedBoneId: null,
          selectedAuxiliaryId: null,
          selectedMuscleId: null,
          selectedJointId: null,
          selectedMeshName: null,
          selectedPartLabel: null,
          selectedSide: null,
          selectedLandmarkId: null,
          activeListTab: 'nerves',
          sheetState: 'half',
          focusRequestSeq: state.focusRequestSeq + 1,
        };
      }

      return state;
    }),

  selectBoneFromList: (boneId) =>
    set((state) => {
      const bone = BONES_BY_ID[boneId];
      if (!bone) return state;
      const isSameBone =
        state.selectedSystem === 'bone' &&
        state.selectedBoneId === bone.id &&
        state.selectedMeshName === null;
      return {
        showSkeleton: true,
        selectedSystem: 'bone',
        selectedBoneId: bone.id,
        selectedAuxiliaryId: null,
        selectedMuscleId: null,
        selectedMuscleMeshCategory: null,
        selectedInsertionType: null,
        focusedInsertionMuscleId: null,
        selectedMeshName: null,
        selectedPartLabel: null,
        selectedSide: bone.side === 'unpaired' ? 'midline' : null,
        selectedLandmarkId: null,
        showSelectedLandmarks: isSameBone ? state.showSelectedLandmarks : false,
        showAllLandmarkDetails: isSameBone ? state.showAllLandmarkDetails : false,
        sheetState: 'half',
        focusRequestSeq: state.focusRequestSeq + 1,
      };
    }),

  selectMeshFromScene: (meshName, boneId, auxiliaryId, side, partLabel) =>
    set((state) => {
      const isSameMesh =
        state.selectedSystem === 'bone' && state.selectedMeshName === meshName;
      return {
        selectedSystem: 'bone',
        selectedMeshName: meshName,
        selectedBoneId: boneId,
        selectedAuxiliaryId: auxiliaryId,
        selectedMuscleId: null,
        selectedMuscleMeshCategory: null,
        selectedPartLabel: partLabel,
        selectedSide: side,
        selectedLandmarkId: null,
        showSelectedLandmarks: isSameMesh ? state.showSelectedLandmarks : false,
        showAllLandmarkDetails: isSameMesh ? state.showAllLandmarkDetails : false,
        sheetState: 'minimized',
      };
    }),

  selectMuscleFromList: (muscleId) =>
    set((state) => {
      const muscle = MUSCLES_BY_ID[muscleId];
      if (!muscle) return state;
      return {
        showMuscles: true,
        musclesEverEnabled: true,
        selectedSystem: 'muscle',
        selectedMuscleId: muscle.id,
        selectedMuscleMeshCategory: 'muscle',
        selectedBoneId: null,
        selectedAuxiliaryId: null,
        selectedMeshName: null,
        selectedPartLabel: null,
        selectedSide: null,
        selectedLandmarkId: null,
        sheetState: 'half',
        focusRequestSeq: state.focusRequestSeq + 1,
      };
    }),

  selectMuscleMeshFromScene: (meshName, muscleId, category, side, partLabel) =>
    set({
      selectedSystem: 'muscle',
      selectedMeshName: meshName,
      selectedMuscleId: muscleId,
      selectedMuscleMeshCategory: category,
      selectedInsertionType: null,
      focusedInsertionMuscleId: null,
      selectedBoneId: null,
      selectedAuxiliaryId: null,
      selectedPartLabel: partLabel,
      selectedSide: side,
      selectedLandmarkId: null,
      sheetState: 'minimized',
    }),

  selectInsertionFromScene: (
    meshName,
    muscleId,
    attachmentType,
    side,
    displayMuscleName,
  ) =>
    set({
      selectedSystem: 'insertion',
      selectedMeshName: meshName,
      selectedMuscleId: muscleId,
      selectedMuscleMeshCategory: null,
      selectedInsertionType: attachmentType,
      selectedBoneId: null,
      selectedAuxiliaryId: null,
      selectedPartLabel: displayMuscleName,
      selectedSide: side,
      selectedLandmarkId: null,
      sheetState: 'minimized',
    }),

  viewMuscleInsertionsOnBone: (muscleId) =>
    set((state) => {
      const muscle = MUSCLES_BY_ID[muscleId];
      if (!muscle) return state;
      return {
        showSkeleton: true,
        showInsertions: true,
        insertionsEverEnabled: true,
        showAllInsertions: false,
        focusedInsertionMuscleId: muscle.id,
        // Kas katmanı açıksa kemik üstündeki kırmızı/mavi izleri net görmek için %15 hayalet yap
        musclesOpacity: state.showMuscles ? 15 : state.musclesOpacity,
        isIsolated: false,
        selectedSystem: 'muscle',
        selectedMuscleId: muscle.id,
        selectedMuscleMeshCategory: 'muscle',
        selectedInsertionType: null,
        selectedMeshName: null,
        focusRequestSeq: state.focusRequestSeq + 1,
      };
    }),

  jumpFromInsertionToMuscle: (muscleId) =>
    set((state) => {
      const muscle = MUSCLES_BY_ID[muscleId];
      if (!muscle) return state;
      return {
        showMuscles: true,
        musclesEverEnabled: true,
        musclesOpacity: 100,
        isIsolated: false,
        focusedInsertionMuscleId: muscle.id,
        selectedSystem: 'muscle',
        selectedMuscleId: muscle.id,
        selectedMuscleMeshCategory: 'muscle',
        selectedInsertionType: null,
        selectedBoneId: null,
        selectedAuxiliaryId: null,
        selectedMeshName: null,
        selectedPartLabel: null,
        selectedSide: null,
        selectedLandmarkId: null,
        activeListTab: 'muscles',
        focusRequestSeq: state.focusRequestSeq + 1,
      };
    }),

  jumpFromMuscleToBone: (boneId) =>
    set((state) => {
      const bone = BONES_BY_ID[boneId];
      if (!bone) return state;
      return {
        showSkeleton: true,
        // Kaslar açıksa kemiği görmek için kasları geçici olarak %25 saydam yap
        musclesOpacity: state.showMuscles
          ? Math.min(state.musclesOpacity, 25)
          : state.musclesOpacity,
        isIsolated: false,
        selectedSystem: 'bone',
        selectedBoneId: bone.id,
        selectedAuxiliaryId: null,
        selectedMuscleId: null,
        selectedMuscleMeshCategory: null,
        selectedInsertionType: null,
        focusedInsertionMuscleId: null,
        selectedMeshName: null,
        selectedPartLabel: null,
        selectedSide: bone.side === 'unpaired' ? 'midline' : null,
        selectedLandmarkId: null,
        showSelectedLandmarks: false,
        showAllLandmarkDetails: false,
        activeListTab: 'bones',
        focusRequestSeq: state.focusRequestSeq + 1,
      };
    }),

  jumpFromBoneToMuscle: (muscleId) =>
    set((state) => {
      const muscle = MUSCLES_BY_ID[muscleId];
      if (!muscle) return state;
      return {
        showMuscles: true,
        musclesEverEnabled: true,
        musclesOpacity: state.musclesOpacity < 60 ? 100 : state.musclesOpacity,
        isIsolated: false,
        nerveIsolatedMuscleIds: [],
        selectedSystem: 'muscle',
        selectedMuscleId: muscle.id,
        selectedMuscleMeshCategory: 'muscle',
        selectedInsertionType: null,
        selectedJointId: null,
        selectedJointType: null,
        selectedNerveId: null,
        selectedNerveMaterialKind: null,
        selectedBoneId: null,
        selectedAuxiliaryId: null,
        selectedMeshName: null,
        selectedPartLabel: null,
        selectedSide: null,
        selectedLandmarkId: null,
        activeListTab: 'muscles',
        focusRequestSeq: state.focusRequestSeq + 1,
      };
    }),

  selectJointFromList: (jointId) =>
    set((state) => {
      const joint = JOINTS_BY_ID[jointId];
      if (!joint) return state;
      return {
        showSkeleton: true,
        showJoints: true,
        jointsEverEnabled: true,
        isIsolated: false,
        nerveIsolatedMuscleIds: [],
        selectedSystem: 'joint',
        selectedJointId: joint.id,
        selectedJointType: joint.structureType,
        selectedBoneId: null,
        selectedAuxiliaryId: null,
        selectedMuscleId: null,
        selectedMuscleMeshCategory: null,
        selectedInsertionType: null,
        selectedNerveId: null,
        selectedNerveMaterialKind: null,
        selectedMeshName: null,
        selectedPartLabel: null,
        selectedSide: null,
        selectedLandmarkId: null,
        sheetState: 'half',
        focusRequestSeq: state.focusRequestSeq + 1,
      };
    }),

  selectJointMeshFromScene: (meshName, jointId, structureType, side, partLabel) =>
    set({
      selectedSystem: 'joint',
      selectedMeshName: meshName,
      selectedJointId: jointId,
      selectedJointType: structureType,
      selectedBoneId: null,
      selectedAuxiliaryId: null,
      selectedMuscleId: null,
      selectedMuscleMeshCategory: null,
      selectedInsertionType: null,
      selectedNerveId: null,
      selectedNerveMaterialKind: null,
      nerveIsolatedMuscleIds: [],
      selectedPartLabel: partLabel,
      selectedSide: side,
      selectedLandmarkId: null,
      sheetState: 'minimized',
    }),

  selectNerveFromList: (nerveId) =>
    set((state) => {
      const nerve = NERVES_BY_ID[nerveId];
      if (!nerve) return state;
      return {
        showSkeleton: true,
        showNerves: true,
        nervesEverEnabled: true,
        isIsolated: false,
        nerveIsolatedMuscleIds: [],
        selectedSystem: 'nerve',
        selectedNerveId: nerve.id,
        selectedNerveMaterialKind:
          nerve.id === 'medulla_spinalis' ? 'spinal_cord' : 'nerve',
        selectedBoneId: null,
        selectedAuxiliaryId: null,
        selectedMuscleId: null,
        selectedMuscleMeshCategory: null,
        selectedInsertionType: null,
        selectedJointId: null,
        selectedJointType: null,
        selectedMeshName: null,
        selectedPartLabel: null,
        selectedSide: null,
        selectedLandmarkId: null,
        sheetState: 'half',
        focusRequestSeq: state.focusRequestSeq + 1,
      };
    }),

  selectNerveMeshFromScene: (meshName, nerveId, materialKind, side, partLabel) =>
    set({
      selectedSystem: 'nerve',
      selectedMeshName: meshName,
      selectedNerveId: nerveId,
      selectedNerveMaterialKind: materialKind,
      selectedBoneId: null,
      selectedAuxiliaryId: null,
      selectedMuscleId: null,
      selectedMuscleMeshCategory: null,
      selectedInsertionType: null,
      selectedJointId: null,
      selectedJointType: null,
      nerveIsolatedMuscleIds: [],
      selectedPartLabel: partLabel,
      selectedSide: side,
      selectedLandmarkId: null,
      sheetState: 'minimized',
    }),

  jumpFromMuscleToNerve: (nerveId) =>
    set((state) => {
      const nerve = NERVES_BY_ID[nerveId];
      if (!nerve) return state;
      return {
        showSkeleton: true,
        showNerves: true,
        nervesEverEnabled: true,
        // Kaslar açıksa içindeki siniri net görmek için geçici %20 saydam yap
        musclesOpacity: state.showMuscles ? 20 : state.musclesOpacity,
        isIsolated: false,
        nerveIsolatedMuscleIds: [],
        selectedSystem: 'nerve',
        selectedNerveId: nerve.id,
        selectedNerveMaterialKind:
          nerve.id === 'medulla_spinalis' ? 'spinal_cord' : 'nerve',
        selectedBoneId: null,
        selectedAuxiliaryId: null,
        selectedMuscleId: null,
        selectedMuscleMeshCategory: null,
        selectedInsertionType: null,
        selectedJointId: null,
        selectedJointType: null,
        selectedMeshName: null,
        selectedPartLabel: null,
        selectedSide: null,
        selectedLandmarkId: null,
        activeListTab: 'nerves',
        focusRequestSeq: state.focusRequestSeq + 1,
      };
    }),

  jumpFromNerveToMuscle: (muscleId) =>
    set((state) => {
      const muscle = MUSCLES_BY_ID[muscleId];
      if (!muscle) return state;
      return {
        showMuscles: true,
        musclesEverEnabled: true,
        musclesOpacity: 100,
        isIsolated: false,
        nerveIsolatedMuscleIds: [],
        selectedSystem: 'muscle',
        selectedMuscleId: muscle.id,
        selectedMuscleMeshCategory: 'muscle',
        selectedBoneId: null,
        selectedAuxiliaryId: null,
        selectedInsertionType: null,
        selectedJointId: null,
        selectedJointType: null,
        selectedNerveId: null,
        selectedNerveMaterialKind: null,
        selectedMeshName: null,
        selectedPartLabel: null,
        selectedSide: null,
        selectedLandmarkId: null,
        activeListTab: 'muscles',
        focusRequestSeq: state.focusRequestSeq + 1,
      };
    }),

  isolateNerveWithInnervatedMuscles: (nerveId) =>
    set((state) => {
      const nerve = NERVES_BY_ID[nerveId];
      if (!nerve) return state;
      return {
        showSkeleton: true,
        showNerves: true,
        nervesEverEnabled: true,
        showMuscles: nerve.innervatedMuscleIds.length > 0,
        musclesEverEnabled:
          nerve.innervatedMuscleIds.length > 0 ? true : state.musclesEverEnabled,
        isIsolated: true,
        nerveIsolatedMuscleIds: nerve.innervatedMuscleIds,
        selectedSystem: 'nerve',
        selectedNerveId: nerve.id,
        selectedMeshName: null,
        focusRequestSeq: state.focusRequestSeq + 1,
      };
    }),

  jumpFromJointToBone: (boneId) =>
    set((state) => {
      const bone = BONES_BY_ID[boneId];
      if (!bone) return state;
      return {
        showSkeleton: true,
        isIsolated: false,
        nerveIsolatedMuscleIds: [],
        selectedSystem: 'bone',
        selectedBoneId: bone.id,
        selectedAuxiliaryId: null,
        selectedMuscleId: null,
        selectedMuscleMeshCategory: null,
        selectedInsertionType: null,
        selectedJointId: null,
        selectedJointType: null,
        selectedNerveId: null,
        selectedNerveMaterialKind: null,
        selectedMeshName: null,
        selectedPartLabel: null,
        selectedSide: bone.side === 'unpaired' ? 'midline' : null,
        selectedLandmarkId: null,
        showSelectedLandmarks: false,
        showAllLandmarkDetails: false,
        activeListTab: 'bones',
        focusRequestSeq: state.focusRequestSeq + 1,
      };
    }),

  reFocusSelected: () =>
    set((state) => {
      if (state.selectedLandmarkId) {
        return { landmarkFocusSeq: state.landmarkFocusSeq + 1 };
      }
      if (
        !state.selectedBoneId &&
        !state.selectedMuscleId &&
        !state.selectedJointId &&
        !state.selectedNerveId &&
        !state.selectedMeshName &&
        !state.selectedAuxiliaryId
      ) {
        return state;
      }
      return { focusRequestSeq: state.focusRequestSeq + 1 };
    }),

  clearSelection: () =>
    set({
      selectedSystem: null,
      selectedBoneId: null,
      selectedAuxiliaryId: null,
      selectedMuscleId: null,
      selectedMuscleMeshCategory: null,
      selectedInsertionType: null,
      selectedJointId: null,
      selectedJointType: null,
      selectedNerveId: null,
      selectedNerveMaterialKind: null,
      focusedInsertionMuscleId: null,
      nerveIsolatedMuscleIds: [],
      selectedMeshName: null,
      selectedPartLabel: null,
      selectedSide: null,
      selectedLandmarkId: null,
      showSelectedLandmarks: false,
      showAllLandmarkDetails: false,
      isIsolated: false,
      sheetState: 'minimized',
    }),

  setIsolated: (isIsolated) =>
    set((state) => ({
      isIsolated,
      nerveIsolatedMuscleIds: isIsolated ? state.nerveIsolatedMuscleIds : [],
    })),

  toggleIsolation: () =>
    set((state) => {
      if (
        !state.selectedBoneId &&
        !state.selectedMuscleId &&
        !state.selectedJointId &&
        !state.selectedNerveId &&
        !state.selectedMeshName &&
        !state.selectedAuxiliaryId
      ) {
        return { isIsolated: false, nerveIsolatedMuscleIds: [] };
      }
      const next = !state.isIsolated;
      return {
        isIsolated: next,
        nerveIsolatedMuscleIds: next ? state.nerveIsolatedMuscleIds : [],
      };
    }),

  toggle3DLabel: () => set((state) => ({ show3DLabel: !state.show3DLabel })),

  setActiveListTab: (activeListTab) => set({ activeListTab }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setActiveRegion: (activeRegion) => set({ activeRegion }),
  setProgressFilter: (progressFilter) => set({ progressFilter }),
  setMuscleSearchQuery: (muscleSearchQuery) => set({ muscleSearchQuery }),
  setActiveMuscleRegion: (activeMuscleRegion) => set({ activeMuscleRegion }),
  setMuscleProgressFilter: (muscleProgressFilter) =>
    set({ muscleProgressFilter }),
  setJointSearchQuery: (jointSearchQuery) => set({ jointSearchQuery }),
  setActiveJointRegion: (activeJointRegion) => set({ activeJointRegion }),
  setJointProgressFilter: (jointProgressFilter) => set({ jointProgressFilter }),
  setNerveSearchQuery: (nerveSearchQuery) => set({ nerveSearchQuery }),
  setActiveNervePlexus: (activeNervePlexus) => set({ activeNervePlexus }),
  setNerveProgressFilter: (nerveProgressFilter) => set({ nerveProgressFilter }),
  setStudyMode: (studyMode) => set({ studyMode }),
  setSheetState: (sheetState) => set({ sheetState }),

  requestHideSelection: () =>
    set((state) => {
      if (
        !state.selectedBoneId &&
        !state.selectedMuscleId &&
        !state.selectedJointId &&
        !state.selectedNerveId &&
        !state.selectedMeshName &&
        !state.selectedAuxiliaryId
      ) {
        return state;
      }
      return { hideSelectionSeq: state.hideSelectionSeq + 1 };
    }),

  hideMeshBatch: (meshNames, clearCurrentSelection = true) =>
    set((state) => {
      const existing = new Set(state.hiddenMeshNames);
      const uniqueNew = meshNames.filter((name) => name && !existing.has(name));
      if (uniqueNew.length === 0) return state;

      const hiddenHistory = [...state.hiddenHistory, uniqueNew];
      const hiddenMeshNames = flattenHiddenHistory(hiddenHistory);

      if (clearCurrentSelection) {
        return {
          hiddenHistory,
          hiddenMeshNames,
          selectedSystem: null,
          selectedBoneId: null,
          selectedAuxiliaryId: null,
          selectedMuscleId: null,
          selectedMuscleMeshCategory: null,
          selectedMeshName: null,
          selectedPartLabel: null,
          selectedSide: null,
          selectedLandmarkId: null,
          isIsolated: false,
          sheetState: 'minimized',
        };
      }

      return { hiddenHistory, hiddenMeshNames };
    }),

  undoLastHide: () =>
    set((state) => {
      if (state.hiddenHistory.length === 0) return state;
      const hiddenHistory = state.hiddenHistory.slice(0, -1);
      return {
        hiddenHistory,
        hiddenMeshNames: flattenHiddenHistory(hiddenHistory),
      };
    }),

  showAllHidden: () =>
    set({
      hiddenHistory: [],
      hiddenMeshNames: [],
    }),

  requestQuizFocus: (system, targetId, side) =>
    set((state) => ({
      quizFocusRequest: {
        system,
        targetId,
        side,
        seq: (state.quizFocusRequest?.seq ?? 0) + 1,
      },
    })),

  setLandmarks: (landmarks) => set({ landmarks }),

  toggleShowSelectedLandmarks: () =>
    set((state) => ({
      showSelectedLandmarks: !state.showSelectedLandmarks,
      selectedLandmarkId: state.showSelectedLandmarks
        ? null
        : state.selectedLandmarkId,
    })),

  toggleShowAllLandmarkDetails: () =>
    set((state) => ({
      showAllLandmarkDetails: !state.showAllLandmarkDetails,
    })),

  togglePalpationMode: () =>
    set((state) => ({
      palpationMode: !state.palpationMode,
      selectedLandmarkId: state.palpationMode ? null : state.selectedLandmarkId,
    })),

  selectLandmark: (landmark, options) =>
    set((state) => {
      const partLabel = landmark.meshName.replace(/\.[lr]$/i, '').trim();
      const nextSheet = options?.from3D ? 'minimized' : state.sheetState;
      const shouldPreserveGroupSelection =
        !state.palpationMode &&
        state.selectedSystem === 'bone' &&
        state.selectedMeshName === null &&
        state.selectedBoneId !== null &&
        state.selectedBoneId === landmark.boneId;

      return {
        selectedSystem: 'bone',
        selectedLandmarkId: landmark.id,
        selectedBoneId: landmark.boneId,
        selectedAuxiliaryId: landmark.auxiliaryId,
        selectedMuscleId: null,
        selectedMuscleMeshCategory: null,
        selectedMeshName: shouldPreserveGroupSelection ? null : landmark.meshName,
        selectedPartLabel: shouldPreserveGroupSelection
          ? state.selectedPartLabel
          : partLabel,
        selectedSide: shouldPreserveGroupSelection ? state.selectedSide : landmark.side,
        showSelectedLandmarks: state.palpationMode
          ? state.showSelectedLandmarks
          : true,
        sheetState: nextSheet,
        landmarkFocusSeq: options?.focus
          ? state.landmarkFocusSeq + 1
          : state.landmarkFocusSeq,
      };
    }),

  clearSelectedLandmark: () => set({ selectedLandmarkId: null }),

  hideDissectionIds: (ids) =>
    set((state) => {
      const clean = ids.filter(Boolean);
      if (clean.length === 0) return state;
      const snap = makeDissectionSnapshot(state);
      const hiddenSet = new Set([...state.hiddenIds, ...clean]);
      const fadedIds = state.fadedIds.filter((id) => !hiddenSet.has(id));
      const cleanSet = new Set(clean);
      const remainingSelected = state.selectedIds.filter((id) => !cleanSet.has(id));
      return {
        hiddenIds: Array.from(hiddenSet),
        fadedIds,
        selectedIds: remainingSelected,
        dissectionHistory: pushDissectionHistory(state.dissectionHistory, snap),
      };
    }),

  fadeDissectionIds: (ids) =>
    set((state) => {
      const clean = ids.filter(Boolean);
      if (clean.length === 0) return state;
      const snap = makeDissectionSnapshot(state);
      const cleanSet = new Set(clean);
      const allAlreadyFaded = clean.every((id) => state.fadedIds.includes(id));
      const nextFaded = allAlreadyFaded
        ? state.fadedIds.filter((id) => !cleanSet.has(id))
        : Array.from(new Set([...state.fadedIds, ...clean]));
      const hiddenIds = state.hiddenIds.filter((id) => !cleanSet.has(id));
      return {
        fadedIds: nextFaded,
        hiddenIds,
        dissectionHistory: pushDissectionHistory(state.dissectionHistory, snap),
      };
    }),

  isolateDissectionIds: (ids) =>
    set((state) => {
      const clean = Array.from(new Set(ids.filter(Boolean)));
      if (clean.length === 0) return state;
      const snap = makeDissectionSnapshot(state);
      const cleanSet = new Set(clean);
      return {
        isolatedIds: clean,
        hiddenIds: state.hiddenIds.filter((id) => !cleanSet.has(id)),
        fadedIds: state.fadedIds.filter((id) => !cleanSet.has(id)),
        dissectionHistory: pushDissectionHistory(state.dissectionHistory, snap),
      };
    }),

  clearIsolation: () =>
    set((state) => {
      if (state.isolatedIds === null && !state.isIsolated) return state;
      const snap = makeDissectionSnapshot(state);
      return {
        isolatedIds: null,
        isIsolated: false,
        dissectionHistory: pushDissectionHistory(state.dissectionHistory, snap),
      };
    }),

  toggleKeepSkeletonOnIsolate: () =>
    set((state) => ({
      keepSkeletonOnIsolate: !state.keepSkeletonOnIsolate,
    })),

  toggleMultiSelectMode: () =>
    set((state) => ({
      multiSelectMode: !state.multiSelectMode,
    })),

  toggleSelectedId: (id) =>
    set((state) => {
      if (!id) return state;
      const exists = state.selectedIds.includes(id);
      return {
        selectedIds: exists
          ? state.selectedIds.filter((x) => x !== id)
          : [...state.selectedIds, id],
      };
    }),

  setSelectedIds: (ids) =>
    set({
      selectedIds: Array.from(new Set(ids.filter(Boolean))),
    }),

  setMusclePeelLevel: (level) =>
    set((state) => {
      if (state.musclePeelLevel === level) return state;
      const snap = makeDissectionSnapshot(state);
      return {
        musclePeelLevel: level,
        dissectionHistory: pushDissectionHistory(state.dissectionHistory, snap),
      };
    }),

  unhideStructure: (id) =>
    set((state) => {
      if (!state.hiddenIds.includes(id)) return state;
      const snap = makeDissectionSnapshot(state);
      return {
        hiddenIds: state.hiddenIds.filter((x) => x !== id),
        dissectionHistory: pushDissectionHistory(state.dissectionHistory, snap),
      };
    }),

  unfadeStructure: (id) =>
    set((state) => {
      if (!state.fadedIds.includes(id)) return state;
      const snap = makeDissectionSnapshot(state);
      return {
        fadedIds: state.fadedIds.filter((x) => x !== id),
        dissectionHistory: pushDissectionHistory(state.dissectionHistory, snap),
      };
    }),

  undoDissection: () =>
    set((state) => {
      if (state.dissectionHistory.length === 0) return state;
      const prev = state.dissectionHistory[state.dissectionHistory.length - 1];
      return {
        hiddenIds: prev.hiddenIds,
        fadedIds: prev.fadedIds,
        isolatedIds: prev.isolatedIds,
        keepSkeletonOnIsolate: prev.keepSkeletonOnIsolate,
        musclePeelLevel: prev.musclePeelLevel,
        dissectionHistory: state.dissectionHistory.slice(0, -1),
        activeClinicalMode: null,
        hoveredPreviewMuscleId: null,
        boneIoMatchedPatchCount: null,
      };
    }),

  resetDissection: () =>
    set({
      hiddenIds: [],
      fadedIds: [],
      isolatedIds: null,
      isIsolated: false,
      multiSelectMode: false,
      selectedIds: [],
      musclePeelLevel: 0,
      dissectionHistory: [],
      activeClinicalMode: null,
      hoveredPreviewMuscleId: null,
      boneIoMatchedPatchCount: null,
    }),

  setHoveredPreviewMuscleId: (id) => set({ hoveredPreviewMuscleId: id }),

  setBoneIoMatchedPatchCount: (count) => set({ boneIoMatchedPatchCount: count }),

  clearClinicalMode: (restoreDissection = true) =>
    set((state) => {
      if (!state.activeClinicalMode && !state.hoveredPreviewMuscleId) return state;
      if (restoreDissection && state.isolatedIds !== null) {
        const snap = makeDissectionSnapshot(state);
        return {
          activeClinicalMode: null,
          hoveredPreviewMuscleId: null,
          boneIoMatchedPatchCount: null,
          isolatedIds: null,
          isIsolated: false,
          dissectionHistory: pushDissectionHistory(state.dissectionHistory, snap),
        };
      }
      return {
        activeClinicalMode: null,
        hoveredPreviewMuscleId: null,
        boneIoMatchedPatchCount: null,
      };
    }),

  isolateMuscleInnervation: (muscleId) =>
    set((state) => {
      const muscle = MUSCLES_BY_ID[muscleId];
      if (!muscle) return state;
      const nerveIds = (muscle.innervatedByIds ?? []).filter((id) => Boolean(NERVES_BY_ID[id]));
      if (nerveIds.length === 0) return state;
      const snap = makeDissectionSnapshot(state);
      const ids = Array.from(new Set([muscleId, ...nerveIds]));
      const cleanSet = new Set(ids);
      return {
        showMuscles: true,
        musclesEverEnabled: true,
        showNerves: true,
        nervesEverEnabled: true,
        isolatedIds: ids,
        keepSkeletonOnIsolate: true,
        isIsolated: false,
        hiddenIds: state.hiddenIds.filter((id) => !cleanSet.has(id)),
        fadedIds: state.fadedIds.filter((id) => !cleanSet.has(id)),
        musclePeelLevel: 0,
        hoveredPreviewMuscleId: null,
        boneIoMatchedPatchCount: null,
        activeClinicalMode: {
          type: 'nerve_muscle',
          id: muscleId,
          label: `İnnervasyon: ${muscle.nameTr}`,
          count: nerveIds.length,
          muscleHighlightIds: [muscleId],
          nerveHighlightIds: nerveIds,
        },
        focusRequestSeq: state.focusRequestSeq + 1,
        clinicalFocusSeq: state.clinicalFocusSeq + 1,
        dissectionHistory: pushDissectionHistory(state.dissectionHistory, snap),
      };
    }),

  isolateNerveMuscles: (nerveId) =>
    set((state) => {
      const nerve = NERVES_BY_ID[nerveId];
      if (!nerve) return state;
      const muscleIds = nerve.innervatedMuscleIds.filter((id) => Boolean(MUSCLES_BY_ID[id]));
      if (muscleIds.length === 0) return state;
      const snap = makeDissectionSnapshot(state);
      const ids = Array.from(new Set([nerveId, ...muscleIds]));
      const cleanSet = new Set(ids);
      return {
        showMuscles: true,
        musclesEverEnabled: true,
        showNerves: true,
        nervesEverEnabled: true,
        isolatedIds: ids,
        keepSkeletonOnIsolate: true,
        isIsolated: false,
        hiddenIds: state.hiddenIds.filter((id) => !cleanSet.has(id)),
        fadedIds: state.fadedIds.filter((id) => !cleanSet.has(id)),
        musclePeelLevel: 0,
        hoveredPreviewMuscleId: null,
        boneIoMatchedPatchCount: null,
        activeClinicalMode: {
          type: 'nerve_muscle',
          id: nerveId,
          label: `Sinir: ${nerve.nameTr}`,
          count: muscleIds.length,
          muscleHighlightIds: muscleIds,
          nerveHighlightIds: [nerveId],
        },
        focusRequestSeq: state.focusRequestSeq + 1,
        clinicalFocusSeq: state.clinicalFocusSeq + 1,
        dissectionHistory: pushDissectionHistory(state.dissectionHistory, snap),
      };
    }),

  toggleBoneIoMap: (boneId) =>
    set((state) => {
      const bone = BONES_BY_ID[boneId];
      if (!bone) return state;
      const isAlreadyActive =
        state.activeClinicalMode?.type === 'bone_io' &&
        state.activeClinicalMode.boneIoBoneId === boneId;
      const snap = makeDissectionSnapshot(state);
      if (isAlreadyActive) {
        return {
          activeClinicalMode: null,
          hoveredPreviewMuscleId: null,
          boneIoMatchedPatchCount: null,
          isolatedIds: null,
          keepSkeletonOnIsolate: true,
          dissectionHistory: pushDissectionHistory(state.dissectionHistory, snap),
        };
      }
      return {
        showSkeleton: true,
        showInsertions: true,
        insertionsEverEnabled: true,
        isolatedIds: [boneId],
        keepSkeletonOnIsolate: false,
        isIsolated: false,
        hiddenIds: state.hiddenIds.filter((id) => id !== boneId),
        fadedIds: state.fadedIds.filter((id) => id !== boneId),
        hoveredPreviewMuscleId: null,
        boneIoMatchedPatchCount: null,
        activeClinicalMode: {
          type: 'bone_io',
          id: boneId,
          label: `I/O Haritası: ${bone.nameTr}`,
          boneIoBoneId: boneId,
        },
        focusRequestSeq: state.focusRequestSeq + 1,
        clinicalFocusSeq: state.clinicalFocusSeq + 1,
        dissectionHistory: pushDissectionHistory(state.dissectionHistory, snap),
      };
    }),

  isolateMovementMuscles: (movementTag) =>
    set((state) => {
      const muscleIds = Object.values(MUSCLES_BY_ID)
        .filter((m) => (m.movements ?? []).includes(movementTag))
        .map((m) => m.id);
      if (muscleIds.length === 0) return state;
      const snap = makeDissectionSnapshot(state);
      const cleanSet = new Set(muscleIds);
      return {
        showMuscles: true,
        musclesEverEnabled: true,
        isolatedIds: muscleIds,
        keepSkeletonOnIsolate: true,
        isIsolated: false,
        hiddenIds: state.hiddenIds.filter((id) => !cleanSet.has(id)),
        fadedIds: state.fadedIds.filter((id) => !cleanSet.has(id)),
        musclePeelLevel: 0,
        hoveredPreviewMuscleId: null,
        boneIoMatchedPatchCount: null,
        activeClinicalMode: {
          type: 'movement',
          id: movementTag,
          label: `Hareket: ${movementTag}`,
          count: muscleIds.length,
          muscleHighlightIds: muscleIds,
        },
        focusRequestSeq: state.focusRequestSeq + 1,
        clinicalFocusSeq: state.clinicalFocusSeq + 1,
        dissectionHistory: pushDissectionHistory(state.dissectionHistory, snap),
      };
    }),

  isolateTopographicRegion: (regionId) =>
    set((state) => {
      const region = TOPOGRAPHIC_REGIONS_BY_ID[regionId];
      if (!region) return state;
      const snap = makeDissectionSnapshot(state);
      const ids = Array.from(new Set(region.structureIds));
      const cleanSet = new Set(ids);
      const needsSkeleton = ids.some((id) => Boolean(BONES_BY_ID[id]));
      const needsMuscles = ids.some((id) => Boolean(MUSCLES_BY_ID[id]));
      const needsJoints = ids.some((id) => Boolean(JOINTS_BY_ID[id]));
      const needsNerves = ids.some((id) => Boolean(NERVES_BY_ID[id]));
      const needsVessels = ids.some((id) => Boolean(VESSELS_BY_ID[id]));
      const nerveHighlightIds = ids.filter((id) => Boolean(NERVES_BY_ID[id]));

      return {
        showSkeleton: needsSkeleton ? true : state.showSkeleton,
        showMuscles: needsMuscles ? true : state.showMuscles,
        musclesEverEnabled: needsMuscles ? true : state.musclesEverEnabled,
        showJoints: needsJoints ? true : state.showJoints,
        jointsEverEnabled: needsJoints ? true : state.jointsEverEnabled,
        showNerves: needsNerves ? true : state.showNerves,
        nervesEverEnabled: needsNerves ? true : state.nervesEverEnabled,
        showVascular: needsVessels ? true : state.showVascular,
        vascularEverEnabled: needsVessels ? true : state.vascularEverEnabled,
        isolatedIds: ids,
        keepSkeletonOnIsolate: true,
        isIsolated: false,
        hiddenIds: state.hiddenIds.filter((id) => !cleanSet.has(id)),
        fadedIds: state.fadedIds.filter((id) => !cleanSet.has(id)),
        musclePeelLevel: 0,
        hoveredPreviewMuscleId: null,
        boneIoMatchedPatchCount: null,
        activeClinicalMode: {
          type: 'topographic',
          id: region.id,
          label: `Geçit: ${region.title}`,
          count: ids.length,
          nerveHighlightIds,
        },
        focusRequestSeq: state.focusRequestSeq + 1,
        clinicalFocusSeq: state.clinicalFocusSeq + 1,
        dissectionHistory: pushDissectionHistory(state.dissectionHistory, snap),
      };
    }),

  // 6. Katman Damar Sistemi Aksiyonları
  setShowVascular: (show) =>
    set((state) => ({
      showVascular: show,
      vascularEverEnabled: state.vascularEverEnabled || show,
    })),
  setVascularStatus: (status) => set({ vascularStatus: status }),
  setVascularLoadProgress: (progress) => set({ vascularLoadProgress: progress }),
  setVascularStats: (stats) => set({ vascularStats: stats }),
  setVascularSummary: (summary) => set({ vascularSummary: summary }),
  setVascularErrorMessage: (message) => set({ vascularErrorMessage: message }),
  setVascularOpacity: (opacity) =>
    set({ vascularOpacity: Math.max(15, Math.min(100, opacity)) }),
  toggleShowArteries: () => set((s) => ({ showArteries: !s.showArteries })),
  toggleShowVeins: () => set((s) => ({ showVeins: !s.showVeins })),
  toggleShowHeart: () => set((s) => ({ showHeart: !s.showHeart })),
  selectVesselFrom3D: ({ vesselId, category, meshName, partLabel, side }) =>
    set({
      selectedSystem: 'vessel',
      selectedBoneId: null,
      selectedAuxiliaryId: null,
      selectedMuscleId: null,
      selectedMuscleMeshCategory: null,
      selectedInsertionType: null,
      selectedJointId: null,
      selectedJointType: null,
      selectedNerveId: null,
      selectedNerveMaterialKind: null,
      selectedVesselId: vesselId,
      selectedVesselCategory: category,
      selectedMeshName: meshName,
      selectedPartLabel: partLabel,
      selectedSide: side,
      show3DLabel: false,
      sheetState: 'minimized',
    }),
  selectVesselFromList: (vesselId) =>
    set((state) => ({
      showVascular: true,
      vascularEverEnabled: true,
      showArteries:
        VESSELS_BY_ID[vesselId]?.category === 'artery' ? true : state.showArteries,
      showVeins:
        VESSELS_BY_ID[vesselId]?.category === 'vein' ? true : state.showVeins,
      showHeart:
        VESSELS_BY_ID[vesselId]?.category === 'heart' ? true : state.showHeart,
      selectedSystem: 'vessel',
      selectedBoneId: null,
      selectedAuxiliaryId: null,
      selectedMuscleId: null,
      selectedMuscleMeshCategory: null,
      selectedInsertionType: null,
      selectedJointId: null,
      selectedJointType: null,
      selectedNerveId: null,
      selectedNerveMaterialKind: null,
      selectedVesselId: vesselId,
      selectedVesselCategory: VESSELS_BY_ID[vesselId]?.category ?? 'artery',
      selectedMeshName: null,
      selectedPartLabel: VESSELS_BY_ID[vesselId]?.nameTr ?? null,
      selectedSide: null,
      sheetState: 'half',
      focusRequestSeq: state.focusRequestSeq + 1,
    })),

  // Canlı 3D Kesit Dilimleyici Aksiyonları
  setClippingEnabled: (enabled) => set({ clippingEnabled: enabled }),
  setClippingAxis: (axis) =>
    set({
      clippingAxis: axis,
      clippingPosition: axis === 'axial' ? 0.98 : 0.0,
    }),
  setClippingPosition: (position) => set({ clippingPosition: position }),
  toggleClippingFlipped: () =>
    set((s) => ({ clippingFlipped: !s.clippingFlipped })),
  toggleShowClippingGuide: () =>
    set((s) => ({ showClippingGuide: !s.showClippingGuide })),
  applyClippingPreset: (axis, position, flipped = false) =>
    set({
      clippingEnabled: true,
      clippingAxis: axis,
      clippingPosition: position,
      clippingFlipped: flipped,
    }),
}));
