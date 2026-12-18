import { create } from 'zustand';
import { BONES_BY_ID } from '../data/bones';
import { MUSCLES_BY_ID } from '../data/muscles';
import { JOINTS_BY_ID } from '../data/joints';
import { NERVES_BY_ID } from '../data/nerves';
import type {
  QuizEntitySystem,
  QuizLifetimeStats,
  QuizSystem,
} from '../types/anatomy';

const STORAGE_KEY = 'anatomy_lab_progress_v1';

interface PersistedProgress {
  studiedBoneIds: string[];
  starredBoneIds: string[];
  wrongBoneIds: string[];
  studiedMuscleIds: string[];
  starredMuscleIds: string[];
  studiedJointIds: string[];
  starredJointIds: string[];
  studiedNerveIds: string[];
  starredNerveIds: string[];
  quizStats: QuizLifetimeStats;
}

const DEFAULT_PROGRESS: PersistedProgress = {
  studiedBoneIds: [],
  starredBoneIds: [],
  wrongBoneIds: [],
  studiedMuscleIds: [],
  starredMuscleIds: [],
  studiedJointIds: [],
  starredJointIds: [],
  studiedNerveIds: [],
  starredNerveIds: [],
  quizStats: {
    totalQuestionsSolved: 0,
    totalCorrect: 0,
    completedQuizzes: 0,
  },
};

function sanitizeValidIds(
  raw: unknown,
  lookup: Record<string, unknown>,
): string[] {
  if (!Array.isArray(raw)) return [];
  const unique = new Set<string>();
  for (const item of raw) {
    if (typeof item === 'string' && lookup[item]) {
      unique.add(item);
    }
  }
  return Array.from(unique);
}

