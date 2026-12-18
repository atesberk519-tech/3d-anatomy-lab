/**
 * 3D ANATOMY LAB — Temel Tip Tanımları (FAZ 1 + FAZ 2 + FAZ 2.5 + Çalışma & Sınav Modu)
 */

export type CameraPreset = 'front' | 'back' | 'right' | 'left' | 'top' | 'bottom';

export type ModelLoadStatus = 'idle' | 'checking' | 'missing' | 'loading' | 'loaded' | 'error';

export type AnatomicalSystemId =
  | 'skeletal'
  | 'muscular'
  | 'nervous'
  | 'cardiovascular'
  | 'respiratory'
  | 'digestive'
  | 'urinary'
  | 'reproductive'
  | 'endocrine'
  | 'lymphatic'
  | 'integumentary';

export type BoneRegion =
  | 'cranium'
  | 'spine'
  | 'thorax'
  | 'shoulder_girdle'
  | 'upper_limb'
  | 'pelvis'
  | 'lower_limb';

export type BoneClass = 'uzun' | 'kısa' | 'yassı' | 'düzensiz' | 'sesamoid' | 'karma';

export type BonePairing = 'paired' | 'unpaired';

export type AnatomicalSide = 'left' | 'right' | 'midline';

export type StudyMode = 'explore' | 'laterality';

export type MobileSheetState = 'minimized' | 'half' | 'full';

export type BoneProgressFilter = 'all' | 'starred' | 'unstudied' | 'wrong';

// ===================== PRATİK (ÇAN) SINAV TİPLERİ =====================

export type QuizMode = 'find_on_3d' | 'identify_from_3d';

export type QuizNameFormat = 'both' | 'latin' | 'turkish';

export type QuizScope = 'all' | 'region' | 'starred' | 'wrong';

export type QuizQuestionCountOption = 5 | 10 | 15 | 'all';

export type QuizTimerSeconds = 0 | 30 | 60;

export type QuizStage = 'idle' | 'setup' | 'active' | 'summary';

export type QuizAnswerStatus = 'correct' | 'wrong' | 'timeout';

export interface QuizConfig {
  mode: QuizMode;
  nameFormat: QuizNameFormat;
  scope: QuizScope;
  region: BoneRegion;
  questionCount: QuizQuestionCountOption;
  timerSeconds: QuizTimerSeconds;
  askLaterality: boolean;
}

export interface QuizQuestion {
  id: string;
  targetBoneId: string;
  targetSide: 'left' | 'right' | null;
  /** 3D Üzerinden Tanı modunda 4 şık (1 doğru + 3 akıllı çeldirici) */
  options: string[];
}

export interface QuizAnswerRecord {
  question: QuizQuestion;
  status: QuizAnswerStatus;
  pickedBoneId: string | null;
  pickedMeshName: string | null;
  pickedSide: AnatomicalSide | null;
  pickedPartLabel: string | null;
  feedbackTitle: string;
  feedbackDetail: string;
}

export interface QuizLifetimeStats {
  totalQuestionsSolved: number;
  totalCorrect: number;
  completedQuizzes: number;
}

// ===================== ANATOMİK VERİ TİPLERİ =====================

export interface BoneArticulation {
  label: string;
  boneId?: string;
}

export interface LateralityTip {
  axis: string;
  criterion: string;
}

export interface BoneStructure {
  id: string;
  nameTr: string;
  nameLa: string;
  aliases?: string[];
  region: BoneRegion;
  boneClass: BoneClass;
  side: BonePairing;
  summary: string;
  anatomicalLocation: string;
  parts: string[];
  landmarks: string[];
  articulations: BoneArticulation[];
  muscleAttachmentsSummary: string;
  clinicalRelevance: string;
  lateralityTips: LateralityTip[];
}

export interface AuxiliaryStructureMeta {
  id: string;
  nameTr: string;
  nameLa: string;
  categoryLabel: string;
  summary: string;
  anatomicalNote: string;
  relatedBoneId?: string;
  relatedBoneLabel?: string;
}

export interface BoneRegionMeta {
  id: BoneRegion;
  labelTr: string;
  shortLabelTr: string;
}

export type MeshMatchKind = 'bone' | 'auxiliary' | 'unmatched';

export interface MeshMatchResult {
  matched: boolean;
  kind: MeshMatchKind;
  boneId: string | null;
  auxiliaryId: string | null;
  side: AnatomicalSide;
  displayPartName: string;
  normalizedKey: string;
  rawMeshName: string;
}

