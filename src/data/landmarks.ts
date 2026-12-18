import { resolveMeshToBone } from './meshMap';
import type {
  AnatomicalLandmark,
  LandmarkDictionaryEntry,
  RawLandmarksPayload,
} from '../types/anatomy';

const LANDMARKS_URL = '/models/landmarks.json';

/**
 * Doğrulanmış temel FTR palpasyon ve klinik anatomi çıkıntı sözlüğü.
 * Tüm anahtarlar `public/models/landmarks.json` içindeki birebir `nameEn`
 * (küçük harf normalize) değerlerine karşılık gelir.
 * Sözlükte olmayan yüzlerce Z-Anatomy çıkıntısı için uydurma Türkçe çeviri
 * yapılmaz; orijinal `nameEn` değeri dürüstçe gösterilir.
 */
export const KEY_PALPATION_DICTIONARY: Record<string, LandmarkDictionaryEntry> = {
  // Omuz Kuşağı (Scapula)
  acromion: {
    nameLa: 'Acromion',
    nameTr: 'Akromion',
    isKeyPalpation: true,
    clinicalNote:
      'Omuzun en dış-üst kemik çıkıntısıdır; m. deltoideus üst sınırı ve subakromiyal aralık palpasyonunda temel referanstır.',
  },
  'spine of scapula': {
    nameLa: 'Spina scapulae',
    nameTr: 'Skapula Dikeni',
    isKeyPalpation: true,
    clinicalNote:
      'Skapula arka yüzünde kolayca palpe edilir; medial kökü T3 spinöz çıkıntı hizasına denk gelir.',
  },
  'coracoid process': {
    nameLa: 'Processus coracoideus',
    nameTr: 'Korakoid Çıkıntı',
    isKeyPalpation: true,
    clinicalNote:
      'Deltopektoral oluk içinde klavikula dış 1/3’ünün hemen altında derin palpasyonla hissedilir; m. pectoralis minor tutunma noktasıdır.',
  },
  'inferior angle of scapula': {
    nameLa: 'Angulus inferior scapulae',
    nameTr: 'Skapula Alt Açısı',
    isKeyPalpation: true,
    clinicalNote:
      'Anatomik pozisyonda yaklaşık T7 hizasındadır; kol elevasyonunda skapulohumeral ritim ve kanatlaşma değerlendirmesinde izlenir.',
  },
  'medial border of scapula': {
    nameLa: 'Margo medialis scapulae',
    nameTr: 'Skapula İç (Vertebral) Kenarı',
    isKeyPalpation: true,
    clinicalNote:
      'Omurgaya paralel uzanır; skapular diskinezi ve m. serratus anterior / rhomboid dengesizliği muayenesinde belirleyicidir.',
  },

  // Humerus
  'greater tubercle': {
    nameLa: 'Tuberculum majus',
    nameTr: 'Büyük Tüberkül (Humerus)',
    isKeyPalpation: true,
    clinicalNote:
      'Akromionun hemen lateral-altında yer alır; m. supraspinatus, infraspinatus ve teres minor tendonlarının tutunma bölgesidir.',
  },
  'lesser tubercle': {
    nameLa: 'Tuberculum minus',
    nameTr: 'Küçük Tüberkül (Humerus)',
    isKeyPalpation: true,
    clinicalNote:
      'Omuz ön yüzünde m. subscapularis tutunma noktasıdır; omuz iç-dış rotasyonu sırasında parmak altında hareketi hissedilir.',
  },
  'deltoid tuberosity': {
    nameLa: 'Tuberositas deltoidea',
    nameTr: 'Deltoid Tüberositası',
    isKeyPalpation: true,
    clinicalNote:
      'Humerus gövdesinin orta-lateral yüzünde m. deltoideus’un yapıştığı V biçimli pürüzlü alandır.',
  },
  'lateral epicondyle of humerus': {
    nameLa: 'Epicondylus lateralis humeri',
    nameTr: 'Humerus Dış Epikondili',
    isKeyPalpation: true,
    clinicalNote:
      'El bileği ekstansörlerinin ortak başlangıç noktasıdır; lateral epikondilit (tenisçi dirseği) palpasyonunda tipik hassasiyet gösterir.',
  },
  'medial epicondyle of humerus': {
    nameLa: 'Epicondylus medialis humeri',
    nameTr: 'Humerus İç Epikondili',
    isKeyPalpation: true,
    clinicalNote:
      'Önkol fleksörlerinin ortak kökenidir; hemen arkasındaki oluktan n. ulnaris yüzeyel geçer (golfçü dirseği ve kübital tünel referansı).',
  },
  'olecranon fossa': {
    nameLa: 'Fossa olecrani',
    nameTr: 'Olekranon Çukuru',
    isKeyPalpation: true,
    clinicalNote:
      'Dirsek tam ekstansiyonda iken ulnanın olekranon çıkıntısını içine alan arka çukurdur; dirsek ekstansiyon kısıtlılıklarında önemlidir.',
  },

  // Önkol (Ulna & Radius)
  olecranon: {
    nameLa: 'Olecranon',
    nameTr: 'Olekranon (Dirsek Çıkıntısı)',
    isKeyPalpation: true,
    clinicalNote:
      'Dirsek arkasında yüzeyel palpe edilir ve m. triceps brachii tutunma noktasıdır; dirsek 90° fleksiyonda iki epikondil ile eşkenar üçgen oluşturur.',
  },
  'head of radius': {
    nameLa: 'Caput radii',
    nameTr: 'Radius Başı',
    isKeyPalpation: true,
    clinicalNote:
      'Lateral epikondilin yaklaşık 2 cm distalinde, önkol pronasyon-supinasyon yaptırılırken parmak altında dönen yapı olarak palpe edilir.',
  },
  'radial styloid process': {
    nameLa: 'Processus styloideus radii',
    nameTr: 'Radius Stiloid Çıkıntısı',
    isKeyPalpation: true,
    clinicalNote:
      'El bileğinin başparmak tarafında en belirgin kemik uçtur; anatomik enfiye çukurunun proksimal sınırını oluşturur ve ulnar stiloidden daha distaldedir.',
  },
  'ulnar styloid process': {
    nameLa: 'Processus styloideus ulnae',
    nameTr: 'Ulna Stiloid Çıkıntısı',
    isKeyPalpation: true,
    clinicalNote:
      'El bileği ulnar (serçe parmak) tarafında arka-iç yüzde palpe edilir; TFCC ve distal radioulnar eklem muayenesinde referanstır.',
  },

  // Pelvis (Os coxae)
  'anterior superior iliac spine': {
    nameLa: 'Spina iliaca anterior superior (SIAS)',
    nameTr: 'SIAS (Ön Üst İliak Diken)',
    isKeyPalpation: true,
    clinicalNote:
      'Pelvik tilt, bacak boyu ölçümü (SIAS–medial malleol) ve Q açısı değerlendirmesinde en temel palpasyon referansıdır.',
  },
  'anterior inferior iliac spine': {
    nameLa: 'Spina iliaca anterior inferior (SIAI)',
    nameTr: 'SIAI (Ön Alt İliak Diken)',
    isKeyPalpation: true,
    clinicalNote:
      'SIAS’ın hemen altında-derinde yer alır; m. rectus femoris’in düz başının tutunma noktasıdır.',
  },
  'posterior superior iliac spine': {
    nameLa: 'Spina iliaca posterior superior (SIPS)',
    nameTr: 'SIPS (Arka Üst İliak Diken)',
    isKeyPalpation: true,
    clinicalNote:
      'Bel altındaki Venüs gamzeleri hizasında (S2 seviyesi) palpe edilir; sakroiliak eklem testleri ve pelvik simetri ölçümünde kullanılır.',
  },
  'iliac crest': {
    nameLa: 'Crista iliaca',
    nameTr: 'İliak Krista',
    isKeyPalpation: true,
    clinicalNote:
      'Bel yanlarında elle kolayca hissedilen üst kenardır; en yüksek noktası yaklaşık L4–L5 intervertebral aralığa karşılık gelir.',
  },
  'ischial tuberosity': {
    nameLa: 'Tuber ischiadicum',
    nameTr: 'İskiyadik Tüberositas (Oturma Çıkıntısı)',
    isKeyPalpation: true,
    clinicalNote:
      'Otururken ağırlığı taşıyan kemik çıkıntı ve hamstring kaslarının proksimal tutunma noktasıdır (proksimal hamstring tendinopatisi muayenesi).',
  },
  'pubic tubercle': {
    nameLa: 'Tuberculum pubicum',
    nameTr: 'Pubik Tüberkül',
    isKeyPalpation: true,
    clinicalNote:
      'Symphysis pubica’nın hemen lateralinde, lig. inguinale’nin medial tutunma noktasıdır; kasık ağrısı ve osteitis pubis değerlendirmesinde referanstır.',
  },

  // Femur
  'greater trochanter': {
    nameLa: 'Trochanter major',
    nameTr: 'Büyük Trokanter',
    isKeyPalpation: true,
    clinicalNote:
      'Kalça dış yanında kolayca palpe edilir; kalça abduktörleri tutunur, büyük trokanterik ağrı sendromu ve gonyometrik kalça ölçümünde eksen noktasıdır.',
  },
  'lesser trochanter': {
    nameLa: 'Trochanter minor',
    nameTr: 'Küçük Trokanter',
    isKeyPalpation: true,
    clinicalNote:
      'Femur proksimal posteromedialinde derinde yer alır; ana kalça fleksörü olan m. iliopsoas’ın tutunma noktasıdır.',
  },
  'head of femur': {
    nameLa: 'Caput femoris',
    nameTr: 'Femur Başı',
    isKeyPalpation: true,
    clinicalNote:
      'Acetabulum içinde kalça eklemini oluşturan küresel eklem başıdır; lig. inguinale orta noktasının hemen altında derinde projekte olur.',
  },
  'neck of femur': {
    nameLa: 'Collum femoris',
    nameTr: 'Femur Boynu',
    isKeyPalpation: true,
    clinicalNote:
      'Caput femoris’i gövdeye bağlar; inklinasyon (koksa vara/valga) ve anteversiyon açıları yürüyüş biyomekaniğini doğrudan belirler.',
  },
  'lateral epicondyle of femur': {
    nameLa: 'Epicondylus lateralis femoris',
    nameTr: 'Femur Dış Epikondili',
    isKeyPalpation: true,
    clinicalNote:
      'Diz dış yanında lig. collaterale fibulare tutunma noktası ve iliotibial bant sürtünme sendromu palpasyon bölgesidir.',
  },
  'medial epicondyle of femur': {
    nameLa: 'Epicondylus medialis femoris',
    nameTr: 'Femur İç Epikondili',
    isKeyPalpation: true,
    clinicalNote:
      'Diz iç yanında lig. collaterale tibiale’nin üst tutunma noktasıdır; hemen üstünde tuberculum adductorium bulunur.',
  },

  // Bacak ve Ayak
  'tibial tuberosity': {
    nameLa: 'Tuberositas tibiae',
    nameTr: 'Tibial Tüberositas',
    isKeyPalpation: true,
    clinicalNote:
      'Diz kapağının hemen altında lig. patellae’nin yapıştığı belirgin çıkıntıdır; Q açısı alt referansı ve Osgood-Schlatter hassasiyet noktasıdır.',
  },
  'medial malleolus': {
    nameLa: 'Malleolus medialis',
    nameTr: 'İç Malleol (Medial Malleol)',
    isKeyPalpation: true,
    clinicalNote:
      'Ayak bileği iç yanındaki tibia çıkıntısıdır; deltoid bağ tutunur ve bacak boyu ölçümünde distal referans noktasıdır.',
  },
  'lateral malleolus': {
    nameLa: 'Malleolus lateralis',
    nameTr: 'Dış Malleol (Lateral Malleol)',
    isKeyPalpation: true,
    clinicalNote:
      'Fibulanın distal ucudur; medial malleolden daha distale ve posteriora uzanır, lateral ayak bileği burkulmalarında (ATFL/CFL) temel referanstır.',
  },
  'head of fibula': {
    nameLa: 'Caput fibulae',
    nameTr: 'Fibula Başı',
    isKeyPalpation: true,
    clinicalNote:
      'Diz dış-alt yanında palpe edilir; hemen altındaki collum fibulae’den n. fibularis communis yüzeyel geçer (düşük ayak risk bölgesi).',
  },
  'calcaneal tubercle': {
    nameLa: 'Tuber calcanei',
    nameTr: 'Kalkaneal Tüberkül (Topuk Çıkıntısı)',
    isKeyPalpation: true,
    clinicalNote:
      'Topuğun arka-alt destek noktasıdır; Aşil tendonu arka yüze, plantar fasya alt yüze tutunur (plantar fasiit ve Aşil tendinopatisi muayenesi).',
  },
  'sustentaculum tali': {
    nameLa: 'Sustentaculum tali',
    nameTr: 'Sustentaculum Tali',
    isKeyPalpation: true,
    clinicalNote:
      'Medial malleolun yaklaşık bir parmak altında palpe edilen medial kalkaneus rafıdır; subtalar nötral pozisyon ve pes planus değerlendirmesinde önemlidir.',
  },

  // Göğüs, Kafa ve Omurga
  'sternal angle': {
    nameLa: 'Angulus sterni (Louis Açısı)',
    nameTr: 'Sternal Açı (Louis Açısı)',
    isKeyPalpation: true,
    clinicalNote:
      'Manubrium ve corpus sterni birleşimindeki belirgin sırt olup tam 2. kaburga hizasındadır; kaburga sayımında ana klinik kılavuzdur.',
  },
  'external occipital protuberance': {
    nameLa: 'Protuberantia occipitalis externa (Inion)',
    nameTr: 'Dış Oksipital Çıkıntı (İnion)',
    isKeyPalpation: true,
    clinicalNote:
      'Kafatasının arka orta hattındaki belirgin kemik çıkıntıdır; lig. nuchae ve üst trapezius tutunma referansıdır.',
  },
  'mastoid process': {
    nameLa: 'Processus mastoideus',
    nameTr: 'Mastoid Çıkıntı',
    isKeyPalpation: true,
    clinicalNote:
      'Kulak memesinin hemen arkasında palpe edilir; m. sternocleidomastoideus tutunması ve kraniyoservikal postür değerlendirmesi için ana noktadır.',
  },
  'spinous process': {
    nameLa: 'Processus spinosus',
    nameTr: 'Spinöz Çıkıntı',
    isKeyPalpation: true,
    clinicalNote:
      'Omurga arka orta hattında palpe edilen dikensi çıkıntıdır; segmental omurga mobilitesi ve postür hizalama muayenesinde kullanılır.',
  },
};

