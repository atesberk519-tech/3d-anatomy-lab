import type { NerveStructure } from '../types/anatomy';

/**
 * `nerves.glb` (380 mesh) %100 kapsamı için ek 11 doğrulanmış kraniyal, otonom,
 * torakal ve pleksus dalı FTR nöroanatomi kartı (Netter / Gray's / Sobotta).
 */
export const EXTRA_NERVES_DATA: NerveStructure[] = [
  {
    id: 'n_trigeminus',
    nameTr: 'Trigeminal Sinir (CN V)',
    nameLa: 'Nervus trigeminus (V1 Ophthalmicus, V2 Maxillaris, V3 Mandibularis)',
    aliases: ['trigeminal', 'cn v', 'v1', 'v2', 'v3', 'mandibular', 'maxillary', 'ophthalmic', 'lingual', 'mental'],
    plexus: 'cranial_other',
    spinalRoots: 'Pons (CN V)',
    nerveType: 'mixed',
    courseSummary:
      'Yüzün ana duyu siniri ve çiğneme kaslarının motor siniridir; ganglion trigeminale’den üç ana dala (V1 oftalmik, V2 maksiller, V3 mandibular) ayrılır.',
    innervatedMuscleIds: ['masseter', 'temporalis', 'pterygoidei', 'suprahyoidei'],
    sensoryArea: 'Yüz derisi, alın, yanak, çene, kornea, burun/ağız mukozası ve dilin ön 2/3 genel duyusu.',
    clinicalRelevance:
      'Trigeminal nevralji (yüzde elektrik çarpması tarzında ağrı) ve çiğneme kasları/TME rehabilitasyonunda temel kraniyal sinirdir.',
  },
  {
    id: 'n_facialis',
    nameTr: 'Fasiyal Sinir (CN VII)',
    nameLa: 'Nervus facialis (CN VII)',
    aliases: ['fasiyal', 'facial', 'cn vii', 'bell paralizisi', 'chorda tympani'],
    plexus: 'cranial_other',
    spinalRoots: 'Pons (CN VII)',
    nerveType: 'mixed',
    courseSummary:
      'Meatus acusticus internus ve fasiyal kanaldan geçip foramen stylomastoideum’dan çıkarak parotis bezi içinde 5 motor dala ayrılır.',
    innervatedMuscleIds: ['mimik_kaslari', 'suprahyoidei'],
    sensoryArea: 'Dilin ön 2/3 tat duyusu (chorda tympani aracılığıyla).',
    clinicalRelevance:
      'Periferik yüz felcinde (Bell paralizisi) etkilenen tarafta tüm yüz mimik kasları (alın dahil) felç olur; FTR’de House-Brackmann evrelemesi ve mimik eğitimi uygulanır.',
  },
  {
    id: 'n_vagus',
    nameTr: 'Vagus Siniri (CN X)',
    nameLa: 'Nervus vagus (CN X)',
    aliases: ['vagus', 'cn x', 'parasempatik'],
    plexus: 'cranial_other',
    spinalRoots: 'Bulbus / Medulla oblongata (CN X)',
    nerveType: 'mixed',
    courseSummary:
      'En uzun kraniyal sinirdir; boyundan göğüs ve karın boşluğuna inerek kalp, akciğer, larinks, farenks ve sindirim sistemine parasempatik ve motor lifler taşır.',
    innervatedMuscleIds: ['farenks_larenks_dil'],
    sensoryArea: 'Larinks, farenks, dış kulak yolu küçük bölümü ve torakoabdominal organların visseral duyusu.',
    clinicalRelevance:
      'Yutma (disfaji), ses kısıklığı (n. laryngeus recurrens) ve kardiyopulmoner rehabilitasyonda otonom (vagal tonus / kalp hızı değişkenliği) düzenlemede kritiktir.',
  },
  {
    id: 'n_hypoglossus_glossopharyngeus',
    nameTr: 'Glossofaringeal (CN IX) ve Hipoglossal (CN XII) Sinirler',
    nameLa: 'Nervus glossopharyngeus (IX) et Nervus hypoglossus (XII)',
    aliases: ['glossofaringeal', 'hipoglossal', 'cn ix', 'cn xii', 'yutma', 'dil siniri'],
    plexus: 'cranial_other',
    spinalRoots: 'Bulbus (CN IX, CN XII)',
    nerveType: 'mixed',
    courseSummary:
      'CN IX farenks duyusu ve yutma refleksini (öğürme refleksi aferenti), CN XII ise dilin tüm intrinsik ve (palatoglossus hariç) ekstrinsik kaslarını yönetir.',
    innervatedMuscleIds: ['farenks_larenks_dil'],
    sensoryArea: 'Dilin arka 1/3 genel ve tat duyusu, farenks mukozası (CN IX).',
    clinicalRelevance:
      'CN XII felcinde dil dışarı çıkarıldığında lezyon tarafına sapar; inme sonrası disfaji ve konuşma terapisinde değerlendirilir.',
  },
  {
    id: 'cranial_special_sensory',
    nameTr: 'Özel Duyu ve Okülomotor Kraniyal Sinirler (CN I, II, III, IV, VI, VIII)',
    nameLa: 'Nn. olfactorius (I), opticus (II), oculomotorius (III), trochlearis (IV), abducens (VI), vestibulocochlearis (VIII)',
    aliases: ['olfactory', 'optic', 'oculomotor', 'trochlear', 'abducens', 'vestibulocochlear', 'vestibular', 'cochlear', 'denge'],
    plexus: 'cranial_other',
    spinalRoots: 'Beyin sapı ve ön beyin (CN I–IV, VI, VIII)',
    nerveType: 'mixed',
    courseSummary:
      'Koku (I), görme (II), göz hareketleri (III, IV, VI) ve işitme/denge (VIII) fonksiyonlarını yöneten kraniyal sinirlerdir.',
    innervatedMuscleIds: ['ekstraokuler_kaslar'],
    sensoryArea: 'Koku, görme, işitme ve vestibüler denge/baş ivmelenme algısı.',
    clinicalRelevance:
      'Vestibüler rehabilitasyonda CN VIII (vestibüler nörinit, BPPV, labirentit) ve göz-baş koordinasyonunda (VOR) CN III/IV/VI doğrudan değerlendirilir.',
  },
  {
    id: 'nn_intercostales',
    nameTr: 'İnterkostal Sinirler (T1–T11)',
    nameLa: 'Nervi intercostales (T1–T11)',
    aliases: ['interkostal sinir', 'intercostal nerves', 'torakal dermatom', 'zona'],
    plexus: 'spinal_cord',
    spinalRoots: 'T1–T11 ön dalları',
    nerveType: 'mixed',
    courseSummary:
      'Kaburgaların alt kenarındaki sulcus costae içinde interkostal damarlarla birlikte göğüs ve karın duvarını segmental olarak çevreler.',
    innervatedMuscleIds: [
      'intercostales',
      'serratus_posterior',
      'rectus_abdominis',
      'obliquus_externus',
      'obliquus_internus',
      'transversus_abdominis',
    ],
    sensoryArea: 'T4 meme başı, T10 göbek deliği referanslı göğüs ve karın duvarı dermatomları.',
    clinicalRelevance:
      'T4 ve T10 dermatomları omurilik yaralanması (ASIA) seviye tespitinde standart referanstır; interkostal nevralji göğüs duvarında kuşak tarzı ağrı yapar.',
  },
  {
    id: 'truncus_sympathicus',
    nameTr: 'Sempatik Trunkus ve Ganglionlar (Otonom Sinir Sistemi)',
    nameLa: 'Truncus sympathicus et Ganglia trunci sympathici',
    aliases: ['sempatik', 'sympathetic', 'otonom', 'ganglion', 'crps', 'horner'],
    plexus: 'cranial_other',
    spinalRoots: 'T1–L2 (Torakolomber sempatik çıkış)',
    nerveType: 'mixed',
    courseSummary:
      'Omurganın her iki yanında kafatası tabanından koksikse kadar uzanan paravertebral sempatik ganglion zinciridir.',
    innervatedMuscleIds: [],
    sensoryArea: 'Damar tonusu, ter bezleri ve visseral otonom düzenleme.',
    clinicalRelevance:
      'Kompleks Bölgesel Ağrı Sendromu (CRPS / Refleks Sempatik Distrofi), T6 üstü SCI’de otonomik disrefleksi ve servikal sempatik hasarda Horner sendromu ile ilişkilidir.',
  },
  {
    id: 'plexus_lumbalis_branches',
    nameTr: 'Lumbal Pleksus Kasık Dalları (İliohipogastrik, İlioinguinal, Genitofemoral)',
    nameLa: 'Nn. iliohypogastricus, ilioinguinalis et genitofemoralis',
    aliases: ['iliohipogastrik', 'ilioinguinal', 'genitofemoral', 'kasık ağrısı'],
    plexus: 'lumbar',
    spinalRoots: 'T12–L2',
    nerveType: 'mixed',
    courseSummary:
      'M. psoas major ve m. quadratus lumborum üzerinden geçip alt karın duvarına ve kasık kanalına dağılan üst lumbal pleksus dallarıdır.',
    innervatedMuscleIds: ['obliquus_internus', 'transversus_abdominis'],
    sensoryArea: 'Kasık bölgesi, üst gluteal yan alan, pubis ve üst-iç uyluk derisi.',
    clinicalRelevance:
      'Kasık fıtığı cerrahisi veya alt karın kesileri sonrası nöropatik kasık ağrısı ve kremaster refleksi (L1–L2) muayenesinde önemlidir.',
  },
  {
    id: 'n_pudendus_post_fem_cut',
    nameTr: 'Pudendal Sinir ve Posterior Femoral Kutanöz Sinir',
    nameLa: 'Nervus pudendus et Nervus cutaneus femoris posterior',
    aliases: ['pudendal', 'alcock kanalı', 'posterior femoral cutaneous', 'pelvik ağrı'],
    plexus: 'sacral',
    spinalRoots: 'S1–S4',
    nerveType: 'mixed',
    courseSummary:
      'Foramen infrapiriforme’den geçer; pudendal sinir spina ischiadica etrafından Alcock kanalına girerken posterior femoral kutanöz sinir uyluk arka yüzüne iner.',
    innervatedMuscleIds: ['pelvic_floor_muscles'],
    sensoryArea: 'Perine bölgesi (pudendal) ve uyluk arka yüzü ile popliteal fossa derisi.',
    clinicalRelevance:
      'Bisikletçilerde veya uzun oturmada Alcock kanalında pudendal sinir tuzaklanması kronik pelvik ağrı ve pelvik taban disfonksiyonuna yol açar.',
  },
  {
    id: 'brachial_cutaneous_pectoral',
    nameTr: 'Brakiyal Pleksus Pektoral, Subskapular ve Kutanöz Dalları',
    nameLa: 'Nn. pectorales, subscapulares, subclavius et cutanei brachii/antebrachii',
    aliases: ['pektoral sinir', 'subskapular', 'kutanöz kol', 'antebrachial cutaneous', 'subclavian nerve'],
    plexus: 'brachial',
    spinalRoots: 'C5–T1',
    nerveType: 'mixed',
    courseSummary:
      'Brakiyal pleksusun göğüs ön duvarı (pektoral), omuz arka duvarı (subskapular) motor dalları ile kol/ön kol deri duyusunu taşıyan kutanöz sinirleridir.',
    innervatedMuscleIds: [
      'pectoralis_major',
      'pectoralis_minor',
      'subscapularis',
      'teres_major',
      'subclavius',
    ],
    sensoryArea: 'Kol ve ön kolun medial, lateral ve posterior deri alanları (C5–T1 dermatomları).',
    clinicalRelevance:
      'Torasik Çıkış Sendromu (TOS) ve brakiyal pleksopati elektrodiyagnostik (EMG/NCS) testlerinde medial/lateral antebrakiyal kutanöz sinirler tanısaldır.',
  },
  {
    id: 'n_gluteus_inferior',
    nameTr: 'İnferior Gluteal Sinir',
    nameLa: 'Nervus gluteus inferior',
    aliases: ['inferior gluteal', 'gluteus maximus siniri'],
    plexus: 'sacral',
    spinalRoots: 'L5–S2',
    nerveType: 'motor',
    courseSummary:
      'Foramen infrapiriforme’den (m. piriformis altından) çıkıp doğrudan m. gluteus maximus’un derin yüzüne girer.',
    innervatedMuscleIds: ['gluteus_maximus'],
    sensoryArea: 'Saf motor sinirdir.',
    clinicalRelevance:
      'Hasarında merdiven çıkma, sandalyeden kalkma ve koşmada kalça ekstansiyon gücü belirgin düşer ("gluteus maximus lurch" yürüyüşü).',
  },
  {
    id: 'n_obturatorius_internus',
    nameTr: 'Obturatorius İnternus Siniri (Sakral Pleksus Dalı)',
    nameLa: 'Nervus musculi obturatorii interni',
    aliases: ['obturator internus', 'gemellus superior', 'sakral pleksus motor dalı'],
    plexus: 'sacral',
    spinalRoots: 'L5–S2',
    nerveType: 'motor',
    courseSummary:
      'Sakral pleksusun doğrudan motor dalıdır (siyatik sinirden ayrılmaz); foramen infrapiriforme’den çıkıp spina ischiadica etrafından dönerek foramen ischiadicum minus yoluyla m. obturatorius internus’a girer.',
    innervatedMuscleIds: ['deep_hip_external_rotators'],
    sensoryArea: 'Saf motor sinirdir.',
    clinicalRelevance:
      'Derin gluteal sendrom ve pelvik travmalarda kalça dış rotasyon stabilizasyonunda rol oynayan m. obturatorius internus ve m. gemellus superior’u innerve eder.',
  },
];
