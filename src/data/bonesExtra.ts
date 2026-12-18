import type { BoneStructure } from '../types/anatomy';

/**
 * 25 ana kemik grubuna ek olarak FTR lisans müfredatında tekil öneme sahip
 * 28 ayrı kemik kartı (8 Karpal, 7 Tarsal, Atlas C1, Axis C2, Os hyoideum,
 * 10 Kafatası & Yüz kemiği).
 */
export const EXTRA_BONES_DATA: BoneStructure[] = [
  // ===================== 8 KARPAL (EL BİLEĞİ) KEMİĞİ =====================
  {
    id: 'scaphoideum',
    nameTr: 'Skafoid (Sandal) Kemiği',
    nameLa: 'Os scaphoideum',
    aliases: ['skafoid', 'scaphoid', 'enfiye çukuru', 'snuffbox'],
    region: 'upper_limb',
    boneClass: 'kısa',
    side: 'paired',
    summary:
      'Proksimal karpal sıranın en lateral (radial) ve en sık kırılan el bileği kemiğidir; radius ile radiokarpal eklem yapar.',
    anatomicalLocation:
      'El bileğinin başparmak (radial) tarafında, anatomik enfiye çukurunun (fovea radialis) tabanında palpe edilir.',
    parts: [
      'Proksimal kutup (eklem kıkırdağıyla kaplı)',
      'Bel (Waist — en sık kırılan orta bölge)',
      'Distal kutup ve Tuberculum ossis scaphoidei',
    ],
    landmarks: ['Tuberculum ossis scaphoidei (Palmar radial çıkıntı)', 'Anatomik enfiye çukuru tabanı'],
    articulations: [
      { label: 'Radius (Art. radiocarpalis)', boneId: 'radius' },
      { label: 'Os lunatum', boneId: 'lunatum' },
      { label: 'Os capitatum', boneId: 'capitatum' },
      { label: 'Os trapezium ve Os trapezoideum', boneId: 'trapezium' },
    ],
    muscleAttachmentsSummary:
      'Tuberculum ossis scaphoidei’ye retinaculum flexorum (transvers karpal bağ) ve m. abductor pollicis brevis lifleri tutunur.',
    clinicalRelevance:
      'Açık el üzerine düşmelerde en sık kırılan karpal kemiktir. Retrograd (distalden proksimale) kanlanması nedeniyle bel/proksimal kırıklarda avasküler nekroz (AVN) ve kaynamama riski yüksektir; anatomik enfiye çukurunda hassasiyet temel klinik bulgudur.',
    lateralityTips: [
      { axis: 'Konum', criterion: 'El bileği proksimal sıranın en radial (başparmak) tarafındadır; tuberculum palmar yüze bakar.' },
    ],
  },
  {
    id: 'lunatum',
    nameTr: 'Lunat (Ay) Kemiği',
    nameLa: 'Os lunatum',
    aliases: ['lunat', 'lunate', 'kienböck'],
    region: 'upper_limb',
    boneClass: 'kısa',
    side: 'paired',
    summary:
      'Proksimal karpal sıranın ortasında yer alan yarımay biçimli kemiktir; karpal instabilite ve çıkıklarda kilit rol oynar.',
    anatomicalLocation:
      'El bileğinin proksimal sırasında, os scaphoideum ile os triquetrum arasında ve radiusun hemen distalindedir.',
    parts: ['Konveks proksimal eklem yüzü (radius ile)', 'Konkav distal eklem yüzü (capitatum ile)'],
    landmarks: ['Yarımay (lunat) eklem oluğu', 'Skafolunat ve lunotrikuetral eklem yüzleri'],
    articulations: [
      { label: 'Radius (Art. radiocarpalis)', boneId: 'radius' },
      { label: 'Os scaphoideum', boneId: 'scaphoideum' },
      { label: 'Os triquetrum', boneId: 'triquetrum' },
      { label: 'Os capitatum', boneId: 'capitatum' },
    ],
    muscleAttachmentsSummary:
      'Doğrudan kas tutunması yoktur; güçlü skafolunat ve lunotrikuetral interosseöz bağlarla stabilize edilir.',
    clinicalRelevance:
      'En sık çıkığa uğrayan karpal kemiktir (palmar çıkık karpal tünelde n. medianus basısı yapabilir). Avasküler nekrozu Kienböck hastalığı olarak bilinir.',
    lateralityTips: [
      { axis: 'Konum', criterion: 'Proksimal sırada skafoidin medialinde (ulnar), trikuetrumun lateralindedir.' },
    ],
  },
  {
    id: 'triquetrum',
    nameTr: 'Trikuetrum (Üçgen) Kemiği',
    nameLa: 'Os triquetrum',
    aliases: ['trikuetrum', 'triquetrum', 'tfcc'],
    region: 'upper_limb',
    boneClass: 'kısa',
    side: 'paired',
    summary:
      'Proksimal karpal sıranın ulnar (küçük parmak) tarafında yer alan piramit biçimli kemiktir; TFCC (diskus artikülaris) ile komşudur.',
    anatomicalLocation:
      'El bileği ulnar kenarında, ulna stiloid çıkıntısının hemen distalinde ve pisiformenin dorsalinde bulunur.',
    parts: ['Dorsal yüz (bağ tutunma alanı)', 'Palmar oval eklem yüzü (pisiforme ile)'],
    landmarks: ['Pisiforme eklem faseti', 'Ulnar kollateral bağ tutunma yüzeyi'],
    articulations: [
      { label: 'Os pisiforme', boneId: 'pisiforme' },
      { label: 'Os lunatum', boneId: 'lunatum' },
      { label: 'Os hamatum', boneId: 'hamatum' },
    ],
    muscleAttachmentsSummary:
      'Doğrudan kas tutunması yoktur; ulnokarpal bağlar ve TFCC aracılığıyla ulnar el bileği stabilitesine katılır.',
    clinicalRelevance:
      'Skafoidden sonra en sık kırılan ikinci karpal kemiktir (genellikle dorsal avülsiyon kırığı şeklinde); ulnar taraf el bileği ağrısı ayırıcı tanısında önemlidir.',
    lateralityTips: [
      { axis: 'Konum', criterion: 'Proksimal sıranın ulnar tarafında, pisiformenin hemen arkasındadır.' },
    ],
  },
  {
    id: 'pisiforme',
    nameTr: 'Pisiforme (Bezelye) Kemiği',
    nameLa: 'Os pisiforme',
    aliases: ['pisiforme', 'pisiform', 'guyon kanalı'],
    region: 'upper_limb',
    boneClass: 'sesamoid',
    side: 'paired',
    summary:
      'M. flexor carpi ulnaris tendonu içinde yer alan bezelye biçimli sesamoid kemiktir; Guyon kanalının medial duvarını oluşturur.',
    anatomicalLocation:
      'El bileğinin palmar-ulnar (iç-ön) köşesinde, os triquetrumun önünde cilt altından kolayca palpe edilir.',
    parts: ['Dorsal tek eklem yüzü (trikuetrum ile)', 'Palmar yuvarlak çıkıntı'],
    landmarks: ['Guyon kanalı medial sınırı', 'M. flexor carpi ulnaris sonlanma noktası'],
    articulations: [{ label: 'Os triquetrum', boneId: 'triquetrum' }],
    muscleAttachmentsSummary:
      'M. flexor carpi ulnaris sonlanır; m. abductor digiti minimi ve retinaculum flexorum başlangıç alır.',
    clinicalRelevance:
      'Pisiforme ile hamulus ossis hamati arasındaki Guyon kanalından n. ulnaris geçer; bisikletçilerde kronik bası ulnar nöropatiye (bisikletçi felci) yol açabilir.',
    lateralityTips: [
      { axis: 'Konum', criterion: 'El bileğinin en ulnar ve en palmar (ön) yüzeyindeki belirgin yuvarlak çıkıntıdır.' },
    ],
  },
  {
    id: 'trapezium',
    nameTr: 'Trapezium (Büyük Çokgen) Kemiği',
    nameLa: 'Os trapezium',
    aliases: ['trapezium', 'cmc eklem', 'rizartroz'],
    region: 'upper_limb',
    boneClass: 'kısa',
    side: 'paired',
    summary:
      'Distal karpal sıranın en radial kemiğidir; 1. metakarpal ile eyer (sellar) eklem yaparak başparmağın oppozisyon hareketini mümkün kılar.',
    anatomicalLocation:
      'El bileği distal sırasında başparmak tabanının hemen proksimalinde yer alır.',
    parts: ['Eyer biçimli distal eklem yüzü', 'Tuberculum ossis trapezii ve FCR oluğu'],
    landmarks: ['Tuberculum ossis trapezii', 'Sulcus tendinis m. flexoris carpi radialis'],
    articulations: [
      { label: '1. Metakarpal (Art. carpometacarpalis pollicis)', boneId: 'ossa_metacarpi' },
      { label: 'Os scaphoideum', boneId: 'scaphoideum' },
      { label: 'Os trapezoideum', boneId: 'trapezoideum' },
    ],
    muscleAttachmentsSummary:
      'Tenar kaslar (opponens pollicis, flexor pollicis brevis, abductor pollicis brevis) ve retinaculum flexorum tutunur.',
    clinicalRelevance:
      '1. karpometakarpal (CMC) eklem osteoartriti (rizartroz) elin en sık osteoartritlerinden biridir; başparmak kökünde ağrı ve kavrama güçsüzlüğü yapar.',
    lateralityTips: [
      { axis: 'Konum', criterion: 'Distal sıranın en radial (başparmak) ucundadır.' },
    ],
  },
  {
    id: 'trapezoideum',
    nameTr: 'Trapezoideum (Küçük Çokgen) Kemiği',
    nameLa: 'Os trapezoideum',
    aliases: ['trapezoideum', 'trapezoid'],
    region: 'upper_limb',
    boneClass: 'kısa',
    side: 'paired',
    summary:
      'Distal karpal sıranın en küçük kemiğidir; 2. metakarpal tabanına kama gibi oturarak işaret parmağı eksenine stabilite verir.',
    anatomicalLocation:
      'Distal karpal sırada os trapezium ile os capitatum arasında yer alır.',
    parts: ['Geniş dorsal yüz', 'Dar palmar yüz ve 4 eklem faseti'],
    landmarks: ['2. metakarpal eklem faseti'],
    articulations: [
      { label: '2. Metakarpal', boneId: 'ossa_metacarpi' },
      { label: 'Os trapezium', boneId: 'trapezium' },
      { label: 'Os capitatum', boneId: 'capitatum' },
      { label: 'Os scaphoideum', boneId: 'scaphoideum' },
    ],
    muscleAttachmentsSummary:
      'Palmar yüzüne m. flexor pollicis brevis ve m. adductor pollicis derin lifleri tutunur.',
    clinicalRelevance:
      'Çevresindeki kemikler ve güçlü bağlarla korunduğundan izole kırığı çok nadirdir.',
    lateralityTips: [
      { axis: 'Konum', criterion: 'Distal sırada trapeziumun hemen medialinde, 2. metakarpalin proksimalindedir.' },
    ],
  },
  {
    id: 'capitatum',
    nameTr: 'Kapitatum (Başlı) Kemiği',
    nameLa: 'Os capitatum',
    aliases: ['capitatum', 'capitate'],
    region: 'upper_limb',
    boneClass: 'kısa',
    side: 'paired',
    summary:
      'El bileğinin en büyük ve merkezi kemiğidir; 3. metakarpal ekseninde yer alarak el bileğinin ana hareket merkezini oluşturur.',
    anatomicalLocation:
      'Distal karpal sıranın tam ortasında, os trapezoideum ile os hamatum arasında ve os lunatumun distalindedir.',
    parts: ['Yuvarlak baş (Caput — skafoid ve lunat ile eklem)', 'Gövde (Corpus) ve Taban (Basis)'],
    landmarks: ['Proksimal yuvarlak baş', '3. metakarpal eklem yüzü'],
    articulations: [
      { label: 'Os lunatum ve Os scaphoideum', boneId: 'lunatum' },
      { label: '3. Metakarpal', boneId: 'ossa_metacarpi' },
      { label: 'Os hamatum', boneId: 'hamatum' },
    ],
    muscleAttachmentsSummary:
      'Palmar yüzüne m. adductor pollicis oblik başı ve güçlü interkarpal bağlar tutunur.',
    clinicalRelevance:
      'El bileği fleksiyon/ekstansiyon ve radial/ulnar deviasyon hareket eksenlerinin kesişim merkezidir; periskafoid yaralanmalarda kırılabilir.',
    lateralityTips: [
      { axis: 'Konum', criterion: 'El bileğinin tam ortasında, en büyük kemiktir; yuvarlak başı proksimale (lunata) bakar.' },
    ],
  },
  {
    id: 'hamatum',
    nameTr: 'Hamatum (Çengelli) Kemiği',
    nameLa: 'Os hamatum',
    aliases: ['hamatum', 'hamate', 'hamulus', 'guyon'],
    region: 'upper_limb',
    boneClass: 'kısa',
    side: 'paired',
    summary:
      'Distal karpal sıranın en ulnar kemiğidir; palmar yüzündeki çengel çıkıntısı (hamulus) Guyon kanalının lateral sınırını oluşturur.',
    anatomicalLocation:
      'Distal karpal sıranın küçük parmak (ulnar) tarafında, 4. ve 5. metakarpallerin tabanında yer alır.',
    parts: ['Kama biçimli gövde', 'Hamulus ossis hamati (Palmar çengel çıkıntısı)'],
    landmarks: ['Hamulus ossis hamati (Pisiformenin 1–2 cm distal-radialinde palpe edilir)'],
    articulations: [
      { label: '4. ve 5. Metakarpal', boneId: 'ossa_metacarpi' },
      { label: 'Os capitatum', boneId: 'capitatum' },
      { label: 'Os triquetrum', boneId: 'triquetrum' },
    ],
    muscleAttachmentsSummary:
      'Hamulus’a retinaculum flexorum, m. flexor digiti minimi brevis ve m. opponens digiti minimi tutunur.',
    clinicalRelevance:
      'Tenis, golf veya beyzbol raketi/sopasının avuç içine çarpmasıyla hamulus kırığı gelişebilir; derin ulnar sinir dalını irrite edebilir.',
    lateralityTips: [
      { axis: 'Konum', criterion: 'Distal sıranın en ulnar kemiğidir; çengel (hamulus) palmar yüze ve laterale kıvrılır.' },
    ],
  },

  // ===================== 7 TARSAL (AYAK BİLEĞİ) KEMİĞİ =====================
  {
    id: 'talus',
    nameTr: 'Talus (Aşık Kemiği)',
    nameLa: 'Talus',
    aliases: ['talus', 'aşık kemiği', 'trochlea tali', 'talokrural'],
    region: 'lower_limb',
    boneClass: 'kısa',
    side: 'paired',
    summary:
      'Tibia ve fibuladan gelen tüm vücut ağırlığını kalkaneus ve ön ayağa aktaran kilit kemiktir; üzerine HİÇBİR kas tutunmaz.',
    anatomicalLocation:
      'Ayak bileği çatalının (tibia ve fibula malleolleri) içinde, kalkaneusun hemen üstünde yer alır.',
    parts: ['Caput tali (Baş)', 'Collum tali (Boyun)', 'Corpus tali ve Trochlea tali (Gövde/Makara)'],
    landmarks: ['Trochlea tali (Önde geniş, arkada dar eklem makarası)', 'Sulcus tali (Sinus tarsi tavanı)', 'Processus posterior tali'],
    articulations: [
      { label: 'Tibia ve Fibula (Art. talocruralis)', boneId: 'tibia' },
      { label: 'Calcaneus (Art. subtalaris)', boneId: 'calcaneus' },
      { label: 'Os naviculare', boneId: 'os_naviculare' },
    ],
    muscleAttachmentsSummary:
      'Talusa doğrudan hiçbir kas tutunmaz; yüzeyinin yaklaşık %60–70’i eklem kıkırdağıyla kaplıdır ve yalnızca bağlarla sabitlenir.',
    clinicalRelevance:
      'Trochlea önde daha geniş olduğundan dorsifleksiyonda ayak bileği en stabil konumundadır. Talus boyun kırıklarında retrograd kanlanma bozulması nedeniyle avasküler nekroz (Hawkins bulgusu) riski yüksektir.',
    lateralityTips: [
      { axis: 'Konum', criterion: 'Trochlea üstte, caput tali önde ve hafif mediale dönük, üçgen lateral malleol faseti dışta yer alır.' },
    ],
  },
  {
    id: 'calcaneus',
    nameTr: 'Kalkaneus (Topuk Kemiği)',
    nameLa: 'Calcaneus',
    aliases: ['kalkaneus', 'calcaneus', 'topuk', 'aşil', 'epin'],
    region: 'lower_limb',
    boneClass: 'kısa',
    side: 'paired',
    summary:
      'Ayağın en büyük ve en güçlü tarsal kemiğidir; topuk vuruşunda yer tepki kuvvetini karşılar ve Aşil tendonu için kaldıraç kolu oluşturur.',
    anatomicalLocation:
      'Arka ayağın (hindfoot) alt-arka bölümünde, talusun altında yer alır.',
    parts: ['Tuber calcanei (Arka topuk çıkıntısı)', 'Sustentaculum tali (Medial raf)', 'Facies articularis cuboidea (Ön yüz)'],
    landmarks: ['Tuber calcanei (Aşil tendonu ve plantar fasya tutunması)', 'Sustentaculum tali (İç malleol altı)', 'Trochlea fibularis (Lateral)'],
    articulations: [
      { label: 'Talus (Art. subtalaris)', boneId: 'talus' },
      { label: 'Os cuboideum (Art. calcaneocuboidea)', boneId: 'os_cuboideum' },
    ],
    muscleAttachmentsSummary:
      'Arka yüzüne tendo calcaneus (m. triceps surae), alt yüzüne plantar aponevroz ve intrinsik ayak fleksörleri tutunur.',
    clinicalRelevance:
      'Plantar fasiit / topuk dikeni (kalkaneal epin), Aşil tendinopatisi, Sever hastalığı (çocuklarda apofizit) ve yüksekten düşmelerde kalkaneus kırıkları (Böhler açısı azalması) FTR’de sık görülür.',
    lateralityTips: [
      { axis: 'Konum', criterion: 'Sustentaculum tali mediale (içe), tuber calcanei arkaya, küboid eklem yüzü öne bakar.' },
    ],
  },
  {
    id: 'os_naviculare',
    nameTr: 'Naviküler (Sandal) Kemik',
    nameLa: 'Os naviculare',
    aliases: ['naviküler', 'navicular', 'naviküler düşme', 'pes planus'],
    region: 'lower_limb',
    boneClass: 'kısa',
    side: 'paired',
    summary:
      'Ayağın medial uzunlamasına arkının kilit taşıdır; arkada talus başı, önde üç kuneiform kemik ile eklem yapar.',
    anatomicalLocation:
      'Orta ayağın medial (iç) kenarında, talus başının önünde yer alır.',
    parts: ['Konkav arka yüz (talus ile)', 'Üç fasetli ön yüz (kuneiformlar ile)', 'Tuberositas ossis navicularis'],
    landmarks: ['Tuberositas ossis navicularis (İç malleolun ön-altında belirgin palpasyon noktası)'],
    articulations: [
      { label: 'Talus (Art. talonavicularis)', boneId: 'talus' },
      { label: 'Kuneiform kemikler', boneId: 'os_cuneiforme_mediale' },
    ],
    muscleAttachmentsSummary:
      'Tuberositas ossis navicularis’e m. tibialis posterior tendonunun ana parçası tutunarak medial arkı yukarıda tutar.',
    clinicalRelevance:
      'Navicular Drop Testi (oturma vs. ayakta yüklenmede naviküler yüksekliği farkı > 10 mm) pronasyon ve pes planus (düz tabanlık) değerlendirmesinde standart FTR ölçümüdür.',
    lateralityTips: [
      { axis: 'Konum', criterion: 'Tuberositas ossis navicularis mediale ve hafif aşağıya bakar.' },
    ],
  },
  {
    id: 'os_cuboideum',
    nameTr: 'Küboid (Küp) Kemik',
    nameLa: 'Os cuboideum',
    aliases: ['küboid', 'cuboid', 'küboid sendromu'],
    region: 'lower_limb',
    boneClass: 'kısa',
    side: 'paired',
    summary:
      'Ayağın lateral uzunlamasına arkının anahtar kemiğidir; alt yüzündeki oluktan m. fibularis longus tendonu geçer.',
    anatomicalLocation:
      'Orta ayağın lateral (dış) kenarında, kalkaneus ile 4.–5. metatarsallar arasında yer alır.',
    parts: ['Arka kalkaneal yüz', 'Ön 4.–5. metatarsal yüzleri', 'Plantar oluk (Sulcus tendinis m. fibularis longi)'],
    landmarks: ['Tuberositas ossis cuboidei', 'Fibularis longus tendon oluğu'],
    articulations: [
      { label: 'Calcaneus', boneId: 'calcaneus' },
      { label: '4. ve 5. Metatarsal', boneId: 'ossa_metatarsi' },
      { label: 'Os cuneiforme laterale', boneId: 'os_cuneiforme_laterale' },
    ],
    muscleAttachmentsSummary:
      'Alt oluğundan m. fibularis longus tendonu geçer; plantar yüzüne uzun plantar bağ tutunur.',
    clinicalRelevance:
      'Ayak bileği inversiyon burkulmaları sonrası gelişen "küboid sendromu" dış orta ayak ağrısına neden olur ve manuel mobilizasyona iyi yanıt verir.',
    lateralityTips: [
      { axis: 'Konum', criterion: 'Orta ayağın lateral (dış) kenarındadır; fibularis oluğu plantar yüzdendir.' },
    ],
  },
  {
    id: 'os_cuneiforme_mediale',
    nameTr: 'Medial Kuneiform (İç Kama) Kemiği',
    nameLa: 'Os cuneiforme mediale',
    aliases: ['medial kuneiform', 'medial cuneiform', 'lisfranc'],
    region: 'lower_limb',
    boneClass: 'kısa',
    side: 'paired',
    summary:
      'Üç kuneiform kemiğin en büyüğüdür; 1. metatarsal ile eklem yaparak medial ayak arkının ve başparmak sütununun stabilitesini sağlar.',
    anatomicalLocation:
      'Orta ayağın iç kenarında, os naviculare ile 1. metatarsal arasında yer alır.',
    parts: ['Geniş plantar taban', 'Dar dorsal kenar'],
    landmarks: ['1. tarsometatarsal eklem yüzü', 'Tibialis anterior ve fibularis longus tutunma alanları'],
    articulations: [
      { label: 'Os naviculare', boneId: 'os_naviculare' },
      { label: '1. ve 2. Metatarsal (Lisfranc eklemi)', boneId: 'ossa_metatarsi' },
      { label: 'Os cuneiforme intermedium', boneId: 'os_cuneiforme_intermedium' },
    ],
    muscleAttachmentsSummary:
      'M. tibialis anterior (medial-plantar), m. fibularis longus (lateral-plantar) ve m. tibialis posterior tutunur (ayak tabanında "üzengi" mekanizması).',
    clinicalRelevance:
      '2. metatarsal tabanıyla arasındaki Lisfranc bağı orta ayak stabilitesi için kritiktir; Lisfranc yaralanmaları ciddi yürüme bozukluğu yapar.',
    lateralityTips: [
      { axis: 'Konum', criterion: 'Kuneiformların en mediali ve en büyüğüdür.' },
    ],
  },
  {
    id: 'os_cuneiforme_intermedium',
    nameTr: 'İntermediat Kuneiform (Orta Kama) Kemiği',
    nameLa: 'Os cuneiforme intermedium',
    aliases: ['intermediat kuneiform', 'intermediate cuneiform'],
    region: 'lower_limb',
    boneClass: 'kısa',
    side: 'paired',
    summary:
      'Üç kuneiformun en küçüğüdür; daha kısa yapısı sayesinde 2. metatarsal tabanının kilitlendiği kemik yuvayı oluşturur.',
    anatomicalLocation:
      'Orta ayakta medial ve lateral kuneiform kemikler arasında, 2. metatarsalin proksimalindedir.',
    parts: ['Geniş dorsal yüz', 'Dar plantar kama ucu'],
    landmarks: ['2. tarsometatarsal kilit eklem yüzü'],
    articulations: [
      { label: 'Os naviculare', boneId: 'os_naviculare' },
      { label: '2. Metatarsal', boneId: 'ossa_metatarsi' },
      { label: 'Medial ve Lateral Kuneiform', boneId: 'os_cuneiforme_mediale' },
    ],
    muscleAttachmentsSummary:
      'Plantar yüzüne m. tibialis posterior lifleri ve güçlü interkuneiform bağlar tutunur.',
    clinicalRelevance:
      'Transvers ayak arkının kama geometrisini tamamlayarak 2. metatarsal sütununu kilitler.',
    lateralityTips: [
      { axis: 'Konum', criterion: 'Medial ve lateral kuneiformun tam ortasındadır.' },
    ],
  },
  {
    id: 'os_cuneiforme_laterale',
    nameTr: 'Lateral Kuneiform (Dış Kama) Kemiği',
    nameLa: 'Os cuneiforme laterale',
    aliases: ['lateral kuneiform', 'lateral cuneiform'],
    region: 'lower_limb',
    boneClass: 'kısa',
    side: 'paired',
    summary:
      'İntermediat kuneiform ile küboid arasında yer alarak 3. metatarsal eksenini destekleyen orta ayak kemiğidir.',
    anatomicalLocation:
      'Orta ayakta 3. metatarsal tabanının proksimalinde, küboidin medialindedir.',
    parts: ['Dorsal dikdörtgen yüz', 'Plantar kama kenarı'],
    landmarks: ['3. metatarsal ve küboid eklem yüzleri'],
    articulations: [
      { label: 'Os naviculare', boneId: 'os_naviculare' },
      { label: 'Os cuboideum', boneId: 'os_cuboideum' },
      { label: '3. Metatarsal', boneId: 'ossa_metatarsi' },
    ],
    muscleAttachmentsSummary:
      'Plantar yüzüne m. tibialis posterior ve m. flexor hallucis brevis lifleri tutunur.',
    clinicalRelevance:
      'Medial ve lateral ayak sütunları arasında köprü kurarak transvers arkın devamlılığını sağlar.',
    lateralityTips: [
      { axis: 'Konum', criterion: 'Küboidin hemen medialinde, 3. metatarsalin proksimalindedir.' },
    ],
  },

  // ===================== OMURGA ÖZEL (ATLAS C1, AXİS C2) & HYOİD =====================
  {
    id: 'atlas_c1',
    nameTr: 'Atlas (1. Boyun Omuru — C1)',
    nameLa: 'Atlas (Vertebra cervicalis I)',
    aliases: ['atlas', 'c1', 'atlantooksipital', 'jefferson kırığı'],
    region: 'spine',
    boneClass: 'düzensiz',
    side: 'unpaired',
    summary:
      'Omur gövdesi (corpus) ve spinöz çıkıntısı bulunmayan halka biçimli 1. servikal omurdur; kafatasını taşır ve başın "evet" (fleksiyon-ekstansiyon) hareketini sağlar.',
    anatomicalLocation:
      'Kafatası tabanında, oksipital kondiller ile Axis (C2) arasında yer alır.',
    parts: [
      'Arcus anterior ve Tuberculum anterius (iç yüzünde fovea dentis)',
      'Arcus posterior ve Tuberculum posterius',
      'Massa lateralis (üstte böbrek biçimli oksipital eklem yüzleri)',
      'Processus transversus ve Foramen transversarium',
    ],
    landmarks: ['Fovea dentis (Dens axis eklem yüzü)', 'Sulcus arteriae vertebralis', 'Foramen transversarium'],
    articulations: [
      { label: 'Os occipitale (Art. atlantooccipitalis — "Evet" hareketi)', boneId: 'os_occipitale' },
      { label: 'Axis C2 (Art. atlantoaxialis — "Hayır" hareketi)', boneId: 'axis_c2' },
    ],
    muscleAttachmentsSummary:
      'Suboksipital kaslar (rectus capitis posterior minor, obliquus capitis superior/inferior) ve m. levator scapulae tutunur.',
    clinicalRelevance:
      'Kafatasından gelen aksiyel darbeyle C1 halkasının patlaması Jefferson kırığıdır. Üst servikal instabilitede (romatoid artrit, Down sendromu) manuel manipülasyon kontrendikedir.',
    lateralityTips: [],
  },
  {
    id: 'axis_c2',
    nameTr: 'Axis (2. Boyun Omuru — C2)',
    nameLa: 'Axis (Vertebra cervicalis II)',
    aliases: ['axis', 'c2', 'dens axis', 'odontoid'],
    region: 'spine',
    boneClass: 'düzensiz',
    side: 'unpaired',
    summary:
      'Gövdesinden yukarı uzanan Dens axis (odontoid çıkıntı) sayesinde başın sağa-sola "hayır" rotasyon hareketinin yaklaşık %50’sini sağlayan eksen omurdur.',
    anatomicalLocation:
      'Üst boyun bölgesinde, Atlas (C1) ile 3. servikal omur (C3) arasında yer alır.',
    parts: [
      'Dens axis (Processus odontoideus — C1’in kaybolan gövdesidir)',
      'Corpus axis',
      'Geniş ve çatallı (bifid) Processus spinosus (boyun arkasında ilk palpe edilen belirgin çıkıntı)',
    ],
    landmarks: ['Dens axis', 'Bifid processus spinosus (C2)', 'Foramen transversarium'],
    articulations: [
      { label: 'Atlas C1 (Art. atlantoaxialis mediana ve lateralis)', boneId: 'atlas_c1' },
      { label: 'Boyun Omurları (C3)', boneId: 'vertebrae_cervicales' },
    ],
    muscleAttachmentsSummary:
      'Processus spinosus’a m. obliquus capitis inferior, m. rectus capitis posterior major ve m. semispinalis cervicis tutunur.',
    clinicalRelevance:
      'Servikal rotasyon kısıtlılığı ve servikojenik baş ağrısında C1–C2 segmenti (Flexion-Rotation Testi) değerlendirilir. Dens kırıkları yüksek spinal kord riski taşır.',
    lateralityTips: [],
  },
  {
    id: 'os_hyoideum',
    nameTr: 'Dil Kemiği (Hyoid)',
    nameLa: 'Os hyoideum',
    aliases: ['hyoid', 'dil kemiği'],
    region: 'cranium',
    boneClass: 'düzensiz',
    side: 'unpaired',
    summary:
      'Vücutta başka hiçbir kemikle doğrudan eklem yapmayan tek kemiktir; kaslar ve bağlarla asılı durarak yutma, konuşma ve dil hareketlerine destek verir.',
    anatomicalLocation:
      'Ön boyun orta hattında, mandibula alt kenarı ile tiroid kıkırdak arasında (C3 omur hizasında) palpe edilir.',
    parts: ['Corpus ossis hyoidei (Gövde)', 'Cornu majus (Büyük boynuz)', 'Cornu minus (Küçük boynuz)'],
    landmarks: ['C3 omur seviyesi ön palpasyon referansı'],
    articulations: [{ label: 'Doğrudan kemik eklemi yoktur (lig. stylohyoideum ile asılıdır)' }],
    muscleAttachmentsSummary:
      'Üstten suprahyoid kaslar (digastricus, mylohyoideus, geniohyoideus, stylohyoideus), alttan infrahyoid (strap) kaslar ve dil kasları tutunur.',
    clinicalRelevance:
      'Yutma rehabilitasyonu (disfaji) ve anterior boyun kas zinciri/postür dengesinde (baş öne postüründe suprahyoid gerginlik) önemlidir.',
    lateralityTips: [],
  },

  // ===================== 10 KAFATASI VE YÜZ KEMİĞİ =====================
  {
    id: 'os_frontale',
    nameTr: 'Alın Kemiği',
    nameLa: 'Os frontale',
    aliases: ['frontal', 'alın kemiği', 'glabella'],
    region: 'cranium',
    boneClass: 'yassı',
    side: 'unpaired',
    summary:
      'Alın bölgesini, göz çukurlarının (orbita) tavanını ve ön kranial çukuru oluşturan havalı (sinus frontalis içeren) yassı kafatası kemiğidir.',
    anatomicalLocation: 'Kafatasının ön-üst bölümünde, pariyetal kemiklerin önünde yer alır.',
    parts: ['Squama frontalis', 'Pars orbitalis', 'Pars nasalis', 'Sinus frontalis'],
    landmarks: ['Glabella', 'Arcus superciliaris', 'Foramen/Incisura supraorbitalis', 'Sutura coronalis'],
    articulations: [
      { label: 'Os parietale (Sutura coronalis)', boneId: 'os_parietale' },
      { label: 'Os sphenoidale ve Os ethmoidale', boneId: 'os_sphenoidale' },
      { label: 'Os zygomaticum, Maxilla ve Os nasale', boneId: 'maxilla' },
    ],
    muscleAttachmentsSummary: 'M. occipitofrontalis (venter frontalis), m. orbicularis oculi ve m. corrugator supercilii tutunur.',
    clinicalRelevance: 'Kafa travmalarında ön kranial fossa ve frontal sinüs bütünlüğü açısından önemlidir.',
    lateralityTips: [],
  },
  {
    id: 'os_parietale',
    nameTr: 'Duvar (Pariyetal) Kemiği',
    nameLa: 'Os parietale',
    aliases: ['pariyetal', 'parietal', 'bregma', 'lambda'],
    region: 'cranium',
    boneClass: 'yassı',
    side: 'paired',
    summary:
      'Kafatası kubbesinin (kalvarya) yan ve üst duvarlarının büyük bölümünü oluşturan çift dörtgen yassı kemiktir.',
    anatomicalLocation: 'Os frontale ile os occipitale arasında, orta hatta sutura sagittalis ile birleşir.',
    parts: ['Facies externa (Dış yüz)', 'Facies interna (A. meningea media olukları)'],
    landmarks: ['Tuber parietale', 'Linea temporalis superior ve inferior', 'Bregma (ön) ve Lambda (arka) birleşim noktaları'],
    articulations: [
      { label: 'Os frontale (Sutura coronalis)', boneId: 'os_frontale' },
      { label: 'Os occipitale (Sutura lambdoidea)', boneId: 'os_occipitale' },
      { label: 'Os temporale ve Os sphenoidale', boneId: 'os_temporale' },
    ],
    muscleAttachmentsSummary: 'Linea temporalis inferior’a m. temporalis, üst çizgiye fascia temporalis tutunur.',
    clinicalRelevance: 'Pterion bölgesine gelen yan kafa darbelerinde iç yüzündeki a. meningea media yırtılarak epidural hematom oluşturabilir.',
    lateralityTips: [{ axis: 'Konum', criterion: 'Konveks dış yüz dışa, a. meningea media olukları içe ve arkaya-yukarıya doğru yayılır.' }],
  },
  {
    id: 'os_occipitale',
    nameTr: 'Art Kafa (Oksipital) Kemiği',
    nameLa: 'Os occipitale',
    aliases: ['oksipital', 'occipital', 'inion', 'foramen magnum'],
    region: 'cranium',
    boneClass: 'yassı',
    side: 'unpaired',
    summary:
      'Kafatasının arka duvarını ve tabanını oluşturan, foramen magnum ile omuriliği geçiren ve Atlas (C1) ile eklem yapan ana kafatası kemiğidir.',
    anatomicalLocation: 'Kafatasının arka-alt bölümünde yer alır.',
    parts: ['Squama occipitalis', 'Pars basilaris', 'Partes laterales (Condylus occipitalis)'],
    landmarks: [
      'Protuberantia occipitalis externa (İnion — temel postür referansı)',
      'Linea nuchae superior ve inferior',
      'Foramen magnum ve Condylus occipitalis',
    ],
    articulations: [
      { label: 'Atlas C1 (Art. atlantooccipitalis)', boneId: 'atlas_c1' },
      { label: 'Os parietale (Sutura lambdoidea)', boneId: 'os_parietale' },
      { label: 'Os temporale ve Os sphenoidale', boneId: 'os_temporale' },
    ],
    muscleAttachmentsSummary:
      'M. trapezius üst lifleri, m. sternocleidomastoideus, m. splenius capitis, m. semispinalis capitis ve suboksipital kaslar tutunur.',
    clinicalRelevance:
      'Suboksipital kas gerginliği ve n. occipitalis major sıkışması servikojenik baş ağrısının temel kaynağıdır; suboksipital gevşetme teknikleri bu hatta uygulanır.',
    lateralityTips: [],
  },
  {
    id: 'os_temporale',
    nameTr: 'Şakak (Temporal) Kemiği',
    nameLa: 'Os temporale',
    aliases: ['temporal', 'şakak', 'mastoid', 'tme', 'tmj'],
    region: 'cranium',
    boneClass: 'düzensiz',
    side: 'paired',
    summary:
      'İşitme ve denge (vestibüler) organlarını barındıran, mandibula ile temporomandibular eklem (TME) kuran karmaşık yan kafatası kemiğidir.',
    anatomicalLocation: 'Kafatasının alt-yan duvarında, kulak çevresinde yer alır.',
    parts: ['Pars squamosa', 'Pars petrosa (İç kulak)', 'Pars tympanica', 'Processus mastoideus ve styloideus'],
    landmarks: ['Processus mastoideus (SCM tutunması)', 'Fossa mandibularis (TME yuvası)', 'Processus zygomaticus', 'Meatus acusticus externus'],
    articulations: [
      { label: 'Mandibula (Art. temporomandibularis)', boneId: 'mandibula' },
      { label: 'Os parietale, Os occipitale, Os sphenoidale ve Os zygomaticum', boneId: 'os_parietale' },
    ],
    muscleAttachmentsSummary:
      'Processus mastoideus’a m. sternocleidomastoideus, m. splenius capitis ve digastricus arka karnı; squamosa’ya m. temporalis tutunur.',
    clinicalRelevance:
      'TME disfonksiyonu, vestibüler rehabilitasyon (BPPV / iç kulak kanalları) ve n. facialis (CN VII) seyri (foramen stylomastoideum) açısından FTR’de önemlidir.',
    lateralityTips: [{ axis: 'Konum', criterion: 'Processus zygomaticus öne, processus mastoideus arkaya-aşağıya bakar.' }],
  },
  {
    id: 'os_sphenoidale',
    nameTr: 'Temel (Sfenoid) Kemiği',
    nameLa: 'Os sphenoidale',
    aliases: ['sfenoid', 'sphenoid', 'sella turcica'],
    region: 'cranium',
    boneClass: 'düzensiz',
    side: 'unpaired',
    summary:
      'Kafatası tabanının merkezinde kelebek/yarasa biçiminde yer alan ve tüm nörokraniyum kemikleriyle eklem yapan kilit taşı kemiktir.',
    anatomicalLocation: 'Orta kranial fossanın merkezinde, göz çukurlarının arkasında yer alır.',
    parts: ['Corpus (Sella turcica / hipofiz çukuru)', 'Ala major ve Ala minor', 'Processus pterygoideus'],
    landmarks: ['Sella turcica', 'Canalis opticus', 'Foramen rotundum, ovale ve spinosum'],
    articulations: [
      { label: 'Os frontale, Os parietale, Os temporale, Os occipitale ve Os ethmoidale', boneId: 'os_frontale' },
    ],
    muscleAttachmentsSummary: 'Processus pterygoideus’a çiğneme kaslarından m. pterygoideus medialis ve lateralis tutunur.',
    clinicalRelevance: 'Kraniyal sinirlerin (CN II–VI) kafatasından çıkış geçitlerini ve hipofiz bezini barındırır.',
    lateralityTips: [],
  },
  {
    id: 'os_ethmoidale',
    nameTr: 'Kalbur (Etmoid) Kemiği',
    nameLa: 'Os ethmoidale',
    aliases: ['etmoid', 'ethmoid', 'crista galli'],
    region: 'cranium',
    boneClass: 'düzensiz',
    side: 'unpaired',
    summary:
      'Burun boşluğunun tavanını, üst nazal septumu ve orbita medial duvarını oluşturan hafif, süngerimsi ve hava hücreli kemiktir.',
    anatomicalLocation: 'İki göz çukuru arasında, frontal kemiğin altında ve sfenoidin önünde yer alır.',
    parts: ['Lamina cribrosa (Koku siniri geçişi)', 'Lamina perpendicularis', 'Crista galli', 'Labyrinthus ethmoidalis'],
    landmarks: ['Crista galli (Falx cerebri tutunması)', 'Lamina cribrosa', 'Concha nasalis superior ve media'],
    articulations: [
      { label: 'Os frontale, Os sphenoidale, Maxilla ve Vomer', boneId: 'os_frontale' },
    ],
    muscleAttachmentsSummary: 'Kas tutunması yoktur; falx cerebri crista galli’ye tutunur.',
    clinicalRelevance: 'Ön kafa tabanı kırıklarında lamina cribrosa hasarıyla koku kaybı (anosmi) ve BOS rinoresi görülebilir.',
    lateralityTips: [],
  },
  {
    id: 'maxilla',
    nameTr: 'Üst Çene Kemiği',
    nameLa: 'Maxilla',
    aliases: ['maksilla', 'üst çene', 'maxilla'],
    region: 'cranium',
    boneClass: 'düzensiz',
    side: 'paired',
    summary:
      'Üst diş arkını taşıyan, sert damağın ön 2/3’ünü, burun yan duvarını ve orbita tabanını oluşturan çift yüz kemiğidir.',
    anatomicalLocation: 'Yüzün orta bölümünde, sağ ve sol olarak orta hatta birleşir.',
    parts: ['Corpus maxillae (Sinus maxillaris)', 'Processus frontalis, zygomaticus, alveolaris ve palatinus'],
    landmarks: ['Foramen infraorbitale', 'Spina nasalis anterior', 'Processus alveolaris'],
    articulations: [
      { label: 'Os frontale, Os zygomaticum, Os nasale ve karşı Maxilla', boneId: 'os_zygomaticum' },
    ],
    muscleAttachmentsSummary: 'Yüz mimik kasları (orbicularis oris, levator labii superioris, buccinator) tutunur.',
    clinicalRelevance: 'Le Fort yüz kırıkları ve trigeminal sinir maksiller dalı (V2) duyu muayenesinde önemlidir.',
    lateralityTips: [{ axis: 'Konum', criterion: 'Processus alveolaris altta, processus frontalis üst-medialdedir.' }],
  },
  {
    id: 'os_zygomaticum',
    nameTr: 'Elmacık Kemiği',
    nameLa: 'Os zygomaticum',
    aliases: ['zigoma', 'elmacık', 'zygomatic'],
    region: 'cranium',
    boneClass: 'düzensiz',
    side: 'paired',
    summary:
      'Yanağın belirgin kemik çıkıntısını, orbita dış duvarını ve temporal kemikle birlikte arcus zygomaticus’u oluşturan çift yüz kemiğidir.',
    anatomicalLocation: 'Yüzün yan-üst bölümünde, maksilla ile temporal kemik arasında yer alır.',
    parts: ['Processus frontalis', 'Processus temporalis (Arcus zygomaticus)', 'Facies lateralis ve orbitalis'],
    landmarks: ['Arcus zygomaticus (M. masseter başlangıcı)', 'Foramen zygomaticofaciale'],
    articulations: [
      { label: 'Maxilla, Os frontale, Os temporale ve Os sphenoidale', boneId: 'os_temporale' },
    ],
    muscleAttachmentsSummary: 'Alt kenarından m. masseter, dış yüzünden m. zygomaticus major ve minor başlar.',
    clinicalRelevance: 'Yüz travmalarında sık kırılır (tripod kırığı); m. masseter üzerinden çiğneme kuvvetlerini kafatasına iletir.',
    lateralityTips: [{ axis: 'Konum', criterion: 'Processus frontalis yukarı, processus temporalis arkaya uzanır.' }],
  },
  {
    id: 'os_nasale',
    nameTr: 'Burun Kemiği',
    nameLa: 'Os nasale',
    aliases: ['burun kemiği', 'nasal bone', 'nasion'],
    region: 'cranium',
    boneClass: 'yassı',
    side: 'paired',
    summary:
      'Burun sırtının üst kemik köprüsünü oluşturan iki küçük dikdörtgen yüz kemiğidir.',
    anatomicalLocation: 'İki maksilla frontal çıkıntısı arasında, alın kemiğinin hemen altında yer alır.',
    parts: ['Üst kalın kenar (frontal ile)', 'Alt ince kenar (burun kıkırdaklarıyla)'],
    landmarks: ['Nasion (Sutura frontonasalis orta noktası)'],
    articulations: [
      { label: 'Os frontale, Maxilla, Os ethmoidale ve karşı Os nasale', boneId: 'os_frontale' },
    ],
    muscleAttachmentsSummary: 'Üzerine m. procerus ve m. nasalis tutunur.',
    clinicalRelevance: 'Yüzde yüzeyel konumu nedeniyle en sık kırılan yüz kemiğidir.',
    lateralityTips: [{ axis: 'Konum', criterion: 'Kalın dar kenar üstte, geniş ince kenar altta yer alır.' }],
  },
  {
    id: 'vomer_facial_bones',
    nameTr: 'İç Yüz Kemikleri (Vomer, Palatin, Lakrimal, Konka)',
    nameLa: 'Vomer, Os palatinum, Os lacrimale, Concha nasalis inferior',
    aliases: ['vomer', 'palatin', 'lakrimal', 'konka', 'nazal septum'],
    region: 'cranium',
    boneClass: 'düzensiz',
    side: 'unpaired',
    summary:
      'Burun boşluğu iç bölmesini (vomer), sert damağın arka 1/3’ünü (palatin), gözyaşı kanal duvarını (lakrimal) ve alt burun konkasını oluşturan derin yüz kemikleridir.',
    anatomicalLocation: 'Burun boşluğu içinde, maksilla ve etmoid kemiklerin derin komşuluğunda yer alır.',
    parts: ['Vomer (Alt nazal septum)', 'Os palatinum (L biçimli damak kemiği)', 'Os lacrimale', 'Concha nasalis inferior'],
    landmarks: ['Septum nasi osseum', 'Lamina horizontalis ossis palatini'],
    articulations: [
      { label: 'Maxilla, Os ethmoidale ve Os sphenoidale', boneId: 'maxilla' },
    ],
    muscleAttachmentsSummary: 'Sert damak arka kenarına yumuşak damak kasları ve aponevrozu tutunur.',
    clinicalRelevance: 'Nazal septum deviasyonu ve üst solunum yolu hava akımı mekaniğinde rol oynar.',
    lateralityTips: [],
  },
];
