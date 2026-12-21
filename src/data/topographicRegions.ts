import { BONES_BY_ID } from './bones';
import { MUSCLES_BY_ID } from './muscles';
import { JOINTS_BY_ID } from './joints';
import { NERVES_BY_ID } from './nerves';
import { VESSELS_BY_ID } from './vessels';
import type { MovementTag } from './movementTags';

export interface TopographicRegion {
  id: string;
  title: string;
  region: string;
  /** Yalnızca bones/muscles/joints/nerves veri tabanındaki doğrulanmış gerçek ID'ler */
  structureIds: string[];
  boundaries: string[];
  contents: string[];
  clinicalNote: string;
}

export interface MovementTagGroup {
  id: string;
  label: string;
  tags: MovementTag[];
}

export interface ResolvedClinicalEntity {
  system: 'bone' | 'muscle' | 'joint' | 'nerve' | 'vessel';
  id: string;
  nameTr: string;
  nameLa: string;
}

export function resolveClinicalEntity(id: string): ResolvedClinicalEntity | null {
  if (BONES_BY_ID[id]) {
    const b = BONES_BY_ID[id];
    return { system: 'bone', id: b.id, nameTr: b.nameTr, nameLa: b.nameLa };
  }
  if (MUSCLES_BY_ID[id]) {
    const m = MUSCLES_BY_ID[id];
    return { system: 'muscle', id: m.id, nameTr: m.nameTr, nameLa: m.nameLa };
  }
  if (JOINTS_BY_ID[id]) {
    const j = JOINTS_BY_ID[id];
    return { system: 'joint', id: j.id, nameTr: j.nameTr, nameLa: j.nameLa };
  }
  if (NERVES_BY_ID[id]) {
    const n = NERVES_BY_ID[id];
    return { system: 'nerve', id: n.id, nameTr: n.nameTr, nameLa: n.nameLa };
  }
  if (VESSELS_BY_ID[id]) {
    const v = VESSELS_BY_ID[id];
    return { system: 'vessel', id: v.id, nameTr: v.nameTr, nameLa: v.nameLa };
  }
  return null;
}

export const MOVEMENT_TAG_GROUPS: MovementTagGroup[] = [
  {
    id: 'shoulder',
    label: 'Omuz & Skapula',
    tags: [
      'Omuz Fleksiyonu',
      'Omuz Ekstansiyonu',
      'Omuz Abdüksiyonu',
      'Omuz Addüksiyonu',
      'Omuz Dış Rotasyonu',
      'Omuz İç Rotasyonu',
      'Skapula Elevasyonu',
      'Skapula Depresyonu',
      'Skapula Retraksiyonu',
      'Skapula Protraksiyonu',
      'Skapula Yukarı Rotasyonu',
      'Skapula Aşağı Rotasyonu',
    ],
  },
  {
    id: 'elbow',
    label: 'Dirsek & Ön Kol',
    tags: [
      'Dirsek Fleksiyonu',
      'Dirsek Ekstansiyonu',
      'Ön Kol Supinasyonu',
      'Ön Kol Pronasyonu',
    ],
  },
  {
    id: 'wrist_hand',
    label: 'El Bileği & El',
    tags: [
      'El Bileği Fleksiyonu',
      'El Bileği Ekstansiyonu',
      'El Bileği Radial Deviasyonu',
      'El Bileği Ulnar Deviasyonu',
      'Parmak Fleksiyonu',
      'Parmak Ekstansiyonu',
      'Başparmak Hareketleri',
      'El İntrinsik Stabilizasyonu',
    ],
  },
  {
    id: 'hip',
    label: 'Kalça',
    tags: [
      'Kalça Fleksiyonu',
      'Kalça Ekstansiyonu',
      'Kalça Abdüksiyonu',
      'Kalça Addüksiyonu',
      'Kalça Dış Rotasyonu',
      'Kalça İç Rotasyonu',
    ],
  },
  {
    id: 'knee',
    label: 'Diz',
    tags: ['Diz Fleksiyonu', 'Diz Ekstansiyonu'],
  },
  {
    id: 'ankle_foot',
    label: 'Ayak Bileği & Ayak',
    tags: [
      'Ayak Bileği Dorsifleksiyonu',
      'Ayak Bileği Plantar Fleksiyonu',
      'Ayak İnversiyonu',
      'Ayak Eversiyonu',
      'Ayak Parmak Fleksiyonu',
      'Ayak Parmak Ekstansiyonu',
      'Ayak Arkı Desteği',
    ],
  },
  {
    id: 'trunk_head',
    label: 'Gövde & Baş-Boyun',
    tags: [
      'Gövde Fleksiyonu',
      'Gövde Ekstansiyonu',
      'Gövde Lateral Fleksiyonu',
      'Gövde Rotasyonu',
      'Solunum Hareketi',
      'Pelvik Taban Desteği',
      'Servikal Fleksiyon',
      'Servikal Ekstansiyon',
      'Servikal Rotasyon',
      'Çiğneme / TME',
      'Yüz Mimik Hareketleri',
      'Göz Hareketleri',
      'Yutma / Fonasyon',
      'Pasif Stabilizasyon',
    ],
  },
];

