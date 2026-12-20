import { create } from 'zustand';
import type { AIEntitySystem, OralExamTarget } from '../utils/aiContextBuilder';

export type OralExamStatus =
  | 'idle'
  | 'loading_question'
  | 'waiting_click'
  | 'loading_feedback'
  | 'answered_correct'
  | 'revealed'
  | 'summary';

export interface OralExamMissedItem {
  system: AIEntitySystem;
  id: string;
  nameTr: string;
  nameLa: string;
}

export interface OralExamState {
  active: boolean;
  status: OralExamStatus;
  questions: OralExamTarget[];
  currentIndex: number;
  attemptsLeft: number;
  maxAttempts: number;
  score: number;
  promptText: string;
  feedbackText: string;
  lastWrongMeshName: string | null;
  lastWrongSeq: number;
  missedItems: OralExamMissedItem[];
}

const INITIAL_ORAL_EXAM: OralExamState = {
  active: false,
  status: 'idle',
  questions: [],
  currentIndex: 0,
  attemptsLeft: 3,
  maxAttempts: 3,
  score: 0,
  promptText: '',
  feedbackText: '',
  lastWrongMeshName: null,
  lastWrongSeq: 0,
  missedItems: [],
};

interface AITeacherStoreState {
  isCollapsed: boolean;
  liveFollow: boolean;
  autoSpeak: boolean;

  text: string;
  isStreaming: boolean;
  error: string | null;
  errorCode: string | null;
  lastContextKey: string | null;

  /** Oturum içi önbellek: contextKey -> açıklama metni */
  cache: Map<string, string>;

  oralExam: OralExamState;

  setCollapsed: (collapsed: boolean) => void;
  toggleLiveFollow: () => void;
  toggleAutoSpeak: () => void;

  setTeacherText: (text: string, contextKey?: string | null) => void;
  appendTeacherText: (chunk: string) => void;
  setStreaming: (streaming: boolean) => void;
  setError: (error: string | null, code?: string | null) => void;
  clearMessage: () => void;
  saveToCache: (key: string, text: string) => void;
  getFromCache: (key: string) => string | undefined;

  updateOralExam: (partial: Partial<OralExamState>) => void;
  resetOralExam: () => void;
}

export const useAITeacherStore = create<AITeacherStoreState>((set, get) => ({
  isCollapsed: false,
  liveFollow: false,
  autoSpeak: false,

  text: '',
  isStreaming: false,
  error: null,
  errorCode: null,
  lastContextKey: null,

  cache: new Map<string, string>(),

  oralExam: { ...INITIAL_ORAL_EXAM },

  setCollapsed: (isCollapsed) => set({ isCollapsed }),
  toggleLiveFollow: () => set((s) => ({ liveFollow: !s.liveFollow })),
  toggleAutoSpeak: () => set((s) => ({ autoSpeak: !s.autoSpeak })),

  setTeacherText: (text, contextKey) =>
    set((s) => ({
      text,
      error: null,
      errorCode: null,
      lastContextKey: contextKey !== undefined ? contextKey : s.lastContextKey,
    })),

  appendTeacherText: (chunk) =>
    set((s) => ({
      text: s.text + chunk,
    })),

  setStreaming: (isStreaming) => set({ isStreaming }),

  setError: (error, errorCode = null) =>
    set({ error, errorCode, isStreaming: false }),

  clearMessage: () =>
    set({ text: '', error: null, errorCode: null, isStreaming: false }),

  saveToCache: (key, value) => {
    if (!key || !value.trim()) return;
    set((s) => {
      const next = new Map(s.cache);
      next.set(key, value);
      return { cache: next };
    });
  },

  getFromCache: (key) => get().cache.get(key),

  updateOralExam: (partial) =>
    set((s) => ({
      oralExam: { ...s.oralExam, ...partial },
    })),

  resetOralExam: () => set({ oralExam: { ...INITIAL_ORAL_EXAM } }),
}));
