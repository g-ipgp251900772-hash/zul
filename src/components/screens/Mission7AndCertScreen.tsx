import React, { useEffect, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Clock,
  Download,
  Heart,
  LogOut,
  Printer,
  Sparkles,
  Trophy,
} from 'lucide-react';
import {
  BADGE_CATALOG,
  CURRICULUM_META,
  MISSION_7_QUIZ,
  PASSAGE_SENTENCES,
  TAILOR_PATHWAYS,
} from '../../data/curriculumData';
import { GameState, QuizQuestion, TrafficLight } from '../../types/game';
import { audioEngine } from '../../utils/audioEngine';
import {
  calculateMissionStars,
  calculateQuizQuestionPoints,
  getDetectiveRank,
} from '../../utils/gameLogic';
import { DengarButton } from '../AudioControls';
import { BadgeMedalSvg, CikguBestariGuide, DetectiveAvatarSvg } from '../VillageArt';

interface Mission7ScreenProps {
  speechRate: number;
  quizSeconds?: number;
  customQuestions?: QuizQuestion[];
  onFinishQuizAndSelfAssess: (
    quizPoints: number,
    correctCount: number,
    stars: number,
    selfAssessment: Record<string, TrafficLight>
  ) => void;
  onBackToMap: () => void;
}

const SELF_STATEMENTS = [
  { id: 'sa1', label: 'Saya sudah boleh mengenal pasti sekurang-kurangnya 3 maklumat tersurat daripada teks.' },
  { id: 'sa2', label: 'Saya sudah boleh menjelaskan sekurang-kurangnya 2 maklumat tersirat berdasarkan petunjuk teks.' },
  { id: 'sa3', label: 'Saya sudah boleh memberikan respons yang sesuai menggunakan ayat lengkap.' },
];

