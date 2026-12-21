import { BONE_COMPARTMENTS } from './anatomyMetadata';
import { EXTRA_BONES_DATA } from './bonesExtra';
import type { BoneRegion, BoneRegionMeta, BoneStructure } from '../types/anatomy';

export const BONE_REGIONS: BoneRegionMeta[] = [
  { id: 'cranium', labelTr: 'Kafa Kemikleri', shortLabelTr: 'Kafa' },
  { id: 'spine', labelTr: 'Omurga', shortLabelTr: 'Omurga' },
  { id: 'thorax', labelTr: 'Göğüs Kafesi', shortLabelTr: 'Göğüs' },
  { id: 'shoulder_girdle', labelTr: 'Omuz Kuşağı', shortLabelTr: 'Omuz' },
  { id: 'upper_limb', labelTr: 'Üst Ekstremite', shortLabelTr: 'Üst Ekst.' },
  { id: 'pelvis', labelTr: 'Pelvis', shortLabelTr: 'Pelvis' },
  { id: 'lower_limb', labelTr: 'Alt Ekstremite', shortLabelTr: 'Alt Ekst.' },
];

export const BONE_REGION_MAP: Record<BoneRegion, BoneRegionMeta> = Object.fromEntries(
  BONE_REGIONS.map((r) => [r.id, r]),
) as Record<BoneRegion, BoneRegionMeta>;

export const BONE_CLASS_LABELS: Record<BoneStructure['boneClass'], string> = {
  uzun: 'Uzun Kemik (Os longum)',
  kısa: 'Kısa Kemik (Os breve)',
  yassı: 'Yassı Kemik (Os planum)',
  düzensiz: 'Düzensiz Kemik (Os irregulare)',
  sesamoid: 'Sesamoid Kemik (Os sesamoideum)',
  karma: 'Karma Kemik Grubu',
};

/**
 * 25 temel kemik ve kemik grubu — Terminologia Anatomica esas alınarak
 * FTR lisans anatomisi düzeyinde hazırlanmıştır.
 */
