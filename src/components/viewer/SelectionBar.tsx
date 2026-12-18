import { useMemo } from 'react';
import { Crosshair, Eye, EyeOff, Focus, MapPin, Tag, X } from 'lucide-react';
import { BONES_BY_ID } from '../../data/bones';
import { MUSCLES_BY_ID } from '../../data/muscles';
import { AUXILIARY_STRUCTURES } from '../../data/meshMap';
import { getLandmarksForSelection } from '../../data/landmarks';
import { useViewerStore } from '../../store/useViewerStore';

export function SelectionBar() {
  const selectedSystem = useViewerStore((s) => s.selectedSystem);
  const selectedBoneId = useViewerStore((s) => s.selectedBoneId);
  const selectedMuscleId = useViewerStore((s) => s.selectedMuscleId);
  const selectedAuxiliaryId = useViewerStore((s) => s.selectedAuxiliaryId);
  const selectedMeshName = useViewerStore((s) => s.selectedMeshName);
  const selectedPartLabel = useViewerStore((s) => s.selectedPartLabel);
  const selectedSide = useViewerStore((s) => s.selectedSide);
  const isIsolated = useViewerStore((s) => s.isIsolated);
  const show3DLabel = useViewerStore((s) => s.show3DLabel);
  const showSelectedLandmarks = useViewerStore((s) => s.showSelectedLandmarks);
  const showAllLandmarkDetails = useViewerStore((s) => s.showAllLandmarkDetails);
  const landmarks = useViewerStore((s) => s.landmarks);
  const hiddenMeshNames = useViewerStore((s) => s.hiddenMeshNames);
  const modelStatus = useViewerStore((s) => s.modelStatus);
  const musclesStatus = useViewerStore((s) => s.musclesStatus);

  const toggleIsolation = useViewerStore((s) => s.toggleIsolation);
  const requestHideSelection = useViewerStore((s) => s.requestHideSelection);
  const reFocusSelected = useViewerStore((s) => s.reFocusSelected);
  const toggle3DLabel = useViewerStore((s) => s.toggle3DLabel);
  const toggleShowSelectedLandmarks = useViewerStore(
    (s) => s.toggleShowSelectedLandmarks,
  );
  const clearSelection = useViewerStore((s) => s.clearSelection);

  const boneLandmarkCount = useMemo(() => {
    if (selectedSystem !== 'bone' || landmarks.length === 0) return 0;
    return getLandmarksForSelection(landmarks, {
      selectedMeshName,
      selectedBoneId,
      selectedAuxiliaryId,
      hiddenMeshNames,
      keyOnly: !showAllLandmarkDetails,
    }).length;
  }, [
    selectedSystem,
    landmarks,
    selectedMeshName,
    selectedBoneId,
    selectedAuxiliaryId,
    hiddenMeshNames,
    showAllLandmarkDetails,
  ]);

  const hasSelection = Boolean(
    selectedBoneId ||
      selectedMuscleId ||
      selectedAuxiliaryId ||
      selectedMeshName,
  );
  if (!hasSelection) return null;

  const isMuscle = selectedSystem === 'muscle';
  const is3DReady = isMuscle
    ? musclesStatus === 'loaded'
    : modelStatus === 'loaded';
  const bone = !isMuscle && selectedBoneId ? BONES_BY_ID[selectedBoneId] : null;
  const muscle =
    isMuscle && selectedMuscleId ? MUSCLES_BY_ID[selectedMuscleId] : null;
  const aux =
    !isMuscle && selectedAuxiliaryId
      ? AUXILIARY_STRUCTURES[selectedAuxiliaryId]
      : null;

  const primaryTitle = muscle
    ? muscle.nameTr
    : bone
      ? bone.nameTr
      : aux
        ? aux.nameTr
        : selectedPartLabel || selectedMeshName || 'Seçili Yapı';

  const secondaryTitle = muscle
    ? muscle.nameLa
    : bone
      ? bone.nameLa
      : aux
        ? aux.nameLa
        : isMuscle
          ? 'Kas Sistemi Yapısı'
          : 'Eşleşmeyen 3D Mesh';

  const sideChip =
    selectedSide === 'left'
      ? 'Sol'
      : selectedSide === 'right'
        ? 'Sağ'
        : null;

  return (
    <div
      role="region"
      aria-label="Seçili yapı hızlı kontrolleri"
      className="pointer-events-auto flex max-w-full flex-wrap items-center justify-between gap-2 rounded-2xl border border-sky-500/35 bg-slate-950/90 px-3 py-1.5 text-slate-100 shadow-2xl backdrop-blur-md"
    >
      <div className="min-w-0 flex-1 sm:flex-initial">
        <div className="flex items-center gap-1.5">
          <span className="truncate text-xs font-semibold text-slate-100 sm:text-[13px]">
            {primaryTitle}
          </span>
          {sideChip && (
            <span className="shrink-0 rounded bg-sky-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-sky-200">
              {sideChip}
            </span>
          )}
        </div>
        <p className="truncate text-[11px] italic text-sky-300/85">
          {secondaryTitle}
          {selectedMeshName && selectedPartLabel && (
            <span className="not-italic text-slate-400">
              {' '}
              · {selectedPartLabel}
            </span>
          )}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          onClick={toggleIsolation}
          aria-pressed={isIsolated}
          title={
            isIsolated
              ? 'İzolasyonu kapat (tüm görünür iskeleti göster)'
              : 'Seçili yapıyı izole et (diğer kemikleri %9 hayalet yap)'
          }
          className={`inline-flex h-9 items-center gap-1 rounded-xl border px-2.5 text-xs font-medium transition-colors ${
            isIsolated
              ? 'border-sky-500 bg-sky-600 text-white'
              : 'border-slate-700/80 bg-slate-900 text-slate-200 hover:bg-slate-800'
          }`}
        >
          {isIsolated ? (
            <Eye className="h-3.5 w-3.5 shrink-0" />
          ) : (
            <Focus className="h-3.5 w-3.5 shrink-0" />
          )}
          <span className="hidden sm:inline">
            {isIsolated ? 'İzole Açık' : 'İzole Et'}
          </span>
        </button>

        {is3DReady && (
          <>
            <button
              type="button"
              onClick={requestHideSelection}
              title="Seçili parçayı gizle (arkasındaki yapıyı görmek için)"
              aria-label="Seçili yapıyı gizle"
              className="inline-flex h-9 items-center gap-1 rounded-xl border border-slate-700/80 bg-slate-900 px-2.5 text-xs font-medium text-amber-200 transition-colors hover:bg-slate-800 hover:text-amber-100"
            >
              <EyeOff className="h-3.5 w-3.5 shrink-0 text-amber-400" />
              <span className="hidden sm:inline">Gizle</span>
            </button>

            <button
              type="button"
              onClick={reFocusSelected}
              title="Kamerayı seçili yapıya odakla"
              aria-label="Odaklan"
              className="inline-flex h-9 items-center gap-1 rounded-xl border border-slate-700/80 bg-slate-900 px-2.5 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-800 hover:text-white"
            >
              <Crosshair className="h-3.5 w-3.5 shrink-0 text-sky-400" />
              <span className="hidden sm:inline">Odaklan</span>
            </button>

            {!isMuscle && boneLandmarkCount > 0 && (
              <button
                type="button"
                onClick={toggleShowSelectedLandmarks}
                aria-pressed={showSelectedLandmarks}
                title={
                  showSelectedLandmarks
                    ? 'Seçili kemiğin 3D çıkıntı pinlerini gizle'
                    : `Seçili kemiğin ${boneLandmarkCount} çıkıntı pinini göster`
                }
                aria-label={`3D çıkıntı pinleri (${boneLandmarkCount})`}
                className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-2.5 text-xs font-medium transition-colors ${
                  showSelectedLandmarks
                    ? 'border-sky-400/60 bg-sky-500/20 text-sky-100'
                    : 'border-slate-700/80 bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <MapPin className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                <span className="hidden lg:inline">Çıkıntılar</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold leading-none ${
                    showSelectedLandmarks
                      ? 'bg-sky-400 text-slate-950'
                      : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  {boneLandmarkCount}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={toggle3DLabel}
              aria-pressed={show3DLabel}
              title={show3DLabel ? '3D etiketi gizle' : '3D etiketi göster'}
              aria-label="3D etiket aç/kapa"
              className={`inline-flex h-9 items-center gap-1 rounded-xl border px-2 text-xs font-medium transition-colors ${
                show3DLabel
                  ? 'border-sky-500/40 bg-sky-500/15 text-sky-200'
                  : 'border-slate-700/80 bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`}
            >
              <Tag className="h-3.5 w-3.5 shrink-0" />
            </button>
          </>
        )}

        <button
          type="button"
          onClick={clearSelection}
          title="Seçimi temizle"
          aria-label="Seçimi temizle"
          className="inline-flex h-9 items-center gap-1 rounded-xl border border-slate-700/80 bg-slate-900 px-2 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
        >
          <X className="h-3.5 w-3.5 shrink-0" />
          <span className="hidden md:inline">Temizle</span>
        </button>
      </div>
    </div>
  );
}
