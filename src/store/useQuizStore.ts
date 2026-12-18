import { create } from 'zustand';
import { BONES_BY_ID, BONES_DATA } from '../data/bones';
import { useProgressStore } from './useProgressStore';
import { useViewerStore } from './useViewerStore';
import type {
  AnatomicalSide,
  BoneRegion,
  QuizAnswerRecord,
  QuizConfig,
  QuizNameFormat,
  QuizQuestion,
  QuizStage,
} from '../types/anatomy';

const ADJACENT_REGIONS: Record<BoneRegion, BoneRegion[]> = {
  cranium: ['spine', 'thorax'],
  spine: ['thorax', 'pelvis', 'cranium'],
  thorax: ['spine', 'shoulder_girdle'],
  shoulder_girdle: ['upper_limb', 'thorax'],
  upper_limb: ['shoulder_girdle', 'lower_limb'],
  pelvis: ['lower_limb', 'spine'],
  lower_limb: ['pelvis', 'upper_limb'],
};

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * 3D Üzerinden Tanı modu için akıllı 3 çeldirici seçer (önce aynı bölge, sonra komşu bölgeler).
 */
function buildSmartOptions(targetBoneId: string): string[] {
  const target = BONES_BY_ID[targetBoneId];
  if (!target) return [targetBoneId];

  const sameRegion = shuffleArray(
    BONES_DATA.filter((b) => b.id !== targetBoneId && b.region === target.region).map(
      (b) => b.id,
    ),
  );

  const neighborRegions = ADJACENT_REGIONS[target.region] ?? [];
  const nearRegion = shuffleArray(
    BONES_DATA.filter(
      (b) => b.id !== targetBoneId && neighborRegions.includes(b.region),
    ).map((b) => b.id),
  );

  const otherBones = shuffleArray(
    BONES_DATA.filter(
      (b) =>
        b.id !== targetBoneId &&
        b.region !== target.region &&
        !neighborRegions.includes(b.region),
    ).map((b) => b.id),
  );

  const distractors = [...sameRegion, ...nearRegion, ...otherBones].slice(0, 3);
  return shuffleArray([targetBoneId, ...distractors]);
}

export function formatBoneLabel(
  boneId: string,
  format: QuizNameFormat,
  side?: 'left' | 'right' | null,
): string {
  const bone = BONES_BY_ID[boneId];
  if (!bone) return boneId;

  const sideTr = side === 'left' ? 'Sol ' : side === 'right' ? 'Sağ ' : '';
  const sideLa = side === 'left' ? ' sinister' : side === 'right' ? ' dexter' : '';

  if (format === 'turkish') {
    return `${sideTr}${bone.nameTr}`;
  }
  if (format === 'latin') {
    return `${bone.nameLa}${sideLa}`;
  }
  return `${sideTr}${bone.nameTr} (${bone.nameLa}${sideLa})`;
}

export function getScopeBoneIds(config: Pick<QuizConfig, 'scope' | 'region'>): string[] {
  const progress = useProgressStore.getState();

  switch (config.scope) {
    case 'region':
      return BONES_DATA.filter((b) => b.region === config.region).map((b) => b.id);
    case 'starred':
      return progress.starredBoneIds.filter((id) => Boolean(BONES_BY_ID[id]));
    case 'wrong':
      return progress.wrongBoneIds.filter((id) => Boolean(BONES_BY_ID[id]));
    default:
      return BONES_DATA.map((b) => b.id);
  }
}

const DEFAULT_CONFIG: QuizConfig = {
  mode: 'find_on_3d',
  nameFormat: 'both',
  scope: 'all',
  region: 'lower_limb',
  questionCount: 5,
  timerSeconds: 0,
  askLaterality: true,
};

interface QuizState {
  stage: QuizStage;
  config: QuizConfig;
  questions: QuizQuestion[];
  currentIndex: number;
  currentAnswer: QuizAnswerRecord | null;
  history: QuizAnswerRecord[];
  startedAtMs: number | null;
  finishedAtMs: number | null;
  /** Sınav sırasında üstteki kemiği geçici gizleyerek derin yapıya ulaşma aracı */
  quizHideMode: boolean;
  /** Sınav bitince önceki katman görünürlüğüne dönmek için kayıt */
  savedLayerState: { showSkeleton: boolean; showMuscles: boolean } | null;

  openSetup: () => void;
  closeQuiz: () => void;
  updateConfig: (partial: Partial<QuizConfig>) => void;
  startQuiz: (customBoneIds?: string[], overrideConfig?: Partial<QuizConfig>) => boolean;
  submit3DAnswer: (
    meshName: string,
    boneId: string | null,
    side: AnatomicalSide,
    partLabel: string,
  ) => void;
  submitOptionAnswer: (pickedBoneId: string) => void;
  submitTimeout: () => void;
  nextQuestion: () => void;
  toggleQuizHideMode: () => void;
}

