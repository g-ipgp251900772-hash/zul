import { DEFAULT_LEADERBOARD, MISSION_NODES, TAILOR_PATHWAYS } from '../data/curriculumData';
import { LeaderboardEntry, ScreenId, TailorLevel } from '../types/game';
import { getDetectiveRank } from './gameLogic';

export interface TutorContextPayload {
  screen: ScreenId;
  tailorLevel: TailorLevel;
  studentName: string;
  completedMissions: number[];
}

export interface PublicStudentBoardItem {
  id: string;
  name: string;
  className?: string;
  avatarId: string;
  points: number;
  missionsCompleted?: number;
  badgesCount?: number;
}

export function normalizeClassName(raw: string): string {
  const cleaned = raw.trim().replace(/\s+/g, ' ');
  if (!cleaned) return '';
  return cleaned
    .split(' ')
    .map((part) => (part.length > 0 ? part[0].toUpperCase() + part.slice(1) : ''))
    .join(' ');
}

export function buildStudentLookupKey(name: string, className: string): string {
  const normName = name.trim().toLowerCase().replace(/\s+/g, ' ');
  const normClass = className.trim().toLowerCase().replace(/\s+/g, ' ');
  return `${normName}::${normClass}`;
}

const VALID_TAILOR_LEVELS: ReadonlySet<string> = new Set([
  'mahir',
  'sederhana',
  'bimbingan',
  'sokongan_bahasa',
]);

export function normalizeTailorLevel(raw: unknown): TailorLevel {
  if (typeof raw === 'string' && VALID_TAILOR_LEVELS.has(raw)) {
    return raw as TailorLevel;
  }
  return 'sederhana';
}

export function getTailorLevelLabel(level: TailorLevel): string {
  return TAILOR_PATHWAYS[level]?.label ?? 'Tahap Sederhana';
}

export function getScreenMissionLabel(screen: ScreenId): string {
  switch (screen) {
    case 'daftar':
      return 'Pendaftaran Detektif';
    case 'peta':
      return 'Peta Kampung Penyayang';
    case 'tailor':
      return 'Semakan Laluan TAILOR';
    case 'misi1':
      return MISSION_NODES[0]?.title ?? 'Misi 1: Apa yang Berlaku?';
    case 'misi2':
      return MISSION_NODES[1]?.title ?? 'Misi 2: Misi Kita Hari Ini';
    case 'misi3':
      return MISSION_NODES[2]?.title ?? 'Misi 3: Baca dan Cari';
    case 'misi4':
      return MISSION_NODES[3]?.title ?? 'Misi 4: Apa yang Tersirat?';
    case 'misi5':
      return MISSION_NODES[4]?.title ?? 'Misi 5: Apa Tindakan Saya?';
    case 'misi6':
      return MISSION_NODES[5]?.title ?? 'Misi 6: Semak & Baiki';
    case 'misi7':
      return MISSION_NODES[6]?.title ?? 'Misi 7: Saya Boleh!';
    case 'pencapaian':
      return 'Papan Pendahulu & Kad Pencapaian';
    case 'guru_login':
      return 'Log Masuk Guru';
    case 'guru_dashboard':
      return 'Papan Pemuka Guru';
    default:
      return 'Kampung Penyayang';
  }
}

export function getTailorPedagogyRule(level: TailorLevel): string {
  switch (level) {
    case 'mahir':
      return (
        'Tahap Mahir: Cabar murid berfikir secara kritis (KBAT) dan beri justifikasi sendiri. ' +
        'Jangan berikan jawapan langsung; galakkan penggunaan kata hubung majmuk seperti "kerana", "supaya", atau "justeru".'
      );
    case 'sederhana':
      return (
        'Tahap Sederhana: Berikan petunjuk kata kunci yang jelas dan bimbingan dua langkah mudah tanpa terus memberi jawapan akhir.'
      );
    case 'bimbingan':
      return (
        'Perlukan Bimbingan: Gunakan ayat pendek, tunjukkan kata kunci penting secara jelas dalam teks atau situasi, ' +
        'dan beri soalan panduan langkah demi langkah.'
      );
    case 'sokongan_bahasa':
      return (
        'Perlukan Sokongan Bahasa: Gunakan kosa kata paling mudah dan mesra murid Tahun 5. ' +
        'Sediakan rangka ayat ringkas seperti "Saya akan ___ kerana ___" serta contoh perkataan mudah yang boleh ditiru.'
      );
  }
}