let cachedLandmarksPromise: Promise<AnatomicalLandmark[]> | null = null;

/**
 * `/models/landmarks.json` dosyasını bir kez güvenli biçimde yükler.
 * Dosya yoksa veya SPA HTML fallback dönerse çökmeden boş liste döndürür.
 */
export function loadLandmarksOnce(): Promise<AnatomicalLandmark[]> {
  if (cachedLandmarksPromise) {
    return cachedLandmarksPromise;
  }

  cachedLandmarksPromise = (async () => {
    try {
      const res = await fetch(LANDMARKS_URL, { cache: 'force-cache' });
      if (!res.ok) return [];

      const contentType = (res.headers.get('content-type') ?? '').toLowerCase();
      if (contentType.includes('text/html') || contentType.includes('text/plain')) {
        return [];
      }

      const payload = (await res.json()) as Partial<RawLandmarksPayload>;
      if (!Array.isArray(payload.landmarks)) return [];

      const enriched: AnatomicalLandmark[] = [];

      payload.landmarks.forEach((raw, idx) => {
        if (
          !raw ||
          typeof raw.nameEn !== 'string' ||
          typeof raw.meshName !== 'string' ||
          !Array.isArray(raw.position) ||
          raw.position.length !== 3
        ) {
          return;
        }

        const match = resolveMeshToBone(raw.meshName);
        const key = raw.nameEn.trim().toLowerCase();
        const dictEntry = KEY_PALPATION_DICTIONARY[key];

        // "Spinous process" yalnızca omurlarda palpasyon noktası olarak işaretlenir
        const isValidKeyPalpation =
          Boolean(dictEntry?.isKeyPalpation) &&
          (key !== 'spinous process' ||
            raw.meshName.toLowerCase().includes('vertebra'));

        enriched.push({
          id: `lm_${idx}_${raw.meshName}_${raw.nameEn}`,
          nameEn: raw.nameEn.trim(),
          nameLa: dictEntry ? dictEntry.nameLa : null,
          nameTr: dictEntry ? dictEntry.nameTr : null,
          clinicalNote: dictEntry ? dictEntry.clinicalNote : null,
          isKeyPalpation: isValidKeyPalpation,
          meshName: raw.meshName.trim(),
          boneId: match.boneId,
          auxiliaryId: match.auxiliaryId,
          side: match.side,
          position: [raw.position[0], raw.position[1], raw.position[2]],
        });
      });

      return enriched;
    } catch {
      return [];
    }
  })();

  return cachedLandmarksPromise;
}

