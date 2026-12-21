import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { StateStorage } from 'zustand/middleware';
import type { ClippingAxis } from '../types/anatomy';
import { applyLiveCameraPose, getLiveCameraPose } from '../scene/cameraBridge';
import { sceneRegistry } from '../scene/sceneRegistry';
import { useViewerStore } from './useViewerStore';
import { useAITeacherStore } from './useAITeacherStore';
import { useQuizStore } from './useQuizStore';
import type { AnswerVerdict, StudyEntitySystem } from '../utils/answerMatcher';
import { BONES_BY_ID } from '../data/bones';
import { MUSCLES_BY_ID } from '../data/muscles';
import { JOINTS_BY_ID } from '../data/joints';
import { NERVES_BY_ID } from '../data/nerves';
import { VESSELS_BY_ID } from '../data/vessels';

export interface SavedViewLayers {
  showSkeleton: boolean;
  skeletonOpacity: number;
  showMuscles: boolean;
  musclesOpacity: number;
  showFascia: boolean;
  showJoints: boolean;
  jointsOpacity: number;
  showNerves: boolean;
  nervesOpacity: number;
  showInsertions: boolean;
  showVascular: boolean;
  vascularOpacity: number;
  showArteries: boolean;
  showVeins: boolean;
  showHeart: boolean;
}

export interface SavedViewClipping {
  enabled: boolean;
  axis: ClippingAxis;
  position: number;
  flipped: boolean;
}

export interface SavedStudyView {
  id: string;
  name: string;
  note?: string;
  createdAt: number;
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  layers: SavedViewLayers;
  hiddenIds: string[];
  fadedIds: string[];
  isolatedIds: string[] | null;
  keepSkeletonOnIsolate: boolean;
  musclePeelLevel: 0 | 1 | 2 | 3;
  clipping: SavedViewClipping;
  selectedStructureId: string | null;
}

export interface SavedStudyList {
  id: string;
  title: string;
  createdAt: number;
  structureIds: string[];
  sourceType: 'pdf' | 'text';
}

export type WeakSpotSource = 'bell' | 'quiz' | 'oral';

export interface WeakSpotEntry {
  structureId: string;
  wrongCount: number;
  correctStreak: number;
  lastMissedAt: number;
  sources: WeakSpotSource[];
}

export interface BellStation {
  system: StudyEntitySystem;
  id: string;
}

export interface BellStationAnswer {
  station: BellStation;
  rawAnswer: string;
  verdict: AnswerVerdict;
  correctLatin: string;
  correctTurkish: string;
  elapsedSec: number;
}

export interface BellExamConfig {
  poolType: 'all' | 'region' | 'study_list' | 'weak_spots';
  poolRegion?: 'upper' | 'lower' | 'trunk' | 'head_neck' | 'nerves' | 'vessels';
  systems?: StudyEntitySystem[];
  studyListId?: string;
  stationCount: 10 | 15 | 20;
  durationSec: 0 | 30 | 45 | 60;
  strictLatin: boolean;
  soundEnabled: boolean;
  customIds?: string[];
}

interface ViewerRestoreSnapshot {
  layers: SavedViewLayers;
  hiddenIds: string[];
  fadedIds: string[];
  isolatedIds: string[] | null;
  keepSkeletonOnIsolate: boolean;
  musclePeelLevel: 0 | 1 | 2 | 3;
  clipping: SavedViewClipping;
}

export interface BellExamState {
  stage: 'idle' | 'setup' | 'active' | 'summary';
  stations: BellStation[];
  currentIndex: number;
  strictLatin: boolean;
  durationSec: 0 | 30 | 45 | 60;
  soundEnabled: boolean;
  dimSurrounding: boolean;
  refocusSeq: number;
  answers: BellStationAnswer[];
  pinPosition: [number, number, number] | null;
  savedSnapshot: ViewerRestoreSnapshot | null;
}

interface StudyStoreState {
  savedViews: SavedStudyView[];
  studyLists: SavedStudyList[];
  weakSpots: Record<string, WeakSpotEntry>;
  bellExam: BellExamState;

