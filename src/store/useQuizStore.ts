import { create } from 'zustand';
import {
  BONES_BY_ID,
  CORE_BONES_DATA,
  doesBoneIdMatchSelection,
} from '../data/bones';
import { CORE_MUSCLES_DATA, MUSCLES_BY_ID } from '../data/muscles';
import { CORE_JOINTS_DATA, JOINTS_BY_ID } from '../data/joints';
import { CORE_NERVES_DATA, NERVES_BY_ID } from '../data/nerves';
import {
  isBoneInRegionFocus,
  isJointInRegionFocus,
  isMuscleInRegionFocus,
  isNerveInRegionFocus,
} from '../data/regionFocus';
import { useProgressStore } from './useProgressStore';
import { useStudyStore } from './useStudyStore';
import { useViewerStore } from './useViewerStore';
import type {
  AnatomicalSide,
  QuizAnswerRecord,
  QuizConfig,
  QuizEntitySystem,
  QuizNameFormat,
  QuizOptionItem,
  QuizQuestion,
  QuizStage,
  RegionFocusId,
} from '../types/anatomy';

export interface QuizPoolCandidate {
  system: QuizEntitySystem;
  id: string;
}

interface SavedLabSnapshot {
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
  activeRegionFocus: RegionFocusId;
}

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function firstSentence(text: string, maxLen = 135): string {
  const cleaned = text.trim();
  const dotIdx = cleaned.indexOf('. ');
  const candidate = dotIdx > 18 && dotIdx < maxLen ? cleaned.slice(0, dotIdx + 1) : cleaned;
  if (candidate.length <= maxLen) return candidate;
  return `${candidate.slice(0, maxLen - 1).trim()}…`;
}

export function formatEntityLabel(
  system: QuizEntitySystem,
  id: string,
  format: QuizNameFormat,
  side?: 'left' | 'right' | null,
): string {
  const entry =
    system === 'bone'
      ? BONES_BY_ID[id]
      : system === 'muscle'
        ? MUSCLES_BY_ID[id]
        : system === 'joint'
          ? JOINTS_BY_ID[id]
          : NERVES_BY_ID[id];

  if (!entry) return id;

  const sideTr = side === 'left' ? 'Sol ' : side === 'right' ? 'Sağ ' : '';
  const sideLa = side === 'left' ? ' sinister' : side === 'right' ? ' dexter' : '';

  if (format === 'turkish') return `${sideTr}${entry.nameTr}`;
  if (format === 'latin') return `${entry.nameLa}${sideLa}`;
  return `${sideTr}${entry.nameTr} (${entry.nameLa}${sideLa})`;
}

export function formatBoneLabel(
  boneId: string,
  format: QuizNameFormat,
  side?: 'left' | 'right' | null,
): string {
  return formatEntityLabel('bone', boneId, format, side);
}

export function getQuizSystemBadge(system: QuizEntitySystem): string {
  if (system === 'bone') return 'Kemik';
  if (system === 'muscle') return 'Kas';
  if (system === 'joint') return 'Bağ / Eklem';
  return 'Sinir';
}

/**
 * Seçili sistem, bölge ve çalışma filtresine göre doğrulanmış soru havuzunu döndürür.
 */
