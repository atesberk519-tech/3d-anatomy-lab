import { resolveMeshToBone } from './meshMap';
import type {
  AnatomicalLandmark,
  LandmarkDictionaryEntry,
  RawLandmarksPayload,
} from '../types/anatomy';

const LANDMARKS_URL = '/models/landmarks.json';

/** 3D uzayda (ham glTF metre cinsinden) 1.2 cm'den yakın noktaların üst üste binmesini önler */
export const LANDMARK_MIN_SEPARATION_M = 0.012;

/**
 * Doğrulanmış temel FTR palpasyon ve klinik anatomi çıkıntı sözlüğü.
 * Tüm anahtarlar `public/models/landmarks.json` içindeki birebir `nameEn`
 * (küçük harf normalize) değerleriyle doğrulanmıştır.
 */
export const KEY_PALPATION_DICTIONARY: Record<string, LandmarkDictionaryEntry> = {
  // Omuz Kuşağı (Scapula & Clavicula)
  acromion: {
    nameLa: 'Acromion',
    nameTr: 'Akromiyon',
    isKeyPalpation: true,
    clinicalNote:
      'Omuzun en dış-üst tepe noktasıdır; cilt altından doğrudan hissedilir ve gonyometrik omuz ölçümü referansıdır.',
  },
  'spine of scapula': {
    nameLa: 'Spina scapulae',
    nameTr: 'Skapula Dikeni',
    isKeyPalpation: true,
    clinicalNote:
      'Skapula arka yüzünde enine uzanır; medial kökü yaklaşık T3 spinöz çıkıntı hizasına denk gelir.',
  },
  'coracoid process': {
    nameLa: 'Processus coracoideus',
    nameTr: 'Korakoid Çıkıntı',
    isKeyPalpation: true,
    clinicalNote:
      'Klavikula dış 1/3’ünün hemen altında deltopektoral olukta derin palpasyonla hissedilir; m. pectoralis minor tutunur.',
  },
  'inferior angle of scapula': {
    nameLa: 'Angulus inferior scapulae',
    nameTr: 'Skapula Alt Açısı',
    isKeyPalpation: true,
    clinicalNote:
      'Anatomik pozisyonda yaklaşık T7 hizasındadır; kol elevasyonunda skapulohumeral ritim takibinde izlenir.',
  },
  'medial border of scapula': {
    nameLa: 'Margo medialis scapulae',
    nameTr: 'Skapula İç Kenarı',
    isKeyPalpation: true,
    clinicalNote:
      'Omurgaya paralel seyreder; kanat skapula ve skapular diskinezi muayenesinin ana referans kenarıdır.',
  },
  'sternal articular surface': {
    nameLa: 'Facies articularis sternalis',
    nameTr: 'Klavikula Sternal Ucu',
    isKeyPalpation: true,
    clinicalNote:
      'Sternoklaviküler eklemde juguler çentiğin hemen yanında palpe edilir; omuz elevasyonunda hareketi hissedilir.',
  },

  // Humerus
  'greater tubercle': {
    nameLa: 'Tuberculum majus',
    nameTr: 'Büyük Tüberkül',
    isKeyPalpation: true,
    clinicalNote:
      'Akromiyonun hemen lateral-altında yer alır; m. supraspinatus, infraspinatus ve teres minor tendonları tutunur.',
  },
  'lesser tubercle': {
    nameLa: 'Tuberculum minus',
    nameTr: 'Küçük Tüberkül',
    isKeyPalpation: true,
    clinicalNote:
      'Omuz ön yüzünde m. subscapularis tutunma noktasıdır; kol iç-dış rotasyonunda parmak altında hareket eder.',
  },
  'deltoid tuberosity': {
    nameLa: 'Tuberositas deltoidea',
    nameTr: 'Deltoid Tüberositası',
    isKeyPalpation: true,
    clinicalNote:
      'Humerus gövdesi orta-lateral yüzünde m. deltoideus’un yapıştığı pürüzlü kemik kabartısıdır.',
  },
  'lateral epicondyle of humerus': {
    nameLa: 'Epicondylus lateralis humeri',
    nameTr: 'Humerus Dış Epikondili',
    isKeyPalpation: true,
    clinicalNote:
      'El bileği ekstansörlerinin ortak kökenidir; lateral epikondilit (tenisçi dirseği) palpasyonunda tipik hassasiyet gösterir.',
  },
  'medial epicondyle of humerus': {
    nameLa: 'Epicondylus medialis humeri',
    nameTr: 'Humerus İç Epikondili',
    isKeyPalpation: true,
    clinicalNote:
      'Önkol fleksörlerinin kökenidir; hemen arkasındaki oluktan n. ulnaris yüzeyel geçer (golfçü dirseği noktası).',
  },
  'olecranon fossa': {
    nameLa: 'Fossa olecrani',
    nameTr: 'Olekranon Çukuru',
    isKeyPalpation: true,
    clinicalNote:
      'Dirsek tam ekstansiyondayken olekranon çıkıntısını içine alan arka çukurdur.',
  },

  // Ulna & Radius
  olecranon: {
    nameLa: 'Olecranon',
    nameTr: 'Olekranon',
    isKeyPalpation: true,
    clinicalNote:
      'Dirsek arkasında yüzeyel palpe edilir; m. triceps brachii tutunur ve 90° fleksiyonda iki epikondille eşkenar üçgen oluşturur.',
  },
  'coronoid process of ulna': {
    nameLa: 'Processus coronoideus ulnae',
    nameTr: 'Ulna Koronoid Çıkıntısı',
    isKeyPalpation: true,
    clinicalNote:
      'Dirsek ön eklem stabilitesinin temel kemik desteğidir; hemen altına m. brachialis tutunur.',
  },
  'head of ulna': {
    nameLa: 'Caput ulnae',
    nameTr: 'Ulna Başı',
    isKeyPalpation: true,
    clinicalNote:
      'El bileği arka-iç yüzünde yuvarlak çıkıntı olarak kolayca palpe edilir; distal radioulnar eklem referansıdır.',
  },
  'ulnar styloid process': {
    nameLa: 'Processus styloideus ulnae',
    nameTr: 'Ulna Stiloid Çıkıntısı',
    isKeyPalpation: true,
    clinicalNote:
      'El bileği serçe parmak tarafında arka-iç yüzde palpe edilir; TFCC ve ulnar bilek ağrısı muayenesinde referanstır.',
  },
  'head of radius': {
    nameLa: 'Caput radii',
    nameTr: 'Radius Başı',
    isKeyPalpation: true,
    clinicalNote:
      'Lateral epikondilin ~2 cm distalinde, önkol pronasyon-supinasyon yaparken parmak altında dönen yapı olarak hissedilir.',
  },
  'radial tuberosity': {
    nameLa: 'Tuberositas radii',
    nameTr: 'Radial Tüberositas',
    isKeyPalpation: true,
    clinicalNote:
      'Radius boynunun distal-medialinde yer alan, m. biceps brachii tendonunun ana tutunma çıkıntısıdır.',
  },
  'dorsal radial tubercle': {
    nameLa: 'Tuberculum dorsale (Lister)',
    nameTr: 'Lister Tüberkülü',
    isKeyPalpation: true,
    clinicalNote:
      'Distal radius sırtında palpe edilen çıkıntıdır; m. extensor pollicis longus tendonu hemen ulnarından döner.',
  },
  'radial styloid process': {
    nameLa: 'Processus styloideus radii',
    nameTr: 'Radius Stiloid Çıkıntısı',
    isKeyPalpation: true,
    clinicalNote:
      'El bileği başparmak tarafında anatomik enfiye çukurunun proksimal sınırını oluşturan belirgin kemik uçtur.',
  },

  // Pelvis (Os coxae)
  'anterior superior iliac spine': {
    nameLa: 'Spina iliaca anterior superior (SIAS)',
    nameTr: 'SIAS (Ön Üst İliak Diken)',
    isKeyPalpation: true,
    clinicalNote:
      'Pelvik tilt, bacak boyu ölçümü (SIAS–medial malleol) ve Q açısı değerlendirmesinde en temel palpasyon noktasıdır.',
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
      'Bel altındaki gamzeler hizasında (S2 seviyesi) palpe edilir; sakroiliak eklem testlerinde ana referanstır.',
  },
  'iliac crest': {
    nameLa: 'Crista iliaca',
    nameTr: 'İliak Krista',
    isKeyPalpation: true,
    clinicalNote:
      'Bel yanlarında elle kolayca hissedilen üst kenardır; en yüksek noktası yaklaşık L4–L5 aralığı hizasındadır.',
  },
  'ischial tuberosity': {
    nameLa: 'Tuber ischiadicum',
    nameTr: 'İskiyadik Tüberositas',
    isKeyPalpation: true,
    clinicalNote:
      'Oturma ağırlığını taşıyan kemik çıkıntı ve hamstring kaslarının proksimal başlangıç noktasıdır.',
  },
  'pubic tubercle': {
    nameLa: 'Tuberculum pubicum',
    nameTr: 'Pubik Tüberkül',
    isKeyPalpation: true,
    clinicalNote:
      'Symphysis pubica’nın hemen yanında lig. inguinale medial tutunma ve kasık ağrısı palpasyon noktasıdır.',
  },

  // Femur
  'greater trochanter': {
    nameLa: 'Trochanter major',
    nameTr: 'Büyük Trokanter',
    isKeyPalpation: true,
    clinicalNote:
      'Kalça dış yanında doğrudan palpe edilir; kalça abduktörleri tutunur ve gonyometrik kalça ölçümü eksenidir.',
  },
  'lesser trochanter': {
    nameLa: 'Trochanter minor',
    nameTr: 'Küçük Trokanter',
    isKeyPalpation: true,
    clinicalNote:
      'Femur proksimal arka-iç yüzünde derinde bulunur; ana kalça fleksörü m. iliopsoas buraya tutunur.',
  },
  'head of femur': {
    nameLa: 'Caput femoris',
    nameTr: 'Femur Başı',
    isKeyPalpation: true,
    clinicalNote:
      'Acetabulum içinde kalça eklemini oluşturan küresel eklem başıdır; lig. inguinale orta noktasının hemen altında derindedir.',
  },
  'neck of femur': {
    nameLa: 'Collum femoris',
    nameTr: 'Femur Boynu',
    isKeyPalpation: true,
    clinicalNote:
      'Femur başını gövdeye bağlar; koksa vara/valga ve anteversiyon açıları yürüyüş biyomekaniğini belirler.',
  },
  'lateral epicondyle of femur': {
    nameLa: 'Epicondylus lateralis femoris',
    nameTr: 'Femur Dış Epikondili',
    isKeyPalpation: true,
    clinicalNote:
      'Diz dış yanında lig. collaterale fibulare tutunma noktası ve iliotibial bant sürtünme sendromu bölgesidir.',
  },
  'medial epicondyle of femur': {
    nameLa: 'Epicondylus medialis femoris',
    nameTr: 'Femur İç Epikondili',
    isKeyPalpation: true,
    clinicalNote:
      'Diz iç yanında lig. collaterale tibiale’nin üst tutunma noktası olarak palpe edilir.',
  },

  // Tibia, Fibula ve Ayak
  'tibial tuberosity': {
    nameLa: 'Tuberositas tibiae',
    nameTr: 'Tibial Tüberositas',
    isKeyPalpation: true,
    clinicalNote:
      'Diz kapağının hemen altında lig. patellae tutunma çıkıntısıdır; Q açısı alt referansı ve Osgood-Schlatter noktasıdır.',
  },
  'tubercle of iliotibial tract': {
    nameLa: 'Tuberculum tractus iliotibialis (Gerdy)',
    nameTr: 'Gerdy Tüberkülü',
    isKeyPalpation: true,
    clinicalNote:
      'Tibial tüberositasın dış-üstünde palpe edilir; tractus iliotibialis’in distal tutunma noktasıdır.',
  },
  'medial condyle of tibia': {
    nameLa: 'Condylus medialis tibiae',
    nameTr: 'Tibia İç Kondili',
    isKeyPalpation: true,
    clinicalNote:
      'Diz iç eklem çizgisinin hemen altında palpe edilir; medial menisküs ve pes anserinus komşuluğundadır.',
  },
  'lateral condyle of tibia': {
    nameLa: 'Condylus lateralis tibiae',
    nameTr: 'Tibia Dış Kondili',
    isKeyPalpation: true,
    clinicalNote:
      'Diz dış eklem çizgisinin hemen altında yer alır; fibula başı ile proksimal tibiofibular eklem yapar.',
  },
  'medial malleolus': {
    nameLa: 'Malleolus medialis',
    nameTr: 'İç Malleol',
    isKeyPalpation: true,
    clinicalNote:
      'Ayak bileği iç yanındaki belirgin tibia çıkıntısıdır; bacak boyu ölçümünün distal referans noktasıdır.',
  },
  'head of fibula': {
    nameLa: 'Caput fibulae',
    nameTr: 'Fibula Başı',
    isKeyPalpation: true,
    clinicalNote:
      'Diz dış-alt yanında palpe edilir; hemen altındaki boyundan n. fibularis communis yüzeyel geçer.',
  },
  'lateral malleolus': {
    nameLa: 'Malleolus lateralis',
    nameTr: 'Dış Malleol',
    isKeyPalpation: true,
    clinicalNote:
      'Fibulanın distal ucudur; medial malleolden daha aşağı ve arkaya uzanır, ayak bileği burkulmalarında temel referanstır.',
  },
  'calcaneal tubercle': {
    nameLa: 'Tuber calcanei',
    nameTr: 'Kalkaneal Tüberkül',
    isKeyPalpation: true,
    clinicalNote:
      'Topuğun arka-alt destek çıkıntısıdır; Aşil tendonu ve plantar fasya tutunma bölgesidir.',
  },
  'sustentaculum tali': {
    nameLa: 'Sustentaculum tali',
    nameTr: 'Sustentaculum Tali',
    isKeyPalpation: true,
    clinicalNote:
      'İç malleolun ~1 parmak altında palpe edilir; subtalar nötral pozisyon ve düz tabanlık değerlendirmesinde önemlidir.',
  },
  'trochlea of talus': {
    nameLa: 'Trochlea tali',
    nameTr: 'Talus Trokleası',
    isKeyPalpation: true,
    clinicalNote:
      'Ayak bileği (talokrural) eklem makarasını oluşturur; plantar fleksiyonda ön eklem aralığında hissedilir.',
  },
  'tarsal sinus': {
    nameLa: 'Sinus tarsi',
    nameTr: 'Sinus Tarsi',
    isKeyPalpation: true,
    clinicalNote:
      'Dış malleolun ön-altındaki çukurluktur; ayak bileği inversiyon burkulmalarında hassasiyet gösteren ana alandır.',
  },

  // Göğüs, Kafa, Omurga ve Sakrum
  'sternal angle': {
    nameLa: 'Angulus sterni (Louis Açısı)',
    nameTr: 'Sternal Açı (Louis)',
    isKeyPalpation: true,
    clinicalNote:
      'Manubrium ve gövde birleşimindeki belirgin enine sırttır; tam 2. kaburga hizasını gösterir.',
  },
  'manubrium of sternum': {
    nameLa: 'Manubrium sterni',
    nameTr: 'Sternum Manubriumu',
    isKeyPalpation: true,
    clinicalNote:
      'Sternumun en üst geniş parçasıdır; üst kenarındaki juguler çentik kolayca palpe edilir.',
  },
  'costal groove': {
    nameLa: 'Sulcus costae',
    nameTr: 'Kosta Oluğu',
    isKeyPalpation: true,
    clinicalNote:
      'Kaburganın alt-iç kenarında interkostal damar ve sinir paketinin seyrettiği oluktur.',
  },
  'external occipital protuberance': {
    nameLa: 'Protuberantia occipitalis externa',
    nameTr: 'Dış Oksipital Çıkıntı (İnion)',
    isKeyPalpation: true,
    clinicalNote:
      'Kafatasının arka orta hattındaki belirgin kemik kabartıdır; üst trapezius ve lig. nuchae tutunma referansıdır.',
  },
  'mastoid process': {
    nameLa: 'Processus mastoideus',
    nameTr: 'Mastoid Çıkıntı',
    isKeyPalpation: true,
    clinicalNote:
      'Kulak memesinin hemen arkasında palpe edilir; m. sternocleidomastoideus tutunma noktasıdır.',
  },
  'mental tubercle': {
    nameLa: 'Tuberculum mentale',
    nameTr: 'Mental Tüberkül',
    isKeyPalpation: true,
    clinicalNote:
      'Alt çene ucunun ön-alt yan kabartısıdır; mandibula simetrisi ve çene hattı palpasyonunda referanstır.',
  },
  'dens axis': {
    nameLa: 'Dens axis',
    nameTr: 'Dens Axis (C2)',
    isKeyPalpation: true,
    clinicalNote:
      'Axis (C2) gövdesinden yukarı uzanan ve başın rotasyon hareketinin yarısını sağlayan eksen çıkıntısıdır.',
  },
  'foramen transversarium': {
    nameLa: 'Foramen transversarium',
    nameTr: 'Transvers Foramen',
    isKeyPalpation: true,
    clinicalNote:
      'Servikal omurlara özgüdür; C1–C6 içinden a. vertebralis geçer (servikal manipülasyon güvenliği açısından kritiktir).',
  },
  'spinous process': {
    nameLa: 'Processus spinosus',
    nameTr: 'Spinöz Çıkıntı',
    isKeyPalpation: true,
    clinicalNote:
      'Omurga arka orta hattında palpe edilen çıkıntıdır; segmental omurga mobilitesi ve postür muayenesinde kullanılır.',
  },
  promontory: {
    nameLa: 'Promontorium',
    nameTr: 'Sakral Promontoryum',
    isKeyPalpation: true,
    clinicalNote:
      'S1 omur gövdesinin öne taşan üst kenarıdır; lumbosakral bileşke (L5–S1) yük aktarım noktasıdır.',
  },
  'median sacral crest': {
    nameLa: 'Crista sacralis mediana',
    nameTr: 'Mediyan Sakral Krista',
    isKeyPalpation: true,
    clinicalNote:
      'Sakrum arka orta hattında kaynaşmış spinöz çıkıntıların oluşturduğu yüzeyel palpasyon hattıdır.',
  },
  'auricular surface of sacrum': {
    nameLa: 'Facies auricularis sacri',
    nameTr: 'Sakrum Eklem Yüzü',
    isKeyPalpation: true,
    clinicalNote:
      'Sakrumun ilium ile sakroiliak eklem yaptığı kulak kepçesi biçimli yan eklem yüzüdür.',
  },
  'sacral hiatus': {
    nameLa: 'Hiatus sacralis',
    nameTr: 'Sakral Hiatus',
    isKeyPalpation: true,
    clinicalNote:
      'Sakrum alt arka ucundaki açıklıktır; gluteal yarık üst ucunda iki sakral boynuz arasında hissedilir.',
  },
};

