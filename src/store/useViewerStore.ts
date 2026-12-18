import { create } from 'zustand';
import { BONES_BY_ID } from '../data/bones';
import { MUSCLES_BY_ID } from '../data/muscles';
import type {
  AnatomicalLandmark,
  AnatomicalSide,
  AnatomyListTab,
  BoneProgressFilter,
  BoneRegion,
  CameraCommand,
  CameraPreset,
  InsertionAttachmentType,
  InsertionMappingSummary,
  LayerPreset,
  MobileSheetState,
  ModelInspectionStats,
  ModelLoadStatus,
  MuscleMeshCategory,
  MuscleRegion,
  StudyMode,
} from '../types/anatomy';

export interface BoneSideAvailability {
  left: boolean;
  right: boolean;
  any: boolean;
}

export interface QuizFocusRequest {
  boneId: string;
  side: 'left' | 'right' | null;
  seq: number;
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

  // Birleşik Seçim (Kemik, Kas veya Origo/Insertio Tutunma İzi)
  selectedSystem: 'bone' | 'muscle' | 'insertion' | null;
  selectedBoneId: string | null;
  selectedAuxiliaryId: string | null;
  selectedMuscleId: string | null;
  selectedMuscleMeshCategory: MuscleMeshCategory | null;
  selectedInsertionType: InsertionAttachmentType | null;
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

  // Katman Kontrol Aksiyonları
  applyLayerPreset: (preset: LayerPreset) => void;
  setShowSkeleton: (show: boolean) => void;
  setShowMuscles: (show: boolean) => void;
  setShowInsertions: (show: boolean) => void;
  setShowAllInsertions: (showAll: boolean) => void;
  setSkeletonOpacity: (opacity: number) => void;
  setMusclesOpacity: (opacity: number) => void;
  toggleFascia: () => void;
  toggleReferenceSkeletonOnMuscleIsolate: () => void;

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
  setStudyMode: (mode: StudyMode) => void;
  setSheetState: (sheetState: MobileSheetState) => void;

  // Katman Soyma Aksiyonları
  requestHideSelection: () => void;
  hideMeshBatch: (meshNames: string[], clearCurrentSelection?: boolean) => void;
  undoLastHide: () => void;
  showAllHidden: () => void;

  // Sınav kamera odaklaması
  requestQuizFocus: (boneId: string, side: 'left' | 'right' | null) => void;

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

  selectedSystem: null,
  selectedBoneId: null,
  selectedAuxiliaryId: null,
  selectedMuscleId: null,
  selectedMuscleMeshCategory: null,
  selectedInsertionType: null,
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

  applyLayerPreset: (preset) =>
    set((state) => {
      if (preset === 'skeleton_only') {
        return {
          showSkeleton: true,
          showMuscles: false,
          showInsertions: false,
          focusedInsertionMuscleId: null,
        };
      }
      if (preset === 'skeleton_and_muscles') {
        return {
          showSkeleton: true,
          showMuscles: true,
          musclesEverEnabled: true,
          musclesOpacity: state.musclesOpacity < 30 ? 100 : state.musclesOpacity,
          showInsertions: false,
          focusedInsertionMuscleId: null,
        };
      }
      if (preset === 'insertions_view') {
        return {
          showSkeleton: true,
          showMuscles: false,
          showInsertions: true,
          insertionsEverEnabled: true,
          showAllInsertions: true,
          focusedInsertionMuscleId: null,
        };
      }
      return {
        showSkeleton: false,
        showMuscles: true,
        musclesEverEnabled: true,
        musclesOpacity: state.musclesOpacity < 30 ? 100 : state.musclesOpacity,
        showInsertions: false,
        focusedInsertionMuscleId: null,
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

  setSkeletonOpacity: (opacity) =>
    set({ skeletonOpacity: Math.max(15, Math.min(100, Math.round(opacity))) }),

  setMusclesOpacity: (opacity) =>
    set({ musclesOpacity: Math.max(15, Math.min(100, Math.round(opacity))) }),

  toggleFascia: () => set((state) => ({ showFascia: !state.showFascia })),

  toggleReferenceSkeletonOnMuscleIsolate: () =>
    set((state) => ({
      showReferenceSkeletonOnMuscleIsolate:
        !state.showReferenceSkeletonOnMuscleIsolate,
    })),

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
        selectedSystem: 'muscle',
        selectedMuscleId: muscle.id,
        selectedMuscleMeshCategory: 'muscle',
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

  reFocusSelected: () =>
    set((state) => {
      if (state.selectedLandmarkId) {
        return { landmarkFocusSeq: state.landmarkFocusSeq + 1 };
      }
      if (
        !state.selectedBoneId &&
        !state.selectedMuscleId &&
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
      focusedInsertionMuscleId: null,
      selectedMeshName: null,
      selectedPartLabel: null,
      selectedSide: null,
      selectedLandmarkId: null,
      showSelectedLandmarks: false,
      showAllLandmarkDetails: false,
      isIsolated: false,
      sheetState: 'minimized',
    }),

  setIsolated: (isIsolated) => set({ isIsolated }),

  toggleIsolation: () =>
    set((state) => {
      if (
        !state.selectedBoneId &&
        !state.selectedMuscleId &&
        !state.selectedMeshName &&
        !state.selectedAuxiliaryId
      ) {
        return { isIsolated: false };
      }
      return { isIsolated: !state.isIsolated };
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
  setStudyMode: (studyMode) => set({ studyMode }),
  setSheetState: (sheetState) => set({ sheetState }),

  requestHideSelection: () =>
    set((state) => {
      if (
        !state.selectedBoneId &&
        !state.selectedMuscleId &&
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

  requestQuizFocus: (boneId, side) =>
    set((state) => ({
      quizFocusRequest: {
        boneId,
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
}));