export function getQuizPool(
  config: Pick<QuizConfig, 'system' | 'scope' | 'regionFocus'>,
): QuizPoolCandidate[] {
  const progress = useProgressStore.getState();

  const buildSystemList = (sys: QuizEntitySystem): QuizPoolCandidate[] => {
    let ids: string[] = [];
    if (sys === 'bone') {
      ids = CORE_BONES_DATA.filter((b) =>
        config.scope === 'region'
          ? isBoneInRegionFocus(b.id, null, config.regionFocus)
          : true,
      ).map((b) => b.id);
    } else if (sys === 'muscle') {
      ids = CORE_MUSCLES_DATA.filter((m) =>
        config.scope === 'region'
          ? isMuscleInRegionFocus(m.id, config.regionFocus)
          : true,
      ).map((m) => m.id);
    } else if (sys === 'joint') {
      ids = CORE_JOINTS_DATA.filter((j) =>
        config.scope === 'region'
          ? isJointInRegionFocus(j.id, config.regionFocus)
          : true,
      ).map((j) => j.id);
    } else {
      // `n_phrenicus` nerves.glb'de ayrı mesh olmadığından 3D sınav havuzunda atlanır
      ids = CORE_NERVES_DATA.filter(
        (n) =>
          n.id !== 'n_phrenicus' &&
          (config.scope === 'region'
            ? isNerveInRegionFocus(n.id, config.regionFocus)
            : true),
      ).map((n) => n.id);
    }

    if (config.scope === 'starred') {
      const starredSet = new Set(
        sys === 'bone'
          ? progress.starredBoneIds
          : sys === 'muscle'
            ? progress.starredMuscleIds
            : sys === 'joint'
              ? progress.starredJointIds
              : progress.starredNerveIds,
      );
      ids = ids.filter((id) => starredSet.has(id));
    } else if (config.scope === 'unstudied') {
      const studiedSet = new Set(
        sys === 'bone'
          ? progress.studiedBoneIds
          : sys === 'muscle'
            ? progress.studiedMuscleIds
            : sys === 'joint'
              ? progress.studiedJointIds
              : progress.studiedNerveIds,
      );
      ids = ids.filter((id) => !studiedSet.has(id));
    } else if (config.scope === 'wrong') {
      if (sys === 'bone') {
        const wrongSet = new Set(progress.wrongBoneIds);
        ids = ids.filter((id) => wrongSet.has(id));
      } else {
        ids = [];
      }
    }

    return ids.map((id) => ({ system: sys, id }));
  };

  if (config.system === 'bones') return buildSystemList('bone');
  if (config.system === 'muscles') return buildSystemList('muscle');
  if (config.system === 'joints') return buildSystemList('joint');
  if (config.system === 'nerves') return buildSystemList('nerve');

  return [
    ...buildSystemList('bone'),
    ...buildSystemList('muscle'),
    ...buildSystemList('joint'),
    ...buildSystemList('nerve'),
  ];
}

function buildIdentifyOptions(
  system: QuizEntitySystem,
  targetId: string,
  format: QuizNameFormat,
): QuizOptionItem[] {
  const pool =
    system === 'bone'
      ? CORE_BONES_DATA.map((b) => ({ id: b.id, group: b.region }))
      : system === 'muscle'
        ? CORE_MUSCLES_DATA.map((m) => ({ id: m.id, group: m.region }))
        : system === 'joint'
          ? CORE_JOINTS_DATA.map((j) => ({ id: j.id, group: j.jointRegion }))
          : CORE_NERVES_DATA.map((n) => ({ id: n.id, group: n.plexus }));

  const targetEntry = pool.find((p) => p.id === targetId);
  const sameGroup = shuffleArray(
    pool.filter((p) => p.id !== targetId && p.group === targetEntry?.group),
  );
  const otherGroup = shuffleArray(
    pool.filter((p) => p.id !== targetId && p.group !== targetEntry?.group),
  );

  const chosenIds = [
    targetId,
    ...[...sameGroup, ...otherGroup].slice(0, 3).map((p) => p.id),
  ];

  return shuffleArray(chosenIds).map((id) => ({
    id,
    label: formatEntityLabel(system, id, format),
  }));
}

