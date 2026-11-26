import 'dotenv/config';
import crypto from 'crypto';
import express, { NextFunction, Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import { ScreenId } from './src/types/game';
import {
  buildAdaptiveHintFallback,
  buildStudentLookupKey,
  buildTutorFallbackReply,
  getMissionCurriculumSummary,
  getScreenMissionLabel,
  getTailorLevelLabel,
  getTailorPedagogyRule,
  normalizeClassName,
  normalizeTailorLevel,
} from './src/utils/tutorLogic';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const DATA_DIR = path.resolve(__dirname, '.data');
const STORE_PATH = path.join(DATA_DIR, 'classroom_store.json');

interface FeedbackPayload {
  isCompleteSentence: boolean;
  hasReason: boolean;
  isRelevantToSituation: boolean;
  score: number;
  praise: string;
  comment: string;
  improvementTip: string;
  source: 'ai' | 'rule';
}

interface StoredStudentRecord {
  studentId: string;
  playerName: string;
  className: string;
  avatarId: string;
  tailorLevel: 'mahir' | 'sederhana' | 'bimbingan' | 'sokongan_bahasa';
  points: number;
  bonusPoints: number;
  completedMissions: number[];
  missionStars: Record<number, number>;
  badges: string[];
  selectedTersuratIds: string[];
  selectedTersiratSummaries: string[];
  mission5Response: string;
  mission6ImprovedResponse: string;
  quizScore: number;
  quizCorrectCount: number;
  selfAssessment: Record<string, string>;
  teacherNote: string;
  updatedAt: string;
}

interface StoredQuizQuestion {
  id: string;
  type: 'mcq' | 'true_false' | 'fill_blank' | 'guess_word' | 'match_pair';
  category: 'tersurat' | 'tersirat' | 'respons';
  question: string;
  options?: string[];
  correctAnswer: string;
  hint: string;
  explanation: string;
}

interface StoredClassConfig {
  guidingQuestion: string;
  mission5Situation: string;
  quizSecondsPerQuestion: number;
  unlockAllMissions: boolean;
  teacherAnnouncement: string;
  customQuizQuestions: StoredQuizQuestion[];
  updatedAt: string;
}

interface ClassroomStore {
  teacher: {
    username: string;
    displayName: string;
    salt: string;
    passwordHash: string;
  };
  sessionSecret: string;
  config: StoredClassConfig;
  students: Record<string, StoredStudentRecord>;
}

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function defaultClassConfig(): StoredClassConfig {
  return {
    guidingQuestion:
      'Bagaimanakah kita dapat memahami mesej sesuatu teks dan memberikan respons yang sesuai?',
    mission5Situation:
      'Kamu melihat jiran kamu, Mak Cik Aminah, memerlukan bantuan untuk membersihkan kawasan halaman rumahnya selepas ribut. Apakah tindakan yang akan kamu lakukan? Mengapa?',
    quizSecondsPerQuestion: 30,
    unlockAllMissions: false,
    teacherAnnouncement: '',
    customQuizQuestions: [],
    updatedAt: new Date().toISOString(),
  };
}

function loadOrCreateStore(): ClassroomStore {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (fs.existsSync(STORE_PATH)) {
    try {
      const raw = fs.readFileSync(STORE_PATH, 'utf-8');
      const parsed = JSON.parse(raw) as ClassroomStore;
      if (parsed && parsed.teacher && parsed.config && parsed.students) {
        return parsed;
      }
    } catch {
      // Cipta semula jika rosak
    }
  }

  const salt = crypto.randomBytes(16).toString('hex');
  const initialPassword =
    (process.env.TEACHER_DEFAULT_PASSWORD || '').trim() || 'Bestari2026!';
  const sessionSecret =
    (process.env.SESSION_SECRET || '').trim() || crypto.randomBytes(32).toString('hex');

  const fresh: ClassroomStore = {
    teacher: {
      username: 'cikgu',
      displayName: 'Cikgu Bahasa Melayu (Tahun 5)',
      salt,
      passwordHash: hashPassword(initialPassword, salt),
    },
    sessionSecret,
    config: defaultClassConfig(),
    students: {},
  };
  fs.writeFileSync(STORE_PATH, JSON.stringify(fresh, null, 2), 'utf-8');
  return fresh;
}

function saveStore(store: ClassroomStore) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), 'utf-8');
}

