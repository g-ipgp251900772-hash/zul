import React, { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, FileText, Lightbulb, Sparkles, Trash2 } from 'lucide-react';
import { PASSAGE_SENTENCES, PASSAGE_TITLE, TAILOR_PATHWAYS } from '../../data/curriculumData';
import { PassageSentence, TailorLevel } from '../../types/game';
import { audioEngine } from '../../utils/audioEngine';
import { calculateMissionStars } from '../../utils/gameLogic';
import { DengarButton, KaraokeText } from '../AudioControls';
import { CikguBestariGuide } from '../VillageArt';

interface Mission3ScreenProps {
  tailorLevel: TailorLevel;
  speechRate: number;
  initialSelectedIds: string[];
  onComplete: (selectedTersuratIds: string[], earnedPoints: number, stars: number) => void;
  onBackToMap: () => void;
}

export const Mission3Screen: React.FC<Mission3ScreenProps> = ({
  tailorLevel,
  speechRate,
  initialSelectedIds,
  onComplete,
  onBackToMap,
}) => {
  const [selectedIds, setSelectedIds] = useState<string[]>(initialSelectedIds.slice(0, 3));
  const [activeSentenceId, setActiveSentenceId] = useState<string | null>(null);
  const [activeWordIdx, setActiveWordIdx] = useState<number>(-1);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'hint'; text: string } | null>(null);
  const [showClue, setShowClue] = useState(tailorLevel === 'sokongan_bahasa');
  const [mistakes, setMistakes] = useState(0);
  const [mahirJustification, setMahirJustification] = useState('');

  const fullPassageText = useMemo(
    () => PASSAGE_SENTENCES.map((s) => s.text).join(' '),
    []
  );

  // Kira offset perkataan setiap ayat supaya karaoke highlight sepadan dengan bacaan penuh
  const sentenceWordOffsets = useMemo(() => {
    const offsets: Record<string, { start: number; count: number }> = {};
    let cursor = 0;
    for (const s of PASSAGE_SENTENCES) {
      const words = s.text.trim().split(/\s+/).filter(Boolean);
      offsets[s.id] = { start: cursor, count: words.length };
      cursor += words.length;
    }
    return offsets;
  }, []);

  const handlePickSentence = (sentence: PassageSentence) => {
    if (selectedIds.includes(sentence.id)) {
      audioEngine.playClick();
      return;
    }

    if (selectedIds.length >= 3) {
      audioEngine.playClick();
      setFeedback({
        type: 'ok',
        text: 'Lembaran Kerja Digital sudah penuh dengan 3 maklumat tersurat! Klik "Teruskan ke Misi 4" atau buang satu jika mahu tukar.',
      });
      return;
    }

    if (sentence.isTersuratKey) {
      audioEngine.playCorrect();
      const updated = [...selectedIds, sentence.id];
      setSelectedIds(updated);
      setActiveSentenceId(sentence.id);
      setFeedback({
        type: 'ok',
        text: sentence.feedbackCorrect ?? 'Betul! Ini maklumat tersurat yang tepat.',
      });
    } else {
      audioEngine.playWrong();
      setMistakes((m) => m + 1);
      setActiveSentenceId(sentence.id);
      setFeedback({
        type: 'hint',
        text: `Hampir betul! ${sentence.feedbackWrong ?? 'Cuba cari ayat yang menyatakan fakta terus tentang kejadian atau tindakan membantu.'}`,
      });
    }
  };

  const handleRemoveSlot = (idToRemove: string) => {
    audioEngine.playClick();
    setSelectedIds((prev) => prev.filter((id) => id !== idToRemove));
  };

  const needsJustification = tailorLevel === 'mahir';
  const canProceed =
    selectedIds.length >= 3 && (!needsJustification || mahirJustification.trim().length >= 8);

  const paragraphs = [1, 2, 3, 4];

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-sky-700">
            MISI 3 · EQUIP 1 (10 Minit) · {TAILOR_PATHWAYS[tailorLevel].label}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Baca dan Cari Maklumat Tersurat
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
        message="Dengar atau baca petikan 'Masyarakat Penyayang'. Kemudian klik atau seret 3 ayat yang mengandungi maklumat TERSURAT (fakta jelas dalam teks) ke dalam Lembaran Kerja Digital di sebelah kanan!"
        speechRate={speechRate}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Zon Kiri: Petikan Bacaan dengan Audio Karaoke */}
        <section className="lg:col-span-7 bg-white border border-sky-200 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div>
              <h2 className="font-display text-2xl font-bold text-slate-900">{PASSAGE_TITLE}</h2>
              <p className="text-xs text-slate-500">
                Klik mana-mana ayat untuk memasukkannya ke Lembaran Kerja (atau seret ayat tersebut).
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <DengarButton
                text={fullPassageText}
                speechRate={speechRate}
                label="Dengar Petikan"
                onWordChange={setActiveWordIdx}
              />
              {(tailorLevel === 'bimbingan' || tailorLevel === 'sokongan_bahasa' || tailorLevel === 'sederhana') && (
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playClick();
                    setShowClue((s) => !s);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold bg-amber-100 hover:bg-amber-200 text-amber-950 min-h-[40px]"
                >
                  <Lightbulb className="w-4 h-4" aria-hidden="true" />
                  <span>{showClue ? 'Tutup Petunjuk' : 'Petunjuk'}</span>
                </button>
              )}
            </div>
          </div>

          {showClue && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 text-sm text-amber-950">
              <strong>Petunjuk Detektif:</strong> Cari ayat yang menceritakan (1) sebab rumah Pak Mat banjir, (2) siapakah yang tinggal bersendirian, atau (3) tindakan gotong-royong penduduk, Puan Aisyah, Amir &amp; Mei Ling!
            </div>
          )}

          <div className="space-y-4 text-base sm:text-lg leading-relaxed text-slate-900">
            {paragraphs.map((pNum) => (
              <p key={pNum} className="space-x-1">
                {PASSAGE_SENTENCES.filter((s) => s.paragraph === pNum).map((sentence) => {
                  const isPicked = selectedIds.includes(sentence.id);
                  const offset = sentenceWordOffsets[sentence.id];
                  const localWordIdx =
                    activeWordIdx >= offset.start && activeWordIdx < offset.start + offset.count
                      ? activeWordIdx - offset.start
                      : -1;
                  const showKeywordHighlight =
                    showClue && sentence.isTersuratKey && tailorLevel !== 'mahir';

                  return (
                    <button
                      key={sentence.id}
                      type="button"
                      draggable={!isPicked}
                      onDragStart={(e) => e.dataTransfer.setData('text/sentence-id', sentence.id)}
                      onClick={() => handlePickSentence(sentence)}
                      className={`inline text-left rounded-lg px-1 py-0.5 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-600 ${
                        isPicked
                          ? 'bg-emerald-100 text-emerald-950 font-semibold ring-1 ring-emerald-400'
                          : activeSentenceId === sentence.id
                          ? 'bg-amber-100'
                          : showKeywordHighlight
                          ? 'bg-sky-50 hover:bg-sky-100 underline decoration-sky-400 decoration-dotted underline-offset-4'
                          : 'hover:bg-sky-100/70'
                      }`}
                    >
                      <KaraokeText text={sentence.text} activeWordIndex={localWordIdx} />
                    </button>
                  );
                })}
              </p>
            ))}
          </div>
        </section>

        {/* Zon Kanan: Lembaran Kerja Digital (3 Maklumat Tersurat) */}
        <section
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const id = e.dataTransfer.getData('text/sentence-id');
            const found = PASSAGE_SENTENCES.find((s) => s.id === id);
            if (found) handlePickSentence(found);
          }}
          className="lg:col-span-5 bg-white border-2 border-dashed border-sky-300 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-xl font-bold text-slate-900 flex items-center gap-2">
              <FileText className="w-5 h-5 text-sky-600" aria-hidden="true" />
              <span>Lembaran Kerja Digital ({selectedIds.length}/3)</span>
            </h2>
          </div>

          {feedback && (
            <div
              role="status"
              className={`rounded-2xl p-3.5 text-sm font-semibold ${
                feedback.type === 'ok'
                  ? 'bg-emerald-50 border border-emerald-300 text-emerald-950 animate-pop'
                  : 'bg-amber-50 border border-amber-300 text-amber-950 animate-shake'
              }`}
            >
              {feedback.text}
            </div>
          )}

          <div className="space-y-3">
            {[0, 1, 2].map((slotIdx) => {
              const id = selectedIds[slotIdx];
              const sentence = PASSAGE_SENTENCES.find((s) => s.id === id);

              return (
                <div
                  key={slotIdx}
                  className={`rounded-2xl p-4 border-2 min-h-[84px] flex items-start justify-between gap-3 ${
                    sentence
                      ? 'border-emerald-300 bg-emerald-50/70'
                      : 'border-slate-200 bg-slate-50'
                  }`}
                >
                  {sentence ? (
                    <>
                      <div className="space-y-1">
                        <p className="text-xs font-bold text-emerald-800 flex items-center gap-1">
                          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                          Maklumat Tersurat {slotIdx + 1}
                        </p>
                        <p className="text-sm font-semibold text-slate-900">
                          {sentence.tersuratSummary ?? sentence.text}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveSlot(sentence.id)}
                        aria-label={`Buang maklumat tersurat ${slotIdx + 1}`}
                        className="p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 min-w-[40px] min-h-[40px] flex items-center justify-center"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </>
                  ) : (
                    <p className="text-sm text-slate-500 font-medium my-auto">
                      Slot {slotIdx + 1}: Klik atau seret ayat fakta jelas daripada petikan ke sini.
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          {needsJustification && (
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <label htmlFor="mahir-justifikasi" className="block text-sm font-bold text-slate-900">
                Cabaran Tahap Mahir: Mengapakah ayat pilihan kamu dikira maklumat tersurat?
              </label>
              <input
                id="mahir-justifikasi"
                type="text"
                value={mahirJustification}
                onChange={(e) => setMahirJustification(e.target.value)}
                placeholder="Contoh: Kerana fakta itu dinyatakan terus dan jelas dalam petikan."
                className="w-full rounded-xl border-2 border-sky-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
              />
            </div>
          )}

          <button
            type="button"
            disabled={!canProceed}
            onClick={() => {
              audioEngine.playFanfare();
              const stars = calculateMissionStars(Math.max(1, 3 - mistakes), 3);
              onComplete(selectedIds, 110, stars);
            }}
            className={`w-full inline-flex items-center justify-center gap-2 rounded-2xl py-4 px-5 font-display text-lg font-bold min-h-[54px] transition-all ${
              canProceed
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm'
                : 'bg-slate-200 text-slate-500 cursor-not-allowed'
            }`}
          >
            <Sparkles className="w-5 h-5" aria-hidden="true" />
            <span>Tuntut Lencana Detektif Tersurat</span>
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </button>
        </section>
      </div>
    </div>
  );
};