  // Görünümler
  saveCurrentView: (name: string, note?: string) => SavedStudyView;
  applySavedView: (id: string) => void;
  deleteSavedView: (id: string) => void;
  exportStudyDataJson: () => string;
  importStudyDataJson: (json: string) => { ok: boolean; error?: string };

  // Ders Listeleri
  saveStudyList: (
    title: string,
    structureIds: string[],
    sourceType: 'pdf' | 'text',
  ) => SavedStudyList;
  deleteStudyList: (id: string) => void;

  // Zayıf Noktalar
  recordMistake: (structureId: string, source: WeakSpotSource) => void;
  recordCorrect: (structureId: string) => void;
  removeWeakSpot: (structureId: string) => void;
  clearWeakSpots: () => void;

  // Zil Sınavı
  openBellSetup: (customIds?: string[]) => void;
  closeBellExam: (restoreScene?: boolean) => void;
  startBellExam: (stations: BellStation[], config: BellExamConfig) => void;
  recordBellAnswer: (answer: BellStationAnswer) => void;
  setBellPinPosition: (pos: [number, number, number] | null) => void;
  toggleBellDimSurrounding: () => void;
  triggerBellRefocus: () => void;
}

function captureSnapshot(): ViewerRestoreSnapshot {
  const s = useViewerStore.getState();
  return {
    layers: {
      showSkeleton: s.showSkeleton,
      skeletonOpacity: s.skeletonOpacity,
      showMuscles: s.showMuscles,
      musclesOpacity: s.musclesOpacity,
      showFascia: s.showFascia,
      showJoints: s.showJoints,
      jointsOpacity: s.jointsOpacity,
      showNerves: s.showNerves,
      nervesOpacity: s.nervesOpacity,
      showInsertions: s.showInsertions,
      showVascular: s.showVascular,
      vascularOpacity: s.vascularOpacity,
      showArteries: s.showArteries,
      showVeins: s.showVeins,
      showHeart: s.showHeart,
    },
    hiddenIds: [...s.hiddenIds],
    fadedIds: [...s.fadedIds],
    isolatedIds: s.isolatedIds ? [...s.isolatedIds] : null,
    keepSkeletonOnIsolate: s.keepSkeletonOnIsolate,
    musclePeelLevel: s.musclePeelLevel,
    clipping: {
      enabled: s.clippingEnabled,
      axis: s.clippingAxis,
      position: s.clippingPosition,
      flipped: s.clippingFlipped,
    },
  };
}

function restoreSnapshot(snap: ViewerRestoreSnapshot): void {
  useViewerStore.setState({
    ...snap.layers,
    musclesEverEnabled: snap.layers.showMuscles || useViewerStore.getState().musclesEverEnabled,
    jointsEverEnabled: snap.layers.showJoints || useViewerStore.getState().jointsEverEnabled,
    nervesEverEnabled: snap.layers.showNerves || useViewerStore.getState().nervesEverEnabled,
    insertionsEverEnabled: snap.layers.showInsertions || useViewerStore.getState().insertionsEverEnabled,
    vascularEverEnabled: snap.layers.showVascular || useViewerStore.getState().vascularEverEnabled,
    hiddenIds: [...snap.hiddenIds],
    fadedIds: [...snap.fadedIds],
    isolatedIds: snap.isolatedIds ? [...snap.isolatedIds] : null,
    keepSkeletonOnIsolate: snap.keepSkeletonOnIsolate,
    musclePeelLevel: snap.musclePeelLevel,
    clippingEnabled: snap.clipping.enabled,
    clippingAxis: snap.clipping.axis,
    clippingPosition: snap.clipping.position,
    clippingFlipped: snap.clipping.flipped,
  });
}

