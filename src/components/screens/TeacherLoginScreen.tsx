import React, { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, KeyRound, Lock, ShieldCheck } from 'lucide-react';
import { audioEngine } from '../../utils/audioEngine';

interface TeacherLoginScreenProps {
  onLoginSuccess: (token: string, displayName: string) => void;
  onBack: () => void;
}

export const TeacherLoginScreen: React.FC<TeacherLoginScreenProps> = ({
  onLoginSuccess,
  onBack,
}) => {
  const [username, setUsername] = useState('cikgu');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showDemoHint, setShowDemoHint] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      audioEngine.playWrong();
      setError('Sila masukkan nama pengguna dan kata laluan guru.');
      return;
    }

    setError('');
    setLoading(true);
    audioEngine.playClick();

    try {
      const res = await fetch('/api/teacher/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password }),
      });
      const data = await res.json();
      if (!res.ok) {
        audioEngine.playWrong();
        setError(data.error || 'Log masuk tidak berjaya. Sila semak maklumat anda.');
        return;
      }
      audioEngine.playCorrect();
      onLoginSuccess(data.token, data.displayName || 'Cikgu Bahasa Melayu');
    } catch {
      audioEngine.playWrong();
      setError('Gagal menyambung ke pelayan. Sila cuba sebentar lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-10">
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              onBack();
            }}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900 min-h-[40px]"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Kembali</span>
          </button>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-800">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            Portal Pentadbir Guru
          </span>
        </div>

        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Log Masuk Guru
          </h1>
          <p className="text-sm text-slate-600">
            Pantau perkembangan murid secara langsung, ubah laluan TAILOR, tambah soalan dan kemas kini arahan kelas.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="teacher-username" className="block text-sm font-semibold text-slate-900">
              Nama Pengguna Guru
            </label>
            <input
              id="teacher-username"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-base text-slate-900 focus:border-sky-600 focus:bg-white focus:outline-none"
              placeholder="cikgu"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="teacher-password" className="block text-sm font-semibold text-slate-900">
              Kata Laluan
            </label>
            <div className="relative">
              <input
                id="teacher-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 pr-12 text-base text-slate-900 focus:border-sky-600 focus:bg-white focus:outline-none"
                placeholder="Masukkan kata laluan guru"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? 'Sembunyikan kata laluan' : 'Tunjukkan kata laluan'}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-slate-500 hover:text-slate-800"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <p role="alert" className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-sm font-semibold text-rose-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-sky-700 hover:bg-sky-800 text-white font-display text-lg font-bold py-3.5 px-6 min-h-[50px] disabled:opacity-60"
          >
            <Lock className="w-4 h-4" aria-hidden="true" />
            <span>{loading ? 'Mengesahkan...' : 'Log Masuk ke Panel Guru'}</span>
          </button>
        </form>

        <div className="border-t border-slate-100 pt-4 space-y-2">
          <button
            type="button"
            onClick={() => setShowDemoHint((s) => !s)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 hover:underline"
          >
            <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{showDemoHint ? 'Tutup panduan log masuk lalai' : 'Kali pertama log masuk? Lihat butiran lalai'}</span>
          </button>

          {showDemoHint && (
            <div className="rounded-xl bg-sky-50 border border-sky-200 p-3 text-xs text-slate-700 space-y-1">
              <p><strong>Nama Pengguna:</strong> cikgu</p>
              <p><strong>Kata Laluan Lalai:</strong> Bestari2026!</p>
              <p className="text-slate-500">Anda boleh menukar kata laluan pada tab Akaun Guru selepas log masuk.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
