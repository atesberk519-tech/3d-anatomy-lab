import type {
  AnatomicalSide,
  VesselCategory,
  VesselMappingSummary,
  VesselMeshMatchResult,
  VesselStructure,
} from '../types/anatomy';

export const VESSEL_CATEGORY_LABELS: Record<VesselCategory, string> = {
  artery: 'Arter',
  vein: 'Ven',
  heart: 'Kalp',
};

/**
 * FTR klinik ve sınav odaklı 34 temel damar / kalp kartı (`vascular.glb`).
 * Kaynak standartları: Gray's Anatomy / Netter / Sobotta / Terminologia Anatomica.
 */
export const VESSELS_DATA: VesselStructure[] = [
  // ===================== MERKEZİ & BOYUN (10) =====================
  {
    id: 'cor',
    nameTr: 'Kalp',
    nameLa: 'Cor',
    aliases: ['kalp', 'heart', 'ventrikül', 'atriyum', 'myokard', 'coronary'],
    category: 'heart',
    compartment: 'Damar Sistemi > Kalp',
    pulsePoint: 'Apikal nabız: Sol 5. interkostal aralık, midklavikular hat.',
    summary:
      'Mediastenin orta bölümünde yer alan, sağ/sol atriyum ve ventriküllerden oluşan dört odacıklı pompa organdır.',
    clinicalNote:
      'Kardiyopulmoner rehabilitasyonda egzersiz şiddeti kalp hızı rezervi (Karvonen), kan basıncı ve Borg ölçeğiyle izlenir.',
    meshPatterns: [
      'left atrium',
      'right atrium',
      'left ventricle',
      'right ventricle',
      'leaflet',
      'papillary muscle',
      'coronary artery',
      'coronary sinus',
      'circumflex artery of heart',
      'interventricular artery',
      'left ventricle',
    ],
  },
  {
    id: 'aorta_ascendens_arcus',
    nameTr: 'Çıkan Aort & Aort Arkı',
    nameLa: 'Aorta ascendens / Arcus aortae',
    aliases: ['ascending aorta', 'aortic arch', 'aort arkı', 'çıkan aort'],
    category: 'artery',
    compartment: 'Damar Sistemi > Arterler',
    summary:
      'Sol ventrikülden çıkıp baş, boyun ve üst ekstremitelere ana dallarını (brachiocephalicus, sol karotis communis, sol subklavya) verir.',
    clinicalNote:
      'Aort diseksiyonu ve anevrizma riskinde şiddetli sırt/göğüs ağrısı gelişir; akut fazda Valsalva ve yüksek dirençli egzersiz kontrendikedir.',
    meshPatterns: ['ascending aorta', 'aortic arch', 'brachiocephalic trunk'],
  },
  {
    id: 'aorta_thoracica_abdominalis',
    nameTr: 'Torakal ve Abdominal Aort',
    nameLa: 'Aorta thoracica / abdominalis',
    aliases: ['descending aorta', 'abdominal aorta', 'thoracic aorta', 'inen aort'],
    category: 'artery',
    compartment: 'Damar Sistemi > Arterler',
    pulsePoint: 'Abdominal aort: Göbek üstü orta hatta derin palpasyon.',
    summary:
      'Göğüs ve karın boşluğunda omurganın önünde aşağı inerek iç organlara, gövde duvarına ve L4 düzeyinde iliak arterlere ayrılır.',
    clinicalNote:
      'Abdominal aort anevrizması mekanik bel ağrısını taklit edebilir; istirahat/gece ağrısı ve pulsatil kitle kırmızı bayraktır.',
    meshPatterns: ['thoracic aorta', 'abdominal aorta', 'descending aorta'],
  },
  {
    id: 'v_cava_superior',
    nameTr: 'Vena Cava Superior',
    nameLa: 'Vena cava superior',
    aliases: ['superior vena cava', 'üst ana toplardamar'],
    category: 'vein',
    compartment: 'Damar Sistemi > Venler',
    summary:
      'Baş, boyun, üst ekstremiteler ve toraks duvarının venöz kanını sağ atriyuma taşır.',
    clinicalNote:
      'Vena cava superior sendromunda yüz, boyun ve kollarda ödem ile yüzeyel venlerde dolgunluk izlenir.',
    meshPatterns: ['superior vena cava'],
  },
  {
    id: 'v_cava_inferior',
    nameTr: 'Vena Cava Inferior',
    nameLa: 'Vena cava inferior',
    aliases: ['inferior vena cava', 'alt ana toplardamar'],
    category: 'vein',
    compartment: 'Damar Sistemi > Venler',
    summary:
      'Alt ekstremiteler, pelvis ve karın içi organların venöz kanını diyaframdan geçerek sağ atriyuma taşır.',
    clinicalNote:
      'Alt ekstremite ödemi ve derin ven trombozunda venöz dönüşün ana eksenidir; ayak pompası egzersizleri dönüşü destekler.',
    meshPatterns: ['inferior vena cava'],
  },
  {
    id: 'a_carotis_communis',
    nameTr: 'A. Carotis Communis',
    nameLa: 'Arteria carotis communis',
    aliases: ['common carotid', 'şah damarı', 'karotis'],
    category: 'artery',
    compartment: 'Damar Sistemi > Arterler',
    pulsePoint: 'Tiroid kıkırdağı düzeyinde M. sternocleidomastoideus ön kenarının mediali (tek taraflı nazik palpasyon).',
    summary:
      'Baş ve boynun ana arteryel kaynağıdır; tiroid kıkırdağı üst kenarı civarında interna ve externa dallarına ayrılır.',
    clinicalNote:
      'Bilateral palpasyon baroreseptör refleksle bradikardi/senkop riski yaratır; servikal bölgede şiddetli kompresyondan kaçınılır.',
    meshPatterns: ['common carotid artery'],
  },
  {
    id: 'a_carotis_interna',
    nameTr: 'A. Carotis Interna',
    nameLa: 'Arteria carotis interna',
    aliases: ['internal carotid', 'iç karotis'],
    category: 'artery',
    compartment: 'Damar Sistemi > Arterler',
    summary:
      'Boyunda dal vermeden kafa tabanındaki canalis caroticus’tan geçerek beynin ön ve orta dolaşımını (Willis poligonu) besler.',
    clinicalNote:
      'Aterosklerotik stenoz ve diseksiyon iskemik inmenin başlıca nedenlerindendir; geçici görme kaybı (amaurosis fugax) uyarıcıdır.',
    meshPatterns: ['internal carotid artery'],
  },
  {
    id: 'a_carotis_externa',
    nameTr: 'A. Carotis Externa',
    nameLa: 'Arteria carotis externa',
    aliases: ['external carotid', 'dış karotis'],
    category: 'artery',
    compartment: 'Damar Sistemi > Arterler',
    summary:
      'Boyun, yüz, kafa derisi, tiroid ve çiğneme kaslarına dallar vererek baş-boyun yüzeyel dokularını besler.',
    clinicalNote:
      'Yüz travmaları ve TME cerrahisinde distal dalları (A. temporalis superficialis, A. maxillaris) klinik önem taşır.',
    meshPatterns: ['external carotid artery'],
  },
  {
    id: 'a_vertebralis',
    nameTr: 'A. Vertebralis',
    nameLa: 'Arteria vertebralis',
    aliases: ['vertebral artery', 'vertebrobaziler'],
    category: 'artery',
    compartment: 'Damar Sistemi > Arterler',
    summary:
      'A. subclavia’dan çıkıp C6–C1 foramen transversarium’lardan geçer ve kafa içinde A. basilaris’i oluşturur.',
    clinicalNote:
      'Servikal manipülasyon öncesi vertebrobaziler yetmezlik taraması kritiktir; 5D-3N bulguları (baş dönmesi, diplopi, dizartri, disfaji, drop attack) kırmızı bayraktır.',
    meshPatterns: ['vertebral artery'],
  },
  {
    id: 'v_jugularis_interna',
    nameTr: 'V. Jugularis Interna',
    nameLa: 'Vena jugularis interna',
    aliases: ['internal jugular vein', 'iç juguler ven'],
    category: 'vein',
    compartment: 'Damar Sistemi > Venler',
    summary:
      'Beyin, yüz ve boyun derin dokularının venöz kanını karotis kılıfı içinde V. subclavia ile birleşmek üzere aşağı taşır.',
    clinicalNote:
      'Juguler venöz dolgunluk sağ kalp yetmezliği ve artmış santral venöz basınç bulgusudur.',
    meshPatterns: ['internal jugular vein'],
  },
  {
    id: 'v_jugularis_externa',
    nameTr: 'V. Jugularis Externa',
    nameLa: 'Vena jugularis externa',
    aliases: ['external jugular vein', 'dış juguler ven'],
    category: 'vein',
    compartment: 'Damar Sistemi > Venler',
    summary:
      'M. sternocleidomastoideus üzerinde yüzeyel seyreder ve klavikula üstünde V. subclavia’ya dökülür.',
    clinicalNote:
      'Klinik gözlemde boyun yüzeyinde kolay fark edilir; baş-boyun venöz dönüş değerlendirmesinde referans alınır.',
    meshPatterns: ['external jugular vein', 'anterior jugular vein'],
  },

  // ===================== ÜST EKSTREMİTE (9) =====================
  {
    id: 'a_subclavia',
    nameTr: 'A. Subclavia',
    nameLa: 'Arteria subclavia',
    aliases: ['subclavian artery', 'tos'],
    category: 'artery',
    compartment: 'Damar Sistemi > Arterler',
    pulsePoint: 'Supraklavikular çukurda 1. kaburga üzerine aşağı-arka yönde palpasyon.',
    summary:
      'Skalen aralıktan (M. scalenus anterior ve medius arası) ve klavikula altından geçerek üst ekstremiteyi besleyen ana gövdedir.',
    clinicalNote:
      'Torasik Çıkış Sendromunda (TOS) skalen üçgende veya kostoklaviküler aralıkta sıkışabilir; Adson ve Roos testlerinde radyal nabız zayıflar.',
    meshPatterns: ['subclavian artery'],
  },
  {
    id: 'v_subclavia',
    nameTr: 'V. Subclavia',
    nameLa: 'Vena subclavia',
    aliases: ['subclavian vein'],
    category: 'vein',
    compartment: 'Damar Sistemi > Venler',
    summary:
      'M. scalenus anterior’un önünden ve klavikula altından geçerek V. jugularis interna ile V. brachiocephalica’yı oluşturur.',
    clinicalNote:
      'Venöz TOS’ta (Paget-Schroetter) kol şişliği, siyanoz ve ağırlık hissi görülür.',
    meshPatterns: ['subclavian vein'],
  },
  {
    id: 'a_axillaris',
    nameTr: 'A. Axillaris',
    nameLa: 'Arteria axillaris',
    aliases: ['axillary artery', 'koltuk altı arteri'],
    category: 'artery',
    compartment: 'Damar Sistemi > Arterler',
    pulsePoint: 'Koltuk altı lateral duvarında humerus başına doğru palpasyon.',
    summary:
      '1. kaburga dış kenarından M. teres major alt kenarına kadar uzanır; plexus brachialis fasikülleriyle sarılıdır.',
    clinicalNote:
      'Anterior omuz çıkığı ve proksimal humerus kırıklarında yaralanma riski taşır; distal nabız kontrolü zorunludur.',
    meshPatterns: ['axillary artery'],
  },
  {
    id: 'v_axillaris',
    nameTr: 'V. Axillaris',
    nameLa: 'Vena axillaris',
    aliases: ['axillary vein'],
    category: 'vein',
    compartment: 'Damar Sistemi > Venler',
    summary:
      'Üst ekstremitenin derin ve yüzeyel venöz kanını (V. basilica dahil) toplayarak V. subclavia’ya devam eder.',
    clinicalNote:
      'Aksiller lenf nodu diseksiyonu sonrası gelişebilen üst ekstremite lenfödeminde venöz/lenfatik drenaj yakından izlenir.',
    meshPatterns: ['axillary vein'],
  },
  {
    id: 'a_brachialis',
    nameTr: 'A. Brachialis',
    nameLa: 'Arteria brachialis',
    aliases: ['brachial artery', 'brakiyal arter', 'tansiyon'],
    category: 'artery',
    compartment: 'Damar Sistemi > Arterler',
    pulsePoint: 'Kübitel fossada M. biceps brachii tendonunun hemen mediali.',
    summary:
      'M. teres major altından kübitel fossaya iner; kolun ön yüzünde N. medianus’a komşu seyreder ve radial/ulnar arterlere ayrılır.',
    clinicalNote:
      'Kan basıncı ölçümünde standart oskültasyon noktasıdır; suprakondiler humerus kırıklarında Volkmann iskemik kontraktürü açısından kritik risk taşır.',
    meshPatterns: ['brachial artery', 'deep artery of arm', 'profunda brachii'],
  },
  {
    id: 'a_radialis',
    nameTr: 'A. Radialis',
    nameLa: 'Arteria radialis',
    aliases: ['radial artery', 'radyal nabız', 'allen testi'],
    category: 'artery',
    compartment: 'Damar Sistemi > Arterler',
    pulsePoint: 'Ön kol distal ön-lateralde FCR tendonu ile radius stiloidi arasında (en sık kullanılan nabız noktası).',
    summary:
      'Ön kolun radial kenarında aşağı inip anatomik enfiye çukurundan el sırtına ve derin palmar arka ulaşır.',
    clinicalNote:
      'Rutin nabız palpasyonu, arteryel kan gazı ve el dolaşımını test eden Allen testi için temel damardır.',
    meshPatterns: ['radial artery'],
  },
  {
    id: 'a_ulnaris',
    nameTr: 'A. Ulnaris',
    nameLa: 'Arteria ulnaris',
    aliases: ['ulnar artery', 'ulnar nabız'],
    category: 'artery',
    compartment: 'Damar Sistemi > Arterler',
    pulsePoint: 'El bileği distal ön-medialde FCU tendonunun laterali (pisiforme komşuluğu).',
    summary:
      'Ön kolun medialinde N. ulnaris ile birlikte Guyon kanalından geçerek yüzeyel palmar arkın ana kaynağını oluşturur.',
    clinicalNote:
      'Hipotenar çekiç sendromunda (tekrarlayıcı travma) distal ulnar arter trombozu parmaklarda soğukluk ve solukluğa yol açabilir.',
    meshPatterns: ['ulnar artery'],
  },
  {
    id: 'v_cephalica',
    nameTr: 'V. Cephalica',
    nameLa: 'Vena cephalica',
    aliases: ['cephalic vein', 'sefalik ven'],
    category: 'vein',
    compartment: 'Damar Sistemi > Venler',
    summary:
      'El sırtının radial tarafından başlayıp ön kol ve kolun lateralinden deltopektoral oluk boyunca V. axillaris’e dökülür.',
    clinicalNote:
      'Yüzeyel seyri nedeniyle periferik venöz girişimde ve kol lenfatik-venöz değerlendirmesinde sık kullanılır.',
    meshPatterns: ['cephalic vein'],
  },
  {
    id: 'v_basilica',
    nameTr: 'V. Basilica',
    nameLa: 'Vena basilica',
    aliases: ['basilic vein', 'bazilik ven'],
    category: 'vein',
    compartment: 'Damar Sistemi > Venler',
    summary:
      'El sırtının ulnar kenarından yükselip kolun medialinde derinleşerek V. brachialis ile birleşip V. axillaris’i oluşturur.',
    clinicalNote:
      'Dirsek ön yüzünde V. mediana cubiti ile birlikte kan alımında tercih edilir; N. cutaneus antebrachii medialis komşuluğu taşır.',
    meshPatterns: ['basilic vein'],
  },

  // ===================== PELVİS & ALT EKSTREMİTE (14) =====================
  {
    id: 'a_iliaca_communis',
    nameTr: 'A. Iliaca Communis',
    nameLa: 'Arteria iliaca communis',
    aliases: ['common iliac artery'],
    category: 'artery',
    compartment: 'Damar Sistemi > Arterler',
    summary:
      'L4 düzeyinde abdominal aort bifurkasyonundan çıkıp interna ve externa dallarına ayrılır.',
    clinicalNote:
      'Aortoiliak tıkayıcı hastalıkta kalça/uyluk klodikasyosu ve Leriche sendromu (zayıf femoral nabız) görülür.',
    meshPatterns: ['common iliac artery'],
  },
  {
    id: 'a_iliaca_externa',
    nameTr: 'A. Iliaca Externa',
    nameLa: 'Arteria iliaca externa',
    aliases: ['external iliac artery'],
    category: 'artery',
    compartment: 'Damar Sistemi > Arterler',
    summary:
      'İnguinal ligamentin altından geçerken A. femoralis adını alarak alt ekstremitenin ana kan akımını sağlar.',
    clinicalNote:
      'Alt ekstremite periferik arter hastalığında proksimal akım yoludur.',
    meshPatterns: ['external iliac artery'],
  },
  {
    id: 'a_iliaca_interna',
    nameTr: 'A. Iliaca Interna',
    nameLa: 'Arteria iliaca interna',
    aliases: ['internal iliac artery'],
    category: 'artery',
    compartment: 'Damar Sistemi > Arterler',
    summary:
      'Pelvik organlar, gluteal bölge kasları (A. glutea superior/inferior) ve perineyi besler.',
    clinicalNote:
      'Gluteal klodikasyo veya sakral travmalarda kanama kontrolü açısından kritik pelvik damardır.',
    meshPatterns: ['internal iliac artery'],
  },
  {
    id: 'a_femoralis',
    nameTr: 'A. Femoralis',
    nameLa: 'Arteria femoralis',
    aliases: ['femoral artery', 'femoral nabız'],
    category: 'artery',
    compartment: 'Damar Sistemi > Arterler',
    pulsePoint: 'İnguinal ligament orta noktasının hemen altı (SIAS–symphysis pubica orta noktası).',
    summary:
      'Femoral üçgende N. femoralis’in medialinde ve V. femoralis’in lateralinde seyredip adduktor kanaldan geçer.',
    clinicalNote:
      'Alt ekstremite perfüzyonu ve anjiyografik girişim için ana damardır; nabız kaybı ciddi proksimal tıkanıklık göstergesidir.',
    meshPatterns: ['femoral artery'],
  },
  {
    id: 'a_profunda_femoris',
    nameTr: 'A. Profunda Femoris',
    nameLa: 'Arteria profunda femoris',
    aliases: ['deep femoral artery', 'deep artery of thigh'],
    category: 'artery',
    compartment: 'Damar Sistemi > Arterler',
    summary:
      'Femoral üçgende A. femoralis’ten ayrılıp uyluk kasları ve femur başı (sirkumfleks dallar) kanlanmasını sağlar.',
    clinicalNote:
      'Femur boynu kırıklarında medial sirkumfleks femoral arter hasarı femur başı avasküler nekrozuna yol açabilir.',
    meshPatterns: ['deep artery of thigh', 'deep femoral artery'],
  },
  {
    id: 'v_femoralis',
    nameTr: 'V. Femoralis',
    nameLa: 'Vena femoralis',
    aliases: ['femoral vein', 'dvt', 'derin ven trombozu'],
    category: 'vein',
    compartment: 'Damar Sistemi > Venler',
    summary:
      'Adduktor kanal ve femoral üçgende A. femoralis’e eşlik ederek V. iliaca externa’ya devam eder.',
    clinicalNote:
      'Derin ven trombozu (DVT) açısından en yüksek klinik öneme sahip damarlardandır; tek taraflı bacak şişliği, ısı artışı ve hassasiyette masaj/egzersiz öncesi hekim değerlendirmesi şarttır (Wells kriterleri).',
    meshPatterns: ['femoral vein'],
  },
  {
    id: 'a_poplitea',
    nameTr: 'A. Poplitea',
    nameLa: 'Arteria poplitea',
    aliases: ['popliteal artery', 'popliteal nabız'],
    category: 'artery',
    compartment: 'Damar Sistemi > Arterler',
    pulsePoint: 'Diz hafif fleksiyondayken popliteal fossa derinliğinde (tibial sinirin derini ve mediali).',
    summary:
      'Adduktor hiatustan popliteal fossaya girer; bacağa geçerken A. tibialis anterior ve posterior’a ayrılır.',
    clinicalNote:
      'Diz çıkığında yüksek yaralanma riski taşır; ayrıca genç sporcularda popliteal arter tuzak sendromu egzersizle baldır ağrısı yapar.',
    meshPatterns: ['popliteal artery'],
  },
  {
    id: 'v_poplitea',
    nameTr: 'V. Poplitea',
    nameLa: 'Vena poplitea',
    aliases: ['popliteal vein'],
    category: 'vein',
    compartment: 'Damar Sistemi > Venler',
    summary:
      'Diz arkasında A. poplitea ile N. tibialis arasında seyreder; V. saphena parva buraya dökülür.',
    clinicalNote:
      'Distal ve proksimal DVT taramasında Doppler ultrasonun kritik odağıdır; Baker kisti basısı venöz dönüşü bozabilir.',
    meshPatterns: ['popliteal vein'],
  },
  {
    id: 'a_tibialis_anterior',
    nameTr: 'A. Tibialis Anterior',
    nameLa: 'Arteria tibialis anterior',
    aliases: ['anterior tibial artery'],
    category: 'artery',
    compartment: 'Damar Sistemi > Arterler',
    summary:
      'İnterosseöz membranın üstünden geçip bacak ön kompartmanında aşağı iner ve ayak bileği önünde A. dorsalis pedis olur.',
    clinicalNote:
      'Anterior kompartman sendromunda artan basınç perfüzyonu bozup pasif germe ağrısı ve düşük ayak riski oluşturur.',
    meshPatterns: ['anterior tibial artery'],
  },
  {
    id: 'a_tibialis_posterior',
    nameTr: 'A. Tibialis Posterior',
    nameLa: 'Arteria tibialis posterior',
    aliases: ['posterior tibial artery', 'tarsal tünel'],
    category: 'artery',
    compartment: 'Damar Sistemi > Arterler',
    pulsePoint: 'Medial malleol ile Aşil tendonu arasında (tarsal tünel oluğu).',
    summary:
      'Bacağın derin arka kompartmanında inip tarsal tünelden geçerek ayak tabanına (plantar arterler) ulaşır.',
    clinicalNote:
      'Ayak-bilek brakiyal indeks (ABI) ölçümünde ve periferik arter hastalığı/diyabetik ayak takibinde temel nabız noktasıdır.',
    meshPatterns: ['posterior tibial artery'],
  },
  {
    id: 'a_fibularis',
    nameTr: 'A. Fibularis (Peronea)',
    nameLa: 'Arteria fibularis',
    aliases: ['fibular artery', 'peroneal artery'],
    category: 'artery',
    compartment: 'Damar Sistemi > Arterler',
    summary:
      'A. tibialis posterior’dan ayrılıp fibula medialinde derin arka kompartman boyunca lateral malleol çevresine iner.',
    clinicalNote:
      'Lateral bacak ve fibula kırıklarında/greft cerrahisinde kollateral dolaşım açısından değerlidir.',
    meshPatterns: ['fibular artery', 'peroneal artery'],
  },
  {
    id: 'a_dorsalis_pedis',
    nameTr: 'A. Dorsalis Pedis',
    nameLa: 'Arteria dorsalis pedis',
    aliases: ['dorsalis pedis artery', 'ayak sırtı nabzı'],
    category: 'artery',
    compartment: 'Damar Sistemi > Arterler',
    pulsePoint: 'Ayak sırtında M. extensor hallucis longus tendonunun hemen laterali (1.–2. metatarsal arası).',
    summary:
      'A. tibialis anterior’un ayak sırtındaki devamıdır; ön ayak ve parmakların dorsal kanlanmasına katılır.',
    clinicalNote:
      'Diyabetik nöropati, ödem ve periferik arter hastalığında distal dolaşım değerlendirmesinin altın standart noktasıdır.',
    meshPatterns: ['dorsalis pedis artery', 'arcuate artery'],
  },
  {
    id: 'v_saphena_magna',
    nameTr: 'V. Saphena Magna',
    nameLa: 'Vena saphena magna',
    aliases: ['great saphenous vein', 'varis', 'büyük safen ven'],
    category: 'vein',
    compartment: 'Damar Sistemi > Venler',
    summary:
      'Medial malleol önünden yükselip bacak ve uyluğun medialinde seyreder; fossa ovalis’te V. femoralis’e dökülür.',
    clinicalNote:
      'Kronik venöz yetmezlik ve varislerde en sık etkilenen yüzeyel vendir; kompresyon çorabı ve baldır pompası egzersizleri tedavinin temelidir.',
    meshPatterns: ['great saphenous vein'],
  },
  {
    id: 'v_saphena_parva',
    nameTr: 'V. Saphena Parva',
    nameLa: 'Vena saphena parva',
    aliases: ['small saphenous vein', 'küçük safen ven'],
    category: 'vein',
    compartment: 'Damar Sistemi > Venler',
    summary:
      'Lateral malleol arkasından baldır arka yüzünde N. suralis eşliğinde yükselip popliteal fossada V. poplitea’ya dökülür.',
    clinicalNote:
      'Cerrahi veya tromboz durumlarında N. suralis komşuluğu nedeniyle ayak lateralinde parestezi görülebilir.',
    meshPatterns: ['small saphenous vein'],
  },
];

