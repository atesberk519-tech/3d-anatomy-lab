import { normalizeTurkishSearch } from './bones';
import { MUSCLE_RELATIONAL_METADATA } from './anatomyMetadata';
import { NERVES_DATA } from './nerves';
import { EXTRA_MUSCLES_DATA } from './musclesExtra';
import type {
  MuscleRegion,
  MuscleRegionMeta,
  MuscleStructure,
} from '../types/anatomy';

export const MUSCLE_REGIONS: MuscleRegionMeta[] = [
  { id: 'head_neck', labelTr: 'Baş ve Boyun', shortLabelTr: 'Baş/Boyun' },
  { id: 'back', labelTr: 'Sırt', shortLabelTr: 'Sırt' },
  { id: 'thorax', labelTr: 'Göğüs', shortLabelTr: 'Göğüs' },
  { id: 'abdomen', labelTr: 'Karın', shortLabelTr: 'Karın' },
  { id: 'shoulder', labelTr: 'Omuz', shortLabelTr: 'Omuz' },
  { id: 'arm', labelTr: 'Kol', shortLabelTr: 'Kol' },
  { id: 'forearm', labelTr: 'Önkol', shortLabelTr: 'Önkol' },
  { id: 'hand', labelTr: 'El', shortLabelTr: 'El' },
  { id: 'hip_gluteal', labelTr: 'Kalça ve Gluteal', shortLabelTr: 'Kalça' },
  { id: 'thigh', labelTr: 'Uyluk', shortLabelTr: 'Uyluk' },
  { id: 'leg', labelTr: 'Bacak', shortLabelTr: 'Bacak' },
  { id: 'foot', labelTr: 'Ayak', shortLabelTr: 'Ayak' },
];

export const MUSCLE_REGION_MAP: Record<MuscleRegion, MuscleRegionMeta> =
  Object.fromEntries(MUSCLE_REGIONS.map((r) => [r.id, r])) as Record<
    MuscleRegion,
    MuscleRegionMeta
  >;

export const MUSCLE_LAYER_LABELS: Record<MuscleStructure['layer'], string> = {
  superficial: 'Yüzeyel Katman',
  deep: 'Derin Katman',
};

/**
 * 12 anatomik bölgeyi kapsayan 61 çekirdek FTR kası — Sobotta / Netter / Gray's
 * standart lisans anatomi doğruluğuna sadık olarak hazırlanmıştır.
 */
