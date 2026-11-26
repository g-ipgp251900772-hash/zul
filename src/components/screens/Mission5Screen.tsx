import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Loader2, Send, Sparkles, Volume2 } from 'lucide-react';
import { MISSION_5_WORD_BANK, TAILOR_PATHWAYS } from '../../data/curriculumData';
import { FeedbackEvaluation, TailorLevel } from '../../types/game';
import { audioEngine } from '../../utils/audioEngine';
import { evaluateMalayResponseRuleBased } from '../../utils/gameLogic';
import { DengarButton, VoiceResponseInput } from '../AudioControls';
import { CikguBestariGuide, NeighborStormSvg } from '../VillageArt';

interface Mission5ScreenProps {
  playerName: string;
  tailorLevel: TailorLevel;
  speechRate: number;
  customSituation?: string;
  initialResponse: string;
  initialFeedback: FeedbackEvaluation | null;
  onComplete: (response: string, feedback: FeedbackEvaluation, earnedPoints: number, stars: number) => void;
  onBackToMap: () => void;
}

export const Mission5Screen: React.FC<Mission5ScreenProps> = ({
  playerName,
  tailorLevel,
  speechRate,
  customSituation,
  initialResponse,
  initialFeedback,
  onComplete,
  onBackToMap,
}) => {
  const [responseText, setResponseText] = useState(
    initialResponse || (tailorLevel === 'sokongan_bahasa' ? 'Saya akan ... kerana ...' : '')
  );
  const [partAction, setPartAction] = useState('');
  const [partReason, setPartReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [feedback, setFeedback] = useState<FeedbackEvaluation | null>(initialFeedback);

  const situationPrompt =
    customSituation?.trim() ||
    'Kamu melihat jiran kamu, Mak Cik Aminah, memerlukan bantuan untuk membersihkan kawasan halaman rumahnya selepas ribut. Apakah tindakan yang akan kamu lakukan? Mengapa?';

  const handleUseFrameBuilder = () => {
    audioEngine.playClick();
    if (!partAction.trim() && !partReason.trim()) return;
    const built = `Saya akan ${partAction.trim() || 'membantu jiran'} kerana ${partReason.trim() || 'ingin meringankan bebannya'}.`;
    setResponseText(built);
  };

  const handleInsertWordBank = (phrase: string) => {
    audioEngine.playClick();
    if (responseText.includes('...')) {
      setResponseText(responseText.replace('...', phrase));
    } else {
      setResponseText((prev) => (prev.trim() ? `${prev.trim()} ${phrase}` : `Saya akan ${phrase}`));
    }
  };

  const handleCheckResponse = async () => {
    const trimmed = responseText.trim();
    if (!trimmed || trimmed === 'Saya akan ... kerana ...') {
      audioEngine.playWrong();
      setErrorMsg('Sila bina atau sebut ayat respons kamu terlebih dahulu.');
      return;
    }

    setErrorMsg('');
    setLoading(true);
    audioEngine.playClick();

    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          responseText: trimmed,
          situation: situationPrompt,
          studentName: playerName,
        }),
      });
      if (!res.ok) {
        throw new Error('Ralat pelayan');
      }
      const data = (await res.json()) as FeedbackEvaluation;
      setFeedback(data);
      audioEngine.playCorrect();
    } catch {
      const fallback = evaluateMalayResponseRuleBased(trimmed);
      setFeedback(fallback);
      audioEngine.playCorrect();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-sky-700">
            MISI 5 · EQUIP 3 (5 Minit) · {TAILOR_PATHWAYS[tailorLevel].label}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Apa Tindakan Saya?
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
        message="Sekarang giliran kamu memberikan respons! Kamu boleh menyebut ayat melalui mikrofon atau menaipnya menggunakan rangka ayat 'Saya akan ________ kerana ________.'."
        speechRate={speechRate}
      />

      {/* Kad Situasi Animasi */}
      <section className="bg-white border border-emerald-200 rounded-3xl p-5 sm:p-6 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
        <div className="md:col-span-5">
          <NeighborStormSvg />
        </div>
        <div className="md:col-span-7 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-emerald-800">SITUASI HALAMAN JIRAN</span>
            <DengarButton text={situationPrompt} speechRate={speechRate} label="Dengar Situasi" />
          </div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 leading-snug">
            {situationPrompt}
          </h2>
          <div className="rounded-2xl bg-sky-50 border border-sky-200 px-4 py-3 text-base font-semibold text-sky-950">
            Rangka Ayat: &ldquo;Saya akan ________ kerana ________.&rdquo;
          </div>
        </div>
      </section>

      {/* Sokongan Laluan TAILOR: Pembina Rangka & Bank Perkataan */}
      {(tailorLevel === 'sokongan_bahasa' || tailorLevel === 'bimbingan' || tailorLevel === 'sederhana') && (
        <section className="bg-amber-50/70 border border-amber-200 rounded-3xl p-5 space-y-4">
          <h3 className="font-display text-lg font-bold text-slate-900">
            Alat Bantu Bina Ayat ({TAILOR_PATHWAYS[tailorLevel].label})
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="frame-action" className="block text-xs font-bold text-slate-700 mb-1">
                1. Saya akan... (Tindakan)
              </label>
              <input
                id="frame-action"
                type="text"
                value={partAction}
                onChange={(e) => setPartAction(e.target.value)}
                placeholder="Contoh: menyapu daun kering di halaman Mak Cik Aminah"
                className="w-full rounded-xl border border-amber-300 bg-white px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="frame-reason" className="block text-xs font-bold text-slate-700 mb-1">
                2. ...kerana... (Alasan)
              </label>
              <input
                id="frame-reason"
                type="text"
                value={partReason}
                onChange={(e) => setPartReason(e.target.value)}
                placeholder="Contoh: ingin meringankan bebannya"
                className="w-full rounded-xl border border-amber-300 bg-white px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={handleUseFrameBuilder}
            className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-sm font-bold min-h-[40px]"
          >
            Gabungkan ke Dalam Ruangan Jawapan
          </button>

          {(tailorLevel === 'sokongan_bahasa' || tailorLevel === 'bimbingan') && (
            <div className="space-y-2 pt-2 border-t border-amber-200">
              <p className="text-xs font-bold text-slate-700">Bank Perkataan (Klik untuk tambah):</p>
              <div className="flex flex-wrap gap-2">
                {MISSION_5_WORD_BANK.map((phrase) => (
                  <button
                    key={phrase}
                    type="button"
                    onClick={() => handleInsertWordBank(phrase)}
                    className="px-3 py-1.5 rounded-xl bg-white border border-amber-300 hover:bg-amber-100 text-xs font-semibold text-slate-800 min-h-[36px]"
                  >
                    + {phrase}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Input Suara Lisan + Bertulis */}
      <section className="bg-white border border-sky-200 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4">
        <VoiceResponseInput
          value={responseText}
          onChange={(v) => {
            setResponseText(v);
            if (errorMsg) setErrorMsg('');
          }}
          placeholder="Contoh: Saya akan membantu Mak Cik Aminah menyapu daun kering dan mengutip ranting kayu kerana saya mahu halaman rumahnya bersih serta selamat."
        />

        {errorMsg && (
          <p role="alert" className="text-sm font-semibold text-rose-600">
            {errorMsg}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <DengarButton text={responseText || 'Belum ada ayat lagi.'} speechRate={speechRate} label="Dengar Ayat Saya" />
          <button
            type="button"
            disabled={loading}
            onClick={handleCheckResponse}
            className="inline-flex items-center gap-2 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-display text-lg font-bold px-6 py-3.5 min-h-[50px] disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                <span>Cikgu Bestari sedang menyemak...</span>
              </>
            ) : (
              <>
                <Send className="w-5 h-5" aria-hidden="true" />
                <span>Semak Respons Saya</span>
              </>
            )}
          </button>
        </div>
      </section>

      {/* Hasil Maklum Balas AI / Peraturan */}
      {feedback && (
        <section className="bg-white border-2 border-emerald-300 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4 animate-pop">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-xl font-bold text-emerald-900 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-500" aria-hidden="true" />
              <span>Maklum Balas Cikgu Bestari</span>
            </h3>
            <span className="text-xs font-semibold text-slate-500">
              {feedback.source === 'ai' ? 'Dinilai oleh AI Cikgu Bestari' : 'Semakan Peraturan Automatik'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className={`rounded-2xl p-3 border ${feedback.isCompleteSentence ? 'bg-emerald-50 border-emerald-200' : 'bg-amber-50 border-amber-200'}`}>
              <p className="text-xs font-bold text-slate-600">Ayat Lengkap</p>
              <p className="font-bold text-slate-900">{feedback.isCompleteSentence ? '✓ Ya, Lengkap' : 'Perlu Dilengkapkan'}</p>
            </div>
            <div className={`rounded-2xl p-3 border ${feedback.hasReason ? 'bg-emerald-50 border-emerald-200' : 'bg-amber-50 border-amber-200'}`}>
              <p className="text-xs font-bold text-slate-600">Ada Alasan / Sebab</p>
              <p className="font-bold text-slate-900">{feedback.hasReason ? '✓ Ya, Ada Sebab' : 'Tambah "kerana..."'}</p>
            </div>
            <div className={`rounded-2xl p-3 border ${feedback.isRelevantToSituation ? 'bg-emerald-50 border-emerald-200' : 'bg-amber-50 border-amber-200'}`}>
              <p className="text-xs font-bold text-slate-600">Sesuai Situasi</p>
              <p className="font-bold text-slate-900">{feedback.isRelevantToSituation ? '✓ Sesuai & Prihatin' : 'Kaitkan dengan Jiran'}</p>
            </div>
          </div>

          <div className="rounded-2xl bg-sky-50 border border-sky-200 p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <p className="font-display text-lg font-bold text-sky-950">{feedback.praise}</p>
              <DengarButton
                text={`${feedback.praise} ${feedback.comment} Cadangan: ${feedback.improvementTip}`}
                speechRate={speechRate}
                label="Dengar Ulasan"
              />
            </div>
            <p className="text-sm text-slate-800">{feedback.comment}</p>
            <p className="text-sm font-semibold text-emerald-900 flex items-start gap-1.5">
              <Volume2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-700" aria-hidden="true" />
              <span>Cadangan Penambahbaikan: {feedback.improvementTip}</span>
            </p>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                audioEngine.playFanfare();
                onComplete(responseText.trim(), feedback, 100, feedback.score);
              }}
              className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-display text-lg font-bold px-6 py-4 min-h-[54px]"
            >
              <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
              <span>Tuntut Lencana Hati Penyayang</span>
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </section>
      )}
    </div>
  );
};