export const useQuizStore = create<QuizState>((set, get) => ({
  stage: 'idle',
  config: DEFAULT_CONFIG,
  questions: [],
  currentIndex: 0,
  currentAnswer: null,
  history: [],
  startedAtMs: null,
  finishedAtMs: null,
  quizHideMode: false,
  savedLayerState: null,

  openSetup: () => set({ stage: 'setup' }),

  closeQuiz: () => {
    const prevLayers = get().savedLayerState;
    const viewer = useViewerStore.getState();
    viewer.showAllHidden();
    viewer.clearSelection();
    if (prevLayers) {
      viewer.setShowSkeleton(prevLayers.showSkeleton);
      viewer.setShowMuscles(prevLayers.showMuscles);
    }
    viewer.resetCamera();
    set({
      stage: 'idle',
      questions: [],
      currentIndex: 0,
      currentAnswer: null,
      history: [],
      startedAtMs: null,
      finishedAtMs: null,
      quizHideMode: false,
      savedLayerState: null,
    });
  },

  updateConfig: (partial) =>
    set((state) => ({
      config: { ...state.config, ...partial },
    })),

  startQuiz: (customBoneIds, overrideConfig) => {
    const state = get();
    const config: QuizConfig = { ...state.config, ...overrideConfig };
    const viewer = useViewerStore.getState();

    const rawPool = customBoneIds ?? getScopeBoneIds(config);
    if (rawPool.length === 0) return false;

    const shuffledPool = shuffleArray(rawPool);
    const limit =
      config.questionCount === 'all'
        ? shuffledPool.length
        : Math.min(config.questionCount, shuffledPool.length);

    const selectedBoneIds = shuffledPool.slice(0, limit);
    const sideAvail = viewer.availableBoneSides;

    const questions: QuizQuestion[] = selectedBoneIds.map((boneId, idx) => {
      const bone = BONES_BY_ID[boneId];
      const avail = sideAvail[boneId];
      const canAskSide =
        config.mode === 'find_on_3d' &&
        config.askLaterality &&
        bone?.side === 'paired' &&
        Boolean(avail?.left && avail?.right);

      const targetSide: 'left' | 'right' | null = canAskSide
        ? Math.random() < 0.5
          ? 'left'
          : 'right'
        : null;

      return {
        id: `q_${Date.now()}_${idx}_${boneId}`,
        targetBoneId: boneId,
        targetSide,
        options:
          config.mode === 'identify_from_3d' ? buildSmartOptions(boneId) : [],
      };
    });

    // Sınav başlarken mevcut katman durumunu kaydet, kasları geçici gizle, iskeleti aç
    const savedLayerState = state.savedLayerState ?? {
      showSkeleton: viewer.showSkeleton,
      showMuscles: viewer.showMuscles,
    };
    viewer.setShowSkeleton(true);
    viewer.setShowMuscles(false);
    viewer.clearSelection();
    viewer.showAllHidden();

    if (config.mode === 'identify_from_3d' && questions[0]) {
      viewer.requestQuizFocus(questions[0].targetBoneId, questions[0].targetSide);
    } else {
      viewer.resetCamera();
    }

    set({
      stage: 'active',
      config,
      questions,
      currentIndex: 0,
      currentAnswer: null,
      history: [],
      startedAtMs: Date.now(),
      finishedAtMs: null,
      quizHideMode: false,
      savedLayerState,
    });

    return true;
  },

  submit3DAnswer: (meshName, boneId, side, partLabel) => {
    const state = get();
    if (
      state.stage !== 'active' ||
      state.config.mode !== 'find_on_3d' ||
      state.currentAnswer !== null
    ) {
      return;
    }

    const question = state.questions[state.currentIndex];
    if (!question) return;

    const progress = useProgressStore.getState();
    const viewer = useViewerStore.getState();
    const targetBone = BONES_BY_ID[question.targetBoneId];
    const targetLabel = formatBoneLabel(
      question.targetBoneId,
      state.config.nameFormat,
      question.targetSide,
    );

    const isSameBone = boneId === question.targetBoneId;
    const isSideRequired = question.targetSide !== null;
    const isCorrectSide = !isSideRequired || side === question.targetSide;

    if (isSameBone && isCorrectSide) {
      progress.clearBoneWrong(question.targetBoneId);
      const record: QuizAnswerRecord = {
        question,
        status: 'correct',
        pickedBoneId: boneId,
        pickedMeshName: meshName,
        pickedSide: side,
        pickedPartLabel: partLabel,
        feedbackTitle: 'Doğru!',
        feedbackDetail: targetBone?.summary ?? `${targetLabel} doğru tespit edildi.`,
      };
      set({
        currentAnswer: record,
        history: [...state.history, record],
        quizHideMode: false,
      });
      return;
    }

    // Yanlış kemik veya yanlış taraf
    progress.markBoneWrong(question.targetBoneId);
    viewer.requestQuizFocus(question.targetBoneId, question.targetSide);

    let feedbackTitle = 'Yanlış Seçim';
    let feedbackDetail: string;

    if (isSameBone && isSideRequired && !isCorrectSide) {
      const pickedSideTr = side === 'left' ? 'Sol' : side === 'right' ? 'Sağ' : 'Orta Hat';
      const expectedSideTr = question.targetSide === 'left' ? 'Sol' : 'Sağ';
      feedbackTitle = 'Doğru kemik ama yanlış taraf!';
      feedbackDetail = `${pickedSideTr} tarafı seçtiniz, istenen: ${expectedSideTr}. (${targetLabel})`;
    } else {
      const pickedName = boneId
        ? formatBoneLabel(boneId, state.config.nameFormat, side === 'midline' ? null : side)
        : partLabel || meshName;
      feedbackDetail = `Seçtiğiniz: ${pickedName} — Doğru cevap: ${targetLabel}.`;
    }

    const record: QuizAnswerRecord = {
      question,
      status: 'wrong',
      pickedBoneId: boneId,
      pickedMeshName: meshName,
      pickedSide: side,
      pickedPartLabel: partLabel,
      feedbackTitle,
      feedbackDetail,
    };

    set({
      currentAnswer: record,
      history: [...state.history, record],
      quizHideMode: false,
    });
  },

  submitOptionAnswer: (pickedBoneId) => {
    const state = get();
    if (
      state.stage !== 'active' ||
      state.config.mode !== 'identify_from_3d' ||
      state.currentAnswer !== null
    ) {
      return;
    }

    const question = state.questions[state.currentIndex];
    if (!question) return;

    const progress = useProgressStore.getState();
    const targetBone = BONES_BY_ID[question.targetBoneId];
    const targetLabel = formatBoneLabel(question.targetBoneId, state.config.nameFormat);
    const isCorrect = pickedBoneId === question.targetBoneId;

    if (isCorrect) {
      progress.clearBoneWrong(question.targetBoneId);
    } else {
      progress.markBoneWrong(question.targetBoneId);
    }

    const record: QuizAnswerRecord = {
      question,
      status: isCorrect ? 'correct' : 'wrong',
      pickedBoneId,
      pickedMeshName: null,
      pickedSide: null,
      pickedPartLabel: null,
      feedbackTitle: isCorrect ? 'Doğru!' : 'Yanlış Cevap',
      feedbackDetail: isCorrect
        ? targetBone?.anatomicalLocation ?? `${targetLabel} doğru yanıtlandı.`
        : `Doğru cevap: ${targetLabel}. ${targetBone?.anatomicalLocation ?? ''}`.trim(),
    };

    set({
      currentAnswer: record,
      history: [...state.history, record],
      quizHideMode: false,
    });
  },

  submitTimeout: () => {
    const state = get();
    if (state.stage !== 'active' || state.currentAnswer !== null) return;

    const question = state.questions[state.currentIndex];
    if (!question) return;

    const progress = useProgressStore.getState();
    const viewer = useViewerStore.getState();

    progress.markBoneWrong(question.targetBoneId);
    viewer.requestQuizFocus(question.targetBoneId, question.targetSide);

    const targetLabel = formatBoneLabel(
      question.targetBoneId,
      state.config.nameFormat,
      question.targetSide,
    );
    const targetBone = BONES_BY_ID[question.targetBoneId];

    const record: QuizAnswerRecord = {
      question,
      status: 'timeout',
      pickedBoneId: null,
      pickedMeshName: null,
      pickedSide: null,
      pickedPartLabel: null,
      feedbackTitle: 'Süre Doldu',
      feedbackDetail: `Doğru cevap: ${targetLabel}. ${targetBone?.summary ?? ''}`.trim(),
    };

    set({
      currentAnswer: record,
      history: [...state.history, record],
      quizHideMode: false,
    });
  },

  nextQuestion: () => {
    const state = get();
    if (state.stage !== 'active') return;

    const viewer = useViewerStore.getState();
    // Yeni soruya geçerken geçici gizlenen kemikleri otomatik geri getir
    viewer.showAllHidden();

    const nextIdx = state.currentIndex + 1;
    if (nextIdx >= state.questions.length) {
      const correctCount = state.history.filter((r) => r.status === 'correct').length;
      useProgressStore
        .getState()
        .recordCompletedQuiz(correctCount, state.questions.length);

      set({
        stage: 'summary',
        currentAnswer: null,
        finishedAtMs: Date.now(),
        quizHideMode: false,
      });
      return;
    }

    const nextQ = state.questions[nextIdx];
    if (state.config.mode === 'identify_from_3d' && nextQ) {
      viewer.requestQuizFocus(nextQ.targetBoneId, nextQ.targetSide);
    } else {
      viewer.resetCamera();
    }

    set({
      currentIndex: nextIdx,
      currentAnswer: null,
      quizHideMode: false,
    });
  },

  toggleQuizHideMode: () =>
    set((state) => ({ quizHideMode: !state.quizHideMode })),
}));
