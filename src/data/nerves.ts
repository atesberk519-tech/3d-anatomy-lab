import { NERVE_COMPARTMENTS } from './anatomyMetadata';
import { EXTRA_NERVES_DATA } from './nervesExtra';
import type {
  NerveFunctionalType,
  NervePlexus,
  NervePlexusMeta,
  NerveStructure,
} from '../types/anatomy';

export const NERVE_PLEXUSES: NervePlexusMeta[] = [
  { id: 'brachial', labelTr: 'Brakiyal Pleksus', shortLabelTr: 'Brakiyal' },
  { id: 'sacral', labelTr: 'Sakral Pleksus', shortLabelTr: 'Sakral' },
  { id: 'lumbar', labelTr: 'Lumbal Pleksus', shortLabelTr: 'Lumbal' },
  { id: 'cervical', labelTr: 'Servikal Pleksus', shortLabelTr: 'Servikal' },
  { id: 'spinal_cord', labelTr: 'Omurilik ve Kökler', shortLabelTr: 'Omurilik' },
  { id: 'cranial_other', labelTr: 'Kraniyal / Otonom', shortLabelTr: 'Kraniyal' },
];

export const NERVE_PLEXUS_MAP: Record<NervePlexus, NervePlexusMeta> =
  NERVE_PLEXUSES.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<NervePlexus, NervePlexusMeta>,
  );

export const NERVE_TYPE_LABELS: Record<NerveFunctionalType, string> = {
  motor: 'Motor Sinir',
  sensory: 'Duyu Siniri',
  mixed: 'Mikst (Motor + Duyu)',
};

/**
 * FTR lisans müfredatı için 24 çekirdek sinir ve pleksus kaydı
 * (Terminologia Anatomica / Netter / Gray's / Sobotta).
 */
