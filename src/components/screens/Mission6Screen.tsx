import React, { useState } from 'react';
import { ArrowRight, CheckSquare, MessageSquareHeart, Pin, Share2, Sparkles, Square } from 'lucide-react';
import { INITIAL_PADLET_POSTS, MISSION_6_CHECKLIST } from '../../data/curriculumData';
import { PadletPost } from '../../types/game';
import { audioEngine } from '../../utils/audioEngine';
import { DengarButton } from '../AudioControls';
import { CikguBestariGuide, DetectiveAvatarSvg } from '../VillageArt';

interface Mission6ScreenProps {
  playerName: string;
  avatarId: string;
  speechRate: number;
  initialChecklist: boolean[];
  beforeResponse: string;
  initialImprovedResponse: string;
  onComplete: (checklist: boolean[], improvedResponse: string, earnedPoints: number, stars: number) => void;
  onBackToMap: () => void;
}

export const Mission6Screen: React.FC<Mission6ScreenProps> = ({
  playerName,
  avatarId,
  speechRate,
  initialChecklist,
  beforeResponse,
  initialImprovedResponse,
  onComplete,
  onBackToMap,
}) => {
  const originalText =
    beforeResponse.trim() ||
    'Saya akan membantu Mak Cik Aminah menyapu halaman rumahnya kerana saya mahu meringankan bebannya.';

  const [checklist, setChecklist] = useState<boolean[]>(
    initialChecklist.length === 6 ? initialChecklist : Array(6).fill(false)
  );
  const [pinnedToWall, setPinnedToWall] = useState(false);
  const [friendReactionLoaded, setFriendReactionLoaded] = useState(false);
  const [improvedText, setImprovedText] = useState(initialImprovedResponse || originalText);
  const [posts, setPosts] = useState<PadletPost[]>(INITIAL_PADLET_POSTS);
  const [shareNote, setShareNote] = useState('');

  const checkedCount = checklist.filter(Boolean).length;

  const toggleCheck = (idx: number) => {
    audioEngine.playClick();
    setChecklist((prev) => prev.map((v, i) => (i === idx ? !v : v)));
  };

  const handlePinToPadlet = () => {
    audioEngine.playCorrect();
    const myPost: PadletPost = {
      id: 'student-post',
      author: `${playerName} (Saya)`,
      avatarId,
      text: improvedText.trim() || originalText,
      reactions: [
        { emoji: '❤️', count: 4 },
        { emoji: '🌟', count: 5 },
      ],
      friendComment: `Hebat ${playerName}! Ayat kamu jelas dan penuh nilai masyarakat penyayang. Cuba tambah satu lagi kata sifat seperti "bersih dan ceria" supaya lebih menarik!`,
      friendName: 'Siti & Amir',
      isStudent: true,
    };
    setPosts((prev) => [myPost, ...prev.filter((p) => !p.isStudent)]);
    setPinnedToWall(true);
    setFriendReactionLoaded(true);
  };

  const handleReactPost = (postId: string, emojiIdx: number) => {
    audioEngine.playClick();
    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== postId) return post;
        return {
          ...post,
          reactions: post.reactions.map((r, i) =>
            i === emojiIdx ? { ...r, count: r.count + 1 } : r
          ),
        };
      })
    );
  };

  const handleCopyShare = async () => {
    audioEngine.playClick();
    const shareText = `Respons Masyarakat Penyayang oleh ${playerName}: "${improvedText.trim()}"`;
    try {
      await navigator.clipboard.writeText(shareText);
      setShareNote('Respons disalin! Kamu boleh kongsikan kepada guru atau rakan kelas.');
    } catch {
      setShareNote(`Sedia dikongsi: ${shareText}`);
    }
  };

  const canComplete = checkedCount >= 4 && pinnedToWall && improvedText.trim().length >= 12;

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-sky-700">MISI 6 · RETHINK &amp; REVISE (5 Minit)</p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Semak &amp; Baiki di Dinding Kelas Maya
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

      <CikguBestariGuide
        message="Detektif bijak sentiasa menyemak semula jawapannya! Tandakan Senarai Semak Rakan Sebaya, tampal respons ke Dinding Kelas Maya (Padlet), baca komen rakan dan tambah baik ayat kamu!"
        speechRate={speechRate}
      />

      {/* Bahagian 1: Senarai Semak Rakan Sebaya (6 Soalan) */}
      <section className="bg-white border border-sky-200 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-xl font-bold text-slate-900">
            Senarai Semak Rakan Sebaya ({checkedCount}/6 Disemak)
          </h2>
          <DengarButton text={MISSION_6_CHECKLIST.join(' ')} speechRate={speechRate} label="Dengar Senarai Semak" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {MISSION_6_CHECKLIST.map((item, idx) => {
            const checked = checklist[idx];
            return (
              <button
                key={item}
                type="button"
                onClick={() => toggleCheck(idx)}
                aria-pressed={checked}
                className={`flex items-start gap-3 text-left rounded-2xl p-3.5 border-2 transition-colors min-h-[64px] ${
                  checked
                    ? 'border-emerald-400 bg-emerald-50/70 text-slate-900'
                    : 'border-slate-200 bg-slate-50 hover:border-sky-300 text-slate-800'
                }`}
              >
                {checked ? (
                  <CheckSquare className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                ) : (
                  <Square className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
                )}
                <span className="text-sm font-semibold">
                  {idx + 1}. {item}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Bahagian 2: Dinding Kelas Maya (Simulasi Padlet) & Baiki Respons */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-5 bg-white border border-amber-200 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4">
          <h2 className="font-display text-xl font-bold text-slate-900">
            Tambah Baik Respons Saya
          </h2>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handlePinToPadlet}
              className="inline-flex items-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm px-4 py-2.5 min-h-[44px]"
            >
              <Pin className="w-4 h-4" aria-hidden="true" />
              <span>{pinnedToWall ? 'Kemas Kini di Dinding Kelas' : 'Tampal ke Dinding Kelas'}</span>
            </button>

            <button
              type="button"
              onClick={handleCopyShare}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-sm px-4 py-2.5 min-h-[44px]"
            >
              <Share2 className="w-4 h-4" aria-hidden="true" />
              <span>Kongsi Respons</span>
            </button>
          </div>

          {shareNote && (
            <p role="status" className="text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">
              {shareNote}
            </p>
          )}

          <div className="space-y-2">
            <label htmlFor="improved-response-box" className="block text-sm font-bold text-slate-900">
              Baiki Respons Saya (Selepas Komen Rakan):
            </label>
            <textarea
              id="improved-response-box"
              rows={3}
              value={improvedText}
              onChange={(e) => setImprovedText(e.target.value)}
              className="w-full rounded-2xl border-2 border-amber-300 bg-amber-50/30 p-3.5 text-sm sm:text-base text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
            />
          </div>

          {/* Perbandingan Sebelum vs Selepas */}
          <div className="grid grid-cols-1 gap-3 pt-2 border-t border-slate-100">
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5">
              <p className="text-xs font-bold text-slate-500">SEBELUM (Misi 5)</p>
              <p className="text-sm text-slate-700 mt-1">{originalText}</p>
            </div>
            <div className="rounded-2xl bg-emerald-50 border border-emerald-300 p-3.5">
              <p className="text-xs font-bold text-emerald-800">SELEPAS (Misi 6 - Diperbaiki)</p>
              <p className="text-sm font-semibold text-slate-900 mt-1">{improvedText}</p>
            </div>
          </div>

          <button
            type="button"
            disabled={!canComplete}
            onClick={() => {
              audioEngine.playFanfare();
              onComplete(checklist, improvedText.trim(), 100, 3);
            }}
            className={`w-full inline-flex items-center justify-center gap-2 rounded-2xl py-4 px-5 font-display text-lg font-bold min-h-[54px] ${
              canComplete
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm'
                : 'bg-slate-200 text-slate-500 cursor-not-allowed'
            }`}
          >
            <Sparkles className="w-5 h-5" aria-hidden="true" />
            <span>Tuntut Lencana Pembaiki Hebat</span>
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </button>
        </section>

        {/* Papan Padlet Dinding Kelas */}
        <section className="lg:col-span-7 bg-sky-50/70 border border-sky-200 rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-xl font-bold text-slate-900 flex items-center gap-2">
              <MessageSquareHeart className="w-5 h-5 text-rose-500" aria-hidden="true" />
              <span>Dinding Kelas Maya (Padlet 5 Bestari)</span>
            </h2>
            <span className="text-xs font-semibold text-slate-600">
              {friendReactionLoaded ? 'Komen rakan diterima!' : 'Tampal nota kamu untuk dapat komen rakan'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {posts.map((post) => (
              <article
                key={post.id}
                className={`rounded-2xl p-4 border shadow-xs flex flex-col justify-between gap-3 ${
                  post.isStudent
                    ? 'bg-amber-50 border-amber-300 animate-pop sm:col-span-2'
                    : 'bg-white border-sky-100'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <DetectiveAvatarSvg avatarId={post.avatarId} className="w-9 h-9 shrink-0" />
                    <p className="font-bold text-sm text-slate-900">{post.author}</p>
                  </div>
                  <p className="text-sm text-slate-800 leading-relaxed">&ldquo;{post.text}&rdquo;</p>
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <div className="flex flex-wrap items-center gap-2">
                    {post.reactions.map((r, rIdx) => (
                      <button
                        key={r.emoji}
                        type="button"
                        onClick={() => handleReactPost(post.id, rIdx)}
                        className="inline-flex items-center gap-1 rounded-xl bg-slate-100 hover:bg-amber-100 px-2.5 py-1 text-xs font-bold text-slate-800 min-h-[34px]"
                      >
                        <span>{r.emoji}</span>
                        <span className="tabular-nums">{r.count}</span>
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-slate-600 bg-slate-50 rounded-xl p-2.5">
                    <strong>Komen {post.friendName}:</strong> {post.friendComment}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
