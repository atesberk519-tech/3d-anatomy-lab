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

  // Birleşik Seçim (Kemik veya Kas)
  selectedSystem: 'bone' | 'muscle' | null;
  selectedBoneId: string | null;
  selectedAuxiliaryId: string | null;
  selectedMuscleId: string | null;
  selectedMuscleMeshCategory: MuscleMeshCategory | null;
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

  // Katman Kontrol Aksiyonları
  applyLayerPreset: (preset: LayerPreset) => void;
  setShowSkeleton: (show: boolean) => void;
  setShowMuscles: (show: boolean) => void;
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

  selectedSystem: null,
  selectedBoneId: null,
  selectedAuxiliaryId: null,
  selectedMuscleId: null,
  selectedMuscleMeshCategory: null,
  selectedMeshName: null,
  selectedPartLabel: null,
  selectedSide: null,
  isIsolated: false,
  show3DLabel: true,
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
  showSelectedLandmarks: true,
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

  applyLayerPreset: (preset) =>
    set((state) => {
      if (preset === 'skeleton_only') {
        return { showSkeleton: true, showMuscles: false };
      }
      if (preset === 'skeleton_and_muscles') {
        return {
          showSkeleton: true,
          showMuscles: true,
          musclesEverEnabled: true,
        };
      }
      return {
        showSkeleton: false,
        showMuscles: true,
        musclesEverEnabled: true,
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
      return {
        showSkeleton: true,
        selectedSystem: 'bone',
        selectedBoneId: bone.id,
        selectedAuxiliaryId: null,
        selectedMuscleId: null,
        selectedMuscleMeshCategory: null,
        selectedMeshName: null,
        selectedPartLabel: null,
        selectedSide: bone.side === 'unpaired' ? 'midline' : null,
        selectedLandmarkId: null,
        sheetState: 'half',
        focusRequestSeq: state.focusRequestSeq + 1,
      };
    }),

  selectMeshFromScene: (meshName, boneId, auxiliaryId, side, partLabel) =>
    set({
      selectedSystem: 'bone',
      selectedMeshName: meshName,
      selectedBoneId: boneId,
      selectedAuxiliaryId: auxiliaryId,
      selectedMuscleId: null,
      selectedMuscleMeshCategory: null,
      selectedPartLabel: partLabel,
      selectedSide: side,
      selectedLandmarkId: null,
      sheetState: 'minimized',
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
      selectedBoneId: null,
      selectedAuxiliaryId: null,
      selectedPartLabel: partLabel,
      selectedSide: side,
      selectedLandmarkId: null,
      sheetState: 'minimized',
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
        selectedMeshName: null,
        selectedPartLabel: null,
        selectedSide: bone.side === 'unpaired' ? 'midline' : null,
        selectedLandmarkId: null,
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
      selectedMeshName: null,
      selectedPartLabel: null,
      selectedSide: null,
      selectedLandmarkId: null,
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

  togglePalpationMode: () =>
    set((state) => ({
      palpationMode: !state.palpationMode,
      selectedLandmarkId: state.palpationMode ? null : state.selectedLandmarkId,
    })),

  selectLandmark: (landmark, options) =>
    set((state) => {
      const partLabel = landmark.meshName.replace(/\.[lr]$/i, '').trim();
      const nextSheet = options?.from3D ? 'minimized' : state.sheetState;
      return {
        selectedSystem: 'bone',
        selectedLandmarkId: landmark.id,
        selectedBoneId: landmark.boneId,
        selectedAuxiliaryId: landmark.auxiliaryId,
        selectedMuscleId: null,
        selectedMuscleMeshCategory: null,
        selectedMeshName: landmark.meshName,
        selectedPartLabel: partLabel,
        selectedSide: landmark.side,
        sheetState: nextSheet,
        landmarkFocusSeq: options?.focus
          ? state.landmarkFocusSeq + 1
          : state.landmarkFocusSeq,
      };
    }),

  clearSelectedLandmark: () => set({ selectedLandmarkId: null }),
}));
