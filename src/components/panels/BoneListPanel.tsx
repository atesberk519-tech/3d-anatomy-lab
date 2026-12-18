import { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Layers,
  Search,
  Star,
  X,
} from 'lucide-react';
import {
  BONES_DATA,
  BONE_REGIONS,
  BONE_REGION_MAP,
  searchBones,
} from '../../data/bones';
import {
  MUSCLES_DATA,
  MUSCLE_REGIONS,
  MUSCLE_REGION_MAP,
  searchMuscles,
} from '../../data/muscles';
import { useViewerStore } from '../../store/useViewerStore';
import { useProgressStore } from '../../store/useProgressStore';
import { LayersControlPanel } from '../viewer/LayersControlPanel';
import type {
  BoneProgressFilter,
  BoneRegion,
  MuscleRegion,
} from '../../types/anatomy';

interface BoneListPanelProps {
  onSelectBone?: () => void;
  onClose?: () => void;
  showCloseButton?: boolean;
}

export function BoneListPanel({
  onSelectBone,
  onClose,
  showCloseButton = false,
}: BoneListPanelProps) {
  const activeListTab = useViewerStore((s) => s.activeListTab);
  const setActiveListTab = useViewerStore((s) => s.setActiveListTab);

  // Kemik arama & filtre
  const searchQuery = useViewerStore((s) => s.searchQuery);
  const activeRegion = useViewerStore((s) => s.activeRegion);
  const progressFilter = useViewerStore((s) => s.progressFilter);
  const selectedBoneId = useViewerStore((s) => s.selectedBoneId);
  const setSearchQuery = useViewerStore((s) => s.setSearchQuery);
  const setActiveRegion = useViewerStore((s) => s.setActiveRegion);
  const setProgressFilter = useViewerStore((s) => s.setProgressFilter);
  const selectBoneFromList = useViewerStore((s) => s.selectBoneFromList);

  // Kas arama & filtre
  const muscleSearchQuery = useViewerStore((s) => s.muscleSearchQuery);
  const activeMuscleRegion = useViewerStore((s) => s.activeMuscleRegion);
  const muscleProgressFilter = useViewerStore((s) => s.muscleProgressFilter);
  const selectedMuscleId = useViewerStore((s) => s.selectedMuscleId);
  const setMuscleSearchQuery = useViewerStore((s) => s.setMuscleSearchQuery);
  const setActiveMuscleRegion = useViewerStore((s) => s.setActiveMuscleRegion);
  const setMuscleProgressFilter = useViewerStore(
    (s) => s.setMuscleProgressFilter,
  );
  const selectMuscleFromList = useViewerStore((s) => s.selectMuscleFromList);

  // Katman özet göstergesi
  const showMuscles = useViewerStore((s) => s.showMuscles);
  const showSkeleton = useViewerStore((s) => s.showSkeleton);

  // İlerleme verileri
  const studiedBoneIds = useProgressStore((s) => s.studiedBoneIds);
  const starredBoneIds = useProgressStore((s) => s.starredBoneIds);
  const wrongBoneIds = useProgressStore((s) => s.wrongBoneIds);
  const studiedMuscleIds = useProgressStore((s) => s.studiedMuscleIds);
  const starredMuscleIds = useProgressStore((s) => s.starredMuscleIds);

  const [layersOpen, setLayersOpen] = useState(false);

  const studiedBoneSet = useMemo(() => new Set(studiedBoneIds), [studiedBoneIds]);
  const starredBoneSet = useMemo(() => new Set(starredBoneIds), [starredBoneIds]);
  const wrongBoneSet = useMemo(() => new Set(wrongBoneIds), [wrongBoneIds]);

  const studiedMuscleSet = useMemo(
    () => new Set(studiedMuscleIds),
    [studiedMuscleIds],
  );
  const starredMuscleSet = useMemo(
    () => new Set(starredMuscleIds),
    [starredMuscleIds],
  );

  const boneRegionCounts = useMemo(() => {
    const counts: Record<BoneRegion, number> = {
      cranium: 0,
      spine: 0,
      thorax: 0,
      shoulder_girdle: 0,
      upper_limb: 0,
      pelvis: 0,
      lower_limb: 0,
    };
    for (const bone of BONES_DATA) counts[bone.region] += 1;
    return counts;
  }, []);

  const muscleRegionCounts = useMemo(() => {
    const counts: Record<MuscleRegion, number> = {
      head_neck: 0,
      back: 0,
      thorax: 0,
      abdomen: 0,
      shoulder: 0,
      arm: 0,
      forearm: 0,
      hand: 0,
      hip_gluteal: 0,
      thigh: 0,
      leg: 0,
      foot: 0,
    };
    for (const muscle of MUSCLES_DATA) counts[muscle.region] += 1;
    return counts;
  }, []);

  const filteredBones = useMemo(() => {
    const base = searchBones(searchQuery, activeRegion);
    if (progressFilter === 'all') return base;
    if (progressFilter === 'starred') {
      return base.filter((b) => starredBoneSet.has(b.id));
    }
    if (progressFilter === 'unstudied') {
      return base.filter((b) => !studiedBoneSet.has(b.id));
    }
    return base.filter((b) => wrongBoneSet.has(b.id));
  }, [
    searchQuery,
    activeRegion,
    progressFilter,
    starredBoneSet,
    studiedBoneSet,
    wrongBoneSet,
  ]);

  const filteredMuscles = useMemo(() => {
    const base = searchMuscles(muscleSearchQuery, activeMuscleRegion);
    if (muscleProgressFilter === 'all') return base;
    if (muscleProgressFilter === 'starred') {
      return base.filter((m) => starredMuscleSet.has(m.id));
    }
    return base.filter((m) => !studiedMuscleSet.has(m.id));
  }, [
    muscleSearchQuery,
    activeMuscleRegion,
    muscleProgressFilter,
    starredMuscleSet,
    studiedMuscleSet,
  ]);

  const isBonesTab = activeListTab === 'bones';
  const studiedCount = isBonesTab
    ? studiedBoneIds.length
    : studiedMuscleIds.length;
  const totalCount = isBonesTab ? BONES_DATA.length : MUSCLES_DATA.length;
  const studiedPercent = Math.round((studiedCount / totalCount) * 100);

  const boneProgressItems: Array<{
    id: BoneProgressFilter;
    label: string;
    count: number;
  }> = [
    { id: 'all', label: 'Tümü', count: BONES_DATA.length },
    { id: 'starred', label: 'Yıldızlı', count: starredBoneIds.length },
    {
      id: 'unstudied',
      label: 'Çalışılmadı',
      count: BONES_DATA.length - studiedBoneIds.length,
    },
    { id: 'wrong', label: 'Yanlışlarım', count: wrongBoneIds.length },
  ];

  const muscleProgressItems: Array<{
    id: 'all' | 'starred' | 'unstudied';
    label: string;
    count: number;
  }> = [
    { id: 'all', label: 'Tümü', count: MUSCLES_DATA.length },
    { id: 'starred', label: 'Yıldızlı', count: starredMuscleIds.length },
    {
      id: 'unstudied',
      label: 'Çalışılmadı',
      count: MUSCLES_DATA.length - studiedMuscleIds.length,
    },
  ];

  const activeLayerBadge =
    showSkeleton && showMuscles
      ? 'İskelet + Kas'
      : showMuscles
        ? 'Sadece Kas'
        : 'İskelet';

  return (
    <aside
      aria-label="Anatomi yapıları ve katman yönetimi"
      className="flex h-full w-full flex-col bg-slate-950/98 text-slate-100"
    >
      {/* Üst bölüm: Kemikler / Kaslar sekmeleri + Katmanlar aç/kapa + Arama + Filtreler */}
      <div className="shrink-0 border-b border-slate-800/90 p-3">
        <div className="flex items-center justify-between gap-2">
          {/* Sistem Sekme Seçici */}
          <div
            role="tablist"
            aria-label="Anatomi sistemi seçimi"
            className="grid flex-1 grid-cols-2 gap-1 rounded-xl border border-slate-800 bg-slate-900/90 p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={isBonesTab}
              onClick={() => setActiveListTab('bones')}
              className={`min-h-8 rounded-lg px-2 text-xs font-semibold transition-colors ${
                isBonesTab
                  ? 'bg-sky-600 text-white'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              Kemikler ({BONES_DATA.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={!isBonesTab}
              onClick={() => setActiveListTab('muscles')}
              className={`min-h-8 rounded-lg px-2 text-xs font-semibold transition-colors ${
                !isBonesTab
                  ? 'bg-rose-600 text-white'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              Kaslar ({MUSCLES_DATA.length})
            </button>
          </div>

          {showCloseButton && onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Anatomi listesini kapat"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-800 bg-slate-900 text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Katmanlar açılır kontrolü */}
        <div className="mt-2">
          <button
            type="button"
            onClick={() => setLayersOpen((v) => !v)}
            aria-expanded={layersOpen}
            className={`flex min-h-9 w-full items-center justify-between gap-2 rounded-xl border px-3 text-xs font-medium transition-colors ${
              layersOpen
                ? 'border-sky-500/45 bg-sky-500/10 text-sky-100'
                : 'border-slate-800 bg-slate-900/75 text-slate-200 hover:bg-slate-900'
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              <Layers className="h-3.5 w-3.5 text-sky-400" />
              <span>Katmanlar</span>
              <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300">
                {activeLayerBadge}
              </span>
            </span>
            {layersOpen ? (
              <ChevronUp className="h-4 w-4 text-slate-400" />
            ) : (
              <ChevronDown className="h-4 w-4 text-slate-400" />
            )}
          </button>

          {layersOpen && (
            <div className="mt-2 rounded-xl border border-slate-800 bg-slate-900/60 p-2.5">
              <LayersControlPanel compact />
            </div>
          )}
        </div>

        {/* İlerleme çubuğu */}
        <div className="mt-2.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-slate-400">
              {isBonesTab ? 'İskelet İlerlemesi' : 'Kas İlerlemesi'}
            </span>
            <span className="font-medium text-emerald-300">
              {studiedCount} / {totalCount} çalışıldı
            </span>
          </div>
          <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-emerald-500 transition-[width] duration-200"
              style={{ width: `${studiedPercent}%` }}
            />
          </div>
        </div>

        {/* Arama girişi */}
        <div className="relative mt-2.5">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={isBonesTab ? searchQuery : muscleSearchQuery}
            onChange={(e) =>
              isBonesTab
                ? setSearchQuery(e.target.value)
                : setMuscleSearchQuery(e.target.value)
            }
            placeholder={
              isBonesTab
                ? 'Kemik ara (ör. femur, uyluk)'
                : 'Kas ara (ör. deltoid, pazı, gluteus)'
            }
            aria-label={isBonesTab ? 'Kemik ara' : 'Kas ara'}
            className="h-10 w-full rounded-xl border border-slate-700/80 bg-slate-900 pr-9 pl-9 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
          />
          {(isBonesTab ? searchQuery : muscleSearchQuery) && (
            <button
              type="button"
              onClick={() =>
                isBonesTab ? setSearchQuery('') : setMuscleSearchQuery('')
              }
              aria-label="Aramayı temizle"
              className="absolute top-1/2 right-1.5 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-slate-100"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Çalışma Durumu Filtreleri */}
        {isBonesTab ? (
          <div
            role="group"
            aria-label="Kemik çalışma durumu filtreleri"
            className="mt-2 grid grid-cols-4 gap-1"
          >
            {boneProgressItems.map((item) => {
              const active = progressFilter === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setProgressFilter(item.id)}
                  aria-pressed={active}
                  className={`flex min-h-8 flex-col items-center justify-center rounded-lg border px-1 py-1 text-[10px] font-medium transition-colors ${
                    active
                      ? item.id === 'starred'
                        ? 'border-amber-500/60 bg-amber-500/20 text-amber-200'
                        : item.id === 'wrong'
                          ? 'border-rose-500/60 bg-rose-500/20 text-rose-200'
                          : 'border-sky-500/60 bg-sky-600/25 text-sky-100'
                      : 'border-slate-800 bg-slate-900/80 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                  }`}
                >
                  <span className="truncate">{item.label}</span>
                  <span className="text-[9px] opacity-80">{item.count}</span>
                </button>
              );
            })}
          </div>
        ) : (
          <div
            role="group"
            aria-label="Kas çalışma durumu filtreleri"
            className="mt-2 grid grid-cols-3 gap-1"
          >
            {muscleProgressItems.map((item) => {
              const active = muscleProgressFilter === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setMuscleProgressFilter(item.id)}
                  aria-pressed={active}
                  className={`flex min-h-8 flex-col items-center justify-center rounded-lg border px-1 py-1 text-[10px] font-medium transition-colors ${
                    active
                      ? item.id === 'starred'
                        ? 'border-amber-500/60 bg-amber-500/20 text-amber-200'
                        : 'border-rose-500/60 bg-rose-600/25 text-rose-100'
                      : 'border-slate-800 bg-slate-900/80 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                  }`}
                >
                  <span className="truncate">{item.label}</span>
                  <span className="text-[9px] opacity-80">{item.count}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Bölgesel Filtreler (Kemik: 7 bölge / Kas: 12 bölge) */}
        {isBonesTab ? (
          <div
            role="group"
            aria-label="Kemik bölge filtreleri"
            className="mt-2 flex flex-wrap gap-1"
          >
            <button
              type="button"
              onClick={() => setActiveRegion('all')}
              aria-pressed={activeRegion === 'all'}
              className={`inline-flex min-h-7 items-center gap-1 rounded-lg px-2 text-[11px] font-medium transition-colors ${
                activeRegion === 'all'
                  ? 'bg-sky-600 text-white'
                  : 'border border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <span>Tümü</span>
              <span className="text-[10px] opacity-75">{BONES_DATA.length}</span>
            </button>

            {BONE_REGIONS.map((region) => {
              const active = activeRegion === region.id;
              return (
                <button
                  key={region.id}
                  type="button"
                  onClick={() => setActiveRegion(region.id)}
                  aria-pressed={active}
                  title={region.labelTr}
                  className={`inline-flex min-h-7 items-center gap-1 rounded-lg px-2 text-[11px] font-medium transition-colors ${
                    active
                      ? 'bg-sky-600 text-white'
                      : 'border border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <span>{region.shortLabelTr}</span>
                  <span className="text-[10px] opacity-75">
                    {boneRegionCounts[region.id]}
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <div
            role="group"
            aria-label="Kas bölge filtreleri"
            className="mt-2 flex flex-wrap gap-1"
          >
            <button
              type="button"
              onClick={() => setActiveMuscleRegion('all')}
              aria-pressed={activeMuscleRegion === 'all'}
              className={`inline-flex min-h-7 items-center gap-1 rounded-lg px-2 text-[11px] font-medium transition-colors ${
                activeMuscleRegion === 'all'
                  ? 'bg-rose-600 text-white'
                  : 'border border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <span>Tümü</span>
              <span className="text-[10px] opacity-75">{MUSCLES_DATA.length}</span>
            </button>

            {MUSCLE_REGIONS.map((region) => {
              const active = activeMuscleRegion === region.id;
              return (
                <button
                  key={region.id}
                  type="button"
                  onClick={() => setActiveMuscleRegion(region.id)}
                  aria-pressed={active}
                  title={region.labelTr}
                  className={`inline-flex min-h-7 items-center gap-1 rounded-lg px-2 text-[11px] font-medium transition-colors ${
                    active
                      ? 'bg-rose-600 text-white'
                      : 'border border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <span>{region.shortLabelTr}</span>
                  <span className="text-[10px] opacity-75">
                    {muscleRegionCounts[region.id]}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Kaydırılabilir liste */}
      <div className="panel-scroll min-h-0 flex-1 overflow-y-auto p-2">
        {isBonesTab ? (
          filteredBones.length === 0 ? (
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-center">
              <p className="text-xs font-medium text-slate-300">
                Seçili filtreyle eşleşen kemik bulunamadı.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveRegion('all');
                  setProgressFilter('all');
                }}
                className="mt-2.5 inline-flex min-h-9 items-center rounded-lg border border-slate-700 bg-slate-800 px-3 text-xs font-medium text-slate-200 hover:bg-slate-700"
              >
                Filtreleri Sıfırla
              </button>
            </div>
          ) : (
            <ul className="space-y-1">
              {filteredBones.map((bone) => {
                const isSelected = selectedBoneId === bone.id;
                const studied = studiedBoneSet.has(bone.id);
                const starred = starredBoneSet.has(bone.id);
                const wrong = wrongBoneSet.has(bone.id);

                return (
                  <li key={bone.id}>
                    <button
                      type="button"
                      onClick={() => {
                        selectBoneFromList(bone.id);
                        onSelectBone?.();
                      }}
                      aria-current={isSelected ? 'true' : undefined}
                      className={`flex min-h-12 w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition-colors ${
                        isSelected
                          ? 'border-sky-500/50 bg-sky-500/15 text-white'
                          : 'border-transparent bg-slate-900/50 text-slate-200 hover:border-slate-800 hover:bg-slate-900'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium">
                          {bone.nameTr}
                        </span>
                        <div className="mt-0.5 flex items-center gap-1.5 text-[11px]">
                          <span className="truncate italic text-slate-400">
                            {bone.nameLa}
                          </span>
                          <span className="text-slate-600">·</span>
                          <span className="shrink-0 text-slate-500">
                            {BONE_REGION_MAP[bone.region].shortLabelTr}
                          </span>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        {studied && (
                          <span title="Çalışıldı" aria-label="Çalışıldı">
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                          </span>
                        )}
                        {starred && (
                          <span title="Yıldızlı" aria-label="Yıldızlı">
                            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          </span>
                        )}
                        {wrong && (
                          <span title="Tekrar gerekli" aria-label="Tekrar gerekli">
                            <AlertCircle className="h-3.5 w-3.5 text-rose-400" />
                          </span>
                        )}
                        <ChevronRight
                          className={`h-4 w-4 ${
                            isSelected ? 'text-sky-400' : 'text-slate-600'
                          }`}
                        />
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )
        ) : filteredMuscles.length === 0 ? (
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-center">
            <p className="text-xs font-medium text-slate-300">
              Seçili filtreyle eşleşen kas bulunamadı.
            </p>
            <button
              type="button"
              onClick={() => {
                setMuscleSearchQuery('');
                setActiveMuscleRegion('all');
                setMuscleProgressFilter('all');
              }}
              className="mt-2.5 inline-flex min-h-9 items-center rounded-lg border border-slate-700 bg-slate-800 px-3 text-xs font-medium text-slate-200 hover:bg-slate-700"
            >
              Filtreleri Sıfırla
            </button>
          </div>
        ) : (
          <ul className="space-y-1">
            {filteredMuscles.map((muscle) => {
              const isSelected = selectedMuscleId === muscle.id;
              const studied = studiedMuscleSet.has(muscle.id);
              const starred = starredMuscleSet.has(muscle.id);

              return (
                <li key={muscle.id}>
                  <button
                    type="button"
                    onClick={() => {
                      selectMuscleFromList(muscle.id);
                      onSelectBone?.();
                    }}
                    aria-current={isSelected ? 'true' : undefined}
                    className={`flex min-h-12 w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition-colors ${
                      isSelected
                        ? 'border-rose-500/50 bg-rose-500/15 text-white'
                        : 'border-transparent bg-slate-900/50 text-slate-200 hover:border-slate-800 hover:bg-slate-900'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">
                        {muscle.nameTr}
                      </span>
                      <div className="mt-0.5 flex items-center gap-1.5 text-[11px]">
                        <span className="truncate italic text-slate-400">
                          {muscle.nameLa}
                        </span>
                        <span className="text-slate-600">·</span>
                        <span className="shrink-0 text-slate-500">
                          {MUSCLE_REGION_MAP[muscle.region].shortLabelTr}
                        </span>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      {studied && (
                        <span title="Çalışıldı" aria-label="Çalışıldı">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                        </span>
                      )}
                      {starred && (
                        <span title="Yıldızlı" aria-label="Yıldızlı">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        </span>
                      )}
                      <ChevronRight
                        className={`h-4 w-4 ${
                          isSelected ? 'text-rose-400' : 'text-slate-600'
                        }`}
                      />
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </aside>
  );
}