export const CORE_BONES_DATA: BoneStructure[] = [
  // ===================== 1. KAFA KEMİKLERİ =====================
  {
    id: 'cranium',
    nameTr: 'Kafatası',
    nameLa: 'Cranium',
    aliases: ['kranyum', 'baş', 'neurocranium', 'viscerocranium', 'skull'],
    region: 'cranium',
    boneClass: 'karma',
    side: 'unpaired',
    summary:
      'Beyni çevreleyen neurocranium ile yüz iskeletini oluşturan viscerocranium kemiklerinden meydana gelen, sutura adı verilen hareketsiz eklemlerle birleşmiş kemik yapıdır.',
    anatomicalLocation:
      'Aksiyel iskeletin en üst (superior) bölümünde, servikal omurganın birinci omuru olan atlas (C1) üzerinde yer alır.',
    parts: [
      'Neurocranium (Os frontale, Ossa parietalia, Os occipitale, Ossa temporalia, Os sphenoidale, Os ethmoidale)',
      'Viscerocranium (Maxilla, Os zygomaticum, Os nasale, Os lacrimale, Os palatinum, Vomer, Concha nasalis inferior)',
      'Calvaria (Kafatası kubbesi) ve Basis cranii (Kafa tabanı)',
    ],
    landmarks: [
      'Protuberantia occipitalis externa ve Linea nuchalis superior',
      'Processus mastoideus ve Meatus acusticus externus',
      'Condylus occipitalis ve Foramen magnum',
      'Arcus zygomaticus ve Fossa mandibularis',
      'Sutura coronalis, Sutura sagittalis ve Sutura lambdoidea',
    ],
    articulations: [
      { label: 'Mandibula (Art. temporomandibularis)', boneId: 'mandibula' },
      { label: 'Vertebrae cervicales — Atlas / C1 (Art. atlantooccipitalis)', boneId: 'vertebrae_cervicales' },
    ],
    muscleAttachmentsSummary:
      'Processus mastoideus’a m. sternocleidomastoideus ve m. splenius capitis; linea nuchalis’e m. trapezius ve suboksipital kaslar; fossa temporalis ve arcus zygomaticus’a çiğneme kasları (m. temporalis, m. masseter) tutunur.',
    clinicalRelevance:
      'Kranioservikal bileşke disfonksiyonları, servikojenik baş ağrısı ve öne eğik baş postüründe suboksipital bölge ile occiput-C1 mobilitesi FTR değerlendirmesinde temel odak noktasıdır. Temporomandibular eklem bozuklukları da kafa-boyun postürüyle yakından ilişkilidir.',
    lateralityTips: [],
  },
  {
    id: 'mandibula',
    nameTr: 'Alt Çene Kemiği',
    nameLa: 'Mandibula',
    aliases: ['çene', 'alt çene', 'mandible', 'tme', 'tmj'],
    region: 'cranium',
    boneClass: 'düzensiz',
    side: 'unpaired',
    summary:
      'Yüz iskeletinin en büyük, en güçlü ve kafatasında sinovyal eklemle hareket eden tek kemiğidir; alt diş arkını taşır.',
    anatomicalLocation:
      'Yüzün alt (inferior) bölümünde yer alır; her iki tarafta temporal kemiğin fossa mandibularis’i ile eklem yapar.',
    parts: [
      'Corpus mandibulae (At nalı biçiminde gövde)',
      'Ramus mandibulae (Sağ ve sol dikey kollar)',
      'Angulus mandibulae (Gövde ve kolun birleşim açısı)',
    ],
    landmarks: [
      'Processus condylaris ve Caput mandibulae',
      'Processus coronoideus ve Incisura mandibulae',
      'Protuberantia mentalis ve Foramen mentale',
      'Pars alveolaris (Alt diş yuvaları)',
    ],
    articulations: [
      { label: 'Cranium — Os temporale (Art. temporomandibularis)', boneId: 'cranium' },
    ],
    muscleAttachmentsSummary:
      'Ramus ve angulus dış yüzüne m. masseter, processus coronoideus’a m. temporalis, iç yüzüne m. pterygoideus medialis, fovea pterygoidea’ya m. pterygoideus lateralis ve corpus iç yüzüne suprahyoid kaslar tutunur.',
    clinicalRelevance:
      'Temporomandibular eklem (TME) disfonksiyonları, çene deviasyonu, disk deplasmanı ve bruksizm kaynaklı miyofasiyal ağrılar fizyoterapide manuel terapi ve servikal-mandibular postür eğitimiyle yönetilir.',
    lateralityTips: [],
  },

  // ===================== 2. OMURGA =====================
  {
    id: 'vertebrae_cervicales',
    nameTr: 'Boyun Omurları (C1–C7)',
    nameLa: 'Vertebrae cervicales',
    aliases: ['servikal', 'boyun', 'atlas', 'axis', 'c1', 'c2', 'c7', 'cervical'],
    region: 'spine',
    boneClass: 'düzensiz',
    side: 'unpaired',
    summary:
      'Omurganın en hareketli bölümü olan 7 boyun omurundan oluşur; başın ağırlığını taşır ve geniş fleksiyon, ekstansiyon, lateral fleksiyon ile rotasyon hareketlerine olanak tanır.',
    anatomicalLocation:
      'Kafa tabanı (Os occipitale) ile birinci torakal omur (T1) arasında, fizyolojik servikal lordoz eğrisi oluşturarak uzanır.',
    parts: [
      'Üst servikal segment: Atlas (C1 — gövdesiz halka) ve Axis (C2 — dens axis)',
      'Tipik servikal omurlar (C3–C6)',
      'Vertebra prominens (C7 — belirgin ve çatalsız processus spinosus)',
    ],
    landmarks: [
      'Foramen transversarium (A. vertebralis geçişi — servikal omurlara özgü)',
      'Dens axis (C2 üzerinde rotasyon ekseni)',
      'Uncus corporis (Uncovertebral / Luschka eklemleri)',
      'Çatallı (bifid) processus spinosus (C2–C6)',
      'Processus spinosus C7 (palpasyon referansı)',
    ],
    articulations: [
      { label: 'Cranium — Condylus occipitalis (Art. atlantooccipitalis)', boneId: 'cranium' },
      { label: 'Vertebrae thoracicae — T1 (C7–T1 geçişi)', boneId: 'vertebrae_thoracicae' },
    ],
    muscleAttachmentsSummary:
      'Derin boyun fleksörleri (m. longus colli, m. longus capitis), skalen kaslar, m. levator scapulae, m. splenius cervicis ve suboksipital kaslar transvers ve spinöz çıkıntılara tutunur.',
    clinicalRelevance:
      'Servikal disk hernisi, radikülopati, servikal spondiloz, whiplash yaralanması ve uzun süreli ekran kullanımına bağlı lordoz düzleşmesi FTR kliniğinde en sık karşılaşılan tablolardır.',
    lateralityTips: [],
  },
  {
    id: 'vertebrae_thoracicae',
    nameTr: 'Sırt Omurları (T1–T12)',
    nameLa: 'Vertebrae thoracicae',
    aliases: ['torakal', 'sırt', 'dorsal', 't1', 't12', 'thoracic'],
    region: 'spine',
    boneClass: 'düzensiz',
    side: 'unpaired',
    summary:
      'Göğüs kafesinin arka duvarını oluşturan 12 omurdur; kaburgalarla eklem yapması nedeniyle stabilitesi yüksek, fleksiyon-ekstansiyon hareketi servikal ve lumbal bölgelere göre daha sınırlıdır.',
    anatomicalLocation:
      'C7 ile L1 omurları arasında, açıklığı öne bakan fizyolojik torakal kifoz eğrisi oluşturarak yer alır.',
    parts: [
      'Corpus vertebrae (Kalp şekline yakın gövde)',
      'Arcus vertebrae ve Foramen vertebrale (Dairesel kanal)',
      'Processus spinosus (Uzun ve aşağı-arkaya eğimli)',
    ],
    landmarks: [
      'Fovea costalis superior ve inferior (Kaburga başı eklem yüzleri)',
      'Fovea costalis processus transversi (T1–T10, tuberculum costae eklem yüzü)',
      'Koronal düzleme yakın faset eklem yüzleri (rotasyona izin verir)',
    ],
    articulations: [
      { label: 'Vertebrae cervicales — C7', boneId: 'vertebrae_cervicales' },
      { label: 'Costae (Art. capitis costae ve Art. costotransversaria)', boneId: 'costae' },
      { label: 'Vertebrae lumbales — L1 (Torakolumbal bileşke)', boneId: 'vertebrae_lumbales' },
    ],
    muscleAttachmentsSummary:
      'M. trapezius, m. rhomboideus major/minor, m. latissimus dorsi, m. serratus posterior superior/inferior ve m. erector spinae grubu torakal spinöz ve transvers çıkıntılara tutunur.',
    clinicalRelevance:
      'Torakal hiperkifoz (Scheuermann, osteoporotik kama kırığı), adölesan idiyopatik skolyoz ve torakal ekstansiyon kısıtlılığı; omuz sıkışma sendromu, boyun ağrısı ve solunum mekaniğini doğrudan etkiler.',
    lateralityTips: [],
  },
  {
    id: 'vertebrae_lumbales',
    nameTr: 'Bel Omurları (L1–L5)',
    nameLa: 'Vertebrae lumbales',
    aliases: ['lumbal', 'bel', 'lomber', 'l1', 'l5', 'lumbar'],
    region: 'spine',
    boneClass: 'düzensiz',
    side: 'unpaired',
    summary:
      'Gövdenin büyük yükünü taşıyan en iri ve masif hareketli 5 omurdur; faset eklem yönelimi nedeniyle fleksiyon ve ekstansiyona geniş izin verirken aksiyel rotasyonu sınırlar.',
    anatomicalLocation:
      'T12 ile Os sacrum arasında, açıklığı arkaya bakan fizyolojik lumbal lordoz eğrisi oluşturarak bulunur.',
    parts: [
      'Büyük böbrek biçimli Corpus vertebrae',
      'Kısa, kalın ve dörtgen Processus spinosus',
      'Processus costalis (Transvers çıkıntı) ve Pars interarticularis',
    ],
    landmarks: [
      'Processus mamillaris ve Processus accessorius',
      'Sagittal düzleme yakın Processus articularis superior/inferior',
      'Pars interarticularis (İstmus bölgesi)',
      'L4–L5 seviyesi (Crista iliaca üst kenar hizası — palpasyon noktası)',
    ],
    articulations: [
      { label: 'Vertebrae thoracicae — T12', boneId: 'vertebrae_thoracicae' },
      { label: 'Os sacrum — S1 (Art. lumbosacralis)', boneId: 'sacrum' },
    ],
    muscleAttachmentsSummary:
      'Ön-yan gövde ve transvers çıkıntılara m. psoas major ve m. quadratus lumborum; arka yapılara m. multifidus, m. erector spinae ve fascia thoracolumbalis aracılığıyla m. transversus abdominis ile m. latissimus dorsi tutunur.',
    clinicalRelevance:
      'L4–L5 ve L5–S1 disk hernileri, lumbal spinal stenoz, pars interarticularis stres kırığı (spondilolizis) ve spondilolistezis FTR rehabilitasyonunda kor stabilizasyon ve motor kontrol eğitiminin ana endikasyonlarıdır.',
    lateralityTips: [],
  },
  {
    id: 'sacrum',
    nameTr: 'Sakrum',
    nameLa: 'Os sacrum',
    aliases: ['sakral', 'sağrı', 's1', 's5', 'sakroiliak'],
    region: 'spine',
    boneClass: 'düzensiz',
    side: 'unpaired',
    summary:
      'Beş sakral omurun (S1–S5) kaynaşmasıyla oluşmuş üçgen biçimli kilit taşı kemiğidir; omurga yükünü pelvik halka üzerinden alt ekstremitelere aktarır.',
    anatomicalLocation:
      'Pelvisin arka duvarında, iki kalça kemiği (Os coxae) arasında kama şeklinde, L5’in altında ve koksiksin üstünde yer alır.',
    parts: [
      'Basis ossis sacri (Üst taban) ve Apex ossis sacri (Alt tepe)',
      'Facies pelvica (Ön içbükey yüz) ve Facies dorsalis (Arka dışbükey yüz)',
      'Pars lateralis (Ala ossis sacri)',
    ],
    landmarks: [
      'Promontorium (S1 gövdesinin öne taşan üst kenarı)',
      'Facies auricularis (Sakroiliak eklem yüzü)',
      'Crista sacralis mediana, medialis ve lateralis',
      'Foramina sacralia anteriora ve posteriora, Hiatus sacralis',
    ],
    articulations: [
      { label: 'Vertebrae lumbales — L5 (Art. lumbosacralis)', boneId: 'vertebrae_lumbales' },
      { label: 'Os coxae — Sağ ve Sol (Art. sacroiliaca)', boneId: 'os_coxae' },
      { label: 'Os coccygis (Art. sacrococcygea)', boneId: 'coccyx' },
    ],
    muscleAttachmentsSummary:
      'Ön yüzünden m. piriformis başlar; arka yüzüne m. gluteus maximus, m. erector spinae ve m. multifidus tutunur. Lig. sacrotuberale ve lig. sacrospinale pelvik stabiliteyi sağlar.',
    clinicalRelevance:
      'Sakroiliak eklem disfonksiyonu, gebelik ilişkili pelvik kuşak ağrısı, ankilozan spondilit (sakroiliit) ve piriformis sendromu değerlendirmesinde sakral nutasyon-kontrnutasyon mekaniği kritiktir.',
    lateralityTips: [],
  },
  {
    id: 'coccyx',
    nameTr: 'Kuyruk Kemiği',
    nameLa: 'Os coccygis',
    aliases: ['koksiks', 'kuyruk sokumu', 'coccyx'],
    region: 'spine',
    boneClass: 'düzensiz',
    side: 'unpaired',
    summary:
      'Genellikle 3–5 rudimenter koksigeal omurun birleşmesiyle oluşan omurganın en distal, küçük üçgen kemik parçasıdır.',
    anatomicalLocation:
      'Os sacrum’un apeksinin hemen altında, orta hatta pelvis çıkışının arka sınırında bulunur.',
    parts: [
      'Basis (İlk koksigeal segment — Co1)',
      'Birleşmiş distal koksigeal segmentler ve Apex',
    ],
    landmarks: [
      'Cornua coccygea (Co1’den yukarı uzanan boynuzcuklar)',
      'Rudimenter Processus transversus (Co1)',
    ],
    articulations: [
      { label: 'Os sacrum — Apex (Art. sacrococcygea)', boneId: 'sacrum' },
    ],
    muscleAttachmentsSummary:
      'Pelvik taban kasları (m. levator ani, m. coccygeus), m. gluteus maximus’un alt lifleri ve m. sphincter ani externus için önemli bir tutunma noktasıdır.',
    clinicalRelevance:
      'Kalça üzerine düşme veya doğum sonrası gelişen koksidini (kuyruk sokumu ağrısı) oturma toleransını ciddi şekilde bozar; pelvik taban rehabilitasyonu ve basınç azaltıcı oturma düzenlemeleriyle tedavi edilir.',
    lateralityTips: [],
  },

  // ===================== 3. GÖĞÜS KAFESİ =====================
  {
    id: 'sternum',
    nameTr: 'Göğüs Kemiği',
    nameLa: 'Sternum',
    aliases: ['iman tahtası', 'manubrium', 'ksifoid', 'xiphoid'],
    region: 'thorax',
    boneClass: 'yassı',
    side: 'unpaired',
    summary:
      'Göğüs kafesinin ön orta hattını kapatan, kalp ve büyük damarları koruyan kama biçimli yassı kemiktir.',
    anatomicalLocation:
      'Toraksın ön duvarında, orta hatta (T2–T10 seviyeleri hizasında) deri altında yüzeyel olarak palpe edilir.',
    parts: [
      'Manubrium sterni (Üst geniş parça)',
      'Corpus sterni (Orta uzun gövde)',
      'Processus xiphoideus (Alt uç çıkıntı)',
    ],
    landmarks: [
      'Incisura jugularis (Suprasternal çentik)',
      'Incisura clavicularis (Sternoklaviküler eklem çentiği)',
      'Angulus sterni — Louis açısı (2. kosta hizası, önemli sayım referansı)',
      'Incisurae costales (1–7. kostal kıkırdak çentikleri)',
    ],
    articulations: [
      { label: 'Clavicula — Sağ ve Sol (Art. sternoclavicularis)', boneId: 'clavicula' },
      { label: 'Costae — 1–7. kaburga kıkırdakları (Art. sternocostales)', boneId: 'costae' },
    ],
    muscleAttachmentsSummary:
      'Manubrium’a m. sternocleidomastoideus ve m. sternohyoideus; ön yüze m. pectoralis major; processus xiphoideus’a m. rectus abdominis ve diyaframın sternal lifleri tutunur.',
    clinicalRelevance:
      'Kardiyak cerrahi (median sternotomi) sonrası iyileşme sürecinde üst ekstremite yüklenme önlemleri ve kardiyopulmoner rehabilitasyon planlaması sternum stabilitesine göre yapılır; kostokondrit ve pektus deformiteleri de değerlendirilir.',
    lateralityTips: [],
  },
  {
    id: 'costae',
    nameTr: 'Kaburgalar (1–12. Çift)',
    nameLa: 'Costae',
    aliases: ['kosta', 'kaburga', 'rib', 'ribs', 'göğüs kafesi'],
    region: 'thorax',
    boneClass: 'yassı',
    side: 'paired',
    summary:
      'Göğüs kafesinin yan duvarlarını oluşturan 12 çift kavisli kemiktir; hayati organları korur ve solunum sırasında kova sapı / pompa kolu hareketleriyle göğüs hacmini değiştirir.',
    anatomicalLocation:
      'Arkada torakal omurlardan (T1–T12) başlayıp öne ve aşağı doğru kıvrılarak kıkırdak uzantılarıyla sternum veya üst kostal arkusa bağlanır (11–12. çiftler serbesttir).',
    parts: [
      'Costae verae (Gerçek kaburgalar: 1–7. çiftler, doğrudan sternuma bağlanır)',
      'Costae spuriae (Yalancı kaburgalar: 8–10. çiftler, 7. kıkırdağa bağlanır)',
      'Costae fluctuantes (Yüzen kaburgalar: 11–12. çiftler)',
    ],
    landmarks: [
      'Caput costae ve Collum costae',
      'Tuberculum costae (Torakal transvers çıkıntıyla eklem)',
      'Angulus costae (Arka kıvrım noktası)',
      'Sulcus costae (Alt iç kenarda interkostal damar-sinir oluğu)',
      'Tuberculum musculi scaleni anterioris (1. kostada)',
    ],
    articulations: [
      { label: 'Vertebrae thoracicae (Art. capitis costae ve Art. costotransversaria)', boneId: 'vertebrae_thoracicae' },
      { label: 'Sternum — kıkırdak aracılığıyla 1–7. çiftler', boneId: 'sternum' },
    ],
    muscleAttachmentsSummary:
      'İnterkostal kaslar, diyafram (alt 6 kosta), m. pectoralis minor (3–5), m. serratus anterior (1–8/9), skalen kaslar (1–2) ve karın kasları kaburgalara tutunur.',
    clinicalRelevance:
      'Solunum fizyoterapisinde alt kostal ekspansiyon eğitimi, 1. kosta elevasyonuna bağlı torasik çıkış sendromu (TOS), kosta kırıkları sonrası ağrı kontrolü ve skolyozda kostal gibozite değerlendirmesi temel klinik konulardır.',
    lateralityTips: [
      {
        axis: 'Ön / Arka',
        criterion: 'Caput costae ve tuberculum costae posteriorda (omurga tarafında), düzleşmiş kıkırdak bağlantı ucu anteriorda yer alır.',
      },
      {
        axis: 'Üst / Alt',
        criterion: 'Yuvarlak ve kalın kenar üstte (superior), keskin kenar ve iç yüzündeki sulcus costae altta (inferior) bulunur.',
      },
      {
        axis: 'İç / Dış',
        criterion: 'Dışbükey (konveks) pürüzsüz yüz laterale (dışa), içbükey yüz ve sulcus costae mediale (göğüs boşluğuna) bakar.',
      },
    ],
  },

  // ===================== 4. OMUZ KUŞAĞI =====================
  {
    id: 'clavicula',
    nameTr: 'Köprücük Kemiği',
    nameLa: 'Clavicula',
    aliases: ['klavikula', 'köprücük', 'clavicle', 'collarbone'],
    region: 'shoulder_girdle',
    boneClass: 'uzun',
    side: 'paired',
    summary:
      'Üst ekstremiteyi aksiyel iskelete bağlayan tek kemik köprü olan, yatay konumda “S” harfi biçiminde uzun kemiktir.',
    anatomicalLocation:
      'Göğüs kafesinin ön-üst sınırında, sternumun manubriumu ile skapulanın akromionu arasında yatay olarak uzanır.',
    parts: [
      'Extremitas sternalis (Medial kalın uç)',
      'Corpus claviculae (Medial 2/3 öne konveks, lateral 1/3 öne konkav gövde)',
      'Extremitas acromialis (Lateral yassı uç)',
    ],
    landmarks: [
      'Facies articularis sternalis ve Facies articularis acromialis',
      'Tuberculum conoideum ve Linea trapezoidea (Alt yüz lateralde — korakoklaviküler bağlar)',
      'Sulcus musculi subclavii (Alt yüz ortada)',
      'Impressio ligamenti costoclavicularis (Alt yüz medialde)',
    ],
    articulations: [
      { label: 'Sternum — Manubrium (Art. sternoclavicularis)', boneId: 'sternum' },
      { label: 'Scapula — Acromion (Art. acromioclavicularis)', boneId: 'scapula' },
    ],
    muscleAttachmentsSummary:
      'Medial bölümüne m. sternocleidomastoideus ve m. pectoralis major; lateral bölümüne m. deltoideus ve m. trapezius; alt yüzüne m. subclavius tutunur.',
    clinicalRelevance:
      'İnsan vücudunda en sık kırılan kemiklerden biridir (özellikle orta 1/3 kesimi). Ayrıca kol elevasyonunda posterior rotasyon yaparak skapulohumeral ritme katılır; akromioklaviküler ayrılmalar omuz rehabilitasyonunda sık görülür.',
    lateralityTips: [
      {
        axis: 'İç / Dış (Medial / Lateral)',
        criterion: 'Kalın, dörtgenimsi extremitas sternalis mediale; yassı ve geniş extremitas acromialis laterale bakar.',
      },
      {
        axis: 'Ön / Arka',
        criterion: 'Medial 2/3’lük bölüm öne (anteriora) dışbükey, lateral 1/3’lük bölüm ise öne içbükey kıvrılır.',
      },
      {
        axis: 'Üst / Alt',
        criterion: 'Üst yüz pürüzsüzdür; sulcus musculi subclavii, tuberculum conoideum ve pürüzlü bağ izleri alt (inferior) yüzde yer alır.',
      },
    ],
  },
  {
    id: 'scapula',
    nameTr: 'Kürek Kemiği',
    nameLa: 'Scapula',
    aliases: ['skapula', 'kürek', 'shoulder blade'],
    region: 'shoulder_girdle',
    boneClass: 'yassı',
    side: 'paired',
    summary:
      'Göğüs kafesinin arka-yan yüzünde kayarak omuz eklemine dinamik stabilite ve geniş hareket açıklığı kazandıran üçgen biçimli yassı kemiktir.',
    anatomicalLocation:
      'Toraksın posterolateral duvarında, anatomik pozisyonda yaklaşık 2. ile 7. kaburgalar arasında yer alır.',
    parts: [
      'Facies costalis (Ön yüz — Fossa subscapularis) ve Facies posterior',
      'Margo superior, Margo medialis (Vertebral kenar) ve Margo lateralis',
      'Angulus superior, Angulus inferior ve Angulus lateralis',
    ],
    landmarks: [
      'Spina scapulae ve Acromion (Arka yüzdeki belirgin çıkıntı)',
      'Fossa supraspinata ve Fossa infraspinata',
      'Cavitas glenoidalis (Tuberculum supraglenoidale ve infraglenoidale)',
      'Processus coracoideus (Öne-dışa uzanan kanca çıkıntı)',
      'Incisura scapulae',
    ],
    articulations: [
      { label: 'Humerus — Caput humeri (Art. humeri / Glenohumeral eklem)', boneId: 'humerus' },
      { label: 'Clavicula — Extremitas acromialis (Art. acromioclavicularis)', boneId: 'clavicula' },
      { label: 'Costae — Fonksiyonel skapulotorasik kayma yüzeyi', boneId: 'costae' },
    ],
    muscleAttachmentsSummary:
      'Rotator manşet kasları (m. supraspinatus, m. infraspinatus, m. teres minor, m. subscapularis), m. trapezius, m. serratus anterior, mm. rhomboidei, m. levator scapulae, m. deltoideus, m. pectoralis minor ve m. biceps/triceps brachii tutunur.',
    clinicalRelevance:
      'Skapular diskinezi, kanat skapula (n. thoracicus longus — m. serratus anterior zayıflığı), subakromiyal sıkışma sendromu ve donuk omuz rehabilitasyonunda skapulohumeral ritim analizi merkezi önemdedir.',
    lateralityTips: [
      {
        axis: 'İç / Dış (Medial / Lateral)',
        criterion: 'Cavitas glenoidalis (eklem çukuru) mutlaka laterale (dışa), uzun ve ince margo medialis omurgaya (mediale) bakar.',
      },
      {
        axis: 'Ön / Arka',
        criterion: 'Spina scapulae arka (posterior) yüzde, hafif içbükey fossa subscapularis ve öne uzanan processus coracoideus ön (anterior) taraftadır.',
      },
      {
        axis: 'Üst / Alt',
        criterion: 'Sivri angulus inferior aşağıda (inferior), spina scapulae ve acromion üst (superior) bölümde yer alır.',
      },
    ],
  },

  // ===================== 5. ÜST EKSTREMİTE =====================
  {
    id: 'humerus',
    nameTr: 'Kol Kemiği',
    nameLa: 'Humerus',
    aliases: ['kol', 'üst kol', 'pazu kemiği'],
    region: 'upper_limb',
    boneClass: 'uzun',
    side: 'paired',
    summary:
      'Üst ekstremitenin en uzun ve en büyük kemiğidir; proksimalde omuz eklemini, distalde ise dirsek eklemini oluşturur.',
    anatomicalLocation:
      'Omuz (scapula) ile dirsek (radius ve ulna) arasında, kol (brachium) bölgesinde uzanır.',
    parts: [
      'Extremitas proximalis (Caput, Collum anatomicum, Collum chirurgicum)',
      'Corpus humeri (Gövde)',
      'Extremitas distalis (Condylus humeri)',
    ],
    landmarks: [
      'Tuberculum majus, Tuberculum minus ve Sulcus intertubercularis',
      'Tuberositas deltoidea ve Sulcus nervi radialis (Arka yüzde)',
      'Epicondylus medialis (Sulcus nervi ulnaris) ve Epicondylus lateralis',
      'Capitulum humeri (Lateral) ve Trochlea humeri (Medial)',
      'Fossa olecrani (Arka), Fossa coronoidea ve Fossa radialis (Ön)',
    ],
    articulations: [
      { label: 'Scapula — Cavitas glenoidalis (Art. humeri)', boneId: 'scapula' },
      { label: 'Ulna — Incisura trochlearis (Art. humeroulnaris)', boneId: 'ulna' },
      { label: 'Radius — Caput radii (Art. humeroradialis)', boneId: 'radius' },
    ],
    muscleAttachmentsSummary:
      'Tuberculum majus’a rotator manşet dış rotatörleri/abduktörü, tuberculum minus’a m. subscapularis, tuberositas deltoidea’ya m. deltoideus, epikondillere önkol fleksör (medial) ve ekstansör (lateral) kas grupları tutunur.',
    clinicalRelevance:
      'Collum chirurgicum kırıklarında n. axillaris, diafiz kırıklarında n. radialis (düşük el), medial epikondil çevresinde n. ulnaris risk altındadır. Lateral epikondilit (tenisçi dirseği) ve medial epikondilit (golfçü dirseği) sık FTR tanılarıdır.',
    lateralityTips: [
      {
        axis: 'Üst / Alt (Proksimal / Distal)',
        criterion: 'Yarım küre biçimli Caput humeri proksimalde (üstte), yassılaşmış kondil ve epikondiller distalde (altta) bulunur.',
      },
      {
        axis: 'İç / Dış (Medial / Lateral)',
        criterion: 'Caput humeri ve daha belirgin olan epicondylus medialis mediale (içe) bakar; tuberculum majus laterale yönelir.',
      },
      {
        axis: 'Ön / Arka',
        criterion: 'Derin Fossa olecrani distalde arkaya (posteriora), sulcus intertubercularis ve fossa coronoidea öne (anteriora) bakar.',
      },
    ],
  },
  {
    id: 'radius',
    nameTr: 'Döner Kemik (Önkol Dış Kemiği)',
    nameLa: 'Radius',
    aliases: ['önkol', 'radyus'],
    region: 'upper_limb',
    boneClass: 'uzun',
    side: 'paired',
    summary:
      'Önkolun lateral (başparmak tarafı) kemiğidir; ulna çevresinde dönerek önkolun pronasyon ve supinasyon hareketlerini gerçekleştirir ve el bileği ekleminin ana yük taşıyıcısıdır.',
    anatomicalLocation:
      'Anatomik pozisyonda önkolun lateral tarafında, humerusun capitulumu ile proksimal el bileği kemikleri (scaphoideum ve lunatum) arasında yer alır.',
    parts: [
      'Extremitas proximalis (Caput radii, Collum radii)',
      'Corpus radii (Keskin margo interosseus ile)',
      'Extremitas distalis (Genişlemiş bilek ucu)',
    ],
    landmarks: [
      'Caput radii ve Circumferentia articularis',
      'Tuberositas radii (Biceps brachii tutunma çıkıntısı)',
      'Processus styloideus radii (Lateralde, ulnaya göre daha distale uzanır)',
      'Tuberculum dorsale — Lister tüberkülü (Arka yüzde)',
      'Incisura ulnaris ve Facies articularis carpalis',
    ],
    articulations: [
      { label: 'Humerus — Capitulum humeri (Art. humeroradialis)', boneId: 'humerus' },
      { label: 'Ulna (Art. radioulnaris proximalis ve distalis)', boneId: 'ulna' },
      { label: 'Ossa carpi — Scaphoideum ve Lunatum (Art. radiocarpalis)', boneId: 'ossa_carpi' },
    ],
    muscleAttachmentsSummary:
      'Tuberositas radii’ye m. biceps brachii, proksimal gövdeye m. supinator, orta lateral yüze m. pronator teres, distal ön yüze m. pronator quadratus ve processus styloideus’a m. brachioradialis tutunur.',
    clinicalRelevance:
      'Açık el üzerine düşmelerde distal radius kırıkları (Colles, Smith) en sık ortopedik kırıklardandır; alçı sonrası el bileği ekstansiyonu, supinasyon kısıtlılığı ve CRPS (kompleks bölgesel ağrı sendromu) takibi FTR’de kritiktir.',
    lateralityTips: [
      {
        axis: 'Üst / Alt (Proksimal / Distal)',
        criterion: 'Silindirik, küçük Caput radii proksimalde (üstte); geniş ve yassı distal uç bilekte (altta) yer alır.',
      },
      {
        axis: 'İç / Dış (Medial / Lateral)',
        criterion: 'Keskin margo interosseus ve distaldeki incisura ulnaris mediale (ulnaya), processus styloideus radii laterale (dışa) bakar.',
      },
      {
        axis: 'Ön / Arka',
        criterion: 'Distal uçtaki pürüzsüz içbükey yüz öne (anteriora), Lister tüberkülü ve tendon olukları arkaya (posteriora) bakar.',
      },
    ],
  },
  {
    id: 'ulna',
    nameTr: 'Dirsek Kemiği (Önkol İç Kemiği)',
    nameLa: 'Ulna',
    aliases: ['önkol', 'dirsek', 'olekranon'],
    region: 'upper_limb',
    boneClass: 'uzun',
    side: 'paired',
    summary:
      'Önkolun medial (serçe parmak tarafı) stabilizatör kemiğidir; proksimalde humerusun trokleasını kavrayarak dirsek menteşe eklemini oluşturur.',
    anatomicalLocation:
      'Anatomik pozisyonda önkolun medial tarafında, humerus ile distal radioulnar eklem arasında uzanır; el bileği kemikleriyle doğrudan temas etmez (arada TFCC eklem diski bulunur).',
    parts: [
      'Extremitas proximalis (Kancalı kalın dirsek ucu)',
      'Corpus ulnae (Distale doğru incelen gövde)',
      'Extremitas distalis (Küçük yuvarlak Caput ulnae)',
    ],
    landmarks: [
      'Olecranon (Dirsek çıkıntısı) ve Processus coronoideus',
      'Incisura trochlearis (Yarım ay biçimli eklem çentiği)',
      'Incisura radialis (Proksimal lateral yüzde)',
      'Tuberositas ulnae ve Margo interosseus',
      'Caput ulnae ve Processus styloideus ulnae (Posteromedialde)',
    ],
    articulations: [
      { label: 'Humerus — Trochlea humeri (Art. humeroulnaris)', boneId: 'humerus' },
      { label: 'Radius (Art. radioulnaris proximalis ve distalis)', boneId: 'radius' },
    ],
    muscleAttachmentsSummary:
      'Olecranon’a m. triceps brachii, tuberositas ulnae’ye m. brachialis, ön yüze m. flexor digitorum profundus ve m. pronator quadratus, arka kenara önkol fleksör/ekstansör aponörozları tutunur.',
    clinicalRelevance:
      'Olekranon kırıkları ve dirsek çıkıkları sonrası ekstansiyon kaybı sık görülür; ayrıca olekranon bursiti ve kübital tünelde ulnar sinir sıkışması üst ekstremite rehabilitasyonunda önemlidir.',
    lateralityTips: [
      {
        axis: 'Üst / Alt (Proksimal / Distal)',
        criterion: 'Geniş olecranon ve kanca biçimli incisura trochlearis proksimalde (üstte), küçük yuvarlak caput ulnae distalde (altta) yer alır.',
      },
      {
        axis: 'Ön / Arka',
        criterion: 'Incisura trochlearis’in açıklığı ve processus coronoideus öne (anteriora), olecranon’un düz sırtı arkaya (posteriora) bakar.',
      },
      {
        axis: 'İç / Dış (Medial / Lateral)',
        criterion: 'Proksimaldeki incisura radialis ve keskin margo interosseus laterale (radiusa) bakar.',
      },
    ],
  },
  {
    id: 'ossa_carpi',
    nameTr: 'El Bileği Kemikleri',
    nameLa: 'Ossa carpi',
    aliases: ['karpal', 'bilek', 'scaphoideum', 'lunatum', 'pisiforme', 'carpal', 'karpal tünel'],
    region: 'upper_limb',
    boneClass: 'kısa',
    side: 'paired',
    summary:
      'Proksimal ve distal iki sıra halinde dizilmiş 8 küçük kısa kemikten oluşur; el bileğine çok yönlü hareketlilik ve avuç içi kavrama kuvveti aktarımı sağlar.',
    anatomicalLocation:
      'Distal radius/ulna ile el tarağı kemikleri (Ossa metacarpi) arasında, el bileği (carpus) bölgesinde yer alır.',
    parts: [
      'Proksimal sıra (lateralden mediale): Os scaphoideum, Os lunatum, Os triquetrum, Os pisiforme',
      'Distal sıra (lateralden mediale): Os trapezium, Os trapezoideum, Os capitatum, Os hamatum',
    ],
    landmarks: [
      'Tuberculum ossis scaphoidei ve Tuberculum ossis trapezii (Lateral karpal tünel sınırı)',
      'Os pisiforme ve Hamulus ossis hamati (Medial karpal tünel sınırı)',
      'Sulcus carpi (Retinaculum flexorum ile Canalis carpi’yi oluşturur)',
    ],
    articulations: [
      { label: 'Radius — Facies articularis carpalis (Art. radiocarpalis)', boneId: 'radius' },
      { label: 'Ossa metacarpi (Art. carpometacarpales)', boneId: 'ossa_metacarpi' },
    ],
    muscleAttachmentsSummary:
      'M. flexor carpi ulnaris os pisiforme’ye tutunur; tenar ve hipotenar kaslar ile retinaculum flexorum karpal kemik tüberküllerine ve hamulus’a yapışır.',
    clinicalRelevance:
      'Os scaphoideum kırıkları (en sık kırılan karpal kemik, anatomik enfiye çukuru hassasiyeti ve avasküler nekroz riski), lunat çıkığı ve canalis carpi içinde n. medianus sıkışması (Karpal Tünel Sendromu) temel klinik tablolardır.',
    lateralityTips: [
      {
        axis: 'Ön / Arka (Palmar / Dorsal)',
        criterion: 'İçbükey sulcus carpi, os pisiforme ve hamulus ossis hamati palmar (anterior) yüzde; dışbükey pürüzsüz yüzey dorsal (posterior) taraftadır.',
      },
      {
        axis: 'İç / Dış (Lateral / Medial)',
        criterion: 'Scaphoideum ve trapezium lateralde (başparmak tarafında), pisiforme ve hamatum medialde (serçe parmak tarafında) konumlanır.',
      },
      {
        axis: 'Proksimal / Distal',
        criterion: 'Radius ile eklemleşen dışbükey proksimal ark üstte (proksimalde), metakarplarla eklemleşen distal sıra altta (distalde) yer alır.',
      },
    ],
  },
  {
    id: 'ossa_metacarpi',
    nameTr: 'El Tarağı Kemikleri (I–V)',
    nameLa: 'Ossa metacarpi',
    aliases: ['metakarp', 'el tarağı', 'avuç', 'metacarpal'],
    region: 'upper_limb',
    boneClass: 'uzun',
    side: 'paired',
    summary:
      'Avuç içinin kemik iskeletini oluşturan, başparmaktan serçe parmağa doğru I’den V’e numaralandırılan 5 küçük uzun kemiktir.',
    anatomicalLocation:
      'El bileğinin distal karpal sırası ile el parmaklarının proksimal falanksları arasında yer alır.',
    parts: [
      'Basis ossis metacarpi (Proksimal taban)',
      'Corpus ossis metacarpi (Öne hafif içbükey gövde)',
      'Caput ossis metacarpi (Distal eklem başı — yumruk çıkıntıları)',
    ],
    landmarks: [
      '1. metakarpın eyer (sellar) eklem yüzeyi (başparmak oppozisyonu)',
      '3. metakarp tabanındaki Processus styloideus',
      'Distal eklem başları (Metakarpofalangeal eklem)',
    ],
    articulations: [
      { label: 'Ossa carpi — Distal sıra (Art. carpometacarpales)', boneId: 'ossa_carpi' },
      { label: 'Phalanges manus — Proksimal falankslar (Art. metacarpophalangeales)', boneId: 'phalanges_manus' },
    ],
    muscleAttachmentsSummary:
      'Mm. interossei dorsales ve palmares metakarp gövdeleri arasından başlar; bilek fleksör ve ekstansörleri (FCR, ECRL, ECRB, ECU) metakarp tabanlarına tutunur.',
    clinicalRelevance:
      '5. metakarp boyun kırığı (boksör kırığı), 1. metakarp taban kırığı (Bennett kırığı) ve 1. KMK eklem osteoartriti (rizartroz) el rehabilitasyonunda sık karşılaşılan durumlardır.',
    lateralityTips: [
      {
        axis: 'Proksimal / Distal',
        criterion: 'Düzensiz eklem yüzlü basis proksimalde (bilek tarafında), yuvarlak caput distalde (parmak tarafında) yer alır.',
      },
      {
        axis: 'Ön / Arka (Palmar / Dorsal)',
        criterion: 'Gövde palmar yüze doğru hafif içbükeydir; dorsal yüzde ekstansör tendonlara bakan düz üçgen alan vardır.',
      },
      {
        axis: 'İç / Dış (Lateral / Medial)',
        criterion: 'Kısa ve kalın 1. metakarp lateralde (başparmak tarafında), en ince 5. metakarp medialde yer alır.',
      },
    ],
  },
  {
    id: 'phalanges_manus',
    nameTr: 'El Parmak Kemikleri',
    nameLa: 'Phalanges manus',
    aliases: ['falanks', 'parmak', 'el parmağı', 'phalanges'],
    region: 'upper_limb',
    boneClass: 'uzun',
    side: 'paired',
    summary:
      'Elin ince kavrama, çimdikleme ve manipülasyon fonksiyonlarını sağlayan 14 küçük uzun kemiktir (başparmakta 2, diğer 4 parmakta 3’er falanks).',
    anatomicalLocation:
      'El tarağı kemiklerinin (Ossa metacarpi) distalinde, elin en uç segmentlerini oluşturur.',
    parts: [
      'Phalanx proximalis (1–5. parmaklar)',
      'Phalanx media (2–5. parmaklar; başparmakta yoktur)',
      'Phalanx distalis (1–5. parmaklar)',
    ],
    landmarks: [
      'Basis phalangis (Proksimal eklem tabanı)',
      'Corpus phalangis ve Trochlea phalangis (İnterfalangeal menteşe başı)',
      'Tuberositas phalangis distalis (Tırnak yatağı desteği)',
    ],
    articulations: [
      { label: 'Ossa metacarpi (Art. metacarpophalangeales — MKF)', boneId: 'ossa_metacarpi' },
    ],
    muscleAttachmentsSummary:
      'M. flexor digitorum superficialis orta falankslara, m. flexor digitorum profundus distal falankslara, ekstansör mekanizma ve lumbrikal/interosseöz kaslar dorsal aponöroz aracılığıyla orta ve distal falankslara tutunur.',
    clinicalRelevance:
      'Fleksör/ekstansör tendon yaralanmaları (çekiç parmak, kuğu boynu ve düğme iliği deformiteleri), romatoid artrit eklem deformiteleri ve tetik parmak el terapisinin temel konularıdır.',
    lateralityTips: [
      {
        axis: 'Proksimal / Distal',
        criterion: 'Geniş basis proksimalde; trochlea veya tuberositas phalangis distalis distalde bulunur.',
      },
      {
        axis: 'Ön / Arka (Palmar / Dorsal)',
        criterion: 'Gövdenin palmar yüzü düz/hafif içbükey, dorsal yüzü ise enine dışbükeydir.',
      },
      {
        axis: 'İç / Dış (Lateral / Medial)',
        criterion: 'İki falankslı kalın başparmak (1. parmak) lateralde, en kısa 5. parmak medialde konumlanır.',
      },
    ],
  },

  // ===================== 6. PELVİS =====================
  {
    id: 'os_coxae',
    nameTr: 'Kalça Kemiği',
    nameLa: 'Os coxae',
    aliases: ['koksa', 'pelvis', 'ilium', 'ischium', 'pubis', 'asetabulum', 'leğen kemiği', 'hip bone'],
    region: 'pelvis',
    boneClass: 'düzensiz',
    side: 'paired',
    summary:
      'Ergenlik döneminde acetabulum merkezinde kaynaşan ilium, ischium ve pubis kemiklerinden oluşan geniş ve düzensiz çift kemiktir; sakrumla birlikte pelvik halkayı oluşturur.',
    anatomicalLocation:
      'Gövdenin alt bölümünde, arkada Os sacrum, önde karşı tarafın pubis kemiği (Symphysis pubica) ve yanlarda femur başı ile eklem yapar.',
    parts: [
      'Os ilium (Üst yelpaze biçimli bölüm)',
      'Os ischii (Arka-alt oturma bölümü)',
      'Os pubis (Ön-alt bölüm)',
    ],
    landmarks: [
      'Acetabulum (Facies lunata — kalça eklemi yuvası)',
      'Crista iliaca, SIAS (Spina iliaca anterior superior) ve SIPS',
      'Tuber ischiadicum (Oturma çıkıntısı) ve Spina ischiadica',
      'Foramen obturatum, Incisura ischiadica major ve minor',
      'Facies auricularis (Sakroiliak eklem) ve Facies symphysialis',
    ],
    articulations: [
      { label: 'Os sacrum (Art. sacroiliaca)', boneId: 'sacrum' },
      { label: 'Femur — Caput femoris (Art. coxae / Kalça eklemi)', boneId: 'femur' },
      { label: 'Karşı Os coxae (Symphysis pubica)' },
    ],
    muscleAttachmentsSummary:
      'Gluteal kaslar ilium dış yüzünden, m. iliacus fossa iliaca’dan, hamstring kasları tuber ischiadicum’dan, kalça adduktörleri pubis-iskiyum kolundan, m. rectus femoris SIAI’den ve m. sartorius ile TFL SIAS’tan başlar.',
    clinicalRelevance:
      'Pelvik tilt (anterior/posterior pelvik eğim), bacak boyu eşitsizliği değerlendirmesi (SIAS–medial malleol ölçümü), kalça displazisi, femoroasetabüler sıkışma (FAI) ve osteitis pubis FTR pratiğinde temel değerlendirme alanlarıdır.',
    lateralityTips: [
      {
        axis: 'İç / Dış (Medial / Lateral)',
        criterion: 'Derin eklem çukuru olan Acetabulum mutlaka laterale (dışa), pürüzsüz fossa iliaca ve facies auricularis mediale bakar.',
      },
      {
        axis: 'Üst / Alt',
        criterion: 'Geniş ilium kanadı (Ala ossis ilii) üstte (superior), foramen obturatum ve tuber ischiadicum altta (inferior) yer alır.',
      },
      {
        axis: 'Ön / Arka',
        criterion: 'İnce pubis kolu ve facies symphysialis önde (anterior); kalın tuber ischiadicum ve derin incisura ischiadica major arkada (posterior) bulunur.',
      },
    ],
  },

  // ===================== 7. ALT EKSTREMİTE =====================
  {
    id: 'femur',
    nameTr: 'Uyluk Kemiği',
    nameLa: 'Femur',
    aliases: ['uyluk', 'os femoris', 'thigh bone'],
    region: 'lower_limb',
    boneClass: 'uzun',
    side: 'paired',
    summary:
      'İnsan vücudunun en uzun, en ağır ve mekanik olarak en güçlü kemiğidir; pelvisten gelen vücut ağırlığını dize ve tibiaya aktarır.',
    anatomicalLocation:
      'Kalça eklemi (acetabulum) ile diz eklemi (tibia ve patella) arasında, uyluk bölgesinde hafifçe aşağı-içe eğimli (bikondiler açı) olarak uzanır.',
    parts: [
      'Extremitas proximalis (Caput femoris, Collum femoris, Trochanterler)',
      'Corpus femoris (Öne hafif konveks gövde)',
      'Extremitas distalis (Condylus medialis ve lateralis)',
    ],
    landmarks: [
      'Caput femoris (Fovea capitis femoris) ve Collum femoris',
      'Trochanter major ve Trochanter minor',
      'Linea intertrochanterica (Ön) ve Crista intertrochanterica (Arka)',
      'Linea aspera ve Tuberositas glutea (Arka yüzde)',
      'Facies patellaris (Ön) ve Fossa intercondylaris (Arka)',
      'Epicondylus medialis (Tuberculum adductorium) ve Epicondylus lateralis',
    ],
    articulations: [
      { label: 'Os coxae — Acetabulum (Art. coxae)', boneId: 'os_coxae' },
      { label: 'Patella (Art. patellofemoralis)', boneId: 'patella' },
      { label: 'Tibia — Kondiller (Art. tibiofemoralis)', boneId: 'tibia' },
    ],
    muscleAttachmentsSummary:
      'Trochanter major’a kalça abduktörleri (m. gluteus medius/minimus) ve derin dış rotatörler; trochanter minor’a m. iliopsoas; linea aspera’ya kalça adduktörleri ve m. biceps femoris kısa başı; ön gövdeye m. vastus intermedius; arka kondillere m. gastrocnemius tutunur.',
    clinicalRelevance:
      'Yaşlılarda femur boyun ve intertrokanterik kırıklar (total/parsiyel kalça artroplastisi sonrası FTR), kalça osteoartriti, koksa vara/valga ve femoral anteversiyon açısı yürüyüş biyomekaniğini doğrudan belirler.',
    lateralityTips: [
      {
        axis: 'Üst / Alt (Proksimal / Distal)',
        criterion: 'Küre biçimli Caput femoris proksimalde (üstte), iki geniş kondil distalde (altta) yer alır.',
      },
      {
        axis: 'İç / Dış (Medial / Lateral)',
        criterion: 'Caput femoris mediale (kalçaya doğru içe), büyük Trochanter major ise laterale (dışa) bakar.',
      },
      {
        axis: 'Ön / Arka',
        criterion: 'Gövde öne hafif dışbükey ve pürüzsüzdür; keskin Linea aspera, trochanter minor’un arka çıkıntısı ve derin Fossa intercondylaris arkada (posteriorda) bulunur.',
      },
    ],
  },
  {
    id: 'patella',
    nameTr: 'Diz Kapağı Kemiği',
    nameLa: 'Patella',
    aliases: ['diz kapağı', 'kneecap', 'patellofemoral'],
    region: 'lower_limb',
    boneClass: 'sesamoid',
    side: 'paired',
    summary:
      'Vücudun en büyük sesamoid kemiğidir; m. quadriceps femoris tendonu içinde yer alarak diz ekstansiyonunun kaldıraç kolunu (moment kolunu) belirgin şekilde artırır.',
    anatomicalLocation:
      'Diz ekleminin önünde, femurun distal facies patellaris’i üzerinde deri altında yüzeyel olarak bulunur.',
    parts: [
      'Basis patellae (Üst geniş taban)',
      'Apex patellae (Alt sivri uç)',
      'Facies anterior (Ön pürüzlü yüz) ve Facies articularis (Arka eklem yüzü)',
    ],
    landmarks: [
      'Arka yüzdeki dikey eklem sırtı (Crista)',
      'Geniş lateral eklem faseti ve daha dar medial eklem faseti',
    ],
    articulations: [
      { label: 'Femur — Facies patellaris (Art. patellofemoralis)', boneId: 'femur' },
    ],
    muscleAttachmentsSummary:
      'Üst ve yan kenarlarına m. quadriceps femoris tendonu (vastus medialis obliquus lateral kaymayı dengeler), apeksine ise tuberositas tibiae’ye uzanan lig. patellae tutunur.',
    clinicalRelevance:
      'Patellofemoral ağrı sendromu (PFAS), patellar kondromalazi, lateral patellar instabilite/çıkık ve patellar tendinopati (zıplayıcı dizi) FTR’de Q açısı ve kuadriseps-kalça abduktör kuvvet dengesiyle ele alınır.',
    lateralityTips: [
      {
        axis: 'Üst / Alt',
        criterion: 'Geniş basis patellae üstte (superior), sivri apex patellae aşağıda (inferior) konumlanır.',
      },
      {
        axis: 'Ön / Arka',
        criterion: 'Pürüzlü, hafif dışbükey yüz önde (anterior); pürüzsüz kıkırdak kaplı eklem yüzü arkada (posterior) yer alır.',
      },
      {
        axis: 'İç / Dış (Medial / Lateral)',
        criterion: 'Arka yüz aşağı bakacak şekilde düz bir zemine bırakıldığında, daha geniş ve derin olan lateral faset tarafına doğru devrilir (devrildiği yön kemiğin tarafını verir).',
      },
    ],
  },
  {
    id: 'tibia',
    nameTr: 'Kaval Kemiği',
    nameLa: 'Tibia',
    aliases: ['kaval', 'shinbone', 'bacak iç kemiği'],
    region: 'lower_limb',
    boneClass: 'uzun',
    side: 'paired',
    summary:
      'Bacağın medial ve ana yük taşıyıcı uzun kemiğidir; vücut ağırlığını femurdan ayak bileğindeki talusa doğrudan iletir.',
    anatomicalLocation:
      'Alt ekstremitede diz ile ayak bileği arasında, fibulanın medialinde ve ön-iç yüzü deri altında doğrudan palpe edilebilecek konumda uzanır.',
    parts: [
      'Extremitas proximalis (Tibial plato — Condylus medialis ve lateralis)',
      'Corpus tibiae (Üçgen kesitli gövde)',
      'Extremitas distalis (Ayak bileği çatalının tavanı ve medial malleol)',
    ],
    landmarks: [
      'Eminentia intercondylaris (Area intercondylaris anterior/posterior — çapraz bağlar)',
      'Tuberositas tibiae (Lig. patellae tutunma çıkıntısı)',
      'Gerdy tüberkülü (Tractus iliotibialis tutunması, anterolateral)',
      'Margo anterior (Keskin ön kenar) ve Linea musculi solei (Arka yüz)',
      'Malleolus medialis ve Incisura fibularis',
    ],
    articulations: [
      { label: 'Femur — Kondiller (Art. tibiofemoralis)', boneId: 'femur' },
      { label: 'Fibula (Art. tibiofibularis proximalis ve Syndesmosis tibiofibularis)', boneId: 'fibula' },
      { label: 'Ossa tarsi — Talus (Art. talocruralis)', boneId: 'ossa_tarsi' },
    ],
    muscleAttachmentsSummary:
      'Tuberositas tibiae’ye lig. patellae, proksimal mediale pes anserinus kasları (sartorius, gracilis, semitendinosus), lateral yüze m. tibialis anterior, arka yüze m. popliteus, m. soleus ve m. tibialis posterior tutunur.',
    clinicalRelevance:
      'Ön/arka çapraz bağ ve menisküs yaralanmaları, diz osteoartriti (medial kompartman yüklenmesi), tibial plato kırıkları, koşucularda medial tibial stres sendromu (shin splints) ve Osgood-Schlatter hastalığı sık görülür.',
    lateralityTips: [
      {
        axis: 'Üst / Alt (Proksimal / Distal)',
        criterion: 'Geniş tibial plato (kondiller) proksimalde (üstte), daha dar uç ve malleolus medialis distalde (altta) yer alır.',
      },
      {
        axis: 'Ön / Arka',
        criterion: 'Belirgin Tuberositas tibiae ve keskin Margo anterior önde (anterior), eğik linea musculi solei arkada (posterior) bulunur.',
      },
      {
        axis: 'İç / Dış (Medial / Lateral)',
        criterion: 'Distaldeki Malleolus medialis mediale (içe), keskin margo interosseus ve incisura fibularis laterale (dışa) bakar.',
      },
    ],
  },
  {
    id: 'fibula',
    nameTr: 'Kamış Kemiği',
    nameLa: 'Fibula',
    aliases: ['kamış', 'bacak dış kemiği', 'malleol'],
    region: 'lower_limb',
    boneClass: 'uzun',
    side: 'paired',
    summary:
      'Bacağın lateralinde yer alan ince uzun kemiktir; doğrudan diz eklemine katılmaz ve ağırlık taşıma oranı düşüktür, ancak kas tutunması ve ayak bileği lateral stabilitesi için vazgeçilmezdir.',
    anatomicalLocation:
      'Bacağın posterolateral bölümünde, tibianın lateral kondilinin altından başlayıp ayak bileği dış çıkıntısına (malleolus lateralis) kadar uzanır.',
    parts: [
      'Caput fibulae ve Collum fibulae (Proksimal uç)',
      'Corpus fibulae (İnce gövde)',
      'Malleolus lateralis (Distal uç)',
    ],
    landmarks: [
      'Apex capitis fibulae (Proksimal sivri uç)',
      'Collum fibulae (N. fibularis communis’in yüzeyel geçiş bölgesi)',
      'Malleolus lateralis (Medial malleolden daha distale ve posteriora uzanır)',
      'Fossa malleoli lateralis (Malleolun iç-arka yüzündeki çukur)',
    ],
    articulations: [
      { label: 'Tibia (Art. tibiofibularis proximalis ve Syndesmosis tibiofibularis)', boneId: 'tibia' },
      { label: 'Ossa tarsi — Talus (Art. talocruralis lateral yüzü)', boneId: 'ossa_tarsi' },
    ],
    muscleAttachmentsSummary:
      'Caput fibulae’ye m. biceps femoris ve lig. collaterale fibulare; lateral gövdeye m. fibularis (peroneus) longus ve brevis; ön ve arka yüzlere ayak bileği/parmak ekstansör ve fleksör kasları tutunur.',
    clinicalRelevance:
      'Collum fibulae çevresi yaralanmalar veya sıkı alçı/pozisyonlama n. fibularis communis felcine (düşük ayak) yol açabilir. Lateral malleol kırıkları ve yüksek ayak bileği (sindezmoz) burkulmaları yürüme rehabilitasyonunda kritik öneme sahiptir.',
    lateralityTips: [
      {
        axis: 'Üst / Alt (Proksimal / Distal)',
        criterion: 'Yuvarlak-topuz biçimli Caput fibulae proksimalde (üstte), üçgen-yassı Malleolus lateralis distalde (altta) yer alır.',
      },
      {
        axis: 'İç / Dış (Medial / Lateral)',
        criterion: 'Malleolus lateralis üzerindeki üçgen eklem yüzü (Facies articularis) mediale (talusa) bakar.',
      },
      {
        axis: 'Ön / Arka',
        criterion: 'Malleolus lateralis iç yüzündeki derin Fossa malleoli lateralis, eklem yüzünün arkasında (posterior ve inferiorunda) yer alır.',
      },
    ],
  },
  {
    id: 'ossa_tarsi',
    nameTr: 'Ayak Bileği Kemikleri',
    nameLa: 'Ossa tarsi',
    aliases: ['tarsal', 'talus', 'calcaneus', 'kalkaneus', 'topuk', 'naviküler', 'kuboid', 'tarsus'],
    region: 'lower_limb',
    boneClass: 'kısa',
    side: 'paired',
    summary:
      'Ayak bileği ve arka-orta ayağı oluşturan 7 sağlam kısa kemiktir; yürüme ve koşmada şok emilimi, ağırlık aktarımı ve zemin uyumunu sağlar.',
    anatomicalLocation:
      'Tibia/fibula alt ucu ile ayak tarağı kemikleri (Ossa metatarsi) arasında, arka ayak (hindfoot) ve orta ayak (midfoot) bölümünde yer alır.',
    parts: [
      'Arka ayak: Talus (Aşık kemiği) ve Calcaneus (Topuk kemiği)',
      'Orta ayak: Os naviculare, Os cuboideum, Ossa cuneiformia (mediale, intermedium, laterale)',
    ],
    landmarks: [
      'Trochlea tali (Art. talocruralis eklem makarası)',
      'Tuber calcanei (Aşil tendonu tutunması) ve Sustentaculum tali (Medial destek)',
      'Tuberositas ossis navicularis (Medial uzunlamasına ark kilit taşı)',
      'Sinus tarsi (Talus ve calcaneus arası lateral oluk)',
    ],
    articulations: [
      { label: 'Tibia ve Fibula — Talus aracılığıyla (Art. talocruralis)', boneId: 'tibia' },
      { label: 'Fibula — Malleolus lateralis', boneId: 'fibula' },
      { label: 'Ossa metatarsi (Art. tarsometatarsales — Lisfranc eklemi)', boneId: 'ossa_metatarsi' },
    ],
    muscleAttachmentsSummary:
      'Talusa hiçbir kas tutunmaz. Calcaneus’a tendo calcaneus (Aşil — m. triceps surae) ve plantar fasya; os naviculare’ye m. tibialis posterior; os cuneiforme mediale’ye m. tibialis anterior tutunur.',
    clinicalRelevance:
      'Lateral ayak bileği burkulmaları, plantar fasiit / kalkaneal epin, Aşil tendinopatisi, pes planus (naviküler düşme) ve pes cavus değerlendirmesinde subtalar eklem ve medial ark biyomekaniği temeldir.',
    lateralityTips: [
      {
        axis: 'Üst / Alt (Dorsal / Plantar)',
        criterion: 'Trochlea tali üstte (dorsal), büyük tuber calcanei ve konkav ayak tabanı kubbesi altta (plantar) yer alır.',
      },
      {
        axis: 'Ön / Arka',
        criterion: 'Calcaneus arkada (posterior), kuneiform kemikler ve küboid önde (anterior) bulunur.',
      },
      {
        axis: 'İç / Dış (Medial / Lateral)',
        criterion: 'Sustentaculum tali, os naviculare ve yüksek ark mediale; os cuboideum ve sinus tarsi laterale bakar.',
      },
    ],
  },
  {
    id: 'ossa_metatarsi',
    nameTr: 'Ayak Tarağı Kemikleri (I–V)',
    nameLa: 'Ossa metatarsi',
    aliases: ['metatars', 'ayak tarağı', 'tarak kemiği', 'metatarsal'],
    region: 'lower_limb',
    boneClass: 'uzun',
    side: 'paired',
    summary:
      'Ayak kemerlerinin ön desteğini oluşturan ve itme (push-off) fazında yükü aktaran 5 uzun kemiktir.',
    anatomicalLocation:
      'Orta ayak tarsal kemikleri (kuneiformlar ve küboid) ile ayak parmaklarının proksimal falanksları arasında uzanır.',
    parts: [
      'Basis ossis metatarsi (Proksimal taban)',
      'Corpus ossis metatarsi (Gövde)',
      'Caput ossis metatarsi (Distal baş — ön ayak yük noktaları)',
    ],
    landmarks: [
      '1. metatars (En kısa ve en kalın, altında iki sesamoid kemik bulunur)',
      '2. metatars (En uzun, proksimalde kuneiformlar arasına kilitlenir)',
      'Tuberositas ossis metatarsi quinti (5. metatars tabanındaki lateral çıkıntı)',
    ],
    articulations: [
      { label: 'Ossa tarsi (Art. tarsometatarsales — Lisfranc)', boneId: 'ossa_tarsi' },
      { label: 'Phalanges pedis — Proksimal falankslar (Art. metatarsophalangeales)', boneId: 'phalanges_pedis' },
    ],
    muscleAttachmentsSummary:
      '5. metatars tüberositasına m. fibularis brevis, 1. metatars tabanına m. fibularis longus ve m. tibialis anterior; gövdeler arasına mm. interossei dorsales ve plantares tutunur.',
    clinicalRelevance:
      '2. ve 3. metatars stres kırıkları (yürüyüş kırığı), 5. metatars taban kırıkları (Jones/avulsiyon), metatarsalji ve halluks valgus deformitesi yürüyüş analizi ve tabanlık/egzersiz planlamasında önemlidir.',
    lateralityTips: [
      {
        axis: 'Proksimal / Distal',
        criterion: 'Köşeli basis proksimalde (ayak bileği tarafında), yuvarlak caput distalde (parmak tarafında) bulunur.',
      },
      {
        axis: 'Üst / Alt (Dorsal / Plantar)',
        criterion: 'Gövde dorsale hafif dışbükey, plantar yüze hafif içbükeydir.',
      },
      {
        axis: 'İç / Dış (Medial / Lateral)',
        criterion: 'Kalın 1. metatars medialde (başparmak tarafında), belirgin tuberositas taşıyan 5. metatars lateralde yer alır.',
      },
    ],
  },
  {
    id: 'phalanges_pedis',
    nameTr: 'Ayak Parmak Kemikleri',
    nameLa: 'Phalanges pedis',
    aliases: ['ayak parmağı', 'halluks', 'falanks', 'toe'],
    region: 'lower_limb',
    boneClass: 'uzun',
    side: 'paired',
    summary:
      'Yürümenin terminal duruş ve itme fazında denge ile itiş kuvveti sağlayan 14 kısa uzun kemiktir (başparmakta 2, diğer 4 parmakta 3’er falanks).',
    anatomicalLocation:
      'Ayak tarağı kemiklerinin (Ossa metatarsi) distalinde, ön ayağın en uç bölümünde yer alır.',
    parts: [
      'Phalanx proximalis (1–5. parmaklar)',
      'Phalanx media (2–5. parmaklar; başparmakta yoktur)',
      'Phalanx distalis (1–5. parmaklar)',
    ],
    landmarks: [
      'Basis phalangis, Corpus phalangis ve Caput phalangis',
      'Kalın ve geniş 1. parmak (Hallux) falanksları',
      'Tuberositas phalangis distalis',
    ],
    articulations: [
      { label: 'Ossa metatarsi (Art. metatarsophalangeales — MTF)', boneId: 'ossa_metatarsi' },
    ],
    muscleAttachmentsSummary:
      'M. flexor/extensor hallucis longus ve brevis başparmak falankslarına, m. flexor/extensor digitorum longus ve brevis ile intrinsik ayak kasları (m. abductor hallucis, lumbrikaller) diğer falankslara tutunur.',
    clinicalRelevance:
      '1. MTF eklem ekstansiyon kısıtlılığı (halluks rigidus) windlass mekanizmasını bozarak yürüyüşü etkiler; çekiç parmak, pençe parmak ve diyabetik ayak basınç ülserleri FTR’de intrinsik ayak kas eğitimiyle ele alınır.',
    lateralityTips: [
      {
        axis: 'Proksimal / Distal',
        criterion: 'Geniş basis proksimalde (metatars tarafında), ince uçlu distal falanks parmak ucunda yer alır.',
      },
      {
        axis: 'İç / Dış (Medial / Lateral)',
        criterion: 'İki falankslı, en kalın ve iri başparmak (hallux) medialde; en küçük 5. parmak lateralde konumlanır.',
      },
      {
        axis: 'Üst / Alt (Dorsal / Plantar)',
        criterion: 'Üst (dorsal) yüz enine dışbükey, alt (plantar) yüz düz/hafif içbükeydir.',
      },
    ],
  },
];

