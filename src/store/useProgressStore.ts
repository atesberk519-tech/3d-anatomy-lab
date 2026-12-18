import { create } from 'zustand';
import { BONES_BY_ID } from '../data/bones';
import { MUSCLES_BY_ID } from '../data/muscles';
import type { QuizLifetimeStats } from '../types/anatomy';

const STORAGE_KEY = 'anatomy_lab_progress_v1';

interface PersistedProgress {
  studiedBoneIds: string[];
  starredBoneIds: string[];
  wrongBoneIds: string[];
  studiedMuscleIds: string[];
  starredMuscleIds: string[];
  quizStats: QuizLifetimeStats;
}

const DEFAULT_PROGRESS: PersistedProgress = {
  studiedBoneIds: [],
  starredBoneIds: [],
  wrongBoneIds: [],
  studiedMuscleIds: [],
  starredMuscleIds: [],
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
  recordCompletedQuiz: (correctCount: number, totalCount: number) => void;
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

  recordCompletedQuiz: (correctCount, totalCount) =>
    set((state) => {
      const quizStats: QuizLifetimeStats = {
        totalQuestionsSolved: state.quizStats.totalQuestionsSolved + totalCount,
        totalCorrect: state.quizStats.totalCorrect + correctCount,
        completedQuizzes: state.quizStats.completedQuizzes + 1,
      };
      persistProgress({ ...extractPersisted(state), quizStats });
      return { quizStats };
    }),
}));