function buildFtrClinicalQuestion(
  candidate: QuizPoolCandidate,
  idx: number,
  format: QuizNameFormat,
): QuizQuestion | null {
  const { system, id } = candidate;
  const displayName = formatEntityLabel(system, id, format);

  if (system === 'muscle') {
    const m = MUSCLES_BY_ID[id];
    if (!m) return null;
    const askInnervation = idx % 2 === 0 && Boolean(m.innervation?.trim());
    if (askInnervation) {
      const correctText = firstSentence(m.innervation, 95);
      const seen = new Set([correctText.toLowerCase()]);
      const distractors: string[] = [];
      for (const other of shuffleArray(CORE_MUSCLES_DATA)) {
        if (other.id === id || !other.innervation) continue;
        const txt = firstSentence(other.innervation, 95);
        if (!seen.has(txt.toLowerCase())) {
          seen.add(txt.toLowerCase());
          distractors.push(txt);
          if (distractors.length === 3) break;
        }
      }
      if (distractors.length < 3) return null;
      const options = shuffleArray([
        { id: 'correct', label: correctText },
        ...distractors.map((d, i) => ({ id: `d_${i}`, label: d })),
      ]);
      return {
        id: `q_${idx}_${system}_${id}`,
        system,
        targetId: id,
        targetSide: null,
        promptText: `Vurgulanan kasın (${displayName}) innervasyonu hangisidir?`,
        correctOptionId: 'correct',
        options,
        reinforcementText: `${m.nameTr}: ${m.innervation}`,
      };
    }

    if (m.actions.length === 0) return null;
    const correctText = firstSentence(m.actions[0], 95);
    const seen = new Set([correctText.toLowerCase()]);
    const distractors: string[] = [];
    for (const other of shuffleArray(CORE_MUSCLES_DATA)) {
      if (other.id === id || other.actions.length === 0) continue;
      const txt = firstSentence(other.actions[0], 95);
      if (!seen.has(txt.toLowerCase())) {
        seen.add(txt.toLowerCase());
        distractors.push(txt);
        if (distractors.length === 3) break;
      }
    }
    if (distractors.length < 3) return null;
    const options = shuffleArray([
      { id: 'correct', label: correctText },
      ...distractors.map((d, i) => ({ id: `d_${i}`, label: d })),
    ]);
    return {
      id: `q_${idx}_${system}_${id}`,
      system,
      targetId: id,
      targetSide: null,
      promptText: `Vurgulanan kasın (${displayName}) temel hareketi hangisidir?`,
      correctOptionId: 'correct',
      options,
      reinforcementText: `${m.nameTr}: ${m.actions[0]}`,
    };
  }

  if (system === 'nerve') {
    const n = NERVES_BY_ID[id];
    if (!n) return null;
    const askRoots = idx % 2 === 0 && Boolean(n.spinalRoots?.trim());
    if (askRoots) {
      const correctText = n.spinalRoots.trim();
      const seen = new Set([correctText.toLowerCase()]);
      const distractors: string[] = [];
      for (const other of shuffleArray(CORE_NERVES_DATA)) {
        if (other.id === id || !other.spinalRoots) continue;
        const txt = other.spinalRoots.trim();
        if (!seen.has(txt.toLowerCase())) {
          seen.add(txt.toLowerCase());
          distractors.push(txt);
          if (distractors.length === 3) break;
        }
      }
      if (distractors.length < 3) return null;
      const options = shuffleArray([
        { id: 'correct', label: correctText },
        ...distractors.map((d, i) => ({ id: `d_${i}`, label: d })),
      ]);
      return {
        id: `q_${idx}_${system}_${id}`,
        system,
        targetId: id,
        targetSide: null,
        promptText: `Vurgulanan sinirin (${displayName}) spinal kök seviyesi hangisidir?`,
        correctOptionId: 'correct',
        options,
        reinforcementText: `${n.nameTr} (${n.spinalRoots}): ${firstSentence(n.clinicalRelevance, 110)}`,
      };
    }

    const correctText = firstSentence(n.clinicalRelevance, 105);
    const seen = new Set([correctText.toLowerCase()]);
    const distractors: string[] = [];
    for (const other of shuffleArray(CORE_NERVES_DATA)) {
      if (other.id === id || !other.clinicalRelevance) continue;
      const txt = firstSentence(other.clinicalRelevance, 105);
      if (!seen.has(txt.toLowerCase())) {
        seen.add(txt.toLowerCase());
        distractors.push(txt);
        if (distractors.length === 3) break;
      }
    }
    if (distractors.length < 3) return null;
    const options = shuffleArray([
      { id: 'correct', label: correctText },
      ...distractors.map((d, i) => ({ id: `d_${i}`, label: d })),
    ]);
    return {
      id: `q_${idx}_${system}_${id}`,
      system,
      targetId: id,
      targetSide: null,
      promptText: `Vurgulanan sinirin (${displayName}) hasarında hangi FTR klinik bulgusu görülür?`,
      correctOptionId: 'correct',
      options,
      reinforcementText: `${n.nameTr}: ${correctText}`,
    };
  }

  if (system === 'joint') {
    const j = JOINTS_BY_ID[id];
    if (!j || !j.stabilizedMotion) return null;
    const correctText = firstSentence(j.stabilizedMotion, 105);
    const seen = new Set([correctText.toLowerCase()]);
    const distractors: string[] = [];
    for (const other of shuffleArray(CORE_JOINTS_DATA)) {
      if (other.id === id || !other.stabilizedMotion) continue;
      const txt = firstSentence(other.stabilizedMotion, 105);
      if (!seen.has(txt.toLowerCase())) {
        seen.add(txt.toLowerCase());
        distractors.push(txt);
        if (distractors.length === 3) break;
      }
    }
    if (distractors.length < 3) return null;
    const options = shuffleArray([
      { id: 'correct', label: correctText },
      ...distractors.map((d, i) => ({ id: `d_${i}`, label: d })),
    ]);
    return {
      id: `q_${idx}_${system}_${id}`,
      system,
      targetId: id,
      targetSide: null,
      promptText: `Vurgulanan bağ/eklem yapısı (${displayName}) hangi hareketi stabilize eder?`,
      correctOptionId: 'correct',
      options,
      reinforcementText: `${j.nameTr}: ${firstSentence(j.clinicalRelevance, 110)}`,
    };
  }

  // Bone FTR clinical
  const b = BONES_BY_ID[id];
  if (!b || !b.clinicalRelevance) return null;
  const correctText = firstSentence(b.clinicalRelevance, 105);
  const seen = new Set([correctText.toLowerCase()]);
  const distractors: string[] = [];
  for (const other of shuffleArray(CORE_BONES_DATA)) {
    if (other.id === id || !other.clinicalRelevance) continue;
    const txt = firstSentence(other.clinicalRelevance, 105);
    if (!seen.has(txt.toLowerCase())) {
      seen.add(txt.toLowerCase());
      distractors.push(txt);
      if (distractors.length === 3) break;
    }
  }
  if (distractors.length < 3) return null;
  const options = shuffleArray([
    { id: 'correct', label: correctText },
    ...distractors.map((d, i) => ({ id: `d_${i}`, label: d })),
  ]);
  return {
    id: `q_${idx}_${system}_${id}`,
    system,
    targetId: id,
    targetSide: null,
    promptText: `Vurgulanan kemik (${displayName}) için doğru FTR klinik değerlendirme hangisidir?`,
    correctOptionId: 'correct',
    options,
    reinforcementText: `${b.nameTr}: ${correctText}`,
  };
}

