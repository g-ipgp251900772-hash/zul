import { ClassEditableConfig, StudentProgressRecord } from '../types/game';
import { CURRICULUM_META } from '../data/curriculumData';

export function getDefaultClassConfig(): ClassEditableConfig {
  return {
    guidingQuestion: CURRICULUM_META.guidingQuestion,
    mission5Situation:
      'Kamu melihat jiran kamu, Mak Cik Aminah, memerlukan bantuan untuk membersihkan kawasan halaman rumahnya selepas ribut. Apakah tindakan yang akan kamu lakukan? Mengapa?',
    quizSecondsPerQuestion: 30,
    unlockAllMissions: false,
    teacherAnnouncement: '',
    customQuizQuestions: [],
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Mengira ringkasan statistik kelas untuk paparan papan pemuka guru.
 */
export function computeClassSummary(students: StudentProgressRecord[]) {
  const totalStudents = students.length;
  if (totalStudents === 0) {
    return {
      totalStudents: 0,
      avgCompletedMissions: 0,
      avgPoints: 0,
      avgQuizCorrect: 0,
      needsSupportCount: 0,
    };
  }

  const sumMissions = students.reduce((s, st) => s + st.completedMissions.length, 0);
  const sumPoints = students.reduce((s, st) => s + st.points, 0);
  const sumQuiz = students.reduce((s, st) => s + st.quizCorrectCount, 0);
  const needsSupportCount = students.filter(
    (st) => st.tailorLevel === 'bimbingan' || st.tailorLevel === 'sokongan_bahasa'
  ).length;

  return {
    totalStudents,
    avgCompletedMissions: Number((sumMissions / totalStudents).toFixed(1)),
    avgPoints: Math.round(sumPoints / totalStudents),
    avgQuizCorrect: Number((sumQuiz / totalStudents).toFixed(1)),
    needsSupportCount,
  };
}

/**
 * Menjana rentetan CSV selamat untuk laporan PBD guru.
 */
export function buildStudentsCsv(students: StudentProgressRecord[]): string {
  const escapeCell = (val: string | number) => {
    const str = String(val).replace(/"/g, '""');
    return `"${str}"`;
  };

  const header = [
    'Nama Murid',
    'Kelas',
    'Laluan TAILOR',
    'Misi Selesai (/7)',
    'Jumlah Mata',
    'Skor Kuiz Betul (/10)',
    'Lencana (/6)',
    'Respons Terbaik Misi 6',
    'Catatan Guru',
    'Kemas Kini Terakhir',
  ];

  const rows = students.map((st) => [
    escapeCell(st.playerName),
    escapeCell(st.className || '-'),
    escapeCell(st.tailorLevel),
    escapeCell(st.completedMissions.length),
    escapeCell(st.points),
    escapeCell(st.quizCorrectCount),
    escapeCell(st.badges.length),
    escapeCell(st.mission6ImprovedResponse || st.mission5Response || '-'),
    escapeCell(st.teacherNote || '-'),
    escapeCell(st.updatedAt),
  ]);

  return [header.map(escapeCell).join(','), ...rows.map((r) => r.join(','))].join('\n');
}