export function getMissionCurriculumSummary(screen: ScreenId): string {
  switch (screen) {
    case 'misi1':
      return 'Murid memerhati 5 kad situasi animasi (membantu jiran, gotong-royong, warga emas, rakan, kebersihan) dan menjawab siapa perlukan bantuan, tindakan serta sebab membantu.';
    case 'misi2':
      return 'Murid memahami objektif SK 2.1 / SP 2.1.1, Soalan Pemandu, dan produk akhir Kad Pencapaian (3 tersurat, 2 tersirat, 1 respons ayat lengkap).';
    case 'misi3':
      return 'Murid membaca teks "Masyarakat Penyayang" (kisah banjir rumah Pak Mat, Encik Lim ajak gotong-royong, Puan Aisyah masak nasi lemak, murid angkat barang ringan) dan mengenal pasti 3 maklumat TERSURAT.';
    case 'misi4':
      return 'Murid membandingkan tersurat dan tersirat menggunakan metafora Gunung Ais, memadankan petunjuk teks kepada kesimpulan peta minda, dan menjawab soalan tersirat.';
    case 'misi5':
      return 'Murid membina 1 respons lengkap (lisan atau tulisan) terhadap situasi membantu Mak Cik Aminah membersihkan halaman rumah selepas ribut dengan tindakan + kata hubung sebab.';
    case 'misi6':
      return 'Murid menyemak respons sendiri menggunakan senarai semak (huruf besar, titik, kata hubung sebab) dan menambah baik ayat di Papan Kelas Maya.';
    case 'misi7':
      return 'Murid menjawab Kuiz Saya Boleh (soalan tersurat, tersirat, respons) dan melengkapkan pentaksiran kendiri lampu isyarat.';
    case 'tailor':
      return 'Murid menjawab 3 soalan diagnostik ringkas untuk menentukan laluan pembelajaran TAILOR yang paling sesuai.';
    case 'pencapaian':
      return 'Murid melihat kedudukan di Papan Pendahulu Kelas serta Kad Pencapaian "Respons Saya terhadap Masyarakat Penyayang".';
    default:
      return 'Murid berada di Kampung Penyayang (Bahasa Melayu Tahun 5, Unit 1: Masyarakat Penyayang, SK 2.1 / SP 2.1.1).';
  }
}

/**
 * Menjana 3 soalan pantas yang disesuaikan dengan misi semasa dan tahap TAILOR murid.
 */