export const CORE_NERVES_DATA: NerveStructure[] = [
  // ===================== SANTRAL / KÖK =====================
  {
    id: 'medulla_spinalis',
    nameTr: 'Omurilik',
    nameLa: 'Medulla spinalis',
    aliases: ['spinal cord', 'omurilik', 'central canal'],
    plexus: 'spinal_cord',
    spinalRoots: 'C1–L1/L2 (Conus medullaris)',
    nerveType: 'mixed',
    courseSummary:
      'Foramen magnum’dan başlayıp erişkinde L1–L2 omur düzeyinde conus medullaris olarak sonlanır; 31 çift spinal sinir verir.',
    innervatedMuscleIds: [],
    sensoryArea: 'Tüm gövde ve ekstremitelerin dermatomal duyu yollarını beyne iletir.',
    clinicalRelevance:
      'Omurilik yaralanmalarında (SCI) ASIA muayenesi ile motor/duyu seviyesi belirlenir; üst motor nöron bulguları (spastisite, hiperrefleksi) gelişir.',
  },
  {
    id: 'cauda_equina',
    nameTr: 'Kauda Ekuina ve Spinal Kökler',
    nameLa: 'Cauda equina et Radices spinales',
    aliases: ['kauda ekuina', 'at kuyruğu', 'spinal sinir kökü'],
    plexus: 'spinal_cord',
    spinalRoots: 'L2–Co1',
    nerveType: 'mixed',
    courseSummary:
      'Conus medullaris altında lomber, sakral ve koksigeal spinal sinir köklerinin vertebral kanal içinde aşağı inerek oluşturduğu demettir.',
    innervatedMuscleIds: [],
    sensoryArea: 'Alt ekstremiteler, perine (eyer bölgesi) ve pelvik organlar.',
    clinicalRelevance:
      'Kauda ekuina sendromu (eyer tarzı anestezi, idrar/gaita inkontinansı, iki taraflı bacak güçsüzlüğü) acil cerrahi dekompresyon gerektirir.',
  },

  // ===================== SERVİKAL PLEKSUS =====================
  {
    id: 'n_phrenicus',
    nameTr: 'Frenik Sinir',
    nameLa: 'Nervus phrenicus',
    aliases: ['frenik', 'diyafram siniri', 'phrenic'],
    plexus: 'cervical',
    spinalRoots: 'C3–C5 (ağırlıklı C4)',
    nerveType: 'mixed',
    courseSummary:
      'M. scalenus anterior ön yüzünden aşağı inerek mediastinumdan geçer ve diyaframın tek motor siniri olarak sonlanır.',
    innervatedMuscleIds: ['diaphragma'],
    sensoryArea: 'Merkezi diyafram plevrası, perikard ve peritonun orta bölümü.',
    clinicalRelevance:
      'C3–C5 düzeyindeki servikal omurilik yaralanmalarında solunum yetmezliği gelişir ("C3, 4, 5 keeps the diaphragm alive").',
  },
  {
    id: 'n_accessorius',
    nameTr: 'Aksesuar Sinir (CN XI)',
    nameLa: 'Nervus accessorius (CN XI)',
    aliases: ['aksesuar sinir', 'cn xi', '11. kraniyal'],
    plexus: 'cranial_other',
    spinalRoots: 'C1–C5 spinal kök',
    nerveType: 'motor',
    courseSummary:
      'Foramen jugulare’den çıkıp m. sternocleidomastoideus’u geçer, boyun arka üçgeninde yüzeyel seyrederek m. trapezius’a ulaşır.',
    innervatedMuscleIds: ['sternocleidomastoideus', 'trapezius'],
    sensoryArea: 'Saf motor sinirdir (duyu taşımaz).',
    clinicalRelevance:
      'Boyun arka üçgenindeki cerrahi/biyopsilerde yüzeyel seyrinden ötürü zedelenebilir; omuz düşüklüğü ve kolun 90° üstü abdüksiyon kaybı görülür.',
  },

  // ===================== BRAKİYAL PLEKSUS =====================
  {
    id: 'plexus_brachialis',
    nameTr: 'Brakiyal Pleksus',
    nameLa: 'Plexus brachialis',
    aliases: ['brakiyal pleksus', 'brachial plexus', 'erb', 'klumpke', 'tos'],
    plexus: 'brachial',
    spinalRoots: 'C5–T1',
    nerveType: 'mixed',
    courseSummary:
      'C5–T1 ön dallarının kök → trunkus → divizyon → fasikül (lateral, medial, posterior) düzeniyle skalen aralıktan aksillaya uzanan sinir ağıdır.',
    innervatedMuscleIds: [
      'deltoideus',
      'biceps_brachii',
      'triceps_brachii',
      'supraspinatus',
      'infraspinatus',
      'serratus_anterior',
      'latissimus_dorsi',
    ],
    sensoryArea: 'Üst ekstremitenin tamamı (C5–T1 dermatomları).',
    clinicalRelevance:
      'Üst trunkus (C5–C6) hasarı Erb-Duchenne ("bahşiş eli"), alt trunkus (C8–T1) hasarı Klumpke felci ve Torasik Çıkış Sendromu (TOS) oluşturur.',
  },
  {
    id: 'n_axillaris',
    nameTr: 'Aksiller Sinir',
    nameLa: 'Nervus axillaris',
    aliases: ['aksiller', 'axillary'],
    plexus: 'brachial',
    spinalRoots: 'C5–C6 (Posterior fasikül)',
    nerveType: 'mixed',
    courseSummary:
      'Kuadrangular aralıktan geçip humerus collum chirurgicum etrafından arkaya dolanır.',
    innervatedMuscleIds: ['deltoideus', 'teres_minor'],
    sensoryArea: 'Omuz dış yanındaki "regimental badge" (apolet) bölgesi.',
    clinicalRelevance:
      'Ön omuz çıkığı ve humerus cerrahi boyun kırıklarında sık zedelenir; omuz abdüksiyon zayıflığı, deltoid atrofisi ve apolet bölgesinde his kaybı yapar.',
  },
  {
    id: 'n_musculocutaneus',
    nameTr: 'Muskulokutanöz Sinir',
    nameLa: 'Nervus musculocutaneus',
    aliases: ['muskulokutanöz', 'musculocutaneous'],
    plexus: 'brachial',
    spinalRoots: 'C5–C7 (Lateral fasikül)',
    nerveType: 'mixed',
    courseSummary:
      'M. coracobrachialis’i delerek kol ön kompartmanında biceps ile brachialis arasında ilerler; ön kolda n. cutaneus antebrachii lateralis olarak devam eder.',
    innervatedMuscleIds: ['biceps_brachii', 'brachialis', 'coracobrachialis'],
    sensoryArea: 'Ön kolun lateral (dış) yüzü.',
    clinicalRelevance:
      'Hasarında dirsek fleksiyonu ve özellikle supinasyon belirgin zayıflar, biceps refleksi azalır ve ön kol dış yanında hipoestezi oluşur.',
  },
  {
    id: 'n_radialis',
    nameTr: 'Radial Sinir',
    nameLa: 'Nervus radialis',
    aliases: ['radial', 'düşük el', 'cumartesi gecesi felci', 'posterior interosseous'],
    plexus: 'brachial',
    spinalRoots: 'C5–T1 (Posterior fasikül)',
    nerveType: 'mixed',
    courseSummary:
      'Humerus arka yüzündeki sulcus nervi radialis’ten spiral dönerek lateral epikondil önüne gelir; derin (n. interosseus posterior) ve yüzeyel dallara ayrılır.',
    innervatedMuscleIds: [
      'triceps_brachii',
      'anconeus',
      'brachioradialis',
      'supinator',
      'extensor_carpi_radialis',
      'extensor_carpi_ulnaris',
      'extensor_digitorum',
      'extensor_pollicis_abductor_longus',
      'extensor_indicis_digiti_minimi',
      'brachialis',
    ],
    sensoryArea:
      'Kol/ön kol arka yüzü ve el sırtının radial 3,5 parmağı (özellikle 1. web aralığı).',
    clinicalRelevance:
      'Humerus şaft kırığı veya koltuk değneği/sandalye basısıyla ("Cumartesi gecesi felci") zedelenir; karakteristik "düşük el" (wrist drop) tablosu oluşturur.',
  },
  {
    id: 'n_medianus',
    nameTr: 'Median Sinir',
    nameLa: 'Nervus medianus',
    aliases: ['median', 'karpal tünel', 'maymun eli', 'anterior interosseous'],
    plexus: 'brachial',
    spinalRoots: 'C5–T1 (Lateral + Medial fasikül)',
    nerveType: 'mixed',
    courseSummary:
      'Aksilladan kol iç yanında iner, m. pronator teres’in iki başı arasından geçip el bileğinde karpal tünelden ele girer.',
    innervatedMuscleIds: [
      'pronator_teres',
      'pronator_quadratus',
      'flexor_carpi_radialis',
      'palmaris_longus',
      'flexor_digitorum_superficialis',
      'flexor_digitorum_profundus',
      'flexor_pollicis_longus',
      'thenar_muscles',
      'lumbricales_manus',
    ],
    sensoryArea:
      'Avuç içi radial 3,5 parmak (başparmak, işaret, orta ve yüzük parmağı dış yarısı) ve bu parmakların tırnak sırtı.',
    clinicalRelevance:
      'En sık tuzak nöropati olan Karpal Tünel Sendromu’nda sıkışır; gece uyuşmaları, tenar atrofi ve yüksek lezyonda "vaiz eli / maymun eli" görülür.',
  },
  {
    id: 'n_ulnaris',
    nameTr: 'Ulnar Sinir',
    nameLa: 'Nervus ulnaris',
    aliases: ['ulnar', 'kübital tünel', 'guyon kanalı', 'pençe el'],
    plexus: 'brachial',
    spinalRoots: 'C8–T1 (Medial fasikül)',
    nerveType: 'mixed',
    courseSummary:
      'Dirsekte medial epikondil arkasındaki kübital tünelden geçip ön kolda ulnar kenardan iner ve el bileğinde Guyon kanalından ele girer.',
    innervatedMuscleIds: [
      'flexor_carpi_ulnaris',
      'flexor_digitorum_profundus',
      'adductor_pollicis',
      'hypothenar_muscles',
      'interossei_manus',
      'lumbricales_manus',
      'thenar_muscles',
    ],
    sensoryArea: 'Elin ulnar 1,5 parmağı (küçük parmak ve yüzük parmağı iç yarısı, palmar ve dorsal).',
    clinicalRelevance:
      'Kübital tünel veya Guyon kanalı tuzaklanmasında 4.–5. parmakta uyuşma, intrinsik kas atrofisi, Froment bulgusu ve "ulnar pençe el" oluşur.',
  },
  {
    id: 'n_thoracicus_longus',
    nameTr: 'Uzun Torasik Sinir',
    nameLa: 'Nervus thoracicus longus',
    aliases: ['uzun torasik', 'kanat skapula', 'long thoracic'],
    plexus: 'brachial',
    spinalRoots: 'C5–C7',
    nerveType: 'motor',
    courseSummary:
      'Brakiyal pleksus köklerinden çıkıp göğüs yan duvarı boyunca m. serratus anterior yüzeyinde aşağı iner.',
    innervatedMuscleIds: ['serratus_anterior'],
    sensoryArea: 'Saf motor sinirdir.',
    clinicalRelevance:
      'Aksiller cerrahi veya ağır sırt çantası basısıyla hasarlandığında medial "kanat skapula" (winging scapula) gelişir ve kol 90° üstüne kaldırılamaz.',
  },
  {
    id: 'n_suprascapularis',
    nameTr: 'Supraskapular Sinir',
    nameLa: 'Nervus suprascapularis',
    aliases: ['supraskapular', 'suprascapular'],
    plexus: 'brachial',
    spinalRoots: 'C5–C6 (Üst trunkus)',
    nerveType: 'mixed',
    courseSummary:
      'Incisura scapulae (lig. transversum scapulae superius altından) ve spinoglenoid çentikten geçerek supraspinatus ile infraspinatusu innerve eder.',
    innervatedMuscleIds: ['supraspinatus', 'infraspinatus'],
    sensoryArea: 'Glenohumeral ve akromioklaviküler eklem kapsülünün arka-üst duyusu.',
    clinicalRelevance:
      'Voleybol/yüzme gibi baş üstü sporcularda çentikte tuzaklanarak infraspinatus atrofisi ve eksternal rotasyon güçsüzlüğü yapabilir.',
  },
  {
    id: 'n_dorsalis_scapulae',
    nameTr: 'Dorsal Skapular Sinir',
    nameLa: 'Nervus dorsalis scapulae',
    aliases: ['dorsal skapular', 'dorsal scapular'],
    plexus: 'brachial',
    spinalRoots: 'C4–C5',
    nerveType: 'motor',
    courseSummary:
      'M. scalenus medius’u delerek skapula medial kenarı boyunca aşağı iner.',
    innervatedMuscleIds: ['rhomboideus', 'levator_scapulae'],
    sensoryArea: 'Saf motor sinirdir.',
    clinicalRelevance:
      'Hasarında skapula retraksiyonu zayıflar ve skapula dışa-aşağı hafifçe kayarak lateral kanatlanma oluşturabilir.',
  },
  {
    id: 'n_thoracodorsalis',
    nameTr: 'Torakodorsal Sinir',
    nameLa: 'Nervus thoracodorsalis',
    aliases: ['torakodorsal', 'thoracodorsal'],
    plexus: 'brachial',
    spinalRoots: 'C6–C8 (Posterior fasikül)',
    nerveType: 'motor',
    courseSummary:
      'Aksilla arka duvarı boyunca m. subscapularis önünden inerek m. latissimus dorsi’nin derin yüzüne girer.',
    innervatedMuscleIds: ['latissimus_dorsi'],
    sensoryArea: 'Saf motor sinirdir.',
    clinicalRelevance:
      'Aksiller lenf nodu diseksiyonunda risk altındadır; zedelenmesinde omuz addüksiyon, ekstansiyon ve internal rotasyonu zayıflar.',
  },

  // ===================== LUMBAL PLEKSUS =====================
  {
    id: 'n_femoralis',
    nameTr: 'Femoral Sinir',
    nameLa: 'Nervus femoralis',
    aliases: ['femoral', 'uyluk siniri'],
    plexus: 'lumbar',
    spinalRoots: 'L2–L4 (Arka divizyonlar)',
    nerveType: 'mixed',
    courseSummary:
      'Lumbal pleksusun en büyük dalıdır; m. psoas major lateralinden inip lig. inguinale altından (femoral üçgen) uyluk ön kompartmanına geçer.',
    innervatedMuscleIds: [
      'iliopsoas',
      'rectus_femoris',
      'vastus_lateralis',
      'vastus_medialis',
      'vastus_intermedius',
      'sartorius',
      'adductores_femoris',
    ],
    sensoryArea: 'Uyluk ön-iç yüzü ve n. saphenus aracılığıyla bacak/ayak iç kenarı.',
    clinicalRelevance:
      'Hasarında kuadriseps paralizisi nedeniyle diz kilitlenemez (merdiven çıkma/yürüme zorluğu) ve patella refleksi kaybolur.',
  },
  {
    id: 'n_obturatorius',
    nameTr: 'Obturator Sinir',
    nameLa: 'Nervus obturatorius',
    aliases: ['obturator', 'obturatorius'],
    plexus: 'lumbar',
    spinalRoots: 'L2–L4 (Ön divizyonlar)',
    nerveType: 'mixed',
    courseSummary:
      'M. psoas major medialinden pelvise inip canalis obturatorius’tan uyluk iç (addüktör) kompartmanına çıkar.',
    innervatedMuscleIds: [
      'adductores_femoris',
      'gracilis',
      'deep_hip_external_rotators',
    ],
    sensoryArea: 'Uyluk iç (medial) yüzünün orta-alt bölümü.',
    clinicalRelevance:
      'Pelvik cerrahi veya sporcularda kronik kasık ağrısı (obturator tuzaklanma) uyluk addüksiyon güçsüzlüğü ve medial uyluk ağrısı yapar.',
  },
  {
    id: 'n_saphenus',
    nameTr: 'Safen Sinir',
    nameLa: 'Nervus saphenus',
    aliases: ['safen', 'saphenous'],
    plexus: 'lumbar',
    spinalRoots: 'L3–L4 (N. femoralis uç dalı)',
    nerveType: 'sensory',
    courseSummary:
      'N. femoralis’in en uzun saf duyu dalıdır; Hunter (addüktör) kanalından geçip diz iç yanından bacak medialine ve iç malleole iner.',
    innervatedMuscleIds: [],
    sensoryArea: 'Diz iç yanı, bacağın tüm medial yüzü ve ayağın medial kenarı (1. metatars başına kadar).',
    clinicalRelevance:
      'Addüktör kanalda tuzaklanabilir veya diz artroskopisi/varis cerrahisinde zedelenerek bacak iç yanında yanıcı ağrı yapabilir.',
  },
  {
    id: 'n_cutaneus_femoris_lateralis',
    nameTr: 'Lateral Femoral Kutanöz Sinir',
    nameLa: 'Nervus cutaneus femoris lateralis',
    aliases: ['meralgia paresthetica', 'lateral femoral cutaneous'],
    plexus: 'lumbar',
    spinalRoots: 'L2–L3',
    nerveType: 'sensory',
    courseSummary:
      'SIAS’ın hemen medialinde lig. inguinale altından (veya içinden) geçerek uyluk dış yanına dağılır.',
    innervatedMuscleIds: [],
    sensoryArea: 'Uyluğun anterolateral (ön-dış) derisi.',
    clinicalRelevance:
      'İnguinal bağ altında sıkışması "Meralgia Paresthetica" tablosuna (uyluk dış yanında yanma, karıncalanma; motor kayıp YOK) neden olur.',
  },

  // ===================== SAKRAL PLEKSUS =====================
  {
    id: 'n_ischiadicus',
    nameTr: 'Siyatik Sinir',
    nameLa: 'Nervus ischiadicus',
    aliases: ['siyatik', 'sciatic', 'piriformis sendromu', 'siyatik ağrısı'],
    plexus: 'sacral',
    spinalRoots: 'L4–S3',
    nerveType: 'mixed',
    courseSummary:
      'İnsan vücudunun en kalın siniridir; foramen infrapiriforme’den (m. piriformis altından) çıkıp uyluk arkasında iner ve popliteal fossa üstünde n. tibialis ile n. fibularis communis’e ayrılır.',
    innervatedMuscleIds: [
      'biceps_femoris',
      'semitendinosus',
      'semimembranosus',
      'adductores_femoris',
    ],
    sensoryArea: 'Dalları aracılığıyla diz altı bacak ve ayağın (medial safen şerit hariç) neredeyse tamamı.',
    clinicalRelevance:
      'L4–S1 disk hernisi, piriformis sendromu veya yanlış gluteal enjeksiyonla zedelenir; Düz Bacak Kaldırma (Lasègue) ve Slump testleri pozitiftir.',
  },
  {
    id: 'n_tibialis',
    nameTr: 'Tibial Sinir',
    nameLa: 'Nervus tibialis',
    aliases: ['tibial', 'tarsal tünel', 'plantar sinir'],
    plexus: 'sacral',
    spinalRoots: 'L4–S3',
    nerveType: 'mixed',
    courseSummary:
      'Popliteal fossadan bacak arka kompartmanına iner, iç malleol arkasındaki tarsal tünelden geçip n. plantaris medialis ve lateralis dallarına ayrılır.',
    innervatedMuscleIds: [
      'biceps_femoris',
      'semitendinosus',
      'semimembranosus',
      'adductores_femoris',
      'gastrocnemius',
      'soleus',
      'plantaris',
      'popliteus',
      'tibialis_posterior',
      'flexor_digitorum_hallucis_longus',
      'abductor_hallucis',
      'flexor_digitorum_brevis',
      'intrinsic_foot_muscles',
    ],
    sensoryArea: 'Ayak tabanının tamamı ve topuk derisi.',
    clinicalRelevance:
      'Tarsal Tünel Sendromu’nda (iç malleol arkasında Tinel pozitif) ayak tabanında yanma olur; yüksek lezyonda plantar fleksiyon ve Aşil refleksi kaybolur.',
  },
  {
    id: 'n_fibularis_communis',
    nameTr: 'Ortak Fibular (Peroneal) Sinir',
    nameLa: 'Nervus fibularis communis',
    aliases: ['peroneal', 'fibular', 'düşük ayak', 'common fibular'],
    plexus: 'sacral',
    spinalRoots: 'L4–S2',
    nerveType: 'mixed',
    courseSummary:
      'Popliteal fossa dış kenarından inip fibula boynunu (collum fibulae) cilt altında çok yüzeyel biçimde dolanarak derin ve yüzeyel dallarına ayrılır.',
    innervatedMuscleIds: [
      'biceps_femoris',
      'tibialis_anterior',
      'extensor_digitorum_hallucis_longus',
      'fibularis_longus_brevis',
    ],
    sensoryArea: 'Bacak ön-dış yüzü ve ayak sırtı.',
    clinicalRelevance:
      'Alt ekstremitede en sık yaralanan sinirdir (fibula boynunda alçı/bacak bacak üstüne atma basısı); dorsifleksiyon ve eversiyon kaybı ile "düşük ayak" (foot drop) ve stepaj yürüyüşü yapar.',
  },
  {
    id: 'n_fibularis_profundus',
    nameTr: 'Derin Fibular (Peroneal) Sinir',
    nameLa: 'Nervus fibularis profundus',
    aliases: ['derin peroneal', 'deep fibular'],
    plexus: 'sacral',
    spinalRoots: 'L4–S1',
    nerveType: 'mixed',
    courseSummary:
      'Bacak ön kompartmanında membrana interossea önünde iner ve ekstansör retinakulum altından ayak sırtına geçer.',
    innervatedMuscleIds: [
      'tibialis_anterior',
      'extensor_digitorum_hallucis_longus',
      'intrinsic_foot_muscles',
    ],
    sensoryArea: '1. ve 2. ayak parmağı arasındaki küçük web aralığı.',
    clinicalRelevance:
      'Ön kompartman sendromunda veya sıkı ayakkabı bağcığı basısında (anterior tarsal tünel) dorsifleksiyon kaybı ve 1. web aralığında uyuşma görülür.',
  },
  {
    id: 'n_fibularis_superficialis',
    nameTr: 'Yüzeyel Fibular (Peroneal) Sinir',
    nameLa: 'Nervus fibularis superficialis',
    aliases: ['yüzeyel peroneal', 'superficial fibular'],
    plexus: 'sacral',
    spinalRoots: 'L5–S2',
    nerveType: 'mixed',
    courseSummary:
      'Bacak lateral kompartmanında fibularis longus ve brevis kaslarını innerve edip alt 1/3’te fasyayı delerek ayak sırtına yüzeyelleşir.',
    innervatedMuscleIds: ['fibularis_longus_brevis'],
    sensoryArea: 'Bacak alt-dış yüzü ve (1. web aralığı hariç) ayak sırtının büyük bölümü.',
    clinicalRelevance:
      'Hasarında ayak eversiyonu zayıflar ve ayak sırtında duyu kaybı gelişir; tekrarlayan inversiyon burkulmalarında gerilebilir.',
  },
  {
    id: 'n_gluteus_superior',
    nameTr: 'Süperior Gluteal Sinir',
    nameLa: 'Nervus gluteus superior',
    aliases: ['süperior gluteal', 'trendelenburg', 'superior gluteal'],
    plexus: 'sacral',
    spinalRoots: 'L4–S1',
    nerveType: 'motor',
    courseSummary:
      'Foramen suprapiriforme’den (m. piriformis üstünden) çıkan tek sinirdir; gluteus medius ve minimus arasında seyreder.',
    innervatedMuscleIds: [
      'gluteus_medius',
      'gluteus_minimus',
      'tensor_fasciae_latae',
    ],
    sensoryArea: 'Saf motor sinirdir.',
    clinicalRelevance:
      'Hasarında kalça abdüktörleri felç olur; tek ayak üzerinde dururken karşı pelvis düşer (pozitif Trendelenburg bulgusu ve ördekvari yürüyüş).',
  },
  {
    id: 'n_suralis',
    nameTr: 'Sural Sinir',
    nameLa: 'Nervus suralis',
    aliases: ['sural', 'sural nerve'],
    plexus: 'sacral',
    spinalRoots: 'S1–S2',
    nerveType: 'sensory',
    courseSummary:
      'N. tibialis ve n. fibularis communis’in kutanöz dallarının birleşmesiyle oluşur; Aşil tendonu dışından ve lateral malleol arkasından ayağa uzanır.',
    innervatedMuscleIds: [],
    sensoryArea: 'Bacağın arka-alt dış yüzü ve ayağın lateral kenarı (5. parmak dışına kadar).',
    clinicalRelevance:
      'EMG/sinir iletim çalışmalarında (diyabetik polinöropati tanısı) ve sinir grefti alımında standart referans duyu siniridir.',
  },
];