function ensureLayerForStation(station: BellStation): void {
  const s = useViewerStore.getState();

  // Derin kas istasyonunda aynı bölgede üstünü örten daha yüzeyel kasları gizle
  const hiddenIds: string[] = [];
  if (station.system === 'muscle') {
    const target = MUSCLES_BY_ID[station.id];
    if (target && typeof target.depthLayer === 'number' && target.depthLayer > 1) {
      for (const m of Object.values(MUSCLES_BY_ID)) {
        if (
          m.id !== target.id &&
          m.region === target.region &&
          typeof m.depthLayer === 'number' &&
          m.depthLayer < target.depthLayer
        ) {
          hiddenIds.push(m.id);
        }
      }
    }
  }

  useViewerStore.setState({
    showSkeleton: true,
    skeletonOpacity: 100,
    showMuscles: station.system === 'muscle',
    musclesOpacity: 100,
    musclesEverEnabled: station.system === 'muscle' ? true : s.musclesEverEnabled,
    showJoints: station.system === 'joint',
    jointsOpacity: 100,
    jointsEverEnabled: station.system === 'joint' ? true : s.jointsEverEnabled,
    showNerves: station.system === 'nerve',
    nervesOpacity: 100,
    nervesEverEnabled: station.system === 'nerve' ? true : s.nervesEverEnabled,
    showInsertions: false,
    showVascular: station.system === 'vessel',
    vascularOpacity: 100,
    vascularEverEnabled: station.system === 'vessel' ? true : s.vascularEverEnabled,
    showArteries: true,
    showVeins: true,
    showHeart: true,
    hiddenIds,
    fadedIds: [],
    isolatedIds: null,
    isIsolated: false,
    musclePeelLevel: 0,
    clippingEnabled: false,
    selectedSystem: null,
    selectedBoneId: null,
    selectedMuscleId: null,
    selectedJointId: null,
    selectedNerveId: null,
    selectedVesselId: null,
  });
}

function hasUsableMeshIfLoaded(system: StudyEntitySystem, id: string): boolean {
  if (system === 'bone' && sceneRegistry.skeletonMeshes.length > 0) {
    return sceneRegistry.skeletonMeshes.some((m) => m.boneId === id);
  }
  if (system === 'muscle' && sceneRegistry.muscleMeshes.length > 0) {
    return sceneRegistry.muscleMeshes.some((m) => m.muscleId === id && m.category !== 'fascia');
  }
  if (system === 'joint' && sceneRegistry.jointMeshes.length > 0) {
    return sceneRegistry.jointMeshes.some((m) => m.jointId === id);
  }
  if (system === 'nerve' && sceneRegistry.nerveMeshes.length > 0) {
    return sceneRegistry.nerveMeshes.some((m) => m.nerveId === id);
  }
  if (system === 'vessel' && sceneRegistry.vesselMeshes.length > 0) {
    return sceneRegistry.vesselMeshes.some((m) => m.vesselId === id);
  }
  return true;
}