function signToken(username: string, secret: string): string {
  const payload = Buffer.from(
    JSON.stringify({
      sub: username,
      role: 'teacher',
      exp: Date.now() + 1000 * 60 * 60 * 12,
    })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyToken(token: string, secret: string): { sub: string; role: string } | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expected = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8')) as {
      sub: string;
      role: string;
      exp: number;
    };
    if (!parsed.exp || Date.now() > parsed.exp) return null;
    return { sub: parsed.sub, role: parsed.role };
  } catch {
    return null;
  }
}

function evaluateRuleFallback(responseRaw: string): FeedbackPayload {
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
      comment: 'Jawapan kamu masih terlalu ringkas. Mari bina ayat yang lebih lengkap.',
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
      comment = 'Tindakan kamu sesuai dan mudah difahami, cuma alasannya belum dinyatakan.';
      improvementTip =
        'Tambahkan perkataan "kerana" atau "supaya" diikuti sebab, contohnya "...kerana halaman yang bersih lebih selamat."';
    } else if (!isCompleteSentence) {
      comment = 'Idea kamu bagus dan ada sebab, tetapi struktur ayat perlu dilengkapkan.';
      improvementTip = 'Mulakan ayat dengan "Saya akan membantu..." supaya menjadi ayat penyata lengkap.';
    } else {
      comment = 'Ayat kamu lengkap, tetapi cuba kaitkan lebih jelas dengan situasi membersihkan halaman jiran.';
      improvementTip = 'Sebutkan tindakan khusus seperti menyapu daun kering atau mengutip ranting kayu.';
    }
  } else {
    praise = 'Usaha yang baik! Teruskan mencuba!';
    comment = 'Kamu sudah ada idea awal. Mari kita kemaskan ayat supaya lebih lengkap dan bersebab.';
    improvementTip = 'Gunakan formula mudah: "Saya akan [tindakan] di halaman jiran kerana [alasan murni].".';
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

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  const store = loadOrCreateStore();

  const requireTeacherAuth = (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const verified = token ? verifyToken(token, store.sessionSecret) : null;
    if (!verified || verified.role !== 'teacher') {
      res.status(401).json({ error: 'Sesi guru tidak sah atau telah tamat. Sila log masuk semula.' });
      return;
    }
    next();
  };

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // --- API Konfigurasi Kelas & Kandungan ---
  app.get('/api/config', (_req, res) => {
    res.json(store.config);
  });

  // --- API Papan Pendahulu Kelas (Paparan Awam Ringkas) ---
  app.get('/api/leaderboard', (_req, res) => {
    const entries = Object.values(store.students)
      .map((s) => ({
        id: s.studentId,
        name: s.playerName,
        className: s.className || '',
        avatarId: s.avatarId,
        points: s.points,
        missionsCompleted: s.completedMissions.length,
        badgesCount: s.badges.length,
      }))
      .sort((a, b) => b.points - a.points)
      .slice(0, 20);
    res.json({ entries });
  });

  // --- API Semak & Log Masuk Murid (Untuk Sambung Aktiviti di Rumah Mengikut Nama + Kelas) ---
  const findStudentByNameAndClass = (rawName: string, rawClass: string): StoredStudentRecord | null => {
    const targetKey = buildStudentLookupKey(rawName, rawClass);
    const allStudents = Object.values(store.students);
    const exactMatch = allStudents.find(
      (s) => buildStudentLookupKey(s.playerName, s.className || '') === targetKey
    );
    if (exactMatch) return exactMatch;

    const normName = rawName.trim().toLowerCase().replace(/\s+/g, ' ');
    const legacyMatch = allStudents.find(
      (s) =>
        !(s.className || '').trim() &&
        s.playerName.trim().toLowerCase().replace(/\s+/g, ' ') === normName
    );
    return legacyMatch ?? null;
  };

  app.get('/api/student/lookup', (req, res) => {
    const name = typeof req.query.name === 'string' ? req.query.name.trim() : '';
    const className = typeof req.query.className === 'string' ? req.query.className.trim() : '';
    if (!name || !className) {
      res.json({ found: false });
      return;
    }
    const matched = findStudentByNameAndClass(name, className);
    if (!matched) {
      res.json({ found: false });
      return;
    }
    res.json({
      found: true,
      student: {
        playerName: matched.playerName,
        className: matched.className || normalizeClassName(className),
        avatarId: matched.avatarId,
        points: matched.points,
        completedMissionsCount: matched.completedMissions.length,
        badgesCount: matched.badges.length,
        tailorLevel: matched.tailorLevel,
      },
    });
  });

  app.post('/api/student/login', (req, res) => {
    const body = req.body ?? {};
    const playerName = typeof body.playerName === 'string' ? body.playerName.trim().slice(0, 40) : '';
    const className = normalizeClassName(typeof body.className === 'string' ? body.className : '').slice(0, 30);
    const avatarId = typeof body.avatarId === 'string' && body.avatarId ? body.avatarId : 'kancil';

    if (!playerName || !className) {
      res.status(400).json({ error: 'Sila isi nama panggilan dan kelas kamu untuk log masuk.' });
      return;
    }

    const existing = findStudentByNameAndClass(playerName, className);
    if (existing) {
      if (!existing.className) {
        existing.className = className;
      }
      existing.updatedAt = new Date().toISOString();
      store.students[existing.studentId] = existing;
      saveStore(store);
      res.json({ resumed: true, student: existing });
      return;
    }

    const studentId = `stu-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
    const fresh: StoredStudentRecord = {
      studentId,
      playerName,
      className,
      avatarId,
      tailorLevel: 'sederhana',
      points: 0,
      bonusPoints: 0,
      completedMissions: [],
      missionStars: {},
      badges: [],
      selectedTersuratIds: [],
      selectedTersiratSummaries: [],
      mission5Response: '',
      mission6ImprovedResponse: '',
      quizScore: 0,
      quizCorrectCount: 0,
      selfAssessment: {},
      teacherNote: '',
      updatedAt: new Date().toISOString(),
    };
    store.students[studentId] = fresh;
    saveStore(store);
    res.json({ resumed: false, student: fresh });
  });

  // --- API Segerak Kemajuan Murid ---
  app.post('/api/student/sync', (req, res) => {
    const body = req.body ?? {};
    const studentId = typeof body.studentId === 'string' ? body.studentId.trim() : '';
    const playerName = typeof body.playerName === 'string' ? body.playerName.trim() : '';
    if (!studentId || !playerName) {
      res.status(400).json({ error: 'studentId dan playerName diperlukan.' });
      return;
    }

    const existing = store.students[studentId];
    const allowedLevels = new Set(['mahir', 'sederhana', 'bimbingan', 'sokongan_bahasa']);
    const incomingLevel = allowedLevels.has(body.tailorLevel) ? body.tailorLevel : 'sederhana';
    const incomingClass = normalizeClassName(typeof body.className === 'string' ? body.className : '').slice(0, 30);

    const record: StoredStudentRecord = {
      studentId,
      playerName: playerName.slice(0, 40),
      className: incomingClass || existing?.className || '',
      avatarId: typeof body.avatarId === 'string' ? body.avatarId : 'kancil',
      tailorLevel: existing?.tailorLevel && body.respectTeacherOverride ? existing.tailorLevel : incomingLevel,
      points: typeof body.points === 'number' ? Math.max(0, Math.round(body.points)) : existing?.points ?? 0,
      bonusPoints: existing?.bonusPoints ?? 0,
      completedMissions: Array.isArray(body.completedMissions) ? body.completedMissions.slice(0, 7) : [],
      missionStars: body.missionStars && typeof body.missionStars === 'object' ? body.missionStars : {},
      badges: Array.isArray(body.badges) ? body.badges.slice(0, 10) : [],
      selectedTersuratIds: Array.isArray(body.selectedTersuratIds) ? body.selectedTersuratIds.slice(0, 5) : [],
      selectedTersiratSummaries: Array.isArray(body.selectedTersiratSummaries)
        ? body.selectedTersiratSummaries.slice(0, 5)
        : [],
      mission5Response: typeof body.mission5Response === 'string' ? body.mission5Response.slice(0, 500) : '',
      mission6ImprovedResponse:
        typeof body.mission6ImprovedResponse === 'string' ? body.mission6ImprovedResponse.slice(0, 500) : '',
      quizScore: typeof body.quizScore === 'number' ? body.quizScore : 0,
      quizCorrectCount: typeof body.quizCorrectCount === 'number' ? body.quizCorrectCount : 0,
      selfAssessment: body.selfAssessment && typeof body.selfAssessment === 'object' ? body.selfAssessment : {},
      teacherNote: existing?.teacherNote ?? '',
      updatedAt: new Date().toISOString(),
    };

    store.students[studentId] = record;
    saveStore(store);
    res.json({
      ok: true,
      teacherNote: record.teacherNote,
      tailorLevel: record.tailorLevel,
      bonusPoints: record.bonusPoints,
      className: record.className,
    });
  });

  app.get('/api/student/:studentId', (req, res) => {
    const rec = store.students[req.params.studentId];
    if (!rec) {
      res.json({ found: false });
      return;
    }
    res.json({ ...rec, found: true });
  });

  // --- API Log Masuk & Papan Pemuka Guru ---
  app.post('/api/teacher/login', (req, res) => {
    const { username, password } = req.body ?? {};
    const u = typeof username === 'string' ? username.trim().toLowerCase() : '';
    const p = typeof password === 'string' ? password : '';

    if (u !== store.teacher.username.toLowerCase()) {
      res.status(401).json({ error: 'Nama pengguna atau kata laluan guru tidak tepat.' });
      return;
    }

    const attemptedHash = hashPassword(p, store.teacher.salt);
    const a = Buffer.from(attemptedHash, 'hex');
    const b = Buffer.from(store.teacher.passwordHash, 'hex');
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      res.status(401).json({ error: 'Nama pengguna atau kata laluan guru tidak tepat.' });
      return;
    }

    const token = signToken(store.teacher.username, store.sessionSecret);
    res.json({
      token,
      username: store.teacher.username,
      displayName: store.teacher.displayName,
    });
  });

  app.get('/api/teacher/session', requireTeacherAuth, (_req, res) => {
    res.json({
      valid: true,
      username: store.teacher.username,
      displayName: store.teacher.displayName,
    });
  });

  app.post('/api/teacher/password', requireTeacherAuth, (req, res) => {
    const { currentPassword, newPassword, displayName } = req.body ?? {};
    const cur = typeof currentPassword === 'string' ? currentPassword : '';
    const next = typeof newPassword === 'string' ? newPassword.trim() : '';

    const curHash = hashPassword(cur, store.teacher.salt);
    const a = Buffer.from(curHash, 'hex');
    const b = Buffer.from(store.teacher.passwordHash, 'hex');
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      res.status(400).json({ error: 'Kata laluan semasa tidak sepadan.' });
      return;
    }

    if (next && next.length < 6) {
      res.status(400).json({ error: 'Kata laluan baharu mesti sekurang-kurangnya 6 aksara.' });
      return;
    }

    if (next) {
      const newSalt = crypto.randomBytes(16).toString('hex');
      store.teacher.salt = newSalt;
      store.teacher.passwordHash = hashPassword(next, newSalt);
    }
    if (typeof displayName === 'string' && displayName.trim()) {
      store.teacher.displayName = displayName.trim().slice(0, 60);
    }
    saveStore(store);
    res.json({ ok: true, displayName: store.teacher.displayName });
  });

  app.get('/api/teacher/students', requireTeacherAuth, (_req, res) => {
    const list = Object.values(store.students).sort((a, b) =>
      b.updatedAt.localeCompare(a.updatedAt)
    );
    res.json({ students: list });
  });

  app.patch('/api/teacher/students/:studentId', requireTeacherAuth, (req, res) => {
    const { studentId } = req.params;
    const existing = store.students[studentId];
    if (!existing) {
      res.status(404).json({ error: 'Rekod murid tidak dijumpai.' });
      return;
    }
    const body = req.body ?? {};
    const allowedLevels = new Set(['mahir', 'sederhana', 'bimbingan', 'sokongan_bahasa']);
    if (typeof body.tailorLevel === 'string' && allowedLevels.has(body.tailorLevel)) {
      existing.tailorLevel = body.tailorLevel as StoredStudentRecord['tailorLevel'];
    }
    if (typeof body.points === 'number' && !Number.isNaN(body.points)) {
      existing.points = Math.max(0, Math.round(body.points));
    }
    if (typeof body.teacherNote === 'string') {
      existing.teacherNote = body.teacherNote.slice(0, 400);
    }
    if (Array.isArray(body.completedMissions)) {
      existing.completedMissions = body.completedMissions.filter(
        (n: unknown) => typeof n === 'number' && n >= 1 && n <= 7
      );
    }
    existing.updatedAt = new Date().toISOString();
    store.students[studentId] = existing;
    saveStore(store);
    res.json({ student: existing });
  });

  app.delete('/api/teacher/students/:studentId', requireTeacherAuth, (req, res) => {
    const { studentId } = req.params;
    delete store.students[studentId];
    saveStore(store);
    res.json({ ok: true });
  });

  app.put('/api/teacher/config', requireTeacherAuth, (req, res) => {
    const body = req.body ?? {};
    if (body.resetDefault === true) {
      store.config = defaultClassConfig();
      saveStore(store);
      res.json(store.config);
      return;
    }

    if (typeof body.guidingQuestion === 'string' && body.guidingQuestion.trim()) {
      store.config.guidingQuestion = body.guidingQuestion.trim().slice(0, 260);
    }
    if (typeof body.mission5Situation === 'string' && body.mission5Situation.trim()) {
      store.config.mission5Situation = body.mission5Situation.trim().slice(0, 320);
    }
    if (typeof body.quizSecondsPerQuestion === 'number') {
      store.config.quizSecondsPerQuestion = Math.min(90, Math.max(15, Math.round(body.quizSecondsPerQuestion)));
    }
    if (typeof body.unlockAllMissions === 'boolean') {
      store.config.unlockAllMissions = body.unlockAllMissions;
    }
    if (typeof body.teacherAnnouncement === 'string') {
      store.config.teacherAnnouncement = body.teacherAnnouncement.trim().slice(0, 260);
    }
    if (Array.isArray(body.customQuizQuestions)) {
      store.config.customQuizQuestions = body.customQuizQuestions.slice(0, 10);
    }
    store.config.updatedAt = new Date().toISOString();
    saveStore(store);
    res.json(store.config);
  });

  app.post('/api/teacher/demo-seed', requireTeacherAuth, (_req, res) => {
    const now = new Date().toISOString();
    const demoStudents: StoredStudentRecord[] = [
      {
        studentId: 'demo-siti',
        playerName: 'Siti Nurhaliza',
        className: '5 Bestari',
        avatarId: 'kancil',
        tailorLevel: 'mahir',
        points: 780,
        bonusPoints: 0,
        completedMissions: [1, 2, 3, 4, 5, 6, 7],
        missionStars: { 1: 3, 2: 3, 3: 3, 4: 3, 5: 3, 6: 3, 7: 3 },
        badges: ['pemerhati_tajam', 'detektif_tersurat', 'pakar_tersirat', 'hati_penyayang', 'pembaiki_hebat', 'juara_kampung'],
        selectedTersuratIds: ['s1', 's2', 's4'],
        selectedTersiratSummaries: [
          'Penduduk kampung sangat prihatin dan menjaga kebajikan sukarelawan.',
          'Murid-murid bersikap bertanggungjawab demi jiran yang susah.',
        ],
        mission5Response: 'Saya akan membantu Mak Cik Aminah mengutip ranting kayu kerana ingin meringankan beban beliau.',
        mission6ImprovedResponse: 'Saya akan membantu Mak Cik Aminah menyapu daun kering dan mengutip ranting kayu supaya halaman rumahnya bersih serta selamat.',
        quizScore: 260,
        quizCorrectCount: 9,
        selfAssessment: { sa1: 'hijau', sa2: 'hijau', sa3: 'hijau' },
        teacherNote: 'Syabas Siti! Penggunaan kata hubung sangat tepat.',
        updatedAt: now,
      },
      {
        studentId: 'demo-amirul',
        playerName: 'Amirul Hakim',
        className: '5 Cemerlang',
        avatarId: 'harimau',
        tailorLevel: 'sederhana',
        points: 450,
        bonusPoints: 0,
        completedMissions: [1, 2, 3, 4, 5],
        missionStars: { 1: 3, 2: 3, 3: 2, 4: 3, 5: 2 },
        badges: ['pemerhati_tajam', 'detektif_tersurat', 'pakar_tersirat', 'hati_penyayang'],
        selectedTersuratIds: ['s1', 's4', 's7'],
        selectedTersiratSummaries: [
          'Penduduk kampung bekerjasama tanpa mengira usia.',
          'Mereka ikhlas membantu jiran.',
        ],
        mission5Response: 'Saya akan menyapu halaman jiran kerana mahu rumah bersih.',
        mission6ImprovedResponse: '',
        quizScore: 0,
        quizCorrectCount: 0,
        selfAssessment: {},
        teacherNote: 'Cuba panjangkan alasan dalam Misi 6 nanti ya.',
        updatedAt: now,
      },
      {
        studentId: 'demo-danish',
        playerName: 'Danish Iskandar',
        className: '5 Bestari',
        avatarId: 'penyu',
        tailorLevel: 'sokongan_bahasa',
        points: 210,
        bonusPoints: 0,
        completedMissions: [1, 2, 3],
        missionStars: { 1: 2, 2: 3, 3: 2 },
        badges: ['pemerhati_tajam', 'detektif_tersurat'],
        selectedTersuratIds: ['s1', 's2', 's5'],
        selectedTersiratSummaries: [],
        mission5Response: '',
        mission6ImprovedResponse: '',
        quizScore: 0,
        quizCorrectCount: 0,
        selfAssessment: {},
        teacherNote: 'Gunakan butang Dengar dan bank perkataan semasa membina ayat.',
        updatedAt: now,
      },
    ];

    for (const s of demoStudents) {
      store.students[s.studentId] = s;
    }
    saveStore(store);
    res.json({ students: Object.values(store.students) });
  });

  // --- API Maklum Balas AI Gemini ---
  app.post('/api/feedback', async (req, res) => {
    const { responseText, situation, studentName } = req.body ?? {};
    const trimmed = typeof responseText === 'string' ? responseText.trim() : '';

    if (!trimmed) {
      res.status(400).json({ error: 'Sila tulis atau sebut ayat respons kamu dahulu.' });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.json(evaluateRuleFallback(trimmed));
      return;
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const prompt = `Situasi murid Tahun 5: "${
        typeof situation === 'string' && situation.trim()
          ? situation
          : store.config.mission5Situation
      }"
Nama murid: ${typeof studentName === 'string' && studentName.trim() ? studentName : 'Detektif Muda'}
Jawapan murid: "${trimmed}"

Nilai jawapan murid ini berdasarkan 3 perkara:
1. isCompleteSentence: Adakah ayat lengkap (ada subjek seperti saya/kami dan kata kerja)?
2. hasReason: Adakah murid memberi sebab/alasan (contoh: kerana, supaya, agar)?
3. isRelevantToSituation: Adakah tindakan sesuai dan positif untuk situasi membantu jiran membersihkan rumah?

Peraturan ketat:
- Jawab DALAM BAHASA MELAYU SAHAJA yang sangat mudah, mesra dan sesuai untuk murid sekolah rendah berumur 11 tahun.
- Sentiasa menggalakkan dan memuji usaha dahulu. Jangan memalukan atau menggunakan bahasa kasar.
- Dilarang menjawab topik di luar tugasan membaca dan nilai masyarakat penyayang ini. Jika jawapan murid lari tajuk, bimbing dengan lembut kembali ke situasi membantu jiran.
- Beri tepat satu cadangan penambahbaikan yang ringkas dalam improvementTip.`;

      const result = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'Anda ialah Cikgu Bestari, guru Bahasa Melayu Tahun 5 yang penyayang, ceria dan sentiasa memberi maklum balas membina kepada murid berumur 11 tahun.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              isCompleteSentence: { type: Type.BOOLEAN },
              hasReason: { type: Type.BOOLEAN },
              isRelevantToSituation: { type: Type.BOOLEAN },
              score: { type: Type.INTEGER, description: 'Skor dari 1 hingga 3' },
              praise: { type: Type.STRING, description: 'Pujian ringkas mesra kanak-kanak' },
              comment: { type: Type.STRING, description: 'Ulasan 1-2 ayat tentang kelengkapan, alasan dan kesesuaian' },
              improvementTip: { type: Type.STRING, description: 'Satu cadangan penambahbaikan yang jelas dan mudah' },
            },
            required: [
              'isCompleteSentence',
              'hasReason',
              'isRelevantToSituation',
              'score',
              'praise',
              'comment',
              'improvementTip',
            ],
          },
        },
      });

      const parsed = JSON.parse((result.text ?? '{}').trim()) as Partial<FeedbackPayload>;
      res.json({
        isCompleteSentence: Boolean(parsed.isCompleteSentence),
        hasReason: Boolean(parsed.hasReason),
        isRelevantToSituation: Boolean(parsed.isRelevantToSituation),
        score: typeof parsed.score === 'number' ? Math.max(1, Math.min(3, Math.round(parsed.score))) : 2,
        praise: parsed.praise || 'Bagus, Detektif Muda!',
        comment: parsed.comment || 'Jawapan kamu sudah menunjukkan keprihatinan terhadap jiran.',
        improvementTip:
          parsed.improvementTip || 'Pastikan ayat dimulakan dengan huruf besar dan diakhiri dengan tanda noktah.',
        source: 'ai',
      });
    } catch (err) {
      console.warn('Gemini API tidak tersedia buat sementara waktu, menggunakan semakan peraturan:', err);
      res.json(evaluateRuleFallback(trimmed));
    }
  });

  // --- API Bot Pembimbing Murid & Penjana Petunjuk TAILOR (Gemini AI + Sandaran Bahasa Melayu) ---
  app.post('/api/tutor-chat', async (req, res) => {
    const body = req.body ?? {};
    const mode: 'chat' | 'hint' = body.mode === 'hint' ? 'hint' : 'chat';
    const message = typeof body.message === 'string' ? body.message.trim() : '';
    const history = Array.isArray(body.history) ? body.history.slice(-6) : [];
    const ctx = body.context && typeof body.context === 'object' ? body.context : {};
    const screen = (typeof ctx.screen === 'string' ? ctx.screen : 'peta') as ScreenId;
    const tailorLevel = normalizeTailorLevel(ctx.tailorLevel);
    const studentName =
      typeof ctx.studentName === 'string' && ctx.studentName.trim()
        ? ctx.studentName.trim()
        : 'Detektif Muda';
    const tutorContext = {
      screen,
      tailorLevel,
      studentName,
      completedMissions: Array.isArray(ctx.completedMissions) ? ctx.completedMissions : [],
    };

    const effectiveMessage =
      message ||
      (mode === 'hint'
        ? `Berikan satu petunjuk khas untuk ${getScreenMissionLabel(screen)} pada tahap ${getTailorLevelLabel(tailorLevel)}.`
        : '');

    if (!effectiveMessage) {
      res.status(400).json({ error: 'Sila tulis soalan kamu untuk Cikgu Bestari.' });
      return;
    }

    const fallbackText =
      mode === 'hint'
        ? buildAdaptiveHintFallback(screen, tailorLevel, studentName)
        : buildTutorFallbackReply(effectiveMessage, tutorContext);

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.json({
        reply: fallbackText,
        mode,
        source: 'rule',
      });
      return;
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const historyText = history
        .map((m: { role?: string; text?: string }) =>
          `${m.role === 'user' ? 'Murid' : 'Cikgu Bestari'}: ${String(m.text || '').slice(0, 220)}`
        )
        .join('\n');

      const missionLabel = getScreenMissionLabel(screen);
      const missionContext = getMissionCurriculumSummary(screen);
      const tailorLabel = getTailorLevelLabel(tailorLevel);
      const tailorRule = getTailorPedagogyRule(tailorLevel);

      const prompt = `Konteks Murid:
- Nama: ${tutorContext.studentName}
- Misi / Skrin Semasa: ${missionLabel} (${screen})
- Fokus Aktiviti Semasa: ${missionContext}
- Tahap Kesukaran Aktif (TAILOR): ${tailorLabel} (${tailorLevel})
- Arahan Pedagogi TAILOR: ${tailorRule}
- Kemajuan: ${tutorContext.completedMissions.length}/7 misi selesai
- Mod Permintaan: ${mode === 'hint' ? 'PETUNJUK KHAS (HINT)' : 'SOALAN PERBUALAN'}
${historyText ? `\nSejarah perbualan ringkas:\n${historyText}\n` : ''}
Permintaan murid sekarang: "${effectiveMessage.slice(0, 320)}"`;

      const systemInstruction =
        mode === 'hint'
          ? 'Anda ialah Cikgu Bestari, pembimbing Bahasa Melayu Tahun 5 (SK 2.1, SP 2.1.1: Masyarakat Penyayang). ' +
            'Murid meminta SATU PETUNJUK (hint) yang disesuaikan tepat dengan Misi semasa DAN tahap TAILOR aktif mereka. ' +
            'Patuhi Arahan Pedagogi TAILOR dengan ketat (contoh: Tahap Mahir diberi cabaran KBAT/justifikasi tanpa jawapan langsung; Sokongan Bahasa diberi rangka ayat mudah dan kata kunci jelas). ' +
            'Tulis dalam Bahasa Melayu sekolah rendah yang ceria dan jelas, maksimum 2 hingga 3 ayat sahaja, dan jangan dedahkan jawapan penuh kuiz secara terus.'
          : 'Anda ialah Cikgu Bestari, bot pembimbing Bahasa Melayu Tahun 5 (SK 2.1, SP 2.1.1: membaca maklumat tersurat & tersirat dan memberi respons lengkap bertema Masyarakat Penyayang). ' +
            'Sesuaikan nada, panjang ayat, dan tahap petunjuk anda mengikut Misi semasa serta Tahap TAILOR murid dalam konteks. ' +
            'Gunakan Bahasa Melayu sekolah rendah yang mesra, ringkas (maksimum 3-4 ayat), ceria dan menggalakkan. ' +
            'Jangan terus beri jawapan penuh kuiz; beri petunjuk langkah demi langkah atau rangka ayat seperti "Saya akan ... kerana ...". ' +
            'Jika murid bertanya di luar topik Bahasa Melayu Tahun 5 / Masyarakat Penyayang, ajak kembali ke misi pembelajaran dengan lembut.';

      const result = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction,
        },
      });

      const replyText = (result.text ?? '').trim();
      if (!replyText) {
        res.json({
          reply: fallbackText,
          mode,
          source: 'rule',
        });
        return;
      }

      res.json({
        reply: replyText,
        mode,
        source: 'ai',
      });
    } catch (err) {
      console.warn('Bot Pembimbing Gemini sementara tidak tersedia, menggunakan bimbingan sandaran:', err);
      res.json({
        reply: fallbackText,
        mode,
        source: 'rule',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Pelayan Detektif Penyayang berjalan di http://localhost:${PORT}`);
  });
}

startServer();