/** 25 ana kemik grubu + 28 tekil FTR kemik kartı (toplam 53 kemik kartı) */
export const BONES_DATA: BoneStructure[] = [
  ...CORE_BONES_DATA,
  ...EXTRA_BONES_DATA,
].map((bone) => ({
  ...bone,
  compartment: bone.compartment ?? BONE_COMPARTMENTS[bone.id],
}));

/**
 * Grup kemik ID'leri ile alt tekil kemik ID'leri ilişkisi:
 * Listeden veya Pratik Sınav'da ör. "Ossa carpi" veya "Cranium" seçildiğinde
 * tüm alt kemiklerin de sahnede birlikte vurgulanmasını sağlar.
 */
export const BONE_GROUP_CHILDREN: Record<string, string[]> = {
  ossa_carpi: [
    'scaphoideum',
    'lunatum',
    'triquetrum',
    'pisiforme',
    'trapezium',
    'trapezoideum',
    'capitatum',
    'hamatum',
  ],
  ossa_tarsi: [
    'talus',
    'calcaneus',
    'os_naviculare',
    'os_cuboideum',
    'os_cuneiforme_mediale',
    'os_cuneiforme_intermedium',
    'os_cuneiforme_laterale',
  ],
  vertebrae_cervicales: ['atlas_c1', 'axis_c2'],
  cranium: [
    'os_frontale',
    'os_parietale',
    'os_occipitale',
    'os_temporale',
    'os_sphenoidale',
    'os_ethmoidale',
    'maxilla',
    'os_zygomaticum',
    'os_nasale',
    'vomer_facial_bones',
    'os_hyoideum',
  ],
};