export function getEligibleBellPool(
  config: BellExamConfig,
  studyLists: SavedStudyList[],
  weakSpots: Record<string, WeakSpotEntry>,
): BellStation[] {
  const allowedSystems =
    config.systems && config.systems.length > 0
      ? new Set<StudyEntitySystem>(config.systems)
      : null;

  const allCandidates: BellStation[] = [
    ...Object.keys(BONES_BY_ID).map((id) => ({ system: 'bone' as const, id })),
    ...Object.keys(MUSCLES_BY_ID).map((id) => ({ system: 'muscle' as const, id })),
    ...Object.keys(JOINTS_BY_ID).map((id) => ({ system: 'joint' as const, id })),
    ...Object.keys(NERVES_BY_ID).map((id) => ({ system: 'nerve' as const, id })),
    ...Object.keys(VESSELS_BY_ID).map((id) => ({ system: 'vessel' as const, id })),
  ];
  const byId = new Map(allCandidates.map((c) => [c.id, c]));

  let pool: BellStation[] = [];
  if (config.customIds && config.customIds.length > 0) {
    pool = config.customIds.map((id) => byId.get(id)).filter((x): x is BellStation => Boolean(x));
  } else if (config.poolType === 'study_list' && config.studyListId) {
    const list = studyLists.find((l) => l.id === config.studyListId);
    if (list) {
      pool = list.structureIds
        .map((id) => byId.get(id))
        .filter((x): x is BellStation => Boolean(x));
    }
  } else if (config.poolType === 'weak_spots') {
    pool = Object.keys(weakSpots)
      .map((id) => byId.get(id))
      .filter((x): x is BellStation => Boolean(x));
  } else if (config.poolType === 'region') {
    if (config.poolRegion === 'nerves') {
      pool = allCandidates.filter((c) => c.system === 'nerve');
    } else if (config.poolRegion === 'vessels') {
      pool = allCandidates.filter((c) => c.system === 'vessel');
    } else {
      const target = config.poolRegion;
      pool = allCandidates.filter((c) => {
        if (c.system === 'bone') {
          const r = BONES_BY_ID[c.id]?.region;
          if (target === 'upper') return r === 'shoulder_girdle' || r === 'upper_limb';
          if (target === 'lower') return r === 'pelvis' || r === 'lower_limb';
          if (target === 'trunk') return r === 'spine' || r === 'thorax';
          return r === 'cranium';
        }
        if (c.system === 'muscle') {
          const r = MUSCLES_BY_ID[c.id]?.region;
          if (target === 'upper') return r === 'shoulder' || r === 'arm' || r === 'forearm' || r === 'hand';
          if (target === 'lower') return r === 'hip_gluteal' || r === 'thigh' || r === 'leg' || r === 'foot';
          if (target === 'trunk') return r === 'back' || r === 'thorax' || r === 'abdomen';
          return r === 'head_neck';
        }
        if (c.system === 'joint') {
          const r = JOINTS_BY_ID[c.id]?.jointRegion;
          if (target === 'upper') return r === 'shoulder' || r === 'elbow_wrist';
          if (target === 'lower') return r === 'hip_pelvis' || r === 'knee' || r === 'ankle_foot';
          if (target === 'trunk') return r === 'spine' || r === 'head_thorax';
          return r === 'head_thorax';
        }
        if (c.system === 'nerve') {
          const p = NERVES_BY_ID[c.id]?.plexus;
          if (target === 'upper') return p === 'brachial';
          if (target === 'lower') return p === 'lumbar' || p === 'sacral';
          if (target === 'trunk') return p === 'spinal_cord';
          return p === 'cervical' || p === 'cranial_other';
        }
        if (c.system === 'vessel') {
          const cStr = VESSELS_BY_ID[c.id]?.nameTr.toLowerCase() ?? '';
          if (target === 'upper') return /subclav|axill|brach|radial|ulnar|cephal|basil/.test(cStr);
          if (target === 'lower') return /iliac|femor|poplit|tibial|fibul|dorsalis|saphen/.test(cStr);
          if (target === 'trunk') return /kalp|aort|cava/.test(cStr);
          return /carot|vertebr|jugul/.test(cStr);
        }
        return false;
      });
    }
  } else {
    pool = allCandidates;
  }

  return pool.filter(
    (c) =>
      (!allowedSystems || allowedSystems.has(c.system)) &&
      hasUsableMeshIfLoaded(c.system, c.id),
  );
}

export function buildStationsForConfig(
  config: BellExamConfig,
  studyLists: SavedStudyList[],
  weakSpots: Record<string, WeakSpotEntry>,
): BellStation[] {
  const pool = getEligibleBellPool(config, studyLists, weakSpots);
  const shuffled = [...pool];
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.slice(0, Math.min(config.stationCount, shuffled.length));
}

const INITIAL_BELL_EXAM: BellExamState = {
  stage: 'idle',
  stations: [],
  currentIndex: 0,
  strictLatin: false,
  durationSec: 45,
  soundEnabled: true,
  dimSurrounding: false,
  refocusSeq: 0,
  answers: [],
  pinPosition: null,
  savedSnapshot: null,
};

