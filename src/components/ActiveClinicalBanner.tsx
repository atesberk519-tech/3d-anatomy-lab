import { Activity, Bone, Compass, X, Zap } from 'lucide-react';
import { useViewerStore } from '../store/useViewerStore';
import { useQuizStore } from '../store/useQuizStore';
import { useAITeacherStore } from '../store/useAITeacherStore';
import { useStudyStore } from '../store/useStudyStore';

export function ActiveClinicalBanner() {
  const activeClinicalMode = useViewerStore((s) => s.activeClinicalMode);
  const clearClinicalMode = useViewerStore((s) => s.clearClinicalMode);
  const quizStage = useQuizStore((s) => s.stage);
  const oralExamActive = useAITeacherStore((s) => s.oralExam.active);
  const bellExamStage = useStudyStore((s) => s.bellExam.stage);

  if (
    !activeClinicalMode ||
    quizStage === 'active' ||
    oralExamActive ||
    bellExamStage === 'active'
  ) {
    return null;
  }

  const icon =
    activeClinicalMode.type === 'movement' ? (
      <Activity className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
    ) : activeClinicalMode.type === 'topographic' ? (
      <Compass className="h-3.5 w-3.5 shrink-0 text-amber-300" />
    ) : activeClinicalMode.type === 'bone_io' ? (
      <Bone className="h-3.5 w-3.5 shrink-0 text-sky-300" />
    ) : (
      <Zap className="h-3.5 w-3.5 shrink-0 text-amber-300" />
    );

  const countSuffix =
    typeof activeClinicalMode.count === 'number'
      ? activeClinicalMode.type === 'movement'
        ? ` (${activeClinicalMode.count} kas)`
        : ` (${activeClinicalMode.count})`
      : '';

  return (
    <div className="pointer-events-auto inline-flex max-w-[calc(100vw-24px)] items-center gap-2 rounded-full border border-amber-400/35 bg-slate-950/92 px-3 py-1.5 text-[11px] font-medium text-slate-100 shadow-xl backdrop-blur-md">
      {icon}
      <span className="truncate">
        {activeClinicalMode.label}
        <span className="text-slate-400">{countSuffix}</span>
      </span>
      <button
        type="button"
        onClick={() => clearClinicalMode(true)}
        aria-label="Klinik modu kapat"
        className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-800 text-slate-300 transition-colors hover:bg-slate-700 hover:text-white"
      >
        <X className="h-3 w-3" />
      </button>
    </div>
  );
}
