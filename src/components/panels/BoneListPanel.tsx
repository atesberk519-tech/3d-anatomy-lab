import { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronRight,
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
import {
  JOINTS_DATA,
  JOINT_REGIONS,
  JOINT_REGION_MAP,
  searchJoints,
} from '../../data/joints';
import {
  NERVES_DATA,
  NERVE_PLEXUSES,
  NERVE_PLEXUS_MAP,
  searchNerves,
} from '../../data/nerves';
import { runUniversalSearch } from '../../utils/universalSearch';
import { useViewerStore } from '../../store/useViewerStore';
import { useProgressStore } from '../../store/useProgressStore';
import { DissectionPanel } from './DissectionPanel';
import { ClinicalPanel } from './ClinicalPanel';
import { StudyPanel } from './StudyPanel';
import type {
  AnatomyListTab,
  BoneProgressFilter,
  BoneRegion,
  JointRegion,
  MuscleRegion,
  NervePlexus,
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

  // Kemik
  const searchQuery = useViewerStore((s) => s.searchQuery);
  const activeRegion = useViewerStore((s) => s.activeRegion);
  const progressFilter = useViewerStore((s) => s.progressFilter);
  const selectedBoneId = useViewerStore((s) => s.selectedBoneId);
  const setSearchQuery = useViewerStore((s) => s.setSearchQuery);
  const setActiveRegion = useViewerStore((s) => s.setActiveRegion);
  const setProgressFilter = useViewerStore((s) => s.setProgressFilter);
  const selectBoneFromList = useViewerStore((s) => s.selectBoneFromList);

  // Kas
  const muscleSearchQuery = useViewerStore((s) => s.muscleSearchQuery);
  const activeMuscleRegion = useViewerStore((s) => s.activeMuscleRegion);
  const muscleProgressFilter = useViewerStore((s) => s.muscleProgressFilter);
  const selectedMuscleId = useViewerStore((s) => s.selectedMuscleId);
  const setMuscleSearchQuery = useViewerStore((s) => s.setMuscleSearchQuery);
  const setActiveMuscleRegion = useViewerStore((s) => s.setActiveMuscleRegion);
  const setMuscleProgressFilter = useViewerStore((s) => s.setMuscleProgressFilter);
  const selectMuscleFromList = useViewerStore((s) => s.selectMuscleFromList);

  // Bağ & Eklem
  const jointSearchQuery = useViewerStore((s) => s.jointSearchQuery);
  const activeJointRegion = useViewerStore((s) => s.activeJointRegion);
  const jointProgressFilter = useViewerStore((s) => s.jointProgressFilter);
  const selectedJointId = useViewerStore((s) => s.selectedJointId);
  const setJointSearchQuery = useViewerStore((s) => s.setJointSearchQuery);
  const setActiveJointRegion = useViewerStore((s) => s.setActiveJointRegion);
  const setJointProgressFilter = useViewerStore((s) => s.setJointProgressFilter);
  const selectJointFromList = useViewerStore((s) => s.selectJointFromList);

  // Sinir
  const nerveSearchQuery = useViewerStore((s) => s.nerveSearchQuery);
  const activeNervePlexus = useViewerStore((s) => s.activeNervePlexus);
  const nerveProgressFilter = useViewerStore((s) => s.nerveProgressFilter);
  const selectedNerveId = useViewerStore((s) => s.selectedNerveId);
  const setNerveSearchQuery = useViewerStore((s) => s.setNerveSearchQuery);
  const setActiveNervePlexus = useViewerStore((s) => s.setActiveNervePlexus);
  const setNerveProgressFilter = useViewerStore((s) => s.setNerveProgressFilter);
  const selectNerveFromList = useViewerStore((s) => s.selectNerveFromList);
  const selectVesselFromList = useViewerStore((s) => s.selectVesselFromList);
  const landmarks = useViewerStore((s) => s.landmarks);
  const selectUniversalEntity = useViewerStore((s) => s.selectUniversalEntity);

  const [universalQuery, setUniversalQuery] = useState('');

  // İlerleme verileri
  const studiedBoneIds = useProgressStore((s) => s.studiedBoneIds);
  const starredBoneIds = useProgressStore((s) => s.starredBoneIds);
  const wrongBoneIds = useProgressStore((s) => s.wrongBoneIds);
  const studiedMuscleIds = useProgressStore((s) => s.studiedMuscleIds);
  const starredMuscleIds = useProgressStore((s) => s.starredMuscleIds);
  const studiedJointIds = useProgressStore((s) => s.studiedJointIds);
  const starredJointIds = useProgressStore((s) => s.starredJointIds);
  const studiedNerveIds = useProgressStore((s) => s.studiedNerveIds);
  const starredNerveIds = useProgressStore((s) => s.starredNerveIds);

  const studiedBoneSet = useMemo(() => new Set(studiedBoneIds), [studiedBoneIds]);
  const starredBoneSet = useMemo(() => new Set(starredBoneIds), [starredBoneIds]);
  const wrongBoneSet = useMemo(() => new Set(wrongBoneIds), [wrongBoneIds]);
  const studiedMuscleSet = useMemo(() => new Set(studiedMuscleIds), [studiedMuscleIds]);
  const starredMuscleSet = useMemo(() => new Set(starredMuscleIds), [starredMuscleIds]);
  const studiedJointSet = useMemo(() => new Set(studiedJointIds), [studiedJointIds]);
  const starredJointSet = useMemo(() => new Set(starredJointIds), [starredJointIds]);
  const studiedNerveSet = useMemo(() => new Set(studiedNerveIds), [studiedNerveIds]);
  const starredNerveSet = useMemo(() => new Set(starredNerveIds), [starredNerveIds]);

  const filteredBones = useMemo(() => {
    const base = searchBones(searchQuery, activeRegion);
    if (progressFilter === 'starred') return base.filter((b) => starredBoneSet.has(b.id));
    if (progressFilter === 'unstudied') return base.filter((b) => !studiedBoneSet.has(b.id));
    if (progressFilter === 'wrong') return base.filter((b) => wrongBoneSet.has(b.id));
    return base;
  }, [searchQuery, activeRegion, progressFilter, starredBoneSet, studiedBoneSet, wrongBoneSet]);

  const filteredMuscles = useMemo(() => {
    const base = searchMuscles(muscleSearchQuery, activeMuscleRegion);
    if (muscleProgressFilter === 'starred') return base.filter((m) => starredMuscleSet.has(m.id));
    if (muscleProgressFilter === 'unstudied') return base.filter((m) => !studiedMuscleSet.has(m.id));
    return base;
  }, [muscleSearchQuery, activeMuscleRegion, muscleProgressFilter, starredMuscleSet, studiedMuscleSet]);

  const filteredJoints = useMemo(() => {
    const base = searchJoints(jointSearchQuery, activeJointRegion);
    if (jointProgressFilter === 'starred') return base.filter((j) => starredJointSet.has(j.id));
    if (jointProgressFilter === 'unstudied') return base.filter((j) => !studiedJointSet.has(j.id));
    return base;
  }, [jointSearchQuery, activeJointRegion, jointProgressFilter, starredJointSet, studiedJointSet]);

  const filteredNerves = useMemo(() => {
    const base = searchNerves(nerveSearchQuery, activeNervePlexus);
    if (nerveProgressFilter === 'starred') return base.filter((n) => starredNerveSet.has(n.id));
    if (nerveProgressFilter === 'unstudied') return base.filter((n) => !studiedNerveSet.has(n.id));
    return base;
  }, [nerveSearchQuery, activeNervePlexus, nerveProgressFilter, starredNerveSet, studiedNerveSet]);

  const universalResults = useMemo(
    () => runUniversalSearch(universalQuery, landmarks, 45),
    [universalQuery, landmarks],
  );
  const isUniversalSearching = universalQuery.trim().length > 0;

  const tabMeta: Array<{
    id: AnatomyListTab;
    label: string;
    count?: number;
    activeClass: string;
  }> = [
    { id: 'bones', label: 'Kemikler', count: BONES_DATA.length, activeClass: 'bg-sky-600 text-white' },
    { id: 'muscles', label: 'Kaslar', count: MUSCLES_DATA.length, activeClass: 'bg-rose-600 text-white' },
    { id: 'joints', label: 'Bağlar', count: JOINTS_DATA.length, activeClass: 'bg-teal-600 text-white' },
    { id: 'nerves', label: 'Sinirler', count: NERVES_DATA.length, activeClass: 'bg-amber-500 text-slate-950' },
    { id: 'dissection', label: 'Diseksiyon', activeClass: 'bg-indigo-600 text-white' },
    { id: 'clinical', label: 'Klinik', activeClass: 'bg-emerald-600 text-white' },
    { id: 'study', label: 'Çalışma', activeClass: 'bg-violet-600 text-white' },
  ];

  const progressSummary = (() => {
    if (activeListTab === 'bones') {
      return {
        label: 'İskelet İlerlemesi',
        studied: studiedBoneIds.length,
        total: BONES_DATA.length,
      };
    }
    if (activeListTab === 'muscles') {
      return {
        label: 'Kas İlerlemesi',
        studied: studiedMuscleIds.length,
        total: MUSCLES_DATA.length,
      };
    }
    if (activeListTab === 'joints') {
      return {
        label: 'Eklem & Bağ İlerlemesi',
        studied: studiedJointIds.length,
        total: JOINTS_DATA.length,
      };
    }
    return {
      label: 'Sinir İlerlemesi',
      studied: studiedNerveIds.length,
      total: NERVES_DATA.length,
    };
  })();

  const studiedPercent = Math.round(
    (progressSummary.studied / Math.max(1, progressSummary.total)) * 100,
  );

  const currentSearch =
    activeListTab === 'bones'
      ? searchQuery
      : activeListTab === 'muscles'
        ? muscleSearchQuery
        : activeListTab === 'joints'
          ? jointSearchQuery
          : nerveSearchQuery;

  const setCurrentSearch = (val: string) => {
    if (activeListTab === 'bones') setSearchQuery(val);
    else if (activeListTab === 'muscles') setMuscleSearchQuery(val);
    else if (activeListTab === 'joints') setJointSearchQuery(val);
    else setNerveSearchQuery(val);
  };

  const boneProgressItems: Array<{ id: BoneProgressFilter; label: string; count: number }> = [
    { id: 'all', label: 'Tümü', count: BONES_DATA.length },
    { id: 'starred', label: 'Yıldızlı', count: starredBoneIds.length },
    { id: 'unstudied', label: 'Çalışılmadı', count: BONES_DATA.length - studiedBoneIds.length },
    { id: 'wrong', label: 'Yanlışlarım', count: wrongBoneIds.length },
  ];

  const simpleProgressItems = (total: number, starred: number, studied: number) =>
    [
      { id: 'all' as const, label: 'Tümü', count: total },
      { id: 'starred' as const, label: 'Yıldızlı', count: starred },
      { id: 'unstudied' as const, label: 'Çalışılmadı', count: total - studied },
    ];

  return (
    <aside
      aria-label="Anatomi yapıları listesi"
      className="flex h-full w-full flex-col bg-slate-950/95 text-slate-100"
    >
      <div className="shrink-0 border-b border-white/10 p-3">
        <div className="flex items-center justify-between gap-2">
          {/* 4 Sekmeli Yatay Kaydırılabilir Sistem Seçici */}
          <div
            role="tablist"
            aria-label="Anatomi sistemi seçimi"
            className="flex min-w-0 flex-1 gap-1 overflow-x-auto rounded-xl border border-white/10 bg-slate-900/90 p-1"
          >
            {tabMeta.map((tab) => {
              const active = activeListTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveListTab(tab.id)}
                  className={`min-h-8 shrink-0 flex-1 rounded-lg px-2 text-[11px] font-semibold whitespace-nowrap transition-colors ${
                    active ? tab.activeClass : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {showCloseButton && onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Anatomi listesini kapat"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-slate-900 text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {activeListTab !== 'dissection' && activeListTab !== 'clinical' && activeListTab !== 'study' && (
          <>
            {/* İlerleme Çubuğu */}
            <div className="mt-2.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-400">{progressSummary.label}</span>
                <span className="font-medium text-emerald-300">
                  {progressSummary.studied} / {progressSummary.total} çalışıldı
                </span>
              </div>
              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-[width] duration-200"
                  style={{ width: `${studiedPercent}%` }}
                />
              </div>
            </div>

            {/* Evrensel Arama Kutusu (Tüm Sistemler: Kemik, Kas, Bağ, Sinir, Palpasyon) */}
            <div className="relative mt-2.5">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            id="anatomy-universal-search"
            type="search"
            value={universalQuery}
            onChange={(e) => {
              setUniversalQuery(e.target.value);
              setCurrentSearch('');
            }}
            placeholder="Tüm sistemlerde ara (ACL, SIAS, siyatik, femur...)"
            aria-label="Tüm anatomi sistemlerinde ara"
            className="h-10 w-full rounded-xl border border-white/10 bg-slate-900 pr-9 pl-9 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-500/70 focus:outline-none sm:text-[13px]"
          />
          {(universalQuery || currentSearch) && (
            <button
              type="button"
              onClick={() => {
                setUniversalQuery('');
                setCurrentSearch('');
              }}
              aria-label="Aramayı temizle"
              className="absolute top-1/2 right-1.5 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Durum Filtreleri */}
        <div className="mt-2 flex flex-wrap gap-1">
          {activeListTab === 'bones' &&
            boneProgressItems.map((item) => {
              const active = progressFilter === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setProgressFilter(item.id)}
                  className={`min-h-7 rounded-lg border px-2 text-[11px] font-medium transition-colors ${
                    active
                      ? 'border-sky-500/70 bg-sky-500/20 text-sky-100'
                      : 'border-white/10 bg-slate-900/75 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                  }`}
                >
                  {item.label} ({item.count})
                </button>
              );
            })}

          {activeListTab === 'muscles' &&
            simpleProgressItems(
              MUSCLES_DATA.length,
              starredMuscleIds.length,
              studiedMuscleIds.length,
            ).map((item) => {
              const active = muscleProgressFilter === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setMuscleProgressFilter(item.id)}
                  className={`min-h-7 rounded-lg border px-2 text-[11px] font-medium transition-colors ${
                    active
                      ? 'border-rose-500/70 bg-rose-500/20 text-rose-100'
                      : 'border-white/10 bg-slate-900/75 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                  }`}
                >
                  {item.label} ({item.count})
                </button>
              );
            })}

          {activeListTab === 'joints' &&
            simpleProgressItems(
              JOINTS_DATA.length,
              starredJointIds.length,
              studiedJointIds.length,
            ).map((item) => {
              const active = jointProgressFilter === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setJointProgressFilter(item.id)}
                  className={`min-h-7 rounded-lg border px-2 text-[11px] font-medium transition-colors ${
                    active
                      ? 'border-teal-500/70 bg-teal-500/20 text-teal-100'
                      : 'border-white/10 bg-slate-900/75 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                  }`}
                >
                  {item.label} ({item.count})
                </button>
              );
            })}

          {activeListTab === 'nerves' &&
            simpleProgressItems(
              NERVES_DATA.length,
              starredNerveIds.length,
              studiedNerveIds.length,
            ).map((item) => {
              const active = nerveProgressFilter === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setNerveProgressFilter(item.id)}
                  className={`min-h-7 rounded-lg border px-2 text-[11px] font-medium transition-colors ${
                    active
                      ? 'border-amber-400/70 bg-amber-500/20 text-amber-100'
                      : 'border-white/10 bg-slate-900/75 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                  }`}
                >
                  {item.label} ({item.count})
                </button>
              );
            })}
        </div>

        {/* Bölge / Pleksus Filtreleri */}
        <div className="mt-2 flex flex-wrap gap-1">
          {activeListTab === 'bones' && (
            <>
              <button
                type="button"
                onClick={() => setActiveRegion('all')}
                className={`min-h-7 rounded-lg border px-2 text-[11px] font-medium ${
                  activeRegion === 'all'
                    ? 'border-sky-500 bg-sky-600 text-white'
                    : 'border-white/10 bg-slate-900/75 text-slate-300 hover:bg-slate-800'
                }`}
              >
                Tümü
              </button>
              {BONE_REGIONS.map((reg) => (
                <button
                  key={reg.id}
                  type="button"
                  onClick={() => setActiveRegion(reg.id as BoneRegion)}
                  className={`min-h-7 rounded-lg border px-2 text-[11px] font-medium ${
                    activeRegion === reg.id
                      ? 'border-sky-500 bg-sky-600 text-white'
                      : 'border-white/10 bg-slate-900/75 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {reg.shortLabelTr}
                </button>
              ))}
            </>
          )}

          {activeListTab === 'muscles' && (
            <>
              <button
                type="button"
                onClick={() => setActiveMuscleRegion('all')}
                className={`min-h-7 rounded-lg border px-2 text-[11px] font-medium ${
                  activeMuscleRegion === 'all'
                    ? 'border-rose-500 bg-rose-600 text-white'
                    : 'border-white/10 bg-slate-900/75 text-slate-300 hover:bg-slate-800'
                }`}
              >
                Tümü
              </button>
              {MUSCLE_REGIONS.map((reg) => (
                <button
                  key={reg.id}
                  type="button"
                  onClick={() => setActiveMuscleRegion(reg.id as MuscleRegion)}
                  className={`min-h-7 rounded-lg border px-2 text-[11px] font-medium ${
                    activeMuscleRegion === reg.id
                      ? 'border-rose-500 bg-rose-600 text-white'
                      : 'border-white/10 bg-slate-900/75 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {reg.shortLabelTr}
                </button>
              ))}
            </>
          )}

          {activeListTab === 'joints' && (
            <>
              <button
                type="button"
                onClick={() => setActiveJointRegion('all')}
                className={`min-h-7 rounded-lg border px-2 text-[11px] font-medium ${
                  activeJointRegion === 'all'
                    ? 'border-teal-500 bg-teal-600 text-white'
                    : 'border-white/10 bg-slate-900/75 text-slate-300 hover:bg-slate-800'
                }`}
              >
                Tümü
              </button>
              {JOINT_REGIONS.map((reg) => (
                <button
                  key={reg.id}
                  type="button"
                  onClick={() => setActiveJointRegion(reg.id as JointRegion)}
                  className={`min-h-7 rounded-lg border px-2 text-[11px] font-medium ${
                    activeJointRegion === reg.id
                      ? 'border-teal-500 bg-teal-600 text-white'
                      : 'border-white/10 bg-slate-900/75 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {reg.shortLabelTr}
                </button>
              ))}
            </>
          )}

          {activeListTab === 'nerves' && (
            <>
              <button
                type="button"
                onClick={() => setActiveNervePlexus('all')}
                className={`min-h-7 rounded-lg border px-2 text-[11px] font-medium ${
                  activeNervePlexus === 'all'
                    ? 'border-amber-400 bg-amber-500 text-slate-950'
                    : 'border-white/10 bg-slate-900/75 text-slate-300 hover:bg-slate-800'
                }`}
              >
                Tümü
              </button>
              {NERVE_PLEXUSES.map((plx) => (
                <button
                  key={plx.id}
                  type="button"
                  onClick={() => setActiveNervePlexus(plx.id as NervePlexus)}
                  className={`min-h-7 rounded-lg border px-2 text-[11px] font-medium ${
                    activeNervePlexus === plx.id
                      ? 'border-amber-400 bg-amber-500 text-slate-950'
                      : 'border-white/10 bg-slate-900/75 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {plx.shortLabelTr}
                </button>
              ))}
            </>
          )}
        </div>
          </>
        )}
      </div>

      {/* Kaydırılabilir Liste (Diseksiyon, Klinik, Çalışma, Evrensel Arama veya Aktif Sekme) */}
      <div className="panel-scroll min-h-0 flex-1 overflow-y-auto p-2">
        {activeListTab === 'dissection' ? (
          <DissectionPanel onSelectLeaf={onSelectBone} />
        ) : activeListTab === 'clinical' ? (
          <ClinicalPanel onSelectAction={onSelectBone} />
        ) : activeListTab === 'study' ? (
          <StudyPanel onSelectAction={onSelectBone} />
        ) : isUniversalSearching ? (
          universalResults.length === 0 ? (
            <div className="rounded-xl border border-white/10 bg-slate-900/60 p-4 text-center text-xs text-slate-400">
              “{universalQuery}” için eşleşen yapı bulunamadı.
            </div>
          ) : (
            <div className="space-y-1">
              <p className="px-2 pb-1 text-[11px] text-slate-400">
                Tüm sistemlerde <strong>{universalResults.length}</strong> sonuç
              </p>
              <ul className="space-y-1">
                {universalResults.map((item) => {
                  const badgeClass =
                    item.kind === 'bone'
                      ? 'border-sky-500/40 bg-sky-500/15 text-sky-200'
                      : item.kind === 'muscle'
                        ? 'border-rose-500/40 bg-rose-500/15 text-rose-200'
                        : item.kind === 'joint'
                          ? 'border-teal-500/40 bg-teal-500/15 text-teal-200'
                        : item.kind === 'nerve'
                            ? 'border-amber-400/45 bg-amber-500/15 text-amber-200'
                            : item.kind === 'vessel'
                              ? 'border-red-400/45 bg-red-500/15 text-red-200'
                              : 'border-indigo-400/45 bg-indigo-500/15 text-indigo-200';

                  const isStudiedItem =
                    item.kind === 'bone'
                      ? studiedBoneSet.has(item.id)
                      : item.kind === 'muscle'
                        ? studiedMuscleSet.has(item.id)
                        : item.kind === 'joint'
                          ? studiedJointSet.has(item.id)
                          : item.kind === 'nerve'
                            ? studiedNerveSet.has(item.id)
                            : false;

                  const isStarredItem =
                    item.kind === 'bone'
                      ? starredBoneSet.has(item.id)
                      : item.kind === 'muscle'
                        ? starredMuscleSet.has(item.id)
                        : item.kind === 'joint'
                          ? starredJointSet.has(item.id)
                          : item.kind === 'nerve'
                            ? starredNerveSet.has(item.id)
                            : false;

                  return (
                    <li key={item.key}>
                      <button
                        type="button"
                        onClick={() => {
                          if (item.kind === 'vessel') {
                            selectVesselFromList(item.id);
                          } else {
                            selectUniversalEntity({
                              kind: item.kind,
                              id: item.id,
                              landmark: item.landmark,
                            });
                          }
                          setUniversalQuery('');
                          onSelectBone?.();
                        }}
                        className="flex min-h-[52px] w-full items-center justify-between gap-2 rounded-xl border border-transparent bg-slate-900/55 px-3 py-2 text-left text-slate-200 transition-colors hover:border-white/12 hover:bg-slate-900"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`shrink-0 rounded border px-1.5 py-0.5 text-[9.5px] font-semibold ${badgeClass}`}
                            >
                              {item.badgeLabel}
                            </span>
                            <p className="truncate text-xs font-semibold text-slate-100">
                              {item.titleTr}
                            </p>
                            {isStudiedItem && (
                              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                            )}
                            {isStarredItem && (
                              <Star className="h-3.5 w-3.5 shrink-0 fill-amber-400 text-amber-400" />
                            )}
                          </div>
                          <p className="mt-0.5 truncate text-[11px] italic text-slate-400">
                            {item.subtitleLa}
                          </p>
                        </div>
                        <ChevronRight className="h-4 w-4 shrink-0 text-slate-500" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          )
        ) : (
          <>
        {activeListTab === 'bones' && (
          <ul className="space-y-1">
            {filteredBones.map((bone) => {
              const isSelected = selectedBoneId === bone.id;
              return (
                <li key={bone.id}>
                  <button
                    type="button"
                    onClick={() => {
                      selectBoneFromList(bone.id);
                      onSelectBone?.();
                    }}
                    className={`flex min-h-[52px] w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition-colors ${
                      isSelected
                        ? 'border-sky-500/70 bg-sky-500/15 text-white'
                        : 'border-transparent bg-slate-900/45 text-slate-200 hover:border-white/10 hover:bg-slate-900/90'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <p className="truncate text-xs font-semibold sm:text-[13px]">
                          {bone.nameTr}
                        </p>
                        {studiedBoneSet.has(bone.id) && (
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                        )}
                        {starredBoneSet.has(bone.id) && (
                          <Star className="h-3.5 w-3.5 shrink-0 fill-amber-400 text-amber-400" />
                        )}
                        {wrongBoneSet.has(bone.id) && (
                          <AlertCircle className="h-3.5 w-3.5 shrink-0 text-rose-400" />
                        )}
                      </div>
                      <p className="truncate text-[11px] italic text-slate-400">
                        {bone.nameLa} · {BONE_REGION_MAP[bone.region].shortLabelTr}
                      </p>
                    </div>
                    <ChevronRight className="h-4 w-4 shrink-0 text-slate-500" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        {activeListTab === 'muscles' && (
          <ul className="space-y-1">
            {filteredMuscles.map((muscle) => {
              const isSelected = selectedMuscleId === muscle.id;
              return (
                <li key={muscle.id}>
                  <button
                    type="button"
                    onClick={() => {
                      selectMuscleFromList(muscle.id);
                      onSelectBone?.();
                    }}
                    className={`flex min-h-[52px] w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition-colors ${
                      isSelected
                        ? 'border-rose-500/70 bg-rose-500/15 text-white'
                        : 'border-transparent bg-slate-900/45 text-slate-200 hover:border-white/10 hover:bg-slate-900/90'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <p className="truncate text-xs font-semibold sm:text-[13px]">
                          {muscle.nameTr}
                        </p>
                        {studiedMuscleSet.has(muscle.id) && (
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                        )}
                        {starredMuscleSet.has(muscle.id) && (
                          <Star className="h-3.5 w-3.5 shrink-0 fill-amber-400 text-amber-400" />
                        )}
                      </div>
                      <p className="truncate text-[11px] italic text-slate-400">
                        {muscle.nameLa} · {MUSCLE_REGION_MAP[muscle.region].shortLabelTr}
                      </p>
                    </div>
                    <ChevronRight className="h-4 w-4 shrink-0 text-slate-500" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        {activeListTab === 'joints' && (
          <ul className="space-y-1">
            {filteredJoints.map((joint) => {
              const isSelected = selectedJointId === joint.id;
              return (
                <li key={joint.id}>
                  <button
                    type="button"
                    onClick={() => {
                      selectJointFromList(joint.id);
                      onSelectBone?.();
                    }}
                    className={`flex min-h-[52px] w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition-colors ${
                      isSelected
                        ? 'border-teal-500/70 bg-teal-500/15 text-white'
                        : 'border-transparent bg-slate-900/45 text-slate-200 hover:border-white/10 hover:bg-slate-900/90'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <p className="truncate text-xs font-semibold sm:text-[13px]">
                          {joint.nameTr}
                        </p>
                        {studiedJointSet.has(joint.id) && (
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                        )}
                        {starredJointSet.has(joint.id) && (
                          <Star className="h-3.5 w-3.5 shrink-0 fill-amber-400 text-amber-400" />
                        )}
                      </div>
                      <p className="truncate text-[11px] italic text-slate-400">
                        {joint.nameLa} · {JOINT_REGION_MAP[joint.jointRegion].shortLabelTr}
                      </p>
                    </div>
                    <ChevronRight className="h-4 w-4 shrink-0 text-slate-500" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        {activeListTab === 'nerves' && (
          <ul className="space-y-1">
            {filteredNerves.map((nerve) => {
              const isSelected = selectedNerveId === nerve.id;
              return (
                <li key={nerve.id}>
                  <button
                    type="button"
                    onClick={() => {
                      selectNerveFromList(nerve.id);
                      onSelectBone?.();
                    }}
                    className={`flex min-h-[52px] w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition-colors ${
                      isSelected
                        ? 'border-amber-400/70 bg-amber-500/15 text-white'
                        : 'border-transparent bg-slate-900/45 text-slate-200 hover:border-white/10 hover:bg-slate-900/90'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <p className="truncate text-xs font-semibold sm:text-[13px]">
                          {nerve.nameTr}
                        </p>
                        {studiedNerveSet.has(nerve.id) && (
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                        )}
                        {starredNerveSet.has(nerve.id) && (
                          <Star className="h-3.5 w-3.5 shrink-0 fill-amber-400 text-amber-400" />
                        )}
                      </div>
                      <p className="truncate text-[11px] text-slate-400">
                        <span className="italic">{nerve.nameLa}</span> ·{' '}
                        <span className="text-amber-300/90">{nerve.spinalRoots}</span> ·{' '}
                        {NERVE_PLEXUS_MAP[nerve.plexus].shortLabelTr}
                      </p>
                    </div>
                    <ChevronRight className="h-4 w-4 shrink-0 text-slate-500" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
          </>
        )}
      </div>
    </aside>
  );
}
