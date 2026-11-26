import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookOpenCheck,
  Download,
  Eye,
  LogOut,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Settings,
  Trash2,
  Users,
} from 'lucide-react';
import { PASSAGE_SENTENCES, TAILOR_PATHWAYS } from '../../data/curriculumData';
import {
  ClassEditableConfig,
  QuizQuestion,
  StudentProgressRecord,
  TailorLevel,
} from '../../types/game';
import { audioEngine } from '../../utils/audioEngine';
import { buildStudentsCsv, computeClassSummary } from '../../utils/teacherHelpers';
import { DetectiveAvatarSvg } from '../VillageArt';

interface TeacherDashboardScreenProps {
  token: string;
  teacherDisplayName: string;
  classConfig: ClassEditableConfig;
  onUpdateConfig: (next: ClassEditableConfig) => void;
  onLogout: () => void;
  onBackToApp: () => void;
}

export const TeacherDashboardScreen: React.FC<TeacherDashboardScreenProps> = ({
  token,
  teacherDisplayName,
  classConfig,
  onUpdateConfig,
  onLogout,
  onBackToApp,
}) => {
  const [tab, setTab] = useState<'students' | 'content' | 'account'>('students');
  const [students, setStudents] = useState<StudentProgressRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // Penapis senarai murid
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTailor, setFilterTailor] = useState<'all' | TailorLevel>('all');
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);

  // Borang sunting murid
  const [editTailor, setEditTailor] = useState<TailorLevel>('sederhana');
  const [editPoints, setEditPoints] = useState<number>(0);
  const [editNote, setEditNote] = useState<string>('');

  // Borang sunting kandungan kelas
  const [draftConfig, setDraftConfig] = useState<ClassEditableConfig>(classConfig);
  const [newQuizPrompt, setNewQuizPrompt] = useState('');
  const [newQuizOptA, setNewQuizOptA] = useState('');
  const [newQuizOptB, setNewQuizOptB] = useState('');
  const [newQuizCorrect, setNewQuizCorrect] = useState<'A' | 'B'>('A');
  const [newQuizHint, setNewQuizHint] = useState('');

  // Borang tukar kata laluan guru
  const [displayNameInput, setDisplayNameInput] = useState(teacherDisplayName);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  useEffect(() => {
    setDraftConfig(classConfig);
  }, [classConfig]);

  const authHeaders = useMemo(
    () => ({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    }),
    [token]
  );

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    setErrorMessage('');
    try {
      const res = await fetch('/api/teacher/students', { headers: authHeaders });
      if (res.status === 401) {
        onLogout();
        return;
      }
      const data = await res.json();
      setStudents(Array.isArray(data.students) ? data.students : []);
    } catch {
      setErrorMessage('Tidak dapat memuatkan senarai murid daripada pelayan.');
    } finally {
      setLoading(false);
    }
  }, [authHeaders, onLogout]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  const selectedStudent = useMemo(
    () => students.find((s) => s.studentId === selectedStudentId) ?? null,
    [students, selectedStudentId]
  );

  useEffect(() => {
    if (selectedStudent) {
      setEditTailor(selectedStudent.tailorLevel);
      setEditPoints(selectedStudent.points);
      setEditNote(selectedStudent.teacherNote || '');
    }
  }, [selectedStudent]);

  const summary = useMemo(() => computeClassSummary(students), [students]);

  const filteredStudents = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return students.filter((st) => {
      const matchesNameOrClass =
        !q ||
        st.playerName.toLowerCase().includes(q) ||
        (st.className || '').toLowerCase().includes(q);
      const matchesTailor = filterTailor === 'all' || st.tailorLevel === filterTailor;
      return matchesNameOrClass && matchesTailor;
    });
  }, [students, searchTerm, filterTailor]);

  const handleSaveStudentChanges = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent) return;
    audioEngine.playClick();
    setStatusMessage('');
    setErrorMessage('');

    try {
      const res = await fetch(`/api/teacher/students/${encodeURIComponent(selectedStudent.studentId)}`, {
        method: 'PATCH',
        headers: authHeaders,
        body: JSON.stringify({
          tailorLevel: editTailor,
          points: editPoints,
          teacherNote: editNote,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMessage(data.error || 'Gagal menyimpan perubahan murid.');
        return;
      }
      setStudents((prev) =>
        prev.map((s) => (s.studentId === selectedStudent.studentId ? data.student : s))
      );
      audioEngine.playCorrect();
      setStatusMessage(`Perubahan untuk ${selectedStudent.playerName} berjaya disimpan!`);
    } catch {
      setErrorMessage('Ralat rangkaian semasa menyimpan perubahan murid.');
    }
  };

  const handleDeleteStudent = async (studentId: string, name: string) => {
    audioEngine.playClick();
    try {
      const res = await fetch(`/api/teacher/students/${encodeURIComponent(studentId)}`, {
        method: 'DELETE',
        headers: authHeaders,
      });
      if (res.ok) {
        setStudents((prev) => prev.filter((s) => s.studentId !== studentId));
        if (selectedStudentId === studentId) setSelectedStudentId(null);
        setStatusMessage(`Rekod ${name} telah dipadam.`);
      }
    } catch {
      setErrorMessage('Gagal memadam rekod murid.');
    }
  };

  const handleSeedDemo = async () => {
    audioEngine.playClick();
    try {
      const res = await fetch('/api/teacher/demo-seed', {
        method: 'POST',
        headers: authHeaders,
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data.students)) {
        setStudents(data.students);
        audioEngine.playCorrect();
        setStatusMessage('3 rekod murid contoh telah dimuatkan untuk paparan pemantauan.');
      }
    } catch {
      setErrorMessage('Gagal memuatkan rekod contoh.');
    }
  };

  const handleExportCsv = () => {
    audioEngine.playClick();
    const csv = buildStudentsCsv(students);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'laporan-perkembangan-detektif-penyayang.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleSaveConfig = async (resetDefault = false) => {
    audioEngine.playClick();
    setStatusMessage('');
    setErrorMessage('');
    try {
      const res = await fetch('/api/teacher/config', {
        method: 'PUT',
        headers: authHeaders,
        body: JSON.stringify(resetDefault ? { resetDefault: true } : draftConfig),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMessage(data.error || 'Gagal menyimpan tetapan kelas.');
        return;
      }
      onUpdateConfig(data);
      setDraftConfig(data);
      audioEngine.playCorrect();
      setStatusMessage(
        resetDefault
          ? 'Semua kandungan dan tetapan kelas telah dipulihkan ke tetapan asal!'
          : 'Semua perubahan kandungan & tetapan kelas berjaya disimpan dan aktif serta-merta!'
      );
    } catch {
      setErrorMessage('Ralat rangkaian semasa menyimpan tetapan kelas.');
    }
  };

  const handleAddCustomQuiz = () => {
    if (!newQuizPrompt.trim() || !newQuizOptA.trim() || !newQuizOptB.trim()) {
      setErrorMessage('Sila lengkapkan soalan kuiz serta Pilihan A dan B.');
      return;
    }
    const newQ: QuizQuestion = {
      id: `custom-${Date.now()}`,
      type: 'mcq',
      category: 'tersirat',
      question: newQuizPrompt.trim(),
      options: [newQuizOptA.trim(), newQuizOptB.trim()],
      correctAnswer: newQuizCorrect === 'A' ? newQuizOptA.trim() : newQuizOptB.trim(),
      hint: newQuizHint.trim() || 'Baca petikan Masyarakat Penyayang dengan teliti.',
      explanation: 'Soalan tambahan guru untuk mengukuhkan pemahaman teks.',
    };
    setDraftConfig((prev) => ({
      ...prev,
      customQuizQuestions: [...prev.customQuizQuestions, newQ],
    }));
    setNewQuizPrompt('');
    setNewQuizOptA('');
    setNewQuizOptB('');
    setNewQuizHint('');
    setErrorMessage('');
    setStatusMessage('Soalan ditambah ke draf. Klik "Simpan Perubahan Kelas" untuk mengaktifkannya!');
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setStatusMessage('');
    try {
      const res = await fetch('/api/teacher/password', {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({
          currentPassword,
          newPassword,
          displayName: displayNameInput,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMessage(data.error || 'Gagal mengemas kini akaun guru.');
        return;
      }
      setCurrentPassword('');
      setNewPassword('');
      audioEngine.playCorrect();
      setStatusMessage('Tetapan akaun dan kata laluan guru berjaya dikemas kini!');
    } catch {
      setErrorMessage('Ralat rangkaian semasa mengemas kini akaun guru.');
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      {/* Kepala Papan Pemuka Guru */}
      <div className="bg-white border border-slate-200 rounded-3xl p-5 flex flex-wrap items-center justify-between gap-4 shadow-xs">
        <div>
          <p className="text-xs font-bold text-sky-700 uppercase">
            Panel Pemantauan &amp; Pengurusan Guru
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Selamat Datang, {teacherDisplayName}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              onBackToApp();
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-sky-700 hover:bg-sky-800 text-white text-sm font-bold min-h-[42px]"
          >
            <Eye className="w-4 h-4" aria-hidden="true" />
            <span>Paparan Seperti Murid (Mod Guru)</span>
          </button>
          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              onLogout();
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold min-h-[42px]"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>Log Keluar</span>
          </button>
        </div>
      </div>

      {/* Tab Navigasi Panel Guru */}
      <div className="flex flex-wrap items-center gap-2 bg-slate-100 p-1.5 rounded-2xl w-fit">
        {(
          [
            { id: 'students', label: 'Pemantauan Murid', icon: Users },
            { id: 'content', label: 'Ubah Kandungan & Kelas', icon: BookOpenCheck },
            { id: 'account', label: 'Akaun Guru', icon: Settings },
          ] as const
        ).map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                audioEngine.playClick();
                setTab(t.id);
              }}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-colors min-h-[42px] ${
                active ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Icon className="w-4 h-4" aria-hidden="true" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {statusMessage && (
        <div role="status" className="rounded-2xl bg-emerald-50 border border-emerald-300 px-4 py-3 text-sm font-semibold text-emerald-900">
          {statusMessage}
        </div>
      )}

      {errorMessage && (
        <div role="alert" className="rounded-2xl bg-rose-50 border border-rose-300 px-4 py-3 text-sm font-semibold text-rose-800">
          {errorMessage}
        </div>
      )}

      {/* TAB 1: PEMANTAUAN MURID */}
      {tab === 'students' && (
        <div className="space-y-6">
          {/* Ringkasan Statistik Kelas */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-4">
              <p className="text-xs font-semibold text-slate-500">Jumlah Murid Aktif</p>
              <p className="font-display text-3xl font-bold text-slate-900 tabular-nums mt-1">
                {summary.totalStudents}
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-4">
              <p className="text-xs font-semibold text-slate-500">Purata Misi Selesai</p>
              <p className="font-display text-3xl font-bold text-sky-700 tabular-nums mt-1">
                {summary.avgCompletedMissions} / 7
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-4">
              <p className="text-xs font-semibold text-slate-500">Purata Skor Kuiz</p>
              <p className="font-display text-3xl font-bold text-emerald-700 tabular-nums mt-1">
                {summary.avgQuizCorrect} / 10
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-4">
              <p className="text-xs font-semibold text-slate-500">Laluan Bimbingan / Bahasa</p>
              <p className="font-display text-3xl font-bold text-amber-600 tabular-nums mt-1">
                {summary.needsSupportCount}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Jadual Murid */}
            <section className="lg:col-span-8 bg-white border border-slate-200 rounded-3xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                  <input
                    type="search"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Cari nama atau kelas murid..."
                    aria-label="Cari nama atau kelas murid"
                    className="w-full rounded-xl border border-slate-300 pl-10 pr-4 py-2.5 text-sm focus:border-sky-600 focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={fetchStudents}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 min-h-[40px]"
                  >
                    <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Muat Semula</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    disabled={students.length === 0}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold min-h-[40px] disabled:opacity-50"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Muat Turun CSV</span>
                  </button>
                </div>
              </div>

              {/* Penapis Laluan TAILOR */}
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { key: 'all', label: 'Semua Murid' },
                    { key: 'mahir', label: 'Mahir' },
                    { key: 'sederhana', label: 'Sederhana' },
                    { key: 'bimbingan', label: 'Bimbingan' },
                    { key: 'sokongan_bahasa', label: 'Sokongan Bahasa' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    onClick={() => setFilterTailor(f.key)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      filterTailor === f.key
                        ? 'bg-sky-700 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {loading ? (
                <div className="py-10 text-center text-sm text-slate-500">
                  Memuatkan rekod perkembangan murid...
                </div>
              ) : filteredStudents.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center space-y-3">
                  <p className="font-display text-lg font-bold text-slate-900">
                    Belum ada rekod murid yang sepadan
                  </p>
                  <p className="text-sm text-slate-600 max-w-md mx-auto">
                    Rekod murid akan muncul secara automatik apabila murid mendaftar dan menyelesaikan misi. Anda juga boleh memuatkan 3 rekod contoh untuk melihat paparan pemantauan.
                  </p>
                  <button
                    type="button"
                    onClick={handleSeedDemo}
                    className="inline-flex items-center gap-2 rounded-xl bg-sky-700 hover:bg-sky-800 text-white text-sm font-bold px-4 py-2.5 min-h-[42px]"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>Muat Data Contoh (3 Murid)</span>
                  </button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 text-xs text-slate-500">
                        <th className="py-2.5 pr-3 font-semibold">Nama Murid</th>
                        <th className="py-2.5 px-3 font-semibold">Laluan TAILOR</th>
                        <th className="py-2.5 px-3 font-semibold text-right">Misi</th>
                        <th className="py-2.5 px-3 font-semibold text-right">Mata</th>
                        <th className="py-2.5 px-3 font-semibold text-right">Kuiz</th>
                        <th className="py-2.5 pl-3 font-semibold text-right">Tindakan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredStudents.map((st) => {
                        const isSelected = selectedStudentId === st.studentId;
                        return (
                          <tr
                            key={st.studentId}
                            className={`transition-colors ${
                              isSelected ? 'bg-sky-50' : 'hover:bg-slate-50'
                            }`}
                          >
                            <td className="py-3 pr-3">
                              <div className="flex items-center gap-2.5">
                                <DetectiveAvatarSvg avatarId={st.avatarId} className="w-8 h-8 shrink-0" />
                                <div>
                                  <p className="font-bold text-slate-900">
                                    {st.playerName}
                                    {st.className ? (
                                      <span className="ml-1.5 text-xs font-semibold text-sky-700">
                                        ({st.className})
                                      </span>
                                    ) : null}
                                  </p>
                                  {st.teacherNote && (
                                    <p className="text-xs text-emerald-700 truncate max-w-[180px]">
                                      Catatan: {st.teacherNote}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </td>
                            <td className="py-3 px-3 text-xs font-semibold text-slate-700">
                              {TAILOR_PATHWAYS[st.tailorLevel].label}
                            </td>
                            <td className="py-3 px-3 text-right tabular-nums font-semibold">
                              {st.completedMissions.length}/7
                            </td>
                            <td className="py-3 px-3 text-right tabular-nums font-bold text-sky-800">
                              {st.points}
                            </td>
                            <td className="py-3 px-3 text-right tabular-nums">
                              {st.quizCorrectCount}/10
                            </td>
                            <td className="py-3 pl-3 text-right">
                              <button
                                type="button"
                                onClick={() => setSelectedStudentId(st.studentId)}
                                className="px-3 py-1.5 rounded-lg bg-sky-100 hover:bg-sky-200 text-sky-900 text-xs font-bold min-h-[34px]"
                              >
                                Semak &amp; Ubah
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* Panel Sisi: Perincian & Perubahan Murid Terpilih */}
            <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-3xl p-5 space-y-4">
              {selectedStudent ? (
                <form onSubmit={handleSaveStudentChanges} className="space-y-4">
                  <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-2.5">
                      <DetectiveAvatarSvg avatarId={selectedStudent.avatarId} className="w-10 h-10" />
                      <div>
                        <h2 className="font-display text-lg font-bold text-slate-900">
                          {selectedStudent.playerName}
                        </h2>
                        <p className="text-xs text-slate-500">
                          {selectedStudent.className ? `Kelas ${selectedStudent.className} · ` : ''}
                          {selectedStudent.badges.length}/6 Lencana · {selectedStudent.completedMissions.length}/7 Misi
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteStudent(selectedStudent.studentId, selectedStudent.playerName)}
                      aria-label={`Padam rekod ${selectedStudent.playerName}`}
                      className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Hasil Kerja Murid */}
                  <div className="space-y-2.5 text-xs">
                    <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                      <p className="font-bold text-slate-700 mb-1">Maklumat Tersurat Dipilih ({selectedStudent.selectedTersuratIds.length}/3):</p>
                      {selectedStudent.selectedTersuratIds.length > 0 ? (
                        <ul className="list-disc list-inside space-y-1 text-slate-600">
                          {selectedStudent.selectedTersuratIds.map((sid) => {
                            const found = PASSAGE_SENTENCES.find((p) => p.id === sid);
                            return <li key={sid}>{found?.tersuratSummary ?? sid}</li>;
                          })}
                        </ul>
                      ) : (
                        <p className="text-slate-400">Belum melengkapkan Misi 3.</p>
                      )}
                    </div>

                    <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                      <p className="font-bold text-slate-700 mb-1">Respons Terbaik Murid (Misi 5/6):</p>
                      <p className="text-slate-800">
                        {selectedStudent.mission6ImprovedResponse ||
                          selectedStudent.mission5Response ||
                          'Belum menghantar respons.'}
                      </p>
                    </div>
                  </div>

                  {/* Kawalan Perubahan Guru untuk Murid */}
                  <div className="space-y-3 pt-2 border-t border-slate-100">
                    <div>
                      <label htmlFor="edit-tailor-select" className="block text-xs font-bold text-slate-700 mb-1">
                        Ubah Laluan TAILOR Murid
                      </label>
                      <select
                        id="edit-tailor-select"
                        value={editTailor}
                        onChange={(e) => setEditTailor(e.target.value as TailorLevel)}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 bg-white"
                      >
                        {(Object.keys(TAILOR_PATHWAYS) as TailorLevel[]).map((lvl) => (
                          <option key={lvl} value={lvl}>
                            {TAILOR_PATHWAYS[lvl].label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label htmlFor="edit-points-input" className="block text-xs font-bold text-slate-700 mb-1">
                        Ubah Jumlah Mata (Bonus / Pelarasan)
                      </label>
                      <input
                        id="edit-points-input"
                        type="number"
                        min={0}
                        step={10}
                        value={editPoints}
                        onChange={(e) => setEditPoints(Number(e.target.value))}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm tabular-nums text-slate-900"
                      />
                    </div>

                    <div>
                      <label htmlFor="edit-teacher-note" className="block text-xs font-bold text-slate-700 mb-1">
                        Catatan / Maklum Balas Peribadi Guru
                      </label>
                      <textarea
                        id="edit-teacher-note"
                        rows={3}
                        value={editNote}
                        onChange={(e) => setEditNote(e.target.value)}
                        placeholder="Tulis pujian atau bimbingan untuk murid ini..."
                        className="w-full rounded-xl border border-slate-300 p-3 text-sm text-slate-900"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-sky-700 hover:bg-sky-800 text-white font-bold text-sm py-3 px-4 min-h-[44px]"
                    >
                      <Save className="w-4 h-4" aria-hidden="true" />
                      <span>Simpan Perubahan Murid</span>
                    </button>
                  </div>
                </form>
              ) : (
                <div className="py-10 text-center space-y-2">
                  <p className="font-display text-lg font-bold text-slate-900">
                    Pilih Seorang Murid
                  </p>
                  <p className="text-sm text-slate-500">
                    Klik &ldquo;Semak &amp; Ubah&rdquo; pada jadual di sebelah kiri untuk melihat hasil kerja murid, melaraskan laluan TAILOR, mata, atau menghantar catatan guru.
                  </p>
                </div>
              )}
            </aside>
          </div>
        </div>
      )}

      {/* TAB 2: UBAH KANDUNGAN & TETAPAN KELAS */}
      {tab === 'content' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <section className="lg:col-span-7 bg-white border border-slate-200 rounded-3xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-xl font-bold text-slate-900">
                Ubah Kandungan Pengajaran &amp; Tetapan Kelas
              </h2>
              <button
                type="button"
                onClick={() => handleSaveConfig(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-slate-700"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Pulihkan Tetapan Asal</span>
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label htmlFor="cfg-announcement" className="block text-sm font-bold text-slate-900 mb-1">
                  Pengumuman Guru di Peta Kampung (Pilihan)
                </label>
                <input
                  id="cfg-announcement"
                  type="text"
                  value={draftConfig.teacherAnnouncement}
                  onChange={(e) =>
                    setDraftConfig((prev) => ({ ...prev, teacherAnnouncement: e.target.value }))
                  }
                  placeholder="Contoh: Pastikan semua murid menyiapkan Misi 1 hingga Misi 5 sebelum rehat."
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label htmlFor="cfg-guiding" className="block text-sm font-bold text-slate-900 mb-1">
                  Soalan Pemandu / Misteri Besar (Misi 2)
                </label>
                <textarea
                  id="cfg-guiding"
                  rows={2}
                  value={draftConfig.guidingQuestion}
                  onChange={(e) =>
                    setDraftConfig((prev) => ({ ...prev, guidingQuestion: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-300 p-3 text-sm"
                />
              </div>

              <div>
                <label htmlFor="cfg-m5" className="block text-sm font-bold text-slate-900 mb-1">
                  Situasi Respons Murid (Misi 5)
                </label>
                <textarea
                  id="cfg-m5"
                  rows={3}
                  value={draftConfig.mission5Situation}
                  onChange={(e) =>
                    setDraftConfig((prev) => ({ ...prev, mission5Situation: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-300 p-3 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="cfg-timer" className="block text-sm font-bold text-slate-900 mb-1">
                    Masa Setiap Soalan Kuiz Misi 7 (saat)
                  </label>
                  <input
                    id="cfg-timer"
                    type="number"
                    min={15}
                    max={90}
                    value={draftConfig.quizSecondsPerQuestion}
                    onChange={(e) =>
                      setDraftConfig((prev) => ({
                        ...prev,
                        quizSecondsPerQuestion: Number(e.target.value) || 30,
                      }))
                    }
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm tabular-nums"
                  />
                </div>

                <div className="flex items-center gap-3 pt-5">
                  <input
                    id="cfg-unlock-all"
                    type="checkbox"
                    checked={draftConfig.unlockAllMissions}
                    onChange={(e) =>
                      setDraftConfig((prev) => ({ ...prev, unlockAllMissions: e.target.checked }))
                    }
                    className="w-5 h-5 accent-sky-700"
                  />
                  <label htmlFor="cfg-unlock-all" className="text-sm font-semibold text-slate-900">
                    Buka semua 7 misi untuk seluruh kelas
                  </label>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleSaveConfig(false)}
              className="inline-flex items-center gap-2 rounded-xl bg-sky-700 hover:bg-sky-800 text-white font-bold text-sm px-5 py-3 min-h-[44px]"
            >
              <Save className="w-4 h-4" aria-hidden="true" />
              <span>Simpan Perubahan Kelas</span>
            </button>
          </section>

          {/* Tambah Soalan Kuiz Baharu */}
          <section className="lg:col-span-5 bg-white border border-slate-200 rounded-3xl p-6 space-y-4">
            <h2 className="font-display text-xl font-bold text-slate-900">
              Tambah Soalan Kuiz Misi 7 ({draftConfig.customQuizQuestions.length} Soalan Tambahan)
            </h2>

            <div className="space-y-3">
              <input
                type="text"
                value={newQuizPrompt}
                onChange={(e) => setNewQuizPrompt(e.target.value)}
                placeholder="Tulis soalan kuiz baharu..."
                aria-label="Tulis soalan kuiz baharu"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={newQuizOptA}
                  onChange={(e) => setNewQuizOptA(e.target.value)}
                  placeholder="Pilihan A"
                  aria-label="Pilihan A"
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={newQuizOptB}
                  onChange={(e) => setNewQuizOptB(e.target.value)}
                  placeholder="Pilihan B"
                  aria-label="Pilihan B"
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="flex items-center gap-3 text-sm">
                <span className="font-semibold text-slate-700">Jawapan Betul:</span>
                <button
                  type="button"
                  onClick={() => setNewQuizCorrect('A')}
                  className={`px-3 py-1 rounded-lg font-bold ${newQuizCorrect === 'A' ? 'bg-emerald-600 text-white' : 'bg-slate-100'}`}
                >
                  Pilihan A
                </button>
                <button
                  type="button"
                  onClick={() => setNewQuizCorrect('B')}
                  className={`px-3 py-1 rounded-lg font-bold ${newQuizCorrect === 'B' ? 'bg-emerald-600 text-white' : 'bg-slate-100'}`}
                >
                  Pilihan B
                </button>
              </div>
              <input
                type="text"
                value={newQuizHint}
                onChange={(e) => setNewQuizHint(e.target.value)}
                placeholder="Petunjuk jika salah (pilihan)"
                aria-label="Petunjuk soalan kuiz"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <button
                type="button"
                onClick={handleAddCustomQuiz}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm py-2.5 min-h-[42px]"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Tambah ke Senarai Soalan</span>
              </button>
            </div>

            {draftConfig.customQuizQuestions.length > 0 && (
              <ul className="space-y-2 border-t border-slate-100 pt-3">
                {draftConfig.customQuizQuestions.map((q) => (
                  <li key={q.id} className="flex items-start justify-between gap-2 rounded-xl bg-slate-50 p-3 text-xs">
                    <div>
                      <p className="font-bold text-slate-900">{q.question}</p>
                      <p className="text-emerald-700 mt-0.5">Jawapan: {q.correctAnswer}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          customQuizQuestions: prev.customQuizQuestions.filter((item) => item.id !== q.id),
                        }))
                      }
                      aria-label="Padam soalan kuiz"
                      className="text-slate-400 hover:text-rose-600 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}

      {/* TAB 3: AKAUN GURU */}
      {tab === 'account' && (
        <section className="max-w-xl bg-white border border-slate-200 rounded-3xl p-6 space-y-4">
          <h2 className="font-display text-xl font-bold text-slate-900">
            Kemaskini Profil &amp; Kata Laluan Guru
          </h2>
          <form onSubmit={handleUpdatePassword} className="space-y-4">
            <div>
              <label htmlFor="acc-display" className="block text-sm font-semibold text-slate-900 mb-1">
                Nama Paparan Guru
              </label>
              <input
                id="acc-display"
                type="text"
                value={displayNameInput}
                onChange={(e) => setDisplayNameInput(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="acc-cur-pw" className="block text-sm font-semibold text-slate-900 mb-1">
                Kata Laluan Semasa
              </label>
              <input
                id="acc-cur-pw"
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="acc-new-pw" className="block text-sm font-semibold text-slate-900 mb-1">
                Kata Laluan Baharu (min 6 aksara, biar kosong jika tidak mahu tukar)
              </label>
              <input
                id="acc-new-pw"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-sky-700 hover:bg-sky-800 text-white font-bold text-sm px-5 py-3 min-h-[44px]"
            >
              Simpan Tetapan Akaun
            </button>
          </form>
        </section>
      )}
    </div>
  );
};
