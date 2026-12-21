import { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Crosshair,
  Eye,
  EyeOff,
  RotateCcw,
  Search,
} from 'lucide-react';
import { BONES_BY_ID, normalizeTurkishSearch } from '../../data/bones';
import { MUSCLES_BY_ID, MUSCLES_DATA } from '../../data/muscles';
import { NERVES_BY_ID } from '../../data/nerves';
import {
  getAnatomyHierarchyTree,
  getStructuresByCompartment,
} from '../../utils/anatomyRelations';
import type { AnatomyHierarchyNode } from '../../utils/anatomyRelations';
import { useViewerStore } from '../../store/useViewerStore';
import { ClippingControls } from '../viewer/ClippingControls';

const PEEL_LEVELS: Array<{ level: 0 | 1 | 2 | 3; label: string; desc: string }> = [
  { level: 0, label: 'Tümü (1–4)', desc: 'Tüm derinlikler' },
  { level: 1, label: 'Yüzeyeli Soy', desc: '2–4 görünür' },
  { level: 2, label: 'Ortayı Soy', desc: '3–4 görünür' },
  { level: 3, label: 'En Derin (4)', desc: 'Sadece katman 4' },
];

function getEntityLabel(id: string): string {
  return (
    MUSCLES_BY_ID[id]?.nameTr ??
    BONES_BY_ID[id]?.nameTr ??
    NERVES_BY_ID[id]?.nameTr ??
    id
  );
}

interface DissectionPanelProps {
  onSelectLeaf?: () => void;
}