let cachedLandmarksPromise: Promise<AnatomicalLandmark[]> | null = null;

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

        // "Spinous process" yalnızca omur mesh'lerinde FTR noktası sayılır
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
 * 3D uzayda birbirine `minSeparationMeters` (varsayılan 1.2 cm) mesafeden daha yakın
 * pinlerin üst üste binip salkım oluşturmasını önler; öncelikli (FTR) noktayı korur.
 */
export function filterProximityCollisions(
  landmarks: AnatomicalLandmark[],
  minSeparationMeters = LANDMARK_MIN_SEPARATION_M,
): AnatomicalLandmark[] {
  const minDistSq = minSeparationMeters * minSeparationMeters;
  const accepted: AnatomicalLandmark[] = [];

  for (const candidate of landmarks) {
    const [cx, cy, cz] = candidate.position;
    let collides = false;
    for (const kept of accepted) {
      const dx = cx - kept.position[0];
      const dy = cy - kept.position[1];
      const dz = cz - kept.position[2];
      if (dx * dx + dy * dy + dz * dz < minDistSq) {
        collides = true;
        break;
      }
    }
    if (!collides) {
      accepted.push(candidate);
    }
  }

  return accepted;
}

/**
 * Seçili kemik/mesh için 3D sahnede ve bilgi panelinde birebir aynı sıra (1, 2, 3...)
 * ile gösterilecek çıkıntıları döndürür.
 * - `keyOnly = true` (varsayılan): Yalnızca temel FTR palpasyon noktalarını gösterir (3–7 nokta).
 * - `< 1.2 cm` yakın nokta çakışma filtresi her iki modda da uygulanır.
 */
