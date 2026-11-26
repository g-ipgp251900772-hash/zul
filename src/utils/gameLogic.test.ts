import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildUpdatedLeaderboard,
  calculateMissionStars,
  calculateQuizQuestionPoints,
  countPassageWords,
  evaluateMalayResponseRuleBased,
  getDetectiveRank,
  recommendTailorLevel,
  unlockBadge,
} from './gameLogic';
import { buildStudentsCsv, computeClassSummary } from './teacherHelpers';
import {
  buildAdaptiveHintFallback,
  buildStudentLookupKey,
  buildTutorFallbackReply,
  buildTutorQuickPrompts,
  getScreenMissionLabel,
  getTailorLevelLabel,
  mergeClassLeaderboard,
  normalizeClassName,
} from './tutorLogic';

test('Petikan Masyarakat Penyayang mempunyai antara 180 hingga 220 patah perkataan', () => {
  const words = countPassageWords();
  assert.ok(words >= 180 && words <= 220, `Bilangan perkataan ialah ${words}, di luar julat 180-220`);
});

test('Pangkat detektif meningkat mengikut mata', () => {
  assert.equal(getDetectiveRank(0), 'Perantis Kampung');
  assert.equal(getDetectiveRank(220), 'Detektif Muda');
  assert.equal(getDetectiveRank(420), 'Detektif Cemerlang');
  assert.equal(getDetectiveRank(600), 'Ketua Detektif Penyayang');
});

test('Cadangan laluan TAILOR tepat berdasarkan skor diagnostik', () => {
  assert.equal(recommendTailorLevel(3), 'mahir');
  assert.equal(recommendTailorLevel(2), 'sederhana');
  assert.equal(recommendTailorLevel(1), 'bimbingan');
  assert.equal(recommendTailorLevel(0), 'sokongan_bahasa');
});

test('Pengiraan bintang misi memberi 1 hingga 3 bintang', () => {
  assert.equal(calculateMissionStars(5, 5), 3);
  assert.equal(calculateMissionStars(3, 5), 2);
  assert.equal(calculateMissionStars(1, 5), 1);
});

test('Penambahan lencana tidak menduplikasi lencana sedia ada', () => {
  const b1 = unlockBadge([], 'pemerhati_tajam');
  const b2 = unlockBadge(b1, 'pemerhati_tajam');
  assert.deepEqual(b2, ['pemerhati_tajam']);
});

test('Penilai respons peraturan BM mengenal pasti ayat lengkap bersebab dengan tepat', () => {
  const good = evaluateMalayResponseRuleBased(
    'Saya akan membantu Mak Cik Aminah menyapu daun kering di halaman rumahnya kerana ingin meringankan bebannya.'
  );
  assert.equal(good.isCompleteSentence, true);
  assert.equal(good.hasReason, true);
  assert.equal(good.isRelevantToSituation, true);
  assert.equal(good.score, 3);

  const missingReason = evaluateMalayResponseRuleBased(
    'Saya akan menolong jiran menyapu halaman rumah.'
  );
  assert.equal(missingReason.isCompleteSentence, true);
  assert.equal(missingReason.hasReason, false);
  assert.equal(missingReason.score, 2);

  const tooShort = evaluateMalayResponseRuleBased('Tolong sapu');
  assert.equal(tooShort.score, 1);
});

test('Papan pendahulu menyusun murid mengikut mata tertinggi', () => {
  const board = buildUpdatedLeaderboard('Aiman', 'kancil', 999);
  assert.equal(board[0].name, 'Aiman');
  assert.equal(board[0].isCurrentUser, true);
});

test('Mata soalan kuiz mengira bonus masa dan rentetan', () => {
  assert.equal(calculateQuizQuestionPoints(false, 20, 3), 0);
  assert.equal(calculateQuizQuestionPoints(true, 30, 0), 30);
  assert.equal(calculateQuizQuestionPoints(true, 30, 2), 35);
});