/**
 * 10 FTR sınav-kritik topografik geçit ve sinir tuzak bölgesi.
 */
export const TOPOGRAPHIC_REGIONS: TopographicRegion[] = [
  {
    id: 'carpal_tunnel',
    title: 'Karpal Tünel',
    region: 'El Bileği & El',
    structureIds: [
      'ossa_carpi',
      'scaphoideum',
      'pisiforme',
      'trapezium',
      'hamatum',
      'flexor_retinaculum_wrist',
      'flexor_digitorum_superficialis',
      'flexor_digitorum_profundus',
      'flexor_pollicis_longus',
      'n_medianus',
    ],
    boundaries: [
      'Tavan: Fleksör retinakulum (lig. carpi transversum)',
      'Taban: Karpal kemik oluğu (arcus carpi)',
      'Yanlar: Radialde skafoid-trapezium, ulnarda pisiform-hamatum',
    ],
    contents: [
      'N. medianus',
      'M. flexor digitorum superficialis & profundus tendonları',
      'M. flexor pollicis longus tendonu',
    ],
    clinicalNote:
      'Karpal Tünel Sendromunda N. medianus sıkışır; ilk 3,5 parmakta uyuşma, gece ağrısı ve tenar atrofi gelişir (Phalen ve Tinel testleri pozitiftir).',
  },
  {
    id: 'cubital_tunnel',
    title: 'Kübitel Tünel',
    region: 'Dirsek & Ön Kol',
    structureIds: [
      'humerus',
      'ulna',
      'elbow_ucl',
      'flexor_carpi_ulnaris',
      'n_ulnaris',
    ],
    boundaries: [
      'Medial/Taban: Humerus medial epikondil ve ulna olekranonu',
      'Tavan: Osborne ligamenti ve FCU iki başı arasındaki aponevroz',
    ],
    contents: [
      'N. ulnaris',
      'Ulnar kollateral bağ (eklem taban komşuluğu)',
    ],
    clinicalNote:
      'Dirsekte en sık ikinci tuzak nöropatidir; 4.–5. parmakta parestezi, kavrama zayıflığı ve pençe el eğilimi görülür (Froment bulgusu pozitiftir).',
  },
  {
    id: 'cubital_fossa',
    title: 'Kübitel Fossa',
    region: 'Dirsek & Ön Kol',
    structureIds: [
      'humerus',
      'radius',
      'ulna',
      'biceps_brachii',
      'brachialis',
      'pronator_teres',
      'brachioradialis',
      'n_medianus',
      'n_radialis',
      'a_brachialis',
    ],
    boundaries: [
      'Medial: M. pronator teres',
      'Lateral: M. brachioradialis',
      'Üst (Taban): Humerus epikondillerini birleştiren hayali çizgi',
    ],
    contents: [
      'N. medianus (en medial)',
      'M. biceps brachii tendonu',
      'N. radialis (lateral olukta brachioradialis altında)',
    ],
    clinicalNote:
      'Suprakondiler humerus kırıklarında kübitel fossa yapıları yaralanma riski taşır; ayrıca N. medianus burada pronator teres başları arasında sıkışabilir.',
  },
  {
    id: 'scalene_triangle',
    title: 'Skalen Aralık (Torasik Çıkış / TOS)',
    region: 'Baş-Boyun & Omuz',
    structureIds: [
      'scaleni',
      'costae',
      'clavicula',
      'vertebrae_cervicales',
      'plexus_brachialis',
      'a_subclavia',
    ],
    boundaries: [
      'Ön: M. scalenus anterior',
      'Arka: M. scalenus medius',
      'Alt (Taban): 1. kaburga',
    ],
    contents: [
      'Plexus brachialis kök ve trunkusları',
      '1. kaburga ve klavikula komşuluğu (kostoklaviküler aralık)',
    ],
    clinicalNote:
      'Torasik Çıkış Sendromunda (TOS) genellikle alt trunkus (C8–T1) basıya uğrar; ön kol ve elin ulnar kenarında ağrı/parestezi artar (Adson ve Roos testleri).',
  },
  {
    id: 'subacromial_space',
    title: 'Rotator Manşet & Subakromiyal Aralık',
    region: 'Omuz & Skapula',
    structureIds: [
      'scapula',
      'humerus',
      'clavicula',
      'coracoacromial_ligament',
      'supraspinatus',
      'infraspinatus',
      'teres_minor',
      'subscapularis',
      'n_suprascapularis',
      'n_axillaris',
    ],
    boundaries: [
      'Üst (Çatı): Akromiyon ve korakoakromiyal ligament',
      'Alt: Humerus başı ve tuberculum majus',
    ],
    contents: [
      'M. supraspinatus tendonu',
      'Rotator manşet (SITS) kas-tendon kompleksi',
      'N. suprascapularis ve N. axillaris komşuluğu',
    ],
    clinicalNote:
      'Subakromiyal sıkışma sendromunda 60°–120° abdüksiyonda ağrılı ark görülür; en sık etkilenen tendon M. supraspinatus’tur (Neer ve Hawkins-Kennedy testleri).',
  },
  {
    id: 'quadrangular_space',
    title: 'Kuadrangüler Aralık (Aksiller Bölge)',
    region: 'Omuz & Skapula',
    structureIds: [
      'humerus',
      'scapula',
      'teres_minor',
      'teres_major',
      'triceps_brachii',
      'n_axillaris',
    ],
    boundaries: [
      'Üst: M. teres minor',
      'Alt: M. teres major',
      'Medial: M. triceps brachii uzun başı',
      'Lateral: Humerus cerrahi boynu',
    ],
    contents: ['N. axillaris (M. deltoideus ve M. teres minor innervasyonu)'],
    clinicalNote:
      'Omuz çıkığı veya humerus cerrahi boynu kırığında N. axillaris hasar görebilir; omuz abdüksiyon kaybı ve omuz lateralinde duyu azalması (regimental badge) oluşur.',
  },
  {
    id: 'femoral_triangle',
    title: 'Femoral Üçgen',
    region: 'Kalça & Uyluk',
    structureIds: [
      'os_coxae',
      'femur',
      'sartorius',
      'adductores_femoris',
      'iliopsoas',
      'n_femoralis',
      'a_femoralis',
      'v_femoralis',
    ],
    boundaries: [
      'Üst: Lig. inguinale hattı (SIAS–tuberculum pubicum)',
      'Lateral: M. sartorius',
      'Medial: M. adductor longus (adduktor grup)',
      'Taban: M. iliopsoas ve M. pectineus',
    ],
    contents: ['N. femoralis (en lateral nörovasküler yapı)'],
    clinicalNote:
      'N. femoralis lezyonunda kalça fleksiyonu ve diz ekstansiyonu zayıflar; patellar refleks azalır ve uyluk ön yüzünde duyu kaybı gelişir.',
  },
  {
    id: 'piriformis_sciatic_notch',
    title: 'Piriformis / Büyük Siyatik Çentik',
    region: 'Pelvis & Kalça',
    structureIds: [
      'sacrum',
      'os_coxae',
      'femur',
      'piriformis',
      'deep_hip_external_rotators',
      'n_ischiadicus',
      'n_gluteus_superior',
      'n_gluteus_inferior',
    ],
    boundaries: [
      'Çatı/Kenar: Os coxae ve sacrum arasındaki büyük siyatik çentik',
      'Ana Kas Referansı: M. piriformis (siyatik sinir çoğunlukla altından çıkar)',
    ],
    contents: [
      'N. ischiadicus',
      'N. gluteus superior (piriformis üstünden)',
      'N. gluteus inferior (piriformis altından)',
    ],
    clinicalNote:
      'Piriformis sendromu psödosiyatik ağrı ve kalça derininde hassasiyet yapar; uzun oturma ve pasif iç rotasyon/addüksiyon (FAIR testi) şikayeti artırır.',
  },
  {
    id: 'popliteal_fossa',
    title: 'Popliteal Fossa',
    region: 'Diz & Bacak',
    structureIds: [
      'femur',
      'tibia',
      'fibula',
      'biceps_femoris',
      'semitendinosus',
      'semimembranosus',
      'gastrocnemius',
      'n_tibialis',
      'n_fibularis_communis',
      'a_poplitea',
      'v_poplitea',
    ],
    boundaries: [
      'Üst-Lateral: M. biceps femoris',
      'Üst-Medial: M. semitendinosus ve M. semimembranosus',
      'Alt: M. gastrocnemius medial ve lateral başları',
    ],
    contents: [
      'N. tibialis (dikey seyirli, yüzeyel-orta)',
      'N. fibularis communis (biceps femoris medial kenarını izleyerek fibula başına gider)',
    ],
    clinicalNote:
      'Diz arkası travmalarında ve Baker kistinde popliteal fossa yapıları sıkışabilir; N. tibialis ve N. fibularis communis yaralanmaları plantar/dorsifleksiyon kaybı doğurur.',
  },
  {
    id: 'fibular_head_tarsal_tunnel',
    title: 'Fibula Başı & Tarsal Tünel',
    region: 'Ayak Bileği & Ayak',
    structureIds: [
      'fibula',
      'tibia',
      'talus',
      'calcaneus',
      'n_fibularis_communis',
      'n_fibularis_profundus',
      'n_fibularis_superficialis',
      'n_tibialis',
      'tibialis_anterior',
      'tibialis_posterior',
      'fibularis_longus_brevis',
      'a_tibialis_posterior',
    ],
    boundaries: [
      'Fibula Başı: N. fibularis communis’in fibula boynunu yüzeyel dolandığı nokta',
      'Tarsal Tünel: Medial malleol arkası ve kalkaneus arası (fleksör retinakulum altı)',
    ],
    contents: [
      'Fibula başında: N. fibularis communis (profundus & superficialis dallarına ayrılır)',
      'Tarsal tünelde: N. tibialis ve M. tibialis posterior tendonu',
    ],
    clinicalNote:
      'Fibula boynunda N. fibularis communis basısı düşük ayak (steppage yürüyüşü) yapar. Tarsal tünel sendromunda ise ayak tabanında yanma/uyuşma ve medial malleol arkasında Tinel bulgusu görülür.',
  },
];

export const TOPOGRAPHIC_REGIONS_BY_ID: Record<string, TopographicRegion> =
  Object.fromEntries(TOPOGRAPHIC_REGIONS.map((r) => [r.id, r]));
