import { useMemo } from 'react';
import { Activity, Bone, Eye, Zap } from 'lucide-react';
import { BONES_BY_ID } from '../../data/bones';
import {
  getMusclesByBoneId,
  getMusclesByNerveId,
  getNervesByMuscleId,
} from '../../utils/anatomyRelations';
import { useViewerStore } from '../../store/useViewerStore';

interface ClinicalEntityActionsProps {
  system: 'bone' | 'muscle' | 'nerve' | null;
  id: string | null;
}

function classifyBoneAttachment(
  origo: string,
  insertio: string,
  boneNameTr: string,
  boneNameLa: string,
): 'Origo' | 'Insertio' | 'Origo & Insertio' | 'Tutunma' {
  const o = origo.toLowerCase();
  const i = insertio.toLowerCase();
  const tokens = [
    boneNameTr.toLowerCase().split(/[\s(/]+/)[0],
    boneNameLa.toLowerCase().replace(/^(os|ossa)\s+/, '').split(/[\s(/]+/)[0],
  ].filter((t) => t.length >= 4);

  const inOrigo = tokens.some((t) => o.includes(t));
  const inInsertio = tokens.some((t) => i.includes(t));
  if (inOrigo && inInsertio) return 'Origo & Insertio';
  if (inOrigo) return 'Origo';
  if (inInsertio) return 'Insertio';
  return 'Tutunma';
}

export function ClinicalEntityActions({
  system,
  id,
}: ClinicalEntityActionsProps) {
  const activeClinicalMode = useViewerStore((s) => s.activeClinicalMode);
  const hoveredPreviewMuscleId = useViewerStore((s) => s.hoveredPreviewMuscleId);
  const boneIoMatchedPatchCount = useViewerStore(
    (s) => s.boneIoMatchedPatchCount,
  );
  const isolateMuscleInnervation = useViewerStore(
    (s) => s.isolateMuscleInnervation,
  );
  const isolateNerveMuscles = useViewerStore((s) => s.isolateNerveMuscles);
  const toggleBoneIoMap = useViewerStore((s) => s.toggleBoneIoMap);
  const setHoveredPreviewMuscleId = useViewerStore(
    (s) => s.setHoveredPreviewMuscleId,
  );
  const selectNerveFromList = useViewerStore((s) => s.selectNerveFromList);
  const selectMuscleFromList = useViewerStore((s) => s.selectMuscleFromList);

  const muscleNerves = useMemo(
    () => (system === 'muscle' && id ? getNervesByMuscleId(id) : []),
    [system, id],
  );

  const nerveMuscles = useMemo(
    () => (system === 'nerve' && id ? getMusclesByNerveId(id) : []),
    [system, id],
  );

  const affectedMovements = useMemo(() => {
    if (system !== 'nerve' || nerveMuscles.length === 0) return [];
    const counts = new Map<string, number>();
    for (const m of nerveMuscles) {
      for (const mv of m.movements ?? []) {
        counts.set(mv, (counts.get(mv) ?? 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);
  }, [system, nerveMuscles]);

  const boneMuscles = useMemo(
    () => (system === 'bone' && id ? getMusclesByBoneId(id) : []),
    [system, id],
  );

  if (!system || !id) return null;

  // 1) KAS -> İnnervasyon Yolunu 3D'de Göster
  if (system === 'muscle' && muscleNerves.length > 0) {
    return (
      <div className="mt-2.5 space-y-1.5 rounded-xl border border-amber-400/25 bg-amber-500/8 p-2.5">
        <button
          type="button"
          onClick={() => isolateMuscleInnervation(id)}
          className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-amber-500/90 px-2.5 py-1.5 text-[11px] font-semibold text-slate-950 transition-colors hover:bg-amber-400"
        >
          <Zap className="h-3.5 w-3.5 shrink-0" />
          <span>İnnervasyon Yolunu 3D’de Göster</span>
        </button>
        <div className="flex flex-wrap gap-1">
          {muscleNerves.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => selectNerveFromList(n.id)}
              className="rounded-md border border-amber-400/40 bg-slate-900/90 px-2 py-0.5 text-[10px] font-medium text-amber-200 transition-colors hover:bg-amber-500/20"
            >
              {n.nameTr} ({n.spinalRoots})
            </button>
          ))}
        </div>
      </div>
    );
  }

  // 2) SİNİR -> Beslediği Kasları 3D'de Yak + Lezyon / Hasar Özeti
  if (system === 'nerve' && nerveMuscles.length > 0) {
    return (
      <div className="mt-2.5 space-y-2 rounded-xl border border-amber-400/25 bg-amber-500/8 p-2.5">
        <button
          type="button"
          onClick={() => isolateNerveMuscles(id)}
          className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-amber-500/90 px-2.5 py-1.5 text-[11px] font-semibold text-slate-950 transition-colors hover:bg-amber-400"
        >
          <Zap className="h-3.5 w-3.5 shrink-0" />
          <span>Beslediği Kasları 3D’de Yak ({nerveMuscles.length} kas)</span>
        </button>

        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wide text-amber-300">
            Lezyon / Hasar Özeti (Bu sinir etkilenirse)
          </p>
          {affectedMovements.length > 0 && (
            <div className="mt-1 flex flex-wrap gap-1">
              {affectedMovements.map(([mv, count]) => (
                <span
                  key={mv}
                  className="inline-flex items-center gap-1 rounded-md border border-rose-400/30 bg-rose-500/12 px-1.5 py-0.5 text-[10px] font-medium text-rose-200"
                >
                  <Activity className="h-2.5 w-2.5 shrink-0" />
                  <span>{mv}</span>
                  {count > 1 && <span className="opacity-70">×{count}</span>}
                </span>
              ))}
            </div>
          )}
          <div className="mt-1.5 flex max-h-24 flex-wrap gap-1 overflow-y-auto">
            {nerveMuscles.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => selectMuscleFromList(m.id)}
                className="rounded-md border border-white/10 bg-slate-900/85 px-1.5 py-0.5 text-[10px] text-slate-200 transition-colors hover:border-amber-400/50 hover:text-amber-200"
              >
                {m.nameTr}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // 3) KEMİK -> Bu Kemikteki Kas Tutunmaları & 3D Tutunma Haritası
  if (system === 'bone' && boneMuscles.length > 0) {
    const bone = BONES_BY_ID[id];
    const isIoActive =
      activeClinicalMode?.type === 'bone_io' &&
      activeClinicalMode.boneIoBoneId === id;

    return (
      <div className="mt-2.5 space-y-2 rounded-xl border border-sky-400/25 bg-sky-500/8 p-2.5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[10.5px] font-semibold text-sky-200">
            Bu Kemikteki Kas Tutunmaları ({boneMuscles.length} kas)
          </p>
          <button
            type="button"
            onClick={() => toggleBoneIoMap(id)}
            aria-pressed={isIoActive}
            className={`inline-flex shrink-0 items-center gap-1 rounded-lg border px-2 py-1 text-[10px] font-semibold transition-colors ${
              isIoActive
                ? 'border-sky-400 bg-sky-500 text-slate-950'
                : 'border-sky-400/40 bg-slate-900 text-sky-200 hover:bg-sky-500/20'
            }`}
          >
            <Bone className="h-3 w-3 shrink-0" />
            <span>3D Tutunma Haritası</span>
          </button>
        </div>

        {isIoActive && (
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-[10px] text-slate-300">
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-red-500" />
                Origo
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-blue-500" />
                Insertio
              </span>
            </div>
            {boneIoMatchedPatchCount === 0 && (
              <p className="rounded-md border border-amber-400/30 bg-amber-500/10 px-2 py-1 text-[10px] text-amber-200">
                Bu kemikte 3D tutunma yaması eşleşmedi — kas önizlemesi aktif.
              </p>
            )}
          </div>
        )}

        <div className="max-h-36 space-y-1 overflow-y-auto pr-0.5">
          {boneMuscles.map((m) => {
            const role = bone
              ? classifyBoneAttachment(
                  m.origo,
                  m.insertio,
                  bone.nameTr,
                  bone.nameLa,
                )
              : 'Tutunma';
            const badgeColor =
              role === 'Origo'
                ? 'border-red-400/40 bg-red-500/15 text-red-200'
                : role === 'Insertio'
                  ? 'border-blue-400/40 bg-blue-500/15 text-blue-200'
                  : 'border-white/15 bg-slate-800 text-slate-300';
            const isPreviewed = hoveredPreviewMuscleId === m.id;
            return (
              <div
                key={m.id}
                onMouseEnter={() => {
                  if (isIoActive) setHoveredPreviewMuscleId(m.id);
                }}
                onMouseLeave={() => {
                  if (isIoActive) setHoveredPreviewMuscleId(null);
                }}
                className={`flex items-center justify-between gap-1.5 rounded-lg border px-2 py-1 transition-colors ${
                  isPreviewed
                    ? 'border-orange-400/60 bg-orange-500/15'
                    : 'border-white/10 bg-slate-900/75 hover:border-sky-400/40'
                }`}
              >
                <button
                  type="button"
                  onClick={() => selectMuscleFromList(m.id)}
                  className="min-w-0 flex-1 truncate text-left text-[10.5px] font-medium text-slate-100 hover:text-sky-200"
                >
                  {m.nameTr}
                </button>
                <span
                  className={`shrink-0 rounded border px-1.5 py-0.5 text-[9.5px] font-semibold ${badgeColor}`}
                >
                  {role}
                </span>
                {isIoActive && (
                  <button
                    type="button"
                    aria-label={`${m.nameTr} önizle`}
                    title="3D'de Önizle"
                    onClick={() =>
                      setHoveredPreviewMuscleId(isPreviewed ? null : m.id)
                    }
                    className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                      isPreviewed
                        ? 'border-orange-400 bg-orange-500 text-slate-950'
                        : 'border-white/10 bg-slate-800 text-slate-300 hover:text-white'
                    }`}
                  >
                    <Eye className="h-3 w-3" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return null;
}