export function getLandmarksForSelection(
  allLandmarks: AnatomicalLandmark[],
  params: {
    selectedMeshName: string | null;
    selectedBoneId: string | null;
    selectedAuxiliaryId: string | null;
    hiddenMeshNames: string[];
    keyOnly?: boolean;
  },
): AnatomicalLandmark[] {
  const {
    selectedMeshName,
    selectedBoneId,
    selectedAuxiliaryId,
    hiddenMeshNames,
    keyOnly = true,
  } = params;
  if (!selectedMeshName && !selectedBoneId && !selectedAuxiliaryId) {
    return [];
  }

  const hiddenSet = new Set(hiddenMeshNames);

  const rawMatched = allLandmarks.filter((lm) => {
    if (hiddenSet.has(lm.meshName)) return false;
    if (selectedMeshName) return lm.meshName === selectedMeshName;
    if (selectedBoneId) return lm.boneId === selectedBoneId;
    if (selectedAuxiliaryId) return lm.auxiliaryId === selectedAuxiliaryId;
    return false;
  });

  // Öncelik sırası: temel FTR noktaları önce, sonra taraf ve Türkçe/alfabetik sıra
  const sorted = [...rawMatched].sort((a, b) => {
    if (a.isKeyPalpation !== b.isKeyPalpation) {
      return a.isKeyPalpation ? -1 : 1;
    }
    if (a.side !== b.side) {
      return a.side.localeCompare(b.side);
    }
    const labelA = a.nameTr ?? a.nameEn;
    const labelB = b.nameTr ?? b.nameEn;
    return labelA.localeCompare(labelB, 'tr-TR');
  });

  if (keyOnly) {
    const keyFiltered = sorted.filter((lm) => lm.isKeyPalpation);
    // Seçili kemikte temel FTR noktası varsa onları (< 1.2 cm filtresiyle) döndür
    if (keyFiltered.length > 0) {
      return filterProximityCollisions(keyFiltered, LANDMARK_MIN_SEPARATION_M);
    }
    // Temel sözlükte henüz kaydı olmayan küçük kemiklerde en fazla 5 ayrık nokta
    return filterProximityCollisions(sorted, 0.018).slice(0, 5);
  }

  return filterProximityCollisions(sorted, LANDMARK_MIN_SEPARATION_M);
}

/**
 * FTR Palpasyon Modu için tüm iskeletteki yalnızca temel palpasyon noktalarını
 * 1.2 cm çakışma filtresiyle döndürür.
 */
export function getKeyPalpationLandmarks(
  allLandmarks: AnatomicalLandmark[],
  hiddenMeshNames: string[],
): AnatomicalLandmark[] {
  const hiddenSet = new Set(hiddenMeshNames);
  const keyOnly = allLandmarks.filter(
    (lm) => lm.isKeyPalpation && !hiddenSet.has(lm.meshName),
  );
  return filterProximityCollisions(keyOnly, LANDMARK_MIN_SEPARATION_M);
}
