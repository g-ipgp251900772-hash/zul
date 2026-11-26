/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Eye, GraduationCap, LogOut, Map, Music, Trophy, Volume2, VolumeX } from 'lucide-react';
import { DEFAULT_LEADERBOARD } from './data/curriculumData';
import {
  BadgeId,
  ClassEditableConfig,
  FeedbackEvaluation,
  GameState,
  ScreenId,
  TailorLevel,
  TrafficLight,
} from './types/game';
import { audioEngine } from './utils/audioEngine';
import {
  buildUpdatedLeaderboard,
  getDetectiveRank,
  unlockBadge,
} from './utils/gameLogic';
import { getDefaultClassConfig } from './utils/teacherHelpers';
import { mergeClassLeaderboard } from './utils/tutorLogic';
import { ConfettiBurst } from './components/ConfettiBurst';
import { TutorBotDrawer } from './components/TutorBotDrawer';
import { DetectiveAvatarSvg } from './components/VillageArt';
import { RegistrationScreen } from './components/screens/RegistrationScreen';
import { VillageMapScreen } from './components/screens/VillageMapScreen';
import { Mission1Screen } from './components/screens/Mission1Screen';
import { TailorAssessmentScreen } from './components/screens/TailorAssessmentScreen';
import { Mission2Screen } from './components/screens/Mission2Screen';
import { Mission3Screen } from './components/screens/Mission3Screen';
import { Mission4Screen } from './components/screens/Mission4Screen';
import { Mission5Screen } from './components/screens/Mission5Screen';
import { Mission6Screen } from './components/screens/Mission6Screen';
import { AchievementScreen, Mission7Screen } from './components/screens/Mission7AndCertScreen';
import { TeacherLoginScreen } from './components/screens/TeacherLoginScreen';
import { TeacherDashboardScreen } from './components/screens/TeacherDashboardScreen';

const STORAGE_KEY = 'detektif_penyayang_state_v1';
const TEACHER_TOKEN_KEY = 'detektif_penyayang_teacher_token';
const TEACHER_NAME_KEY = 'detektif_penyayang_teacher_name';