export const CORE_MUSCLES_DATA: MuscleStructure[] = [
  // ===================== 1. BAŞ VE BOYUN =====================
  {
    id: 'sternocleidomastoideus',
    nameTr: 'Sternokleidomastoid Kası',
    nameLa: 'M. sternocleidomastoideus',
    aliases: ['skm', 'scm', 'boyun kası', 'tortikollis'],
    region: 'head_neck',
    layer: 'superficial',
    summary:
      'Boynun ön-yan yüzünde eğik seyreden iki başlı yüzeyel kastır; başın rotasyon ve fleksiyon mekaniğinde anahtar rol oynar.',
    origo: 'Caput sternale: Manubrium sterni ön yüzü; Caput claviculare: Clavicula medial 1/3 üst yüzü.',
    insertio: 'Os temporale processus mastoideus ve linea nuchalis superior lateral yarısı.',
    innervation: 'N. accessorius (CN XI — motor) ve C2–C3 servikal sinirler (propriyosepsiyon).',
    actions: [
      'Tek taraflı: Aynı tarafa (ipsilateral) boyun lateral fleksiyonu ve karşı tarafa (kontralateral) baş rotasyonu',
      'Çift taraflı: Alt servikal fleksiyon, üst servikal ekstansiyon (öne eğik baş postürü)',
      'Yardımcı inspirasyon kası (baş sabitken sternum ve klavikulayı kaldırır)',
    ],
    synergists: ['Mm. scaleni', 'M. longus colli'],
    antagonists: ['M. splenius capitis', 'M. trapezius üst lifleri'],
    relatedJoints: ['Art. atlantooccipitalis', 'Servikal intervertebral eklemler'],
    relatedBoneIds: ['sternum', 'clavicula', 'cranium'],
    clinicalRelevance:
      'Konjenital musküler tortikollis, öne eğik baş postüründe kısalma ve tetik nokta kaynaklı baş-yüz ağrısı FTR pratiğinde çok sıktır.',
  },
  {
    id: 'scaleni',
    nameTr: 'Skalen Kaslar (Anterior, Medius, Posterior)',
    nameLa: 'Mm. scaleni (anterior, medius, posterior)',
    aliases: ['skalen', 'scalenus', 'torasik çıkış'],
    region: 'head_neck',
    layer: 'deep',
    summary:
      'Servikal omurlardan ilk iki kaburgaya uzanan derin yan boyun kaslarıdır; plexus brachialis ve a. subclavia anterior ile medius arasından geçer.',
    origo: 'C2–C7 servikal omurların processus transversus tüberkülleri.',
    insertio: 'Anterior ve medius: 1. kosta üst yüzü; Posterior: 2. kosta dış yüzü.',
    innervation: 'Servikal spinal sinirlerin ön dalları (C3–C8).',
    actions: [
      'Boynun aynı tarafa lateral fleksiyonu ve servikal fleksiyon',
      'İnspirasyon sırasında 1. ve 2. kaburgayı eleve eder',
    ],
    synergists: ['M. sternocleidomastoideus', 'M. levator scapulae'],
    antagonists: ['Karşı taraf skalen kasları'],
    relatedJoints: ['Servikal intervertebral eklemler', '1–2. kostovertebral eklemler'],
    relatedBoneIds: ['vertebrae_cervicales', 'costae'],
    clinicalRelevance:
      'Skalen spazmı veya hipertrofisi nörojenik Torasik Çıkış Sendromuna (TOS) ve üst ekstremiteye yayılan paresteziye yol açabilir.',
  },
  {
    id: 'splenius',
    nameTr: 'Splenius Capitis ve Cervicis',
    nameLa: 'M. splenius capitis et cervicis',
    aliases: ['splenius', 'boyun ekstansörü'],
    region: 'head_neck',
    layer: 'deep',
    summary:
      'Boynun arka-yan derin kaslarıdır; başın ekstansiyonu ve aynı tarafa rotasyonunu sağlar.',
    origo: 'Lig. nuchae alt yarısı ve C7–T6 spinöz çıkıntılar.',
    insertio: 'Capitis: Processus mastoideus ve linea nuchalis superior; Cervicis: C1–C3 transvers çıkıntılar.',
    innervation: 'Servikal spinal sinirlerin arka dalları (rami posteriores).',
    actions: [
      'Çift taraflı: Baş ve boyun ekstansiyonu',
      'Tek taraflı: Aynı tarafa lateral fleksiyon ve aynı tarafa (ipsilateral) rotasyon',
    ],
    synergists: ['M. semispinalis capitis', 'M. trapezius üst lifleri'],
    antagonists: ['M. sternocleidomastoideus', 'M. longus colli'],
    relatedJoints: ['Art. atlantoaxialis', 'Servikal intervertebral eklemler'],
    relatedBoneIds: ['cranium', 'vertebrae_cervicales', 'vertebrae_thoracicae'],
    clinicalRelevance:
      'Masa başı çalışanlarda uzamış boyun ekstansör yorgunluğu, gerilim tipi baş ağrısı ve whiplash sonrası spazm odaklarıdır.',
  },
  {
    id: 'masseter',
    nameTr: 'Masseter Kası',
    nameLa: 'M. masseter',
    aliases: ['çiğneme kası', 'tme'],
    region: 'head_neck',
    layer: 'superficial',
    summary:
      'Yüzün yan tarafında yer alan, çeneyi kapatan en güçlü çiğneme kaslarından biridir.',
    origo: 'Arcus zygomaticus alt kenarı ve iç yüzü.',
    insertio: 'Ramus mandibulae dış yüzü ve angulus mandibulae (tuberositas masseterica).',
    innervation: 'N. mandibularis (CN V3 — n. massetericus).',
    actions: [
      'Mandibula elevasyonu (ağzı güçlü şekilde kapatma)',
      'Yüzeyel liflerle mandibula protrüzyonuna destek',
    ],
    synergists: ['M. temporalis', 'M. pterygoideus medialis'],
    antagonists: ['Suprahyoid kaslar', 'M. pterygoideus lateralis'],
    relatedJoints: ['Art. temporomandibularis (TME)'],
    relatedBoneIds: ['cranium', 'mandibula'],
    clinicalRelevance:
      'Bruksizm (diş sıkma) ve TME disfonksiyonlarında en sık hassasiyet ve miyofasiyal tetik nokta gelişen kastır.',
  },
  {
    id: 'temporalis',
    nameTr: 'Temporalis (Şakak) Kası',
    nameLa: 'M. temporalis',
    aliases: ['şakak kası', 'çiğneme'],
    region: 'head_neck',
    layer: 'superficial',
    summary:
      'Fossa temporalis’i dolduran yelpaze biçimli çiğneme kasıdır.',
    origo: 'Fossa temporalis kemik yüzeyi ve fascia temporalis.',
    insertio: 'Mandibula processus coronoideus ve ramus ön kenarı.',
    innervation: 'N. mandibularis (CN V3 — nn. temporales profundi).',
    actions: [
      'Ön ve orta lifler: Mandibula elevasyonu',
      'Arka yatay lifler: Mandibula retraksiyonu (geriye çekme)',
    ],
    synergists: ['M. masseter', 'M. pterygoideus medialis'],
    antagonists: ['Suprahyoid kaslar'],
    relatedJoints: ['Art. temporomandibularis (TME)'],
    relatedBoneIds: ['cranium', 'mandibula'],
    clinicalRelevance:
      'TME bozukluklarında şakak bölgesine yayılan baş ağrısının önemli bir kaynağıdır.',
  },

  // ===================== 2. SIRT =====================
  {
    id: 'trapezius',
    nameTr: 'Trapezius Kası',
    nameLa: 'M. trapezius',
    aliases: ['trapez', 'üst trapez', 'alt trapez', 'sırt kası'],
    region: 'back',
    layer: 'superficial',
    summary:
      'Üst (descendens), orta (transversa) ve alt (ascendens) üç fonksiyonel bölümden oluşan geniş yüzeyel sırt-omuz kuşağı kasıdır.',
    origo: 'Protuberantia occipitalis externa, linea nuchalis superior, lig. nuchae ve C7–T12 spinöz çıkıntılar.',
    insertio: 'Clavicula lateral 1/3’ü, acromion ve spina scapulae.',
    innervation: 'N. accessorius (CN XI — motor) ve C3–C4 (propriyosepsiyon).',
    actions: [
      'Üst lifler: Skapula elevasyonu ve yukarı rotasyonu',
      'Orta lifler: Skapula retraksiyonu (adduksiyonu)',
      'Alt lifler: Skapula depresyonu ve yukarı rotasyonu',
    ],
    synergists: ['M. serratus anterior (yukarı rotasyon)', 'Mm. rhomboidei (retraksiyon)'],
    antagonists: ['M. pectoralis minor', 'M. serratus anterior (protraksiyon)'],
    relatedJoints: ['Skapulotorasik eklem', 'Art. acromioclavicularis'],
    relatedBoneIds: ['cranium', 'vertebrae_cervicales', 'vertebrae_thoracicae', 'clavicula', 'scapula'],
    clinicalRelevance:
      'Üst trapezius aşırı aktivitesi ile alt-orta trapezius zayıflığı skapular diskinezi ve subakromiyal sıkışma sendromunun klasik paternidir.',
  },
  {
    id: 'latissimus_dorsi',
    nameTr: 'Latissimus Dorsi (Geniş Sırt Kası)',
    nameLa: 'M. latissimus dorsi',
    aliases: ['kanat kası', 'lats', 'geniş sırt'],
    region: 'back',
    layer: 'superficial',
    summary:
      'Alt sırtı kaplayıp humerusa uzanan en geniş yüzeyel sırt kasıdır; gövde ile üst ekstremiteyi güçlü biçimde bağlar.',
    origo: 'T7–L5 spinöz çıkıntılar, fascia thoracolumbalis, crista iliaca arka 1/3’ü ve alt 3–4 kaburga.',
    insertio: 'Humerus crista tuberculi minoris / sulcus intertubercularis tabanı.',
    innervation: 'N. thoracodorsalis (C6–C8).',
    actions: [
      'Omuz ekstansiyonu',
      'Omuz adduksiyonu',
      'Omuz iç (medial) rotasyonu',
      'Kol sabitken gövdeyi yukarı çeker (koltuk değneği/transfer aktivitesi)',
    ],
    synergists: ['M. teres major', 'M. pectoralis major (adduksiyon/iç rotasyon)'],
    antagonists: ['M. deltoideus (ön/orta lifler)', 'M. supraspinatus'],
    relatedJoints: ['Art. humeri (Glenohumeral eklem)'],
    relatedBoneIds: ['vertebrae_thoracicae', 'vertebrae_lumbales', 'os_coxae', 'costae', 'humerus'],
    clinicalRelevance:
      'Paraplejili hastalarda tekerlekli sandalye transferi ve koltuk değneği yürüyüşünde birincil yük taşıyan kastır; kısalığı omuz fleksiyonunu ve lumbal lordozu etkiler.',
  },
  {
    id: 'rhomboideus',
    nameTr: 'Rhomboideus Major ve Minor',
    nameLa: 'M. rhomboideus major et minor',
    aliases: ['romboid', 'kürek arası'],
    region: 'back',
    layer: 'deep',
    summary:
      'Trapezius altında yer alan, skapulayı omurgaya doğru çeken ve stabilize eden derin sırt kaslarıdır.',
    origo: 'Minor: Lig. nuchae ve C7–T1 spinöz çıkıntılar; Major: T2–T5 spinöz çıkıntılar.',
    insertio: 'Scapula margo medialis (spina scapulae kökünden angulus inferior’a kadar).',
    innervation: 'N. dorsalis scapulae (C4–C5).',
    actions: [
      'Skapula retraksiyonu (adduksiyonu)',
      'Skapula elevasyonu ve aşağı rotasyonu',
      'Skapulayı göğüs duvarına stabilize eder',
    ],
    synergists: ['M. trapezius orta lifleri', 'M. levator scapulae'],
    antagonists: ['M. serratus anterior'],
    relatedJoints: ['Skapulotorasik eklem'],
    relatedBoneIds: ['vertebrae_cervicales', 'vertebrae_thoracicae', 'scapula'],
    clinicalRelevance:
      'Kifotik ve yuvarlak omuz postüründe uzamış ve zayıflamış durumdadır; postür egzersizlerinde güçlendirilir.',
  },
  {
    id: 'levator_scapulae',
    nameTr: 'Levator Scapulae',
    nameLa: 'M. levator scapulae',
    aliases: ['kürek kaldırıcı'],
    region: 'back',
    layer: 'deep',
    summary:
      'Boynun arka-yan bölümünden skapulanın üst açısına uzanan derin omuz kuşağı kasıdır.',
    origo: 'C1–C4 servikal omurların processus transversus’ları.',
    insertio: 'Scapula angulus superior ve margo medialis üst parçası.',
    innervation: 'N. dorsalis scapulae (C5) ve C3–C4 servikal dallar.',
    actions: [
      'Skapula elevasyonu ve aşağı rotasyonu',
      'Skapula sabitken boynun aynı tarafa lateral fleksiyonu',
    ],
    synergists: ['M. trapezius üst lifleri', 'Mm. rhomboidei'],
    antagonists: ['M. trapezius alt lifleri', 'M. serratus anterior'],
    relatedJoints: ['Skapulotorasik eklem', 'Servikal intervertebral eklemler'],
    relatedBoneIds: ['vertebrae_cervicales', 'scapula'],
    clinicalRelevance:
      'Boyun tutukluğu ve üst-medial skapula köşesinde (angulus superior) palpasyon ağrısının en sık nedenlerindendir.',
  },
  {
    id: 'erector_spinae',
    nameTr: 'Erector Spinae (Omurga Dikleştirici Grup)',
    nameLa: 'M. erector spinae (iliocostalis, longissimus, spinalis)',
    aliases: ['erektör spina', 'paraspinal', 'sırt ekstansörü', 'iliocostalis', 'longissimus', 'spinalis'],
    region: 'back',
    layer: 'deep',
    summary:
      'Lateralden mediale iliocostalis, longissimus ve spinalis sütunlarından oluşan omurganın ana ekstansör kas grubudur.',
    origo: 'Crista iliaca arka kesimi, sacrum arka yüzü, lig. sacroiliacum posterius, lumbal ve alt torakal spinöz çıkıntılar.',
    insertio: 'Kaburga açıları, torakal/servikal transvers ve spinöz çıkıntılar ile processus mastoideus.',
    innervation: 'Spinal sinirlerin arka dalları (rami posteriores).',
    actions: [
      'Çift taraflı: Omurga ekstansiyonu ve dik postürün korunması',
      'Tek taraflı: Gövdenin aynı tarafa lateral fleksiyonu',
      'Gövde fleksiyonunu eksantrik olarak kontrol eder',
    ],
    synergists: ['M. multifidus', 'M. quadratus lumborum'],
    antagonists: ['M. rectus abdominis', 'M. psoas major'],
    relatedJoints: ['İntervertebral eklemler'],
    relatedBoneIds: ['sacrum', 'os_coxae', 'vertebrae_lumbales', 'vertebrae_thoracicae', 'vertebrae_cervicales', 'costae'],
    clinicalRelevance:
      'Kronik bel ağrısında endurans kaybı ve koruyucu spazm sık görülür; lumbal stabilizasyon ve ekstansör dayanıklılık programlarının merkezindedir.',
  },
  {
    id: 'multifidus',
    nameTr: 'Multifidus Kası',
    nameLa: 'Mm. multifidi',
    aliases: ['kor kası', 'derin bel kası', 'stabilizatör'],
    region: 'back',
    layer: 'deep',
    summary:
      'Omurlar arasında 2–4 segment atlayarak uzanan, özellikle lumbal bölgede çok gelişmiş derin segmental omurga stabilizatörüdür.',
    origo: 'Sacrum arka yüzü, SIPS, lumbal mamiller çıkıntılar, torakal transvers çıkıntılar ve alt servikal eklem çıkıntıları.',
    insertio: '2–4 seviye üstteki omurların processus spinosus’ları.',
    innervation: 'Spinal sinirlerin arka dalları (rami posteriores).',
    actions: [
      'Segmental omurga stabilizasyonu (intervertebral makaslamayı önler)',
      'Çift taraflı ekstansiyon, tek taraflı kontralateral rotasyon',
    ],
    synergists: ['M. transversus abdominis', 'M. erector spinae'],
    antagonists: ['M. rectus abdominis'],
    relatedJoints: ['Lumbal ve torakal intervertebral eklemler'],
    relatedBoneIds: ['sacrum', 'vertebrae_lumbales', 'vertebrae_thoracicae', 'vertebrae_cervicales'],
    clinicalRelevance:
      'Akut bel ağrısı atağından sonra hızlı segmental atrofiye uğrar ve ağrı geçse bile kendiliğinden toparlanmaz; spesifik motor kontrol eğitimi gerektirir.',
  },

  // ===================== 3. GÖĞÜS =====================
  {
    id: 'pectoralis_major',
    nameTr: 'Pectoralis Major (Büyük Göğüs Kası)',
    nameLa: 'M. pectoralis major',
    aliases: ['göğüs kası', 'pektoral'],
    region: 'thorax',
    layer: 'superficial',
    summary:
      'Göğüs ön duvarını kaplayan klavikular ve sternokostal başlı geniş, kalın ve güçlü omuz adduktör/iç rotatör kasıdır.',
    origo: 'Pars clavicularis: Clavicula medial yarısı; Pars sternocostalis: Sternum ön yüzü ve 1–6. kostal kıkırdaklar; Pars abdominalis: Rektus kılıfı ön yaprağı.',
    insertio: 'Humerus crista tuberculi majoris.',
    innervation: 'N. pectoralis lateralis (C5–C7) ve N. pectoralis medialis (C8–T1).',
    actions: [
      'Güçlü omuz adduksiyonu ve horizontal adduksiyonu',
      'Omuz iç (medial) rotasyonu',
      'Klavikular baş: Omuz fleksiyonu; Sternokostal baş: Fleksiyondan ekstansiyon',
    ],
    synergists: ['M. latissimus dorsi', 'M. subscapularis', 'M. deltoideus ön lifler'],
    antagonists: ['M. deltoideus arka lifler', 'M. infraspinatus', 'M. teres minor'],
    relatedJoints: ['Art. humeri (Glenohumeral eklem)'],
    relatedBoneIds: ['clavicula', 'sternum', 'costae', 'humerus'],
    clinicalRelevance:
      'Kısalması omuzları öne çekerek yuvarlak omuz postürüne neden olur; meme cerrahisi ve sternotomi sonrası esneklik rehabilitasyonu kritiktir.',
  },
  {
    id: 'pectoralis_minor',
    nameTr: 'Pectoralis Minor (Küçük Göğüs Kası)',
    nameLa: 'M. pectoralis minor',
    aliases: ['küçük göğüs', 'korakoid'],
    region: 'thorax',
    layer: 'deep',
    summary:
      'Pectoralis major’un hemen altında yer alan, skapulayı öne ve aşağı çeken derin göğüs kasıdır.',
    origo: '3., 4. ve 5. kaburgaların ön uçları (kıkırdak birleşimine yakın).',
    insertio: 'Scapula processus coracoideus.',
    innervation: 'N. pectoralis medialis (C8–T1).',
    actions: [
      'Skapula protraksiyonu, depresyonu ve anterior tilti',
      'Skapula sabitken yardımcı inspirasyon kası',
    ],
    synergists: ['M. serratus anterior (protraksiyon)'],
    antagonists: ['M. trapezius orta ve alt lifleri', 'Mm. rhomboidei'],
    relatedJoints: ['Skapulotorasik eklem'],
    relatedBoneIds: ['costae', 'scapula'],
    clinicalRelevance:
      'Kısalığı skapulada anterior tilt oluşturarak subakromiyal mesafeyi daraltır ve altından geçen plexus brachialis’i sıkıştırabilir (pektoralis minör sendromu).',
  },
  {
    id: 'serratus_anterior',
    nameTr: 'Serratus Anterior (Ön Testere Kası)',
    nameLa: 'M. serratus anterior',
    aliases: ['boksör kası', 'kanat skapula'],
    region: 'thorax',
    layer: 'superficial',
    summary:
      'Göğüs yan duvarından skapulanın ön-iç kenarına uzanan, skapulayı göğüs kafesine yapıştırıp yukarı döndüren temel stabilizatördür.',
    origo: '1–8. (bazen 9.) kaburgaların dış yüzleri.',
    insertio: 'Scapula margo medialis ön (kostal) yüzü ve angulus inferior.',
    innervation: 'N. thoracicus longus (C5–C7).',
    actions: [
      'Skapula protraksiyonu (yumruk atma / uzanma hareketi)',
      'Skapula yukarı rotasyonu (kolu 90° üzerine kaldırmada kritik)',
      'Skapulanın medial kenarını göğüs duvarına sabitler',
    ],
    synergists: ['M. trapezius üst ve alt lifleri (yukarı rotasyon)'],
    antagonists: ['Mm. rhomboidei', 'M. trapezius orta lifleri'],
    relatedJoints: ['Skapulotorasik eklem'],
    relatedBoneIds: ['costae', 'scapula'],
    clinicalRelevance:
      'N. thoracicus longus hasarında veya kas zayıflığında medial kenarın dışa kalktığı "kanat skapula" (scapula alata) gelişir ve baş üstü elevasyon bozulur.',
  },
  {
    id: 'diaphragma',
    nameTr: 'Diyafram',
    nameLa: 'Diaphragma',
    aliases: ['solunum kası', 'diaphragm'],
    region: 'thorax',
    layer: 'deep',
    summary:
      'Göğüs ve karın boşluklarını ayıran kubbe biçimli birincil solunum kası ve kor stabilizasyon silindirinin tavanıdır.',
    origo: 'Pars sternalis (processus xiphoideus), Pars costalis (alt 6 kosta iç yüzü), Pars lumbalis (L1–L3 gövdeleri ve arkuat bağlar).',
    insertio: 'Centrum tendineum (merkezi tendon).',
    innervation: 'N. phrenicus (C3–C5).',
    actions: [
      'İnspirasyonda aşağı inerek toraks hacmini artırır (temel solunum kası)',
      'Karın içi basıncı düzenleyerek lumbal kor stabilizasyonuna katılır',
    ],
    synergists: ['Mm. intercostales externi', 'M. transversus abdominis (kor basıncı)'],
    antagonists: ['Karın duvarı kasları (zorlu ekspirasyonda)'],
    relatedJoints: ['Kostovertebral eklemler'],
    relatedBoneIds: ['sternum', 'costae', 'vertebrae_lumbales'],
    clinicalRelevance:
      'Kardiyopulmoner rehabilitasyonda diyafragmatik solunum eğitimi ve C3–C5 üst servikal omurilik yaralanmalarında solunum değerlendirmesi hayati önem taşır.',
  },

  // ===================== 4. KARIN =====================
  {
    id: 'rectus_abdominis',
    nameTr: 'Rectus Abdominis (Düz Karın Kası)',
    nameLa: 'M. rectus abdominis',
    aliases: ['karın kası', 'six pack', 'rektus'],
    region: 'abdomen',
    layer: 'superficial',
    summary:
      'Linea alba’nın iki yanında dikey uzanan, tendinöz kesişimlerle (intersectiones tendineae) bölünmüş yüzeyel karın fleksörüdür.',
    origo: 'Crista pubica ve symphysis pubica ön yüzü.',
    insertio: 'Processus xiphoideus ve 5–7. kostal kıkırdaklar.',
    innervation: 'Alt interkostal sinirler (T7–T11) ve n. subcostalis (T12).',
    actions: [
      'Gövde fleksiyonu (toraksı pelvise yaklaştırır)',
      'Posterior pelvik tilt (pelvisi arkaya eğme)',
      'Karın içi organ desteği ve zorlu ekspirasyon',
    ],
    synergists: ['M. obliquus externus abdominis', 'M. obliquus internus abdominis'],
    antagonists: ['M. erector spinae'],
    relatedJoints: ['Lumbal ve torakolumbal intervertebral eklemler'],
    relatedBoneIds: ['os_coxae', 'sternum', 'costae'],
    clinicalRelevance:
      'Gebelik sonrası diyastazis rekti değerlendirmesi ve anterior pelvik tilt / hiperlordoz düzeltme egzersizlerinde temel hedeftir.',
  },
  {
    id: 'obliquus_externus',
    nameTr: 'Obliquus Externus Abdominis (Dış Eğik Karın Kası)',
    nameLa: 'M. obliquus externus abdominis',
    aliases: ['dış oblik', 'oblik', 'yan karın'],
    region: 'abdomen',
    layer: 'superficial',
    summary:
      'Lifleri "eller cepte" yönünde aşağı-içe uzanan en yüzeyel yan karın duvarı kasıdır.',
    origo: '5–12. kaburgaların dış yüzleri.',
    insertio: 'Crista iliaca ön yarısı, lig. inguinale ve aponevroz aracılığıyla linea alba.',
    innervation: 'Alt interkostal sinirler (T7–T11) ve n. subcostalis (T12).',
    actions: [
      'Çift taraflı: Gövde fleksiyonu ve posterior pelvik tilt',
      'Tek taraflı: Aynı tarafa lateral fleksiyon ve karşı tarafa (kontralateral) gövde rotasyonu',
    ],
    synergists: ['Karşı taraf m. obliquus internus abdominis', 'M. rectus abdominis'],
    antagonists: ['M. erector spinae'],
    relatedJoints: ['Torakolumbal intervertebral eklemler'],
    relatedBoneIds: ['costae', 'os_coxae'],
    clinicalRelevance:
      'Yürüme ve fırlatma gibi çapraz gövde rotasyon zincirlerinde karşı taraf iç oblik kasla birlikte çalışır.',
  },
  {
    id: 'obliquus_internus',
    nameTr: 'Obliquus Internus Abdominis (İç Eğik Karın Kası)',
    nameLa: 'M. obliquus internus abdominis',
    aliases: ['iç oblik', 'oblik'],
    region: 'abdomen',
    layer: 'deep',
    summary:
      'Dış oblik kasın hemen altında, lifleri yukarı-içe doğru çapraz uzanan orta katman karın kasıdır.',
    origo: 'Fascia thoracolumbalis, crista iliaca ön 2/3’ü ve lig. inguinale lateral yarısı.',
    insertio: '10–12. kaburgaların alt kenarları ve aponevroz aracılığıyla linea alba.',
    innervation: 'T7–T12, n. iliohypogastricus ve n. ilioinguinalis (L1).',
    actions: [
      'Çift taraflı: Gövde fleksiyonu ve karın içi basıncı artırma',
      'Tek taraflı: Aynı tarafa lateral fleksiyon ve aynı tarafa (ipsilateral) gövde rotasyonu',
    ],
    synergists: ['Karşı taraf m. obliquus externus abdominis', 'M. transversus abdominis'],
    antagonists: ['M. erector spinae'],
    relatedJoints: ['Lumbal intervertebral eklemler'],
    relatedBoneIds: ['os_coxae', 'costae'],
    clinicalRelevance:
      'Transversus abdominis ile birlikte lumbopelvik stabilizasyonun ön-yan duvarını destekler.',
  },
  {
    id: 'transversus_abdominis',
    nameTr: 'Transversus Abdominis (Enine Karın Kası)',
    nameLa: 'M. transversus abdominis',
    aliases: ['tva', 'kor kası', 'derin karın'],
    region: 'abdomen',
    layer: 'deep',
    summary:
      'Karın duvarının en derin, korse biçiminde enine seyreden ana kor stabilizatör kasıdır.',
    origo: '7–12. kostal kıkırdakların iç yüzleri, fascia thoracolumbalis, crista iliaca iç dudağı ve lig. inguinale lateral 1/3’ü.',
    insertio: 'Linea alba, crista pubica ve pecten ossis pubis.',
    innervation: 'T7–T12, n. iliohypogastricus ve n. ilioinguinalis (L1).',
    actions: [
      'Karın duvarını içeri çekerek (drawing-in) doğal korse etkisiyle lumbopelvik stabilizasyon sağlar',
      'Fascia thoracolumbalis’i gererek lumbal omurları sabitler',
    ],
    synergists: ['Mm. multifidi', 'Diaphragma', 'Pelvik taban kasları'],
    antagonists: ['Doğrudan antagonisti yoktur (stabilizatör)'],
    relatedJoints: ['Lumbal intervertebral eklemler', 'Art. sacroiliaca'],
    relatedBoneIds: ['costae', 'os_coxae', 'vertebrae_lumbales'],
    clinicalRelevance:
      'Ekstremite hareketlerinden milisaniyeler önce kasılarak (feed-forward mekanizma) beli korur; kronik bel ağrısında bu zamanlama gecikir.',
  },
  {
    id: 'quadratus_lumborum',
    nameTr: 'Quadratus Lumborum',
    nameLa: 'M. quadratus lumborum',
    aliases: ['ql', 'bel yan kası'],
    region: 'abdomen',
    layer: 'deep',
    summary:
      'Arka karın duvarında iliak krista ile 12. kaburga arasında uzanan derin lumbopelvik stabilizatördür.',
    origo: 'Crista iliaca arka kesimi ve lig. iliolumbale.',
    insertio: '12. kaburga alt kenarı ve L1–L4 transvers çıkıntıları.',
    innervation: 'N. subcostalis (T12) ve L1–L4 ön dalları.',
    actions: [
      'Tek taraflı: Gövde lateral fleksiyonu veya bacak serbestken pelvis elevasyonu (kalça kaldırma — hip hiking)',
      'Çift taraflı: Lumbal omurga stabilizasyonu ve 12. kaburgayı sabitleme',
    ],
    synergists: ['M. erector spinae', 'Karşı taraf m. gluteus medius (yürüyüşte pelvis dengesi)'],
    antagonists: ['Karşı taraf m. quadratus lumborum'],
    relatedJoints: ['Lumbal intervertebral eklemler'],
    relatedBoneIds: ['os_coxae', 'vertebrae_lumbales', 'costae'],
    clinicalRelevance:
      'Gluteus medius zayıflığında telafi amaçlı aşırı çalışıp bel yan ağrısı yapar; fonksiyonel bacak boyu farkı ve skolyozda sıklıkla asimetriktir.',
  },

  // ===================== 5. OMUZ =====================
  {
    id: 'deltoideus',
    nameTr: 'Deltoid (Omuz) Kası',
    nameLa: 'M. deltoideus',
    aliases: ['deltoid', 'omuz kası'],
    region: 'shoulder',
    layer: 'superficial',
    summary:
      'Ön (klavikular), orta (akromiyal) ve arka (spinal) üç parçasıyla omuza yuvarlak konturunu veren ana omuz abduktörüdür.',
    origo: 'Clavicula lateral 1/3’ü (ön), Acromion (orta), Spina scapulae alt kenarı (arka).',
    insertio: 'Humerus tuberositas deltoidea.',
    innervation: 'N. axillaris (C5–C6).',
    actions: [
      'Orta (akromiyal) parça: Güçlü omuz abduksiyonu (15°–90°)',
      'Ön parça: Omuz fleksiyonu ve iç rotasyonu',
      'Arka parça: Omuz ekstansiyonu ve dış rotasyonu',
    ],
    synergists: ['M. supraspinatus (abduksiyon)', 'M. pectoralis major (fleksiyon)'],
    antagonists: ['M. latissimus dorsi', 'M. pectoralis major (abduksiyona karşı)'],
    relatedJoints: ['Art. humeri (Glenohumeral eklem)'],
    relatedBoneIds: ['clavicula', 'scapula', 'humerus'],
    clinicalRelevance:
      'Omuz çıkığı veya collum chirurgicum kırığında n. axillaris hasarına bağlı deltoid paralizisi ve omuz dış yanında duyu kaybı gelişebilir.',
  },
  {
    id: 'supraspinatus',
    nameTr: 'Supraspinatus Kası',
    nameLa: 'M. supraspinatus',
    aliases: ['rotator manşet', 'rotator cuff', 'sıkışma'],
    region: 'shoulder',
    layer: 'deep',
    summary:
      'Rotator manşetin üst kasıdır; subakromiyal aralıktan geçerek omuz abduksiyonunu başlatır ve humerus başını glenoidde merkezler.',
    origo: 'Scapula fossa supraspinata.',
    insertio: 'Humerus tuberculum majus üst faseti.',
    innervation: 'N. suprascapularis (C5–C6).',
    actions: [
      'Omuz abduksiyonunu başlatır (ilk 0°–15°) ve deltoid ile sürdürür',
      'Humerus başını cavitas glenoidalis içine bastırarak dinamik stabilite sağlar',
    ],
    synergists: ['M. deltoideus (orta lifler)'],
    antagonists: ['M. latissimus dorsi', 'M. pectoralis major'],
    relatedJoints: ['Art. humeri (Glenohumeral eklem)'],
    relatedBoneIds: ['scapula', 'humerus'],
    clinicalRelevance:
      'Subakromiyal sıkışma sendromu ve rotator manşet yırtıklarında en sık yaralanan tendondur (Jobe / Empty Can testi).',
  },
  {
    id: 'infraspinatus',
    nameTr: 'Infraspinatus Kası',
    nameLa: 'M. infraspinatus',
    aliases: ['rotator manşet', 'dış rotatör'],
    region: 'shoulder',
    layer: 'deep',
    summary:
      'Rotator manşetin arka bölümünü oluşturan temel omuz dış rotatör kasıdır.',
    origo: 'Scapula fossa infraspinata.',
    insertio: 'Humerus tuberculum majus orta faseti.',
    innervation: 'N. suprascapularis (C5–C6).',
    actions: [
      'Güçlü omuz dış (lateral) rotasyonu',
      'Glenohumeral eklem arka stabilizasyonu',
    ],
    synergists: ['M. teres minor', 'M. deltoideus arka lifleri'],
    antagonists: ['M. subscapularis', 'M. pectoralis major', 'M. latissimus dorsi'],
    relatedJoints: ['Art. humeri (Glenohumeral eklem)'],
    relatedBoneIds: ['scapula', 'humerus'],
    clinicalRelevance:
      'Baş üstü sporcularda (yüzme, tenis, voleybol) eksantrik yavaşlatma görevini üstlenir; dış rotasyon kuvvet dengesi rehabilitasyonda esastır.',
  },
  {
    id: 'teres_minor',
    nameTr: 'Teres Minor Kası',
    nameLa: 'M. teres minor',
    aliases: ['rotator manşet', 'küçük yuvarlak kas'],
    region: 'shoulder',
    layer: 'deep',
    summary:
      'Infraspinatus’un hemen altında yer alan, omuz dış rotasyonu ve arka kapsül stabilitesi sağlayan rotator manşet kasıdır.',
    origo: 'Scapula margo lateralis üst 2/3 arka yüzü.',
    insertio: 'Humerus tuberculum majus alt faseti.',
    innervation: 'N. axillaris (C5–C6).',
    actions: [
      'Omuz dış (lateral) rotasyonu',
      'Glenohumeral eklem stabilizasyonu',
    ],
    synergists: ['M. infraspinatus', 'M. deltoideus arka lifleri'],
    antagonists: ['M. subscapularis', 'M. teres major'],
    relatedJoints: ['Art. humeri (Glenohumeral eklem)'],
    relatedBoneIds: ['scapula', 'humerus'],
    clinicalRelevance:
      'Kuvadrangüler aralık sendromunda n. axillaris sıkışmasına bağlı deltoid ile birlikte etkilenebilir.',
  },
  {
    id: 'subscapularis',
    nameTr: 'Subscapularis Kası',
    nameLa: 'M. subscapularis',
    aliases: ['rotator manşet', 'iç rotatör'],
    region: 'shoulder',
    layer: 'deep',
    summary:
      'Rotator manşetin en büyük ve ön yüzdeki tek kasıdır; omuz iç rotasyonu ve ön eklem stabilitesini sağlar.',
    origo: 'Scapula fossa subscapularis (ön yüz).',
    insertio: 'Humerus tuberculum minus.',
    innervation: 'Nn. subscapulares superior et inferior (C5–C6).',
    actions: [
      'Omuz iç (medial) rotasyonu',
      'Humerus başını öne çıkığa karşı stabilize eder',
    ],
    synergists: ['M. pectoralis major', 'M. latissimus dorsi', 'M. teres major'],
    antagonists: ['M. infraspinatus', 'M. teres minor'],
    relatedJoints: ['Art. humeri (Glenohumeral eklem)'],
    relatedBoneIds: ['scapula', 'humerus'],
    clinicalRelevance:
      'Ön omuz çıkıklarında ve donuk omuzda (adeziv kapsülit) dış rotasyon kısıtlılığıyla yakından ilişkilidir (Lift-off ve Belly-press testleri).',
  },
  {
    id: 'teres_major',
    nameTr: 'Teres Major (Büyük Yuvarlak Kas)',
    nameLa: 'M. teres major',
    aliases: ['büyük yuvarlak kas'],
    region: 'shoulder',
    layer: 'superficial',
    summary:
      'Rotator manşete dahil olmayan, latissimus dorsi’nin "küçük yardımcısı" olarak bilinen kalın omuz adduktör/iç rotatörüdür.',
    origo: 'Scapula angulus inferior arka yüzü.',
    insertio: 'Humerus crista tuberculi minoris.',
    innervation: 'N. subscapularis inferior (C5–C6).',
    actions: ['Omuz adduksiyonu', 'Omuz iç rotasyonu', 'Omuz ekstansiyonu'],
    synergists: ['M. latissimus dorsi', 'M. subscapularis'],
    antagonists: ['M. deltoideus', 'M. infraspinatus'],
    relatedJoints: ['Art. humeri (Glenohumeral eklem)'],
    relatedBoneIds: ['scapula', 'humerus'],
    clinicalRelevance:
      'Kısalığı kol fleksiyonu sırasında skapulanın aşırı lateral hareketine yol açabilir.',
  },

  // ===================== 6. KOL =====================
  {
    id: 'biceps_brachii',
    nameTr: 'Biceps Brachii (İki Başlı Kol Kası)',
    nameLa: 'M. biceps brachii',
    aliases: ['biseps', 'pazı', 'pazu'],
    region: 'arm',
    layer: 'superficial',
    summary:
      'Hem omuz hem dirsek eklemini geçen iki başlı ön kol kasıdır; önkolun en güçlü supinatörü ve güçlü dirsek fleksörüdür.',
    origo: 'Caput longum: Tuberculum supraglenoidale; Caput breve: Scapula processus coracoideus.',
    insertio: 'Tuberositas radii ve aponeurosis musculi bicipitis brachii (lacertus fibrosus).',
    innervation: 'N. musculocutaneus (C5–C6).',
    actions: [
      'Güçlü önkol supinasyonu (özellikle dirsek fleksiyondayken)',
      'Dirsek fleksiyonu (önkol supinasyondayken maksimum güç)',
      'Omuz fleksiyonuna destek ve uzun başla humerus başı ön-üst stabilizasyonu',
    ],
    synergists: ['M. brachialis', 'M. supinator', 'M. brachioradialis'],
    antagonists: ['M. triceps brachii', 'M. pronator teres'],
    relatedJoints: ['Art. humeri', 'Art. cubiti', 'Art. radioulnaris proximalis'],
    relatedBoneIds: ['scapula', 'humerus', 'radius'],
    clinicalRelevance:
      'Uzun baş tendinopatisi (bisipital oluk hassasiyeti, Speed/Yergason testi), SLAP labrum lezyonu ve C5–C6 refleks (biseps refleksi) muayenesinde temeldir.',
  },
  {
    id: 'brachialis',
    nameTr: 'Brachialis Kası',
    nameLa: 'M. brachialis',
    aliases: ['brakialis', 'dirsek fleksörü'],
    region: 'arm',
    layer: 'deep',
    summary:
      'Biceps brachii’nin altında yer alan, önkol pozisyonundan bağımsız olarak dirseğin en saf ve birincil fleksörüdür.',
    origo: 'Humerus gövdesinin alt yarısı ön yüzü.',
    insertio: 'Ulna processus coronoideus ve tuberositas ulnae.',
    innervation: 'N. musculocutaneus (C5–C6) (lateral küçük parça n. radialis’ten alabilir).',
    actions: ['Önkol pronasyon/supinasyon durumundan bağımsız güçlü dirsek fleksiyonu'],
    synergists: ['M. biceps brachii', 'M. brachioradialis'],
    antagonists: ['M. triceps brachii'],
    relatedJoints: ['Art. cubiti (Art. humeroulnaris)'],
    relatedBoneIds: ['humerus', 'ulna'],
    clinicalRelevance:
      'Dirsek kırık ve çıkıkları sonrası travmatik miyozitis ossifikans gelişimi açısından dikkatle izlenmesi gereken kastır (zorlu pasif germe kontrendikedir).',
  },
  {
    id: 'coracobrachialis',
    nameTr: 'Coracobrachialis Kası',
    nameLa: 'M. coracobrachialis',
    aliases: ['korakobrakialis'],
    region: 'arm',
    layer: 'deep',
    summary:
      'Korakoid çıkıntıdan humerus ortasına uzanan, içinden n. musculocutaneus’un geçtiği derin kol kasıdır.',
    origo: 'Scapula processus coracoideus.',
    insertio: 'Humerus gövdesi orta 1/3 medial yüzü.',
    innervation: 'N. musculocutaneus (C5–C7).',
    actions: ['Omuz fleksiyonu', 'Omuz adduksiyonu'],
    synergists: ['M. pectoralis major', 'M. deltoideus ön lifler'],
    antagonists: ['M. deltoideus arka lifler', 'M. latissimus dorsi'],
    relatedJoints: ['Art. humeri'],
    relatedBoneIds: ['scapula', 'humerus'],
    clinicalRelevance:
      'Aşırı hipertrofi veya travmada içinden geçen n. musculocutaneus sıkışmasına yol açabilir.',
  },
  {
    id: 'triceps_brachii',
    nameTr: 'Triceps Brachii (Üç Başlı Kol Kası)',
    nameLa: 'M. triceps brachii',
    aliases: ['triseps', 'arka kol'],
    region: 'arm',
    layer: 'superficial',
    summary:
      'Kolun arka kompartmanını dolduran uzun, lateral ve medial üç başlı birincil dirsek ekstansörüdür.',
    origo: 'Caput longum: Tuberculum infraglenoidale; Caput laterale: Humerus arka yüzü (sulcus nervi radialis üstü); Caput mediale: Humerus arka yüzü (oluk altı).',
    insertio: 'Ulna olecranon.',
    innervation: 'N. radialis (C6–C8).',
    actions: [
      'Güçlü dirsek ekstansiyonu (tüm başlar)',
      'Uzun baş: Omuz ekstansiyonu ve adduksiyonuna katkı',
    ],
    synergists: ['M. anconeus'],
    antagonists: ['M. brachialis', 'M. biceps brachii'],
    relatedJoints: ['Art. cubiti', 'Art. humeri (uzun baş)'],
    relatedBoneIds: ['scapula', 'humerus', 'ulna'],
    clinicalRelevance:
      'C7 kök muayenesinde triseps refleksi ve dirsek ekstansiyon gücü test edilir; koltuk değneği ve itme (push-up) transferlerinde temel itici kastır.',
  },

  // ===================== 7. ÖNKOL =====================
  {
    id: 'brachioradialis',
    nameTr: 'Brachioradialis Kası',
    nameLa: 'M. brachioradialis',
    aliases: ['brakioradyalis', 'önkol kası'],
    region: 'forearm',
    layer: 'superficial',
    summary:
      'Önkolun lateral konturunu oluşturan, özellikle önkol nötral (başparmak yukarı) pozisyondayken güçlü çalışan dirsek fleksörüdür.',
    origo: 'Humerus crista supracondylaris lateralis üst 2/3’ü.',
    insertio: 'Radius distal lateral yüzü (processus styloideus radii proksimali).',
    innervation: 'N. radialis (C5–C6).',
    actions: [
      'Önkol nötral (mid-pronasyon) pozisyonda güçlü dirsek fleksiyonu',
      'Tam pronasyon veya supinasyondan önkolu nötral pozisyona döndürmeye yardım',
    ],
    synergists: ['M. brachialis', 'M. biceps brachii'],
    antagonists: ['M. triceps brachii'],
    relatedJoints: ['Art. cubiti'],
    relatedBoneIds: ['humerus', 'radius'],
    clinicalRelevance:
      'N. radialis’le innerve olmasına rağmen dirsek fleksörüdür; C5–C6 brakioradyalis refleksi muayenesinde değerlendirilir.',
  },
  {
    id: 'pronator_teres',
    nameTr: 'Pronator Teres Kası',
    nameLa: 'M. pronator teres',
    aliases: ['pronatör', 'önkol pronasyonu'],
    region: 'forearm',
    layer: 'superficial',
    summary:
      'Önkol proksimal ön yüzünde eğik uzanan, iki başı arasından n. medianus’un geçtiği temel önkol pronatörüdür.',
    origo: 'Caput humerale: Epicondylus medialis humeri; Caput ulnare: Ulna processus coronoideus.',
    insertio: 'Radius gövdesi orta lateral yüzü.',
    innervation: 'N. medianus (C6–C7).',
    actions: ['Önkol pronasyonu', 'Dirsek fleksiyonuna hafif destek'],
    synergists: ['M. pronator quadratus'],
    antagonists: ['M. supinator', 'M. biceps brachii'],
    relatedJoints: ['Art. radioulnaris proximalis', 'Art. cubiti'],
    relatedBoneIds: ['humerus', 'ulna', 'radius'],
    clinicalRelevance:
      'İki başı arasında n. medianus sıkışması "Pronator Teres Sendromu"na (önkol ve avuç içi uyuşması) yol açabilir.',
  },
  {
    id: 'supinator',
    nameTr: 'Supinator Kası',
    nameLa: 'M. supinator',
    aliases: ['supinatör'],
    region: 'forearm',
    layer: 'deep',
    summary:
      'Proksimal radius boynunu sararak dirsek ekstansiyondayken önkol supinasyonunu sağlayan derin önkol kasıdır.',
    origo: 'Epicondylus lateralis humeri, lig. collaterale radiale, lig. anulare radii ve ulna crista musculi supinatoris.',
    insertio: 'Radius proksimal 1/3 lateral, arka ve ön yüzleri.',
    innervation: 'N. radialis derin dalı — n. interosseus posterior (C6–C7).',
    actions: ['Önkol supinasyonu (özellikle yavaş ve dirsek ekstansiyondaki hareketlerde)'],
    synergists: ['M. biceps brachii'],
    antagonists: ['M. pronator teres', 'M. pronator quadratus'],
    relatedJoints: ['Art. radioulnaris proximalis'],
    relatedBoneIds: ['humerus', 'ulna', 'radius'],
    clinicalRelevance:
      'Frohse arkadında n. interosseus posterior sıkışması "Radial Tünel Sendromu"na neden olup lateral epikondiliti taklit edebilir.',
  },
  {
    id: 'flexor_carpi_radialis',
    nameTr: 'Flexor Carpi Radialis',
    nameLa: 'M. flexor carpi radialis',
    aliases: ['fcr', 'bilek fleksörü'],
    region: 'forearm',
    layer: 'superficial',
    summary:
      'El bileği ön yüzünde kolayca palpe edilen temel el bileği fleksörü ve radial deviasyon kasıdır.',
    origo: 'Epicondylus medialis humeri (ortak fleksör tendonu).',
    insertio: '2. (ve kısmen 3.) metakarp tabanı palmar yüzü.',
    innervation: 'N. medianus (C6–C7).',
    actions: ['El bileği fleksiyonu', 'El bileği radial deviasyonu (abduksiyonu)'],
    synergists: ['M. flexor carpi ulnaris (fleksiyon)', 'M. extensor carpi radialis (radial deviasyon)'],
    antagonists: ['M. extensor carpi ulnaris'],
    relatedJoints: ['Art. radiocarpalis'],
    relatedBoneIds: ['humerus', 'ossa_metacarpi'],
    clinicalRelevance:
      'A. radialis nabzı hemen bu tendonun lateralinde palpe edilir; medial epikondilit (golfçü dirseği) kaynaklı ağrıda etkilenir.',
  },
  {
    id: 'flexor_carpi_ulnaris',
    nameTr: 'Flexor Carpi Ulnaris',
    nameLa: 'M. flexor carpi ulnaris',
    aliases: ['fcu', 'bilek fleksörü'],
    region: 'forearm',
    layer: 'superficial',
    summary:
      'Önkolun en medial yüzeyel fleksörüdür; iki başı arasından kübital tünelde n. ulnaris geçer.',
    origo: 'Caput humerale: Epicondylus medialis humeri; Caput ulnare: Olecranon ve ulna arka kenarı.',
    insertio: 'Os pisiforme, hamulus ossis hamati ve 5. metakarp tabanı.',
    innervation: 'N. ulnaris (C7–T1).',
    actions: ['El bileği fleksiyonu', 'El bileği ulnar deviasyonu (adduksiyonu)'],
    synergists: ['M. flexor carpi radialis (fleksiyon)', 'M. extensor carpi ulnaris (ulnar deviasyon)'],
    antagonists: ['M. extensor carpi radialis longus ve brevis'],
    relatedJoints: ['Art. radiocarpalis'],
    relatedBoneIds: ['humerus', 'ulna', 'ossa_carpi', 'ossa_metacarpi'],
    clinicalRelevance:
      'Kübital tünelde n. ulnaris sıkışması değerlendirmesinde ve ulnar sinir motor muayenesinde temeldir.',
  },
  {
    id: 'extensor_carpi_radialis',
    nameTr: 'Extensor Carpi Radialis (Longus ve Brevis)',
    nameLa: 'M. extensor carpi radialis longus et brevis',
    aliases: ['ecrl', 'ecrb', 'tenisçi dirseği', 'bilek ekstansörü'],
    region: 'forearm',
    layer: 'superficial',
    summary:
      'El bileği ekstansiyonu ve radial deviasyonunu yapan, kavrama sırasında el bileğini stabilize eden dış önkol kaslarıdır.',
    origo: 'Longus: Crista supracondylaris lateralis humeri; Brevis: Epicondylus lateralis humeri.',
    insertio: 'Longus: 2. metakarp tabanı dorsal yüzü; Brevis: 3. metakarp tabanı dorsal yüzü.',
    innervation: 'Longus: N. radialis (C6–C7); Brevis: N. radialis derin dalı (C7–C8).',
    actions: [
      'El bileği ekstansiyonu (güçlü kavrama için bileği ~20–30° ekstansiyonda sabitler)',
      'El bileği radial deviasyonu',
    ],
    synergists: ['M. extensor carpi ulnaris (ekstansiyon)'],
    antagonists: ['M. flexor carpi ulnaris', 'M. flexor carpi radialis'],
    relatedJoints: ['Art. radiocarpalis'],
    relatedBoneIds: ['humerus', 'ossa_metacarpi'],
    clinicalRelevance:
      'Extensor carpi radialis brevis (ECRB), lateral epikondilit (tenisçi dirseği) vakalarının büyük çoğunluğunda birincil etkilenen tendondur.',
  },
  {
    id: 'extensor_digitorum',
    nameTr: 'Extensor Digitorum (Parmak Ekstansörü)',
    nameLa: 'M. extensor digitorum',
    aliases: ['parmak açıcı', 'düşük el'],
    region: 'forearm',
    layer: 'superficial',
    summary:
      '2–5. parmakların ekstansiyonunu ve el bileği ekstansiyonuna desteği sağlayan ana dorsal önkol kasıdır.',
    origo: 'Epicondylus lateralis humeri (ortak ekstansör tendonu).',
    insertio: '2–5. parmakların dorsal ekstansör aponörozu (orta ve distal falankslar).',
    innervation: 'N. interosseus posterior — n. radialis (C7–C8).',
    actions: [
      '2–5. parmaklarda MKF (metakarpofalangeal) eklem ekstansiyonu',
      'İnterfalangeal ekstansiyona ve el bileği ekstansiyonuna katkı',
    ],
    synergists: ['M. extensor indicis', 'M. extensor digiti minimi'],
    antagonists: ['M. flexor digitorum superficialis ve profundus'],
    relatedJoints: ['Art. metacarpophalangeales', 'Art. radiocarpalis'],
    relatedBoneIds: ['humerus', 'phalanges_manus'],
    clinicalRelevance:
      'Radial sinir yaralanmalarında (düşük el / wrist drop) parmak ve bilek ekstansiyonu kaybolduğu için dinamik ekstansiyon ateli gerekir.',
  },

  // ===================== 8. EL =====================
  {
    id: 'thenar_muscles',
    nameTr: 'Tenar Kas Grubu (Başparmak Kabartısı)',
    nameLa: 'Mm. thenaris (abductor, flexor brevis, opponens pollicis)',
    aliases: ['tenar', 'başparmak kası', 'karpal tünel'],
    region: 'hand',
    layer: 'superficial',
    summary:
      'Avuç içinin başparmak tabanındaki kabartısını oluşturan ve elin hassas kavrama/oppozisyon işlevini sağlayan intrinsik el kaslarıdır.',
    origo: 'Retinaculum flexorum, tuberculum ossis scaphoidei ve tuberculum ossis trapezii.',
    insertio: '1. metakarp lateral kenarı (opponens) ve başparmak proksimal falanks tabanı.',
    innervation: 'N. medianus rekürren motor dalı (C8–T1; flexor pollicis brevis derin başı n. ulnaris).',
    actions: [
      'Başparmak oppozisyonu (başparmağı diğer parmak uçlarına yaklaştırma)',
      'Başparmak palmar abduksiyonu ve MKF fleksiyonu',
    ],
    synergists: ['M. flexor pollicis longus'],
    antagonists: ['M. extensor pollicis longus ve brevis', 'M. adductor pollicis'],
    relatedJoints: ['1. karpometakarpal (eyer) eklem', '1. MKF eklem'],
    relatedBoneIds: ['ossa_carpi', 'ossa_metacarpi', 'phalanges_manus'],
    clinicalRelevance:
      'İleri evre Karpal Tünel Sendromunda n. medianus basısına bağlı tenar atrofi ve çimdikleme (pinch) güçsüzlüğü gelişir.',
  },
  {
    id: 'interossei_manus',
    nameTr: 'El İnterosseöz Kasları (Dorsal ve Palmar)',
    nameLa: 'Mm. interossei dorsales et palmares manus',
    aliases: ['interosseöz', 'parmak arası'],
    region: 'hand',
    layer: 'deep',
    summary:
      'Metakarp kemikleri arasında yer alan, parmakları açıp kapatan (DAB/PAD) ve ince el becerisini sağlayan derin intrinsik kaslardır.',
    origo: 'Komşu metakarp kemiklerinin gövdeleri.',
    insertio: 'Proksimal falanks tabanları ve dorsal ekstansör aponöroz.',
    innervation: 'N. ulnaris derin dalı (C8–T1).',
    actions: [
      'Dorsal interossei: 2–4. parmakların abduksiyonu (parmakları açma)',
      'Palmar interossei: 2., 4. ve 5. parmakların adduksiyonu (parmakları kapama)',
      'MKF fleksiyonu ile birlikte İF eklem ekstansiyonu (intrinsik plus pozisyonu)',
    ],
    synergists: ['Mm. lumbricales'],
    antagonists: ['M. extensor digitorum (MKF seviyesinde)'],
    relatedJoints: ['Art. metacarpophalangeales', 'Art. interphalangeales'],
    relatedBoneIds: ['ossa_metacarpi', 'phalanges_manus'],
    clinicalRelevance:
      'Ulnar sinir hasarında 1. dorsal interosseöz atrofisi, pençe el deformitesi ve Froment bulgusu görülür.',
  },

  // ===================== 9. KALÇA VE GLUTEAL =====================
  {
    id: 'gluteus_maximus',
    nameTr: 'Gluteus Maximus (Büyük Kalça Kası)',
    nameLa: 'M. gluteus maximus',
    aliases: ['kalça kası', 'gluteus', 'popo kası'],
    region: 'hip_gluteal',
    layer: 'superficial',
    summary:
      'Vücudun en kalın ve güçlü kalça ekstansörüdür; merdiven çıkma, çömelip kalkma ve koşmada birincil itici güçtür.',
    origo: 'Ilium arka gluteal çizgisinin arkası, sacrum ve coccyx arka yüzü, lig. sacrotuberale.',
    insertio: 'Üst lifler: Tractus iliotibialis; Alt derin lifler: Femur tuberositas glutea.',
    innervation: 'N. gluteus inferior (L5–S2).',
    actions: [
      'Güçlü kalça ekstansiyonu (özellikle oturmadan kalkma ve merdiven çıkma)',
      'Kalça dış (lateral) rotasyonu',
      'Tractus iliotibialis üzerinden diz lateral stabilitesine katkı',
    ],
    synergists: ['Hamstring kasları (biceps femoris, semitendinosus, semimembranosus)'],
    antagonists: ['M. iliopsoas', 'M. rectus femoris'],
    relatedJoints: ['Art. coxae (Kalça eklemi)'],
    relatedBoneIds: ['os_coxae', 'sacrum', 'coccyx', 'femur'],
    clinicalRelevance:
      'Uzun süre oturmaya bağlı gluteal inhibisyon, bel ağrısı ve patellofemoral ağrı sendromunda kalça ekstansiyon/dış rotasyon kontrolünü bozar.',
  },
  {
    id: 'gluteus_medius',
    nameTr: 'Gluteus Medius (Orta Kalça Kası)',
    nameLa: 'M. gluteus medius',
    aliases: ['kalça abduktörü', 'trendelenburg'],
    region: 'hip_gluteal',
    layer: 'superficial',
    summary:
      'Yürümenin tek bacak duruş fazında karşı pelvisin düşmesini engelleyen en kritik frontal düzlem kalça stabilizatörüdür.',
    origo: 'Ilium dış yüzü (linea glutea anterior ve posterior arası).',
    insertio: 'Femur trochanter major lateral yüzü.',
    innervation: 'N. gluteus superior (L4–S1).',
    actions: [
      'Güçlü kalça abduksiyonu',
      'Tek bacak duruşta pelvisi yatay düzlemde stabilize eder',
      'Ön lifler: İç rotasyon; Arka lifler: Dış rotasyon',
    ],
    synergists: ['M. gluteus minimus', 'M. tensor fasciae latae'],
    antagonists: ['Kalça adduktörleri (adductor magnus/longus/brevis)'],
    relatedJoints: ['Art. coxae'],
    relatedBoneIds: ['os_coxae', 'femur'],
    clinicalRelevance:
      'Zayıflığında pozitif Trendelenburg bulgusu, diz dinamik valgusu, patellofemoral ağrı ve iliotibial bant sendromu sık görülür.',
  },
  {
    id: 'gluteus_minimus',
    nameTr: 'Gluteus Minimus (Küçük Kalça Kası)',
    nameLa: 'M. gluteus minimus',
    aliases: ['küçük kalça'],
    region: 'hip_gluteal',
    layer: 'deep',
    summary:
      'Gluteus medius’un hemen altında yer alan, kalça abduksiyonu ve iç rotasyonuna katılan derin kalça stabilizatörüdür.',
    origo: 'Ilium dış yüzü (linea glutea anterior ve inferior arası).',
    insertio: 'Femur trochanter major ön yüzü.',
    innervation: 'N. gluteus superior (L4–S1).',
    actions: [
      'Kalça abduksiyonu ve pelvis stabilizasyonu',
      'Kalça iç (medial) rotasyonu',
    ],
    synergists: ['M. gluteus medius', 'M. tensor fasciae latae'],
    antagonists: ['Kalça adduktörleri'],
    relatedJoints: ['Art. coxae'],
    relatedBoneIds: ['os_coxae', 'femur'],
    clinicalRelevance:
      'Büyük trokanterik ağrı sendromunda (gluteal tendinopati) gluteus medius ile birlikte değerlendirilir.',
  },
  {
    id: 'piriformis',
    nameTr: 'Piriformis Kası',
    nameLa: 'M. piriformis',
    aliases: ['siyatik', 'derin kalça'],
    region: 'hip_gluteal',
    layer: 'deep',
    summary:
      'Sakrum ön yüzünden büyük trokantere uzanan derin dış rotatördür; hemen altından n. ischiadicus (siyatik sinir) geçer.',
    origo: 'Os sacrum ön (pelvik) yüzü (S2–S4 seviyeleri).',
    insertio: 'Femur trochanter major üst kenarı.',
    innervation: 'N. musculi piriformis (S1–S2).',
    actions: [
      'Kalça nötralken dış (lateral) rotasyon',
      'Kalça 60° üzeri fleksiyondayken abduksiyon ve iç rotasyona katkı',
    ],
    synergists: ['Mm. gemelli', 'M. obturatorius internus', 'M. quadratus femoris'],
    antagonists: ['M. gluteus minimus', 'M. tensor fasciae latae'],
    relatedJoints: ['Art. coxae'],
    relatedBoneIds: ['sacrum', 'femur'],
    clinicalRelevance:
      'Spazmı veya hipertrofisi altından geçen siyatik siniri irrite ederek "Piriformis Sendromu" (derin gluteal ağrı ve bacağa yayılan uyuşma) oluşturabilir.',
  },
  {
    id: 'iliopsoas',
    nameTr: 'İliopsoas (Psoas Major ve Iliacus)',
    nameLa: 'M. iliopsoas (m. psoas major et m. iliacus)',
    aliases: ['psoas', 'iliakus', 'kalça fleksörü'],
    region: 'hip_gluteal',
    layer: 'deep',
    summary:
      'Lumbal omurga ve fossa iliaca’dan gelip küçük trokantere tutunan vücudun en güçlü kalça fleksörüdür.',
    origo: 'Psoas major: T12–L5 gövde yanları ve transvers çıkıntılar; Iliacus: Fossa iliaca.',
    insertio: 'Femur trochanter minor.',
    innervation: 'Psoas major: Lumbal pleksus dalları (L1–L3); Iliacus: N. femoralis (L2–L3).',
    actions: [
      'En güçlü kalça fleksiyonu (yürüyüşün salınım fazında bacağı öne alır)',
      'Femur sabitken gövdeyi öne eğer ve lumbal lordozu artırır',
    ],
    synergists: ['M. rectus femoris', 'M. sartorius', 'M. tensor fasciae latae'],
    antagonists: ['M. gluteus maximus', 'Hamstring kasları'],
    relatedJoints: ['Art. coxae', 'Lumbal intervertebral eklemler'],
    relatedBoneIds: ['vertebrae_lumbales', 'os_coxae', 'femur'],
    clinicalRelevance:
      'Kısalığı (Thomas testi pozitifliği) anterior pelvik tilt, lumbal hiperlordoz ve bel ağrısıyla doğrudan ilişkilidir.',
  },
  {
    id: 'tensor_fasciae_latae',
    nameTr: 'Tensor Fasciae Latae (TFL)',
    nameLa: 'M. tensor fasciae latae',
    aliases: ['tfl', 'itb', 'iliotibial bant'],
    region: 'hip_gluteal',
    layer: 'superficial',
    summary:
      'SIAS’tan başlayıp tractus iliotibialis içine uzanan, kalça fleksiyon-abduksiyon-iç rotasyonu ve diz lateral gerginliğini sağlayan kastır.',
    origo: 'SIAS (Spina iliaca anterior superior) ve crista iliaca ön dış dudağı.',
    insertio: 'Tractus iliotibialis aracılığıyla tibia Gerdy tüberkülü.',
    innervation: 'N. gluteus superior (L4–S1).',
    actions: [
      'Kalça fleksiyonu, abduksiyonu ve iç rotasyonu',
      'Tractus iliotibialis’i gererek kalça ve diz lateral stabilitesine destek',
    ],
    synergists: ['M. gluteus medius', 'M. gluteus minimus'],
    antagonists: ['Kalça adduktörleri', 'M. gluteus maximus (iç rotasyona karşı)'],
    relatedJoints: ['Art. coxae', 'Art. genus'],
    relatedBoneIds: ['os_coxae', 'tibia'],
    clinicalRelevance:
      'Gluteus medius zayıflığında aşırı çalışarak kısalır (Ober testi); koşucularda İliotibial Bant Sendromu ve lateral patellar sıkışmada önemlidir.',
  },

  // ===================== 10. UYLUK =====================
  {
    id: 'rectus_femoris',
    nameTr: 'Rectus Femoris (Kuadriseps Ön Başı)',
    nameLa: 'M. rectus femoris',
    aliases: ['kuadriseps', 'quadriceps', 'uyluk ön'],
    region: 'thigh',
    layer: 'superficial',
    summary:
      'Kuadriseps grubunun hem kalça hem diz eklemini geçen tek iki eklemli kasıdır.',
    origo: 'Caput rectum: SIAI (Spina iliaca anterior inferior); Caput reflexum: Acetabulum üst oluğu.',
    insertio: 'Patella tabanı ve lig. patellae aracılığıyla tuberositas tibiae.',
    innervation: 'N. femoralis (L2–L4).',
    actions: ['Diz ekstansiyonu', 'Kalça fleksiyonu'],
    synergists: ['Mm. vasti (diz ekstansiyonu)', 'M. iliopsoas (kalça fleksiyonu)'],
    antagonists: ['Hamstring kasları'],
    relatedJoints: ['Art. coxae', 'Art. genus'],
    relatedBoneIds: ['os_coxae', 'patella', 'tibia'],
    clinicalRelevance:
      'Futbol ve sprint sporlarında ani şut/hızlanma sırasında kas-tendon yaralanmaları sıktır; kısalığı Ely testiyle değerlendirilir.',
  },
  {
    id: 'vastus_lateralis',
    nameTr: 'Vastus Lateralis',
    nameLa: 'M. vastus lateralis',
    aliases: ['kuadriseps', 'quadriceps'],
    region: 'thigh',
    layer: 'superficial',
    summary:
      'Kuadriseps femoris grubunun uyluk dış yanını dolduran en büyük tek eklemli diz ekstansörüdür.',
    origo: 'Trochanter major altı, linea intertrochanterica ve linea aspera lateral dudağı.',
    insertio: 'Patella lateral kenarı ve lig. patellae aracılığıyla tuberositas tibiae.',
    innervation: 'N. femoralis (L2–L4).',
    actions: ['Güçlü diz ekstansiyonu'],
    synergists: ['M. rectus femoris', 'M. vastus medialis', 'M. vastus intermedius'],
    antagonists: ['Hamstring kasları'],
    relatedJoints: ['Art. genus (Diz eklemi)'],
    relatedBoneIds: ['femur', 'patella', 'tibia'],
    clinicalRelevance:
      'Aşırı gerginliği patellayı laterale çekerek patellofemoral ağrı sendromu ve lateral maltracking’e katkıda bulunabilir.',
  },
  {
    id: 'vastus_medialis',
    nameTr: 'Vastus Medialis (VMO Dahil)',
    nameLa: 'M. vastus medialis',
    aliases: ['vmo', 'kuadriseps', 'quadriceps'],
    region: 'thigh',
    layer: 'superficial',
    summary:
      'Uyluk ön-iç alt bölümünde yer alan, distal eğik lifleriyle (VMO) patellanın medial stabilitesini koruyan diz ekstansörüdür.',
    origo: 'Linea intertrochanterica ve linea aspera medial dudağı.',
    insertio: 'Patella medial kenarı ve lig. patellae aracılığıyla tuberositas tibiae.',
    innervation: 'N. femoralis (L2–L4).',
    actions: [
      'Diz ekstansiyonu (özellikle terminal ekstansiyon kontrolünde kritik)',
      'Patellanın laterale kaymasını dinamik olarak dengeler',
    ],
    synergists: ['M. rectus femoris', 'M. vastus lateralis', 'M. vastus intermedius'],
    antagonists: ['Hamstring kasları'],
    relatedJoints: ['Art. genus', 'Art. patellofemoralis'],
    relatedBoneIds: ['femur', 'patella', 'tibia'],
    clinicalRelevance:
      'Diz efüzyonu, ÖÇB cerrahisi ve diz protezi sonrası en hızlı inhibisyona (artrojenik kas inhibisyonu) uğrayan kuadriseps parçasıdır.',
  },
  {
    id: 'vastus_intermedius',
    nameTr: 'Vastus Intermedius',
    nameLa: 'M. vastus intermedius',
    aliases: ['kuadriseps', 'quadriceps'],
    region: 'thigh',
    layer: 'deep',
    summary:
      'Rectus femoris’in hemen altında, doğrudan femur ön gövdesine yaslanan derin diz ekstansörüdür.',
    origo: 'Femur gövdesi üst 2/3 ön ve lateral yüzleri.',
    insertio: 'Kuadriseps tendonu aracılığıyla patella ve tuberositas tibiae.',
    innervation: 'N. femoralis (L2–L4).',
    actions: ['Saf diz ekstansiyonu'],
    synergists: ['M. rectus femoris', 'M. vastus medialis', 'M. vastus lateralis'],
    antagonists: ['Hamstring kasları'],
    relatedJoints: ['Art. genus'],
    relatedBoneIds: ['femur', 'patella', 'tibia'],
    clinicalRelevance:
      'Femur diafiz kırıkları sonrası adezyon geliştiğinde diz fleksiyon hareket açıklığını kısıtlayabilir.',
  },
  {
    id: 'sartorius',
    nameTr: 'Sartorius (Terzi Kası)',
    nameLa: 'M. sartorius',
    aliases: ['terzi kası', 'pes anserinus'],
    region: 'thigh',
    layer: 'superficial',
    summary:
      'SIAS’tan diz iç yanına çapraz uzanan insan vücudunun en uzun şerit biçimli kasıdır.',
    origo: 'SIAS (Spina iliaca anterior superior).',
    insertio: 'Tibia proksimal medial yüzü (pes anserinus).',
    innervation: 'N. femoralis (L2–L3).',
    actions: [
      'Kalça fleksiyonu, abduksiyonu ve dış rotasyonu',
      'Diz fleksiyonu ve bacak iç rotasyonu (bağdaş kurma hareketi)',
    ],
    synergists: ['M. iliopsoas', 'M. gracilis'],
    antagonists: ['M. gluteus maximus', 'Kuadriseps (dizde)'],
    relatedJoints: ['Art. coxae', 'Art. genus'],
    relatedBoneIds: ['os_coxae', 'tibia'],
    clinicalRelevance:
      'Gracilis ve semitendinosus ile birlikte pes anserinus’u oluşturur; diz iç yanında pes anserin bursitinde rol oynar.',
  },
  {
    id: 'biceps_femoris',
    nameTr: 'Biceps Femoris (Lateral Hamstring)',
    nameLa: 'M. biceps femoris',
    aliases: ['hamstring', 'arka uyluk'],
    region: 'thigh',
    layer: 'superficial',
    summary:
      'Uyluk arkasının lateral tarafındaki iki başlı hamstring kasıdır; uzun başı iki eklemli, kısa başı tek eklemlidir.',
    origo: 'Caput longum: Tuber ischiadicum; Caput breve: Femur linea aspera lateral dudağı.',
    insertio: 'Caput fibulae.',
    innervation: 'Caput longum: N. tibialis (L5–S2); Caput breve: N. fibularis communis (L5–S2).',
    actions: [
      'Diz fleksiyonu ve diz fleksiyondayken bacağın dış (lateral) rotasyonu',
      'Uzun baş: Kalça ekstansiyonu',
    ],
    synergists: ['M. semitendinosus', 'M. semimembranosus', 'M. gluteus maximus'],
    antagonists: ['Kuadriseps femoris'],
    relatedJoints: ['Art. coxae', 'Art. genus'],
    relatedBoneIds: ['os_coxae', 'femur', 'fibula'],
    clinicalRelevance:
      'Sprint sporlarında (özellikle terminal salınım eksantrik fazında) en sık yırtılan hamstring kasıdır (Nordic hamstring egzersiziyle korunur).',
  },
  {
    id: 'semitendinosus',
    nameTr: 'Semitendinosus (Yarı Tendonlu Kas)',
    nameLa: 'M. semitendinosus',
    aliases: ['hamstring', 'arka uyluk', 'pes anserinus'],
    region: 'thigh',
    layer: 'superficial',
    summary:
      'Uyluk arka-iç yanında yer alan, uzun ince tendonuyla pes anserinus’a katılan medial hamstring kasıdır.',
    origo: 'Tuber ischiadicum.',
    insertio: 'Tibia proksimal medial yüzü (pes anserinus).',
    innervation: 'N. tibialis (L5–S2).',
    actions: [
      'Kalça ekstansiyonu',
      'Diz fleksiyonu ve diz fleksiyondayken bacağın iç (medial) rotasyonu',
    ],
    synergists: ['M. semimembranosus', 'M. biceps femoris'],
    antagonists: ['Kuadriseps femoris'],
    relatedJoints: ['Art. coxae', 'Art. genus'],
    relatedBoneIds: ['os_coxae', 'tibia'],
    clinicalRelevance:
      'Ön çapraz bağ (ÖÇB / ACL) rekonstrüksiyon ameliyatlarında en sık otogreft olarak alınan tendondur; cerrahi sonrası eksantrik diz fleksiyonu güçlendirilir.',
  },
  {
    id: 'semimembranosus',
    nameTr: 'Semimembranosus (Yarı Zarlı Kas)',
    nameLa: 'M. semimembranosus',
    aliases: ['hamstring', 'arka uyluk'],
    region: 'thigh',
    layer: 'deep',
    summary:
      'Semitendinosus’un hemen altında yer alan geniş, düz tendonlu derin medial hamstring kasıdır.',
    origo: 'Tuber ischiadicum.',
    insertio: 'Tibia condylus medialis arka yüzü ve lig. popliteum obliquum.',
    innervation: 'N. tibialis (L5–S2).',
    actions: [
      'Kalça ekstansiyonu',
      'Diz fleksiyonu ve diz fleksiyondayken bacağın iç rotasyonu',
    ],
    synergists: ['M. semitendinosus', 'M. biceps femoris'],
    antagonists: ['Kuadriseps femoris'],
    relatedJoints: ['Art. coxae', 'Art. genus'],
    relatedBoneIds: ['os_coxae', 'tibia'],
    clinicalRelevance:
      'Diz arka-iç kapsülünü dinamik olarak destekler; tendonu çevresinde Baker kisti ile yakın komşuluk gösterir.',
  },
  {
    id: 'adductores_femoris',
    nameTr: 'Kalça Adduktörleri (Magnus, Longus, Brevis, Pectineus)',
    nameLa: 'Mm. adductores (magnus, longus, brevis) et m. pectineus',
    aliases: ['adduktör', 'kasık kası', 'iç uyluk'],
    region: 'thigh',
    layer: 'deep',
    summary:
      'Uyluğun medial kompartmanını oluşturan, bacağı orta hatta çeken ve yürüyüşte frontal denge sağlayan güçlü kas grubudur.',
    origo: 'Ramus inferior ossis pubis, ramus ossis ischii ve tuber ischiadicum (adductor magnus hamstring parçası).',
    insertio: 'Femur linea aspera ve tuberculum adductorium.',
    innervation:
      'N. obturatorius (L2–L4); Adductor magnus iskiyokondiler (hamstring) parçası: N. tibialis (N. ischiadicus); Pectineus: esas olarak N. femoralis (bazı bireylerde N. obturatorius katkısı).',
    actions: [
      'Güçlü kalça adduksiyonu',
      'Kalça fleksiyonuna (longus/brevis/pectineus) ve ekstansiyonuna (magnus arka parça) katkı',
    ],
    synergists: ['M. gracilis'],
    antagonists: ['M. gluteus medius', 'M. gluteus minimus', 'M. tensor fasciae latae'],
    relatedJoints: ['Art. coxae'],
    relatedBoneIds: ['os_coxae', 'femur'],
    clinicalRelevance:
      'Futbolcularda adduktör kaynaklı kasık ağrısı (Copenhagen adduksiyon egzersizi) ve serebral palside makaslama yürüyüşünün temel kaynağıdır.',
  },
  {
    id: 'gracilis',
    nameTr: 'Gracilis (İnce Kas)',
    nameLa: 'M. gracilis',
    aliases: ['grasilis', 'pes anserinus', 'iç uyluk'],
    region: 'thigh',
    layer: 'superficial',
    summary:
      'Adduktör grubun hem kalça hem diz eklemini geçen en yüzeyel ve ince şerit kasıdır.',
    origo: 'Ramus inferior ossis pubis ve symphysis pubica alt kenarı.',
    insertio: 'Tibia proksimal medial yüzü (pes anserinus).',
    innervation: 'N. obturatorius (L2–L3).',
    actions: ['Kalça adduksiyonu', 'Diz fleksiyonu ve bacağın iç rotasyonu'],
    synergists: ['Mm. adductores', 'M. sartorius', 'M. semitendinosus'],
    antagonists: ['M. gluteus medius', 'Kuadriseps (dizde)'],
    relatedJoints: ['Art. coxae', 'Art. genus'],
    relatedBoneIds: ['os_coxae', 'tibia'],
    clinicalRelevance:
      'Semitendinosus ile birlikte ÖÇB (ACL) cerrahisinde tendon grefti olarak kullanılır.',
  },

  // ===================== 11. BACAK =====================
  {
    id: 'tibialis_anterior',
    nameTr: 'Tibialis Anterior (Ön Bacak Kası)',
    nameLa: 'M. tibialis anterior',
    aliases: ['dorsifleksör', 'düşük ayak', 'shin splints'],
    region: 'leg',
    layer: 'superficial',
    summary:
      'Kaval kemiğinin hemen dış yanında uzanan, ayak bileğinin en güçlü dorsifleksörü ve invertörüdür.',
    origo: 'Tibia condylus lateralis, gövde üst 2/3 lateral yüzü ve membrana interossea cruris.',
    insertio: 'Os cuneiforme mediale ve 1. metatars tabanı medial-plantar yüzü.',
    innervation: 'N. fibularis profundus (L4–L5).',
    actions: [
      'Güçlü ayak bileği dorsifleksiyonu (salınım fazında parmak ucunu yerden kaldırır)',
      'Ayak inversiyonu (supinasyonu) ve topuk vuruşunda eksantrik plantar fleksiyon kontrolü',
    ],
    synergists: ['M. extensor hallucis longus', 'M. extensor digitorum longus'],
    antagonists: ['M. gastrocnemius', 'M. soleus', 'M. fibularis longus'],
    relatedJoints: ['Art. talocruralis', 'Art. subtalaris'],
    relatedBoneIds: ['tibia', 'ossa_tarsi', 'ossa_metatarsi'],
    clinicalRelevance:
      'L4–L5 radikülopatisi veya n. fibularis communis felcinde zayıflayarak "düşük ayak" (stepaj yürüyüşü) oluşturur ve AFO ortezi gerektirir.',
  },
  {
    id: 'gastrocnemius',
    nameTr: 'Gastrocnemius (İkiz Baldır Kası)',
    nameLa: 'M. gastrocnemius',
    aliases: ['baldır', 'kalf', 'calf', 'aşil', 'triceps surae'],
    region: 'leg',
    layer: 'superficial',
    summary:
      'Hem diz hem ayak bileğini geçen medial ve lateral iki başlı yüzeyel baldır kasıdır; hızlı koşma ve sıçramada birincil plantar fleksördür.',
    origo: 'Caput mediale ve Caput laterale: Femur medial ve lateral kondil arka üst yüzleri.',
    insertio: 'Tendo calcaneus (Aşil tendonu) aracılığıyla tuber calcanei.',
    innervation: 'N. tibialis (S1–S2).',
    actions: [
      'Güçlü ayak bileği plantar fleksiyonu (özellikle diz ekstansiyondayken)',
      'Diz fleksiyonuna katkı',
    ],
    synergists: ['M. soleus', 'M. tibialis posterior'],
    antagonists: ['M. tibialis anterior'],
    relatedJoints: ['Art. talocruralis', 'Art. genus'],
    relatedBoneIds: ['femur', 'ossa_tarsi'],
    clinicalRelevance:
      'Aşil tendinopatisi/rüptürü, medial baş kas yırtığı ("tenis bacağı") ve Silfverskiöld testi ile soleus’tan ayırt edilen kısalık değerlendirmesi FTR’de temeldir.',
  },
  {
    id: 'soleus',
    nameTr: 'Soleus (Derin Baldır Kası)',
    nameLa: 'M. soleus',
    aliases: ['baldır', 'kalf', 'aşil', 'triceps surae'],
    region: 'leg',
    layer: 'deep',
    summary:
      'Gastrocnemius’un altında yer alan, tip I yavaş kasılan liflerden zengin, ayakta durma ve yürüme dayanıklılığının ana plantar fleksörüdür.',
    origo: 'Caput fibulae ve fibula proksimal arka yüzü, tibia linea musculi solei ve arcus tendineus.',
    insertio: 'Tendo calcaneus (Aşil tendonu) aracılığıyla tuber calcanei.',
    innervation: 'N. tibialis (S1–S2).',
    actions: [
      'Diz pozisyonundan bağımsız güçlü ayak bileği plantar fleksiyonu (diz fleksiyondayken birincil)',
      'Ayakta duruşta tibiayı arkaya sabitleyerek postüral denge ve venöz pompa görevi',
    ],
    synergists: ['M. gastrocnemius', 'M. tibialis posterior'],
    antagonists: ['M. tibialis anterior'],
    relatedJoints: ['Art. talocruralis'],
    relatedBoneIds: ['tibia', 'fibula', 'ossa_tarsi'],
    clinicalRelevance:
      'Yürüme ve koşuda Aşil tendonuna en yüksek yükü aktaran kastır; diz bükülü topuk yükseltme (seated calf raise) ile seçici olarak güçlendirilir.',
  },
  {
    id: 'fibularis_longus_brevis',
    nameTr: 'Fibularis (Peroneus) Longus ve Brevis',
    nameLa: 'M. fibularis (peroneus) longus et brevis',
    aliases: ['peroneal', 'peroneus', 'dış bacak', 'burkulma'],
    region: 'leg',
    layer: 'superficial',
    summary:
      'Bacağın lateral kompartmanını oluşturan, ayak eversiyonu ve lateral ayak bileği dinamik stabilitesini sağlayan kaslardır.',
    origo: 'Longus: Caput fibulae ve fibula üst 2/3 lateral yüzü; Brevis: Fibula alt 2/3 lateral yüzü.',
    insertio: 'Longus: Ayak tabanından geçip 1. metatars ve medial kuneiform; Brevis: 5. metatars tüberositası.',
    innervation: 'N. fibularis superficialis (L5–S1).',
    actions: [
      'Güçlü ayak eversiyonu (pronasyonu)',
      'Ayak bileği plantar fleksiyonuna katkı',
      'Longus: Transvers ve lateral uzunlamasına ayak arkını destekler',
    ],
    synergists: ['M. fibularis tertius'],
    antagonists: ['M. tibialis anterior', 'M. tibialis posterior'],
    relatedJoints: ['Art. subtalaris', 'Art. talocruralis'],
    relatedBoneIds: ['fibula', 'ossa_tarsi', 'ossa_metatarsi'],
    clinicalRelevance:
      'Lateral ayak bileği burkulmalarında (inversiyon travması) ani gerilmeye uğrar ve 5. metatars avulsiyon kırığına yol açabilir; propriyosepsiyon ve eversiyon eğitimi rekürren burkulmaları önler.',
  },
  {
    id: 'tibialis_posterior',
    nameTr: 'Tibialis Posterior',
    nameLa: 'M. tibialis posterior',
    aliases: ['düz taban', 'pes planus', 'ark kası'],
    region: 'leg',
    layer: 'deep',
    summary:
      'Bacağın en derin arka kasıdır; medial malleol arkasından geçerek medial uzunlamasına ayak kemerini dinamik olarak taşır.',
    origo: 'Membrana interossea cruris, tibia ve fibula arka yüzleri.',
    insertio: 'Tuberositas ossis navicularis, kuneiformlar, küboid ve 2–4. metatars tabanları.',
    innervation: 'N. tibialis (L4–L5).',
    actions: [
      'Güçlü ayak inversiyonu',
      'Ayak bileği plantar fleksiyonu',
      'Medial uzunlamasına ayak arkının birincil dinamik destekçisi',
    ],
    synergists: ['M. gastrocnemius', 'M. soleus', 'M. tibialis anterior (inversiyon)'],
    antagonists: ['M. fibularis longus ve brevis'],
    relatedJoints: ['Art. subtalaris', 'Art. talocruralis'],
    relatedBoneIds: ['tibia', 'fibula', 'ossa_tarsi', 'ossa_metatarsi'],
    clinicalRelevance:
      'Disfonksiyonu erişkin edinilmiş düz tabanlığın (pes planus) en yaygın nedenidir; medial malleol arkasında ağrı ve tek ayak topuk yükseltememe görülür.',
  },
  {
    id: 'popliteus',
    nameTr: 'Popliteus Kası',
    nameLa: 'M. popliteus',
    aliases: ['diz kilidi açıcı'],
    region: 'leg',
    layer: 'deep',
    summary:
      'Diz arkasında derin yerleşimli küçük üçgen kastır; tam ekstansiyondaki dizin "vida evi" kilidini açar.',
    origo: 'Femur condylus lateralis dış yüzü ve lateral menisküs arka boynuzu.',
    insertio: 'Tibia arka yüzü (linea musculi solei üstü).',
    innervation: 'N. tibialis (L4–S1).',
    actions: [
      'Ayak yerdeyken femuru dışa, ayak serbestken tibiayı içe döndürerek tam ekstansiyondaki dizin kilidini açar',
      'Diz fleksiyonunu başlatır ve lateral menisküsü arkaya çeker',
    ],
    synergists: ['M. semitendinosus', 'M. semimembranosus (tibia iç rotasyonu)'],
    antagonists: ['M. biceps femoris (rotasyonda)'],
    relatedJoints: ['Art. genus (Diz eklemi)'],
    relatedBoneIds: ['femur', 'tibia'],
    clinicalRelevance:
      'Yokuş aşağı koşucularda posterolateral diz ağrısı ve posterolateral köşe (PLC) yaralanmalarında değerlendirilir.',
  },

  // ===================== 12. AYAK =====================
  {
    id: 'abductor_hallucis',
    nameTr: 'Abductor Hallucis',
    nameLa: 'M. abductor hallucis',
    aliases: ['ayak ark kası', 'kısa ayak egzersizi', 'halluks'],
    region: 'foot',
    layer: 'superficial',
    summary:
      'Ayağın iç kenarı boyunca uzanan, başparmağı abduksiyona götüren ve medial ayak arkını aktif olarak kaldıran temel intrinsik ayak kasıdır.',
    origo: 'Processus medialis tuberis calcanei, retinaculum flexorum ve aponeurosis plantaris.',
    insertio: 'Başparmak (1. parmak) proksimal falanks tabanı medial yüzü.',
    innervation: 'N. plantaris medialis (S1–S2).',
    actions: [
      'Başparmak abduksiyonu ve fleksiyonu',
      'Medial uzunlamasına ayak arkını dinamik olarak destekler',
    ],
    synergists: ['M. flexor digitorum brevis', 'M. tibialis posterior'],
    antagonists: ['M. adductor hallucis'],
    relatedJoints: ['1. metatarsofalangeal (MTF) eklem'],
    relatedBoneIds: ['ossa_tarsi', 'phalanges_pedis'],
    clinicalRelevance:
      'Pes planus, halluks valgus ve plantar fasiit rehabilitasyonunda "kısa ayak egzersizi" (short foot exercise) ile hedeflenen ana intrinsik kastır.',
  },
  {
    id: 'flexor_digitorum_brevis',
    nameTr: 'Flexor Digitorum Brevis',
    nameLa: 'M. flexor digitorum brevis',
    aliases: ['ayak taban kası', 'plantar intrinsik'],
    region: 'foot',
    layer: 'superficial',
    summary:
      'Plantar aponevrozun hemen üzerinde yer alan, 2–5. ayak parmaklarını büken ve ayak kemerini koruyan merkezi taban kasıdır.',
    origo: 'Processus medialis tuberis calcanei ve aponeurosis plantaris.',
    insertio: '2–5. ayak parmaklarının orta falanksları.',
    innervation: 'N. plantaris medialis (S1–S2).',
    actions: [
      '2–5. parmaklarda proksimal interfalangeal ve MTF fleksiyon',
      'Ayak tabanı uzunlamasına ark stabilizasyonu',
    ],
    synergists: ['M. flexor digitorum longus', 'M. quadratus plantae'],
    antagonists: ['M. extensor digitorum longus ve brevis'],
    relatedJoints: ['2–5. MTF ve PİF eklemler'],
    relatedBoneIds: ['ossa_tarsi', 'phalanges_pedis'],
    clinicalRelevance:
      'Plantar fasiit ve diyabetik/nöropatik ayak denge rehabilitasyonunda intrinsik taban kuvvetlendirmesi için önemlidir.',
  },
];