export interface MeshMappingSummary {
  totalMeshes: number;
  matchedBoneCount: number;
  matchedAuxiliaryCount: number;
  matchedCount: number;
  unmatchedCount: number;
  matchPercentage: number;
  matchedEntries: Array<{
    meshName: string;
    kind: 'bone' | 'auxiliary';
    targetId: string;
    side: AnatomicalSide;
    partLabel: string;
  }>;
  unmatchedMeshNames: string[];
}

export interface ModelInspectionStats {
  meshCount: number;
  triangleCount: number;
  meshNames: string[];
  boundingSize: [number, number, number];
  fileSizeBytes: number | null;
}

// ===================== 3D ANATOMİK ÇIKINTI (LANDMARK) TİPLERİ =====================

export interface RawLandmarkEntry {
  nameEn: string;
  meshName: string;
  position: [number, number, number];
  normal: [number, number, number];
}

export interface RawLandmarksPayload {
  source: string;
  count: number;
  landmarks: RawLandmarkEntry[];
}

export interface LandmarkDictionaryEntry {
  nameLa: string;
  nameTr: string;
  isKeyPalpation: boolean;
  clinicalNote: string;
}

export interface AnatomicalLandmark {
  id: string;
  nameEn: string;
  nameLa: string | null;
  nameTr: string | null;
  clinicalNote: string | null;
  isKeyPalpation: boolean;
  meshName: string;
  boneId: string | null;
  auxiliaryId: string | null;
  side: AnatomicalSide;
  /** Ham (dönüştürülmemiş) glTF sahne koordinatı — model transform grubu içinde kullanılır */
  position: [number, number, number];
}

// ===================== FAZ 3: KAS SİSTEMİ TİPLERİ =====================

export type MuscleRegion =
  | 'head_neck'
  | 'back'
  | 'thorax'
  | 'abdomen'
  | 'shoulder'
  | 'arm'
  | 'forearm'
  | 'hand'
  | 'hip_gluteal'
  | 'thigh'
  | 'leg'
  | 'foot';

export type MuscleLayerDepth = 'superficial' | 'deep';

export type MuscleMeshCategory = 'muscle' | 'tendon' | 'fascia';

export type LayerPreset =
  | 'skeleton_only'
  | 'skeleton_and_muscles'
  | 'insertions_view'
  | 'muscles_only';

export type InsertionAttachmentType = 'origin' | 'insertion' | 'unknown';

export interface InsertionMeshMatchResult {
  matched: boolean;
  muscleId: string | null;
  attachmentType: InsertionAttachmentType;
  side: AnatomicalSide;
  displayMuscleName: string;
  rawMeshName: string;
}

export interface InsertionMappingSummary {
  totalMeshes: number;
  originCount: number;
  insertionCount: number;
  unknownCount: number;
  matchedCoreCount: number;
  uniqueCoreMusclesCovered: number;
}

export type AnatomyListTab = 'bones' | 'muscles';

export interface MuscleRegionMeta {
  id: MuscleRegion;
  labelTr: string;
  shortLabelTr: string;
}

export interface MuscleStructure {
  id: string;
  nameTr: string;
  nameLa: string;
  aliases?: string[];
  region: MuscleRegion;
  layer: MuscleLayerDepth;
  summary: string;
  origo: string;
  insertio: string;
  innervation: string;
  actions: string[];
  synergists: string[];
  antagonists: string[];
  relatedJoints: string[];
  /** bones.ts içindeki gerçek kemik ID'leri (sistemler arası tıklanabilir köprü) */
  relatedBoneIds: string[];
  clinicalRelevance: string;
}

export interface MuscleMeshMatchResult {
  matched: boolean;
  muscleId: string | null;
  category: MuscleMeshCategory;
  side: AnatomicalSide;
  displayPartName: string;
  rawMeshName: string;
}

export interface MuscleMappingSummary {
  totalMeshes: number;
  matchedCoreCount: number;
  unmappedCount: number;
  byCategory: Record<MuscleMeshCategory, number>;
  uniqueCoreMusclesCovered: number;
}

export interface WebGLSupportResult {
  supported: boolean;
  version: 'webgl2' | 'webgl' | null;
  reason?: string;
}

export type CameraCommand =
  | { type: 'preset'; preset: CameraPreset; seq: number }
  | { type: 'zoom'; direction: 'in' | 'out'; seq: number }
  | { type: 'reset'; seq: number }
  | { type: 'focus'; center: [number, number, number]; radius: number; seq: number };
