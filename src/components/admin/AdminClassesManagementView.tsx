import React, { useState } from 'react';
import {
  GraduationCap,
  Plus,
  Edit2,
  Trash2,
  Search,
  Users,
  Building2,
  DoorClosed,
  CheckCircle2,
  AlertTriangle,
  Layers,
  Sparkles,
  BookOpen,
  RotateCcw,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Modal } from '../common/Modal';
import { SchoolClass } from '../../types';

export const AdminClassesManagementView: React.FC = () => {
  const { classes, saveClass, deleteClass, resetClassesToDefault, users } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [gradeFilter, setGradeFilter] = useState<'ALL' | '10' | '11' | '12'>('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<SchoolClass | null>(null);
  const [deletingClassId, setDeletingClassId] = useState<string | null>(null);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [notificationMsg, setNotificationMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Form State
  const [className, setClassName] = useState('');
  const [gradeLevel, setGradeLevel] = useState('10');
  const [major, setMajor] = useState('Rekayasa Perangkat Lunak');
  const [customMajor, setCustomMajor] = useState('');
  const [academicYear, setAcademicYear] = useState('2026/2027');
  const [homeroomTeacherId, setHomeroomTeacherId] = useState('');
  const [roomNumber, setRoomNumber] = useState('');
  const [capacity, setCapacity] = useState(36);
  const [description, setDescription] = useState('');

  const teachers = users.filter((u) => u.role === 'TEACHER');

  const popularMajors = [
    'Rekayasa Perangkat Lunak',
    'Teknik Komputer Jaringan',
    'Desain Komunikasi Visual',
    'Multimedia & Digital Marketing',
    'Teknik Mekatronika & Otomasi',
    'Akuntansi & Keuangan Lembaga',
    'Manajemen Perkantoran & Bisnis',
    'Lainnya (Kustom)',
  ];

  const handleOpenCreate = () => {
    setEditingClass(null);
    setClassName('');
    setGradeLevel('10');
    setMajor('Rekayasa Perangkat Lunak');
    setCustomMajor('');
    setAcademicYear('2026/2027');
    setHomeroomTeacherId('');
    setRoomNumber('');
    setCapacity(36);
    setDescription('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (c: SchoolClass) => {
    setEditingClass(c);
    setClassName(c.name);
    setGradeLevel(c.grade_level || '10');
    if (popularMajors.includes(c.major)) {
      setMajor(c.major);
      setCustomMajor('');
    } else {
      setMajor('Lainnya (Kustom)');
      setCustomMajor(c.major);
    }
    setAcademicYear(c.academic_year || '2026/2027');
    setHomeroomTeacherId(c.homeroom_teacher_id || '');
    setRoomNumber(c.room_number || '');
    setCapacity(c.capacity || 36);
    setDescription(c.description || '');
    setIsModalOpen(true);
  };

  const showNotification = (type: 'success' | 'error', text: string) => {
    setNotificationMsg({ type, text });
    setTimeout(() => {
      setNotificationMsg(null);
    }, 4000);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!className.trim()) {
      showNotification('error', 'Nama kelas tidak boleh kosong');
      return;
    }

    try {
      setIsSaving(true);
      const chosenMajor = major === 'Lainnya (Kustom)' ? (customMajor.trim() || 'Umum') : major;
      const selectedTeacher = teachers.find((t) => t.id === homeroomTeacherId);

      const classData: SchoolClass = {
        class_id: editingClass ? editingClass.class_id : `cls-${Date.now()}`,
        name: className.trim().toUpperCase(),
        grade_level: gradeLevel,
        major: chosenMajor,
        academic_year: academicYear.trim(),
        homeroom_teacher_id: homeroomTeacherId || undefined,
        homeroom_teacher_name: selectedTeacher ? selectedTeacher.name : editingClass?.homeroom_teacher_name,
        room_number: roomNumber.trim() || undefined,
        capacity: Number(capacity) || 36,
        description: description.trim() || undefined,
        created_at: editingClass ? editingClass.created_at : new Date().toISOString(),
      };

      await saveClass(classData);
      setIsModalOpen(false);
      showNotification('success', `Kelas "${classData.name}" berhasil disimpan dan disinkronkan!`);
    } catch (err: unknown) {
      showNotification('error', `Gagal menyimpan kelas: ${err instanceof Error ? err.message : 'Terjadi kesalahan'}`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (classId: string) => {
    try {
      await deleteClass(classId);
      setDeletingClassId(null);
      showNotification('success', 'Kelas berhasil dihapus dari sistem');
    } catch (err: unknown) {
      showNotification('error', `Gagal menghapus kelas: ${err instanceof Error ? err.message : 'Terjadi kesalahan'}`);
    }
  };

  const handleResetToDefault = async () => {
    try {
      setIsResetting(true);
      await resetClassesToDefault();
      setIsResetConfirmOpen(false);
      showNotification('success', 'Daftar kelas bawaan berhasil dipulihkan!');
    } catch (err: unknown) {
      showNotification('error', `Gagal mereset kelas: ${err instanceof Error ? err.message : 'Terjadi kesalahan'}`);
    } finally {
      setIsResetting(false);
    }
  };

  // Filter classes
  const filteredClasses = classes.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.major.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.homeroom_teacher_name && c.homeroom_teacher_name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (c.room_number && c.room_number.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesGrade = gradeFilter === 'ALL' || c.grade_level === gradeFilter;

    return matchesSearch && matchesGrade;
  });

  // Calculate statistics
  const totalStudentsEnrolled = users.filter((u) => u.role === 'STUDENT' && u.classSection).length;
  const uniqueMajorsCount = new Set(classes.map((c) => c.major)).size;

  return (
    <div className="space-y-6">
      {/* Toast / Notification Banner */}
      {notificationMsg && (
        <div
          className={`p-4 rounded-xl border flex items-center justify-between text-xs font-bold transition-all shadow-sm ${
            notificationMsg.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-rose-50 text-rose-800 border-rose-200'
          }`}
        >
          <div className="flex items-center gap-2">
            {notificationMsg.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            )}
            <span>{notificationMsg.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setNotificationMsg(null)}
            className="text-slate-400 hover:text-slate-600 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-teal-50 text-teal-700 border border-teal-200">
              <GraduationCap className="w-5 h-5" />
            </span>
            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">
                Manajemen Rombongan Belajar (Kelas)
              </h1>
              <p className="text-xs text-slate-500">
                Kelola daftar kelas sekolah yang tersinkronisasi otomatis ke semua perangkat, registrasi siswa, presensi, dan LMS.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            id="btn-reset-classes"
            type="button"
            onClick={() => setIsResetConfirmOpen(true)}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer border border-slate-200"
            title="Pulihkan daftar kelas bawaan"
          >
            <RotateCcw className="w-4 h-4 text-slate-500" />
            <span>Reset Kelas Standar</span>
          </button>

          <button
            id="btn-add-class"
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Kelas Baru</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-xl bg-white border border-slate-200/80 shadow-2xs">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Kelas</p>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-black text-slate-900">{classes.length}</span>
            <span className="text-[11px] font-semibold text-teal-700 bg-teal-50 px-2 py-0.5 rounded-md">
              Rombel
            </span>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white border border-slate-200/80 shadow-2xs">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Siswa Terdaftar Kelas</p>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-black text-slate-900">{totalStudentsEnrolled}</span>
            <span className="text-[11px] font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md">
              Siswa
            </span>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white border border-slate-200/80 shadow-2xs">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Program / Jurusan</p>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-black text-slate-900">{uniqueMajorsCount}</span>
            <span className="text-[11px] font-semibold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md">
              Kompetensi
            </span>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white border border-slate-200/80 shadow-2xs">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Tahun Akademik</p>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-lg font-black text-slate-900">2026/2027</span>
            <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
              Aktif
            </span>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3.5 rounded-xl border border-slate-200/80 shadow-2xs">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Cari kelas, jurusan, wali kelas, ruang..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
          />
        </div>

        <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
          <span className="text-[11px] font-bold text-slate-400 mr-1 whitespace-nowrap">Tingkat:</span>
          {(['ALL', '10', '11', '12'] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setGradeFilter(lvl)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                gradeFilter === lvl
                  ? 'bg-teal-700 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {lvl === 'ALL' ? 'Semua Tingkat' : `Kelas ${lvl}`}
            </button>
          ))}
        </div>
      </div>

      {/* Class Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredClasses.length === 0 ? (
          <div className="col-span-full p-8 text-center bg-white rounded-2xl border border-dashed border-slate-300">
            <Building2 className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-bold text-slate-700">Tidak ada kelas yang sesuai pencarian</p>
            <p className="text-xs text-slate-400 mt-0.5">
              Klik "Tambah Kelas Baru" untuk menambahkan rombongan belajar baru ke sistem.
            </p>
          </div>
        ) : (
          filteredClasses.map((c) => {
            const enrolledStudents = users.filter((u) => u.role === 'STUDENT' && u.classSection === c.name);

            return (
              <div
                key={c.class_id}
                className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs hover:shadow-md transition-all p-5 flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-11 h-11 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-800 font-black text-base shadow-2xs">
                        {c.name.split('-')[0] || c.grade_level}
                      </div>
                      <div>
                        <h3 className="text-base font-extrabold text-slate-900 group-hover:text-teal-700 transition-colors">
                          {c.name}
                        </h3>
                        <span className="inline-block text-[11px] font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded-md border border-teal-100 mt-0.5">
                          Tingkat {c.grade_level || '10'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(c)}
                        className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-teal-700 transition cursor-pointer"
                        title="Edit Kelas"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingClassId(c.class_id)}
                        className="p-1.5 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition cursor-pointer"
                        title="Hapus Kelas"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 space-y-2.5 text-xs text-slate-600">
                    <div className="flex items-center gap-2">
                      <BookOpen className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="font-semibold text-slate-800 truncate">{c.major}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>
                        Wali Kelas:{' '}
                        <strong className="text-slate-800 font-bold">
                          {c.homeroom_teacher_name || 'Belum Ditugaskan'}
                        </strong>
                      </span>
                    </div>

                    {c.room_number && (
                      <div className="flex items-center gap-2">
                        <DoorClosed className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>
                          Ruang:{' '}
                          <strong className="text-slate-800 font-semibold">{c.room_number}</strong>
                        </span>
                      </div>
                    )}

                    {c.description && (
                      <p className="text-[11px] text-slate-500 bg-slate-50 p-2 rounded-lg border border-slate-100 mt-1 line-clamp-2">
                        {c.description}
                      </p>
                    )}
                  </div>
                </div>

                {/* Footer info & student count */}
                <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span className="text-[11px] font-bold text-slate-700">
                      {enrolledStudents.length} / {c.capacity || 36} Siswa
                    </span>
                  </div>

                  <span className="text-[11px] font-medium text-slate-400">
                    TA {c.academic_year || '2026/2027'}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* CREATE / EDIT CLASS MODAL */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingClass ? `Edit Kelas ${editingClass.name}` : 'Tambah Rombongan Belajar (Kelas) Baru'}
        size="md"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Nama Kelas *
              </label>
              <input
                type="text"
                required
                placeholder="Contoh: 10-RPL-1, 11-TKJ-2"
                value={className}
                onChange={(e) => setClassName(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-bold uppercase focus:outline-hidden focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Tingkat Kelas *
              </label>
              <select
                value={gradeLevel}
                onChange={(e) => setGradeLevel(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-semibold focus:outline-hidden focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
              >
                <option value="10">Kelas 10 (Tingkat X)</option>
                <option value="11">Kelas 11 (Tingkat XI)</option>
                <option value="12">Kelas 12 (Tingkat XII)</option>
                <option value="Lainnya">Lainnya / Khusus</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Program / Kompetensi Keahlian *
            </label>
            <select
              value={major}
              onChange={(e) => setMajor(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-semibold focus:outline-hidden focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
            >
              {popularMajors.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          {major === 'Lainnya (Kustom)' && (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Nama Jurusan / Bidang Keahlian Kustom *
              </label>
              <input
                type="text"
                required
                placeholder="Tulis nama keahlian..."
                value={customMajor}
                onChange={(e) => setCustomMajor(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Wali Kelas (Homeroom Teacher)
              </label>
              <select
                value={homeroomTeacherId}
                onChange={(e) => setHomeroomTeacherId(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
              >
                <option value="">-- Pilih Guru --</option>
                {teachers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Tahun Ajaran
              </label>
              <input
                type="text"
                placeholder="2026/2027"
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Ruang Kelas / Gedung
              </label>
              <input
                type="text"
                placeholder="Contoh: Lab RPL 1, Gedung B.2"
                value={roomNumber}
                onChange={(e) => setRoomNumber(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Kapasitas Siswa
              </label>
              <input
                type="number"
                min={1}
                max={60}
                value={capacity}
                onChange={(e) => setCapacity(Number(e.target.value))}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Catatan / Deskripsi Kelas (Opsional)
            </label>
            <textarea
              rows={2}
              placeholder="Deskripsi singkat mengenai rombel ini..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
            />
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-teal-700 hover:bg-teal-800 shadow-xs transition cursor-pointer"
            >
              {editingClass ? 'Perbarui Kelas' : 'Simpan Kelas'}
            </button>
          </div>
        </form>
      </Modal>

      {/* RESET TO SYSTEM DEFAULTS CONFIRMATION MODAL */}
      <Modal
        isOpen={isResetConfirmOpen}
        onClose={() => !isResetting && setIsResetConfirmOpen(false)}
        title="Reset Semua Kelas ke Standar Sistem"
        size="sm"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900">
            <AlertTriangle className="w-5 h-5 shrink-0 text-amber-600 mt-0.5" />
            <div className="text-xs leading-relaxed">
              <p className="font-bold">Pulihkan seluruh rombongan belajar (kelas) ke bawaan?</p>
              <p className="mt-1 text-amber-800">
                Tindakan ini akan memulihkan 8 kelas standar (XII RPL 1 & 2, XII TKJ 1 & 2, XI RPL 1 & 2, XI TKJ 1 & 2) beserta wali kelas dan konfigurasinya.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              disabled={isResetting}
              onClick={() => setIsResetConfirmOpen(false)}
              className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition cursor-pointer disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={isResetting}
              onClick={handleResetToDefault}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 shadow-xs transition cursor-pointer disabled:opacity-50"
            >
              {isResetting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>Ya, Reset Semua Kelas</span>
            </button>
          </div>
        </div>
      </Modal>

      {/* DELETE CONFIRMATION MODAL */}
      <Modal
        isOpen={Boolean(deletingClassId)}
        onClose={() => setDeletingClassId(null)}
        title="Konfirmasi Hapus Kelas"
        size="sm"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800">
            <AlertTriangle className="w-5 h-5 shrink-0 text-rose-600 mt-0.5" />
            <div className="text-xs">
              <p className="font-bold">Apakah Anda yakin ingin menghapus kelas ini?</p>
              <p className="mt-1 text-rose-700">
                Data kelas akan dihapus dan disinkronkan ke seluruh sistem dan perangkat.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setDeletingClassId(null)}
              className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={() => deletingClassId && handleDelete(deletingClassId)}
              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 shadow-xs transition cursor-pointer"
            >
              Ya, Hapus Kelas
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