export const VESSELS_BY_ID: Record<string, VesselStructure> = Object.fromEntries(
  VESSELS_DATA.map((v) => [v.id, v]),
);

function normalizeMeshName(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/\.\d{3}$/, '')
    .replace(/[._-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function inferCategory(rawMeshName: string, materialName = ''): VesselCategory {
  const mat = materialName.toLowerCase();
  if (mat.includes('heart')) return 'heart';
  if (mat.includes('vein')) return 'vein';
  if (mat.includes('arter')) return 'artery';

  const n = normalizeMeshName(rawMeshName);
  if (/atrium|ventric|leaflet|papillary|coronary sinus/.test(n)) return 'heart';
  if (/\bvein|\bvena\b|\bcava\b|venous|plexus|sinus/.test(n)) return 'vein';
  return 'artery';
}

function inferSide(rawMeshName: string, worldX?: number): AnatomicalSide {
  const lower = rawMeshName.toLowerCase();
  if (/(?:[._\s]|^)(l|left)(?:[._\s]|\d|$)/.test(lower) || lower.includes('left ')) {
    return 'left';
  }
  if (/(?:[._\s]|^)(r|right)(?:[._\s]|\d|$)/.test(lower) || lower.includes('right ')) {
    return 'right';
  }
  if (typeof worldX === 'number') {
    if (worldX > 0.008) return 'left';
    if (worldX < -0.008) return 'right';
  }
  return 'midline';
}

function cleanDisplayPartName(rawMeshName: string): string {
  return rawMeshName
    .replace(/\.\d{3}$/, '')
    .replace(/\.(l|r)$/i, '')
    .replace(/_/g, ' ')
    .trim();
}

// Uzun desenlerin kısa desenleri yutmaması için uzunluğa göre azalan eşleştirme tablosu
const SORTED_PATTERNS: Array<{ vessel: VesselStructure; pattern: string }> = VESSELS_DATA
  .flatMap((vessel) =>
    vessel.meshPatterns.map((p) => ({ vessel, pattern: p.toLowerCase() })),
  )
  .sort((a, b) => b.pattern.length - a.pattern.length);

export function resolveVesselMesh(
  rawMeshName: string,
  materialName = '',
  worldX?: number,
): VesselMeshMatchResult {
  const normalized = normalizeMeshName(rawMeshName);
  const category = inferCategory(rawMeshName, materialName);
  const side = inferSide(rawMeshName, worldX);
  const displayPartName = cleanDisplayPartName(rawMeshName);

  for (const { vessel, pattern } of SORTED_PATTERNS) {
    // Arter eşleşmesini ven mesh'ine veya tam tersini yanlış bağlamayı önle
    if (vessel.category !== 'heart' && category !== 'heart' && vessel.category !== category) {
      continue;
    }
    if (normalized.includes(pattern)) {
      return {
        matched: true,
        vesselId: vessel.id,
        category: vessel.category,
        side,
        displayPartName,
        rawMeshName,
      };
    }
  }

  return {
    matched: false,
    vesselId: null,
    category,
    side,
    displayPartName,
    rawMeshName,
  };
}

export function summarizeVesselMapping(
  inputs: Array<{ meshName: string; materialName?: string }>,
): VesselMappingSummary {
  const byCategory: Record<VesselCategory, number> = {
    artery: 0,
    vein: 0,
    heart: 0,
  };
  const covered = new Set<string>();
  let matchedCoreCount = 0;

  for (const item of inputs) {
    const match = resolveVesselMesh(item.meshName, item.materialName);
    byCategory[match.category] += 1;
    if (match.matched && match.vesselId) {
      matchedCoreCount += 1;
      covered.add(match.vesselId);
    }
  }

  return {
    totalMeshes: inputs.length,
    matchedCoreCount,
    unmappedCount: inputs.length - matchedCoreCount,
    byCategory,
    uniqueCoreVesselsCovered: covered.size,
  };
}
