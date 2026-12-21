import { useCallback } from 'react';
import {
  buildStructureDataById,
  pickOralExamTargets,
} from '../utils/aiContextBuilder';
import type { AIEntitySystem, OralExamTarget } from '../utils/aiContextBuilder';
import { useAITeacherStore } from '../store/useAITeacherStore';
import { useViewerStore } from '../store/useViewerStore';
import { useStudyStore } from '../store/useStudyStore';
import { speakTurkishText, stopTurkishSpeech } from '../utils/turkishSpeech';

interface OralExamApiResponse {
  text?: string;
  error?: string;
  code?: string;
}

function ensureSystemLayerVisible(system: AIEntitySystem): void {
  const vs = useViewerStore.getState();
  if (system === 'bone' && !vs.showSkeleton) {
    vs.setShowSkeleton(true);
  } else if (system === 'muscle' && !vs.showMuscles) {
    vs.setShowMuscles(true);
  } else if (system === 'joint' && !vs.showJoints) {
    vs.setShowJoints(true);
  } else if (system === 'nerve' && !vs.showNerves) {
    vs.setShowNerves(true);
  }
}

async function fetchOralExamJson(
  payload: Record<string, unknown>,
): Promise<OralExamApiResponse> {
  const res = await fetch('/api/ai-teacher', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = (await res.json().catch(() => ({}))) as OralExamApiResponse;
  if (!res.ok) {
    return {
      error: data.error || `AI servisi hatası (HTTP ${res.status}).`,
      code: data.code || 'UPSTREAM_ERROR',
    };
  }
  return data;
}

function buildFallbackPrompt(target: OralExamTarget): string {
  const d = target.data;
  if (d.clinical) {
    return `3D modelde şu klinik bilgiyle ilişkili ${d.system?.toLowerCase() ?? 'yapıyı'} bulup tıkla: ${d.clinical}`;
  }
  if (d.function) {
    return `3D modelde görevi "${d.function}" olan yapıyı bulup tıkla.`;
  }
  return `3D modelde ${d.region ?? 'ilgili'} bölgedeki hedef ${d.system?.toLowerCase() ?? 'yapıyı'} bulup tıkla.`;
}

/**
 * 3D Sözlü Yoklama modunda SceneInteraction içinden çağrılan merkezi tıklama işleyicisi.
 * Kullanıcı tıkladığında normal bilgi kartı açılmaz (spoiler koruması);
 * hedefle (system + id, sağ/sol fark etmeksizin) karşılaştırılıp anlık geri bildirim verilir.
 */
export async function handleOralExamSceneClick(
  clickedSystem: AIEntitySystem,
  clickedId: string | null,
  clickedMeshName: string,
): Promise<void> {
  const aiState = useAITeacherStore.getState();
  const exam = aiState.oralExam;
  if (!exam.active || exam.status !== 'waiting_click') return;

  const target = exam.questions[exam.currentIndex];
  if (!target) return;

  // Doğru mu? Sağ/sol taraf fark etmeksizin (system, id) eşleşmesi kabul edilir
  const isCorrect =
    clickedId !== null &&
    clickedSystem === target.system &&
    clickedId === target.id;

  if (isCorrect) {
    stopTurkishSpeech();
    useStudyStore.getState().recordCorrect(target.id);
    const nextScore = exam.score + 1;
    const feedback = `Tam isabet, ${target.data.nameTr}! ${
      target.data.nameLa ? `(${target.data.nameLa}) ` : ''
    }${target.data.clinical ? target.data.clinical.split('. ')[0] + '.' : ''}`.trim();

    aiState.updateOralExam({
      status: 'answered_correct',
      score: nextScore,
      feedbackText: feedback,
    });

    // Doğru bulunduktan sonra hedefi 3D'de vurgula ve kamerayı odakla
    useViewerStore.getState().selectUniversalEntity({
      kind: target.system,
      id: target.id,
    });

    if (aiState.autoSpeak) {
      speakTurkishText(feedback);
    }
    return;
  }

  // Yanlış tıklama: deneme hakkını azalt, kısa kırmızı geri bildirim ver
  const attemptsLeft = Math.max(0, exam.attemptsLeft - 1);
  const attemptUsed = exam.maxAttempts - attemptsLeft;
  const clickedData = clickedId
    ? buildStructureDataById(clickedSystem, clickedId, null) ?? {
        nameTr: clickedMeshName,
        system: clickedSystem,
      }
    : { nameTr: clickedMeshName, system: clickedSystem };

  if (attemptsLeft === 0) {
    useStudyStore.getState().recordMistake(target.id, 'oral');
    const revealText = `3 deneme hakkın bitti. Aradığımız yapı: ${target.data.nameTr}${
      target.data.nameLa ? ` (${target.data.nameLa})` : ''
    }. ${target.data.summary ? target.data.summary.split('. ')[0] + '.' : ''}`.trim();

    const alreadyMissed = exam.missedItems.some(
      (m) => m.system === target.system && m.id === target.id,
    );
    aiState.updateOralExam({
      status: 'revealed',
      attemptsLeft: 0,
      feedbackText: revealText,
      lastWrongMeshName: clickedMeshName,
      lastWrongSeq: exam.lastWrongSeq + 1,
      missedItems: alreadyMissed
        ? exam.missedItems
        : [
            ...exam.missedItems,
            {
              system: target.system,
              id: target.id,
              nameTr: target.data.nameTr ?? target.id,
              nameLa: target.data.nameLa ?? '',
            },
          ],
    });

    useViewerStore.getState().selectUniversalEntity({
      kind: target.system,
      id: target.id,
    });

    if (aiState.autoSpeak) {
      speakTurkishText(revealText);
    }
    return;
  }

  // Hâlâ deneme hakkı var: AI'dan tam olarak nereye tıkladığını belirten ipucu iste
  aiState.updateOralExam({
    status: 'loading_feedback',
    attemptsLeft,
    lastWrongMeshName: clickedMeshName,
    lastWrongSeq: exam.lastWrongSeq + 1,
    feedbackText: '',
  });

  try {
    const resp = await fetchOralExamJson({
      mode: 'quiz_feedback',
      targetData: target.data,
      clickedData,
      attempt: attemptUsed,
      maxAttempts: exam.maxAttempts,
    });

    const stillActive = useAITeacherStore.getState().oralExam.active;
    if (!stillActive) return;

    const hint =
      resp.text?.trim() ||
      `Şu an ${clickedData.nameTr ?? clickedMeshName} yapısına tıkladın. Kalan deneme: ${attemptsLeft}.`;

    useAITeacherStore.getState().updateOralExam({
      status: 'waiting_click',
      feedbackText: hint,
    });

    if (useAITeacherStore.getState().autoSpeak) {
      speakTurkishText(hint);
    }
  } catch {
    const fallback = `Şu an ${clickedData.nameTr ?? clickedMeshName} yapısına tıkladın. Kalan deneme: ${attemptsLeft}.`;
    useAITeacherStore.getState().updateOralExam({
      status: 'waiting_click',
      feedbackText: fallback,
    });
  }
}

export function useOralExam() {
  const oralExam = useAITeacherStore((s) => s.oralExam);
  const updateOralExam = useAITeacherStore((s) => s.updateOralExam);
  const resetOralExam = useAITeacherStore((s) => s.resetOralExam);
  const setCollapsed = useAITeacherStore((s) => s.setCollapsed);
  const setError = useAITeacherStore((s) => s.setError);

  const loadQuestionAtIndex = useCallback(
    async (questions: OralExamTarget[], index: number) => {
      const target = questions[index];
      if (!target) {
        updateOralExam({ status: 'summary' });
        return;
      }

      stopTurkishSpeech();
      // Hedef yapının katmanı kapalıysa otomatik aç
      ensureSystemLayerVisible(target.system);
      // Önceki sorudan kalan seçimi temizle ki normal detay kartı spoiler vermesin
      useViewerStore.getState().clearSelection();

      updateOralExam({
        active: true,
        status: 'loading_question',
        questions,
        currentIndex: index,
        attemptsLeft: 3,
        maxAttempts: 3,
        promptText: '',
        feedbackText: '',
      });

      try {
        const resp = await fetchOralExamJson({
          mode: 'quiz_question',
          targetData: target.data,
        });

        const cur = useAITeacherStore.getState().oralExam;
        if (!cur.active || cur.currentIndex !== index) return;

        if (resp.error && !resp.text) {
          setError(resp.error, resp.code ?? null);
          const fallback = buildFallbackPrompt(target);
          updateOralExam({
            status: 'waiting_click',
            promptText: fallback,
          });
          return;
        }

        const prompt = resp.text?.trim() || buildFallbackPrompt(target);
        updateOralExam({
          status: 'waiting_click',
          promptText: prompt,
        });

        if (useAITeacherStore.getState().autoSpeak) {
          speakTurkishText(prompt);
        }
      } catch {
        const fallback = buildFallbackPrompt(target);
        updateOralExam({
          status: 'waiting_click',
          promptText: fallback,
        });
      }
    },
    [setError, updateOralExam],
  );

  const startOralExam = useCallback(() => {
    const targets = pickOralExamTargets(5);
    if (targets.length === 0) return;

    const studyState = useStudyStore.getState();
    if (studyState.bellExam.stage === 'active') {
      studyState.closeBellExam(false);
    }
    const vs = useViewerStore.getState();
    vs.setClippingEnabled(false);
    vs.clearClinicalMode(true);
    setCollapsed(false);
    setError(null, null);
    updateOralExam({
      active: true,
      score: 0,
      missedItems: [],
      lastWrongMeshName: null,
    });
    void loadQuestionAtIndex(targets, 0);
  }, [loadQuestionAtIndex, setCollapsed, setError, updateOralExam]);

  const revealCurrentQuestion = useCallback(() => {
    const cur = useAITeacherStore.getState().oralExam;
    const target = cur.questions[cur.currentIndex];
    if (!target) return;

    stopTurkishSpeech();
    const revealText = `Doğru yapı: ${target.data.nameTr}${
      target.data.nameLa ? ` (${target.data.nameLa})` : ''
    }. ${target.data.summary ? target.data.summary.split('. ')[0] + '.' : ''}`.trim();

    const alreadyMissed = cur.missedItems.some(
      (m) => m.system === target.system && m.id === target.id,
    );
    updateOralExam({
      status: 'revealed',
      feedbackText: revealText,
      missedItems: alreadyMissed
        ? cur.missedItems
        : [
            ...cur.missedItems,
            {
              system: target.system,
              id: target.id,
              nameTr: target.data.nameTr ?? target.id,
              nameLa: target.data.nameLa ?? '',
            },
          ],
    });

    useViewerStore.getState().selectUniversalEntity({
      kind: target.system,
      id: target.id,
    });
  }, [updateOralExam]);

  const nextOralQuestion = useCallback(() => {
    const cur = useAITeacherStore.getState().oralExam;
    const nextIdx = cur.currentIndex + 1;
    if (nextIdx >= cur.questions.length) {
      stopTurkishSpeech();
      updateOralExam({ status: 'summary' });
      return;
    }
    void loadQuestionAtIndex(cur.questions, nextIdx);
  }, [loadQuestionAtIndex, updateOralExam]);

  const finishOralExam = useCallback(() => {
    stopTurkishSpeech();
    resetOralExam();
  }, [resetOralExam]);

  return {
    oralExam,
    startOralExam,
    revealCurrentQuestion,
    nextOralQuestion,
    finishOralExam,
  };
}