const MUSCLE_TO_NERVE_IDS = new Map<string, string[]>();
for (const nerve of NERVES_DATA) {
  for (const muscleId of nerve.innervatedMuscleIds) {
    const existing = MUSCLE_TO_NERVE_IDS.get(muscleId) ?? [];
    if (!existing.includes(nerve.id)) {
      existing.push(nerve.id);
    }
    MUSCLE_TO_NERVE_IDS.set(muscleId, existing);
  }
}

/** 63 çekirdek + 42 ek kas/aponevroz/fasya/bursa FTR kartı (toplam 105 kart) */
export const MUSCLES_DATA: MuscleStructure[] = [
  ...CORE_MUSCLES_DATA,
  ...EXTRA_MUSCLES_DATA,
].map((m) => {
  const meta = MUSCLE_RELATIONAL_METADATA[m.id];
  return {
    ...m,
    compartment: m.compartment ?? meta?.compartment,
    depthLayer: m.depthLayer ?? meta?.depthLayer,
    innervatedByIds: m.innervatedByIds ?? (MUSCLE_TO_NERVE_IDS.get(m.id) ?? []),
    attachedBoneIds: m.attachedBoneIds ?? [...m.relatedBoneIds],
    movements: m.movements ?? (meta?.movements ? [...meta.movements] : []),
  };
});

export const MUSCLES_BY_ID: Record<string, MuscleStructure> = Object.fromEntries(
  MUSCLES_DATA.map((m) => [m.id, m]),
);

/**
 * Verilen kemik ID'sine tutunan/ilişkili çekirdek kasları döndürür (Kemik -> Kas köprüsü).
 */
export function getMusclesForBone(boneId: string): MuscleStructure[] {
  return MUSCLES_DATA.filter((m) => m.relatedBoneIds.includes(boneId));
}

export function searchMuscles(
  query: string,
  region: MuscleRegion | 'all',
): MuscleStructure[] {
  const normalizedQuery = normalizeTurkishSearch(query);

  return MUSCLES_DATA.filter((muscle) => {
    if (region !== 'all' && muscle.region !== region) {
      return false;
    }
    if (!normalizedQuery) return true;

    const haystack = normalizeTurkishSearch(
      [
        muscle.nameTr,
        muscle.nameLa,
        ...(muscle.aliases ?? []),
        MUSCLE_REGION_MAP[muscle.region].labelTr,
      ].join(' '),
    );

    return normalizedQuery.split(' ').every((token) => haystack.includes(token));
  });
}
