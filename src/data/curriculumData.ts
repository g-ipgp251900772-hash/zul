import {
  AvatarOption,
  BadgeInfo,
  IcebergQuestion,
  LeaderboardEntry,
  MindMapPair,
  Mission1Card,
  PadletPost,
  PassageSentence,
  QuizQuestion,
  TailorLevel,
} from '../types/game';

export const CURRICULUM_META = {
  appName: 'Detektif Penyayang: Misi Cari Maklumat!',
  subject: 'Bahasa Melayu Tahun 5',
  skill: 'Kemahiran Membaca',
  theme: 'Kemasyarakatan',
  unit: 'Unit 1: Masyarakat Penyayang',
  sk: '2.1 Asas membaca dan memahami',
  sp: '2.1.1 Membaca dan memahami maklumat tersurat dan tersirat untuk memberikan respons',
  guidingQuestion:
    'Bagaimanakah kita dapat memahami mesej sesuatu teks dan memberikan respons yang sesuai?',
  objectives: [
    'Mengenal pasti sekurang-kurangnya 3 maklumat tersurat berdasarkan teks.',
    'Menjelaskan sekurang-kurangnya 2 maklumat tersirat berdasarkan teks.',
    'Memberikan sekurang-kurangnya 1 respons yang sesuai secara lisan dan bertulis menggunakan ayat lengkap.',
  ],
  finalProduct: 'Kad Pencapaian: Respons Saya terhadap Masyarakat Penyayang',
};

export const AVATAR_OPTIONS: AvatarOption[] = [
  { id: 'harimau', name: 'Detektif Belang', animal: 'Harimau Malaya', accentColor: '#EA580C', bgColor: '#FFEDD5' },
  { id: 'kancil', name: 'Detektif Kancil', animal: 'Sang Kancil', accentColor: '#0284C7', bgColor: '#E0F2FE' },
  { id: 'enggang', name: 'Detektif Enggang', animal: 'Burung Enggang', accentColor: '#16A34A', bgColor: '#DCFCE7' },
  { id: 'penyu', name: 'Detektif Penyu', animal: 'Penyu Belimbing', accentColor: '#0D9488', bgColor: '#CCFBF1' },
  { id: 'orangutan', name: 'Detektif Rimba', animal: 'Orangutan', accentColor: '#D97706', bgColor: '#FEF3C7' },
  { id: 'beruang', name: 'Detektif Madu', animal: 'Beruang Madu', accentColor: '#7C3AED', bgColor: '#EDE9FE' },
];

export const BADGE_CATALOG: BadgeInfo[] = [
  {
    id: 'pemerhati_tajam',
    title: 'Pemerhati Tajam',
    description: 'Berjaya memerhati dan menjawab soalan rangsangan situasi kampung.',
    missionNumber: 1,
  },
  {
    id: 'detektif_tersurat',
    title: 'Detektif Tersurat',
    description: 'Mengenal pasti 3 maklumat tersurat dengan tepat daripada teks.',
    missionNumber: 3,
  },
  {
    id: 'pakar_tersirat',
    title: 'Pakar Tersirat',
    description: 'Berjaya merungkai makna tersirat di sebalik gunung ais teks.',
    missionNumber: 4,
  },
  {
    id: 'hati_penyayang',
    title: 'Hati Penyayang',
    description: 'Memberikan respons tindakan prihatin dengan ayat lengkap.',
    missionNumber: 5,
  },
  {
    id: 'pembaiki_hebat',
    title: 'Pembaiki Hebat',
    description: 'Menyemak dan menambah baik respons di papan kelas maya.',
    missionNumber: 6,
  },
  {
    id: 'juara_kampung',
    title: 'Juara Kampung Penyayang',
    description: 'Menamatkan semua 7 misi dengan cemerlang!',
    missionNumber: 7,
  },
];

export const TAILOR_PATHWAYS: Record<
  TailorLevel,
  {
    label: string;
    shortDesc: string;
    supportFeature: string;
    colorClass: string;
  }
