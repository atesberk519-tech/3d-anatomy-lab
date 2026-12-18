import { EXTRA_JOINTS_DATA } from './jointsExtra';
import type {
  JointRegion,
  JointRegionMeta,
  JointStructure,
  JointStructureType,
} from '../types/anatomy';

export const JOINT_REGIONS: JointRegionMeta[] = [
  { id: 'knee', labelTr: 'Diz Eklemi', shortLabelTr: 'Diz' },
  { id: 'shoulder', labelTr: 'Omuz Kuşağı', shortLabelTr: 'Omuz' },
  { id: 'spine', labelTr: 'Omurga', shortLabelTr: 'Omurga' },
  { id: 'hip_pelvis', labelTr: 'Kalça ve Pelvis', shortLabelTr: 'Kalça' },
  { id: 'ankle_foot', labelTr: 'Ayak Bileği ve Ayak', shortLabelTr: 'Ayak' },
  { id: 'elbow_wrist', labelTr: 'Dirsek ve El Bileği', shortLabelTr: 'Dirsek/El' },
  { id: 'head_thorax', labelTr: 'Baş ve Göğüs', shortLabelTr: 'Baş/Göğüs' },
];

export const JOINT_REGION_MAP: Record<JointRegion, JointRegionMeta> =
  JOINT_REGIONS.reduce(
    (acc, region) => {
      acc[region.id] = region;
      return acc;
    },
    {} as Record<JointRegion, JointRegionMeta>,
  );

export const JOINT_TYPE_LABELS: Record<JointStructureType, string> = {
  ligament: 'Bağ (Ligament)',
  capsule: 'Eklem Kapsülü / Membran',
  disc_meniscus: 'Disk / Menisküs / Labrum',
  bursa: 'Bursa / Yağ Yastıkçığı',
};

/**
 * FTR lisans müfredatına uygun 32 çekirdek eklem, bağ, menisküs ve disk yapısı
 * (Terminologia Anatomica / Sobotta / Netter / Gray's).
 */