/**
 * Her sınav sorusunun sistemine göre 3D sahneyi spoiler ve tıklama çakışması olmadan hazırlar.
 */
function prepareSceneForQuestion(question: QuizQuestion, mode: QuizConfig['mode']): void {
  const viewer = useViewerStore.getState();
  viewer.showAllHidden();
  viewer.clearSelection();

  if (question.system === 'bone') {
    useViewerStore.setState({
      showSkeleton: true,
      skeletonOpacity: 100,
      showMuscles: false,
      showJoints: false,
      showNerves: false,
      showInsertions: false,
      activeRegionFocus: 'all',
    });
  } else if (question.system === 'muscle') {
    useViewerStore.setState({
      showSkeleton: true,
      skeletonOpacity: 100,
      showMuscles: true,
      musclesEverEnabled: true,
      musclesOpacity: 100,
      showFascia: false, // Fasyalar otomatik gizlenir ki kaslar net seçilsin
      showJoints: false,
      showNerves: false,
      showInsertions: false,
      activeRegionFocus: 'all',
    });
  } else if (question.system === 'joint') {
    useViewerStore.setState({
      showSkeleton: true,
      skeletonOpacity: 45,
      showMuscles: false,
      showJoints: true,
      jointsEverEnabled: true,
      jointsOpacity: 100,
      showNerves: false,
      showInsertions: false,
      activeRegionFocus: 'all',
    });
  } else {
    useViewerStore.setState({
      showSkeleton: true,
      skeletonOpacity: 35,
      showMuscles: false,
      showJoints: false,
      showNerves: true,
      nervesEverEnabled: true,
      nervesOpacity: 100,
      showInsertions: false,
      activeRegionFocus: 'all',
    });
  }

  if (mode === 'identify_from_3d' || mode === 'ftr_clinical') {
    viewer.requestQuizFocus(question.system, question.targetId, question.targetSide);
  } else {
    viewer.resetCamera();
  }
}

