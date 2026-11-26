import React from 'react';
import { Award, CheckCircle2, Lock, MapPin, Play, Star, Trophy } from 'lucide-react';
import {
  BADGE_CATALOG,
  MISSION_NODES,
  TAILOR_PATHWAYS,
} from '../../data/curriculumData';
import { GameState, ScreenId, TailorLevel } from '../../types/game';
import { audioEngine } from '../../utils/audioEngine';
import { getDetectiveRank } from '../../utils/gameLogic';
import { BadgeMedalSvg, CikguBestariGuide, DetectiveAvatarSvg } from '../VillageArt';

interface VillageMapScreenProps {
  gameState: GameState;
  unlockAllMode: boolean;
  isTeacherMode?: boolean;
  teacherAnnouncement?: string;
  resumeBanner?: string;
  onDismissResumeBanner?: () => void;
  onToggleUnlockAll: () => void;
  onNavigate: (screen: ScreenId) => void;
  onChangeTailor: (level: TailorLevel) => void;
}

export const VillageMapScreen: React.FC<VillageMapScreenProps> = ({
  gameState,
  unlockAllMode,
  isTeacherMode = false,
  teacherAnnouncement,
  resumeBanner,
  onDismissResumeBanner,
  onToggleUnlockAll,
  onNavigate,
  onChangeTailor,
}) => {
  const rank = getDetectiveRank(gameState.points);
  const completedCount = gameState.completedMissions.length;
  const progressPercent = Math.round((completedCount / MISSION_NODES.length) * 100);
  const highestUnlocked = unlockAllMode
    ? 7
    : Math.min(7, (gameState.completedMissions.length ? Math.max(...gameState.completedMissions) : 0) + 1);

  const mapCoords = [
    { x: 95, y: 185 },
    { x: 215, y: 110 },
    { x: 350, y: 185 },
    { x: 495, y: 105 },
    { x: 635, y: 185 },
    { x: 775, y: 110 },
    { x: 905, y: 175 },
  ];

  const handleOpenMission = (num: number) => {
    audioEngine.playClick();
    onNavigate(`misi${num}` as ScreenId);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      <CikguBestariGuide
        message={`Selamat datang ke Kampung Penyayang, ${gameState.playerName}${
          gameState.className ? ` (Kelas ${gameState.className})` : ''
        }! Pangkat kamu sekarang ialah ${rank}. Klik zon misi yang terbuka pada peta untuk membantu penduduk kampung dan kumpul semua lencana!`}
        mood={completedCount >= 7 ? 'celebrating' : 'happy'}
      />

      {resumeBanner && (
        <div
          role="status"
          className="rounded-2xl bg-emerald-50 border-2 border-emerald-300 px-4 py-3.5 text-sm text-emerald-950 flex flex-wrap items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5 font-semibold">
            <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" aria-hidden="true" />
            <span>{resumeBanner}</span>
          </div>
          {onDismissResumeBanner && (
            <button
              type="button"
              onClick={onDismissResumeBanner}
              className="px-3 py-1.5 rounded-xl bg-white border border-emerald-300 text-xs font-bold text-emerald-900 hover:bg-emerald-100"
            >
              Tutup
            </button>
          )}
        </div>
      )}

      {(teacherAnnouncement || gameState.teacherNote) && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {teacherAnnouncement && (
            <div className="rounded-2xl bg-sky-50 border border-sky-200 px-4 py-3.5 text-sm text-sky-950">
              <p className="font-bold text-sky-800 text-xs uppercase">Pengumuman Guru</p>
              <p className="mt-1 font-medium">{teacherAnnouncement}</p>
            </div>
          )}
          {gameState.teacherNote && (
            <div className="rounded-2xl bg-amber-50 border border-amber-300 px-4 py-3.5 text-sm text-amber-950">
              <p className="font-bold text-amber-900 text-xs uppercase">Catatan Guru Untuk Kamu</p>
              <p className="mt-1 font-semibold">{gameState.teacherNote}</p>
            </div>
          )}
        </section>
      )}

      {/* Peta Kampung Penyayang 2D Interaktif */}
      <section className="bg-white border border-sky-200 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Peta Kampung Penyayang
            </h1>
            <p className="text-sm text-slate-600">
              Kemajuan Kembara: <span className="font-bold tabular-nums text-sky-700">{completedCount} / 7</span> Misi Selesai ({progressPercent}%)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isTeacherMode && (
              <button
                type="button"
                onClick={() => {
                  audioEngine.playClick();
                  onToggleUnlockAll();
                }}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-700 min-h-[40px]"
              >
                {unlockAllMode ? 'Mod Guru: Semua Misi Terbuka' : 'Buka Semua Misi (Mod Guru)'}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                onNavigate('pencapaian');
              }}
              className="px-4 py-2 rounded-xl text-sm font-bold bg-amber-400 hover:bg-amber-300 text-slate-950 min-h-[40px]"
            >
              Papan Pendahulu &amp; Kad Pencapaian
            </button>
          </div>
        </div>

        {/* Bar kemajuan animasi */}
        <div
          className="w-full h-4 bg-slate-100 rounded-full overflow-hidden border border-slate-200"
          role="progressbar"
          aria-valuenow={progressPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Kemajuan keseluruhan misi"
        >
          <div
            className="h-full bg-gradient-to-r from-sky-500 via-emerald-500 to-amber-400 transition-all duration-500"
            style={{ width: `${Math.max(5, progressPercent)}%` }}
          />
        </div>

        {/* Kanvas SVG Peta Kampung */}
        <div className="relative rounded-2xl overflow-hidden border border-emerald-200 bg-gradient-to-b from-sky-100 to-emerald-100">
          <svg viewBox="0 0 1000 280" className="w-full h-auto block" role="img" aria-label="Peta interaktif 7 zon Kampung Penyayang">
            {/* Langit, awan & matahari */}
            <rect width="1000" height="120" fill="#BAE6FD" />
            <circle cx="910" cy="48" r="28" fill="#FDE047" />
            <g className="animate-cloud" opacity="0.9">
              <ellipse cx="170" cy="45" rx="45" ry="18" fill="#FFFFFF" />
              <ellipse cx="205" cy="40" rx="30" ry="14" fill="#FFFFFF" />
              <ellipse cx="580" cy="52" rx="50" ry="18" fill="#FFFFFF" />
            </g>

            {/* Bukit & padang hijau */}
            <path d="M0 120 Q240 70 500 115 T1000 100 L1000 280 L0 280 Z" fill="#86EFAC" />
            <path d="M0 165 Q300 135 650 175 T1000 155 L1000 280 L0 280 Z" fill="#4ADE80" />

            {/* Sungai kecil Kampung Harmoni */}
            <path d="M0 245 Q280 220 550 250 T1000 235 L1000 280 L0 280 Z" fill="#38BDF8" opacity="0.7" />

            {/* Laluan jalan kampung menghubungkan 7 zon */}
            <path
              d="M95 185 Q155 130 215 110 Q285 135 350 185 Q420 135 495 105 Q565 135 635 185 Q705 135 775 110 Q840 135 905 175"
              fill="none"
              stroke="#FDE68A"
              strokeWidth="16"
              strokeLinecap="round"
            />
            <path
              d="M95 185 Q155 130 215 110 Q285 135 350 185 Q420 135 495 105 Q565 135 635 185 Q705 135 775 110 Q840 135 905 175"
              fill="none"
              stroke="#D97706"
              strokeWidth="3"
              strokeDasharray="10 10"
              strokeLinecap="round"
            />

            {/* Pokok-pokok hiasan */}
            {[45, 290, 425, 570, 710, 960].map((tx, i) => (
              <g key={tx} transform={`translate(${tx}, ${i % 2 === 0 ? 118 : 200})`}>
                <rect x="-4" y="8" width="8" height="18" fill="#78350F" />
                <circle cx="0" cy="0" r="16" fill="#16A34A" />
              </g>
            ))}

            {/* 7 Zon Misi Boleh Klik */}
            {MISSION_NODES.map((m, idx) => {
              const pos = mapCoords[idx];
              const isDone = gameState.completedMissions.includes(m.num);
              const isUnlocked = m.num <= highestUnlocked;
              const isCurrent = m.num === highestUnlocked && !isDone;
              return (
                <g
                  key={m.num}
                  transform={`translate(${pos.x}, ${pos.y})`}
                  className={isUnlocked ? 'cursor-pointer' : 'cursor-not-allowed opacity-75'}
                  onClick={() => isUnlocked && handleOpenMission(m.num)}
                >
                  {isCurrent && (
                    <circle r="30" fill="#FACC15" opacity="0.35" className="animate-ping" />
                  )}
                  <circle
                    r="24"
                    fill={isDone ? '#16A34A' : isUnlocked ? '#0284C7' : '#94A3B8'}
                    stroke="#FFFFFF"
                    strokeWidth="4"
                  />
                  <text
                    y="6"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="16"
                    fontWeight="700"
                    style={{ fontFamily: 'Fredoka, sans-serif' }}
                  >
                    {isDone ? '✓' : m.num}
                  </text>
                  <rect x="-66" y="29" width="132" height="23" rx="8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1" opacity="0.97" />
                  <text x="0" y="44" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A">
                    {m.zone}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Senarai Kad Misi Mesra Sentuhan & Papan Kekunci */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
          {MISSION_NODES.map((m) => {
            const isDone = gameState.completedMissions.includes(m.num);
            const isUnlocked = m.num <= highestUnlocked;
            const stars = gameState.missionStars[m.num] ?? 0;

            return (
              <button
                key={m.num}
                type="button"
                disabled={!isUnlocked}
                onClick={() => handleOpenMission(m.num)}
                className={`text-left rounded-2xl p-4 border-2 transition-all flex flex-col justify-between gap-3 min-h-[124px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
                  isDone
                    ? 'border-emerald-300 bg-emerald-50/70 hover:bg-emerald-50'
                    : isUnlocked
                    ? 'border-sky-400 bg-sky-50 hover:bg-sky-100 shadow-sm'
                    : 'border-slate-200 bg-slate-50 text-slate-400 cursor-not-allowed'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-bold text-slate-600">
                    {m.zone} · {m.duration}
                  </span>
                  {isDone ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" aria-label="Selesai" />
                  ) : isUnlocked ? (
                    <Play className="w-5 h-5 text-sky-600 shrink-0" aria-label="Buka misi" />
                  ) : (
                    <Lock className="w-5 h-5 text-slate-400 shrink-0" aria-label="Terkunci" />
                  )}
                </div>

                <div>
                  <h2 className="font-display text-base font-bold text-slate-900 leading-snug">
                    {m.title}
                  </h2>
                  <p className="text-xs text-slate-600 mt-0.5">Lencana: {m.badge}</p>
                </div>

                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className={isUnlocked ? 'text-sky-800' : 'text-slate-400'}>
                    {isDone ? 'Main Semula' : isUnlocked ? 'Mula Misi' : 'Selesaikan misi sebelum'}
                  </span>
                  <span className="flex items-center gap-0.5 text-amber-500" aria-label={`${stars} daripada 3 bintang`}>
                    {[1, 2, 3].map((s) => (
                      <Star
                        key={s}
                        className={`w-3.5 h-3.5 ${s <= stars ? 'fill-amber-400 text-amber-500' : 'text-slate-300'}`}
                      />
                    ))}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Bahagian Bawah: Laluan TAILOR, Lencana & Papan Pendahulu */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Laluan Pembelajaran TAILOR */}
        <section className="lg:col-span-5 bg-white border border-sky-200 rounded-3xl p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-xl font-bold text-slate-900 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-sky-600" aria-hidden="true" />
              <span>Laluan Pembelajaran (TAILOR)</span>
            </h2>
            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                onNavigate('tailor');
              }}
              className="text-xs font-bold text-sky-700 hover:underline"
            >
              Ujian Ringkas
            </button>
          </div>
          <p className="text-sm text-slate-600">
            Satu objektif yang sama, cara bimbingan mengikut keselesaan kamu. Kamu boleh tukar bila-bila masa:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {(Object.keys(TAILOR_PATHWAYS) as TailorLevel[]).map((lvl) => {
              const info = TAILOR_PATHWAYS[lvl];
              const active = gameState.tailorLevel === lvl;
              return (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => {
                    audioEngine.playClick();
                    onChangeTailor(lvl);
                  }}
                  aria-pressed={active}
                  className={`text-left rounded-2xl p-3 border-2 transition-all min-h-[76px] ${
                    active
                      ? 'border-sky-600 bg-sky-50 shadow-xs'
                      : 'border-slate-200 bg-white hover:border-sky-300'
                  }`}
                >
                  <p className="font-display text-sm font-bold text-slate-900">
                    {info.label} {active ? '✓' : ''}
                  </p>
                  <p className="text-xs text-slate-600 mt-0.5 leading-snug">{info.supportFeature}</p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Koleksi Lencana */}
        <section className="lg:col-span-4 bg-white border border-amber-200 rounded-3xl p-5 shadow-sm space-y-3">
          <h2 className="font-display text-xl font-bold text-slate-900 flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-500" aria-hidden="true" />
            <span>Lencana Detektif ({gameState.badges.length}/6)</span>
          </h2>
          <div className="grid grid-cols-3 gap-2.5">
            {BADGE_CATALOG.map((badge) => {
              const unlocked = gameState.badges.includes(badge.id);
              return (
                <div
                  key={badge.id}
                  title={badge.description}
                  className={`flex flex-col items-center text-center p-2 rounded-2xl border ${
                    unlocked ? 'border-amber-200 bg-amber-50/70' : 'border-slate-100 bg-slate-50 opacity-60'
                  }`}
                >
                  <BadgeMedalSvg badgeId={badge.id} unlocked={unlocked} className="w-11 h-11" />
                  <p className="text-xs font-bold text-slate-900 mt-1 leading-tight">{badge.title}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Papan Pendahulu Sesi Tempatan */}
        <section className="lg:col-span-3 bg-white border border-emerald-200 rounded-3xl p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-xl font-bold text-slate-900 flex items-center gap-2">
              <Trophy className="w-5 h-5 text-emerald-600" aria-hidden="true" />
              <span>Papan Pendahulu</span>
            </h2>
            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                onNavigate('pencapaian');
              }}
              className="text-xs font-bold text-sky-700 hover:underline whitespace-nowrap shrink-0"
            >
              Lihat Semua
            </button>
          </div>
          <ul className="space-y-2">
            {gameState.leaderboard.slice(0, 5).map((entry, idx) => (
              <li
                key={entry.id}
                className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-sm ${
                  entry.isCurrentUser ? 'bg-amber-100 font-bold text-slate-950 border border-amber-300' : 'bg-slate-50 text-slate-700'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="tabular-nums font-bold w-4 text-slate-500">{idx + 1}.</span>
                  <DetectiveAvatarSvg avatarId={entry.avatarId} className="w-7 h-7 shrink-0" />
                  <span className="truncate">{entry.name}</span>
                </div>
                <span className="tabular-nums font-bold text-sky-800 shrink-0">{entry.points}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
};
