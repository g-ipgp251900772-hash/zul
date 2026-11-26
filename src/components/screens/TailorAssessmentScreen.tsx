import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, SlidersHorizontal } from 'lucide-react';
import { TAILOR_DIAGNOSTIC_QUESTIONS, TAILOR_PATHWAYS } from '../../data/curriculumData';
import { TailorLevel } from '../../types/game';
import { audioEngine } from '../../utils/audioEngine';
import { recommendTailorLevel } from '../../utils/gameLogic';
import { DengarButton } from '../AudioControls';
import { CikguBestariGuide } from '../VillageArt';

interface TailorAssessmentScreenProps {
  currentLevel: TailorLevel;
  speechRate: number;
  onConfirmLevel: (recommended: TailorLevel, chosen: TailorLevel) => void;
}

export const TailorAssessmentScreen: React.FC<TailorAssessmentScreenProps> = ({
  currentLevel,
  speechRate,
  onConfirmLevel,
}) => {
  const [selected, setSelected] = useState<Record<string, number>>({});
  const [evaluated, setEvaluated] = useState(false);
  const [recommended, setRecommended] = useState<TailorLevel>(currentLevel);
  const [chosen, setChosen] = useState<TailorLevel>(currentLevel);

  const allAnswered = TAILOR_DIAGNOSTIC_QUESTIONS.every((q) => typeof selected[q.id] === 'number');

  const handleEvaluate = () => {
    audioEngine.playCorrect();
    const score = TAILOR_DIAGNOSTIC_QUESTIONS.reduce(
      (sum, q) => sum + (selected[q.id] === q.correctIndex ? 1 : 0),
      0
    );
    const rec = recommendTailorLevel(score);
    setRecommended(rec);
    setChosen(rec);
    setEvaluated(true);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
      <div>
        <p className="text-sm font-bold text-sky-700">PENILAIAN RINGKAS · PENETAPAN LALUAN (TAILOR)</p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
          Pilih Cara Belajar Terbaik Untuk Kamu!
        </h1>
      </div>

      <CikguBestariGuide
        message="Hebat kerana menamatkan Misi 1! Jawab 3 soalan pantas ini supaya Cikgu Bestari dapat mencadangkan laluan bimbingan yang paling sesuai. Jangan risau, kamu tetap boleh tukar laluan sendiri!"
        speechRate={speechRate}
      />

      {!evaluated ? (
        <section className="bg-white border border-sky-200 rounded-3xl p-6 shadow-sm space-y-5">
          {TAILOR_DIAGNOSTIC_QUESTIONS.map((q, idx) => (
            <div key={q.id} className="space-y-2.5 border-b border-slate-100 pb-4 last:border-b-0">
              <div className="flex items-start justify-between gap-2">
                <p className="font-bold text-slate-900 text-base">
                  {idx + 1}. {q.question}
                </p>
                <DengarButton text={q.question} speechRate={speechRate} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {q.options.map((opt, optIdx) => {
                  const active = selected[q.id] === optIdx;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        audioEngine.playClick();
                        setSelected((prev) => ({ ...prev, [q.id]: optIdx }));
                      }}
                      className={`text-left rounded-xl px-4 py-3 text-sm font-semibold border-2 min-h-[48px] transition-colors ${
                        active
                          ? 'border-sky-600 bg-sky-50 text-sky-950'
                          : 'border-slate-200 bg-white hover:border-sky-300 text-slate-800'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          <button
            type="button"
            disabled={!allAnswered}
            onClick={handleEvaluate}
            className={`w-full rounded-2xl py-3.5 px-6 font-display text-lg font-bold min-h-[52px] ${
              allAnswered
                ? 'bg-sky-600 hover:bg-sky-700 text-white'
                : 'bg-slate-200 text-slate-500 cursor-not-allowed'
            }`}
          >
            Semak Cadangan Laluan Saya
          </button>
        </section>
      ) : (
        <section className="bg-white border border-emerald-200 rounded-3xl p-6 shadow-sm space-y-5 animate-pop">
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-start gap-3">
            <SlidersHorizontal className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-xs font-bold text-emerald-800">CADANGAN CIKGU BESTARI</p>
              <h2 className="font-display text-xl font-bold text-slate-900">
                {TAILOR_PATHWAYS[recommended].label}
              </h2>
              <p className="text-sm text-slate-700 mt-1">{TAILOR_PATHWAYS[recommended].shortDesc}</p>
            </div>
          </div>

          <div className="space-y-3">
            <p className="font-bold text-slate-900 text-base">
              Sahkan atau pilih mana-mana laluan pilihan kamu (satu objektif, pelbagai cara):
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(Object.keys(TAILOR_PATHWAYS) as TailorLevel[]).map((lvl) => {
                const info = TAILOR_PATHWAYS[lvl];
                const isSelected = chosen === lvl;
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => {
                      audioEngine.playClick();
                      setChosen(lvl);
                    }}
                    className={`text-left rounded-2xl p-4 border-2 transition-all min-h-[100px] ${
                      isSelected
                        ? 'border-sky-600 bg-sky-50 shadow-xs'
                        : 'border-slate-200 bg-white hover:border-sky-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-base font-bold text-slate-900">{info.label}</span>
                      {isSelected && <CheckCircle2 className="w-5 h-5 text-sky-600" aria-hidden="true" />}
                    </div>
                    <p className="text-xs text-slate-600 mt-1">{info.shortDesc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              audioEngine.playFanfare();
              onConfirmLevel(recommended, chosen);
            }}
            className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display text-lg font-bold py-4 px-6 min-h-[54px]"
          >
            <span>Teruskan ke Misi 2</span>
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </button>
        </section>
      )}
    </div>
  );
};