/**
 * Seçili kemik veya spesifik 3D mesh'e ait görünür çıkıntıları döndürür.
 * Temel FTR palpasyon noktaları üstte listelenir.
 */
export function getLandmarksForSelection(
  allLandmarks: AnatomicalLandmark[],
  params: {
    selectedMeshName: string | null;
    selectedBoneId: string | null;
    selectedAuxiliaryId: string | null;
    hiddenMeshNames: string[];
  },
): AnatomicalLandmark[] {
  const { selectedMeshName, selectedBoneId, selectedAuxiliaryId, hiddenMeshNames } =
    params;
  if (!selectedMeshName && !selectedBoneId && !selectedAuxiliaryId) {
    return [];
  }

  const hiddenSet = new Set(hiddenMeshNames);

  const filtered = allLandmarks.filter((lm) => {
    if (hiddenSet.has(lm.meshName)) return false;
    if (selectedMeshName) return lm.meshName === selectedMeshName;
    if (selectedBoneId) return lm.boneId === selectedBoneId;
    if (selectedAuxiliaryId) return lm.auxiliaryId === selectedAuxiliaryId;
    return false;
  });

  return filtered.sort((a, b) => {
    if (a.isKeyPalpation !== b.isKeyPalpation) {
      return a.isKeyPalpation ? -1 : 1;
    }
    const labelA = a.nameTr ?? a.nameEn;
    const labelB = b.nameTr ?? b.nameEn;
    return labelA.localeCompare(labelB, 'tr-TR');
  });
}

/**
 * FTR Palpasyon Modu için tüm iskeletteki yalnızca temel palpasyon noktalarını döndürür.
 */
export function getKeyPalpationLandmarks(
  allLandmarks: AnatomicalLandmark[],
  hiddenMeshNames: string[],
): AnatomicalLandmark[] {
  const hiddenSet = new Set(hiddenMeshNames);
  return allLandmarks.filter(
    (lm) => lm.isKeyPalpation && !hiddenSet.has(lm.meshName),
  );
}