> = {
  mahir: {
    label: 'Tahap Mahir',
    shortDesc: 'Kenal pasti maklumat sendiri dan berikan justifikasi kritis.',
    supportFeature: 'Cabaran justifikasi kendiri tanpa petunjuk automatik.',
    colorClass: 'bg-sky-100 text-sky-900 border-sky-300',
  },
  sederhana: {
    label: 'Tahap Sederhana',
    shortDesc: 'Gunakan kata kunci dan peta minda untuk merungkai makna.',
    supportFeature: 'Paparan kata kunci penting dan bimbingan peta minda.',
    colorClass: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  },
  bimbingan: {
    label: 'Perlukan Bimbingan',
    shortDesc: 'Gunakan gambar, kata kunci, soalan panduan dan butang Petunjuk.',
    supportFeature: 'Butang Petunjuk interaktif dan sorotan kata kunci.',
    colorClass: 'bg-amber-100 text-amber-900 border-amber-300',
  },
  sokongan_bahasa: {
    label: 'Perlukan Sokongan Bahasa',
    shortDesc: 'Gunakan rangka ayat "Saya akan ... kerana ...", bank perkataan dan audio penuh.',
    supportFeature: 'Bank perkataan boleh klik, rangka ayat berpandu dan audio penuh.',
    colorClass: 'bg-orange-100 text-orange-900 border-orange-300',
  },
};

export const MISSION_NODES = [
  { num: 1, title: 'Misi 1: Apa yang Berlaku?', zone: 'Dataran Situasi', duration: '5 min', badge: 'Pemerhati Tajam' },
  { num: 2, title: 'Misi 2: Misi Kita Hari Ini', zone: 'Pondok Cikgu Bestari', duration: '5 min', badge: 'Persediaan' },
  { num: 3, title: 'Misi 3: Baca dan Cari', zone: 'Rumah Pak Mat', duration: '10 min', badge: 'Detektif Tersurat' },
  { num: 4, title: 'Misi 4: Apa yang Tersirat?', zone: 'Gunung Ais Ilmu', duration: '10 min', badge: 'Pakar Tersirat' },
  { num: 5, title: 'Misi 5: Apa Tindakan Saya?', zone: 'Halaman Jiran', duration: '5 min', badge: 'Hati Penyayang' },
  { num: 6, title: 'Misi 6: Semak & Baiki', zone: 'Dinding Kelas Maya', duration: '5 min', badge: 'Pembaiki Hebat' },
  { num: 7, title: 'Misi 7: Saya Boleh!', zone: 'Pentas Juara', duration: '5 min', badge: 'Juara Kampung' },
];