function makeStudentId(): string {
  return `stu-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function createInitialState(): GameState {
  return {
    studentId: makeStudentId(),
    playerName: '',
    className: '',
    avatarId: 'kancil',
    tailorLevel: 'sederhana',
    tailorRecommended: null,
    points: 0,
    completedMissions: [],
    missionStars: {},
    badges: [],
    selectedTersuratIds: [],
    selectedTersiratSummaries: [],
    mission5Response: '',
    mission5Feedback: null,
    mission6Checklist: Array(6).fill(false),
    mission6ImprovedResponse: '',
    quizScore: 0,
    quizCorrectCount: 0,
    selfAssessment: {},
    teacherNote: '',
    leaderboard: DEFAULT_LEADERBOARD,
  };
}

function loadSavedState(): GameState | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<GameState>;
    if (!parsed || typeof parsed.playerName !== 'string') return null;
    return {
      ...createInitialState(),
      ...parsed,
      studentId: parsed.studentId || makeStudentId(),
    };
  } catch {
    return null;
  }
}

export default function App() {
  const [gameState, setGameState] = useState<GameState>(() => {
    const saved = typeof window !== 'undefined' ? loadSavedState() : null;
    if (saved && saved.playerName) return saved;
    if (typeof window !== 'undefined' && window.location.search.includes('autostart=1')) {
      const auto = createInitialState();
      auto.playerName = 'Detektif Aiman';
      auto.className = '5 Bestari';
      auto.leaderboard = buildUpdatedLeaderboard('Detektif Aiman', auto.avatarId, 0);
      return auto;
    }
    return createInitialState();
  });

  const [screen, setScreen] = useState<ScreenId>(() => {
    if (typeof window !== 'undefined' && window.location.search.includes('autostart=1')) {
      return 'peta';
    }
    const saved = typeof window !== 'undefined' ? loadSavedState() : null;
    return saved && saved.playerName ? 'peta' : 'daftar';
  });

  const [classConfig, setClassConfig] = useState<ClassEditableConfig>(getDefaultClassConfig);
  const [teacherToken, setTeacherToken] = useState<string>(() => {
    try {
      return window.localStorage.getItem(TEACHER_TOKEN_KEY) || '';
    } catch {
      return '';
    }
  });
  const [teacherDisplayName, setTeacherDisplayName] = useState<string>(() => {
    try {
      return window.localStorage.getItem(TEACHER_NAME_KEY) || 'Cikgu Bahasa Melayu';
    } catch {
      return 'Cikgu Bahasa Melayu';
    }
  });

  const [teacherPreviewMode, setTeacherPreviewMode] = useState(false);
  const [unlockAllMode, setUnlockAllMode] = useState(false);
  const [sfxEnabled, setSfxEnabled] = useState(true);
  const [bgmEnabled, setBgmEnabled] = useState(false);
  const [bgmVolume, setBgmVolume] = useState(0.2);
  const [speechRate, setSpeechRate] = useState(0.95);
  const [showConfetti, setShowConfetti] = useState(false);
  const [logoutNotice, setLogoutNotice] = useState('');
  const [resumeBanner, setResumeBanner] = useState('');
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const isTeacherPreviewActive = Boolean(teacherToken && teacherPreviewMode);

  // Muatkan konfigurasi kelas daripada pelayan semasa aplikasi dimulakan
  const fetchClassConfig = useCallback(async () => {
    try {
      const res = await fetch('/api/config');
      if (res.ok) {
        const cfg = (await res.json()) as ClassEditableConfig;
        setClassConfig(cfg);
      }
    } catch {
      // Kekalkan konfigurasi lalai jika luar talian
    }
  }, []);

  useEffect(() => {
    fetchClassConfig();
  }, [fetchClassConfig]);

  // Segerakkan kemajuan murid ke pelayan supaya guru dapat memantau secara langsung
  const syncStudentToServer = useCallback(
    async (stateToSync: GameState, respectOverride = true) => {
      if (teacherPreviewMode) return;
      if (!stateToSync.playerName.trim() || stateToSync.playerName === 'Cikgu Bestari (Mod Guru)') {
        return;
      }
      try {
        const res = await fetch('/api/student/sync', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            studentId: stateToSync.studentId,
            playerName: stateToSync.playerName,
            className: stateToSync.className,
            avatarId: stateToSync.avatarId,
            tailorLevel: stateToSync.tailorLevel,
            points: stateToSync.points,
            completedMissions: stateToSync.completedMissions,
            missionStars: stateToSync.missionStars,
            badges: stateToSync.badges,
            selectedTersuratIds: stateToSync.selectedTersuratIds,
            selectedTersiratSummaries: stateToSync.selectedTersiratSummaries,
            mission5Response: stateToSync.mission5Response,
            mission6ImprovedResponse: stateToSync.mission6ImprovedResponse,
            quizScore: stateToSync.quizScore,
            quizCorrectCount: stateToSync.quizCorrectCount,
            selfAssessment: stateToSync.selfAssessment,
            respectTeacherOverride: respectOverride,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          setGameState((prev) => ({
            ...prev,
            teacherNote: typeof data.teacherNote === 'string' ? data.teacherNote : prev.teacherNote,
            tailorLevel: data.tailorLevel || prev.tailorLevel,
            className: data.className || prev.className,
          }));
        }
      } catch {
        // Storan tempatan kekal aktif
      }
    },
    [teacherPreviewMode]
  );

  // Semak perubahan yang dilakukan oleh guru dan papan pendahulu kelas apabila di peta / pencapaian
  useEffect(() => {
    if (screen === 'peta' || screen === 'pencapaian') {
      fetchClassConfig();
      fetch('/api/leaderboard')
        .then((r) => (r.ok ? r.json() : null))
        .then((boardData) => {
          if (boardData && Array.isArray(boardData.entries)) {
            setGameState((prev) => ({
              ...prev,
              leaderboard: mergeClassLeaderboard(
                boardData.entries,
                prev.studentId,
                prev.playerName,
                prev.avatarId,
                prev.points,
                prev.completedMissions.length,
                prev.badges.length,
                prev.className
              ),
            }));
          }
        })
        .catch(() => {});

      if (gameState.playerName && !teacherPreviewMode && gameState.playerName !== 'Cikgu Bestari (Mod Guru)') {
        fetch(`/api/student/${encodeURIComponent(gameState.studentId)}`)
          .then((r) => (r.ok ? r.json() : null))
          .then((rec) => {
            if (rec && rec.found !== false && rec.studentId === gameState.studentId) {
              setGameState((prev) => ({
                ...prev,
                tailorLevel: rec.tailorLevel || prev.tailorLevel,
                points: typeof rec.points === 'number' ? rec.points : prev.points,
                teacherNote: typeof rec.teacherNote === 'string' ? rec.teacherNote : '',
                leaderboard: buildUpdatedLeaderboard(
                  prev.playerName,
                  prev.avatarId,
                  typeof rec.points === 'number' ? rec.points : prev.points
                ),
              }));
            }
          })
          .catch(() => {});
      }
    }
  }, [screen, gameState.playerName, gameState.studentId, fetchClassConfig, teacherPreviewMode]);

  // Simpan kemajuan dalam localStorage jika dibenarkan oleh pelayar / iframe
  useEffect(() => {
    try {
      if (
        gameState.playerName &&
        !teacherPreviewMode &&
        gameState.playerName !== 'Cikgu Bestari (Mod Guru)'
      ) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(gameState));
      }
    } catch {
      // Mod selamat jika Google Sites iframe menyekat localStorage
    }
  }, [gameState, teacherPreviewMode]);

  const goToScreen = (next: ScreenId) => {
    setScreen(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const triggerConfetti = () => {
    setShowConfetti(true);
    window.setTimeout(() => setShowConfetti(false), 3200);
  };

  const handleToggleSfx = () => {
    const next = !sfxEnabled;
    setSfxEnabled(next);
    audioEngine.setSfxEnabled(next);
    if (next) audioEngine.playClick();
  };

  const handleToggleBgm = () => {
    const next = !bgmEnabled;
    setBgmEnabled(next);
    audioEngine.toggleBgm(next);
  };

  const handleVolumeChange = (val: number) => {
    setBgmVolume(val);
    audioEngine.setBgmVolume(val);
  };

  const awardMissionProgress = (
    missionNum: number,
    earnedPoints: number,
    stars: number,
    newBadge?: BadgeId,
    extra?: Partial<GameState>
  ) => {
    setGameState((prev) => {
      const alreadyDone = prev.completedMissions.includes(missionNum);
      const nextPoints = prev.points + (alreadyDone ? Math.round(earnedPoints * 0.25) : earnedPoints);
      const completedMissions = alreadyDone
        ? prev.completedMissions
        : [...prev.completedMissions, missionNum];
      const missionStars = {
        ...prev.missionStars,
        [missionNum]: Math.max(prev.missionStars[missionNum] ?? 0, stars),
      };
      const badges = newBadge ? unlockBadge(prev.badges, newBadge) : prev.badges;
      const leaderboard = buildUpdatedLeaderboard(prev.playerName, prev.avatarId, nextPoints);

      const updatedState: GameState = {
        ...prev,
        ...extra,
        points: nextPoints,
        completedMissions,
        missionStars,
        badges,
        leaderboard,
      };
      syncStudentToServer(updatedState, true);
      return updatedState;
    });
    triggerConfetti();
  };

  const handleRegistrationStart = async (name: string, className: string, avatarId: string) => {
    setLogoutNotice('');
    try {
      const res = await fetch('/api/student/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          playerName: name,
          className,
          avatarId,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const stu = data.student;
        if (stu && typeof stu.studentId === 'string') {
          const restored: GameState = {
            ...createInitialState(),
            studentId: stu.studentId,
            playerName: stu.playerName || name,
            className: stu.className || className,
            avatarId: stu.avatarId || avatarId,
            tailorLevel: stu.tailorLevel || 'sederhana',
            points: typeof stu.points === 'number' ? stu.points : 0,
            completedMissions: Array.isArray(stu.completedMissions) ? stu.completedMissions : [],
            missionStars: stu.missionStars && typeof stu.missionStars === 'object' ? stu.missionStars : {},
            badges: Array.isArray(stu.badges) ? stu.badges : [],
            selectedTersuratIds: Array.isArray(stu.selectedTersuratIds) ? stu.selectedTersuratIds : [],
            selectedTersiratSummaries: Array.isArray(stu.selectedTersiratSummaries)
              ? stu.selectedTersiratSummaries
              : [],
            mission5Response: typeof stu.mission5Response === 'string' ? stu.mission5Response : '',
            mission6ImprovedResponse:
              typeof stu.mission6ImprovedResponse === 'string' ? stu.mission6ImprovedResponse : '',
            quizScore: typeof stu.quizScore === 'number' ? stu.quizScore : 0,
            quizCorrectCount: typeof stu.quizCorrectCount === 'number' ? stu.quizCorrectCount : 0,
            selfAssessment:
              stu.selfAssessment && typeof stu.selfAssessment === 'object' ? stu.selfAssessment : {},
            teacherNote: typeof stu.teacherNote === 'string' ? stu.teacherNote : '',
            leaderboard: buildUpdatedLeaderboard(
              stu.playerName || name,
              stu.avatarId || avatarId,
              typeof stu.points === 'number' ? stu.points : 0
            ),
          };
          setGameState(restored);
          if (data.resumed) {
            setResumeBanner(
              `Selamat kembali, ${restored.playerName} (${restored.className})! Kemajuan ${restored.completedMissions.length}/7 misi dan ${restored.points} mata kamu telah dipulihkan untuk disambung.`
            );
          } else {
            setResumeBanner('');
          }
          goToScreen('peta');
          return;
        }
      }
    } catch {
      // Mod sandaran luar talian di bawah
    }

    setResumeBanner('');
    setGameState((prev) => {
      const next: GameState = {
        ...prev,
        playerName: name,
        className,
        avatarId,
        leaderboard: buildUpdatedLeaderboard(name, avatarId, prev.points),
      };
      syncStudentToServer(next, false);
      return next;
    });
    goToScreen('peta');
  };

  const confirmStudentLogout = async () => {
    audioEngine.playClick();
    const prevName = gameState.playerName;
    const prevClass = gameState.className;

    if (prevName && prevName !== 'Cikgu Bestari (Mod Guru)' && !teacherPreviewMode) {
      await syncStudentToServer(gameState, true);
    }

    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Abaikan
    }

    setShowLogoutConfirm(false);
    setResumeBanner('');
    if (prevName && prevName !== 'Cikgu Bestari (Mod Guru)') {
      setLogoutNotice(
        `Kamu telah log keluar dengan selamat (${prevName}${prevClass ? ` · ${prevClass}` : ''}). Kemajuan kamu telah disimpan — masukkan nama dan kelas yang sama di rumah nanti untuk menyambung semula aktiviti!`
      );
    } else {
      setLogoutNotice('');
    }
    setGameState(createInitialState());
    goToScreen('daftar');
  };

  const handleTeacherLoginSuccess = (token: string, displayName: string) => {
    setTeacherToken(token);
    setTeacherDisplayName(displayName);
    setTeacherPreviewMode(false);
    try {
      window.localStorage.setItem(TEACHER_TOKEN_KEY, token);
      window.localStorage.setItem(TEACHER_NAME_KEY, displayName);
    } catch {
      // Abaikan
    }
    goToScreen('guru_dashboard');
  };

  const handleEnterTeacherPreview = () => {
    setTeacherPreviewMode(true);
    if (!gameState.playerName) {
      setGameState((prev) => ({
        ...prev,
        playerName: 'Cikgu Bestari (Mod Guru)',
        avatarId: 'kancil',
      }));
    }
    goToScreen('peta');
  };

  const handleTeacherLogout = () => {
    setTeacherToken('');
    setTeacherPreviewMode(false);
    setUnlockAllMode(false);
    try {
      window.localStorage.removeItem(TEACHER_TOKEN_KEY);
      window.localStorage.removeItem(TEACHER_NAME_KEY);
    } catch {
      // Abaikan
    }
    if (gameState.playerName === 'Cikgu Bestari (Mod Guru)') {
      setGameState(createInitialState());
      goToScreen('daftar');
    } else {
      goToScreen(gameState.playerName ? 'peta' : 'daftar');
    }
  };

  const effectiveUnlockAll = isTeacherPreviewActive || unlockAllMode || classConfig.unlockAllMissions;

  return (
    <div className="min-h-screen flex flex-col bg-[#FDFCF7] text-slate-900">
      <ConfettiBurst active={showConfetti} />

      {/* Bar Navigasi Atas */}
      <header className="no-print sticky top-0 z-40 bg-white/95 border-b border-sky-200 px-3 sm:px-4 py-2.5 shadow-xs">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 lg:gap-4 min-w-0">
          {/* Zon 1: Jenama Satu Baris */}
          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              goToScreen(gameState.playerName ? 'peta' : 'daftar');
            }}
            className="font-display text-sm sm:text-lg font-bold text-sky-800 whitespace-nowrap shrink-0 text-left focus-visible:outline-2 focus-visible:outline-sky-600 rounded-lg px-0.5 sm:px-1"
          >
            Detektif Penyayang
          </button>

          {/* Zon 2: Kawalan Audio, Peta & Papan Pencapaian */}
          <nav aria-label="Kawalan audio dan peta" className="hidden xl:flex items-center gap-1.5 text-xs font-semibold text-slate-700 shrink-0">
            {gameState.playerName && (
              <button
                type="button"
                onClick={() => {
                  audioEngine.playClick();
                  goToScreen('peta');
                }}
                className="inline-flex items-center gap-1.5 hover:text-sky-700 whitespace-nowrap shrink-0 px-2 py-1 rounded-lg"
              >
                <Map className="w-4 h-4" aria-hidden="true" />
                <span>Peta Kampung</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                goToScreen('pencapaian');
              }}
              className="inline-flex items-center gap-1.5 hover:text-sky-700 whitespace-nowrap shrink-0 px-2 py-1 rounded-lg"
            >
              <Trophy className="w-4 h-4 text-amber-500" aria-hidden="true" />
              <span>Papan &amp; Kad</span>
            </button>

            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                setSpeechRate((r) => (r < 0.85 ? 0.95 : 0.72));
              }}
              className="hover:text-sky-700 whitespace-nowrap shrink-0 px-2 py-1 rounded-lg"
              aria-label="Tukar kelajuan suara bacaan"
            >
              Suara: {speechRate < 0.85 ? 'Perlahan' : 'Normal'}
            </button>

            <button
              type="button"
              onClick={handleToggleSfx}
              className="inline-flex items-center gap-1 hover:text-sky-700 whitespace-nowrap shrink-0 px-2 py-1 rounded-lg"
              aria-pressed={sfxEnabled}
            >
              {sfxEnabled ? <Volume2 className="w-4 h-4 text-emerald-600" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
              <span>Kesan Bunyi</span>
            </button>

            <div className="flex items-center gap-1.5 whitespace-nowrap shrink-0">
              <button
                type="button"
                onClick={handleToggleBgm}
                className="inline-flex items-center gap-1 hover:text-sky-700 px-2 py-1 rounded-lg"
                aria-pressed={bgmEnabled}
              >
                <Music className={`w-4 h-4 ${bgmEnabled ? 'text-sky-600' : 'text-slate-400'}`} />
                <span>Muzik: {bgmEnabled ? 'Buka' : 'Tutup'}</span>
              </button>
              {bgmEnabled && (
                <input
                  type="range"
                  min={0.05}
                  max={0.5}
                  step={0.05}
                  value={bgmVolume}
                  onChange={(e) => handleVolumeChange(Number(e.target.value))}
                  aria-label="Kelantangan muzik latar"
                  className="w-12 accent-sky-600"
                />
              )}
            </div>
          </nav>

          {/* Zon 3: Profil Murid & Butang Portal Guru */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                goToScreen(teacherToken ? 'guru_dashboard' : 'guru_login');
              }}
              aria-label={teacherToken ? 'Panel Guru' : 'Log Masuk Guru'}
              className="inline-flex items-center gap-1 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-2 sm:px-2.5 py-1.5 sm:py-2 min-h-[36px] sm:min-h-[40px] whitespace-nowrap shrink-0"
            >
              <GraduationCap className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-300" aria-hidden="true" />
              <span className="hidden sm:inline">{teacherToken ? 'Panel Guru' : 'Log Masuk Guru'}</span>
              <span className="sm:hidden">Guru</span>
            </button>

            {gameState.playerName && (
              <div className="flex items-center gap-1 sm:gap-1.5">
                <div className="flex items-center gap-1.5 bg-sky-50 border border-sky-200 rounded-xl px-1.5 sm:px-2.5 py-1">
                  <DetectiveAvatarSvg avatarId={gameState.avatarId} className="w-6 h-6 sm:w-7 sm:h-7 shrink-0" />
                  <div className="leading-tight hidden sm:block">
                    <p className="text-xs font-bold text-slate-900 max-w-[92px] truncate">
                      {gameState.playerName}
                    </p>
                    <p className="text-[11px] font-semibold text-sky-800 max-w-[115px] truncate">
                      {gameState.className ? `${gameState.className} · ` : ''}
                      {getDetectiveRank(gameState.points)}
                    </p>
                  </div>
                  <span
                    className="font-display text-xs sm:text-sm font-bold text-amber-700 tabular-nums px-0.5 sm:pl-1 whitespace-nowrap"
                    aria-label={`${gameState.points} Mata`}
                  >
                    {gameState.points}
                    <span className="hidden sm:inline"> Mata</span>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playClick();
                    setShowLogoutConfirm(true);
                  }}
                  aria-label="Log keluar murid"
                  title="Log keluar & simpan kemajuan"
                  className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1.5 sm:py-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-800 text-xs font-bold min-h-[36px] sm:min-h-[40px] whitespace-nowrap shrink-0"
                >
                  <LogOut className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" />
                  <span className="hidden sm:inline">Log Keluar</span>
                  <span className="sm:hidden">Keluar</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Kawalan Audio & Pautan Ringkas untuk Skrin Telefon & Tablet Kecil */}
      <div className="no-print xl:hidden bg-sky-50 border-b border-sky-100 px-3 py-2 flex items-center justify-between gap-2 text-xs font-semibold text-slate-700">
        <div className="flex items-center gap-2.5 min-w-0">
          {gameState.playerName ? (
            <button type="button" onClick={() => goToScreen('peta')} className="text-sky-800 font-bold whitespace-nowrap">
              ← Peta
            </button>
          ) : (
            <span className="truncate">Unit 1</span>
          )}
          <button
            type="button"
            onClick={() => goToScreen('pencapaian')}
            className="inline-flex items-center gap-1 text-amber-800 font-bold whitespace-nowrap"
          >
            <Trophy className="w-3.5 h-3.5 text-amber-500" aria-hidden="true" />
            <span>Papan &amp; Kad</span>
          </button>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setSpeechRate((r) => (r < 0.85 ? 0.95 : 0.72))}
          >
            {speechRate < 0.85 ? 'Perlahan' : 'Normal'}
          </button>
          <button type="button" onClick={handleToggleBgm}>
            Muzik: {bgmEnabled ? 'Buka' : 'Tutup'}
          </button>
        </div>
      </div>

      {/* Bar Khas Mod Guru: Paparan Seperti Murid (Hanya kelihatan bila guru log masuk) */}
      {isTeacherPreviewActive && screen !== 'guru_login' && screen !== 'guru_dashboard' && (
        <div className="no-print bg-slate-900 text-white border-b border-slate-700 px-4 py-2.5">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-amber-300">
              <Eye className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Mod Guru: Paparan Seperti Murid (Khas Guru Sahaja · Semua Misi Dibuka)</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label htmlFor="teacher-jump-screen" className="text-xs text-slate-300 font-semibold">
                Lompat Skrin:
              </label>
              <select
                id="teacher-jump-screen"
                value={screen}
                onChange={(e) => {
                  audioEngine.playClick();
                  goToScreen(e.target.value as ScreenId);
                }}
                className="rounded-lg bg-slate-800 border border-slate-600 text-white text-xs font-semibold px-2.5 py-1.5"
              >
                <option value="peta">Peta Kampung</option>
                <option value="misi1">Misi 1: Apa yang Berlaku?</option>
                <option value="tailor">Diagnostik TAILOR</option>
                <option value="misi2">Misi 2: Misi Kita Hari Ini</option>
                <option value="misi3">Misi 3: Baca dan Cari</option>
                <option value="misi4">Misi 4: Apa yang Tersirat?</option>
                <option value="misi5">Misi 5: Apa Tindakan Saya?</option>
                <option value="misi6">Misi 6: Semak &amp; Baiki</option>
                <option value="misi7">Misi 7: Kuiz &amp; Refleksi</option>
                <option value="pencapaian">Papan Pendahulu &amp; Kad Pencapaian</option>
              </select>

              <button
                type="button"
                onClick={() => {
                  audioEngine.playClick();
                  setTeacherPreviewMode(false);
                  goToScreen('guru_dashboard');
                }}
                className="inline-flex items-center gap-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold px-3 py-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Kembali ke Panel Guru</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Kandungan Utama */}
      <main className="flex-1 pb-20">
        {screen === 'daftar' && (
          <RegistrationScreen
            initialName={gameState.playerName}
            initialClassName={gameState.className}
            initialAvatarId={gameState.avatarId}
            logoutNotice={logoutNotice}
            onStart={handleRegistrationStart}
          />
        )}

        {screen === 'peta' && (
          <VillageMapScreen
            gameState={gameState}
            unlockAllMode={effectiveUnlockAll}
            isTeacherMode={isTeacherPreviewActive}
            teacherAnnouncement={classConfig.teacherAnnouncement}
            resumeBanner={resumeBanner}
            onDismissResumeBanner={() => setResumeBanner('')}
            onToggleUnlockAll={() => setUnlockAllMode((u) => !u)}
            onNavigate={goToScreen}
            onChangeTailor={(lvl) => {
              setGameState((prev) => {
                const updated = { ...prev, tailorLevel: lvl };
                syncStudentToServer(updated, false);
                return updated;
              });
            }}
          />
        )}

        {screen === 'misi1' && (
          <Mission1Screen
            speechRate={speechRate}
            onBackToMap={() => goToScreen('peta')}
            onComplete={(pts, stars) => {
              awardMissionProgress(1, pts, stars, 'pemerhati_tajam');
              goToScreen('tailor');
            }}
          />
        )}

        {screen === 'tailor' && (
          <TailorAssessmentScreen
            currentLevel={gameState.tailorLevel}
            speechRate={speechRate}
            onConfirmLevel={(recommended: TailorLevel, chosen: TailorLevel) => {
              setGameState((prev) => {
                const updated = {
                  ...prev,
                  tailorRecommended: recommended,
                  tailorLevel: chosen,
                };
                syncStudentToServer(updated, false);
                return updated;
              });
              goToScreen('misi2');
            }}
          />
        )}

        {screen === 'misi2' && (
          <Mission2Screen
            speechRate={speechRate}
            guidingQuestion={classConfig.guidingQuestion}
            onBackToMap={() => goToScreen('peta')}
            onComplete={(pts, stars) => {
              awardMissionProgress(2, pts, stars);
              goToScreen('misi3');
            }}
          />
        )}

        {screen === 'misi3' && (
          <Mission3Screen
            tailorLevel={gameState.tailorLevel}
            speechRate={speechRate}
            initialSelectedIds={gameState.selectedTersuratIds}
            onBackToMap={() => goToScreen('peta')}
            onComplete={(selectedTersuratIds, pts, stars) => {
              awardMissionProgress(3, pts, stars, 'detektif_tersurat', {
                selectedTersuratIds,
              });
              goToScreen('misi4');
            }}
          />
        )}

        {screen === 'misi4' && (
          <Mission4Screen
            tailorLevel={gameState.tailorLevel}
            speechRate={speechRate}
            onBackToMap={() => goToScreen('peta')}
            onComplete={(selectedTersiratSummaries, pts, stars) => {
              awardMissionProgress(4, pts, stars, 'pakar_tersirat', {
                selectedTersiratSummaries,
              });
              goToScreen('misi5');
            }}
          />
        )}

        {screen === 'misi5' && (
          <Mission5Screen
            playerName={gameState.playerName}
            tailorLevel={gameState.tailorLevel}
            speechRate={speechRate}
            customSituation={classConfig.mission5Situation}
            initialResponse={gameState.mission5Response}
            initialFeedback={gameState.mission5Feedback}
            onBackToMap={() => goToScreen('peta')}
            onComplete={(response: string, feedback: FeedbackEvaluation, pts: number, stars: number) => {
              awardMissionProgress(5, pts, stars, 'hati_penyayang', {
                mission5Response: response,
                mission5Feedback: feedback,
                mission6ImprovedResponse: gameState.mission6ImprovedResponse || response,
              });
              goToScreen('misi6');
            }}
          />
        )}

        {screen === 'misi6' && (
          <Mission6Screen
            playerName={gameState.playerName}
            avatarId={gameState.avatarId}
            speechRate={speechRate}
            initialChecklist={gameState.mission6Checklist}
            beforeResponse={gameState.mission5Response}
            initialImprovedResponse={gameState.mission6ImprovedResponse}
            onBackToMap={() => goToScreen('peta')}
            onComplete={(checklist, improvedResponse, pts, stars) => {
              awardMissionProgress(6, pts, stars, 'pembaiki_hebat', {
                mission6Checklist: checklist,
                mission6ImprovedResponse: improvedResponse,
              });
              goToScreen('misi7');
            }}
          />
        )}

        {screen === 'misi7' && (
          <Mission7Screen
            speechRate={speechRate}
            quizSeconds={classConfig.quizSecondsPerQuestion}
            customQuestions={classConfig.customQuizQuestions}
            onBackToMap={() => goToScreen('peta')}
            onFinishQuizAndSelfAssess={(
              quizPoints: number,
              correctCount: number,
              stars: number,
              selfAssessment: Record<string, TrafficLight>
            ) => {
              awardMissionProgress(7, quizPoints, stars, 'juara_kampung', {
                quizScore: quizPoints,
                quizCorrectCount: correctCount,
                selfAssessment,
              });
              goToScreen('pencapaian');
            }}
          />
        )}

        {screen === 'pencapaian' && (
          <AchievementScreen
            gameState={gameState}
            onBackToMap={() => goToScreen('peta')}
            onRestart={() => {
              audioEngine.playClick();
              setShowLogoutConfirm(true);
            }}
          />
        )}

        {(screen === 'guru_login' || (screen === 'guru_dashboard' && !teacherToken)) && (
          <TeacherLoginScreen
            onLoginSuccess={handleTeacherLoginSuccess}
            onBack={() => goToScreen(gameState.playerName ? 'peta' : 'daftar')}
          />
        )}

        {screen === 'guru_dashboard' && teacherToken && (
          <TeacherDashboardScreen
            token={teacherToken}
            teacherDisplayName={teacherDisplayName}
            classConfig={classConfig}
            onUpdateConfig={(nextCfg) => setClassConfig(nextCfg)}
            onLogout={handleTeacherLogout}
            onBackToApp={handleEnterTeacherPreview}
          />
        )}
      </main>

      {/* Dialog Pengesahan Log Keluar Murid */}
      {showLogoutConfirm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="logout-confirm-title"
          className="no-print fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-[1px] flex items-center justify-center p-4"
        >
          <div className="bg-white border-2 border-sky-200 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center shrink-0">
                <LogOut className="w-5 h-5 text-rose-700" aria-hidden="true" />
              </div>
              <div>
                <h2 id="logout-confirm-title" className="font-display text-xl font-bold text-slate-900">
                  Log Keluar Murid?
                </h2>
                <p className="text-xs font-semibold text-slate-600">
                  {gameState.playerName}
                  {gameState.className ? ` · Kelas ${gameState.className}` : ''}
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-sky-50 border border-sky-200 p-4 text-sm text-sky-950 space-y-1.5">
              <p className="font-bold text-sky-900">
                Kemajuan kamu akan disimpan sebelum log keluar:
              </p>
              <p className="text-xs sm:text-sm tabular-nums">
                {gameState.completedMissions.length}/7 Misi · {gameState.points} Mata · {gameState.badges.length}/6 Lencana
              </p>
              <p className="text-xs text-sky-800">
                Di rumah nanti, log masuk semula menggunakan <strong>nama</strong> dan <strong>kelas</strong> yang sama untuk menyambung aktiviti.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  audioEngine.playClick();
                  setShowLogoutConfirm(false);
                }}
                className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-sm font-bold text-slate-700 min-h-[44px]"
              >
                Teruskan Belajar
              </button>
              <button
                type="button"
                onClick={confirmStudentLogout}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-bold min-h-[44px]"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span>Ya, Log Keluar</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {screen !== 'guru_login' && screen !== 'guru_dashboard' && (
        <TutorBotDrawer
          studentName={gameState.playerName}
          screen={screen}
          tailorLevel={gameState.tailorLevel}
          completedMissions={gameState.completedMissions}
          speechRate={speechRate}
        />
      )}
    </div>
  );
}