export const CORE_JOINTS_DATA: JointStructure[] = [
  // ===================== DİZ EKLEMİ =====================
  {
    id: 'acl',
    nameTr: 'Ön Çapraz Bağ (ACL)',
    nameLa: 'Ligamentum cruciatum anterius',
    aliases: ['ön çapraz', 'acl', 'anterior cruciate'],
    jointRegion: 'knee',
    structureType: 'ligament',
    attachments:
      'Tibia area intercondylaris anterior’dan yukarı, arkaya ve dışa uzanarak femur lateral kondilinin iç yüzüne tutunur.',
    stabilizedMotion:
      'Tibianın femura göre öne kaymasını (anterior translasyon) ve aşırı internal rotasyon ile hiperekstansiyonu kısıtlar.',
    clinicalRelevance:
      'Spor yaralanmalarında en sık kopan diz bağıdır; Lachman, Ön Çekmece ve Pivot-Shift testleriyle değerlendirilir.',
    relatedBoneIds: ['femur', 'tibia'],
  },
  {
    id: 'pcl',
    nameTr: 'Arka Çapraz Bağ (PCL)',
    nameLa: 'Ligamentum cruciatum posterius',
    aliases: ['arka çapraz', 'pcl', 'posterior cruciate'],
    jointRegion: 'knee',
    structureType: 'ligament',
    attachments:
      'Tibia area intercondylaris posterior’dan yukarı, öne ve içe uzanarak femur medial kondilinin dış yüzüne tutunur.',
    stabilizedMotion:
      'Tibianın femura göre arkaya kaymasını (posterior translasyon) önleyen birincil diz stabilizatörüdür.',
    clinicalRelevance:
      'Trafik kazalarında "torpido yaralanması" veya bükülü diz üzerine düşmeyle zedelenir; Arka Çekmece ve Posterior Sag bulgusu pozitifleşir.',
    relatedBoneIds: ['femur', 'tibia'],
  },
  {
    id: 'mcl',
    nameTr: 'Medial Kollateral Bağ (MCL)',
    nameLa: 'Ligamentum collaterale tibiale',
    aliases: ['iç yan bağ', 'mcl', 'tibial collateral'],
    jointRegion: 'knee',
    structureType: 'ligament',
    attachments:
      'Femur medial epikondilinden tibia proksimal iç yüzüne uzanır; derin lifleri eklem kapsülü ve medial menisküse yapışıktır.',
    stabilizedMotion:
      'Dize gelen valgus (dıştan içe) stresini ve aşırı eksternal rotasyonu sınırlar.',
    clinicalRelevance:
      'Valgus stres testi (0° ve 30° fleksiyonda) ile değerlendirilir; ACL ve medial menisküs ile "mutsuz üçlü" yaralanmasına katılır.',
    relatedBoneIds: ['femur', 'tibia'],
  },
  {
    id: 'lcl',
    nameTr: 'Lateral Kollateral Bağ (LCL)',
    nameLa: 'Ligamentum collaterale fibulare',
    aliases: ['dış yan bağ', 'lcl', 'fibular collateral'],
    jointRegion: 'knee',
    structureType: 'ligament',
    attachments:
      'Femur lateral epikondilinden aşağı-arkaya uzanarak fibula başına (caput fibulae) tutunur; lateral menisküsten bağımsızdır.',
    stabilizedMotion:
      'Dize gelen varus (içten dışa) zorlanmasını ve posterolateral rotatuar instabiliteyi engeller.',
    clinicalRelevance:
      'Varus stres testi ile muayene edilir; komşuluğundaki n. fibularis communis yaralanma riskine karşı nörolojik kontrol gerekir.',
    relatedBoneIds: ['femur', 'fibula'],
  },
  {
    id: 'medial_meniscus',
    nameTr: 'Medial Menisküs',
    nameLa: 'Meniscus medialis',
    aliases: ['iç menisküs', 'medial meniscus'],
    jointRegion: 'knee',
    structureType: 'disc_meniscus',
    attachments:
      'C harfi biçiminde fibrokartilaj yapıdır; ön-arka boynuzlarıyla tibia platosuna, dış kenarıyla kapsül ve MCL’ye sıkıca bağlıdır.',
    stabilizedMotion:
      'Femur-tibia eklem uyumunu artırır, aksiyel yükü dağıtır ve şok emilimi sağlar.',
    clinicalRelevance:
      'MCL’ye yapışık olduğundan hareketliliği azdır ve lateral menisküse göre daha sık yırtılır; McMurray, Apley ve Thessaly testleriyle değerlendirilir.',
    relatedBoneIds: ['femur', 'tibia'],
  },
  {
    id: 'lateral_meniscus',
    nameTr: 'Lateral Menisküs',
    nameLa: 'Meniscus lateralis',
    aliases: ['dış menisküs', 'lateral meniscus'],
    jointRegion: 'knee',
    structureType: 'disc_meniscus',
    attachments:
      'O harfine yakın dairesel fibrokartilaj yapıdır; LCL’ye yapışık değildir ve m. popliteus tendonuyla yakın ilişkilidir.',
    stabilizedMotion:
      'Diz fleksiyon-ekstansiyon ve rotasyonunda lateral kompartman yük aktarımı ve stabilitesini destekler.',
    clinicalRelevance:
      'Medial menisküse göre daha hareketlidir; akut ACL yırtıklarına sıklıkla eşlik eder ve dış eklem çizgisinde hassasiyet verir.',
    relatedBoneIds: ['femur', 'tibia'],
  },
  {
    id: 'patellar_ligament',
    nameTr: 'Patellar Ligament ve Diz Kapsülü',
    nameLa: 'Ligamentum patellae et Capsula articularis genus',
    aliases: ['patellar tendon', 'diz kapsülü', 'knee capsule'],
    jointRegion: 'knee',
    structureType: 'capsule',
    attachments:
      'Patella apeksinden tuberositas tibiae’ye uzanan ekstansör bağ ile diz eklemini çevreleyen fibröz kapsülden oluşur.',
    stabilizedMotion:
      'Kuadriseps kuvvetini tibiaya aktarır; eklem içi sinovyal bütünlüğü ve pasif stabiliteyi korur.',
    clinicalRelevance:
      'Patellar tendinopati ("jumper’s knee"), Osgood-Schlatter ve diz içi efüzyon (balotman testi) FTR’de sık görülür.',
    relatedBoneIds: ['femur', 'patella', 'tibia'],
  },

  // ===================== OMUZ KUŞAĞI =====================
  {
    id: 'glenohumeral_capsule_ligaments',
    nameTr: 'Glenohumeral Kapsül ve Bağlar',
    nameLa: 'Capsula articularis et Ligg. glenohumeralia',
    aliases: ['omuz kapsülü', 'sghl', 'mghl', 'ighl', 'glenohumeral'],
    jointRegion: 'shoulder',
    structureType: 'capsule',
    attachments:
      'Cavitas glenoidalis çevresinden humerus collum anatomicum’a uzanır; ön duvarı superior, middle ve inferior glenohumeral bağlarla güçlenir.',
    stabilizedMotion:
      'Özellikle abdüksiyon + eksternal rotasyonda (IGHL) humerus başının öne-aşağı çıkmasını sınırlar.',
    clinicalRelevance:
      'Adeziv kapsülitte (donuk omuz) kapsül kalınlaşıp büzüşür; anterior instabilitede Apprehension testi pozitiftir.',
    relatedBoneIds: ['scapula', 'humerus'],
  },
  {
    id: 'glenoid_labrum',
    nameTr: 'Labrum Glenoidale',
    nameLa: 'Labrum glenoidale',
    aliases: ['omuz labrum', 'slap', 'bankart', 'glenoid labrum'],
    jointRegion: 'shoulder',
    structureType: 'disc_meniscus',
    attachments:
      'Skapula cavitas glenoidalis kenarını çepeçevre saran fibrokartilaj halka; üst kutbu biceps uzun başı tendonuyla devamlıdır.',
    stabilizedMotion:
      'Sığ glenoid çukurunu yaklaşık %50 derinleştirerek humerus başı için vakum ve statik stabilite oluşturur.',
    clinicalRelevance:
      'Üst labrum yırtıkları SLAP (O’Brien testi), ön-alt çıkık yırtıkları Bankart lezyonu olarak bilinir.',
    relatedBoneIds: ['scapula', 'humerus'],
  },
  {
    id: 'acromioclavicular_ligament',
    nameTr: 'Akromioklaviküler Bağ',
    nameLa: 'Ligamentum acromioclaviculare',
    aliases: ['ac bağı', 'akromioklaviküler'],
    jointRegion: 'shoulder',
    structureType: 'ligament',
    attachments:
      'Klavikula akromiyal ucu ile skapula akromiyonu arasındaki eklem kapsülünü üstten ve arkadan güçlendirir.',
    stabilizedMotion:
      'Akromioklaviküler eklemde horizontal (ön-arka) stabiliteyi sağlayan birincil bağdır.',
    clinicalRelevance:
      'Omuz üstüne düşmelerde AC eklem separasyonu gelişir; Cross-Body Adduction testinde ağrı oluşur.',
    relatedBoneIds: ['clavicula', 'scapula'],
  },
  {
    id: 'coracoclavicular_ligament',
    nameTr: 'Korakoklaviküler Bağ (Konoid & Trapezoid)',
    nameLa: 'Ligamentum coracoclaviculare',
    aliases: ['conoid', 'trapezoid', 'korakoklaviküler'],
    jointRegion: 'shoulder',
    structureType: 'ligament',
    attachments:
      'Skapula processus coracoideus’tan klavikula alt yüzüne uzanan medial (conoid) ve lateral (trapezoid) iki güçlü demetten oluşur.',
    stabilizedMotion:
      'Klavikulanın yukarı yükselmesini önleyen birincil vertikal AC eklem stabilizatörüdür.',
    clinicalRelevance:
      'Tip III ve üzeri AC eklem çıkıklarında bu bağlar yırtılır ve klavikulada "piyano tuşu" bulgusu görülür.',
    relatedBoneIds: ['clavicula', 'scapula'],
  },
  {
    id: 'coracoacromial_ligament',
    nameTr: 'Korakoakromiyal Bağ',
    nameLa: 'Ligamentum coracoacromiale',
    aliases: ['korakoakromiyal', 'subakromiyal ark'],
    jointRegion: 'shoulder',
    structureType: 'ligament',
    attachments:
      'Processus coracoideus dış kenarı ile akromiyon ön ucu arasında uzanarak korakoakromiyal kemeri (subakromiyal çatı) tamamlar.',
    stabilizedMotion:
      'Humerus başının yukarıya doğru aşırı yer değiştirmesini engelleyen osteoligamentöz tavan oluşturur.',
    clinicalRelevance:
      'Subakromiyal sıkışma (impingement) sendromunda m. supraspinatus tendonu bu bağın altında sıkışır (Neer / Hawkins-Kennedy).',
    relatedBoneIds: ['scapula', 'humerus'],
  },

  // ===================== DİRSEK & EL BİLEĞİ =====================
  {
    id: 'annular_ligament_radius',
    nameTr: 'Ligamentum Anulare Radii',
    nameLa: 'Ligamentum anulare radii',
    aliases: ['anüler bağ', 'annular ligament', 'dadı dirseği'],
    jointRegion: 'elbow_wrist',
    structureType: 'ligament',
    attachments:
      'Ulna incisura radialis’in ön ve arka kenarlarına tutunarak radius başını çepeçevre saran halka bağdır.',
    stabilizedMotion:
      'Proksimal radioulnar eklemde radius başını sabitleyerek pronasyon ve supinasyon dönmesine izin verir.',
    clinicalRelevance:
      'Küçük çocuklarda kolun ani çekilmesiyle radius başı bu bağdan sıyrılabilir (pulled elbow / dadı dirseği).',
    relatedBoneIds: ['radius', 'ulna'],
  },
  {
    id: 'elbow_ucl',
    nameTr: 'Dirsek Ulnar Kollateral Bağı (UCL)',
    nameLa: 'Ligamentum collaterale ulnare',
    aliases: ['ulnar kollateral', 'ucl', 'tommy john'],
    jointRegion: 'elbow_wrist',
    structureType: 'ligament',
    attachments:
      'Humerus medial epikondilinden ulna processus coronoideus ve olekranon iç kenarına üç bant halinde uzanır.',
    stabilizedMotion:
      'Dirseğe gelen valgus stresine karşı (özellikle fırlatma sporlarında) birincil medial stabilizatördür.',
    clinicalRelevance:
      'Baş üstü atıcı sporcularda ön bant yırtığı sıktır; Valgus Stres Testi ve Moving Valgus testi ile değerlendirilir.',
    relatedBoneIds: ['humerus', 'ulna'],
  },
  {
    id: 'elbow_rcl',
    nameTr: 'Dirsek Radial Kollateral Bağı (RCL)',
    nameLa: 'Ligamentum collaterale radiale',
    aliases: ['radial kollateral', 'rcl', 'lucl'],
    jointRegion: 'elbow_wrist',
    structureType: 'ligament',
    attachments:
      'Humerus lateral epikondilinden lig. anulare radii ve ulna crista musculi supinatoris’e uzanır.',
    stabilizedMotion:
      'Dirsekte varus zorlanmasını ve posterolateral rotatuar instabiliteyi engeller.',
    clinicalRelevance:
      'Lateral epikondilit ayırıcı tanısında ve dirsek çıkığı sonrası kronik dış yan instabilitesinde değerlendirilir.',
    relatedBoneIds: ['humerus', 'radius', 'ulna'],
  },
  {
    id: 'flexor_retinaculum_wrist',
    nameTr: 'El Bileği Kapsülü ve Fleksör Retinakulum',
    nameLa: 'Retinaculum flexorum et Capsula radiocarpalis',
    aliases: ['transvers karpal bağ', 'karpal tünel', 'radiocarpal'],
    jointRegion: 'elbow_wrist',
    structureType: 'capsule',
    attachments:
      'Karpal kemiklerin (scaphoideum, trapezium ↔ pisiforme, hamatum) palmar çıkıntıları arasında köprü kurar; radiokarpal kapsül el bileğini sarar.',
    stabilizedMotion:
      'Karpal tünelin tavanını oluşturarak fleksör tendonların yaylanmasını (bowstringing) önler ve el bileğini stabilize eder.',
    clinicalRelevance:
      'Karpal tünel sendromunda n. medianus bu bağ altında sıkışır (Phalen ve Tinel testleri).',
    relatedBoneIds: ['radius', 'ulna', 'ossa_carpi'],
  },
  {
    id: 'interosseous_membrane_forearm',
    nameTr: 'Ön Kol İnterosseöz Membranı',
    nameLa: 'Membrana interossea antebrachii',
    aliases: ['interosseöz membran', 'interosseous membrane'],
    jointRegion: 'elbow_wrist',
    structureType: 'capsule',
    attachments:
      'Radius ve ulna margo interosseus kenarları boyunca uzanan oblik fibröz bağ dokusu tabakasıdır.',
    stabilizedMotion:
      'El bileğinden gelen aksiyel bası yükünü radiustan ulnaya aktarır ve derin ön kol kaslarına tutunma yüzeyi sağlar.',
    clinicalRelevance:
      'Essex-Lopresti yaralanmasında radius başı kırığına eşlik eden membran yırtığı ön kol longitudinal instabilitesine yol açar.',
    relatedBoneIds: ['radius', 'ulna'],
  },

  // ===================== OMURGA =====================
  {
    id: 'intervertebral_discs',
    nameTr: 'İntervertebral Diskler (Anulus & Nucleus)',
    nameLa: 'Disci intervertebrales',
    aliases: ['disk', 'bel fıtığı', 'boyun fıtığı', 'nucleus pulposus', 'intervertebral disc'],
    jointRegion: 'spine',
    structureType: 'disc_meniscus',
    attachments:
      'C2–C3’ten L5–S1’e kadar komşu omur gövdeleri arasında yer alan dış fibröz halka (anulus fibrosus) ve jelatinöz çekirdek (nucleus pulposus).',
    stabilizedMotion:
      'Omurga boyunca aksiyel şok emilimi sağlar ve tüm düzlemlerde kontrollü segmental harekete izin verir.',
    clinicalRelevance:
      'Posterolateral disk herniasyonu (özellikle L4–L5, L5–S1, C5–C6) sinir kökü basısı yaparak siyatalji veya radikülopati oluşturur.',
    relatedBoneIds: ['vertebrae_cervicales', 'vertebrae_thoracicae', 'vertebrae_lumbales', 'sacrum'],
  },
  {
    id: 'anterior_longitudinal_ligament',
    nameTr: 'Anterior Longitudinal Ligament (ALL)',
    nameLa: 'Ligamentum longitudinale anterius',
    aliases: ['all', 'ön uzunlamasına bağ'],
    jointRegion: 'spine',
    structureType: 'ligament',
    attachments:
      'Oksipital kemik ve C1’den sakrum ön yüzüne kadar tüm omur gövdeleri ve disklerin ön yüzünü örten geniş şerit bağdır.',
    stabilizedMotion:
      'Omurganın aşırı ekstansiyonunu sınırlar ve intervertebral disklerin öne doğru taşmasını engeller.',
    clinicalRelevance:
      'Trafik kazalarındaki ani kamçı (whiplash) hiperekstansiyon travmalarında zorlanabilir.',
    relatedBoneIds: ['vertebrae_cervicales', 'vertebrae_thoracicae', 'vertebrae_lumbales', 'sacrum'],
  },
  {
    id: 'posterior_longitudinal_ligament',
    nameTr: 'Posterior Longitudinal Ligament (PLL)',
    nameLa: 'Ligamentum longitudinale posterius',
    aliases: ['pll', 'arka uzunlamasına bağ'],
    jointRegion: 'spine',
    structureType: 'ligament',
    attachments:
      'Vertebral kanal içinde omur gövdelerinin ve disklerin arka yüzü boyunca C2’den sakruma uzanır; orta hatta kalın, yanlarda incedir.',
    stabilizedMotion:
      'Omurga fleksiyonunu sınırlar ve disklerin tam orta hattan spinal kanala taşmasına direnç gösterir.',
    clinicalRelevance:
      'Yan kısımları ince olduğundan disk herniasyonları genellikle posterolateral yönde gelişir; sinüvertebral sinirden zengin ağrı lifleri içerir.',
    relatedBoneIds: ['vertebrae_cervicales', 'vertebrae_thoracicae', 'vertebrae_lumbales', 'sacrum'],
  },
  {
    id: 'ligamentum_flavum',
    nameTr: 'Ligamentum Flavum (Sarı Bağ)',
    nameLa: 'Ligamenta flava',
    aliases: ['sarı bağ', 'flavum', 'spinal stenoz'],
    jointRegion: 'spine',
    structureType: 'ligament',
    attachments:
      'Komşu omurların laminalarını birbirine bağlayarak vertebral kanalın arka duvarını oluşturan elastik liften zengin bağlardır.',
    stabilizedMotion:
      'Omurga fleksiyonunu kontrollü biçimde frenler ve ekstansiyona dönüşte elastik geri çekilme desteği verir.',
    clinicalRelevance:
      'Yaşla hipertrofiye uğrayıp kalınlaşması lomber spinal kanal daralmasının (nörojenik klodikasyon) başlıca nedenlerindendir.',
    relatedBoneIds: ['vertebrae_cervicales', 'vertebrae_thoracicae', 'vertebrae_lumbales'],
  },
  {
    id: 'supraspinous_interspinous_ligaments',
    nameTr: 'Supraspinöz, İnterspinöz ve Nuchal Bağlar',
    nameLa: 'Ligg. supraspinale, interspinalia et nuchae',
    aliases: ['supraspinöz', 'interspinöz', 'nuchal'],
    jointRegion: 'spine',
    structureType: 'ligament',
    attachments:
      'Spinöz çıkıntılar arasında (interspinöz) ve uçları boyunca (supraspinöz; servikalde lig. nuchae) uzanan posterior kolon bağlarıdır.',
    stabilizedMotion:
      'Omurganın aşırı fleksiyonunu sınırlar ve baş-boyun postürünün pasif dengelenmesine katkıda bulunur.',
    clinicalRelevance:
      'Aşırı fleksiyon travmalarında posterior ligamentöz kompleks bütünlüğünün değerlendirilmesinde önemlidir.',
    relatedBoneIds: ['vertebrae_cervicales', 'vertebrae_thoracicae', 'vertebrae_lumbales'],
  },

  // ===================== KALÇA & PELVİS =====================
  {
    id: 'iliofemoral_ligament',
    nameTr: 'İliofemoral Bağ (Y Bağı)',
    nameLa: 'Ligamentum iliofemorale',
    aliases: ['y bağı', 'bigelow', 'iliofemoral'],
    jointRegion: 'hip_pelvis',
    structureType: 'ligament',
    attachments:
      'SIAI ve asetabulum üst kenarından ters Y biçiminde ayrılarak femur linea intertrochanterica’ya tutunur.',
    stabilizedMotion:
      'İnsan vücudundaki en güçlü bağdır; ayakta dik duruşta kalça hiperekstansiyonunu ve aşırı eksternal rotasyonu kısıtlar.',
    clinicalRelevance:
      'Ayakta kas harcamasını azaltarak pelvisi dengeler; kalça fleksiyon kontraktüründe ön kapsül ile birlikte kısalabilir.',
    relatedBoneIds: ['os_coxae', 'femur'],
  },
  {
    id: 'pubofemoral_ligament',
    nameTr: 'Pubofemoral Bağ',
    nameLa: 'Ligamentum pubofemorale',
    aliases: ['pubofemoral'],
    jointRegion: 'hip_pelvis',
    structureType: 'ligament',
    attachments:
      'Os pubis ramus superior ve obturator krestten başlayıp kalça kapsülü ön-alt yüzüne karışarak trochanter minor yakınına uzanır.',
    stabilizedMotion:
      'Kalçanın aşırı abdüksiyonunu ve ekstansiyonunu sınırlar.',
    clinicalRelevance:
      'Kalça eklemi ön-alt stabilitesine katkıda bulunur; kasık germe egzersizlerinde gerginleşir.',
    relatedBoneIds: ['os_coxae', 'femur'],
  },
  {
    id: 'ischiofemoral_ligament',
    nameTr: 'İskiyofemoral Bağ',
    nameLa: 'Ligamentum ischiofemorale',
    aliases: ['iskiyofemoral', 'ischiofemoral'],
    jointRegion: 'hip_pelvis',
    structureType: 'ligament',
    attachments:
      'İskiumun asetabulum arka kenarından spiral şekilde yukarı-dışa dönerek femur boynunun üst-arka yüzüne tutunur.',
    stabilizedMotion:
      'Kalçanın aşırı internal rotasyonunu ve ekstansiyonda addüksiyonunu kısıtlar.',
    clinicalRelevance:
      'Posterior kalça stabilitesini destekler; kalça protezi sonrası posterior dislokasyon önlemlerinde (aşırı fleksiyon+addüksiyon+internal rotasyon yasağı) önem taşır.',
    relatedBoneIds: ['os_coxae', 'femur'],
  },
  {
    id: 'acetabular_labrum',
    nameTr: 'Labrum Acetabulare',
    nameLa: 'Labrum acetabuli',
    aliases: ['kalça labrum', 'acetabular labrum', 'fai'],
    jointRegion: 'hip_pelvis',
    structureType: 'disc_meniscus',
    attachments:
      'Asetabulum kemik kenarını çepeçevre saran ve altta lig. transversum acetabuli ile tamamlanan fibrokartilaj halkadır.',
    stabilizedMotion:
      'Femur başını kavrayarak negatif eklem içi basınç (mühür etkisi) ve eklem stabilitesi sağlar.',
    clinicalRelevance:
      'Femoroasetabular sıkışma (FAI) sendromunda ön-üst labrum yırtılır; FADIR testi kasıkta derin ağrı ve takılma oluşturur.',
    relatedBoneIds: ['os_coxae', 'femur'],
  },
  {
    id: 'sacroiliac_ligaments',
    nameTr: 'Sakroiliak Bağlar (Ön, Arka & İnterosseöz)',
    nameLa: 'Ligg. sacroiliaca anteriora, posteriora et interossea',
    aliases: ['sakroiliak', 'si eklem', 'sacroiliac'],
    jointRegion: 'hip_pelvis',
    structureType: 'ligament',
    attachments:
      'Sakrum ile iliumun eklem yüzleri arasında (interosseöz) ve ön-arka yüzeylerinde yer alan çok güçlü kısa bağlardır.',
    stabilizedMotion:
      'Gövde yükünü omurgadan pelvise ve alt ekstremitelere aktarırken sakroiliak eklemde aşırı kaymayı önler.',
    clinicalRelevance:
      'Sakroiliak eklem disfonksiyonu ve gebelikte relaksin kaynaklı pelvik kuşak ağrısında (FABER, Gaenslen, Distraksiyon/Kompresyon testleri) değerlendirilir.',
    relatedBoneIds: ['sacrum', 'os_coxae'],
  },
  {
    id: 'sacrotuberous_sacrospinous_ligaments',
    nameTr: 'Sakrotuberöz ve Sakrospinöz Bağlar',
    nameLa: 'Lig. sacrotuberale et Lig. sacrospinale',
    aliases: ['sakrotuberöz', 'sakrospinöz', 'sacrotuberous', 'sacrospinous'],
    jointRegion: 'hip_pelvis',
    structureType: 'ligament',
    attachments:
      'Sakrum ve koksiks yan kenarlarından tuber ischiadicum’a (sakrotuberöz) ve spina ischiadica’ya (sakrospinöz) uzanır.',
    stabilizedMotion:
      'Gövde yükü altında sakrumun öne devrilmesini (aşırı nutasyon) frenler; foramen ischiadicum majus ve minus’u sınırlar.',
    clinicalRelevance:
      'Biceps femoris tendonuyla devamlılığı olan sakrotuberöz bağ, alt ekstremite-pelvis kuvvet aktarımında ve pudendal sinir sıkışmasında önemlidir.',
    relatedBoneIds: ['sacrum', 'coccyx', 'os_coxae'],
  },
  {
    id: 'pubic_symphysis',
    nameTr: 'Symphysis Pubica ve İnterpubik Disk',
    nameLa: 'Symphysis pubica et Discus interpubicus',
    aliases: ['simfizis pubis', 'pubic symphysis', 'osteitis pubis'],
    jointRegion: 'hip_pelvis',
    structureType: 'disc_meniscus',
    attachments:
      'Sağ ve sol os pubis gövdeleri arasındaki fibrokartilaj interpubik disk ile üst-alt pubik bağlardan oluşur.',
    stabilizedMotion:
      'Pelvik halkayı önden kapatarak yürüme ve tek ayak yüklenmesinde makaslama kuvvetlerini dengeler.',
    clinicalRelevance:
      'Futbolcularda osteitis pubis ve gebelikte simfizis pubis disfonksiyonu kasık orta hat ağrısına yol açar.',
    relatedBoneIds: ['os_coxae'],
  },

  // ===================== AYAK BİLEĞİ & AYAK =====================
  {
    id: 'atfl',
    nameTr: 'Anterior Talofibular Bağ (ATFL)',
    nameLa: 'Ligamentum talofibulare anterius',
    aliases: ['atfl', 'ayak bileği burkulması', 'anterior talofibular'],
    jointRegion: 'ankle_foot',
    structureType: 'ligament',
    attachments:
      'Fibula lateral malleol ön kenarından öne-içe doğru talus boynuna uzanır.',
    stabilizedMotion:
      'Plantar fleksiyonda talusun öne kaymasını ve ayak bileğinin aşırı inversiyonunu engelleyen birincil lateral bağdır.',
    clinicalRelevance:
      'Ayak bileği inversiyon burkulmalarında en sık yaralanan bağdır; Ön Çekmece (Anterior Drawer) testiyle muayene edilir.',
    relatedBoneIds: ['fibula', 'ossa_tarsi'],
  },
  {
    id: 'cfl',
    nameTr: 'Kalkaneofibular Bağ (CFL)',
    nameLa: 'Ligamentum calcaneofibulare',
    aliases: ['cfl', 'kalkaneofibular', 'calcaneofibular'],
    jointRegion: 'ankle_foot',
    structureType: 'ligament',
    attachments:
      'Lateral malleol ucundan aşağı-arkaya uzanarak kalkaneus dış yüzüne tutunur; hem talokrural hem subtalar eklemi geçer.',
    stabilizedMotion:
      'Nötral pozisyon ve dorsifleksiyonda inversiyon zorlanmasını kısıtlar.',
    clinicalRelevance:
      'İleri derece (Evre II–III) lateral ayak bileği burkulmalarında ATFL sonrası ikinci olarak yaralanır; Talar Tilt testiyle değerlendirilir.',
    relatedBoneIds: ['fibula', 'ossa_tarsi'],
  },
  {
    id: 'ptfl',
    nameTr: 'Posterior Talofibular Bağ (PTFL)',
    nameLa: 'Ligamentum talofibulare posterius',
    aliases: ['ptfl', 'posterior talofibular'],
    jointRegion: 'ankle_foot',
    structureType: 'ligament',
    attachments:
      'Lateral malleol arka çukurundan (fossa malleoli lateralis) yatay biçimde talus arka çıkıntısına uzanır.',
    stabilizedMotion:
      'Lateral kompleksin en güçlü bağıdır; aşırı dorsifleksiyon ve talusun arkaya kaymasını sınırlar.',
    clinicalRelevance:
      'İzole yaralanması nadirdir; genellikle ciddi ayak bileği çıkıklarına eşlik eder.',
    relatedBoneIds: ['fibula', 'ossa_tarsi'],
  },
  {
    id: 'deltoid_ligament_ankle',
    nameTr: 'Deltoid Bağ (Medial Kollateral Kompleks)',
    nameLa: 'Ligamentum collaterale mediale (deltoideum)',
    aliases: ['deltoid bağ', 'medial kollateral ayak', 'tibiocalcaneal', 'tibionavicular'],
    jointRegion: 'ankle_foot',
    structureType: 'ligament',
    attachments:
      'Tibia medial malleolünden yelpaze gibi açılarak naviküler, kalkaneus ve talusa (tibionavicular, tibiocalcaneal, tibiotalar) tutunur.',
    stabilizedMotion:
      'Ayak bileğinin aşırı eversiyonunu ve talusun dışa yer değiştirmesini önleyen çok güçlü medial stabilizatördür.',
    clinicalRelevance:
      'Eversiyon burkulmalarında veya bimalleoler kırıklarda yaralanır; lateral bağlara göre yırtılması daha zordur.',
    relatedBoneIds: ['tibia', 'ossa_tarsi'],
  },
  {
    id: 'long_plantar_ligament',
    nameTr: 'Uzun Plantar Bağ ve Spring Bağ',
    nameLa: 'Lig. plantare longum et Lig. calcaneonaviculare plantare',
    aliases: ['uzun plantar', 'spring ligament', 'plantar ark', 'long plantar'],
    jointRegion: 'ankle_foot',
    structureType: 'ligament',
    attachments:
      'Kalkaneus alt yüzünden küboid ve metatars tabanlarına (uzun plantar) ile sustentaculum tali’den navikülere (spring) uzanır.',
    stabilizedMotion:
      'Ayağın medial ve lateral longitudinal arklarını pasif olarak destekleyerek düz tabanlığı önler.',
    clinicalRelevance:
      'Pes planus (düz tabanlık) ve posterior tibial tendon disfonksiyonunda spring bağ gevşer; plantar ark ağrısında değerlendirilir.',
    relatedBoneIds: ['ossa_tarsi', 'ossa_metatarsi'],
  },
];

/** 34 temel + 13 ek doğrulanmış eklem/bağ kompleksi kartı (toplam 47 kart) */
export const JOINTS_DATA: JointStructure[] = [
  ...CORE_JOINTS_DATA,
  ...EXTRA_JOINTS_DATA,
];

export const JOINTS_BY_ID: Record<string, JointStructure> = JOINTS_DATA.reduce(
  (acc, joint) => {
    acc[joint.id] = joint;
    return acc;
  },
  {} as Record<string, JointStructure>,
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

export function searchJoints(
  query: string,
  region: JointRegion | 'all',
): JointStructure[] {
  const q = normalizeTr(query);
  return JOINTS_DATA.filter((joint) => {
    if (region !== 'all' && joint.jointRegion !== region) return false;
    if (!q) return true;
    const haystack = [
      joint.nameTr,
      joint.nameLa,
      ...(joint.aliases ?? []),
      JOINT_REGION_MAP[joint.jointRegion].labelTr,
    ]
      .map(normalizeTr)
      .join(' ');
    return haystack.includes(q);
  });
}