const DEFAULT_CONFIG: QuizConfig = {
  system: 'bones',
  mode: 'find_on_3d',
  nameFormat: 'both',
  scope: 'all',
  regionFocus: 'all',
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
  quizHideMode: boolean;
  savedLabSnapshot: SavedLabSnapshot | null;

  openSetup: () => void;
  closeQuiz: () => void;
  updateConfig: (partial: Partial<QuizConfig>) => void;
  startQuiz: (
    customCandidates?: QuizPoolCandidate[],
    overrideConfig?: Partial<QuizConfig>,
  ) => boolean;
  submit3DAnswer: (
    system: QuizEntitySystem,
    meshName: string,
    entityId: string | null,
    side: AnatomicalSide,
    partLabel: string,
  ) => void;
  submitOptionAnswer: (pickedOptionId: string) => void;
  revealAnswer: () => void;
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
  savedLabSnapshot: null,

  openSetup: () => set({ stage: 'setup' }),

  closeQuiz: () => {
    const snap = get().savedLabSnapshot;
    const viewer = useViewerStore.getState();
    viewer.showAllHidden();
    viewer.clearSelection();
    if (snap) {
      useViewerStore.setState({
        showSkeleton: snap.showSkeleton,
        skeletonOpacity: snap.skeletonOpacity,
        showMuscles: snap.showMuscles,
        musclesOpacity: snap.musclesOpacity,
        showFascia: snap.showFascia,
        showJoints: snap.showJoints,
        jointsOpacity: snap.jointsOpacity,
        showNerves: snap.showNerves,
        nervesOpacity: snap.nervesOpacity,
        showInsertions: snap.showInsertions,
        activeRegionFocus: snap.activeRegionFocus,
      });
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
      savedLabSnapshot: null,
    });
  },

  updateConfig: (partial) =>
    set((state) => ({
      config: { ...state.config, ...partial },
    })),

  startQuiz: (customCandidates, overrideConfig) => {
    const prevConfig = get().config;
    const config: QuizConfig = overrideConfig
      ? { ...prevConfig, ...overrideConfig }
      : prevConfig;

    const viewer = useViewerStore.getState();
    const rawPool = customCandidates ?? getQuizPool(config);
    if (rawPool.length === 0) return false;

    const shuffled = shuffleArray(rawPool);
    const limit =
      config.questionCount === 'all'
        ? shuffled.length
        : Math.min(config.questionCount, shuffled.length);

    const questions: QuizQuestion[] = [];
    for (let i = 0; i < shuffled.length && questions.length < limit; i += 1) {
      const cand = shuffled[i];
      if (config.mode === 'ftr_clinical') {
        const q = buildFtrClinicalQuestion(cand, questions.length, config.nameFormat);
        if (q) questions.push(q);
        continue;
      }

      let targetSide: 'left' | 'right' | null = null;
      if (
        cand.system === 'bone' &&
        config.mode === 'find_on_3d' &&
        config.askLaterality
      ) {
        const bone = BONES_BY_ID[cand.id];
        const sideAvail = viewer.availableBoneSides[cand.id];
        if (bone?.side === 'paired' && sideAvail?.left && sideAvail?.right) {
          targetSide = Math.random() < 0.5 ? 'left' : 'right';
        }
      }

      const label = formatEntityLabel(
        cand.system,
        cand.id,
        config.nameFormat,
        targetSide,
      );
      const summary =
        cand.system === 'bone'
          ? BONES_BY_ID[cand.id]?.anatomicalLocation ?? ''
          : cand.system === 'muscle'
            ? MUSCLES_BY_ID[cand.id]?.summary ?? ''
            : cand.system === 'joint'
              ? JOINTS_BY_ID[cand.id]?.stabilizedMotion ?? ''
              : NERVES_BY_ID[cand.id]?.courseSummary ?? '';

      questions.push({
        id: `q_${questions.length}_${cand.system}_${cand.id}`,
        system: cand.system,
        targetId: cand.id,
        targetSide,
        promptText:
          config.mode === 'find_on_3d'
            ? label
            : `Vurgulanan ${getQuizSystemBadge(cand.system).toLocaleLowerCase('tr-TR')} yapısı hangisidir?`,
        correctOptionId: cand.id,
        options:
          config.mode === 'identify_from_3d'
            ? buildIdentifyOptions(cand.system, cand.id, config.nameFormat)
            : [],
        reinforcementText: `${formatEntityLabel(cand.system, cand.id, 'both', targetSide)} — ${firstSentence(summary, 115)}`,
      });
    }

    if (questions.length === 0) return false;

    const savedLabSnapshot: SavedLabSnapshot = get().savedLabSnapshot ?? {
      showSkeleton: viewer.showSkeleton,
      skeletonOpacity: viewer.skeletonOpacity,
      showMuscles: viewer.showMuscles,
      musclesOpacity: viewer.musclesOpacity,
      showFascia: viewer.showFascia,
      showJoints: viewer.showJoints,
      jointsOpacity: viewer.jointsOpacity,
      showNerves: viewer.showNerves,
      nervesOpacity: viewer.nervesOpacity,
      showInsertions: viewer.showInsertions,
      activeRegionFocus: viewer.activeRegionFocus,
    };

    prepareSceneForQuestion(questions[0], config.mode);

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
      savedLabSnapshot,
    });

    return true;
  },

  submit3DAnswer: (system, meshName, entityId, side, partLabel) => {
    const state = get();
    if (
      state.stage !== 'active' ||
      state.config.mode !== 'find_on_3d' ||
      state.currentAnswer !== null
    ) {
      return;
    }

    const question = state.questions[state.currentIndex];
    if (!question || system !== question.system) return;

    const progress = useProgressStore.getState();
    const viewer = useViewerStore.getState();

    const isSameEntity =
      system === 'bone'
        ? doesBoneIdMatchSelection(entityId, question.targetId)
        : entityId === question.targetId;
    const isSideRequired = question.targetSide !== null;
    const isCorrectSide = !isSideRequired || side === question.targetSide;

    if (isSameEntity && isCorrectSide) {
      if (system === 'bone') progress.clearBoneWrong(question.targetId);
      useStudyStore.getState().recordCorrect(question.targetId);
      const record: QuizAnswerRecord = {
        question,
        status: 'correct',
        pickedOptionId: entityId,
        pickedMeshName: meshName,
        pickedSide: side,
        pickedPartLabel: partLabel,
        feedbackTitle: 'Doğru!',
        feedbackDetail: question.reinforcementText,
      };
      set({ currentAnswer: record, quizHideMode: false });
      return;
    }

    if (system === 'bone') progress.markBoneWrong(question.targetId);
    viewer.requestQuizFocus(question.system, question.targetId, question.targetSide);

    const targetLabel = formatEntityLabel(
      question.system,
      question.targetId,
      state.config.nameFormat,
      question.targetSide,
    );

    if (isSameEntity && isSideRequired && !isCorrectSide) {
      const pickedSideTr = side === 'left' ? 'Sol' : side === 'right' ? 'Sağ' : 'Orta hat';
      const wantedSideTr = question.targetSide === 'left' ? 'Sol' : 'Sağ';
      const record: QuizAnswerRecord = {
        question,
        status: 'wrong',
        pickedOptionId: entityId,
        pickedMeshName: meshName,
        pickedSide: side,
        pickedPartLabel: partLabel,
        feedbackTitle: 'Doğru yapı ama yanlış taraf!',
        feedbackDetail: `${pickedSideTr} tarafı seçtiniz, istenen: ${wantedSideTr}.`,
      };
      set({ currentAnswer: record, quizHideMode: false });
      return;
    }

    const pickedLabel = entityId
      ? formatEntityLabel(
          system,
          entityId,
          state.config.nameFormat,
          side === 'left' || side === 'right' ? side : null,
        )
      : partLabel || meshName;

    const record: QuizAnswerRecord = {
      question,
      status: 'wrong',
      pickedOptionId: entityId,
      pickedMeshName: meshName,
      pickedSide: side,
      pickedPartLabel: partLabel,
      feedbackTitle: 'Yanlış Seçim',
      feedbackDetail: `Seçtiğiniz: ${pickedLabel} — Doğru cevap: ${targetLabel}`,
    };
    set({ currentAnswer: record, quizHideMode: false });
  },

  submitOptionAnswer: (pickedOptionId) => {
    const state = get();
    if (
      state.stage !== 'active' ||
      state.config.mode === 'find_on_3d' ||
      state.currentAnswer !== null
    ) {
      return;
    }

    const question = state.questions[state.currentIndex];
    if (!question) return;

    const progress = useProgressStore.getState();
    const isCorrect = pickedOptionId === question.correctOptionId;
    const correctOption = question.options.find(
      (o) => o.id === question.correctOptionId,
    );

    if (isCorrect) {
      if (question.system === 'bone') progress.clearBoneWrong(question.targetId);
      useStudyStore.getState().recordCorrect(question.targetId);
      const record: QuizAnswerRecord = {
        question,
        status: 'correct',
        pickedOptionId,
        pickedMeshName: null,
        pickedSide: null,
        pickedPartLabel: null,
        feedbackTitle: 'Doğru!',
        feedbackDetail: question.reinforcementText,
      };
      set({ currentAnswer: record, quizHideMode: false });
      return;
    }

    if (question.system === 'bone') progress.markBoneWrong(question.targetId);
    useStudyStore.getState().recordMistake(question.targetId, 'quiz');
    const record: QuizAnswerRecord = {
      question,
      status: 'wrong',
      pickedOptionId,
      pickedMeshName: null,
      pickedSide: null,
      pickedPartLabel: null,
      feedbackTitle: 'Yanlış Cevap',
      feedbackDetail: `Doğru cevap: ${correctOption?.label ?? question.reinforcementText}`,
    };
    set({ currentAnswer: record, quizHideMode: false });
  },

  revealAnswer: () => {
    const state = get();
    if (state.stage !== 'active' || state.currentAnswer !== null) return;
    const question = state.questions[state.currentIndex];
    if (!question) return;

    const progress = useProgressStore.getState();
    const viewer = useViewerStore.getState();
    if (question.system === 'bone') progress.markBoneWrong(question.targetId);
    useStudyStore.getState().recordMistake(question.targetId, 'quiz');
    viewer.requestQuizFocus(question.system, question.targetId, question.targetSide);

    const correctOption = question.options.find(
      (o) => o.id === question.correctOptionId,
    );
    const record: QuizAnswerRecord = {
      question,
      status: 'timeout',
      pickedOptionId: null,
      pickedMeshName: null,
      pickedSide: null,
      pickedPartLabel: null,
      feedbackTitle: 'Doğru Yapı Gösterildi',
      feedbackDetail:
        correctOption?.label
          ? `Doğru cevap: ${correctOption.label}`
          : question.reinforcementText,
    };
    set({ currentAnswer: record, quizHideMode: false });
  },

  submitTimeout: () => {
    const state = get();
    if (state.stage !== 'active' || state.currentAnswer !== null) return;
    const question = state.questions[state.currentIndex];
    if (!question) return;

    const progress = useProgressStore.getState();
    const viewer = useViewerStore.getState();
    if (question.system === 'bone') progress.markBoneWrong(question.targetId);
    useStudyStore.getState().recordMistake(question.targetId, 'quiz');
    viewer.requestQuizFocus(question.system, question.targetId, question.targetSide);

    const correctOption = question.options.find(
      (o) => o.id === question.correctOptionId,
    );
    const record: QuizAnswerRecord = {
      question,
      status: 'timeout',
      pickedOptionId: null,
      pickedMeshName: null,
      pickedSide: null,
      pickedPartLabel: null,
      feedbackTitle: 'Süre Doldu',
      feedbackDetail:
        correctOption?.label
          ? `Doğru cevap: ${correctOption.label}`
          : question.reinforcementText,
    };
    set({ currentAnswer: record, quizHideMode: false });
  },

  nextQuestion: () => {
    const state = get();
    if (state.stage !== 'active' || !state.currentAnswer) return;

    const nextHistory = [...state.history, state.currentAnswer];
    const nextIdx = state.currentIndex + 1;

    if (nextIdx >= state.questions.length) {
      const correctCount = nextHistory.filter((r) => r.status === 'correct').length;
      useProgressStore
        .getState()
        .recordCompletedQuiz(correctCount, nextHistory.length, state.config.system);

      set({
        stage: 'summary',
        history: nextHistory,
        currentAnswer: null,
        finishedAtMs: Date.now(),
        quizHideMode: false,
      });
      return;
    }

    const nextQ = state.questions[nextIdx];
    prepareSceneForQuestion(nextQ, state.config.mode);

    set({
      currentIndex: nextIdx,
      currentAnswer: null,
      history: nextHistory,
      quizHideMode: false,
    });
  },

  toggleQuizHideMode: () =>
    set((state) => ({ quizHideMode: !state.quizHideMode })),
}));