export function buildTutorQuickPrompts(
  screen: ScreenId,
  tailorLevel: TailorLevel = 'sederhana'
): string[] {
  if (tailorLevel === 'sokongan_bahasa') {
    switch (screen) {
      case 'misi3':
        return [
          'Apakah perkataan mudah untuk cari maklumat tersurat?',
          'Tolong tunjuk siapa watak dalam cerita Pak Mat.',
          'Apakah maksud sukarelawan dengan ayat mudah?',
        ];
      case 'misi4':
        return [
          'Apakah maksud tersirat dengan contoh mudah?',
          'Mengapa Puan Aisyah masak nasi lemak?',
          'Beri satu contoh nilai murni dalam cerita ini.',
        ];
      case 'misi5':
      case 'misi6':
        return [
          'Beri rangka ayat "Saya akan ... kerana ..."',
          'Apakah kata kerja yang sesuai untuk tolong jiran?',
          'Semak contoh ayat pendek untuk Mak Cik Aminah.',
        ];
      default:
        return [
          'Terangkan maksud tersurat dan tersirat secara mudah.',
          'Beri contoh ayat lengkap menggunakan kata "kerana".',
          'Apa langkah seterusnya untuk saya buat sekarang?',
        ];
    }
  }

  if (tailorLevel === 'mahir') {
    switch (screen) {
      case 'misi3':
        return [
          'Bagaimana membezakan fakta utama dengan huraian sampingan?',
          'Apakah petunjuk tersurat yang menyokong nilai kerjasama?',
          'Mengapa penulis menyebut peranan kanak-kanak dalam petikan?',
        ];
      case 'misi4':
        return [
          'Bagaimana membuktikan kesimpulan tersirat dengan bukti teks?',
          'Apakah kaitan peribahasa berat sama dipikul dengan cerita ini?',
          'Berikan cabaran soalan tersirat tambahan untuk saya!',
        ];
      case 'misi5':
      case 'misi6':
        return [
          'Bagaimana menggabung dua tindakan dengan kata hubung yang gramatis?',
          'Apakah justifikasi terbaik bagi kesan gotong-royong terhadap jiran?',
          'Semak cara menjadikan ayat respons saya lebih matang.',
        ];
      default:
        break;
    }
  }

  switch (screen) {
    case 'misi1':
      return [
        'Bagaimana cara mengenal siapa yang memerlukan bantuan?',
        'Mengapa kita perlu menolong jiran dan warga emas?',
        'Beri satu petunjuk untuk kad situasi ini.',
      ];
    case 'misi2':
      return [
        'Apa maksud Soalan Pemandu hari ini?',
        'Apakah yang perlu saya hasilkan pada akhir misi?',
        'Apa beza maklumat tersurat dan tersirat?',
      ];
    case 'misi3':
      return [
        'Bagaimana cara mencari maklumat tersurat dalam petikan?',
        'Beri satu petunjuk ayat penting tentang Pak Mat.',
        'Apa maksud sukarelawan dalam cerita ini?',
      ];
    case 'misi4':
      return [
        'Bagaimana cara meneka maklumat tersirat daripada petunjuk?',
        'Mengapa Puan Aisyah memasak nasi lemak untuk jiran?',
        'Apa maksud peribahasa ringan sama dijinjing?',
      ];
    case 'misi5':
    case 'misi6':
      return [
        'Bagaimana cara menulis ayat lengkap yang ada sebab?',
        'Beri contoh kata hubung yang sesuai untuk alasan.',
        'Bagaimana saya boleh baiki ayat saya supaya lebih baik?',
      ];
    case 'misi7':
      return [
        'Beri tip cepat sebelum menjawab kuiz!',
        'Bagaimana cara membezakan fakta tersurat dan tersirat?',
        'Apa maksud lampu isyarat pentaksiran kendiri?',
      ];
    case 'pencapaian':
      return [
        'Bagaimana cara saya naik ke pangkat lebih tinggi?',
        'Apa guna Kad Pencapaian Masyarakat Penyayang ini?',
        'Misi mana yang patut saya ulang untuk tambah mata?',
      ];
    default:
      return [
        'Apakah beza maklumat tersurat dan tersirat?',
        'Bagaimana cara mengumpul lebih banyak mata dan lencana?',
        'Bantu saya bina ayat lengkap dengan kata kerana.',
      ];
  }
}

/**
 * Menjana 'Petunjuk' khas mengikut Misi semasa DAN tahap TAILOR aktif apabila pelayan AI luar talian.
 */