export const MISSION_1_CARDS: Mission1Card[] = [
  {
    id: 'kad-jiran',
    title: 'Membantu Jiran',
    zoneName: 'Rumah Jiran',
    svgType: 'jiran',
    shortSummary: 'Amir membantu Mak Cik Siti mengangkat beg barang dapur yang berat.',
    questions: [
      {
        id: 'j1',
        prompt: 'Apakah yang berlaku?',
        options: [
          'Mak Cik Siti membawa barang dapur yang berat pulang dari kedai.',
          'Amir sedang bermain basikal di padang.',
        ],
        correctIndex: 0,
        clue: 'Lihat beg plastik yang penuh di tangan Mak Cik Siti.',
      },
      {
        id: 'j2',
        prompt: 'Siapakah yang memerlukan bantuan?',
        options: ['Mak Cik Siti', 'Pemandu bas'],
        correctIndex: 0,
        clue: 'Wanita warga emas yang membawa barang berat itu ialah jiran Amir.',
      },
      {
        id: 'j3',
        prompt: 'Apakah tindakan yang dilakukan?',
        options: [
          'Amir membantu mengangkat beg barang hingga ke pintu rumah.',
          'Amir terus masuk ke dalam rumah tanpa menyapa.',
        ],
        correctIndex: 0,
        clue: 'Tindakan prihatin ialah menghulurkan tangan meringankan beban.',
      },
      {
        id: 'j4',
        prompt: 'Mengapakah kita perlu membantu orang lain?',
        options: [
          'Supaya beban mereka menjadi ringan dan hubungan kejiranan erat.',
          'Supaya mendapat hadiah wang tunai setiap hari.',
        ],
        correctIndex: 0,
        clue: 'Membantu jiran memupuk kasih sayang dan perpaduan kampung.',
      },
    ],
  },
  {
    id: 'kad-gotong',
    title: 'Gotong-royong',
    zoneName: 'Padang Kampung',
    svgType: 'gotong',
    shortSummary: 'Penduduk kampung bekerjasama membersihkan balai raya dan parit.',
    questions: [
      {
        id: 'g1',
        prompt: 'Apakah yang berlaku?',
        options: [
          'Penduduk kampung berkumpul membersihkan kawasan balai raya.',
          'Penduduk kampung sedang menonton perlawanan bola sepak.',
        ],
        correctIndex: 0,
        clue: 'Perhatikan penyapu, cangkul dan beg sampah di tangan mereka.',
      },
      {
        id: 'g2',
        prompt: 'Siapakah yang memerlukan bantuan?',
        options: [
          'Seluruh komuniti kampung agar persekitaran bersih dan selamat.',
          'Pelancong dari luar negara sahaja.',
        ],
        correctIndex: 0,
        clue: 'Kebersihan kampung ialah tanggungjawab dan manfaat bersama.',
      },
      {
        id: 'g3',
        prompt: 'Apakah tindakan yang dilakukan?',
        options: [
          'Mereka mengutip sampah, menyapu daun dan mencuci longkang bersama.',
          'Mereka membiarkan sampah bertaburan di tepi jalan.',
        ],
        correctIndex: 0,
        clue: 'Setiap orang melakukan tugasan secara muafakat.',
      },
      {
        id: 'g4',
        prompt: 'Mengapakah kita perlu membantu orang lain?',
        options: [
          'Kerja yang berat menjadi ringan apabila dilakukan bersama-sama.',
          'Untuk menunjuk-nunjuk kepada kampung sebelah.',
        ],
        correctIndex: 0,
        clue: 'Ingat peribahasa: berat sama dipikul, ringan sama dijinjing.',
      },
    ],
  },
  {
    id: 'kad-warga-emas',
    title: 'Membantu Warga Emas',
    zoneName: 'Rumah Warga Emas',
    svgType: 'warga_emas',
    shortSummary: 'Mei Ling memimpin tangan Datuk Tan melintas jalan dengan selamat.',
    questions: [
      {
        id: 'w1',
        prompt: 'Apakah yang berlaku?',
        options: [
          'Datuk Tan hendak melintas jalan raya yang sibuk di hadapan klinik.',
          'Datuk Tan sedang berjoging di taman bunga.',
        ],
        correctIndex: 0,
        clue: 'Perhatikan lintasan belang dan tongkat Datuk Tan.',
      },
      {
        id: 'w2',
        prompt: 'Siapakah yang memerlukan bantuan?',
        options: ['Datuk Tan yang sudah berusia', 'Kanak-kanak yang sedang berlari'],
        correctIndex: 0,
        clue: 'Warga emas memerlukan perhatian supaya selamat melintas.',
      },
      {
        id: 'w3',
        prompt: 'Apakah tindakan yang dilakukan?',
        options: [
          'Mei Ling memimpin tangan Datuk Tan melintas di lintasan belang.',
          'Mei Ling melintas jalan seorang diri dengan laju.',
        ],
        correctIndex: 0,
        clue: 'Tindakan berhemah memastikan keselamatan warga emas.',
      },
      {
        id: 'w4',
        prompt: 'Mengapakah kita perlu membantu orang lain?',
        options: [
          'Untuk menjaga keselamatan dan menghormati golongan warga emas.',
          'Kerana tidak ada kerja lain di rumah.',
        ],
        correctIndex: 0,
        clue: 'Menghormati orang tua ialah amalan mulia masyarakat penyayang.',
      },
    ],
  },
  {
    id: 'kad-rakan',
    title: 'Membantu Rakan',
    zoneName: 'Taman Permainan',
    svgType: 'rakan',
    shortSummary: 'Adam membantu Danish yang terjatuh dari basikal dan mengutip bukunya.',
    questions: [
      {
        id: 'r1',
        prompt: 'Apakah yang berlaku?',
        options: [
          'Danish terjatuh semasa mengayuh basikal lalu buku-bukunya bertaburan.',
          'Danish memenangi pingat emas lumba basikal.',
        ],
        correctIndex: 0,
        clue: 'Lihat basikal yang tumbang dan buku di atas rumput.',
      },
      {
        id: 'r2',
        prompt: 'Siapakah yang memerlukan bantuan?',
        options: ['Danish yang cedera ringan dan kesusahan', 'Penjaga kedai runcit'],
        correctIndex: 0,
        clue: 'Rakan yang terjatuh perlukan pertolongan segera.',
      },
      {
        id: 'r3',
        prompt: 'Apakah tindakan yang dilakukan?',
        options: [
          'Adam membantu Danish bangun dan mengutip buku-bukunya.',
          'Adam ketawa melihat rakannya terjatuh.',
        ],
        correctIndex: 0,
        clue: 'Rakan sejati sentiasa menolong ketika kesusahan.',
      },
      {
        id: 'r4',
        prompt: 'Mengapakah kita perlu membantu orang lain?',
        options: [
          'Agar persahabatan menjadi lebih mesra dan saling menyayangi.',
          'Supaya rakan berasa takut kepada kita.',
        ],
        correctIndex: 0,
        clue: 'Empati membina persekitaran sekolah dan kampung yang harmoni.',
      },
    ],
  },
  {
    id: 'kad-kebersihan',
    title: 'Membersihkan Persekitaran',
    zoneName: 'Taman Hijau',
    svgType: 'kebersihan',
    shortSummary: 'Siti dan rakan-rakan mengasingkan botol plastik dan tin ke dalam tong kitar semula.',
    questions: [
      {
        id: 'k1',
        prompt: 'Apakah yang berlaku?',
        options: [
          'Murid-murid mengutip botol plastik di taman untuk dikitar semula.',
          'Murid-murid membuang sampah ke dalam sungai.',
        ],
        correctIndex: 0,
        clue: 'Lihat tiga tong kitar semula berwarna biru, coklat dan jingga.',
      },
      {
        id: 'k2',
        prompt: 'Siapakah yang memerlukan bantuan?',
        options: [
          'Alam sekitar dan penduduk taman yang mahukan kawasan bersih.',
          'Penjual ais krim sahaja.',
        ],
        correctIndex: 0,
        clue: 'Taman yang bersih menjamin kesihatan semua penduduk.',
      },
      {
        id: 'k3',
        prompt: 'Apakah tindakan yang dilakukan?',
        options: [
          'Mereka memungut sampah dan mengasingkannya mengikut jenis tong.',
          'Mereka menendang botol plastik ke dalam semak.',
        ],
        correctIndex: 0,
        clue: 'Mengitar semula menjaga kelestarian alam.',
      },
      {
        id: 'k4',
        prompt: 'Mengapakah kita perlu membantu orang lain?',
        options: [
          'Supaya kampung kekal indah, sihat dan bebas daripada penyakit.',
          'Kerana disuruh untuk merosakkan taman.',
        ],
        correctIndex: 0,
        clue: 'Menjaga kebersihan ialah tanda kita menyayangi masyarakat.',
      },
    ],
  },
];