export const Mission7Screen: React.FC<Mission7ScreenProps> = ({
  speechRate,
  quizSeconds = 30,
  customQuestions = [],
  onFinishQuizAndSelfAssess,
  onBackToMap,
}) => {
  const allQuestions = [...MISSION_7_QUIZ, ...customQuestions];
  const [phase, setPhase] = useState<'quiz' | 'self_assess'>('quiz');
  const [qIndex, setQIndex] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [secondsLeft, setSecondsLeft] = useState(quizSeconds);
  const [timerPaused, setTimerPaused] = useState(false);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [answeredState, setAnsweredState] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [feedbackMsg, setFeedbackMsg] = useState('');

  // State khusus untuk soalan padankan (match_pair)
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [matchedLefts, setMatchedLefts] = useState<string[]>([]);

  // Pentaksiran kendiri lampu isyarat
  const [selfAssess, setSelfAssess] = useState<Record<string, TrafficLight>>({});

  const currentQ = allQuestions[qIndex] ?? MISSION_7_QUIZ[0];

  useEffect(() => {
    if (phase !== 'quiz' || timerPaused || answeredState === 'correct') return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [phase, timerPaused, answeredState, qIndex]);

  const handleAnswer = (chosen: string) => {
    if (answeredState === 'correct') return;

    if (chosen === currentQ.correctAnswer) {
      audioEngine.playCorrect();
      const gained = calculateQuizQuestionPoints(true, secondsLeft, streak);
      setScore((s) => s + gained);
      setCorrectCount((c) => c + 1);
      setStreak((st) => st + 1);
      setAnsweredState('correct');
      setFeedbackMsg(`Betul! +${gained} mata! ${currentQ.explanation}`);
    } else {
      audioEngine.playWrong();
      setStreak(0);
      setAnsweredState('wrong');
      setHearts((prev) => {
        const next = prev - 1;
        if (next <= 0) {
          setFeedbackMsg(
            `Hampir betul! Ini petunjuknya: ${currentQ.hint}. Cikgu Bestari beri 3 nyawa semangat semula supaya kamu terus berjaya!`
          );
          return 3;
        }
        setFeedbackMsg(`Hampir betul! Cuba lagi, ini petunjuknya: ${currentQ.hint}`);
        return next;
      });
    }
  };

  const handleMatchPairClick = (rightText: string) => {
    if (!selectedLeft || !currentQ.matchPairs) return;
    const expected = currentQ.matchPairs.find((p) => p.left === selectedLeft)?.right;
    if (expected === rightText) {
      audioEngine.playCorrect();
      const updated = [...matchedLefts, selectedLeft];
      setMatchedLefts(updated);
      setSelectedLeft(null);
      if (updated.length === currentQ.matchPairs.length) {
        handleAnswer('padan_semua');
      }
    } else {
      audioEngine.playWrong();
      setFeedbackMsg(`Hampir betul! Cuba baca semula petunjuk "${selectedLeft}" dengan teliti.`);
      setSelectedLeft(null);
    }
  };

  const handleNextQuestion = () => {
    audioEngine.playClick();
    if (qIndex + 1 < allQuestions.length) {
      setQIndex((i) => i + 1);
      setSecondsLeft(quizSeconds);
      setAnsweredState('idle');
      setFeedbackMsg('');
      setSelectedLeft(null);
      setMatchedLefts([]);
    } else {
      audioEngine.playFanfare();
      setPhase('self_assess');
    }
  };

  const allSelfAssessed = SELF_STATEMENTS.every((st) => Boolean(selfAssess[st.id]));

  if (phase === 'self_assess') {
    return (
      <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        <div>
          <p className="text-sm font-bold text-sky-700">MISI 7 · PENTAKSIRAN KENDIRI</p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Lampu Isyarat Refleksi Diri
          </h1>
        </div>

        <CikguBestariGuide
          message={`Tahniah! Kamu memperoleh ${score} mata dalam Kuiz Saya Boleh! Sekarang pilih warna lampu isyarat yang menggambarkan keyakinan kamu bagi 3 objektif hari ini.`}
          mood="celebrating"
          speechRate={speechRate}
        />

        <section className="bg-white border border-sky-200 rounded-3xl p-6 shadow-sm space-y-5">
          {SELF_STATEMENTS.map((st, idx) => {
            const val = selfAssess[st.id];
            return (
              <div key={st.id} className="rounded-2xl border border-slate-200 p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-bold text-slate-900 text-base">
                    {idx + 1}. {st.label}
                  </p>
                  <DengarButton text={st.label} speechRate={speechRate} />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {(
                    [
                      { key: 'hijau', label: 'Hijau · Saya Yakin Boleh!', cls: 'border-emerald-500 bg-emerald-600 text-white' },
                      { key: 'kuning', label: 'Kuning · Masih Berlatih', cls: 'border-amber-500 bg-amber-400 text-slate-950' },
                      { key: 'merah', label: 'Merah · Perlukan Bimbingan', cls: 'border-rose-500 bg-rose-600 text-white' },
                    ] as const
                  ).map((btn) => {
                    const active = val === btn.key;
                    return (
                      <button
                        key={btn.key}
                        type="button"
                        onClick={() => {
                          audioEngine.playClick();
                          setSelfAssess((prev) => ({ ...prev, [st.id]: btn.key }));
                        }}
                        className={`rounded-xl px-3.5 py-3 text-sm font-bold border-2 min-h-[46px] transition-all ${
                          active ? btn.cls : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-sky-400'
                        }`}
                      >
                        {btn.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}

          <button
            type="button"
            disabled={!allSelfAssessed}
            onClick={() => {
              audioEngine.playFanfare();
              const stars = calculateMissionStars(correctCount, allQuestions.length);
              onFinishQuizAndSelfAssess(score, correctCount, stars, selfAssess);
            }}
            className={`w-full rounded-2xl py-4 px-6 font-display text-xl font-bold min-h-[56px] ${
              allSelfAssessed
                ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-sm'
                : 'bg-slate-200 text-slate-500 cursor-not-allowed'
            }`}
          >
            Buka Kad Pencapaian Saya!
          </button>
        </section>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-sky-700">MISI 7 · EVALUATE (Kuiz Wordwall 10 Soalan)</p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Saya Boleh!
          </h1>
        </div>
        <button
          type="button"
          onClick={() => {
            audioEngine.playClick();
            onBackToMap();
          }}
          className="px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 min-h-[44px]"
        >
          Kembali ke Peta
        </button>
      </div>

      {/* Bar HUD Kuiz Wordwall: Kemajuan, Nyawa, Masa, Skor */}
      <div className="bg-slate-900 text-white rounded-3xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-4">
          <div>
            <p className="text-xs text-slate-300 font-semibold">SOALAN</p>
            <p className="font-display text-2xl font-bold tabular-nums">
              {qIndex + 1} / {allQuestions.length}
            </p>
          </div>
          <div className="h-8 w-px bg-slate-700" aria-hidden="true" />
          <div>
            <p className="text-xs text-slate-300 font-semibold">NYAWA</p>
            <div className="flex items-center gap-1 mt-0.5" aria-label={`${hearts} daripada 3 nyawa`}>
              {[1, 2, 3].map((h) => (
                <Heart
                  key={h}
                  className={`w-6 h-6 ${h <= hearts ? 'fill-rose-500 text-rose-500' : 'text-slate-600'}`}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setTimerPaused((p) => !p)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 px-3 py-2 text-sm font-bold tabular-nums min-h-[40px]"
          >
            <Clock className="w-4 h-4 text-amber-400" aria-hidden="true" />
            <span>{secondsLeft}s {timerPaused ? '(Dijeda)' : ''}</span>
          </button>
          <div>
            <p className="text-xs text-slate-300 font-semibold">MATA KUIZ</p>
            <p className="font-display text-2xl font-bold text-amber-400 tabular-nums">{score}</p>
          </div>
        </div>
      </div>

      {/* Kad Soalan Aktif */}
      <section className="bg-white border-2 border-sky-200 rounded-3xl p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <span className="text-xs font-bold text-sky-700 uppercase">
              Kategori: {currentQ.category} · Jenis: {currentQ.type.replace('_', ' ')}
            </span>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
              {currentQ.question}
            </h2>
          </div>
          <DengarButton text={currentQ.question} speechRate={speechRate} label="Dengar Soalan" />
        </div>

        {feedbackMsg && (
          <div
            role="status"
            className={`rounded-2xl px-4 py-3 text-sm font-semibold ${
              answeredState === 'correct'
                ? 'bg-emerald-50 border border-emerald-300 text-emerald-950 animate-pop'
                : 'bg-amber-50 border border-amber-300 text-amber-950 animate-shake'
            }`}
          >
            {feedbackMsg}
          </div>
        )}

        {currentQ.type === 'match_pair' && currentQ.matchPairs ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2.5">
              <p className="text-xs font-bold text-slate-500">KLIK PETUNJUK (KIRI)</p>
              {currentQ.matchPairs.map((pair) => {
                const isDone = matchedLefts.includes(pair.left);
                const isSel = selectedLeft === pair.left;
                return (
                  <button
                    key={pair.left}
                    type="button"
                    disabled={isDone}
                    onClick={() => {
                      audioEngine.playClick();
                      setSelectedLeft(pair.left);
                    }}
                    className={`w-full text-left rounded-2xl p-4 border-2 font-semibold text-sm min-h-[56px] ${
                      isDone
                        ? 'border-emerald-400 bg-emerald-50 text-emerald-900'
                        : isSel
                        ? 'border-amber-500 bg-amber-50'
                        : 'border-slate-200 bg-white hover:border-sky-400'
                    }`}
                  >
                    {isDone ? `✓ ${pair.left}` : pair.left}
                  </button>
                );
              })}
            </div>
            <div className="space-y-2.5">
              <p className="text-xs font-bold text-slate-500">KLIK MAKSUD TERSIRAT (KANAN)</p>
              {[...currentQ.matchPairs].reverse().map((pair) => {
                const isDone = matchedLefts.includes(pair.left);
                return (
                  <button
                    key={pair.right}
                    type="button"
                    disabled={isDone}
                    onClick={() => handleMatchPairClick(pair.right)}
                    className={`w-full text-left rounded-2xl p-4 border-2 font-semibold text-sm min-h-[56px] ${
                      isDone
                        ? 'border-emerald-400 bg-emerald-600 text-white'
                        : 'border-slate-200 bg-slate-50 hover:border-emerald-400'
                    }`}
                  >
                    {pair.right}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3">
            {currentQ.options?.map((opt) => {
              const isSolved = answeredState === 'correct' && opt === currentQ.correctAnswer;
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={answeredState === 'correct'}
                  onClick={() => handleAnswer(opt)}
                  className={`text-left rounded-2xl px-5 py-4 text-base font-bold border-2 transition-all min-h-[54px] ${
                    isSolved
                      ? 'bg-emerald-600 text-white border-emerald-700'
                      : 'bg-slate-50 hover:bg-sky-50 text-slate-900 border-slate-200 hover:border-sky-500'
                  }`}
                >
                  {isSolved ? `✓ ${opt}` : opt}
                </button>
              );
            })}
          </div>
        )}

        {answeredState === 'correct' && (
          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={handleNextQuestion}
              className="inline-flex items-center gap-2 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-display text-lg font-bold px-6 py-3.5 min-h-[50px]"
            >
              <span>{qIndex + 1 < allQuestions.length ? 'Soalan Seterusnya' : 'Ke Pentaksiran Kendiri'}</span>
            </button>
          </div>
        )}
      </section>
    </div>
  );
};

interface AchievementScreenProps {
  gameState: GameState;
  onBackToMap: () => void;
  onRestart: () => void;
}

export const AchievementScreen: React.FC<AchievementScreenProps> = ({
  gameState,
  onBackToMap,
  onRestart,
}) => {
  const [viewTab, setViewTab] = useState<'semua' | 'papan' | 'kad'>('semua');
  const [liveBoard, setLiveBoard] = useState(gameState.leaderboard);
  const [refreshingBoard, setRefreshingBoard] = useState(false);

  const loadLiveBoard = async () => {
    setRefreshingBoard(true);
    try {
      const res = await fetch('/api/leaderboard');
      if (res.ok) {
        const data = await res.json();
        const serverEntries = Array.isArray(data.entries) ? data.entries : [];
        const { mergeClassLeaderboard } = await import('../../utils/tutorLogic');
        setLiveBoard(
          mergeClassLeaderboard(
            serverEntries,
            gameState.studentId,
            gameState.playerName || 'Detektif Muda',
            gameState.avatarId,
            gameState.points,
            gameState.completedMissions.length,
            gameState.badges.length,
            gameState.className
          )
        );
      }
    } catch {
      setLiveBoard(gameState.leaderboard);
    } finally {
      setRefreshingBoard(false);
    }
  };

  useEffect(() => {
    loadLiveBoard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameState.points, gameState.playerName, gameState.completedMissions.length]);

  const rank = getDetectiveRank(gameState.points);
  const tailorLabel = TAILOR_PATHWAYS[gameState.tailorLevel]?.label ?? 'Tahap Sederhana';
  const totalStars = Object.values(gameState.missionStars).reduce((sum, s) => sum + (s || 0), 0);
  const isCompletedAll = gameState.completedMissions.length >= 7;
  const tersuratFacts = gameState.selectedTersuratIds
    .map((id) => PASSAGE_SENTENCES.find((s) => s.id === id)?.tersuratSummary)
    .filter(Boolean) as string[];

  const finalTersurat =
    tersuratFacts.length >= 3
      ? tersuratFacts.slice(0, 3)
      : [
          'Hujan lebat menyebabkan air sungai melimpah ke dalam rumah Pak Mat.',
          'Encik Lim mengajak penduduk kampung bergotong-royong membantu Pak Mat.',
          'Puan Aisyah memasak nasi lemak untuk semua sukarelawan.',
        ];

  const finalTersirat =
    gameState.selectedTersiratSummaries.length >= 2
      ? gameState.selectedTersiratSummaries.slice(0, 2)
      : [
          'Penduduk kampung sangat prihatin, pemurah dan menjaga kebajikan sukarelawan.',
          'Murid-murid bertanggungjawab dan sanggup mengorbankan masa bermain demi jiran.',
        ];

  const finalResponse =
    gameState.mission6ImprovedResponse ||
    gameState.mission5Response ||
    'Saya akan membantu Mak Cik Aminah menyapu daun kering di halaman rumahnya kerana ingin meringankan bebannya dan menjaga kebersihan kampung.';

  const handleDownloadPng = () => {
    audioEngine.playClick();
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 880;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const roundRectPath = (x: number, y: number, w: number, h: number, r: number) => {
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, r);
      ctx.closePath();
    };

    // Latar kertas sijil gading hangat
    ctx.fillStyle = '#FFFDF7';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Bingkai luar emas & bingkai dalam biru diraja
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 8;
    roundRectPath(18, 18, canvas.width - 36, canvas.height - 36, 26);
    ctx.stroke();

    ctx.strokeStyle = '#075985';
    ctx.lineWidth = 3;
    roundRectPath(32, 32, canvas.width - 64, canvas.height - 64, 18);
    ctx.stroke();

    // Kepala Sijil Gradien Biru-Zamrud
    const grad = ctx.createLinearGradient(44, 44, canvas.width - 44, 210);
    grad.addColorStop(0, '#0C4A6E');
    grad.addColorStop(0.6, '#0369A1');
    grad.addColorStop(1, '#047857');
    ctx.fillStyle = grad;
    roundRectPath(44, 44, canvas.width - 88, 164, 14);
    ctx.fill();

    // Garis aksen emas di bawah kepala sijil
    ctx.fillStyle = '#FBBF24';
    ctx.fillRect(44, 202, canvas.width - 88, 6);

    ctx.fillStyle = '#FDE68A';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText(
      'SIJIL & KAD PENCAPAIAN RASMI · BAHASA MELAYU TAHUN 5 · UNIT 1: MASYARAKAT PENYAYANG',
      74,
      86
    );

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText('Respons Saya terhadap Masyarakat Penyayang', 74, 130);

    ctx.fillStyle = '#E0F2FE';
    ctx.font = '19px sans-serif';
    ctx.fillText(
      `Detektif: ${gameState.playerName || 'Detektif Muda'}${
        gameState.className ? ` (${gameState.className})` : ''
      }  ·  Pangkat: ${rank}  ·  Laluan: ${tailorLabel}`,
      74,
      172
    );

    // Mohor Emas Skor di kanan kepala
    ctx.fillStyle = 'rgba(12, 74, 110, 0.72)';
    roundRectPath(930, 66, 198, 118, 16);
    ctx.fill();
    ctx.strokeStyle = '#FBBF24';
    ctx.lineWidth = 2.5;
    roundRectPath(930, 66, 198, 118, 16);
    ctx.stroke();

    ctx.fillStyle = '#FDE68A';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('JUMLAH SKOR', 1029, 95);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 40px sans-serif';
    ctx.fillText(`${gameState.points}`, 1029, 140);
    ctx.fillStyle = '#BAE6FD';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText(`${gameState.completedMissions.length}/7 Misi · ${totalStars} Bintang`, 1029, 168);
    ctx.textAlign = 'left';

    const drawWrapped = (text: string, x: number, y: number, maxW: number, lineH: number): number => {
      const words = text.split(' ');
      let line = '';
      let curY = y;
      for (const w of words) {
        const test = line ? `${line} ${w}` : w;
        if (ctx.measureText(test).width > maxW) {
          ctx.fillText(line, x, curY);
          line = w;
          curY += lineH;
        } else {
          line = test;
        }
      }
      if (line) {
        ctx.fillText(line, x, curY);
        curY += lineH;
      }
      return curY;
    };

    // Kad 1: 3 Maklumat Tersurat (kiri)
    ctx.fillStyle = '#FFFFFF';
    roundRectPath(52, 232, 536, 290, 16);
    ctx.fill();
    ctx.strokeStyle = '#BAE6FD';
    ctx.lineWidth = 2;
    roundRectPath(52, 232, 536, 290, 16);
    ctx.stroke();

    ctx.fillStyle = '#0369A1';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('1. Tiga (3) Maklumat Tersurat', 76, 270);

    let yLeft = 306;
    ctx.fillStyle = '#0F172A';
    ctx.font = '18px sans-serif';
    finalTersurat.forEach((item, idx) => {
      yLeft = drawWrapped(`${idx + 1}. ${item}`, 76, yLeft, 488, 25) + 12;
    });

    // Kad 2: 2 Maklumat Tersirat (kanan)
    ctx.fillStyle = '#FFFFFF';
    roundRectPath(612, 232, 536, 290, 16);
    ctx.fill();
    ctx.strokeStyle = '#A7F3D0';
    ctx.lineWidth = 2;
    roundRectPath(612, 232, 536, 290, 16);
    ctx.stroke();

    ctx.fillStyle = '#047857';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('2. Dua (2) Maklumat Tersirat', 636, 270);

    let yRight = 306;
    ctx.fillStyle = '#0F172A';
    ctx.font = '18px sans-serif';
    finalTersirat.forEach((item, idx) => {
      yRight = drawWrapped(`${idx + 1}. ${item}`, 636, yRight, 488, 25) + 14;
    });

    // Kad 3: 1 Respons Lengkap Saya (penuh)
    ctx.fillStyle = '#FFFBEB';
    roundRectPath(52, 544, 1096, 198, 16);
    ctx.fill();
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 2.5;
    roundRectPath(52, 544, 1096, 198, 16);
    ctx.stroke();

    ctx.fillStyle = '#92400E';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('3. Respons Lengkap Saya (Produk Akhir SP 2.1.1)', 78, 584);

    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 22px sans-serif';
    drawWrapped(`"${finalResponse}"`, 78, 626, 1040, 32);

    // Pengesahan Bawah & Lencana
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(52, 772);
    ctx.lineTo(1148, 772);
    ctx.stroke();

    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('Disahkan oleh Cikgu Bestari · Ketua Pembimbing Kampung Penyayang', 54, 808);
    ctx.fillStyle = '#475569';
    ctx.font = '16px sans-serif';
    ctx.fillText(
      `SK 2.1 / SP 2.1.1 · Lencana Detektif Diperoleh: ${gameState.badges.length}/6`,
      54,
      834
    );

    // Mohor Emas Kecil Kanan Bawah
    ctx.beginPath();
    ctx.arc(1098, 806, 28, 0, Math.PI * 2);
    ctx.fillStyle = '#F59E0B';
    ctx.fill();
    ctx.strokeStyle = '#B45309';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('★', 1098, 814);
    ctx.textAlign = 'left';

    const link = document.createElement('a');
    link.download = `kad-pencapaian-${(gameState.playerName || 'detektif').toLowerCase().replace(/\s+/g, '-')}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const topThree = liveBoard.slice(0, 3);

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold text-sky-700">
            {isCompletedAll
              ? 'Tahniah, semua 7 misi selesai'
              : `Kemajuan semasa: ${gameState.completedMissions.length}/7 misi selesai`}{' '}
            · SK 2.1 / SP 2.1.1
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Papan Pendahulu &amp; Kad Pencapaian
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onBackToMap}
            className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 min-h-[44px]"
          >
            Kembali ke Peta Kampung
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-sm font-bold text-rose-800 min-h-[44px]"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>Log Keluar</span>
          </button>
        </div>
      </div>

      {/* Penukar Fokus Paparan */}
      <div className="no-print flex flex-wrap items-center gap-1.5 bg-slate-100 p-1.5 rounded-2xl w-fit">
        {(
          [
            { id: 'semua', label: 'Semua (Papan & Kad)' },
            { id: 'papan', label: 'Papan Pendahulu Kelas' },
            { id: 'kad', label: 'Kad Pencapaian Saya' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              audioEngine.playClick();
              setViewTab(t.id);
            }}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-colors whitespace-nowrap shrink-0 ${
              viewTab === t.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* BAHAGIAN 1: PAPAN PENDAHULU KELAS */}
      {(viewTab === 'semua' || viewTab === 'papan') && (
        <section className="no-print bg-white border border-emerald-200 rounded-3xl p-5 sm:p-6 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
                <Trophy className="w-6 h-6 text-amber-500" aria-hidden="true" />
                <span>Papan Pendahulu Detektif Kampung Penyayang</span>
              </h2>
              <p className="text-sm text-slate-600">
                Kedudukan langsung murid mengikut jumlah mata, lencana, dan misi yang diselesaikan.
              </p>
            </div>
            <button
              type="button"
              onClick={loadLiveBoard}
              disabled={refreshingBoard}
              className="px-3.5 py-2 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-700 min-h-[40px]"
            >
              {refreshingBoard ? 'Menyegar...' : 'Segarkan Kedudukan'}
            </button>
          </div>

          {/* Podium 3 Terbaik */}
          {topThree.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {topThree.map((entry, idx) => {
                const medalStyles =
                  idx === 0
                    ? 'border-amber-400 bg-amber-50'
                    : idx === 1
                    ? 'border-slate-300 bg-slate-50'
                    : 'border-orange-300 bg-orange-50/70';
                return (
                  <div
                    key={entry.id}
                    className={`rounded-2xl border-2 p-4 flex items-center justify-between gap-3 ${medalStyles}`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="font-display text-2xl font-bold text-slate-800 tabular-nums shrink-0">
                        #{idx + 1}
                      </span>
                      <DetectiveAvatarSvg avatarId={entry.avatarId} className="w-11 h-11 shrink-0" />
                      <div className="min-w-0">
                        <p className="font-display font-bold text-slate-900 truncate">
                          {entry.name} {entry.isCurrentUser ? '(Kamu)' : ''}
                        </p>
                        <p className="text-xs text-slate-600 truncate">{entry.rank}</p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-display text-xl font-bold text-sky-800 tabular-nums">
                        {entry.points}
                      </p>
                      <p className="text-[11px] font-semibold text-slate-500">Mata</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Jadual Kedudukan Penuh */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500">
                  <th className="py-2.5 pr-3 font-semibold">Kedudukan</th>
                  <th className="py-2.5 px-3 font-semibold">Nama Detektif</th>
                  <th className="py-2.5 px-3 font-semibold">Pangkat</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Misi</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Lencana</th>
                  <th className="py-2.5 pl-3 font-semibold text-right">Mata</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {liveBoard.map((entry, idx) => (
                  <tr
                    key={entry.id}
                    className={entry.isCurrentUser ? 'bg-amber-50/90 font-semibold' : 'hover:bg-slate-50'}
                  >
                    <td className="py-3 pr-3 font-display font-bold text-slate-700 tabular-nums">
                      #{idx + 1}
                    </td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2.5">
                        <DetectiveAvatarSvg avatarId={entry.avatarId} className="w-8 h-8 shrink-0" />
                        <div>
                          <span className="font-bold text-slate-900">
                            {entry.name} {entry.isCurrentUser ? '(Kamu)' : ''}
                          </span>
                          {entry.className && (
                            <p className="text-[11px] text-slate-500 font-medium">{entry.className}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-xs text-slate-700">{entry.rank}</td>
                    <td className="py-3 px-3 text-right tabular-nums text-slate-700">
                      {typeof entry.missionsCompleted === 'number' ? `${entry.missionsCompleted}/7` : '-'}
                    </td>
                    <td className="py-3 px-3 text-right tabular-nums text-slate-700">
                      {typeof entry.badgesCount === 'number' ? `${entry.badgesCount}/6` : '-'}
                    </td>
                    <td className="py-3 pl-3 text-right font-display font-bold text-sky-800 tabular-nums">
                      {entry.points}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* BAHAGIAN 2: KAD PENCAPAIAN RASMI (REKA BENTUK SIJIL KEHORMAT) */}
      {(viewTab === 'semua' || viewTab === 'kad') && (
        <article
          aria-label="Kad Pencapaian Rasmi Detektif Penyayang"
          className="print-card rounded-3xl bg-[#FFFDF7] border-2 border-amber-400 p-2 sm:p-3.5 shadow-lg"
        >
          <div className="rounded-2xl border-2 border-sky-800 overflow-hidden bg-white">
            {/* Kepala Sijil Rasmi */}
            <div className="relative bg-gradient-to-br from-sky-900 via-sky-800 to-emerald-800 text-white p-5 sm:p-7 border-b-4 border-amber-400 overflow-hidden">
              {/* Hiasan Garis Geometri Sijil (SVG tulen tanpa teks latar) */}
              <svg
                aria-hidden="true"
                viewBox="0 0 120 120"
                className="pointer-events-none absolute -top-6 -right-6 w-36 h-36 text-amber-300/15"
              >
                <circle cx="60" cy="60" r="52" fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray="6 6" />
                <circle cx="60" cy="60" r="36" fill="none" stroke="currentColor" strokeWidth="2" />
              </svg>

              <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                <div className="flex flex-col sm:flex-row sm:items-center gap-4 min-w-0">
                  <div className="w-20 h-20 rounded-full bg-[#FFFDF7] ring-3 ring-amber-300 p-1.5 shadow-md flex items-center justify-center shrink-0">
                    <DetectiveAvatarSvg avatarId={gameState.avatarId} className="w-full h-full" />
                  </div>
                  <div className="min-w-0 space-y-1">
                    <p className="text-xs font-bold tracking-wide text-amber-200 uppercase">
                      Sijil &amp; Kad Pencapaian Rasmi · {CURRICULUM_META.subject} · {CURRICULUM_META.unit}
                    </p>
                    <h2 className="font-display text-2xl sm:text-3xl font-bold leading-tight text-white">
                      Respons Saya terhadap Masyarakat Penyayang
                    </h2>
                    <p className="text-sm text-sky-100 leading-snug">
                      Detektif: <strong className="text-white">{gameState.playerName || 'Detektif Muda'}</strong>
                      {gameState.className ? (
                        <>
                          {' '}
                          · Kelas: <strong className="text-white">{gameState.className}</strong>
                        </>
                      ) : null}{' '}
                      · Pangkat: <strong className="text-amber-200">{rank}</strong> · Laluan:{' '}
                      <strong className="text-white">{tailorLabel}</strong>
                    </p>
                  </div>
                </div>

                {/* Mohor Emas Skor & Bintang */}
                <div className="bg-sky-950/60 border-2 border-amber-300/80 rounded-2xl px-4 py-3 flex items-center gap-3.5 shrink-0 self-start lg:self-auto">
                  <svg aria-hidden="true" viewBox="0 0 56 56" className="w-12 h-12 shrink-0">
                    <circle cx="28" cy="24" r="19" fill="#F59E0B" stroke="#FDE68A" strokeWidth="2.5" />
                    <path d="M21 40 L18 53 L28 47 L38 53 L35 40" fill="#D97706" />
                    <path
                      d="M28 12 L31.2 18.8 L38.6 19.8 L33.2 25 L34.5 32.4 L28 28.8 L21.5 32.4 L22.8 25 L17.4 19.8 L24.8 18.8 Z"
                      fill="#FFFDF7"
                    />
                  </svg>
                  <div className="tabular-nums">
                    <p className="text-[11px] font-bold tracking-wider text-amber-200 uppercase">
                      Jumlah Skor
                    </p>
                    <p className="font-display text-3xl font-bold leading-none text-white mt-0.5">
                      {gameState.points}
                    </p>
                    <p className="text-xs font-semibold text-sky-100 mt-1">
                      {gameState.completedMissions.length}/7 Misi · {totalStars} Bintang
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Isi Kad Pencapaian */}
            <div className="p-5 sm:p-7 space-y-6 bg-[#FFFDF7]/60">
              {!isCompletedAll && (
                <div className="no-print rounded-2xl bg-sky-50 border border-sky-200 px-4 py-3 text-sm text-sky-900">
                  Pratonton Kad Pencapaian: lengkapkan Misi 3, Misi 4, Misi 5/6 dan Misi 7 untuk mengisi hasil jawapan penuh kamu pada kad ini!
                </div>
              )}

              {/* Pecahan Bukti Tersurat & Tersirat */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="rounded-2xl bg-white border border-sky-200 shadow-xs overflow-hidden">
                  <div className="bg-sky-50 border-b border-sky-100 px-4 py-3 flex items-center justify-between gap-2">
                    <h3 className="font-display text-lg font-bold text-sky-950">
                      3 Maklumat Tersurat
                    </h3>
                    <span className="text-xs font-bold text-sky-800 tabular-nums">
                      Fakta Jelas Teks
                    </span>
                  </div>
                  <ol className="p-4 space-y-3">
                    {finalTersurat.map((item, idx) => (
                      <li key={item} className="flex items-start gap-3 text-sm text-slate-800 leading-relaxed">
                        <span className="w-6 h-6 rounded-lg bg-sky-800 text-white font-display font-bold text-xs flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                          {idx + 1}
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="rounded-2xl bg-white border border-emerald-200 shadow-xs overflow-hidden">
                  <div className="bg-emerald-50 border-b border-emerald-100 px-4 py-3 flex items-center justify-between gap-2">
                    <h3 className="font-display text-lg font-bold text-emerald-950">
                      2 Maklumat Tersirat
                    </h3>
                    <span className="text-xs font-bold text-emerald-800 tabular-nums">
                      Kesimpulan Nilai
                    </span>
                  </div>
                  <ol className="p-4 space-y-3">
                    {finalTersirat.map((item, idx) => (
                      <li key={item} className="flex items-start gap-3 text-sm text-slate-800 leading-relaxed">
                        <span className="w-6 h-6 rounded-lg bg-emerald-800 text-white font-display font-bold text-xs flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                          {idx + 1}
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>

              {/* Kotak Utama Produk Akhir: 1 Respons Lengkap Saya */}
              <div className="rounded-2xl bg-[#FFFBEB] border-2 border-amber-400 p-5 sm:p-6 space-y-2.5 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-lg font-bold text-amber-950 flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-amber-600 shrink-0" aria-hidden="true" />
                    <span>1 Respons Lengkap Saya (Produk Akhir)</span>
                  </h3>
                  <span className="text-xs font-bold text-amber-900">
                    Standard Pembelajaran 2.1.1
                  </span>
                </div>
                <p className="font-display text-lg sm:text-xl font-bold text-slate-900 leading-relaxed">
                  &ldquo;{finalResponse}&rdquo;
                </p>
              </div>

              {/* Galeri 6 Lencana Detektif */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-base font-bold text-slate-900">
                    Galeri Lencana Detektif Penyayang
                  </h3>
                  <span className="text-xs font-bold text-sky-800 tabular-nums">
                    {gameState.badges.length}/6 Lencana Diperoleh
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                  {BADGE_CATALOG.map((b) => {
                    const unlocked = gameState.badges.includes(b.id);
                    return (
                      <div
                        key={b.id}
                        className={`rounded-2xl border p-3 flex flex-col items-center text-center gap-1.5 transition-colors ${
                          unlocked
                            ? 'bg-amber-50/75 border-amber-300 text-slate-900'
                            : 'bg-slate-50 border-slate-200 text-slate-500 opacity-70'
                        }`}
                      >
                        <BadgeMedalSvg badgeId={b.id} unlocked={unlocked} className="w-10 h-10 shrink-0" />
                        <p className="text-xs font-bold leading-tight">{b.title}</p>
                        <p className="text-[11px] font-semibold">
                          {unlocked ? 'Diperoleh' : `Misi ${b.missionNumber}`}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Pengesahan Rasmi & Butang Simpan / Cetak */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-t border-slate-200 pt-5">
                <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
                  <div className="w-10 h-10 rounded-xl bg-sky-50 border border-sky-200 flex items-center justify-center shrink-0">
                    <Award className="w-5 h-5 text-sky-800" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-display text-sm font-bold text-slate-900">
                      Disahkan oleh Cikgu Bestari · Kampung Penyayang
                    </p>
                    <p className="text-xs text-slate-600">
                      SK {CURRICULUM_META.sk} · SP {CURRICULUM_META.sp}
                    </p>
                  </div>
                </div>

                <div className="no-print flex flex-wrap items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={handleDownloadPng}
                    className="inline-flex items-center gap-2 rounded-xl bg-sky-700 hover:bg-sky-800 text-white font-bold text-sm px-4 py-3 min-h-[44px]"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                    <span>Muat Turun Gambar (PNG)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm px-4 py-3 min-h-[44px]"
                  >
                    <Printer className="w-4 h-4" aria-hidden="true" />
                    <span>Cetak Kad</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </article>
      )}

      <p className="no-print text-xs text-slate-500 flex items-center gap-1.5">
        <Award className="w-4 h-4 text-emerald-600" aria-hidden="true" />
        <CheckCircle2 className="w-4 h-4 text-emerald-600" aria-hidden="true" />
        <span>Rekod disegerakkan dengan papan pemuka guru apabila murid aktif dalam talian.</span>
      </p>
    </div>
  );
};