export function doesBoneIdMatchSelection(
  meshBoneId: string | null,
  selectedBoneId: string | null,
): boolean {
  if (!meshBoneId || !selectedBoneId) return false;
  if (meshBoneId === selectedBoneId) return true;
  const children = BONE_GROUP_CHILDREN[selectedBoneId];
  return Boolean(children && children.includes(meshBoneId));
}

export const BONES_BY_ID: Record<string, BoneStructure> = Object.fromEntries(
  BONES_DATA.map((bone) => [bone.id, bone]),
);

/**
 * Türkçe karakter ve büyük/küçük harf duyarsız arama normalleştiricisi.
 */
export function normalizeTurkishSearch(input: string): string {
  return input
    .toLocaleLowerCase('tr-TR')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function searchBones(
  query: string,
  region: BoneRegion | 'all',
): BoneStructure[] {
  const normalizedQuery = normalizeTurkishSearch(query);

  return BONES_DATA.filter((bone) => {
    if (region !== 'all' && bone.region !== region) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }

    const haystack = normalizeTurkishSearch(
      [
        bone.nameTr,
        bone.nameLa,
        ...(bone.aliases ?? []),
        BONE_REGION_MAP[bone.region].labelTr,
      ].join(' '),
    );

    const tokens = normalizedQuery.split(' ');
    return tokens.every((token) => haystack.includes(token));
  });
}
