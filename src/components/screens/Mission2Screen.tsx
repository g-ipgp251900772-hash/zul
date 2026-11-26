import React, { useEffect, useState } from 'react';
import { ArrowRight, BookOpen, CheckCircle2, HelpCircle, Target, Trophy } from 'lucide-react';
import { CURRICULUM_META } from '../../data/curriculumData';
import { audioEngine } from '../../utils/audioEngine';
import { DengarButton } from '../AudioControls';
import { CikguBestariGuide } from '../VillageArt';

interface Mission2ScreenProps {
  speechRate: number;
  guidingQuestion?: string;
  onComplete: (earnedPoints: number, stars: number) => void;
  onBackToMap: () => void;
}

export const Mission2Screen: React.FC<Mission2ScreenProps> = ({
  speechRate,
  guidingQuestion,
  onComplete,
  onBackToMap,
}) => {
  const activeGuidingQuestion = guidingQuestion?.trim() || CURRICULUM_META.guidingQuestion;
  const [revealedCount, setRevealedCount] = useState(1);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setRevealedCount((prev) => (prev < 4 ? prev + 1 : prev));
    }, 550);
    return () => clearInterval(timer);
  }, []);

  const summaryText = `Misi kita hari ini ialah ${CURRICULUM_META.sk}, dan ${CURRICULUM_META.sp}. Misteri besar kita: ${activeGuidingQuestion}`;

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-sky-700">MISI 2 · WHERE &amp; WHY (5 Minit)</p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Misi Kita Hari Ini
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
        message="Sebelum masuk ke rumah Pak Mat, mari fahami matlamat pengembaraan kita dan misteri besar yang perlu kita pecahkan hari ini!"
        speechRate={speechRate}
      />

      {/* Kad Standard Pembelajaran */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white border border-sky-200 rounded-3xl p-5 shadow-sm space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 font-display text-lg font-bold text-sky-900">
              <BookOpen className="w-5 h-5 text-sky-600" aria-hidden="true" />
              Standard Kandungan &amp; Pembelajaran
            </span>
            <DengarButton text={summaryText} speechRate={speechRate} />
          </div>
          <p className="text-sm font-semibold text-slate-700">
            {CURRICULUM_META.subject} · {CURRICULUM_META.theme} · {CURRICULUM_META.unit}
          </p>
          <p className="text-base text-slate-900 font-medium">
            <strong>SK {CURRICULUM_META.sk}</strong>
          </p>
          <p className="text-base text-slate-800">
            <strong>SP {CURRICULUM_META.sp}</strong>
          </p>
        </div>

        {/* Kad Misteri Besar (Soalan Pemandu) */}
        <div className="bg-gradient-to-br from-amber-400 to-orange-400 text-slate-950 rounded-3xl p-5 shadow-sm flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 font-display text-lg font-bold">
              <HelpCircle className="w-5 h-5" aria-hidden="true" />
              Misteri Besar Hari Ini
            </span>
            <DengarButton text={activeGuidingQuestion} speechRate={speechRate} />
          </div>
          <p className="font-display text-xl sm:text-2xl font-bold leading-snug">
            &ldquo;{activeGuidingQuestion}&rdquo;
          </p>
          <p className="text-xs font-bold text-slate-900/80">
            Jawapannya akan kita temui dalam Misi 3 hingga Misi 7!
          </p>
        </div>
      </section>

      {/* 3 Objektif / Kriteria Kejayaan dengan tanda semak beranimasi satu demi satu */}
      <section className="bg-white border border-emerald-200 rounded-3xl p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-xl font-bold text-slate-900 flex items-center gap-2">
            <Target className="w-5 h-5 text-emerald-600" aria-hidden="true" />
            <span>Objektif &amp; Kriteria Kejayaan Kita</span>
          </h2>
          <DengarButton text={CURRICULUM_META.objectives.join(' ')} speechRate={speechRate} label="Dengar Objektif" />
        </div>

        <ul className="space-y-3">
          {CURRICULUM_META.objectives.map((obj, idx) => {
            const visible = idx < revealedCount;
            return (
              <li
                key={obj}
                className={`flex items-start gap-3 rounded-2xl p-4 border transition-all duration-300 ${
                  visible
                    ? 'opacity-100 translate-y-0 border-emerald-200 bg-emerald-50/70'
                    : 'opacity-40 translate-y-1 border-slate-100 bg-slate-50'
                }`}
              >
                <CheckCircle2
                  className={`w-6 h-6 shrink-0 mt-0.5 transition-transform ${
                    visible ? 'text-emerald-600 scale-100' : 'text-slate-300 scale-75'
                  }`}
                  aria-hidden="true"
                />
                <span className="text-base font-medium text-slate-900">
                  <strong>{idx + 1}.</strong> {obj}
                </span>
              </li>
            );
          })}
        </ul>

        <div
          className={`flex items-center gap-3 rounded-2xl p-4 border border-sky-200 bg-sky-50 transition-opacity duration-300 ${
            revealedCount >= 4 ? 'opacity-100' : 'opacity-60'
          }`}
        >
          <Trophy className="w-6 h-6 text-amber-500 shrink-0" aria-hidden="true" />
          <p className="text-sm sm:text-base font-semibold text-slate-900">
            <strong>Produk Akhir:</strong> {CURRICULUM_META.finalProduct} (3 tersurat, 2 tersirat, 1 respons ayat lengkap, boleh dicetak dan dimuat turun!).
          </p>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="button"
            onClick={() => {
              audioEngine.playFanfare();
              onComplete(60, 3);
            }}
            className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-display text-lg font-bold px-7 py-4 shadow-sm min-h-[54px] transition-transform active:scale-95"
          >
            <span>Saya faham misi ini!</span>
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
};