test('Ringkasan statistik dan eksport CSV papan pemuka guru berfungsi tepat', () => {
  const sample = [
    {
      studentId: 's1',
      playerName: 'Aiman',
      className: '5 Bestari',
      avatarId: 'kancil',
      tailorLevel: 'sederhana' as const,
      points: 400,
      completedMissions: [1, 2, 3, 4],
      missionStars: { 1: 3 },
      badges: ['pemerhati_tajam' as const],
      selectedTersuratIds: ['s1'],
      selectedTersiratSummaries: [],
      mission5Response: 'Saya akan menolong jiran kerana baik.',
      mission6ImprovedResponse: 'Saya akan menolong jiran menyapu halaman kerana mahu kampung bersih.',
      quizScore: 100,
      quizCorrectCount: 8,
      selfAssessment: {},
      teacherNote: 'Teruskan usaha!',
      updatedAt: '2026-11-19T10:00:00Z',
    },
    {
      studentId: 's2',
      playerName: 'Siti',
      className: '5 Cemerlang',
      avatarId: 'enggang',
      tailorLevel: 'bimbingan' as const,
      points: 200,
      completedMissions: [1, 2],
      missionStars: { 1: 2 },
      badges: ['pemerhati_tajam' as const],
      selectedTersuratIds: [],
      selectedTersiratSummaries: [],
      mission5Response: '',
      mission6ImprovedResponse: '',
      quizScore: 60,
      quizCorrectCount: 6,
      selfAssessment: {},
      teacherNote: '',
      updatedAt: '2026-11-19T10:05:00Z',
    },
  ];
  const stats = computeClassSummary(sample);
  assert.equal(stats.totalStudents, 2);
  assert.equal(stats.avgCompletedMissions, 3);
  assert.equal(stats.avgPoints, 300);
  assert.equal(stats.avgQuizCorrect, 7);
  assert.equal(stats.needsSupportCount, 1);

  const csv = buildStudentsCsv(sample);
  assert.ok(csv.includes('"Nama Murid"'));
  assert.ok(csv.includes('"Kelas"'));
  assert.ok(csv.includes('"5 Bestari"'));
  assert.ok(csv.includes('"Aiman"'));
  assert.ok(csv.includes('"Teruskan usaha!"'));
});

test('Normalisasi kelas dan kekunci carian murid (nama + kelas) berfungsi konsisten untuk sambungan di rumah', () => {
  assert.equal(normalizeClassName('  5   bestari '), '5 Bestari');
  assert.equal(
    buildStudentLookupKey(' Aiman ', '5 bestari'),
    buildStudentLookupKey('aiman', '5  Bestari ')
  );
  assert.notEqual(
    buildStudentLookupKey('Aiman', '5 Bestari'),
    buildStudentLookupKey('Aiman', '5 Cemerlang')
  );
});

test('Bot pembimbing, petunjuk adaptif TAILOR, dan penggabungan papan pendahulu kelas berfungsi tepat', () => {
  const prompts = buildTutorQuickPrompts('misi3');
  assert.equal(prompts.length, 3);

  const promptsSokongan = buildTutorQuickPrompts('misi5', 'sokongan_bahasa');
  const promptsMahir = buildTutorQuickPrompts('misi5', 'mahir');
  assert.notDeepEqual(promptsSokongan, promptsMahir);

  const reply = buildTutorFallbackReply('Apa beza tersurat dan tersirat?', {
    screen: 'misi4',
    tailorLevel: 'bimbingan',
    studentName: 'Aiman',
    completedMissions: [1, 2, 3],
  });
  assert.ok(reply.includes('TERSURAT'));
  assert.ok(reply.includes('TERSIRAT'));

  const hintMahirM3 = buildAdaptiveHintFallback('misi3', 'mahir', 'Siti');
  const hintSokonganM3 = buildAdaptiveHintFallback('misi3', 'sokongan_bahasa', 'Siti');
  const hintBimbinganM5 = buildAdaptiveHintFallback('misi5', 'bimbingan', 'Siti');
  assert.notEqual(hintMahirM3, hintSokonganM3);
  assert.notEqual(hintMahirM3, hintBimbinganM5);
  assert.ok(hintSokonganM3.includes('tersurat'));
  assert.ok(hintBimbinganM5.includes('kerana'));

  assert.equal(getTailorLevelLabel('mahir'), 'Tahap Mahir');
  assert.equal(getScreenMissionLabel('misi3'), 'Misi 3: Baca dan Cari');

  const merged = mergeClassLeaderboard(
    [{ id: 'stu-1', name: 'Aiman', avatarId: 'kancil', points: 520, missionsCompleted: 5, badgesCount: 4 }],
    'stu-1',
    'Aiman',
    'kancil',
    520,
    5,
    4
  );
  assert.equal(merged[0].name, 'Aiman');
  assert.equal(merged[0].isCurrentUser, true);
  assert.ok(merged.length >= 4);
});