function loadInitialProgress(): PersistedProgress {
  if (typeof window === 'undefined') return DEFAULT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<PersistedProgress>;
    const rawStats = parsed.quizStats;
    return {
      studiedBoneIds: sanitizeValidIds(parsed.studiedBoneIds, BONES_BY_ID),
      starredBoneIds: sanitizeValidIds(parsed.starredBoneIds, BONES_BY_ID),
      wrongBoneIds: sanitizeValidIds(parsed.wrongBoneIds, BONES_BY_ID),
      studiedMuscleIds: sanitizeValidIds(parsed.studiedMuscleIds, MUSCLES_BY_ID),
      starredMuscleIds: sanitizeValidIds(parsed.starredMuscleIds, MUSCLES_BY_ID),
      studiedJointIds: sanitizeValidIds(parsed.studiedJointIds, JOINTS_BY_ID),
      starredJointIds: sanitizeValidIds(parsed.starredJointIds, JOINTS_BY_ID),
      studiedNerveIds: sanitizeValidIds(parsed.studiedNerveIds, NERVES_BY_ID),
      starredNerveIds: sanitizeValidIds(parsed.starredNerveIds, NERVES_BY_ID),
      quizStats: {
        totalQuestionsSolved:
          typeof rawStats?.totalQuestionsSolved === 'number' &&
          Number.isFinite(rawStats.totalQuestionsSolved)
            ? Math.max(0, Math.floor(rawStats.totalQuestionsSolved))
            : 0,
        totalCorrect:
          typeof rawStats?.totalCorrect === 'number' &&
          Number.isFinite(rawStats.totalCorrect)
            ? Math.max(0, Math.floor(rawStats.totalCorrect))
            : 0,
        completedQuizzes:
          typeof rawStats?.completedQuizzes === 'number' &&
          Number.isFinite(rawStats.completedQuizzes)
            ? Math.max(0, Math.floor(rawStats.completedQuizzes))
            : 0,
        bestScoreBySystem:
          rawStats?.bestScoreBySystem && typeof rawStats.bestScoreBySystem === 'object'
            ? rawStats.bestScoreBySystem
            : {},
      },
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

function persistProgress(data: PersistedProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Gizli mod veya depolama kotası doluysa uygulamayı çökertme
  }
}

function extractPersisted(state: ProgressState): PersistedProgress {
  return {
    studiedBoneIds: state.studiedBoneIds,
    starredBoneIds: state.starredBoneIds,
    wrongBoneIds: state.wrongBoneIds,
    studiedMuscleIds: state.studiedMuscleIds,
    starredMuscleIds: state.starredMuscleIds,
    studiedJointIds: state.studiedJointIds,
    starredJointIds: state.starredJointIds,
    studiedNerveIds: state.studiedNerveIds,
    starredNerveIds: state.starredNerveIds,
    quizStats: state.quizStats,
  };
}

interface ProgressState extends PersistedProgress {
  toggleStudied: (boneId: string) => void;
  toggleStarred: (boneId: string) => void;
  markBoneWrong: (boneId: string) => void;
  clearBoneWrong: (boneId: string) => void;
  toggleMuscleStudied: (muscleId: string) => void;
  toggleMuscleStarred: (muscleId: string) => void;
  toggleJointStudied: (jointId: string) => void;
  toggleJointStarred: (jointId: string) => void;
  toggleNerveStudied: (nerveId: string) => void;
  toggleNerveStarred: (nerveId: string) => void;
  starQuizEntities: (items: Array<{ system: QuizEntitySystem; id: string }>) => void;
  recordCompletedQuiz: (
    correctCount: number,
    totalCount: number,
    system?: QuizSystem,
  ) => void;
}

const initial = loadInitialProgress();

export const useProgressStore = create<ProgressState>((set) => ({
  ...initial,

  toggleStudied: (boneId) =>
    set((state) => {
      if (!BONES_BY_ID[boneId]) return state;
      const studiedBoneIds = state.studiedBoneIds.includes(boneId)
        ? state.studiedBoneIds.filter((id) => id !== boneId)
        : [...state.studiedBoneIds, boneId];
      persistProgress({ ...extractPersisted(state), studiedBoneIds });
      return { studiedBoneIds };
    }),

  toggleStarred: (boneId) =>
    set((state) => {
      if (!BONES_BY_ID[boneId]) return state;
      const starredBoneIds = state.starredBoneIds.includes(boneId)
        ? state.starredBoneIds.filter((id) => id !== boneId)
        : [...state.starredBoneIds, boneId];
      persistProgress({ ...extractPersisted(state), starredBoneIds });
      return { starredBoneIds };
    }),

  markBoneWrong: (boneId) =>
    set((state) => {
      if (!BONES_BY_ID[boneId] || state.wrongBoneIds.includes(boneId)) {
        return state;
      }
      const wrongBoneIds = [...state.wrongBoneIds, boneId];
      persistProgress({ ...extractPersisted(state), wrongBoneIds });
      return { wrongBoneIds };
    }),

  clearBoneWrong: (boneId) =>
    set((state) => {
      if (!state.wrongBoneIds.includes(boneId)) return state;
      const wrongBoneIds = state.wrongBoneIds.filter((id) => id !== boneId);
      persistProgress({ ...extractPersisted(state), wrongBoneIds });
      return { wrongBoneIds };
    }),

  toggleMuscleStudied: (muscleId) =>
    set((state) => {
      if (!MUSCLES_BY_ID[muscleId]) return state;
      const studiedMuscleIds = state.studiedMuscleIds.includes(muscleId)
        ? state.studiedMuscleIds.filter((id) => id !== muscleId)
        : [...state.studiedMuscleIds, muscleId];
      persistProgress({ ...extractPersisted(state), studiedMuscleIds });
      return { studiedMuscleIds };
    }),

  toggleMuscleStarred: (muscleId) =>
    set((state) => {
      if (!MUSCLES_BY_ID[muscleId]) return state;
      const starredMuscleIds = state.starredMuscleIds.includes(muscleId)
        ? state.starredMuscleIds.filter((id) => id !== muscleId)
        : [...state.starredMuscleIds, muscleId];
      persistProgress({ ...extractPersisted(state), starredMuscleIds });
      return { starredMuscleIds };
    }),

  toggleJointStudied: (jointId) =>
    set((state) => {
      if (!JOINTS_BY_ID[jointId]) return state;
      const studiedJointIds = state.studiedJointIds.includes(jointId)
        ? state.studiedJointIds.filter((id) => id !== jointId)
        : [...state.studiedJointIds, jointId];
      persistProgress({ ...extractPersisted(state), studiedJointIds });
      return { studiedJointIds };
    }),

  toggleJointStarred: (jointId) =>
    set((state) => {
      if (!JOINTS_BY_ID[jointId]) return state;
      const starredJointIds = state.starredJointIds.includes(jointId)
        ? state.starredJointIds.filter((id) => id !== jointId)
        : [...state.starredJointIds, jointId];
      persistProgress({ ...extractPersisted(state), starredJointIds });
      return { starredJointIds };
    }),

  toggleNerveStudied: (nerveId) =>
    set((state) => {
      if (!NERVES_BY_ID[nerveId]) return state;
      const studiedNerveIds = state.studiedNerveIds.includes(nerveId)
        ? state.studiedNerveIds.filter((id) => id !== nerveId)
        : [...state.studiedNerveIds, nerveId];
      persistProgress({ ...extractPersisted(state), studiedNerveIds });
      return { studiedNerveIds };
    }),

  toggleNerveStarred: (nerveId) =>
    set((state) => {
      if (!NERVES_BY_ID[nerveId]) return state;
      const starredNerveIds = state.starredNerveIds.includes(nerveId)
        ? state.starredNerveIds.filter((id) => id !== nerveId)
        : [...state.starredNerveIds, nerveId];
      persistProgress({ ...extractPersisted(state), starredNerveIds });
      return { starredNerveIds };
    }),

  starQuizEntities: (items) =>
    set((state) => {
      const starredBoneIds = new Set(state.starredBoneIds);
      const starredMuscleIds = new Set(state.starredMuscleIds);
      const starredJointIds = new Set(state.starredJointIds);
      const starredNerveIds = new Set(state.starredNerveIds);

      for (const item of items) {
        if (item.system === 'bone' && BONES_BY_ID[item.id]) starredBoneIds.add(item.id);
        if (item.system === 'muscle' && MUSCLES_BY_ID[item.id]) starredMuscleIds.add(item.id);
        if (item.system === 'joint' && JOINTS_BY_ID[item.id]) starredJointIds.add(item.id);
        if (item.system === 'nerve' && NERVES_BY_ID[item.id]) starredNerveIds.add(item.id);
      }

      const next = {
        starredBoneIds: Array.from(starredBoneIds),
        starredMuscleIds: Array.from(starredMuscleIds),
        starredJointIds: Array.from(starredJointIds),
        starredNerveIds: Array.from(starredNerveIds),
      };
      persistProgress({ ...extractPersisted(state), ...next });
      return next;
    }),

  recordCompletedQuiz: (correctCount, totalCount, system) =>
    set((state) => {
      const accuracy =
        totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;
      const prevBestMap = state.quizStats.bestScoreBySystem ?? {};
      const nextBestMap = system
        ? {
            ...prevBestMap,
            [system]: Math.max(prevBestMap[system] ?? 0, accuracy),
          }
        : prevBestMap;

      const quizStats: QuizLifetimeStats = {
        totalQuestionsSolved: state.quizStats.totalQuestionsSolved + totalCount,
        totalCorrect: state.quizStats.totalCorrect + correctCount,
        completedQuizzes: state.quizStats.completedQuizzes + 1,
        bestScoreBySystem: nextBestMap,
      };
      persistProgress({ ...extractPersisted(state), quizStats });
      return { quizStats };
    }),
}));