const safeLocalStorage: StateStorage = {
  getItem: (name) => {
    try {
      return typeof window !== 'undefined' ? window.localStorage.getItem(name) : null;
    } catch {
      return null;
    }
  },
  setItem: (name, value) => {
    try {
      if (typeof window !== 'undefined') window.localStorage.setItem(name, value);
    } catch {
      // Gizli sekme veya kota hatasında sessizce geç
    }
  },
  removeItem: (name) => {
    try {
      if (typeof window !== 'undefined') window.localStorage.removeItem(name);
    } catch {
      // Sessizce geç
    }
  },
};

export const useStudyStore = create<StudyStoreState>()(
  persist(
    (set, get) => ({
      savedViews: [],
      studyLists: [],
      weakSpots: {},
      bellExam: INITIAL_BELL_EXAM,

      saveCurrentView: (name, note) => {
        const s = useViewerStore.getState();
        const pose = getLiveCameraPose() ?? {
          position: [0, 0, 3.45] as [number, number, number],
          target: [0, 0, 0] as [number, number, number],
        };
        const selectedStructureId =
          s.selectedBoneId ??
          s.selectedMuscleId ??
          s.selectedJointId ??
          s.selectedNerveId ??
          s.selectedVesselId ??
          null;
        const snap = captureSnapshot();
        const view: SavedStudyView = {
          id: `view_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          name: name.trim() || 'Kayıtlı Görünüm',
          note: note?.trim() || undefined,
          createdAt: Date.now(),
          cameraPosition: pose.position,
          cameraTarget: pose.target,
          ...snap,
          selectedStructureId,
        };
        set((state) => ({
          savedViews: [view, ...state.savedViews].slice(0, 40),
        }));
        return view;
      },

      applySavedView: (id) => {
        const view = get().savedViews.find((v) => v.id === id);
        if (!view) return;
        restoreSnapshot({
          layers: view.layers,
          hiddenIds: view.hiddenIds,
          fadedIds: view.fadedIds,
          isolatedIds: view.isolatedIds,
          keepSkeletonOnIsolate: view.keepSkeletonOnIsolate,
          musclePeelLevel: view.musclePeelLevel,
          clipping: view.clipping,
        });
        applyLiveCameraPose({
          position: view.cameraPosition,
          target: view.cameraTarget,
        });
      },

      deleteSavedView: (id) =>
        set((state) => ({
          savedViews: state.savedViews.filter((v) => v.id !== id),
        })),

      exportStudyDataJson: () => {
        const { savedViews, studyLists, weakSpots } = get();
        return JSON.stringify(
          { version: 1, savedViews, studyLists, weakSpots },
          null,
          2,
        );
      },

      importStudyDataJson: (json) => {
        try {
          const parsed = JSON.parse(json) as {
            savedViews?: SavedStudyView[];
            studyLists?: SavedStudyList[];
            weakSpots?: Record<string, WeakSpotEntry>;
          };
          set((state) => ({
            savedViews: Array.isArray(parsed.savedViews)
              ? parsed.savedViews
              : state.savedViews,
            studyLists: Array.isArray(parsed.studyLists)
              ? parsed.studyLists.slice(0, 8)
              : state.studyLists,
            weakSpots:
              parsed.weakSpots && typeof parsed.weakSpots === 'object'
                ? parsed.weakSpots
                : state.weakSpots,
          }));
          return { ok: true };
        } catch {
          return { ok: false, error: 'Geçersiz JSON dosyası.' };
        }
      },

      saveStudyList: (title, structureIds, sourceType) => {
        const list: SavedStudyList = {
          id: `list_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          title: title.trim() || 'Ders Listesi',
          createdAt: Date.now(),
          structureIds: Array.from(new Set(structureIds)),
          sourceType,
        };
        set((state) => ({
          studyLists: [list, ...state.studyLists].slice(0, 8),
        }));
        return list;
      },

      deleteStudyList: (id) =>
        set((state) => ({
          studyLists: state.studyLists.filter((l) => l.id !== id),
        })),

      recordMistake: (structureId, source) => {
        if (!structureId) return;
        set((state) => {
          const existing = state.weakSpots[structureId];
          const sources = existing
            ? Array.from(new Set([...existing.sources, source]))
            : [source];
          return {
            weakSpots: {
              ...state.weakSpots,
              [structureId]: {
                structureId,
                wrongCount: (existing?.wrongCount ?? 0) + 1,
                correctStreak: 0,
                lastMissedAt: Date.now(),
                sources,
              },
            },
          };
        });
      },

      recordCorrect: (structureId) => {
        if (!structureId) return;
        set((state) => {
          const existing = state.weakSpots[structureId];
          if (!existing) return state;
          const nextStreak = existing.correctStreak + 1;
          if (nextStreak >= 2) {
            const copy = { ...state.weakSpots };
            delete copy[structureId];
            return { weakSpots: copy };
          }
          return {
            weakSpots: {
              ...state.weakSpots,
              [structureId]: { ...existing, correctStreak: nextStreak },
            },
          };
        });
      },

      removeWeakSpot: (structureId) =>
        set((state) => {
          const copy = { ...state.weakSpots };
          delete copy[structureId];
          return { weakSpots: copy };
        }),

      clearWeakSpots: () => set({ weakSpots: {} }),

      openBellSetup: () =>
        set((state) => ({
          bellExam: {
            ...state.bellExam,
            stage: 'setup',
          },
        })),

      closeBellExam: (restoreScene = true) => {
        const snap = get().bellExam.savedSnapshot;
        if (restoreScene && snap) {
          restoreSnapshot(snap);
        }
        set({ bellExam: INITIAL_BELL_EXAM });
      },

      startBellExam: (stations, config) => {
        if (stations.length === 0) return;
        // Çapraz mod temizliği: AI sözlü yoklama, pratik sınav, klinik mod ve kesit askıya alınır
        const aiState = useAITeacherStore.getState();
        if (aiState.oralExam.active) {
          aiState.resetOralExam();
        }
        aiState.setCollapsed(true);
        const quizState = useQuizStore.getState();
        if (quizState.stage === 'active') {
          quizState.closeQuiz();
        }
        useViewerStore.getState().clearClinicalMode(false);
        const savedSnapshot = captureSnapshot();
        ensureLayerForStation(stations[0]);
        set({
          bellExam: {
            stage: 'active',
            stations,
            currentIndex: 0,
            strictLatin: config.strictLatin,
            durationSec: config.durationSec,
            soundEnabled: config.soundEnabled,
            dimSurrounding: false,
            refocusSeq: 1,
            answers: [],
            pinPosition: null,
            savedSnapshot,
          },
        });
      },

      recordBellAnswer: (answer) => {
        const { bellExam } = get();
        if (answer.verdict === 'correct' || answer.verdict === 'correct_typo') {
          get().recordCorrect(answer.station.id);
        } else {
          get().recordMistake(answer.station.id, 'bell');
        }

        const nextAnswers = [...bellExam.answers, answer];
        const nextIndex = bellExam.currentIndex + 1;

        if (nextIndex >= bellExam.stations.length) {
          set({
            bellExam: {
              ...bellExam,
              answers: nextAnswers,
              stage: 'summary',
              pinPosition: null,
            },
          });
          return;
        }

        ensureLayerForStation(bellExam.stations[nextIndex]);
        set({
          bellExam: {
            ...bellExam,
            answers: nextAnswers,
            currentIndex: nextIndex,
            pinPosition: null,
          },
        });
      },

      setBellPinPosition: (pos) =>
        set((state) => ({
          bellExam: { ...state.bellExam, pinPosition: pos },
        })),

      toggleBellDimSurrounding: () =>
        set((state) => ({
          bellExam: {
            ...state.bellExam,
            dimSurrounding: !state.bellExam.dimSurrounding,
          },
        })),

      triggerBellRefocus: () =>
        set((state) => ({
          bellExam: {
            ...state.bellExam,
            refocusSeq: state.bellExam.refocusSeq + 1,
          },
        })),
    }),
    {
      name: 'anatomy_lab_study_v1',
      storage: createJSONStorage(() => safeLocalStorage),
      partialize: (state) => ({
        savedViews: state.savedViews,
        studyLists: state.studyLists,
        weakSpots: state.weakSpots,
      }),
    },
  ),
);
