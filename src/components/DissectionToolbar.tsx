import { useEffect, useState } from 'react';
import {
  Bone,
  Bookmark,
  CheckSquare,
  Crosshair,
  EyeOff,
  Layers,
  RotateCcw,
  Undo2,
} from 'lucide-react';
import { useViewerStore } from '../store/useViewerStore';
import { useQuizStore } from '../store/useQuizStore';
import { useAITeacherStore } from '../store/useAITeacherStore';
import { useStudyStore } from '../store/useStudyStore';

function getActiveTargetIds(): string[] {
  const s = useViewerStore.getState();
  if (s.selectedIds.length > 0) return s.selectedIds;
  if (s.selectedSystem === 'bone' && s.selectedBoneId) return [s.selectedBoneId];
  if (
    (s.selectedSystem === 'muscle' || s.selectedSystem === 'insertion') &&
    s.selectedMuscleId
  ) {
    return [s.selectedMuscleId];
  }
  if (s.selectedSystem === 'joint' && s.selectedJointId) return [s.selectedJointId];
  if (s.selectedSystem === 'nerve' && s.selectedNerveId) return [s.selectedNerveId];
  return [];
}

interface DissectionToolbarProps {
  /** Mobil/dikey tablette Bottom Sheet açıkken çakışmayı önlemek için gizle */
  hiddenBySheet?: boolean;
}

