// Takrifan jenis data utama untuk aplikasi Detektif Penyayang

export type TailorLevel = 'mahir' | 'sederhana' | 'bimbingan' | 'sokongan_bahasa';

export type ScreenId =
  | 'daftar'
  | 'peta'
  | 'misi1'
  | 'tailor'
  | 'misi2'
  | 'misi3'
  | 'misi4'
  | 'misi5'
  | 'misi6'
  | 'misi7'
  | 'pencapaian'
  | 'guru_login'
  | 'guru_dashboard';

export type BadgeId =
  | 'pemerhati_tajam'
  | 'detektif_tersurat'
  | 'pakar_tersirat'
  | 'hati_penyayang'
  | 'pembaiki_hebat'
  | 'juara_kampung';

export interface AvatarOption {
  id: string;
  name: string;
  animal: string;
  accentColor: string;
  bgColor: string;
}

export interface BadgeInfo {
  id: BadgeId;
  title: string;
  description: string;
  missionNumber: number;
}

export interface Mission1Question {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  clue: string;
}

export interface Mission1Card {
  id: string;
  title: string;
  zoneName: string;
  svgType: 'jiran' | 'gotong' | 'warga_emas' | 'rakan' | 'kebersihan';
  shortSummary: string;
  questions: Mission1Question[];
}

export interface PassageSentence {
  id: string;
  paragraph: number;
  text: string;
  isTersuratKey: boolean;
  tersuratSummary?: string;
  keywordHint?: string;
  feedbackCorrect?: string;
  feedbackWrong?: string;
}

export interface MindMapPair {
  id: string;
  clueText: string;
  impliedText: string;
  explanation: string;
}

export interface IcebergQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  textClue: string;
  whyExplanation: string;
}

export interface FeedbackEvaluation {
  isCompleteSentence: boolean;
  hasReason: boolean;
  isRelevantToSituation: boolean;
  score: number;
  praise: string;
  comment: string;
  improvementTip: string;
  source: 'ai' | 'rule';
}

export interface PadletPost {
  id: string;
  author: string;
  avatarId: string;
  text: string;
  reactions: { emoji: string; count: number }[];
  friendComment: string;
  friendName: string;
  isStudent?: boolean;
}

export type QuizQuestionType = 'mcq' | 'true_false' | 'fill_blank' | 'guess_word' | 'match_pair';

export interface QuizQuestion {
  id: string;
  type: QuizQuestionType;
  category: 'tersurat' | 'tersirat' | 'respons';
  question: string;
  options?: string[];
  correctAnswer: string;
  matchPairs?: { left: string; right: string }[];
  hint: string;
  explanation: string;
}

export type TrafficLight = 'hijau' | 'kuning' | 'merah';

export interface LeaderboardEntry {
  id: string;
  name: string;
  className?: string;
  avatarId: string;
  points: number;
  rank: string;
  missionsCompleted?: number;
  badgesCount?: number;
  isCurrentUser?: boolean;
}

export interface GameState {
  studentId: string;
  playerName: string;
  className: string;
  avatarId: string;
  tailorLevel: TailorLevel;
  tailorRecommended: TailorLevel | null;
  points: number;
  completedMissions: number[];
  missionStars: Record<number, number>;
  badges: BadgeId[];
  selectedTersuratIds: string[];
  selectedTersiratSummaries: string[];
  mission5Response: string;
  mission5Feedback: FeedbackEvaluation | null;
  mission6Checklist: boolean[];
  mission6ImprovedResponse: string;
  quizScore: number;
  quizCorrectCount: number;
  selfAssessment: Record<string, TrafficLight>;
  teacherNote?: string;
  leaderboard: LeaderboardEntry[];
}

export interface StudentProgressRecord {
  studentId: string;
  playerName: string;
  className?: string;
  avatarId: string;
  tailorLevel: TailorLevel;
  points: number;
  completedMissions: number[];
  missionStars: Record<number, number>;
  badges: BadgeId[];
  selectedTersuratIds: string[];
  selectedTersiratSummaries: string[];
  mission5Response: string;
  mission6ImprovedResponse: string;
  quizScore: number;
  quizCorrectCount: number;
  selfAssessment: Record<string, TrafficLight>;
  teacherNote: string;
  updatedAt: string;
}

export interface ClassEditableConfig {
  guidingQuestion: string;
  mission5Situation: string;
  quizSecondsPerQuestion: number;
  unlockAllMissions: boolean;
  teacherAnnouncement: string;
  customQuizQuestions: QuizQuestion[];
  updatedAt: string;
}