export const TAILOR_DIAGNOSTIC_QUESTIONS = [
  {
    id: 'td1',
    question: 'Baca ayat ini: "Ali membawa payung kerana hari hujan." Mengapakah Ali membawa payung?',
    options: ['Kerana hari hujan', 'Kerana hari panas terik'],
    correctIndex: 0,
  },
  {
    id: 'td2',
    question: 'Jika kawan kamu tersenyum lebar selepas menerima hadiah, apakah perasaan tersiratnya?',
    options: ['Dia berasa sangat gembira', 'Dia berasa sangat marah'],
    correctIndex: 0,
  },
  {
    id: 'td3',
    question: 'Pilih ayat respons yang paling lengkap dan sopan:',
    options: [
      'Saya akan menolong nenek mengangkat beg kerana beg itu sangat berat.',
      'Tolong nenek angkat beg.',
    ],
    correctIndex: 0,
  },
];

// Petikan asli "Masyarakat Penyayang" (190 patah perkataan, sesuai Tahun 5)
export const PASSAGE_TITLE = 'Masyarakat Penyayang';

export const PASSAGE_SENTENCES: PassageSentence[] = [
  {
    id: 's1',
    paragraph: 1,
    text: 'Pada hujung minggu lalu, hujan lebat turun tanpa henti di Kampung Harmoni sehingga menyebabkan air sungai melimpah ke dalam rumah Pak Mat.',
    isTersuratKey: true,
    tersuratSummary: 'Hujan lebat menyebabkan air sungai melimpah masuk ke dalam rumah Pak Mat.',
    keywordHint: 'hujan lebat / air sungai melimpah',
    feedbackCorrect: 'Tepat sekali! Ayat ini menyatakan kejadian banjir di rumah Pak Mat secara jelas.',
  },
  {
    id: 's2',
    paragraph: 1,
    text: 'Pak Mat ialah seorang warga emas yang tinggal bersendirian kerana anak-anaknya bekerja di ibu kota.',
    isTersuratKey: true,
    tersuratSummary: 'Pak Mat ialah warga emas yang tinggal bersendirian.',
    keywordHint: 'warga emas / tinggal bersendirian',
    feedbackCorrect: 'Bagus! Fakta tentang Pak Mat sebagai warga emas dinyatakan terus dalam teks.',
  },
  {
    id: 's3',
    paragraph: 1,
    text: 'Apabila air banjir mula surut pada awal pagi, lantai rumah Pak Mat dipenuhi lumpur tebal dan ranting kayu.',
    isTersuratKey: false,
    feedbackWrong: 'Ayat ini memang fakta teks, tetapi fokus pada 3 maklumat utama tentang bantuan penduduk dan keadaan Pak Mat ya!',
  },
  {
    id: 's4',
    paragraph: 2,
    text: 'Melihat kesusahan itu, Encik Lim selaku ketua kampung segera mengajak penduduk setempat beramai-ramai mengadakan aktiviti gotong-royong.',
    isTersuratKey: true,
    tersuratSummary: 'Encik Lim mengajak penduduk kampung bergotong-royong membantu Pak Mat.',
    keywordHint: 'Encik Lim / aktiviti gotong-royong',
    feedbackCorrect: 'Hebat! Tindakan ketua kampung menganjurkan gotong-royong tertulis dengan jelas.',
  },
  {
    id: 's5',
    paragraph: 2,
    text: 'Mereka membawa penyapu, baldi, dan hos air untuk mencuci ruang tamu serta halaman rumah Pak Mat.',
    isTersuratKey: true,
    tersuratSummary: 'Penduduk membawa penyapu, baldi dan hos air untuk mencuci rumah Pak Mat.',
    keywordHint: 'penyapu, baldi, dan hos air',
    feedbackCorrect: 'Syabas! Senarai peralatan pembersihan itu ialah maklumat tersurat yang tepat.',
  },
  {
    id: 's6',
    paragraph: 2,
    text: 'Di bawah terik matahari pagi, para pemuda langsung tidak mengeluh walaupun peluh membasahi baju mereka.',
    isTersuratKey: false,
    feedbackWrong: 'Petunjuk ini sangat berguna untuk mencari maksud TERSIRAT dalam Misi 4 nanti! Cuba cari ayat fakta tindakan atau kejadian.',
  },
  {
    id: 's7',
    paragraph: 3,
    text: 'Sementara itu, Puan Aisyah dan beberapa orang jiran wanita pula memasak nasi lemak serta membancuh minuman panas untuk diagihkan kepada semua sukarelawan.',
    isTersuratKey: true,
    tersuratSummary: 'Puan Aisyah dan jiran wanita memasak nasi lemak dan membancuh minuman panas untuk sukarelawan.',
    keywordHint: 'memasak nasi lemak / minuman panas',
    feedbackCorrect: 'Cemerlang! Sumbangan makanan oleh Puan Aisyah dinyatakan dengan sangat jelas.',
  },
  {
    id: 's8',
    paragraph: 3,
    text: 'Sekumpulan murid Tahun Lima, termasuk Amir dan Mei Ling, sanggup menangguhkan permainan bola sepak di padang bagi membantu mengangkat barang ringan seperti kotak buku ke tempat yang lebih tinggi.',
    isTersuratKey: true,
    tersuratSummary: 'Amir, Mei Ling dan murid Tahun Lima membantu mengangkat kotak buku ke tempat tinggi.',
    keywordHint: 'Amir dan Mei Ling / mengangkat barang ringan',
    feedbackCorrect: 'Betul! Peranan kanak-kanak membantu mengangkat kotak buku tercatat terus dalam petikan.',
  },
  {
    id: 's9',
    paragraph: 4,
    text: 'Menjelang tengah hari, rumah Pak Mat kembali bersih, kemas dan selesa seperti sediakala.',
    isTersuratKey: false,
    feedbackWrong: 'Hampir tepat! Ayat ini menunjukkan hasil akhir; cuba pilih ayat yang menyebut tindakan atau keadaan asal Pak Mat dan jiran.',
  },
  {
    id: 's10',
    paragraph: 4,
    text: 'Pak Mat mengesat air mata kegembiraan sambil tersenyum lebar lalu mengucapkan ribuan terima kasih kepada semua jiran yang ikhlas membantunya pada hari tersebut.',
    isTersuratKey: false,
    feedbackWrong: 'Ayat ini menyimpan banyak makna tersirat tentang perasaan Pak Mat! Simpan petunjuk ini untuk Misi 4.',
  },
];