export function buildAdaptiveHintFallback(
  screen: ScreenId,
  tailorLevel: TailorLevel,
  studentName = 'Detektif Muda'
): string {
  const name = studentName.trim() || 'Detektif Muda';

  switch (screen) {
    case 'misi1': {
      if (tailorLevel === 'mahir') {
        return `Petunjuk Tahap Mahir untuk ${name}: Perhatikan bukan sahaja siapa yang susah dalam gambar situasi, tetapi fikirkan kesan jangka panjang tindakan membantu itu terhadap perpaduan kampung.`;
      }
      if (tailorLevel === 'bimbingan') {
        return `Petunjuk Bimbingan untuk ${name}: Fokus pada 3 kata soal mudah — SIAPA (warga emas/jiran), APAKAH tindakannya (angkat barang/membersihkan), dan MENGAPA (meringankan beban).`;
      }
      if (tailorLevel === 'sokongan_bahasa') {
        return `Petunjuk Sokongan Bahasa untuk ${name}: Lihat gambar pada kad. Cari perkataan seperti "menolong", "warga emas", dan "bersama-sama". Tekan butang Dengar jika mahu dengar soalan dibaca.`;
      }
      return `Petunjuk Tahap Sederhana untuk ${name}: Klik setiap kad untuk melihat petunjuk situasi, kemudian padankan orang yang memerlukan bantuan dengan tindakan yang paling sesuai.`;
    }

    case 'misi2': {
      if (tailorLevel === 'mahir') {
        return `Petunjuk Tahap Mahir untuk ${name}: Kaitkan Soalan Pemandu dengan tiga bukti berbeza yang perlu kamu kumpul sepanjang misi — fakta jelas, makna tersembunyi, dan respons beretika.`;
      }
      if (tailorLevel === 'sokongan_bahasa') {
        return `Petunjuk Sokongan Bahasa untuk ${name}: Misi hari ini ada 3 langkah mudah: (1) Cari 3 fakta jelas, (2) Faham 2 maksud tersembunyi, (3) Tulis 1 ayat menolong jiran.`;
      }
      return `Petunjuk untuk ${name}: Baca satu demi satu objektif yang bertanda semak supaya kamu tahu apa yang perlu dicapai untuk melengkapkan Kad Pencapaian di hujung misi.`;
    }

    case 'misi3': {
      if (tailorLevel === 'mahir') {
        return `Petunjuk Tahap Mahir untuk ${name}: Jangan hanya memilih ayat yang panjang; kenal pasti ayat yang menyatakan peristiwa sebenar (banjir di rumah Pak Mat, ajakan Encik Lim, atau sumbangan makanan Puan Aisyah) serta buktikan dengan perkataan tepat dalam teks.`;
      }
      if (tailorLevel === 'bimbingan') {
        return `Petunjuk Bimbingan untuk ${name}: Gunakan butang Dengar dahulu. Cari ayat yang menyebut nama watak "Pak Mat", "Encik Lim", dan "Puan Aisyah" kerana di situlah terletaknya fakta tersurat yang jelas.`;
      }
      if (tailorLevel === 'sokongan_bahasa') {
        return `Petunjuk Sokongan Bahasa untuk ${name}: Maklumat tersurat ialah benda yang tertulis terang dalam cerita. Cuba cari perkataan "air sungai melimpah", "bergotong-royong", atau "nasi lemak".`;
      }
      return `Petunjuk Tahap Sederhana untuk ${name}: Semasa membaca petikan "Masyarakat Penyayang", tanya diri kamu: "Apakah kejadian atau perbuatan yang tertulis secara nyata dalam ayat ini?" Pilih 3 ayat fakta tersebut.`;
    }

    case 'misi4': {
      if (tailorLevel === 'mahir') {
        return `Petunjuk Tahap Mahir untuk ${name}: Lihat di bawah permukaan Gunung Ais — hubungkan tindakan kecil watak (contohnya kanak-kanak membawa penyapu dan plastik sampah) dengan nilai murni serta sikap tanggungjawab sosial mereka.`;
      }
      if (tailorLevel === 'bimbingan') {
        return `Petunjuk Bimbingan untuk ${name}: Tanya "Mengapakah watak berbuat begitu?". Contoh: Puan Aisyah memasak untuk sukarelawan -> petunjuk bahawa dia seorang yang pemurah dan prihatin. Klik butang "Mengapa?" jika perlukan bantuan.`;
      }
      if (tailorLevel === 'sokongan_bahasa') {
        return `Petunjuk Sokongan Bahasa untuk ${name}: Tersirat maksudnya sikap baik yang kita teka daripada perbuatan. Jika orang itu memberi makanan, maksudnya dia "pemurah" dan "baik hati".`;
      }
      return `Petunjuk Tahap Sederhana untuk ${name}: Gunakan peta minda untuk menyambungkan bukti dalam petikan dengan sifat terpuji penduduk kampung seperti prihatin, ikhlas, dan bekerjasama.`;
    }

    case 'misi5': {
      if (tailorLevel === 'mahir') {
        return `Petunjuk Tahap Mahir untuk ${name}: Bina respons yang menggabungkan dua tindakan konkrit membantu Mak Cik Aminah (contoh: menyapu daun kering dan menyusun pasu bunga) berserta alasan kesan keselamatan atau keharmonian menggunakan kata hubung yang tepat.`;
      }
      if (tailorLevel === 'bimbingan') {
        return `Petunjuk Bimbingan untuk ${name}: Pastikan ayat kamu ada 3 bahagian: (1) Saya akan..., (2) tindakan menolong Mak Cik Aminah, dan (3) kata hubung "kerana" atau "supaya" diikuti sebab yang baik.`;
      }
      if (tailorLevel === 'sokongan_bahasa') {
        return `Petunjuk Sokongan Bahasa untuk ${name}: Guna rangka ayat ini dan isikan tempat kosong: "Saya akan menolong Mak Cik Aminah menyapu daun kering kerana mahu halamannya bersih."`;
      }
      return `Petunjuk Tahap Sederhana untuk ${name}: Bayangkan kamu berada di halaman Mak Cik Aminah selepas ribut. Nyatakan apa yang akan kamu lakukan dan sebabnya menggunakan kata hubung "kerana" atau "supaya".`;
    }

    case 'misi6': {
      if (tailorLevel === 'mahir') {
        return `Petunjuk Tahap Mahir untuk ${name}: Semak kejelasan wacana ayat kamu — pastikan tiada pengulangan perkataan, ejaan nama khas (Mak Cik Aminah) bertanda huruf besar, dan alasan kamu mendalam serta matang.`;
      }
      if (tailorLevel === 'bimbingan') {
        return `Petunjuk Bimbingan untuk ${name}: Tandakan senarai semak satu per satu: Adakah pangkal ayat berhuruf besar? Adakah ada titik di hujung ayat? Adakah ada perkataan "kerana" atau "supaya"?`;
      }
      if (tailorLevel === 'sokongan_bahasa') {
        return `Petunjuk Sokongan Bahasa untuk ${name}: Semak tiga benda mudah ini: huruf besar di depan ("Saya..."), nama "Mak Cik Aminah" huruf besar, dan titik (.) di belakang ayat.`;
      }
      return `Petunjuk Tahap Sederhana untuk ${name}: Bandingkan ayat kamu dengan rakan di Papan Kelas Maya, kemudian tambah satu kata kerja khusus seperti "mengutip ranting kayu" supaya ayat lebih menarik.`;
    }

    case 'misi7': {
      if (tailorLevel === 'mahir') {
        return `Petunjuk Tahap Mahir untuk ${name}: Baca setiap pilihan jawapan kuiz dengan teliti dan bezakan antara fakta tersurat (tertulis jelas) dengan kesimpulan tersirat (nilai/sebab) sebelum memilih demi mengekalkan 3 nyawa hati!`;
      }
      if (tailorLevel === 'bimbingan') {
        return `Petunjuk Bimbingan untuk ${name}: Jangan tergesa-gesa! Jika soalan tentang nilai murni atau sikap watak, itu biasanya jawapan TERSIRAT. Jika menyebut nama, tempat, atau benda dalam teks, itu TERSURAT.`;
      }
      if (tailorLevel === 'sokongan_bahasa') {
        return `Petunjuk Sokongan Bahasa untuk ${name}: Tekan butang Dengar untuk setiap soalan kuiz. Cari kata kunci penting dalam soalan sebelum klik jawapan.`;
      }
      return `Petunjuk Tahap Sederhana untuk ${name}: Jawab dengan tenang sebelum masa tamat. Fikirkan perbezaan fakta nyata (tersurat) dengan kesimpulan nilai murni (tersirat) dan struktur ayat lengkap.`;
    }

    case 'pencapaian': {
      if (tailorLevel === 'mahir') {
        return `Petunjuk Tahap Mahir untuk ${name}: Semak Kad Pencapaian kamu untuk memastikan 3 maklumat tersurat, 2 tersirat, dan 1 respons lengkap saling berhubung. Muat turun PNG atau cetak sebagai bukti penguasaan SP 2.1.1!`;
      }
      return `Petunjuk untuk ${name}: Kamu boleh melihat kedudukan terkini di Papan Pendahulu Kelas dan memuat turun Kad Pencapaian sebagai gambar PNG atau cetakan. Jika mahu tambah mata, ulang misi yang belum mendapat 3 bintang!`;
    }

    default: {
      if (tailorLevel === 'mahir') {
        return `Petunjuk Tahap Mahir untuk ${name}: Di Kampung Penyayang, sentiasa tanya "Apakah bukti dalam teks?" untuk tersurat dan "Apakah nilai atau mesej terselindung?" untuk tersirat.`;
      }
      if (tailorLevel === 'sokongan_bahasa') {
        return `Petunjuk Sokongan Bahasa untuk ${name}: Pilih misi yang terbuka di Peta Kampung. Gunakan butang Dengar pada setiap teks dan cuba bina ayat bermula dengan "Saya akan...".`;
      }
      return `Petunjuk untuk ${name}: Ikut laluan misi dari Misi 1 hingga Misi 7 di Peta Kampung Penyayang. Gunakan keistimewaan laluan ${getTailorLevelLabel(tailorLevel)} kamu untuk mengumpul semua 6 lencana!`;
    }
  }
}

