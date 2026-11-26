import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Hammer, HelpCircle, Network, Sparkles } from 'lucide-react';
import {
  MISSION_4_ICEBERG_QUESTIONS,
  MISSION_4_MINDMAP,
  TAILOR_PATHWAYS,
} from '../../data/curriculumData';
import { TailorLevel } from '../../types/game';
import { audioEngine } from '../../utils/audioEngine';
import { calculateMissionStars } from '../../utils/gameLogic';
import { DengarButton } from '../AudioControls';
import { CikguBestariGuide, IcebergDiagramSvg } from '../VillageArt';

interface Mission4ScreenProps {
  tailorLevel: TailorLevel;
  speechRate: number;
  onComplete: (tersiratSummaries: string[], earnedPoints: number, stars: number) => void;
  onBackToMap: () => void;
}

export const Mission4Screen: React.FC<Mission4ScreenProps> = ({
  tailorLevel,
  speechRate,
  onComplete,
  onBackToMap,
}) => {
  const [selectedClueId, setSelectedClueId] = useState<string | null>(null);
  const [matchedMap, setMatchedMap] = useState<Record<string, string>>({});
  const [mapFeedback, setMapFeedback] = useState<string>('');

  const [iceAnswers, setIceAnswers] = useState<Record<string, number>>({});
  const [openWhyIds, setOpenWhyIds] = useState<string[]>(
    tailorLevel === 'sokongan_bahasa' ? MISSION_4_ICEBERG_QUESTIONS.map((q) => q.id) : []
  );
  const [iceFeedback, setIceFeedback] = useState<string>('');
  const [mistakes, setMistakes] = useState(0);

  // Susunan kesimpulan yang dicampur sedikit supaya murid berfikir
  const shuffledImplied = [MISSION_4_MINDMAP[1], MISSION_4_MINDMAP[2], MISSION_4_MINDMAP[0]];

  const handleSelectImplied = (targetPairId: string) => {
    if (!selectedClueId) {
      audioEngine.playClick();
      setMapFeedback('Sila klik petunjuk teks di sebelah kiri terlebih dahulu.');
      return;
    }

    if (selectedClueId === targetPairId) {
      audioEngine.playCorrect();
      const pair = MISSION_4_MINDMAP.find((p) => p.id === targetPairId);
      setMatchedMap((prev) => ({ ...prev, [selectedClueId]: targetPairId }));
      setSelectedClueId(null);
      setMapFeedback(`Tepat! ${pair?.explanation ?? ''}`);
    } else {
      audioEngine.playWrong();
      setMistakes((m) => m + 1);
      setMapFeedback('Hampir betul! Cuba baca semula petunjuk teks dan fikirkan sikap atau perasaan yang sesuai.');
    }
  };

  const handleIceAnswer = (qId: string, optIdx: number, correctIdx: number) => {
    if (iceAnswers[qId] === correctIdx) return;
    if (optIdx === correctIdx) {
      audioEngine.playCorrect();
      setIceAnswers((prev) => ({ ...prev, [qId]: optIdx }));
      setIceFeedback('Bongkah ais berjaya dipecahkan! Tafsiran tersirat kamu sangat tajam!');
    } else {
      audioEngine.playWrong();
      setMistakes((m) => m + 1);
      setIceFeedback('Hampir betul! Cuba tekan butang "Mengapa?" untuk melihat petunjuk dalam teks.');
    }
  };

  const toggleWhy = (qId: string) => {
    audioEngine.playClick();
    setOpenWhyIds((prev) => (prev.includes(qId) ? prev : [...prev, qId]));
  };

  const mindMapDone = Object.keys(matchedMap).length === MISSION_4_MINDMAP.length;
  const icebergDone = MISSION_4_ICEBERG_QUESTIONS.every((q) => iceAnswers[q.id] === q.correctIndex);
  const allDone = mindMapDone && icebergDone;

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-sky-700">
            MISI 4 · EQUIP 2 (10 Minit) · {TAILOR_PATHWAYS[tailorLevel].label}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Apa yang Tersirat? (Gunung Ais Ilmu)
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
        message="Maklumat TERSURAT berada di puncak gunung ais (jelas dalam teks). Maklumat TERSIRAT pula berada di bawah permukaan air—kita perlu menghubungkan petunjuk teks untuk memahaminya!"
        speechRate={speechRate}
      />

      {/* Perbandingan Gunung Ais */}
      <section className="bg-white border border-sky-200 rounded-3xl p-5 sm:p-6 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-6">
          <IcebergDiagramSvg />
        </div>
        <div className="lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-2xl font-bold text-slate-900">Tersurat lawan Tersirat</h2>
            <DengarButton
              text="Maklumat tersurat ialah maklumat yang dinyatakan secara jelas dalam teks. Maklumat tersirat pula ialah mesej tersembunyi yang kita simpulkan daripada petunjuk teks."
              speechRate={speechRate}
            />
          </div>
          <div className="rounded-2xl bg-sky-50 border border-sky-200 p-4 space-y-1">
            <p className="font-display font-bold text-sky-900">1. Tersurat (Atas Air)</p>
            <p className="text-sm text-slate-700">
              Contoh: &ldquo;Puan Aisyah memasak nasi lemak dan membancuh minuman panas.&rdquo; (Fakta terus).
            </p>
          </div>
          <div className="rounded-2xl bg-slate-900 text-white p-4 space-y-1">
            <p className="font-display font-bold text-amber-300">2. Tersirat (Bawah Air)</p>
            <p className="text-sm text-slate-200">
              Kesimpulan: Penduduk kampung sangat prihatin, pemurah dan menjaga kebajikan sukarelawan.
            </p>
          </div>
        </div>
      </section>

      {/* Aktiviti A: Peta Minda Interaktif */}
      <section className="bg-white border border-emerald-200 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900 flex items-center gap-2">
              <Network className="w-5 h-5 text-emerald-600" aria-hidden="true" />
              <span>Aktiviti A: Peta Minda Petunjuk ke Kesimpulan ({Object.keys(matchedMap).length}/3)</span>
            </h2>
            <p className="text-sm text-slate-600">
              Langkah 1: Klik satu petunjuk teks di sebelah kiri. Langkah 2: Klik kesimpulan tersirat yang padan di sebelah kanan.
            </p>
          </div>
        </div>

        {mapFeedback && (
          <p role="status" className="rounded-2xl bg-sky-50 border border-sky-200 px-4 py-3 text-sm font-semibold text-sky-950">
            {mapFeedback}
          </p>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-3">
            <p className="text-xs font-bold text-slate-500">PETUNJUK DALAM TEKS (TERSURAT)</p>
            {MISSION_4_MINDMAP.map((pair, i) => {
              const isMatched = Boolean(matchedMap[pair.id]);
              const isSelected = selectedClueId === pair.id;
              return (
                <button
                  key={pair.id}
                  type="button"
                  disabled={isMatched}
                  onClick={() => {
                    audioEngine.playClick();
                    setSelectedClueId(pair.id);
                  }}
                  className={`w-full text-left rounded-2xl p-4 border-2 transition-all min-h-[76px] ${
                    isMatched
                      ? 'border-emerald-400 bg-emerald-50 text-emerald-950'
                      : isSelected
                      ? 'border-amber-500 bg-amber-50 ring-2 ring-amber-300'
                      : 'border-slate-200 bg-white hover:border-sky-400'
                  }`}
                >
                  <p className="text-xs font-bold text-sky-700 mb-1">Petunjuk {i + 1} {isMatched ? '✓ Dipadankan' : ''}</p>
                  <p className="text-sm font-semibold text-slate-900">{pair.clueText}</p>
                </button>
              );
            })}
          </div>

          <div className="space-y-3">
            <p className="text-xs font-bold text-slate-500">KESIMPULAN TERSIRAT</p>
            {shuffledImplied.map((pair) => {
              const isMatched = Object.values(matchedMap).includes(pair.id);
              return (
                <button
                  key={pair.id}
                  type="button"
                  disabled={isMatched}
                  onClick={() => handleSelectImplied(pair.id)}
                  className={`w-full text-left rounded-2xl p-4 border-2 transition-all min-h-[76px] ${
                    isMatched
                      ? 'border-emerald-400 bg-emerald-600 text-white'
                      : 'border-slate-200 bg-slate-50 hover:border-emerald-500 hover:bg-emerald-50/50 text-slate-900'
                  }`}
                >
                  <p className="text-sm font-semibold">{isMatched ? `✓ ${pair.impliedText}` : pair.impliedText}</p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Aktiviti B: Pecahkan Bongkah Gunung Ais */}
      <section className="bg-white border border-sky-200 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900 flex items-center gap-2">
            <Hammer className="w-5 h-5 text-sky-600" aria-hidden="true" />
            <span>Aktiviti B: Pecahkan Bongkah Gunung Ais</span>
          </h2>
          <p className="text-sm text-slate-600">
            Pilih jawapan tersirat yang betul untuk memecahkan 3 bongkah ais! Klik &ldquo;Mengapa?&rdquo; untuk melihat bukti dalam teks.
          </p>
        </div>

        {iceFeedback && (
          <p role="status" className="rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3 text-sm font-semibold text-amber-950">
            {iceFeedback}
          </p>
        )}

        <div className="space-y-4">
          {MISSION_4_ICEBERG_QUESTIONS.map((q, idx) => {
            const solved = iceAnswers[q.id] === q.correctIndex;
            const showWhy = openWhyIds.includes(q.id);

            return (
              <div
                key={q.id}
                className={`rounded-2xl p-5 border-2 transition-all ${
                  solved ? 'border-emerald-300 bg-emerald-50/60' : 'border-sky-200 bg-sky-50/40'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
                  <h3 className="font-bold text-base sm:text-lg text-slate-900">
                    Bongkah {idx + 1}: {q.question}
                  </h3>
                  <div className="flex items-center gap-2">
                    <DengarButton text={q.question} speechRate={speechRate} />
                    <button
                      type="button"
                      onClick={() => toggleWhy(q.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold bg-amber-100 hover:bg-amber-200 text-amber-950 min-h-[40px]"
                    >
                      <HelpCircle className="w-4 h-4" aria-hidden="true" />
                      <span>Mengapa?</span>
                    </button>
                  </div>
                </div>

                {showWhy && (
                  <div className="mb-3 rounded-xl bg-white border border-amber-200 p-3 text-sm text-slate-800">
                    <p><strong>Petunjuk Teks:</strong> {q.textClue}</p>
                    {solved && <p className="mt-1 text-emerald-800"><strong>Penjelasan:</strong> {q.whyExplanation}</p>}
                  </div>
                )}

                <div className="grid grid-cols-1 gap-2">
                  {q.options.map((opt, optIdx) => {
                    const isCorrectChosen = solved && optIdx === q.correctIndex;
                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={solved}
                        onClick={() => handleIceAnswer(q.id, optIdx, q.correctIndex)}
                        className={`text-left rounded-xl px-4 py-3 text-sm font-semibold border transition-colors min-h-[44px] ${
                          isCorrectChosen
                            ? 'bg-emerald-600 text-white border-emerald-700'
                            : 'bg-white text-slate-800 border-slate-300 hover:border-sky-500 hover:bg-sky-50'
                        }`}
                      >
                        {isCorrectChosen ? `✓ ${opt}` : opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <span className="text-sm font-medium text-slate-600 flex items-center gap-1.5">
            <CheckCircle2 className={`w-5 h-5 ${allDone ? 'text-emerald-600' : 'text-slate-300'}`} />
            {allDone ? 'Semua peta minda dan bongkah ais berjaya diselesaikan!' : 'Lengkapkan Aktiviti A dan Aktiviti B.'}
          </span>

          <button
            type="button"
            disabled={!allDone}
            onClick={() => {
              audioEngine.playFanfare();
              const tersiratList = MISSION_4_MINDMAP.slice(0, 2).map((m) => m.impliedText);
              const stars = calculateMissionStars(Math.max(1, 6 - mistakes), 6);
              onComplete(tersiratList, 120, stars);
            }}
            className={`inline-flex items-center gap-2 rounded-2xl px-6 py-4 font-display text-lg font-bold min-h-[54px] ${
              allDone
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm'
                : 'bg-slate-200 text-slate-500 cursor-not-allowed'
            }`}
          >
            <Sparkles className="w-5 h-5" aria-hidden="true" />
            <span>Tuntut Lencana Pakar Tersirat</span>
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
};