export const MISSION_4_MINDMAP: MindMapPair[] = [
  {
    id: 'mm1',
    clueText: 'Puan Aisyah dan jiran memasak nasi lemak serta minuman panas untuk sukarelawan.',
    impliedText: 'Penduduk kampung sangat prihatin, pemurah dan menjaga kebajikan sukarelawan.',
    explanation: 'Walaupun teks tidak menulis perkataan "pemurah", tindakan berkongsi makanan membuktikan sikap saling menyayangi.',
  },
  {
    id: 'mm2',
    clueText: 'Amir dan Mei Ling sanggup menangguhkan permainan bola sepak untuk mengangkat kotak buku.',
    impliedText: 'Murid-murid bersikap bertanggungjawab dan mengutamakan bantuan kepada jiran yang susah.',
    explanation: 'Mereka rela mengorbankan masa bermain demi menolong Pak Mat.',
  },
  {
    id: 'mm3',
    clueText: 'Para pemuda langsung tidak mengeluh walaupun berpeluh di bawah terik matahari.',
    impliedText: 'Mereka melakukan kerja sukarela dengan hati yang ikhlas dan bersemangat tinggi.',
    explanation: 'Tidak mengeluh semasa penat menandakan keikhlasan dan semangat perpaduan yang kuat.',
  },
];