/**
 * Menggabungkan papan pendahulu kelas daripada pelayan, murid aktif, dan rakan kampung lalai.
 */
export function mergeClassLeaderboard(
  serverStudents: PublicStudentBoardItem[],
  currentStudentId: string,
  currentName: string,
  currentAvatarId: string,
  currentPoints: number,
  completedMissionsCount: number,
  badgesCount: number,
  currentClassName = ''
): LeaderboardEntry[] {
  const byId = new Map<string, LeaderboardEntry>();

  for (const s of serverStudents) {
    byId.set(s.id, {
      id: s.id,
      name: s.name,
      className: s.className,
      avatarId: s.avatarId,
      points: s.points,
      rank: getDetectiveRank(s.points),
      missionsCompleted: s.missionsCompleted,
      badgesCount: s.badgesCount,
      isCurrentUser: s.id === currentStudentId,
    });
  }

  if (currentName.trim()) {
    const existing = byId.get(currentStudentId);
    const mergedPoints = existing ? Math.max(existing.points, currentPoints) : currentPoints;
    byId.set(currentStudentId, {
      id: currentStudentId,
      name: currentName.trim(),
      className: currentClassName.trim() || existing?.className,
      avatarId: currentAvatarId,
      points: mergedPoints,
      rank: getDetectiveRank(mergedPoints),
      missionsCompleted: completedMissionsCount,
      badgesCount,
      isCurrentUser: true,
    });
  }

  for (const demo of DEFAULT_LEADERBOARD) {
    const alreadyHasSameName = Array.from(byId.values()).some(
      (entry) => entry.name.toLowerCase() === demo.name.toLowerCase()
    );
    if (!alreadyHasSameName && byId.size < 8) {
      byId.set(demo.id, {
        ...demo,
        missionsCompleted: demo.points >= 400 ? 6 : 4,
        badgesCount: demo.points >= 400 ? 5 : 3,
        isCurrentUser: false,
      });
    }
  }

  return Array.from(byId.values()).sort((a, b) => b.points - a.points);
}

