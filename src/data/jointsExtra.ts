import type { JointStructure } from '../types/anatomy';

/**
 * `joints.glb` (409 mesh) %100 kapsamı için ek 13 doğrulanmış eklem/bağ kompleksi kartı.
 */
export const EXTRA_JOINTS_DATA: JointStructure[] = [
  {
    id: 'tmj_complex',
    nameTr: 'Temporomandibular Eklem (TME) Diski, Kapsülü ve Bağları',
    nameLa: 'Articulatio temporomandibularis (Discus, Capsula, Ligg. laterale, sphenomandibulare, stylomandibulare)',
    aliases: ['tme', 'tmj', 'çene eklemi', 'temporomandibular', 'sphenomandibular', 'stylomandibular'],
    jointRegion: 'head_thorax',
    structureType: 'disc_meniscus',
    attachments:
      'Os temporale fossa mandibularis ile mandibula kondili arasında bikonkav fibrokartilaj disk, eklem kapsülü ve yan destek bağlarından oluşur.',
    stabilizedMotion:
      'Ağız açmada rotasyon (alt kompartman) ve öne kayma/translasyon (üst kompartman) hareketlerini kontrol eder; çenenin aşırı arkaya/aşağı yer değiştirmesini sınırlar.',
    clinicalRelevance:
      'TME disfonksiyonu, anterior disk deplasmanı ("ağız açarken klik/kilitlenme") ve miyofasiyal çene ağrısı FTR’de manuel terapi ve postür eğitimiyle yönetilir.',
    relatedBoneIds: ['os_temporale', 'mandibula'],
  },
  {
    id: 'laryngeal_thyrohyoid_ligaments',
    nameTr: 'Laringeal ve Tirohyoid Bağlar',
    nameLa: 'Ligg. thyrohyoidea, cricothyroideum medianum et Membrana quadrangularis',
    aliases: ['tirohyoid', 'krikotiroid', 'laringeal bağ', 'thyrohyoid', 'cricothyroid'],
    jointRegion: 'head_thorax',
    structureType: 'ligament',
    attachments:
      'Os hyoideum, tiroid kıkırdak, krikoid kıkırdak ve epiglottis arasında uzanan elastik zar ve bağlardır.',
    stabilizedMotion:
      'Yutma ve fonasyon sırasında larinks kıkırdaklarının dikey ve ön-arka hizalanmasını korur.',
    clinicalRelevance:
      'Yutma ve ses terapisi (disfaji/disfoni) ile acil hava yolu anatomisinde temel referans yapılarıdır.',
    relatedBoneIds: ['os_hyoideum'],
  },
  {
    id: 'sternoclavicular_costoclavicular',
    nameTr: 'Sternoklaviküler Eklem, Disk ve Kostoklaviküler Bağ',
    nameLa: 'Art. sternoclavicularis (Discus, Capsula, Ligg. sternoclavicularia, costoclaviculare, interclaviculare)',
    aliases: ['sternoklaviküler', 'kostoklaviküler', 'sc eklem', 'sternoclavicular', 'costoclavicular'],
    jointRegion: 'shoulder',
    structureType: 'ligament',
    attachments:
      'Klavikula sternal ucu, manubrium sterni ve 1. kostal kıkırdak arasında yer alan eklem diski, kapsül ve güçlü destek bağlarıdır.',
    stabilizedMotion:
      'Üst ekstremiteyi aksiyel iskelete bağlayan tek sinovyal eklemdir; kostoklaviküler bağ klavikulanın aşırı elevasyonunu sınırlar.',
    clinicalRelevance:
      'Omuz elevasyonunun ilk derecelerinde klavikula bu eklemde yükselir ve arkaya döner; posterior SC çıkık mediastinal damar basısı nedeniyle acildir.',
    relatedBoneIds: ['sternum', 'clavicula', 'costae'],
  },
  {
    id: 'costovertebral_thoracic_ligaments',
    nameTr: 'Kostovertebral, Kostotransvers Bağlar ve İnterkostal Membranlar',
    nameLa: 'Ligg. capitis costae, costotransversaria et Membranae intercostales',
    aliases: ['kostovertebral', 'kostotransvers', 'interkostal membran', 'costotransverse'],
    jointRegion: 'head_thorax',
    structureType: 'ligament',
    attachments:
      'Kaburga başı ve tüberkülleri ile torakal omurlar arasında uzanan bağlar ve kaburgalar arası fibröz membranlardır.',
    stabilizedMotion:
      'Solunum sırasında kaburgaların "pompa kolu" ve "kova sapı" hareketlerini ekseninde tutar.',
    clinicalRelevance:
      'Torakal omurga sertliği ve kostovertebral eklem blokajları sırta/göğse vuran mekanik ağrıya yol açabilir.',
    relatedBoneIds: ['vertebrae_thoracicae', 'costae'],
  },
  {
    id: 'scapular_transverse_ligaments',
    nameTr: 'Skapula Transvers Bağları (Süperior & İnferior)',
    nameLa: 'Ligg. transversa scapulae superius et inferius (spinoglenoidale)',
    aliases: ['transvers skapular', 'spinoglenoid', 'supraskapular çentik'],
    jointRegion: 'shoulder',
    structureType: 'ligament',
    attachments:
      'Süperior bağ incisura scapulae’yi kapatır; inferior (spinoglenoid) bağ spina scapulae ile glenoid kenar arasında uzanır.',
    stabilizedMotion:
      'Kemik çentikleri osteofibröz tünellere dönüştürür (altından n. suprascapularis geçer).',
    clinicalRelevance:
      'Voleybol/yüzme sporcularında n. suprascapularis bu bağların altında tuzaklanarak supraspinatus/infraspinatus atrofisine yol açabilir.',
    relatedBoneIds: ['scapula'],
  },
  {
    id: 'elbow_capsule_quadrate',
    nameTr: 'Dirsek Eklem Kapsülü ve Kuadrat Bağ',
    nameLa: 'Capsula articularis cubiti et Ligamentum quadratum',
    aliases: ['dirsek kapsülü', 'kuadrat bağ', 'elbow capsule', 'quadrate ligament'],
    jointRegion: 'elbow_wrist',
    structureType: 'capsule',
    attachments:
      'Humerus distal ucu, ulna troklear çentiği ve radius başını ortak sinovyal boşlukta saran fibröz kapsül ve radius boynunu ulnaya bağlayan kuadrat bağdır.',
    stabilizedMotion:
      'Dirsek fleksiyon-ekstansiyonu ile proksimal radioulnar supinasyon/pronasyon son açısını dengeler.',
    clinicalRelevance:
      'Dirsek travma/alçı sonrası kapsüler fibrozis ve ekstansiyon kaybına en yatkın eklemdir; erken kontrollü mobilizasyon kritiktir.',
    relatedBoneIds: ['humerus', 'radius', 'ulna'],
  },
  {
    id: 'druj_tfcc_wrist_ligaments',
    nameTr: 'Distal Radioulnar Eklem (TFCC) ve Ekstrinsik El Bileği Bağları',
    nameLa: 'Discus articularis (TFCC), Ligg. radioulnaria, radiocarpalia et ulnocarpalia',
    aliases: ['tfcc', 'druj', 'radioulnar', 'ulnokarpal', 'radiokarpal', 'wrist collateral'],
    jointRegion: 'elbow_wrist',
    structureType: 'disc_meniscus',
    attachments:
      'Radius distal incisura ulnaris ile ulna stiloid çıkıntısı arasındaki artiküler disk (TFCC) ve el bileği ön-arka-yan destek bağlarından oluşur.',
    stabilizedMotion:
      'Ön kol rotasyonunda distal radioulnar eklemi stabilize eder ve ulnar el bileği yükünün ~%20’sini emer.',
    clinicalRelevance:
      'Ulnar taraf el bileği ağrısında TFCC yırtığı (Ulnar Fovea Sign ve TFCC Load Testi) FTR’de sık değerlendirilir.',
    relatedBoneIds: ['radius', 'ulna', 'triquetrum', 'lunatum'],
  },
  {
    id: 'intercarpal_scapholunate_ligaments',
    nameTr: 'İnterkarpal ve Skafolunat Bağ Kompleksi',
    nameLa: 'Ligg. intercarpalia (scapholunatum, lunotriquetrum, pisohamatum vb.)',
    aliases: ['skafolunat', 'scapholunate', 'lunotriquetral', 'interkarpal', 'karpal instabilite'],
    jointRegion: 'elbow_wrist',
    structureType: 'ligament',
    attachments:
      '8 karpal kemiği birbirine sıkıca bağlayan interosseöz, palmar ve dorsal interkarpal bağlardır.',
    stabilizedMotion:
      'Karpal kemiklerin el bileği hareketi boyunca eşgüdümlü kayma/yuvarlanma kinematiğini korur.',
    clinicalRelevance:
      'Skafolunat bağ yırtığı en sık karpal instabilite (DISI deformitesi) nedenidir; Watson Scaphoid Shift Testi ile muayene edilir.',
    relatedBoneIds: ['scaphoideum', 'lunatum', 'triquetrum', 'capitatum', 'hamatum'],
  },
  {
    id: 'hand_cmc_mcp_ip_joints',
    nameTr: 'El CMC, MCP ve İnterfalangeal Kapsül ve Kollateral Bağları',
    nameLa: 'Capsulae et Ligg. collateralia carpometacarpalia, metacarpophalangealia et interphalangealia manus',
    aliases: ['mcp', 'pip', 'dip', 'kollateral el', 'skier thumb', 'gamekeeper'],
    jointRegion: 'elbow_wrist',
    structureType: 'ligament',
    attachments:
      'Metakarpal ve falanks eklemlerini saran eklem kapsülleri, yan kollateral bağlar ve derin transvers metakarpal bağdan oluşur.',
    stabilizedMotion:
      'MCP kollateral bağları fleksiyonda gerginleşir (ekstansiyonda gevşektir); İF bağları lateral sapmayı önler.',
    clinicalRelevance:
      'El atellemesinde "intrinsik plus" (MCP 70–90° fleksiyon, İF 0° ekstansiyon) pozisyonu, MCP kollateral bağların kısalmasını önlemek için seçilir. Başparmak ulnar kollateral bağ yırtığı "kayakçı başparmağı"dır.',
    relatedBoneIds: ['ossa_metacarpi', 'phalanges_manus'],
  },
  {
    id: 'hip_capsule_ligamentum_teres',
    nameTr: 'Kalça Kapsülü, Ligamentum Teres ve Obturator Membran',
    nameLa: 'Capsula articularis coxae, Lig. capitis femoris et Membrana obturatoria',
    aliases: ['kalça kapsülü', 'ligamentum teres', 'obturator membran', 'hip capsule', 'sacrococcygeal'],
    jointRegion: 'hip_pelvis',
    structureType: 'capsule',
    attachments:
      'Asetabulum çevresinden femur boynuna uzanan kalın kapsül, fovea capitis’e giden lig. capitis femoris ve foramen obturatumu kapatan membrandır.',
    stabilizedMotion:
      'Kalçaya çok yönlü kapsüler stabilite sağlar; lig. capitis femoris çocuklukta femur başı kanlanmasına katkıda bulunur.',
    clinicalRelevance:
      'Kalça osteoartritinde kapsüler patern (en çok internal rotasyon ve fleksiyon kısıtlılığı) tipiktir.',
    relatedBoneIds: ['os_coxae', 'femur', 'coccyx'],
  },
  {
    id: 'tibiofibular_syndesmosis',
    nameTr: 'Tibiofibular Sindezmoz ve Bacak İnterosseöz Membranı',
    nameLa: 'Syndesmosis tibiofibularis (Ligg. tibiofibularia) et Membrana interossea cruris',
    aliases: ['sindezmoz', 'syndesmosis', 'yüksek ayak bileği burkulması', 'tibiofibular', 'popliteofibular'],
    jointRegion: 'ankle_foot',
    structureType: 'ligament',
    attachments:
      'Tibia ile fibula arasında proksimal fibula başı bağları, interosseöz membran ve distal ön/arka/transvers tibiofibular bağlardır.',
    stabilizedMotion:
      'Dorsifleksiyonda geniş trochlea tali’yi kavrayabilmek için tibia-fibula çatalının açılmasını kontrollü biçimde sınırlar.',
    clinicalRelevance:
      'Ayak bileği aşırı dorsifleksiyon + eksternal rotasyonla "yüksek ayak bileği burkulması" (sindezmoz yaralanması) gelişir; Squeeze ve External Rotation testleri pozitiftir.',
    relatedBoneIds: ['tibia', 'fibula'],
  },
  {
    id: 'subtalar_midtarsal_ligaments',
    nameTr: 'Subtalar ve Midtarsal (Chopart) Eklem Bağları',
    nameLa: 'Ligg. talocalcanea, talonaviculare, calcaneocuboideum et intertarsalia',
    aliases: ['subtalar', 'chopart', 'talocalcaneal', 'talonavicular', 'sinus tarsi'],
    jointRegion: 'ankle_foot',
    structureType: 'ligament',
    attachments:
      'Sinus tarsi içindeki interosseöz talokalkaneal bağ ile talus, kalkaneus, naviküler, küboid ve kuneiformları birleştiren bağlardır.',
    stabilizedMotion:
      'Engebeli zeminde ayağın pronasyon (uyum) ve supinasyon (sert itme kaldıracı) dönüşümünü stabilize eder.',
    clinicalRelevance:
      'Sinus tarsi sendromunda interosseöz talokalkaneal bağ irritasyonu kronik dış ayak bileği ağrısı ve instabilite hissi oluşturur.',
    relatedBoneIds: ['talus', 'calcaneus', 'os_naviculare', 'os_cuboideum'],
  },
  {
    id: 'foot_lisfranc_mtp_ip_joints',
    nameTr: 'Ayak Tarsometatarsal (Lisfranc), MTF ve İF Kapsül ve Bağları',
    nameLa: 'Ligg. tarsometatarsalia (Lisfranc), Capsulae et Ligg. collateralia MTP et IP pedis',
    aliases: ['lisfranc', 'tarsometatarsal', 'mtf', 'turf toe', 'metatarsophalangeal'],
    jointRegion: 'ankle_foot',
    structureType: 'ligament',
    attachments:
      'Orta ayak-metatarsal bileşkesi (Lisfranc hattı) ile ayak parmaklarının MTF ve İF eklem kapsül/kollateral bağlarıdır.',
    stabilizedMotion:
      'Ön ayak enine arkını ve yürümenin itme (push-off) fazında 1. MTF eklem ekstansiyon stabilitesini korur.',
    clinicalRelevance:
      '1. MTF eklem plantar plak/kapsül hiperekstansiyon yaralanması "Turf Toe", orta ayak bağ kopması ise Lisfranc yaralanması olarak bilinir.',
    relatedBoneIds: ['ossa_tarsi', 'ossa_metatarsi', 'phalanges_pedis'],
  },
];