export function DissectionToolbar({
  hiddenBySheet = false,
}: DissectionToolbarProps) {
  const selectedSystem = useViewerStore((s) => s.selectedSystem);
  const selectedBoneId = useViewerStore((s) => s.selectedBoneId);
  const selectedMuscleId = useViewerStore((s) => s.selectedMuscleId);
  const selectedJointId = useViewerStore((s) => s.selectedJointId);
  const selectedNerveId = useViewerStore((s) => s.selectedNerveId);

  const hiddenIds = useViewerStore((s) => s.hiddenIds);
  const fadedIds = useViewerStore((s) => s.fadedIds);
  const isolatedIds = useViewerStore((s) => s.isolatedIds);
  const keepSkeletonOnIsolate = useViewerStore((s) => s.keepSkeletonOnIsolate);
  const multiSelectMode = useViewerStore((s) => s.multiSelectMode);
  const selectedIds = useViewerStore((s) => s.selectedIds);
  const musclePeelLevel = useViewerStore((s) => s.musclePeelLevel);
  const dissectionHistory = useViewerStore((s) => s.dissectionHistory);

  const hideDissectionIds = useViewerStore((s) => s.hideDissectionIds);
  const fadeDissectionIds = useViewerStore((s) => s.fadeDissectionIds);
  const isolateDissectionIds = useViewerStore((s) => s.isolateDissectionIds);
  const clearIsolation = useViewerStore((s) => s.clearIsolation);
  const toggleKeepSkeletonOnIsolate = useViewerStore(
    (s) => s.toggleKeepSkeletonOnIsolate,
  );
  const toggleMultiSelectMode = useViewerStore((s) => s.toggleMultiSelectMode);
  const undoDissection = useViewerStore((s) => s.undoDissection);
  const resetDissection = useViewerStore((s) => s.resetDissection);

  const quizStage = useQuizStore((s) => s.stage);
  const oralExamActive = useAITeacherStore((s) => s.oralExam.active);
  const bellExamStage = useStudyStore((s) => s.bellExam.stage);
  const saveCurrentView = useStudyStore((s) => s.saveCurrentView);
  const [savedToast, setSavedToast] = useState(false);

  const isSuspended =
    quizStage === 'active' || oralExamActive || bellExamStage === 'active';

  const hasSingleSelection = Boolean(
    (selectedSystem === 'bone' && selectedBoneId) ||
      ((selectedSystem === 'muscle' || selectedSystem === 'insertion') &&
        selectedMuscleId) ||
      (selectedSystem === 'joint' && selectedJointId) ||
      (selectedSystem === 'nerve' && selectedNerveId),
  );
  const hasSelection = hasSingleSelection || selectedIds.length > 0;
  const hasActiveDissection =
    hiddenIds.length > 0 ||
    fadedIds.length > 0 ||
    isolatedIds !== null ||
    musclePeelLevel > 0;

  // Masaüstü klavye kısayolları: H (Gizle), F (Soldur), I (İzole), Ctrl/Cmd+Z (Geri Al)
  useEffect(() => {
    if (isSuspended) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || target?.isContentEditable) {
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        if (useViewerStore.getState().dissectionHistory.length > 0) {
          e.preventDefault();
          undoDissection();
        }
        return;
      }

      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const key = e.key.toLowerCase();
      const ids = getActiveTargetIds();

      if (key === 'h' && ids.length > 0) {
        e.preventDefault();
        hideDissectionIds(ids);
      } else if (key === 'f' && ids.length > 0) {
        e.preventDefault();
        fadeDissectionIds(ids);
      } else if (key === 'i') {
        if (useViewerStore.getState().isolatedIds !== null) {
          e.preventDefault();
          clearIsolation();
        } else if (ids.length > 0) {
          e.preventDefault();
          isolateDissectionIds(ids);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    isSuspended,
    hideDissectionIds,
    fadeDissectionIds,
    isolateDissectionIds,
    clearIsolation,
    undoDissection,
  ]);

  if (isSuspended || hiddenBySheet || (!hasSelection && !hasActiveDissection)) {
    return null;
  }

  const targetIds = getActiveTargetIds();
  const isIsoActive = isolatedIds !== null;

  return (
    <div
      role="toolbar"
      aria-label="Diseksiyon araç çubuğu"
      className="pointer-events-auto flex max-w-[calc(100vw-16px)] flex-wrap items-center justify-center gap-1 rounded-2xl border border-white/12 bg-slate-950/90 px-2 py-1.5 text-slate-100 shadow-2xl backdrop-blur-xl sm:flex-nowrap sm:gap-1.5 sm:px-2.5"
    >
      <button
        type="button"
        disabled={targetIds.length === 0}
        onClick={() => hideDissectionIds(targetIds)}
        title="Seçili yapıları gizle (H)"
        className="inline-flex h-8 items-center gap-1 rounded-xl border border-white/10 bg-slate-900 px-2 text-[11px] font-medium text-amber-200 transition-colors hover:bg-slate-800 disabled:opacity-40"
      >
        <EyeOff className="h-3.5 w-3.5 shrink-0 text-amber-400" />
        <span>Gizle</span>
        <kbd className="hidden rounded bg-slate-800 px-1 text-[9px] text-slate-400 lg:inline">
          H
        </kbd>
      </button>

      <button
        type="button"
        disabled={targetIds.length === 0}
        onClick={() => fadeDissectionIds(targetIds)}
        title="Seçili yapıyı X-Ray cam yap (altındaki derin yapıya tıklanabilir) (F)"
        className="inline-flex h-8 items-center gap-1 rounded-xl border border-white/10 bg-slate-900 px-2 text-[11px] font-medium text-cyan-200 transition-colors hover:bg-slate-800 disabled:opacity-40"
      >
        <Layers className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
        <span>Soldur</span>
        <kbd className="hidden rounded bg-slate-800 px-1 text-[9px] text-slate-400 lg:inline">
          F
        </kbd>
      </button>

      <button
        type="button"
        disabled={!isIsoActive && targetIds.length === 0}
        onClick={() =>
          isIsoActive ? clearIsolation() : isolateDissectionIds(targetIds)
        }
        aria-pressed={isIsoActive}
        title="Yalnızca seçili yapıları bırak (I)"
        className={`inline-flex h-8 items-center gap-1 rounded-xl border px-2 text-[11px] font-semibold transition-colors disabled:opacity-40 ${
          isIsoActive
            ? 'border-sky-400/70 bg-sky-500/25 text-sky-100'
            : 'border-white/10 bg-slate-900 text-sky-200 hover:bg-slate-800'
        }`}
      >
        <Crosshair className="h-3.5 w-3.5 shrink-0" />
        <span>{isIsoActive ? 'İzole Kapat' : 'İzole Et'}</span>
        <kbd className="hidden rounded bg-slate-800 px-1 text-[9px] text-slate-400 lg:inline">
          I
        </kbd>
      </button>

      {isIsoActive && (
        <button
          type="button"
          onClick={toggleKeepSkeletonOnIsolate}
          aria-pressed={keepSkeletonOnIsolate}
          title="İzole modda kemikleri %16 hayalet referans olarak tut"
          className={`inline-flex h-8 items-center gap-1 rounded-xl border px-2 text-[10.5px] font-medium transition-colors ${
            keepSkeletonOnIsolate
              ? 'border-teal-400/55 bg-teal-500/18 text-teal-100'
              : 'border-white/10 bg-slate-900 text-slate-400 hover:text-slate-200'
          }`}
        >
          <Bone className="h-3.5 w-3.5 shrink-0" />
          <span className="hidden sm:inline">İskelet Ref.</span>
        </button>
      )}

      <button
        type="button"
        onClick={toggleMultiSelectMode}
        aria-pressed={multiSelectMode}
        title="Çoklu Seçim (veya masaüstünde Ctrl/Cmd + Tık)"
        className={`inline-flex h-8 items-center gap-1 rounded-xl border px-2 text-[11px] font-medium transition-colors ${
          multiSelectMode || selectedIds.length > 0
            ? 'border-indigo-400/60 bg-indigo-500/20 text-indigo-100'
            : 'border-white/10 bg-slate-900 text-slate-300 hover:bg-slate-800'
        }`}
      >
        <CheckSquare className="h-3.5 w-3.5 shrink-0" />
        <span className="hidden sm:inline">Çoklu Seç</span>
        {selectedIds.length > 0 && (
          <span className="rounded-full bg-indigo-400 px-1.5 text-[10px] font-bold text-slate-950">
            {selectedIds.length}
          </span>
        )}
      </button>

      {dissectionHistory.length > 0 && (
        <button
          type="button"
          onClick={undoDissection}
          title="Son diseksiyon adımını geri al (Ctrl+Z)"
          className="inline-flex h-8 items-center gap-1 rounded-xl border border-white/10 bg-slate-900 px-2 text-[11px] font-medium text-slate-200 transition-colors hover:bg-slate-800"
        >
          <Undo2 className="h-3.5 w-3.5 shrink-0 text-sky-300" />
          <span className="hidden md:inline">Geri Al</span>
          <span className="rounded-full bg-slate-800 px-1.5 text-[10px] font-semibold text-slate-300">
            {dissectionHistory.length}
          </span>
        </button>
      )}

      {hasActiveDissection && (
        <button
          type="button"
          onClick={resetDissection}
          title="Tüm diseksiyon işlemlerini sıfırla"
          className="inline-flex h-8 items-center gap-1 rounded-xl border border-rose-500/35 bg-rose-950/35 px-2 text-[11px] font-medium text-rose-200 transition-colors hover:bg-rose-900/50"
        >
          <RotateCcw className="h-3.5 w-3.5 shrink-0" />
          <span>Sıfırla</span>
        </button>
      )}

      <button
        type="button"
        onClick={() => {
          const defaultName =
            useViewerStore.getState().activeClinicalMode?.label ||
            useViewerStore.getState().selectedPartLabel ||
            `Görünüm ${new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}`;
          saveCurrentView(defaultName);
          setSavedToast(true);
          window.setTimeout(() => setSavedToast(false), 1600);
        }}
        title="Bu diseksiyon ve kesit görünümünü kaydet"
        className={`inline-flex h-8 items-center gap-1 rounded-xl border px-2 text-[11px] font-medium transition-colors ${
          savedToast
            ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-100'
            : 'border-white/10 bg-slate-900 text-violet-200 hover:bg-slate-800'
        }`}
      >
        <Bookmark className="h-3.5 w-3.5 shrink-0" />
        <span className="hidden sm:inline">{savedToast ? 'Kaydedildi' : 'Kaydet'}</span>
      </button>
    </div>
  );
}