/**
 * Jawapan bimbingan sandaran Bahasa Melayu Tahun 5 yang mesra kanak-kanak apabila luar talian.
 */
export function buildTutorFallbackReply(
  rawMessage: string,
  context: TutorContextPayload
): string {
  const q = rawMessage.toLowerCase();
  const name = context.studentName?.trim() || 'Detektif Muda';
  const tailorLevel = normalizeTailorLevel(context.tailorLevel);

  if (/\b(petunjuk|hint|tolong|bantu saya sekarang)\b/.test(q)) {
    return buildAdaptiveHintFallback(context.screen, tailorLevel, name);
  }

  if (/\b(tersurat|tersirat|beza|maksud)\b/.test(q)) {
    if (tailorLevel === 'sokongan_bahasa') {
      return (
        `Senang sahaja, ${name}! TERSURAT ialah ayat yang ditulis terang dalam cerita. ` +
        'TERSIRAT ialah sikap baik yang kita faham daripada cerita (contoh: suka menolong maksudnya baik hati).'
      );
    }
    if (tailorLevel === 'mahir') {
      return (
        `Soalan kritis yang baik, ${name}! Maklumat TERSURAT ialah fakta eksplisit yang dapat ditunjuk tepat dalam petikan, ` +
        'manakala maklumat TERSIRAT memerlukan penaakulan bukti teks untuk merumuskan nilai, sebab, atau sikap terselindung di sebalik tindakan watak.'
      );
    }
    return (
      `Soalan yang sangat bagus, ${name}! ` +
      'Maklumat TERSURAT ialah fakta yang tertulis jelas di dalam petikan — kamu boleh tunjuk terus ayatnya dalam cerita. ' +
      'Maklumat TERSIRAT pula seperti bahagian bawah gunung ais: tidak ditulis terus, tetapi kita simpulkan daripada perbuatan watak (contohnya Puan Aisyah masak nasi lemak menunjukkan dia pemurah dan prihatin).'
    );
  }

  if (/\b(ayat|bina|respons|kerana|supaya|baiki|misi 5|misi 6)\b/.test(q)) {
    const starter =
      tailorLevel === 'sokongan_bahasa'
        ? 'Cuba ikut rangka ini: "Saya akan menolong Mak Cik Aminah menyapu daun kering kerana ingin meringankan bebannya."'
        : tailorLevel === 'mahir'
        ? 'Cuba gabungkan dua tindakan bermakna dengan kata hubung "dan" serta alasan yang mendalam menggunakan "kerana" atau "supaya".'
        : 'Gunakan formula mudah ini: "Saya akan [tindakan membantu jiran] + kerana / supaya [sebab murni]."';
    return (
      `Mari kita bina ayat bersama-sama, ${name}! Pastikan ayat kamu ada tiga perkara: (1) siapa bertindak ("Saya akan..."), (2) tindakan membantu yang sesuai, dan (3) alasan menggunakan kata hubung seperti "kerana" atau "supaya". ${starter}`
    );
  }

  if (/\b(pak mat|petikan|misi 3|cari|sukarelawan|banjir)\b/.test(q)) {
    return (
      `Petunjuk untuk Misi 3 (${getTailorLevelLabel(tailorLevel)}), ${name}: baca semula perenggan tentang hujan lebat, tindakan Encik Lim mengajak jiran, dan peranan kanak-kanak mengangkat barang ringan. ` +
      'Fakta yang menyatakan tarikh, tempat, atau perbuatan sebenar watak itulah maklumat tersurat! (Perkataan "sukarelawan" bermaksud orang yang menolong dengan rela hati tanpa mengharapkan bayaran.)'
    );
  }

  if (/\b(mata|lencana|pangkat|kuiz|misi 7|kad pencapaian)\b/.test(q)) {
    return (
      `Hebat semangat kamu, ${name}! Kamu sudah menamatkan ${context.completedMissions.length} daripada 7 misi. ` +
      'Setiap misi yang diselesaikan memberi mata dan lencana baharu, manakala menjawab pantas dalam Kuiz Misi 7 memberi bonus masa. Buka halaman Papan & Kad untuk melihat kedudukan kelas dan mencetak Kad Pencapaian kamu!'
    );
  }

  if (/\b(game|bola|matematik|sains|politik|youtube|roblox|minecraft)\b/.test(q)) {
    return (
      `Hehe, ${name}, Cikgu Bestari ialah pembimbing khas untuk Bahasa Melayu Tahun 5 (Unit 1: Masyarakat Penyayang)! ` +
      'Mari kita fokus kembali pada misi membaca maklumat tersurat, tersirat dan membina ayat respons yang prihatin terhadap jiran ya.'
    );
  }

  return buildAdaptiveHintFallback(context.screen, tailorLevel, name);
}
