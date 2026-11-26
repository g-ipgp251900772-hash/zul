import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, RotateCcw, Sparkles } from 'lucide-react';
import { MISSION_1_CARDS } from '../../data/curriculumData';
import { audioEngine } from '../../utils/audioEngine';
import { calculateMissionStars } from '../../utils/gameLogic';
import { DengarButton } from '../AudioControls';
import { CikguBestariGuide, SituationSceneSvg } from '../VillageArt';

interface Mission1ScreenProps {
  speechRate: number;
  onComplete: (earnedPoints: number, stars: number) => void;
  onBackToMap: () => void;
}

export const Mission1Screen: React.FC<Mission1ScreenProps> = ({
  speechRate,
  onComplete,
  onBackToMap,
}) => {
  const [flippedCardIds, setFlippedCardIds] = useState<string[]>([]);
  const [activeCardId, setActiveCardId] = useState<string>(MISSION_1_CARDS[0].id);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [wrongAttemptId, setWrongAttemptId] = useState<string | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<string>('');
  const [totalMistakes, setTotalMistakes] = useState(0);

  const activeCard = MISSION_1_CARDS.find((c) => c.id === activeCardId) ?? MISSION_1_CARDS[0];

  const isCardCompleted = (cardId: string) => {
    const card = MISSION_1_CARDS.find((c) => c.id === cardId);
    if (!card) return false;
    return card.questions.every((q) => answers[q.id] === q.correctIndex);
  };

  const completedCardsCount = MISSION_1_CARDS.filter((c) => isCardCompleted(c.id)).length;
  const allCompleted = completedCardsCount === MISSION_1_CARDS.length;

  const handleCardFlip = (cardId: string) => {
    audioEngine.playClick();
    setActiveCardId(cardId);
    setFlippedCardIds((prev) => (prev.includes(cardId) ? prev : [...prev, cardId]));
    setFeedbackMsg('');
  };

  const handleSelectAnswer = (qId: string, optionIdx: number, correctIdx: number, clue: string) => {
    if (answers[qId] === correctIdx) return;

    if (optionIdx === correctIdx) {
      audioEngine.playCorrect();
      setAnswers((prev) => ({ ...prev, [qId]: optionIdx }));
      setWrongAttemptId(null);
      setFeedbackMsg('Betul! Pemerhatian kamu sangat tajam!');
    } else {
      audioEngine.playWrong();
      setTotalMistakes((m) => m + 1);
      setWrongAttemptId(qId);
      setFeedbackMsg(`Hampir betul! Cuba lagi, ini petunjuknya: ${clue}`);
    }
  };

  const handleFinishMission = () => {
    audioEngine.playFanfare();
    const totalQuestions = MISSION_1_CARDS.reduce((acc, c) => acc + c.questions.length, 0);
    const stars = calculateMissionStars(Math.max(1, totalQuestions - totalMistakes), totalQuestions);
    onComplete(100, stars);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-sky-700">MISI 1 · HOOK &amp; HOLD (5 Minit)</p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Apa yang Berlaku di Kampung Penyayang?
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
        message="Klik setiap kad situasi di bawah untuk membalikkannya! Perhatikan gambar, kemudian jawab 4 soalan rangsangan dengan mengklik jawapan atau menyeret pilihan ke kotak jawapan."
        speechRate={speechRate}
      />

      {/* 5 Kad Situasi Beranimasi Flip 3D */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {MISSION_1_CARDS.map((card) => {
          const isFlipped = flippedCardIds.includes(card.id);
          const isDone = isCardCompleted(card.id);
          const isActive = activeCardId === card.id;

          return (
            <button
              key={card.id}
              type="button"
              onClick={() => handleCardFlip(card.id)}
              aria-pressed={isActive}
              aria-label={`Kad situasi: ${card.title}${isDone ? ' (Selesai)' : ''}`}
              className={`perspective-1000 text-left rounded-3xl transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
                isActive ? 'ring-4 ring-amber-400' : ''
              }`}
            >
              <div
                className={`relative w-full min-h-[235px] duration-500 preserve-3d transition-transform ${
                  isFlipped ? 'rotate-y-180' : ''
                }`}
              >
                {/* Muka Hadapan Kad */}
                <div className="absolute inset-0 backface-hidden bg-white border-2 border-sky-200 rounded-3xl p-3 flex flex-col justify-between shadow-sm">
                  <SituationSceneSvg type={card.svgType} />
                  <div className="pt-2">
                    <p className="text-xs font-bold text-sky-700">{card.zoneName}</p>
                    <h2 className="font-display text-base font-bold text-slate-900">{card.title}</h2>
                    <p className="text-xs text-slate-500 mt-1">Klik untuk terbalikkan kad</p>
                  </div>
                </div>

                {/* Muka Belakang Kad */}
                <div
                  className={`absolute inset-0 backface-hidden rotate-y-180 rounded-3xl p-4 flex flex-col justify-between border-2 shadow-sm ${
                    isDone ? 'bg-emerald-50 border-emerald-400' : 'bg-sky-50 border-sky-400'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-bold text-sky-800">{card.zoneName}</span>
                    {isDone ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" aria-hidden="true" />
                    ) : (
                      <RotateCcw className="w-4 h-4 text-sky-600" aria-hidden="true" />
                    )}
                  </div>
                  <div>
                    <h2 className="font-display text-lg font-bold text-slate-900">{card.title}</h2>
                    <p className="text-sm text-slate-700 mt-1 leading-snug">{card.shortSummary}</p>
                  </div>
                  <p className="text-xs font-bold text-emerald-700">
                    {isDone ? '4/4 Soalan Selesai ✓' : 'Klik untuk jawab soalan ↓'}
                  </p>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Panel 4 Soalan Rangsangan untuk Kad Aktif */}
      <section className="bg-white border border-sky-200 rounded-3xl p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-24 shrink-0 hidden sm:block">
              <SituationSceneSvg type={activeCard.svgType} />
            </div>
            <div>
              <p className="text-xs font-bold text-sky-700">
                SITUASI AKTIF · {completedCardsCount} / {MISSION_1_CARDS.length} Kad Selesai
              </p>
              <h2 className="font-display text-2xl font-bold text-slate-900">{activeCard.title}</h2>
              <p className="text-sm text-slate-700">{activeCard.shortSummary}</p>
            </div>
          </div>
          <DengarButton
            text={`${activeCard.title}. ${activeCard.shortSummary}`}
            speechRate={speechRate}
            label="Dengar Situasi"
          />
        </div>

        {feedbackMsg && (
          <div
            role="status"
            className={`rounded-2xl px-4 py-3 text-sm font-semibold ${
              wrongAttemptId
                ? 'bg-amber-50 border border-amber-300 text-amber-950 animate-shake'
                : 'bg-emerald-50 border border-emerald-300 text-emerald-950 animate-pop'
            }`}
          >
            {feedbackMsg}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {activeCard.questions.map((q, idx) => {
            const solved = answers[q.id] === q.correctIndex;
            const isShaking = wrongAttemptId === q.id;
            return (
              <div
                key={q.id}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const droppedIdx = Number(e.dataTransfer.getData('text/plain'));
                  if (!Number.isNaN(droppedIdx)) {
                    handleSelectAnswer(q.id, droppedIdx, q.correctIndex, q.clue);
                  }
                }}
                className={`rounded-2xl p-4 border-2 transition-colors ${
                  solved
                    ? 'border-emerald-300 bg-emerald-50/50'
                    : isShaking
                    ? 'border-amber-400 bg-amber-50 animate-shake'
                    : 'border-slate-200 bg-slate-50/60'
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-3">
                  <p className="font-bold text-slate-900 text-base">
                    {idx + 1}. {q.prompt}
                  </p>
                  <DengarButton text={q.prompt} speechRate={speechRate} />
                </div>

                <div className="space-y-2">
                  {q.options.map((opt, optIdx) => {
                    const isChosenCorrect = solved && optIdx === q.correctIndex;
                    return (
                      <button
                        key={opt}
                        type="button"
                        draggable={!solved}
                        onDragStart={(e) => e.dataTransfer.setData('text/plain', String(optIdx))}
                        onClick={() => handleSelectAnswer(q.id, optIdx, q.correctIndex, q.clue)}
                        disabled={solved}
                        className={`w-full text-left rounded-xl px-4 py-3 text-sm font-semibold border transition-all min-h-[44px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
                          isChosenCorrect
                            ? 'bg-emerald-600 text-white border-emerald-700'
                            : 'bg-white text-slate-800 border-slate-300 hover:border-sky-500 hover:bg-sky-50'
                        }`}
                      >
                        {isChosenCorrect ? `✓ ${opt}` : opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <p className="text-sm text-slate-600">
            Selesaikan kesemua 5 kad situasi untuk membuka Lencana <strong>Pemerhati Tajam</strong>!
          </p>
          <button
            type="button"
            disabled={!allCompleted}
            onClick={handleFinishMission}
            className={`inline-flex items-center gap-2 rounded-2xl px-6 py-3.5 font-display text-lg font-bold min-h-[52px] transition-all ${
              allCompleted
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm'
                : 'bg-slate-200 text-slate-500 cursor-not-allowed'
            }`}
          >
            <Sparkles className="w-5 h-5" aria-hidden="true" />
            <span>Tuntut Lencana Pemerhati Tajam</span>
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
};