export const MISSION_4_ICEBERG_QUESTIONS: IcebergQuestion[] = [
  {
    id: 'ice1',
    question: 'Mengapakah Pak Mat mengesat air mata kegembiraan sambil tersenyum lebar?',
    options: [
      'Pak Mat berasa amat terharu dan bersyukur kerana jiran-jirannya sangat mengambil berat.',
      'Pak Mat berasa sedih kerana rumah baharunya masih kotor.',
      'Pak Mat tidak suka melihat kanak-kanak datang ke rumahnya.',
    ],
    correctIndex: 0,
    textClue: 'Pak Mat tinggal bersendirian, lalu penduduk bergotong-royong hingga rumahnya kembali bersih dan dia mengesat air mata kegembiraan.',
    whyExplanation: 'Air mata kegembiraan dan senyuman lebar menunjukkan perasaan terharu serta syukur yang mendalam apabila dibantu semasa kesusahan.',
  },
  {
    id: 'ice2',
    question: 'Apakah nilai murni masyarakat Kampung Harmoni walaupun terdiri daripada pelbagai kaum (Encik Lim, Puan Aisyah, Mei Ling, Amir)?',
    options: [
      'Mereka hidup bersatu padu dan saling membantu tanpa mengira kaum atau usia.',
      'Mereka hanya membantu jiran yang mempunyai pertalian keluarga sahaja.',
      'Mereka bersaing untuk mendapat pujian ketua kampung.',
    ],
    correctIndex: 0,
    textClue: 'Encik Lim mengajak penduduk, Puan Aisyah memasak, serta Amir dan Mei Ling turut sama mengangkat barang.',
    whyExplanation: 'Penglibatan pelbagai kaum dan peringkat umur dalam satu misi membuktikan keharmonian dan perpaduan kampung yang utuh.',
  },
  {
    id: 'ice3',
    question: 'Apakah yang dapat kita simpulkan tentang keselamatan barang-barang Pak Mat jika hujan lebat berlaku lagi?',
    options: [
      'Barang penting Pak Mat lebih selamat daripada kerosakan air banjir kerana diletakkan di tempat tinggi.',
      'Kotak buku Pak Mat sengaja dibiarkan di halaman rumah.',
      'Pak Mat terpaksa membeli semua perabot baharu setiap minggu.',
    ],
    correctIndex: 0,
    textClue: 'Murid Tahun Lima membantu mengangkat barang ringan seperti kotak buku ke tempat yang lebih tinggi.',
    whyExplanation: 'Tindakan memindahkan barang ke tempat lebih tinggi ialah langkah bijak untuk melindunginya daripada terkena air banjir.',
  },
];

export const MISSION_5_WORD_BANK = [
  'menyapu daun kering',
  'mengutip ranting kayu',
  'membantu membersihkan longkang',
  'menyusun pasu bunga',
  'halaman rumahnya kembali bersih dan selamat',
  'meringankan beban jiran yang memerlukan',
  'menunjukkan sikap masyarakat penyayang',
  'dapat mengelakkan pembiakan nyamuk aedes',
];

export const MISSION_6_CHECKLIST = [
  'Adakah jawapan saya berkaitan dengan situasi membersihkan halaman rumah jiran?',
  'Adakah nilai atau maklumat tersirat (sikap prihatin/tanggungjawab) dapat difahami?',
  'Adakah tindakan yang dipilih sesuai dan selamat dilakukan oleh murid Tahun 5?',
  'Adakah saya menyertakan alasan yang jelas menggunakan kata hubung seperti "kerana" atau "supaya"?',
  'Adakah ayat yang ditulis merupakan ayat lengkap (ada subjek dan predikat)?',
  'Adakah ejaan, huruf besar dan tanda noktah digunakan dengan betul?',
];

