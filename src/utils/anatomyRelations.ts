import { BONES_BY_ID, BONES_DATA } from '../data/bones';
import { MUSCLES_BY_ID, MUSCLES_DATA } from '../data/muscles';
import { NERVES_BY_ID, NERVES_DATA } from '../data/nerves';
import { VESSELS_DATA } from '../data/vessels';
import type { MovementTag } from '../data/movementTags';
import type {
  BoneStructure,
  MuscleStructure,
  NerveStructure,
} from '../types/anatomy';

export interface CompartmentStructureCollection {
  compartment: string;
  bones: BoneStructure[];
  muscles: MuscleStructure[];
  nerves: NerveStructure[];
}

export interface AnatomyHierarchyNode {
  label: string;
  path: string;
  count: number;
  children: AnatomyHierarchyNode[];
}

/**
 * Verilen sinir ID'si tarafından innerve edilen tüm kas kartlarını döndürür.
 */
export function getMusclesByNerveId(nerveId: string): MuscleStructure[] {
  const nerve = NERVES_BY_ID[nerveId];
  if (!nerve) return [];
  const result: MuscleStructure[] = [];
  const seen = new Set<string>();

  for (const mId of nerve.innervatedMuscleIds) {
    const muscle = MUSCLES_BY_ID[mId];
    if (muscle && !seen.has(muscle.id)) {
      seen.add(muscle.id);
      result.push(muscle);
    }
  }
  return result;
}

/**
 * Verilen kas ID'sini innerve eden tüm doğrulanmış sinir kartlarını döndürür.
 */
export function getNervesByMuscleId(muscleId: string): NerveStructure[] {
  const muscle = MUSCLES_BY_ID[muscleId];
  if (!muscle) return [];
  const ids = muscle.innervatedByIds ?? [];
  return ids
    .map((nId) => NERVES_BY_ID[nId])
    .filter((n): n is NerveStructure => Boolean(n));
}

/**
 * Verilen kemik ID'sine tutunan (origo / insertio ilişkili) tüm kas kartlarını döndürür.
 */
export function getMusclesByBoneId(boneId: string): MuscleStructure[] {
  if (!BONES_BY_ID[boneId]) return [];
  return MUSCLES_DATA.filter((m) =>
    (m.attachedBoneIds ?? m.relatedBoneIds).includes(boneId),
  );
}

/**
 * Verilen standart hareket etiketine (MOVEMENT_TAGS) sahip tüm kas kartlarını döndürür.
 */
export function getStructuresByMovement(
  movementTag: MovementTag | string,
): MuscleStructure[] {
  return MUSCLES_DATA.filter((m) => (m.movements ?? []).includes(movementTag));
}

/**
 * Verilen kompartman yoluyla (tam eşleşme veya üst dal öneki) eşleşen
 * kemik, kas ve sinir kayıtlarını döndürür.
 */
export function getStructuresByCompartment(
  compartmentPath: string,
): CompartmentStructureCollection {
  const prefix = compartmentPath.trim();
  const matches = (value?: string) =>
    Boolean(value && (value === prefix || value.startsWith(`${prefix} >`)));

  return {
    compartment: prefix,
    bones: BONES_DATA.filter((b) => matches(b.compartment)),
    muscles: MUSCLES_DATA.filter((m) => matches(m.compartment)),
    nerves: NERVES_DATA.filter((n) => matches(n.compartment)),
  };
}

/**
 * Tüm kemik, kas ve sinir kayıtlarının `compartment` yollarından
 * hiyerarşik bölge > alt bölge > kompartman ağacını oluşturur.
 */
export function getAnatomyHierarchyTree(): AnatomyHierarchyNode[] {
  const rootMap = new Map<
    string,
    { node: AnatomyHierarchyNode; childMap: Map<string, any> }
  >();

  const insertPath = (fullPath: string | undefined) => {
    if (!fullPath) return;
    const segments = fullPath
      .split('>')
      .map((s) => s.trim())
      .filter(Boolean);
    if (segments.length === 0) return;

    let levelMap = rootMap;
    let builtPath = '';
    for (const seg of segments) {
      builtPath = builtPath ? `${builtPath} > ${seg}` : seg;
      let entry = levelMap.get(seg);
      if (!entry) {
        entry = {
          node: { label: seg, path: builtPath, count: 0, children: [] },
          childMap: new Map(),
        };
        levelMap.set(seg, entry);
      }
      entry.node.count += 1;
      levelMap = entry.childMap;
    }
  };

  for (const b of BONES_DATA) insertPath(b.compartment);
  for (const m of MUSCLES_DATA) insertPath(m.compartment);
  for (const n of NERVES_DATA) insertPath(n.compartment);
  for (const v of VESSELS_DATA) insertPath(v.compartment);

  const materialize = (
    map: Map<string, { node: AnatomyHierarchyNode; childMap: Map<string, any> }>,
  ): AnatomyHierarchyNode[] => {
    return Array.from(map.values())
      .sort((a, b) => a.node.label.localeCompare(b.node.label, 'tr-TR'))
      .map(({ node, childMap }) => ({
        ...node,
        children: materialize(childMap),
      }));
  };

  return materialize(rootMap);
}