export function DissectionPanel({ onSelectLeaf }: DissectionPanelProps) {
  const [treeFilter, setTreeFilter] = useState('');
  const [expandedPaths, setExpandedPaths] = useState<Set<string>>(
    () => new Set(['Üst Ekstremite', 'Alt Ekstremite', 'Gövde']),
  );

  const musclePeelLevel = useViewerStore((s) => s.musclePeelLevel);
  const hiddenIds = useViewerStore((s) => s.hiddenIds);
  const fadedIds = useViewerStore((s) => s.fadedIds);
  const setMusclePeelLevel = useViewerStore((s) => s.setMusclePeelLevel);
  const hideDissectionIds = useViewerStore((s) => s.hideDissectionIds);
  const isolateDissectionIds = useViewerStore((s) => s.isolateDissectionIds);
  const unhideStructure = useViewerStore((s) => s.unhideStructure);
  const unfadeStructure = useViewerStore((s) => s.unfadeStructure);
  const resetDissection = useViewerStore((s) => s.resetDissection);
  const setShowMuscles = useViewerStore((s) => s.setShowMuscles);
  const setShowNerves = useViewerStore((s) => s.setShowNerves);
  const selectUniversalEntity = useViewerStore((s) => s.selectUniversalEntity);

  const visibleMusclesCount = useMemo(
    () =>
      MUSCLES_DATA.filter(
        (m) =>
          !hiddenIds.includes(m.id) &&
          (musclePeelLevel === 0 || (m.depthLayer ?? 1) > musclePeelLevel),
      ).length,
    [hiddenIds, musclePeelLevel],
  );

  const hierarchyTree = useMemo(() => getAnatomyHierarchyTree(), []);

  const toggleExpand = (path: string) => {
    setExpandedPaths((prev) => {
      const next = new Set(prev);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });
  };

  const normalizedFilter = normalizeTurkishSearch(treeFilter);

  const renderTreeNode = (node: AnatomyHierarchyNode, depth = 0) => {
    // Tek çocuklu gereksiz ara düğümleri sadeleştir
    let displayNode = node;
    let displayLabel = node.label;
    while (
      displayNode.children.length === 1 &&
      displayNode.children[0].count === displayNode.count
    ) {
      displayNode = displayNode.children[0];
      displayLabel = `${displayLabel} › ${displayNode.label}`;
    }

    if (
      normalizedFilter &&
      !normalizeTurkishSearch(displayNode.path).includes(normalizedFilter)
    ) {
      const hasMatchingChild = displayNode.children.some((c) =>
        normalizeTurkishSearch(c.path).includes(normalizedFilter),
      );
      if (!hasMatchingChild) return null;
    }

    const isExpanded =
      Boolean(normalizedFilter) || expandedPaths.has(displayNode.path);
    const hasChildren = displayNode.children.length > 0;
    const collection = getStructuresByCompartment(displayNode.path);
    const groupIds = [
      ...collection.bones.map((b) => b.id),
      ...collection.muscles.map((m) => m.id),
      ...collection.nerves.map((n) => n.id),
    ];
    const allHidden =
      groupIds.length > 0 && groupIds.every((id) => hiddenIds.includes(id));

    return (
      <div key={displayNode.path} style={{ paddingLeft: depth > 0 ? 10 : 0 }}>
        <div className="flex items-center justify-between gap-1 rounded-lg px-1.5 py-1 hover:bg-slate-900">
          <button
            type="button"
            onClick={() => toggleExpand(displayNode.path)}
            className="flex min-w-0 flex-1 items-center gap-1 text-left text-[11.5px] font-medium text-slate-200"
          >
            {isExpanded ? (
              <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            )}
            <span className="truncate">{displayLabel}</span>
            <span className="shrink-0 text-[10px] text-slate-500">
              ({displayNode.count})
            </span>
          </button>

          <div className="flex shrink-0 items-center gap-0.5">
            <button
              type="button"
              title={allHidden ? 'Dalını Göster' : 'Dalını Gizle'}
              onClick={() => {
                if (allHidden) {
                  groupIds.forEach((id) => unhideStructure(id));
                } else {
                  hideDissectionIds(groupIds);
                }
              }}
              className="flex h-6 w-6 items-center justify-center rounded-md text-slate-400 hover:bg-slate-800 hover:text-amber-300"
            >
              {allHidden ? (
                <EyeOff className="h-3 w-3 text-amber-400" />
              ) : (
                <Eye className="h-3 w-3" />
              )}
            </button>
            <button
              type="button"
              title="Dalını İzole Et"
              onClick={() => {
                if (collection.muscles.length > 0) setShowMuscles(true);
                if (collection.nerves.length > 0) setShowNerves(true);
                isolateDissectionIds(groupIds);
              }}
              className="flex h-6 w-6 items-center justify-center rounded-md text-slate-400 hover:bg-slate-800 hover:text-sky-300"
            >
              <Crosshair className="h-3 w-3" />
            </button>
          </div>
        </div>

        {isExpanded && (
          <div className="mt-0.5 space-y-0.5 border-l border-slate-800/80 pl-2">
            {hasChildren
              ? displayNode.children.map((child) => renderTreeNode(child, depth + 1))
              : [
                  ...collection.bones.map((b) => ({
                    kind: 'bone' as const,
                    id: b.id,
                    label: b.nameTr,
                    badge: 'Kemik',
                  })),
                  ...collection.muscles.map((m) => ({
                    kind: 'muscle' as const,
                    id: m.id,
                    label: m.nameTr,
                    badge: `K${m.depthLayer ?? 1}`,
                  })),
                  ...collection.nerves.map((n) => ({
                    kind: 'nerve' as const,
                    id: n.id,
                    label: n.nameTr,
                    badge: 'Sinir',
                  })),
                ].map((leaf) => (
                  <button
                    key={`${leaf.kind}:${leaf.id}`}
                    type="button"
                    onClick={() => {
                      selectUniversalEntity({ kind: leaf.kind, id: leaf.id });
                      onSelectLeaf?.();
                    }}
                    className="flex w-full items-center justify-between gap-2 rounded-md px-2 py-1 text-left text-[11px] text-slate-300 hover:bg-slate-900 hover:text-white"
                  >
                    <span className="truncate">{leaf.label}</span>
                    <span className="shrink-0 rounded bg-slate-800 px-1 text-[9.5px] text-slate-400">
                      {leaf.badge}
                    </span>
                  </button>
                ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-3.5 p-3 text-xs">
      {/* 0) Canlı 3D Kesit Dilimleyici (Aksiyel / Sagittal / Koronal) */}
      <ClippingControls />

      {/* 1) Yüzeyel -> Derin Kas Soyma Sürgüsü */}
      <section className="rounded-xl border border-white/10 bg-slate-900/65 p-3">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[11px] font-semibold tracking-wide text-slate-200 uppercase">
            Kas Derinlik Soyma
          </p>
          <span className="text-[10.5px] font-medium text-sky-300">
            {visibleMusclesCount} / {MUSCLES_DATA.length} kas kartı
          </span>
        </div>

        <input
          type="range"
          min={0}
          max={3}
          step={1}
          value={musclePeelLevel}
          onChange={(e) => {
            setShowMuscles(true);
            setMusclePeelLevel(Number(e.target.value) as 0 | 1 | 2 | 3);
          }}
          aria-label="Yüzeyel derin kas soyma seviyesi"
          className="mt-2.5 h-1.5 w-full cursor-pointer accent-sky-400"
        />

        <div className="mt-2 grid grid-cols-2 gap-1">
          {PEEL_LEVELS.map((p) => (
            <button
              key={p.level}
              type="button"
              onClick={() => {
                if (p.level > 0) setShowMuscles(true);
                setMusclePeelLevel(p.level);
              }}
              className={`rounded-lg border px-2 py-1 text-left transition-colors ${
                musclePeelLevel === p.level
                  ? 'border-sky-400/65 bg-sky-500/20 text-sky-100'
                  : 'border-white/8 bg-slate-950/70 text-slate-400 hover:text-slate-200'
              }`}
            >
              <span className="block text-[10.5px] font-semibold leading-tight">
                {p.label}
              </span>
              <span className="text-[9.5px] opacity-75">{p.desc}</span>
            </button>
          ))}
        </div>
      </section>

      {/* 2) Aktif Gizli ve Soluk Yapılar Listesi */}
      {(hiddenIds.length > 0 || fadedIds.length > 0) && (
        <section className="rounded-xl border border-amber-500/30 bg-amber-950/20 p-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-semibold text-amber-200">
              Gizli / Soluk ({hiddenIds.length + fadedIds.length})
            </p>
            <button
              type="button"
              onClick={resetDissection}
              className="inline-flex items-center gap-1 rounded-md border border-amber-400/40 bg-amber-500/15 px-2 py-0.5 text-[10px] font-medium text-amber-100 hover:bg-amber-500/25"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Hepsini Geri Getir</span>
            </button>
          </div>
          <ul className="mt-2 max-h-36 space-y-1 overflow-y-auto">
            {hiddenIds.map((id) => (
              <li
                key={`h:${id}`}
                className="flex items-center justify-between gap-2 rounded-lg bg-slate-950/70 px-2 py-1 text-[11px]"
              >
                <span className="truncate text-slate-200">
                  {getEntityLabel(id)}{' '}
                  <span className="text-[9.5px] text-amber-400">(Gizli)</span>
                </span>
                <button
                  type="button"
                  onClick={() => unhideStructure(id)}
                  className="shrink-0 rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-sky-200 hover:bg-slate-700"
                >
                  Göster
                </button>
              </li>
            ))}
            {fadedIds.map((id) => (
              <li
                key={`f:${id}`}
                className="flex items-center justify-between gap-2 rounded-lg bg-slate-950/70 px-2 py-1 text-[11px]"
              >
                <span className="truncate text-slate-200">
                  {getEntityLabel(id)}{' '}
                  <span className="text-[9.5px] text-cyan-400">(Soluk)</span>
                </span>
                <button
                  type="button"
                  onClick={() => unfadeStructure(id)}
                  className="shrink-0 rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-sky-200 hover:bg-slate-700"
                >
                  Göster
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* 3) Anatomi Hiyerarşi Ağacı */}
      <section className="rounded-xl border border-white/10 bg-slate-900/65 p-3">
        <p className="text-[11px] font-semibold tracking-wide text-slate-200 uppercase">
          Anatomi Hiyerarşi Ağacı
        </p>

        <div className="relative mt-2">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={treeFilter}
            onChange={(e) => setTreeFilter(e.target.value)}
            placeholder="Bölge / kompartman filtrele…"
            className="h-8 w-full rounded-lg border border-white/10 bg-slate-950 pr-2.5 pl-8 text-[11px] text-slate-100 placeholder:text-slate-500 focus:border-sky-400/50 focus:outline-none"
          />
        </div>

        <div className="mt-2 space-y-1">
          {hierarchyTree.map((root) => renderTreeNode(root, 0))}
        </div>
      </section>
    </div>
  );
}
