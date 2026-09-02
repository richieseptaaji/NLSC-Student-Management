import React, { useState, useMemo } from 'react';
import {
  Clock,
  FileText,
  Search,
  Plus,
  Filter,
  CheckCircle2,
  AlertTriangle,
  Printer,
  Calendar,
  UserCheck,
  Building,
  User as UserIcon,
  ShieldAlert,
  Download,
  X,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ArrivalSlip, AttendanceRecord } from '../../types';

export const StudentArrivalSlipsView: React.FC = () => {
  const {
    currentUser,
    users,
    attendance,
    arrivalSlips,
    saveArrivalSlip,
    systemSettings,
    branding,
  } = useApp();

  const isTeacherOrAdmin = currentUser.role === 'TEACHER' || currentUser.role === 'SUPER_ADMIN' || currentUser.role === 'PRINCIPAL';

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedClass, setSelectedClass] = useState('ALL');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().slice(0, 10));
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [viewingSlip, setViewingSlip] = useState<ArrivalSlip | null>(null);

  // Form State for New Slip
  const [formData, setFormData] = useState({
    student_id: '',
    date: new Date().toISOString().slice(0, 10),
    arrival_time: new Date().toTimeString().slice(0, 5),
    late_duration_minutes: 15,
    reason: '',
    consequence_or_action: 'Izin masuk kelas setelah diberikan pembinaan ringan',
  });

  // Students list
  const students = useMemo(() => {
    return users.filter((u) => u.role === 'STUDENT');
  }, [users]);

  // Unique classes
  const classes = useMemo(() => {
    const set = new Set<string>();
    students.forEach((s) => {
      if (s.classSection) set.add(s.classSection);
    });
    return Array.from(set).sort();
  }, [students]);

  // Auto-detect late students from today's attendance
  const autoDetectedLateRecords = useMemo(() => {
    return attendance.filter((att) => {
      if (att.date !== selectedDate) return false;
      const isLateStatus = att.status === 'LATE';
      const checkInHour = att.check_in_time ? att.check_in_time.slice(0, 5) : '';
      const isPastExpected = checkInHour > (systemSettings.school_start_time || '07:00');
      return isLateStatus || isPastExpected;
    });
  }, [attendance, selectedDate, systemSettings]);

  // Filtered slips
  const filteredSlips = useMemo(() => {
    return arrivalSlips.filter((slip) => {
      // If student, only show their own slips
      if (currentUser.role === 'STUDENT' && slip.student_id !== currentUser.id) {
        return false;
      }
      if (selectedClass !== 'ALL' && slip.student_class !== selectedClass) {
        return false;
      }
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        return (
          slip.student_name.toLowerCase().includes(q) ||
          slip.slip_number.toLowerCase().includes(q) ||
          (slip.student_class && slip.student_class.toLowerCase().includes(q)) ||
          slip.reason.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [arrivalSlips, currentUser, selectedClass, searchQuery]);

  // Prefill slip from auto-detected late record
  const handleQuickCreateFromAttendance = (rec: AttendanceRecord) => {
    const student = users.find((u) => u.id === rec.student_id);
    const scheduledStart = systemSettings.school_start_time || '07:00';
    let lateMinutes = 15;

    if (rec.check_in_time) {
      const [h1, m1] = rec.check_in_time.slice(0, 5).split(':').map(Number);
      const [h0, m0] = scheduledStart.split(':').map(Number);
      const diff = h1 * 60 + m1 - (h0 * 60 + m0);
      if (diff > 0) lateMinutes = diff;
    }

    setFormData({
      student_id: rec.student_id,
      date: rec.date,
      arrival_time: rec.check_in_time?.slice(0, 5) || new Date().toTimeString().slice(0, 5),
      late_duration_minutes: lateMinutes,
      reason: rec.notes || 'Keterlambatan terdeteksi dari presensi harian',
      consequence_or_action: 'Diberikan izin masuk kelas dengan catatan kedisiplinan',
    });
    setIsModalOpen(true);
  };

  const handleSaveSlip = (e: React.FormEvent) => {
    e.preventDefault();
    const student = users.find((u) => u.id === formData.student_id);
    if (!student) return;

    const newSlip: ArrivalSlip = {
      slip_id: `slip-${Date.now()}`,
      slip_number: `SLIP/${formData.date.replace(/-/g, '')}/${Math.floor(1000 + Math.random() * 9000)}`,
      student_id: student.id,
      student_name: student.name,
      student_class: student.classSection || 'Kelas Reguler',
      date: formData.date,
      arrival_time: formData.arrival_time,
      late_duration_minutes: Number(formData.late_duration_minutes),
      reason: formData.reason,
      consequence_or_action: formData.consequence_or_action,
      authorized_by_teacher_id: currentUser.id,
      authorized_by_teacher_name: currentUser.name,
      created_at: new Date().toISOString(),
    };

    saveArrivalSlip(newSlip);
    setIsModalOpen(false);
    setViewingSlip(newSlip);
  };

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="rounded-3xl bg-linear-to-r from-amber-950 via-slate-900 to-slate-950 text-white p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-semibold text-amber-200 border border-white/15">
              <Clock className="w-3.5 h-3.5" />
              <span>Student Arrival & Late Permit Slips</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
              {currentUser.role === 'STUDENT' ? 'SLIP KETERLAMBATAN & IZIN MASUK SAYA' : 'PENCATATAN & SLIP KETERLAMBATAN SISWA'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {currentUser.role === 'STUDENT'
                ? 'Lihat riwayat keterlambatan Anda, alasan, serta surat izin masuk kelas resmi yang telah disahkan oleh Guru Piket / Pembimbing.'
                : 'Deteksi otomatis siswa yang terlambat berdasarkan presensi GPS/Waktu masuk, dan terbitkan Student Arrival Slip resmi untuk izin masuk kelas.'}
            </p>
          </div>

          {isTeacherOrAdmin && (
            <button
              onClick={() => {
                setFormData({
                  student_id: students[0]?.id || '',
                  date: new Date().toISOString().slice(0, 10),
                  arrival_time: new Date().toTimeString().slice(0, 5),
                  late_duration_minutes: 15,
                  reason: '',
                  consequence_or_action: 'Izin masuk kelas setelah diberikan pembinaan ringan',
                });
                setIsModalOpen(true);
              }}
              className="px-5 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs shadow-lg transition flex items-center gap-2 shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Terbitkan Slip Keterlambatan</span>
            </button>
          )}
        </div>
      </div>

      {/* Auto-detected late arrivals notice for teachers/superadmin */}
      {isTeacherOrAdmin && autoDetectedLateRecords.length > 0 && (
        <div className="bg-amber-50/80 border border-amber-200 rounded-3xl p-5 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-amber-900 font-black text-sm">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              <span>Terdeteksi {autoDetectedLateRecords.length} Siswa Terlambat Hari Ini ({selectedDate})</span>
            </div>
            <span className="text-[11px] font-semibold text-amber-700 bg-amber-100 px-2.5 py-0.5 rounded-full">
              Berdasarkan Jam Masuk ({systemSettings.school_start_time || '07:00'})
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {autoDetectedLateRecords.map((rec) => {
              const student = users.find((u) => u.id === rec.student_id);
              const alreadyHasSlip = arrivalSlips.some(
                (s) => s.student_id === rec.student_id && s.date === rec.date
              );

              return (
                <div
                  key={rec.attendance_id}
                  className="p-3.5 bg-white border border-amber-200 rounded-2xl flex items-center justify-between gap-3 shadow-2xs"
                >
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-xs font-black text-slate-900 truncate">{student?.name || 'Siswa'}</p>
                    <p className="text-[11px] text-slate-500">
                      Kelas: {student?.classSection || '-'} • Masuk: {rec.check_in_time?.slice(0, 5) || '-'}
                    </p>
                  </div>
                  {alreadyHasSlip ? (
                    <span className="px-2 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold shrink-0 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Slip Terbit</span>
                    </span>
                  ) : (
                    <button
                      onClick={() => handleQuickCreateFromAttendance(rec)}
                      className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-[11px] shrink-0 transition cursor-pointer flex items-center gap-1"
                    >
                      <FileText className="w-3 h-3" />
                      <span>Buat Slip</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-2xs flex flex-col md:flex-row items-center justify-between gap-4 text-xs">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Cari nama siswa, nomor slip, atau alasan..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-hidden focus:border-amber-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {classes.length > 0 && (
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-500">Kelas:</span>
              <select
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-800 focus:outline-hidden focus:border-amber-500"
              >
                <option value="ALL">Semua Kelas</option>
                {classes.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-500">Tanggal:</span>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-800 focus:outline-hidden focus:border-amber-500"
            >
            </input>
          </div>
        </div>
      </div>

      {/* Slips List */}
      <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-2xs">
        <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
          <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
            <FileText className="w-4 h-4 text-amber-600" />
            <span>Daftar Slip Izin Masuk (Arrival Slips)</span>
          </h3>
          <span className="text-xs text-slate-500 font-bold">
            Total {filteredSlips.length} Slip Diterbitkan
          </span>
        </div>

        {filteredSlips.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
              <Clock className="w-6 h-6" />
            </div>
            <p className="text-sm font-bold text-slate-700">Belum ada slip keterlambatan tercatat</p>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              Semua siswa hadir tepat waktu atau belum ada data keterlambatan yang diterbitkan.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredSlips.map((slip) => (
              <div
                key={slip.slip_id}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 transition"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-mono font-bold text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-lg border border-amber-200">
                      {slip.slip_number}
                    </span>
                    <span className="text-sm font-black text-slate-900">{slip.student_name}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">
                      Kelas: {slip.student_class}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                      Terlambat {slip.late_duration_minutes} Menit
                    </span>
                  </div>

                  <p className="text-xs text-slate-600">
                    <span className="font-semibold text-slate-700">Alasan:</span> "{slip.reason}"
                  </p>

                  <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-400">
                    <span>📅 {slip.date} (Jam Masuk: {slip.arrival_time})</span>
                    <span>✍️ Disahkan oleh: {slip.authorized_by_teacher_name}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => setViewingSlip(slip)}
                    className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-amber-100 hover:text-amber-900 text-slate-700 font-bold text-xs transition cursor-pointer flex items-center gap-1.5"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Lihat & Cetak Slip</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* CREATE SLIP MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-100 space-y-5">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 rounded-2xl bg-amber-50 text-amber-700">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900">Terbitkan Student Arrival Slip</h3>
                  <p className="text-xs text-slate-500">Surat Izin Masuk Kelas Siswa Terlambat</p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSlip} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1.5">Pilih Siswa *</label>
                <select
                  required
                  value={formData.student_id}
                  onChange={(e) => setFormData({ ...formData, student_id: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-hidden focus:border-amber-500"
                >
                  <option value="">-- Pilih Siswa --</option>
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.classSection || 'Kelas Reguler'})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1.5">Tanggal *</label>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-hidden focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1.5">Waktu Tiba (Jam:Menit) *</label>
                  <input
                    type="time"
                    required
                    value={formData.arrival_time}
                    onChange={(e) => setFormData({ ...formData, arrival_time: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-hidden focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1.5">Durasi Keterlambatan (Menit) *</label>
                <input
                  type="number"
                  required
                  min="1"
                  value={formData.late_duration_minutes}
                  onChange={(e) => setFormData({ ...formData, late_duration_minutes: Number(e.target.value) })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-hidden focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1.5">Alasan Keterlambatan *</label>
                <textarea
                  required
                  rows={2}
                  placeholder="Contoh: Kendala transportasi / ban bocor / cuaca hujan lebat..."
                  value={formData.reason}
                  onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-hidden focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1.5">Tindakan / Catatan Izin Masuk *</label>
                <input
                  type="text"
                  required
                  value={formData.consequence_or_action}
                  onChange={(e) => setFormData({ ...formData, consequence_or_action: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-hidden focus:border-amber-500"
                />
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-50 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black cursor-pointer shadow-sm"
                >
                  Terbitkan Slip
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VIEW & PRINT SLIP MODAL */}
      {viewingSlip && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-6">
            {/* Printable Slip Layout */}
            <div className="border-2 border-dashed border-slate-300 rounded-2xl p-6 bg-amber-50/30 space-y-4">
              {/* Slip Header */}
              <div className="text-center pb-3 border-b border-slate-300">
                <h4 className="text-xs font-black tracking-widest text-slate-800 uppercase">
                  {branding.school_name || 'SMK NEGERI CONTOH'}
                </h4>
                <h3 className="text-base font-black text-amber-900 tracking-tight">
                  STUDENT ARRIVAL SLIP
                </h3>
                <p className="text-[10px] text-slate-500 uppercase font-semibold">
                  SURAT IZIN MASUK KELAS / KETERLAMBATAN
                </p>
                <div className="mt-1 font-mono text-xs font-black text-amber-800">
                  {viewingSlip.slip_number}
                </div>
              </div>

              {/* Slip Body */}
              <div className="space-y-2 text-xs">
                <div className="flex justify-between py-1 border-b border-slate-200/60">
                  <span className="text-slate-500">Nama Siswa:</span>
                  <span className="font-bold text-slate-900">{viewingSlip.student_name}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-200/60">
                  <span className="text-slate-500">Kelas / Jurusan:</span>
                  <span className="font-bold text-slate-900">{viewingSlip.student_class}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-200/60">
                  <span className="text-slate-500">Tanggal:</span>
                  <span className="font-bold text-slate-900">{viewingSlip.date}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-200/60">
                  <span className="text-slate-500">Waktu Tiba:</span>
                  <span className="font-bold text-slate-900">{viewingSlip.arrival_time} WIB</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-200/60">
                  <span className="text-slate-500">Keterlambatan:</span>
                  <span className="font-black text-rose-600">{viewingSlip.late_duration_minutes} Menit</span>
                </div>
                <div className="py-1">
                  <span className="text-slate-500 block">Alasan Siswa:</span>
                  <p className="font-semibold text-slate-800 mt-0.5 italic">"{viewingSlip.reason}"</p>
                </div>
                <div className="py-1">
                  <span className="text-slate-500 block">Tindakan / Pembinaan:</span>
                  <p className="font-bold text-emerald-800 mt-0.5">{viewingSlip.consequence_or_action}</p>
                </div>
              </div>

              {/* Slip Footer Signature */}
              <div className="pt-4 border-t border-slate-300 flex items-center justify-between text-[11px]">
                <div className="text-center">
                  <p className="text-slate-400 text-[10px]">Tanda Tangan Siswa</p>
                  <div className="h-10"></div>
                  <p className="font-bold text-slate-700">({viewingSlip.student_name})</p>
                </div>
                <div className="text-center">
                  <p className="text-slate-400 text-[10px]">Guru Piket / Pengesah</p>
                  <div className="h-10 flex items-center justify-center">
                    <span className="text-[10px] font-mono font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded border border-emerald-300">
                      [VERIFIED]
                    </span>
                  </div>
                  <p className="font-bold text-slate-900">({viewingSlip.authorized_by_teacher_name})</p>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between gap-3">
              <button
                onClick={() => setViewingSlip(null)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-50 cursor-pointer"
              >
                Tutup
              </button>
              <button
                onClick={() => {
                  window.print();
                }}
                className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-md cursor-pointer flex items-center gap-2"
              >
                <Printer className="w-4 h-4" />
                <span>Cetak / Simpan PDF</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
