import {
  BadgeId,
  FeedbackEvaluation,
  LeaderboardEntry,
  TailorLevel,
} from '../types/game';
import { DEFAULT_LEADERBOARD, PASSAGE_SENTENCES } from '../data/curriculumData';

/**
 * Mengira jumlah patah perkataan dalam teks petikan bacaan.
 */
export function countPassageWords(): number {
  const fullText = PASSAGE_SENTENCES.map((s) => s.text).join(' ');
  return fullText
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

/**
 * Menentukan pangkat detektif berdasarkan jumlah mata terkumpul.
 */
export function getDetectiveRank(points: number): string {
  if (points >= 600) return 'Ketua Detektif Penyayang';
  if (points >= 420) return 'Detektif Cemerlang';
  if (points >= 220) return 'Detektif Muda';
  return 'Perantis Kampung';
}

/**
 * Mengesyorkan laluan TAILOR berdasarkan skor diagnostik (0-3) selepas Misi 1.
 */
export function recommendTailorLevel(diagnosticCorrect: number): TailorLevel {
  if (diagnosticCorrect >= 3) return 'mahir';
  if (diagnosticCorrect === 2) return 'sederhana';
  if (diagnosticCorrect === 1) return 'bimbingan';
  return 'sokongan_bahasa';
}

/**
 * Mengira bintang misi (1-3) berdasarkan nisbah ketepatan.
 */
export function calculateMissionStars(correct: number, total: number): number {
  if (total <= 0) return 3;
  const ratio = correct / total;
  if (ratio >= 0.85) return 3;
  if (ratio >= 0.5) return 2;
  return 1;
}

/**
 * Menambah lencana tanpa penduaan.
 */
export function unlockBadge(existing: BadgeId[], badge: BadgeId): BadgeId[] {
  if (existing.includes(badge)) return existing;
  return [...existing, badge];
}

/**
 * Semakan berasaskan peraturan (fallback jika AI tidak tersedia atau luar talian)
 * untuk menilai respons murid Tahun 5 secara mesra dan menggalakkan.
 */
export function evaluateMalayResponseRuleBased(responseRaw: string): FeedbackEvaluation {
  const text = responseRaw.trim();
  const lower = text.toLowerCase();
  const words = text.split(/\s+/).filter(Boolean);

  const hasSubjectAndVerb =
    /\b(saya|kami|kita|aku)\b/.test(lower) &&
    /\b(akan|mahu|hendak|ingin|tolong|menolong|bantu|membantu|sapu|menyapu|kutip|mengutip|cuci|mencuci|bersih|membersihkan|susun|menyusun|ajak|mengajak|beri|memberi)\b/.test(
      lower
    );

  const isCompleteSentence = words.length >= 6 && hasSubjectAndVerb;

  const hasReason = /\b(kerana|sebab|supaya|agar|untuk|demi)\b/.test(lower) && words.length >= 7;

  const relevantKeywords = [
    'jiran',
    'mak cik',
    'halaman',
    'rumah',
    'sapu',
    'menyapu',
    'kutip',
    'mengutip',
    'sampah',
    'daun',
    'ranting',
    'longkang',
    'bersih',
    'membersihkan',
    'tolong',
    'menolong',
    'bantu',
    'membantu',
    'gotong',
    'pasu',
    'beban',
    'kemas',
    'selamat',
    'prihatin',
    'sayang',
  ];
  const isRelevantToSituation = relevantKeywords.some((kw) => lower.includes(kw));

  let score = 0;
  if (isCompleteSentence) score += 1;
  if (hasReason) score += 1;
  if (isRelevantToSituation) score += 1;

  if (words.length < 3) {
    return {
      isCompleteSentence: false,
      hasReason: false,
      isRelevantToSituation: false,
      score: 1,
      praise: 'Bagus kerana berani mencuba!',
      comment: 'Jawapan kamu masih terlalu ringkas. Jom bina ayat yang lebih lengkap.',
      improvementTip:
        'Cuba guna rangka ini: "Saya akan menolong jiran menyapu halaman kerana ingin meringankan bebannya."',
      source: 'rule',
    };
  }

  let praise = 'Syabas, Detektif Muda!';
  let comment = '';
  let improvementTip = '';

  if (score === 3) {
    praise = 'Cemerlang sekali! Respons kamu sangat matang dan penyayang!';
    comment =
      'Ayat kamu lengkap, menepati situasi membantu jiran, dan mempunyai alasan yang sangat jelas.';
    improvementTip =
      'Kekalkan penggunaan kata hubung seperti "kerana" atau "supaya" dan pastikan ada titik di hujung ayat.';
  } else if (score === 2) {
    praise = 'Bagus! Hampir sempurna!';
    if (!hasReason) {
      comment = 'Tindakan kamu sesuai dan ayat mudah difahami, cuma alasannya belum dinyatakan.';
      improvementTip =
        'Tambahkan perkataan "kerana" atau "supaya" diikuti sebab, contohnya "...kerana halaman yang bersih lebih selamat."';
    } else if (!isCompleteSentence) {
      comment = 'Idea kamu bagus dan ada sebab, tetapi struktur ayat perlu dilengkapkan.';
      improvementTip = 'Mulakan ayat dengan "Saya akan membantu..." supaya menjadi ayat penyata yang lengkap.';
    } else {
      comment = 'Ayat kamu lengkap, tetapi cuba kaitkan lebih jelas dengan situasi membersihkan halaman jiran.';
      improvementTip = 'Sebutkan tindakan khusus seperti menyapu daun kering atau mengutip ranting kayu.';
    }
  } else {
    praise = 'Usaha yang baik! Teruskan mencuba!';
    comment = 'Kamu sudah ada idea awal. Mari kita kemaskan ayat supaya lebih lengkap dan bersebab.';
    improvementTip =
      'Gunakan formula mudah: "Saya akan [tindakan] di halaman jiran kerana [alasan murni].".';
  }

  return {
    isCompleteSentence,
    hasReason,
    isRelevantToSituation,
    score: Math.max(1, score),
    praise,
    comment,
    improvementTip,
    source: 'rule',
  };
}

/**
 * Mengemas kini papan pendahulu sesi tempatan dan menyusun mengikut mata tertinggi.
 */
export function buildUpdatedLeaderboard(
  playerName: string,
  avatarId: string,
  points: number,
  baseEntries: LeaderboardEntry[] = DEFAULT_LEADERBOARD
): LeaderboardEntry[] {
  const filtered = baseEntries.filter((e) => !e.isCurrentUser && e.id !== 'current-user');
  const currentUserEntry: LeaderboardEntry = {
    id: 'current-user',
    name: playerName.trim() || 'Detektif Muda',
    avatarId,
    points,
    rank: getDetectiveRank(points),
    isCurrentUser: true,
  };

  return [...filtered, currentUserEntry].sort((a, b) => b.points - a.points);
}

/**
 * Mengira markah soalan kuiz dengan bonus masa & rentetan (streak).
 */
export function calculateQuizQuestionPoints(isCorrect: boolean, secondsLeft: number, streak: number): number {
  if (!isCorrect) return 0;
  const base = 20;
  const timeBonus = Math.min(10, Math.max(0, Math.floor(secondsLeft / 3)));
  const streakBonus = streak >= 2 ? 5 : 0;
  return base + timeBonus + streakBonus;
}
