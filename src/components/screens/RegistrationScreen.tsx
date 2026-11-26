import React, { useEffect, useState } from 'react';
import { CheckCircle2, Compass, Home, Sparkles } from 'lucide-react';
import { AVATAR_OPTIONS, CURRICULUM_META } from '../../data/curriculumData';
import { audioEngine } from '../../utils/audioEngine';
import { normalizeClassName } from '../../utils/tutorLogic';
import { DengarButton } from '../AudioControls';
import { CikguBestariSvg, DetectiveAvatarSvg } from '../VillageArt';

const PRESET_CLASSES = ['5 Bestari', '5 Cemerlang', '5 Gemilang', '5 Harmoni', '5 Pintar'];

interface FoundStudentSummary {
  playerName: string;
  className: string;
  avatarId: string;
  points: number;
  completedMissionsCount: number;
  badgesCount: number;
}

interface RegistrationScreenProps {
  initialName: string;
  initialClassName: string;
  initialAvatarId: string;
  logoutNotice?: string;
  onStart: (name: string, className: string, avatarId: string) => Promise<void> | void;
}

export const RegistrationScreen: React.FC<RegistrationScreenProps> = ({
  initialName,
  initialClassName,
  initialAvatarId,
  logoutNotice,
  onStart,
}) => {
  const [name, setName] = useState(initialName);
  const [className, setClassName] = useState(initialClassName);
  const [avatarId, setAvatarId] = useState(initialAvatarId || 'kancil');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [foundRecord, setFoundRecord] = useState<FoundStudentSummary | null>(null);

  useEffect(() => {
    const cleanName = name.trim();
    const cleanClass = className.trim();
    if (cleanName.length < 2 || cleanClass.length < 2) {
      setFoundRecord(null);
      return;
    }

    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/student/lookup?name=${encodeURIComponent(cleanName)}&className=${encodeURIComponent(cleanClass)}`
        );
        if (!res.ok || cancelled) return;
        const data = await res.json();
        if (!cancelled) {
          if (data.found && data.student) {
            setFoundRecord(data.student as FoundStudentSummary);
            if (data.student.avatarId) {
              setAvatarId(data.student.avatarId);
            }
          } else {
            setFoundRecord(null);
          }
        }
      } catch {
        if (!cancelled) setFoundRecord(null);
      }
    }, 240);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [name, className]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedName = name.trim();
    const cleanedClass = normalizeClassName(className);

    if (!cleanedName) {
      audioEngine.playWrong();
      setError('Sila tulis nama panggilan detektif kamu dahulu ya!');
      return;
    }
    if (!cleanedClass) {
      audioEngine.playWrong();
      setError('Sila tulis atau pilih kelas kamu dahulu supaya rekod dapat disambung di rumah!');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      audioEngine.playFanfare();
      await onStart(cleanedName, cleanedClass, avatarId);
    } finally {
      setSubmitting(false);
    }
  };

  const welcomeMessage =
    'Selamat datang ke Kampung Penyayang! Saya Cikgu Bestari. Sila masukkan nama panggilan, kelas kamu, dan pilih avatar detektif. Jika kamu sudah bermain di sekolah, masukkan nama dan kelas yang sama di rumah untuk menyambung semula misi!';

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 sm:py-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Panel Kiri: Pengenalan Dunia Kampung Penyayang */}
        <section className="lg:col-span-5 bg-gradient-to-b from-sky-500 to-sky-700 text-white rounded-3xl p-6 sm:p-8 flex flex-col justify-between shadow-md">
          <div className="space-y-4">
            <p className="text-sky-100 text-sm font-semibold tracking-wide">
              {CURRICULUM_META.subject} · {CURRICULUM_META.unit}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold leading-tight">
              {CURRICULUM_META.appName}
            </h1>
            <p className="text-sky-50 text-base leading-relaxed">
              Kembara interaktif membantu penduduk Kampung Penyayang sambil menguasai kemahiran membaca maklumat tersurat, tersirat dan memberikan respons bijak!
            </p>
          </div>

          <div className="my-6 bg-white/15 rounded-2xl p-4 flex items-center gap-4">
            <CikguBestariSvg mood="happy" className="w-20 h-20 shrink-0" />
            <div className="space-y-2">
              <p className="text-sm text-white font-medium leading-snug">
                &ldquo;Hai Detektif Muda! Masukkan nama &amp; kelas yang sama apabila menyambung aktiviti di rumah nanti ya.&rdquo;
              </p>
              <DengarButton text={welcomeMessage} label="Dengar Arahan" />
            </div>
          </div>

          <div className="text-xs text-sky-100 space-y-1 border-t border-white/20 pt-4">
            <p>Standard Kandungan 2.1 · Standard Pembelajaran 2.1.1</p>
            <p>7 Misi Interaktif · Kemajuan Disimpan Mengikut Nama &amp; Kelas</p>
          </div>
        </section>

        {/* Panel Kanan: Borang Log Masuk / Pendaftaran Murid */}
        <section className="lg:col-span-7 bg-white border border-sky-200 rounded-3xl p-6 sm:p-8 shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <h2 className="font-display text-2xl font-bold text-slate-900">
                Log Masuk &amp; Daftar Detektif Muda
              </h2>
              <p className="text-slate-600 text-sm mt-1">
                Masukkan nama panggilan dan kelas kamu untuk memulakan misi baharu atau menyambung semula aktiviti dari sekolah di rumah.
              </p>
            </div>

            {logoutNotice && (
              <div
                role="status"
                className="rounded-2xl bg-emerald-50 border border-emerald-300 px-4 py-3 text-sm text-emerald-950 flex items-start gap-2.5"
              >
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{logoutNotice}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="nickname-input" className="block text-base font-semibold text-slate-900">
                  Nama Panggilan Kamu
                </label>
                <input
                  id="nickname-input"
                  type="text"
                  maxLength={30}
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Contoh: Aiman / Siti"
                  className="w-full rounded-2xl border-2 border-sky-200 bg-sky-50/40 px-4 py-3 text-base font-medium text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none min-h-[48px]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="class-input" className="block text-base font-semibold text-slate-900">
                  Kelas Kamu
                </label>
                <input
                  id="class-input"
                  type="text"
                  maxLength={24}
                  value={className}
                  onChange={(e) => {
                    setClassName(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Contoh: 5 Bestari"
                  className="w-full rounded-2xl border-2 border-sky-200 bg-sky-50/40 px-4 py-3 text-base font-medium text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none min-h-[48px]"
                />
              </div>
            </div>

            {/* Pilihan Pantas Kelas Tahun 5 */}
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-slate-600">
                Pilihan pantas kelas (atau taip nama kelas sendiri di atas):
              </p>
              <div className="flex flex-wrap gap-2">
                {PRESET_CLASSES.map((preset) => {
                  const active = className.trim().toLowerCase() === preset.toLowerCase();
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        audioEngine.playClick();
                        setClassName(preset);
                        if (error) setError('');
                      }}
                      className={`rounded-xl px-3 py-1.5 text-xs font-bold border transition-colors min-h-[36px] ${
                        active
                          ? 'bg-sky-700 text-white border-sky-700'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-sky-300 hover:bg-sky-50'
                      }`}
                    >
                      {preset}
                    </button>
                  );
                })}
              </div>
            </div>

            {foundRecord && (
              <div
                role="status"
                className="rounded-2xl bg-sky-50 border-2 border-sky-300 px-4 py-3 text-sm text-sky-950 flex items-start gap-3"
              >
                <Home className="w-5 h-5 text-sky-700 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-display font-bold text-sky-900">
                    Rekod Kemajuan Dijumpai! Sedia disambung di rumah atau sekolah.
                  </p>
                  <p className="text-xs sm:text-sm text-sky-800 mt-0.5 tabular-nums">
                    Detektif <strong>{foundRecord.playerName}</strong> ({foundRecord.className}) ·{' '}
                    <strong>{foundRecord.completedMissionsCount}/7 Misi</strong> ·{' '}
                    <strong>{foundRecord.points} Mata</strong> ·{' '}
                    <strong>{foundRecord.badgesCount}/6 Lencana</strong>
                  </p>
                </div>
              </div>
            )}

            {error && (
              <p role="alert" className="text-sm font-semibold text-rose-600">
                {error}
              </p>
            )}

            <fieldset className="space-y-3">
              <legend className="text-base font-semibold text-slate-900">
                Pilih Avatar Detektif Haiwan Malaysia
              </legend>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {AVATAR_OPTIONS.map((av) => {
                  const selected = avatarId === av.id;
                  return (
                    <button
                      key={av.id}
                      type="button"
                      onClick={() => {
                        audioEngine.playClick();
                        setAvatarId(av.id);
                      }}
                      aria-pressed={selected}
                      className={`flex flex-col items-center gap-2 rounded-2xl p-3 border-2 transition-all min-h-[110px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
                        selected
                          ? 'border-sky-600 bg-sky-50 shadow-sm scale-[1.02]'
                          : 'border-slate-200 bg-white hover:border-sky-300'
                      }`}
                    >
                      <DetectiveAvatarSvg avatarId={av.id} className="w-14 h-14" />
                      <div className="text-center">
                        <p className="text-sm font-bold text-slate-900 leading-tight">{av.name}</p>
                        <p className="text-xs text-slate-500">{av.animal}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <button
              type="submit"
              disabled={submitting}
              data-start="true"
              className="w-full inline-flex items-center justify-center gap-2.5 rounded-2xl bg-amber-400 hover:bg-amber-300 disabled:opacity-60 text-slate-950 font-display text-xl font-bold py-4 px-6 shadow-sm transition-transform active:scale-[0.99] min-h-[56px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
            >
              <Compass className="w-6 h-6" aria-hidden="true" />
              <span>
                {submitting
                  ? 'Menyambung Rekod...'
                  : foundRecord
                  ? 'Sambung Pengembaraan Saya!'
                  : 'Mula Pengembaraan!'}
              </span>
              <Sparkles className="w-5 h-5" aria-hidden="true" />
            </button>
          </form>
        </section>
      </div>
    </div>
  );
};