export const INITIAL_PADLET_POSTS: PadletPost[] = [
  {
    id: 'p1',
    author: 'Siti Nurhaliza (5 Cemerlang)',
    avatarId: 'kancil',
    text: 'Saya akan membantu Mak Cik Aminah mengutip ranting kayu di halamannya kerana saya ingin meringankan beban beliau.',
    reactions: [
      { emoji: '❤️', count: 5 },
      { emoji: '👏', count: 4 },
    ],
    friendComment: 'Bagus Siti! Tindakan mengutip ranting sangat sesuai dan ayat kamu lengkap.',
    friendName: 'Amir',
  },
  {
    id: 'p2',
    author: 'Amirul Hakim (5 Bestari)',
    avatarId: 'harimau',
    text: 'Saya akan menolong jiran menyapu daun gugur dan membuang sampah ke dalam tong supaya halaman rumahnya bersih serta selamat.',
    reactions: [
      { emoji: '🌟', count: 6 },
      { emoji: '👍', count: 3 },
    ],
    friendComment: 'Wah, alasan "bersih serta selamat" sangat bernas!',
    friendName: 'Mei Ling',
  },
  {
    id: 'p3',
    author: 'Mei Ling (5 Pintar)',
    avatarId: 'enggang',
    text: 'Saya akan mengajak adik membantu menyusun semula pasu bunga yang tumbang kerana amalan bantu-membantu mengeratkan hubungan kejiranan.',
    reactions: [
      { emoji: '💐', count: 4 },
      { emoji: '👏', count: 5 },
    ],
    friendComment: 'Idea yang hebat! Mengajak adik menunjukkan semangat kerjasama keluarga.',
    friendName: 'Siti',
  },
];