/** 25 temel + 12 ek kraniyal/otonom/pleksus dalı kartı (toplam 37 sinir kartı) */
export const NERVES_DATA: NerveStructure[] = [
  ...CORE_NERVES_DATA,
  ...EXTRA_NERVES_DATA,
].map((nerve) => ({
  ...nerve,
  compartment: nerve.compartment ?? NERVE_COMPARTMENTS[nerve.id],
}));

export const NERVES_BY_ID: Record<string, NerveStructure> = NERVES_DATA.reduce(
  (acc, nerve) => {
    acc[nerve.id] = nerve;
    return acc;
  },
  {} as Record<string, NerveStructure>,
);

function normalizeTr(text: string): string {
  return text
    .toLocaleLowerCase('tr-TR')
    .replace(/ı/g, 'i')
    .replace(/İ/g, 'i')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .trim();
}

export function searchNerves(
  query: string,
  plexus: NervePlexus | 'all',
): NerveStructure[] {
  const q = normalizeTr(query);
  return NERVES_DATA.filter((nerve) => {
    if (plexus !== 'all' && nerve.plexus !== plexus) return false;
    if (!q) return true;
    const haystack = [
      nerve.nameTr,
      nerve.nameLa,
      nerve.spinalRoots,
      ...(nerve.aliases ?? []),
      NERVE_PLEXUS_MAP[nerve.plexus].labelTr,
    ]
      .map(normalizeTr)
      .join(' ');
    return haystack.includes(q);
  });
}

/**
 * Bir kas ID'sine göre onu innerve eden çekirdek sinir kayıtlarını döndürür
 * (Kas Bilgi Kartı → Sinir 3D Köprüsü için).
 */
export function getNervesForMuscle(muscleId: string): NerveStructure[] {
  return NERVES_DATA.filter((n) => n.innervatedMuscleIds.includes(muscleId));
}