export const MISSION_7_QUIZ: QuizQuestion[] = [
  {
    id: 'q1',
    type: 'mcq',
    category: 'tersurat',
    question: 'Apakah maksud maklumat TERSURAT dalam sesuatu petikan?',
    options: [
      'Maklumat yang dinyatakan secara jelas dan bertulis terus dalam teks.',
      'Maklumat tersembunyi yang tiada kaitan dengan cerita.',
      'Andaian sendiri tanpa membaca teks.',
    ],
    correctAnswer: 'Maklumat yang dinyatakan secara jelas dan bertulis terus dalam teks.',
    hint: 'Ingat bahagian atas gunung ais yang mudah dilihat.',
    explanation: 'Tersurat bermaksud isi yang tertulis secara terang-terangan dalam petikan.',
  },
  {
    id: 'q2',
    type: 'true_false',
    category: 'tersurat',
    question: 'BENAR atau PALSU: Dalam petikan "Masyarakat Penyayang", anak-anak Pak Mat tinggal bersamanya di kampung.',
    options: ['BENAR', 'PALSU'],
    correctAnswer: 'PALSU',
    hint: 'Semak perenggan pertama petikan tentang di mana anak-anak Pak Mat bekerja.',
    explanation: 'Pernyataan itu PALSU kerana Pak Mat tinggal bersendirian dan anak-anaknya bekerja di ibu kota.',
  },
  {
    id: 'q3',
    type: 'mcq',
    category: 'tersurat',
    question: 'Siapakah yang memasak nasi lemak untuk sukarelawan gotong-royong?',
    options: [
      'Puan Aisyah dan beberapa orang jiran wanita',
      'Amir dan Mei Ling',
      'Encik Lim dan Pak Mat',
    ],
    correctAnswer: 'Puan Aisyah dan beberapa orang jiran wanita',
    hint: 'Lihat perenggan ketiga petikan.',
    explanation: 'Puan Aisyah dan jiran wanita menyediakan nasi lemak serta minuman panas.',
  },
  {
    id: 'q4',
    type: 'true_false',
    category: 'tersirat',
    question: 'BENAR atau PALSU: Maklumat tersirat ibarat bahagian gunung ais di bawah permukaan air yang perlu ditafsir menggunakan petunjuk teks.',
    options: ['BENAR', 'PALSU'],
    correctAnswer: 'BENAR',
    hint: 'Ingat metafora Gunung Ais dalam Misi 4.',
    explanation: 'BENAR! Kita menggabungkan petunjuk teks dengan pemikiran kritis untuk memahami makna tersirat.',
  },
  {
    id: 'q5',
    type: 'mcq',
    category: 'tersirat',
    question: 'Para pemuda tidak mengeluh walaupun berpeluh di bawah terik matahari. Apakah maklumat tersirat daripada sikap mereka?',
    options: [
      'Mereka ikhlas membantu dan mempunyai semangat kerjasama yang tinggi.',
      'Mereka tidak berasa panas langsung.',
      'Mereka dipaksa bekerja oleh Pak Mat.',
    ],
    correctAnswer: 'Mereka ikhlas membantu dan mempunyai semangat kerjasama yang tinggi.',
    hint: 'Mengapakah seseorang sanggup bekerja keras tanpa merungut?',
    explanation: 'Kesanggupan bekerja tanpa rungutan melambangkan keikhlasan dan keprihatinan.',
  },
  {
    id: 'q6',
    type: 'fill_blank',
    category: 'respons',
    question: 'Lengkapkan ayat respons ini: "Saya akan menolong jiran menyapu halaman ________ halaman itu bersih dan selesa."',
    options: ['supaya', 'tetapi', 'walaupun'],
    correctAnswer: 'supaya',
    hint: 'Pilih kata hubung yang menyatakan tujuan atau sebab yang positif.',
    explanation: 'Kata hubung "supaya" sesuai digunakan untuk menerangkan tujuan atau kesan baik sesuatu tindakan.',
  },
  {
    id: 'q7',
    type: 'guess_word',
    category: 'tersirat',
    question: 'Teka perkataan nilai murni (8 huruf): Sikap mengambil berat dan sudi menolong orang yang dalam kesusahan. (P _ _ H _ T _ _)',
    options: ['PRIHATIN', 'PEMALAS', 'SOMBONG'],
    correctAnswer: 'PRIHATIN',
    hint: 'Bermula dengan huruf P dan berakhir dengan N.',
    explanation: 'PRIHATIN bermaksud mengambil berat terhadap kesusahan orang lain.',
  },
  {
    id: 'q8',
    type: 'match_pair',
    category: 'tersirat',
    question: 'Padankan petunjuk teks dengan maksud tersirat yang paling tepat:',
    matchPairs: [
      { left: 'Mengangkat kotak buku ke tempat tinggi', right: 'Menyelamatkan barang daripada rosak' },
      { left: 'Mengesat air mata kegembiraan', right: 'Terharu dan amat bersyukur' },
    ],
    correctAnswer: 'padan_semua',
    hint: 'Fikirkan tujuan dan perasaan di sebalik setiap tindakan.',
    explanation: 'Kedua-dua padanan menggambarkan pemikiran kritis tentang sebab dan perasaan.',
  },
  {
    id: 'q9',
    type: 'mcq',
    category: 'respons',
    question: 'Pilih respons yang PALING SESUAI apabila melihat rakan sekelas tercicir buku di koridor:',
    options: [
      'Saya akan membantunya mengutip buku itu kerana dia memerlukan pertolongan segera.',
      'Saya akan berjalan terus supaya tidak lambat ke kantin.',
      'Tolong kutip.',
    ],
    correctAnswer: 'Saya akan membantunya mengutip buku itu kerana dia memerlukan pertolongan segera.',
    hint: 'Pilih ayat lengkap yang mengandungi tindakan baik dan alasan munasabah.',
    explanation: 'Respons terbaik menggunakan ayat lengkap, tindakan membantu, dan alasan yang jelas.',
  },
  {
    id: 'q10',
    type: 'fill_blank',
    category: 'tersurat',
    question: 'Pilih perkataan yang tepat daripada teks: "Amir dan Mei Ling sanggup menangguhkan permainan ________ untuk membantu Pak Mat."',
    options: ['bola sepak', 'badminton', 'congkak'],
    correctAnswer: 'bola sepak',
    hint: 'Apakah permainan di padang yang disebut dalam perenggan 3?',
    explanation: 'Dalam perenggan 3, murid Tahun Lima menangguhkan permainan bola sepak di padang.',
  },
];

export const DEFAULT_LEADERBOARD: LeaderboardEntry[] = [
  { id: 'bot-1', name: 'Detektif Siti', avatarId: 'kancil', points: 480, rank: 'Detektif Cemerlang' },
  { id: 'bot-2', name: 'Detektif Amir', avatarId: 'harimau', points: 420, rank: 'Detektif Muda' },
  { id: 'bot-3', name: 'Detektif Mei Ling', avatarId: 'enggang', points: 390, rank: 'Detektif Muda' },
  { id: 'bot-4', name: 'Detektif Danish', avatarId: 'penyu', points: 280, rank: 'Perantis Kampung' },
];
