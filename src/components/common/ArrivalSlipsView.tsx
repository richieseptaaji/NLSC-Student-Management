import React, { useState, useMemo } from 'react';
import {
  Clock,
  FileText,
  Plus,
  Search,
  Filter,
  Printer,
  CheckCircle2,
  AlertTriangle,
  UserCheck,
  Calendar,
  X,
  Share2,
  ShieldCheck,
  Building,
  User,
  GraduationCap,
  Sparkles,
  Download,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ArrivalSlip, User as UserType } from '../../types';

export const ArrivalSlipsView: React.FC = () => {
  const {
    currentUser,
    users,
    attendance,
    arrivalSlips,
    saveArrivalSlip,
    deleteArrivalSlip,
    branding,
  } = useApp();

  const isTeacherOrAdmin = currentUser.role === 'TEACHER' || currentUser.role === 'SUPER_ADMIN' || currentUser.role === 'CSI' || currentUser.role === 'PRINCIPAL';
  const isStudent = currentUser.role === 'STUDENT';

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedClass, setSelectedClass] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [printSlipData, setPrintSlipData] = useState<ArrivalSlip | null>(null);

  // Form state
  const [targetStudentId, setTargetStudentId] = useState('');
  const [slipDate, setSlipDate] = useState(new Date().toISOString().slice(0, 10));
  const [arrivalTime, setArrivalTime] = useState(
    new Date().toLocaleTimeString('id-ID', { hour12: false, hour: '2-digit', minute: '2-digit' })
  );
  const [expectedTime, setExpectedTime] = useState('07:15');
  const [reasonCategory, setReasonCategory] = useState('Kemacetan Lalu Lintas');
  const [customReason, setCustomReason] = useState('');
  const [sanctionAction, setSanctionAction] = useState('Teguran lisan & pencatatan poin piket');
  const [permitToClass, setPermitToClass] = useState(true);
  const [notes, setNotes] = useState('');

  // Available students list
  const studentsList = useMemo(() => {
    return users.filter((u) => u.role === 'STUDENT' && u.status === 'ACTIVE');
  }, [users]);

  // Unique classes from students
  const availableClasses = useMemo(() => {
    const classes = new Set<string>();
    users.forEach((u) => {
      if (u.classSection) classes.add(u.classSection);
    });
    return Array.from(classes).sort();
  }, [users]);

  // Calculate late minutes dynamically
  const calculateLateMinutes = (expected: string, arrival: string) => {
    try {
      const [expH, expM] = expected.split(':').map(Number);
      const [arrH, arrM] = arrival.split(':').map(Number);
      const expMinutes = expH * 60 + expM;
      const arrMinutes = arrH * 60 + arrM;
      const diff = arrMinutes - expMinutes;
      return diff > 0 ? diff : 0;
    } catch {
      return 0;
    }
  };

  const currentCalculatedLate = calculateLateMinutes(expectedTime, arrivalTime);

  // Filtered slips
  const displayedSlips = useMemo(() => {
    return arrivalSlips
      .filter((slip) => {
        if (isStudent && slip.student_id !== currentUser.id) return false;
        if (selectedClass !== 'ALL' && slip.student_class !== selectedClass) return false;
        if (selectedStatus !== 'ALL' && slip.status !== selectedStatus) return false;
        if (searchQuery) {
          const q = searchQuery.toLowerCase();
          return (
            slip.student_name.toLowerCase().includes(q) ||
            slip.slip_number.toLowerCase().includes(q) ||
            slip.reason.toLowerCase().includes(q) ||
            slip.student_class.toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => (b.created_at || '').localeCompare(a.created_at || ''));
  }, [arrivalSlips, currentUser, isStudent, selectedClass, selectedStatus, searchQuery]);

  // Find students who had a late check-in today from attendance but don't have a slip yet
  const unhandledLateAttendances = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    const todaySlipsStudentIds = new Set(
      arrivalSlips.filter((s) => s.date === today).map((s) => s.student_id)
    );

    return attendance.filter((a) => {
      return (
        a.date === today &&
        (a.status === 'LATE' || (a.check_in_time && a.check_in_time > '07:15:00')) &&
        !todaySlipsStudentIds.has(a.student_id)
      );
    });
  }, [attendance, arrivalSlips]);

  const handleCreateFromAttendance = (lateRecord: (typeof attendance)[0]) => {
    const std = users.find((u) => u.id === lateRecord.student_id);
    setTargetStudentId(lateRecord.student_id);
    setSlipDate(lateRecord.date);
    setArrivalTime(lateRecord.check_in_time ? lateRecord.check_in_time.slice(0, 5) : '07:35');
    setExpectedTime('07:15');
    setReasonCategory('Keterlambatan Tercatat Sistem Presensi GPS');
    setCustomReason('');
    setSanctionAction('Izin masuk kelas dengan catatan pembinaan kedisiplinan');
    setPermitToClass(true);
    setNotes(`Otomatis dibuat dari data presensi #${lateRecord.id} (${lateRecord.late_duration_minutes || 20} menit terlambat).`);
    setIsCreateModalOpen(true);
  };

  const handleSaveSlip = (e: React.FormEvent) => {
    e.preventDefault();
    const student = users.find((u) => u.id === targetStudentId);
    if (!student) {
      alert('Pilih siswa terlebih dahulu!');
      return;
    }

    const lateMins = calculateLateMinutes(expectedTime, arrivalTime);
    const dateNum = slipDate.replace(/-/g, '');
    const randomCode = Math.floor(100 + Math.random() * 900);
    const slipNumber = `SLIP-${dateNum}-${randomCode}`;

    const newSlip: ArrivalSlip = {
      slip_id: `slip-${Date.now()}`,
      slip_number: slipNumber,
      student_id: student.id,
      student_name: student.name,
      student_class: student.classSection || 'Kelas Tidak Terdata',
      date: slipDate,
      arrival_time: `${arrivalTime}:00`,
      expected_time: expectedTime,
      late_duration_minutes: lateMins,
      reason: customReason ? `${reasonCategory} - ${customReason}` : reasonCategory,
      action_sanction: sanctionAction,
      permit_to_class: permitToClass,
      issued_by_id: currentUser.id,
      issued_by_name: currentUser.name,
      status: 'COMPLETED',
      notes: notes.trim() || undefined,
      created_at: new Date().toISOString(),
    };

    saveArrivalSlip(newSlip);
    setIsCreateModalOpen(false);
    // Reset fields
    setTargetStudentId('');
    setCustomReason('');
    setNotes('');
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-3xl bg-linear-to-r from-slate-900 via-teal-950 to-slate-900 text-white p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-semibold text-teal-200 border border-white/15">
              <Clock className="w-3.5 h-3.5" />
              <span>Student Arrival & Attendance Discipline Desk</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
              STUDENT ARRIVAL SLIP (SLIP KETERLAMBATAN)
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              Pencatatan otomatis dan penerbitan surat izin masuk kelas bagi siswa yang datang melebihi jam toleransi presensi sekolah ({branding.school_name}).
            </p>
          </div>

          {isTeacherOrAdmin && (
            <div className="flex gap-3 shrink-0">
              <button
                id="btn-open-create-slip"
                onClick={() => {
                  setTargetStudentId('');
                  setSlipDate(new Date().toISOString().slice(0, 10));
                  setArrivalTime(
                    new Date().toLocaleTimeString('id-ID', { hour12: false, hour: '2-digit', minute: '2-digit' })
                  );
                  setIsCreateModalOpen(true);
                }}
                className="px-5 py-3 rounded-2xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs shadow-lg transition flex items-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Terbitkan Slip Baru</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Auto Detection Alert Box for Teachers/Admins */}
      {isTeacherOrAdmin && unhandledLateAttendances.length > 0 && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-xs font-bold text-amber-900">
                Terdeteksi {unhandledLateAttendances.length} Siswa Terlambat Hari Ini Melalui Presensi
              </h4>
              <p className="text-[11px] text-amber-700 mt-0.5">
                Siswa telah melakukan presensi di luar batas waktu normal. Guru piket dapat menerbitkan slip secara langsung dengan 1 klik.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {unhandledLateAttendances.slice(0, 3).map((rec) => (
              <button
                key={rec.id}
                onClick={() => handleCreateFromAttendance(rec)}
                className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-bold transition flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <span>+ Buat Slip: {rec.student_name} ({rec.check_in_time?.slice(0, 5)})</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Filters and Search Bar */}
      <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-2xs flex flex-col md:flex-row items-center justify-between gap-4 text-xs">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Cari nama siswa, nomor slip, atau alasan..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-hidden focus:border-teal-600"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* Class Filter */}
          <div className="flex items-center gap-1.5">
            <span className="font-bold text-slate-500">Kelas:</span>
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-800 focus:outline-hidden focus:border-teal-600"
            >
              <option value="ALL">Semua Kelas</option>
              {availableClasses.map((cls) => (
                <option key={cls} value={cls}>
                  {cls}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-1.5">
            <span className="font-bold text-slate-500">Status:</span>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-800 focus:outline-hidden focus:border-teal-600"
            >
              <option value="ALL">Semua Status</option>
              <option value="COMPLETED">Selesai / Izin Diberikan</option>
              <option value="ISSUED">Diterbitkan</option>
              <option value="ACKNOWLEDGED">Terkonfirmasi</option>
            </select>
          </div>
        </div>
      </div>

      {/* Slips Cards / Table View */}
      {displayedSlips.length === 0 ? (
        <div className="p-12 text-center bg-white border border-slate-200 rounded-3xl shadow-2xs">
          <Clock className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-slate-700">Tidak Ada Slip Keterlambatan Ditemukan</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
            {isStudent
              ? 'Selamat! Anda tidak memiliki catatan slip keterlambatan. Pertahankan kedisiplinan Anda.'
              : 'Belum ada data slip keterlambatan yang diterbitkan untuk filter saat ini.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {displayedSlips.map((slip) => {
            return (
              <div
                key={slip.slip_id}
                className="p-5 bg-white border border-slate-200 rounded-2xl shadow-2xs hover:border-teal-300 hover:shadow-md transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100">
                    <div>
                      <span className="text-[10px] font-mono font-black text-teal-700 bg-teal-50 px-2 py-0.5 rounded-md border border-teal-200">
                        {slip.slip_number}
                      </span>
                      <h4 className="text-sm font-bold text-slate-900 mt-1.5">{slip.student_name}</h4>
                      <p className="text-xs text-slate-500 font-medium">Kelas: {slip.student_class}</p>
                    </div>

                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                        slip.permit_to_class
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}
                    >
                      {slip.permit_to_class ? 'Izin Kelas ✓' : 'Ditahan Piket'}
                    </span>
                  </div>

                  <div className="py-3 space-y-2 text-xs">
                    <div className="flex items-center justify-between text-slate-600">
                      <span className="text-slate-400">Tanggal:</span>
                      <span className="font-semibold text-slate-800">{slip.date}</span>
                    </div>
                    <div className="flex items-center justify-between text-slate-600">
                      <span className="text-slate-400">Waktu Hadir:</span>
                      <span className="font-bold text-rose-600">
                        {slip.arrival_time?.slice(0, 5)} (Terlambat {slip.late_duration_minutes} mnt)
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-slate-600">
                      <span className="text-slate-400">Batas Normal:</span>
                      <span className="font-medium text-slate-700">{slip.expected_time}</span>
                    </div>
                    <div className="p-2.5 bg-slate-50 rounded-xl text-slate-700 text-[11px] leading-relaxed">
                      <span className="font-bold text-slate-500 block mb-0.5">Alasan:</span>
                      {slip.reason}
                    </div>

                    {slip.action_sanction && (
                      <div className="p-2.5 bg-teal-50/70 border border-teal-100 rounded-xl text-teal-900 text-[11px] leading-relaxed">
                        <span className="font-bold text-teal-700 block mb-0.5">Tindakan / Pembinaan:</span>
                        {slip.action_sanction}
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-[11px]">
                  <span className="text-slate-400">Piket: {slip.issued_by_name?.split(',')[0]}</span>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setPrintSlipData(slip)}
                      className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-teal-50 hover:text-teal-700 text-slate-700 font-bold transition flex items-center gap-1 cursor-pointer"
                      title="Cetak Surat Izin / Slip"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Cetak Slip</span>
                    </button>
                    {isTeacherOrAdmin && (
                      <button
                        onClick={() => {
                          if (confirm('Hapus slip kedatangan ini?')) {
                            deleteArrivalSlip(slip.slip_id);
                          }
                        }}
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition cursor-pointer"
                        title="Hapus"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* CREATE ARRIVAL SLIP MODAL */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 space-y-4 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-teal-50 text-teal-700">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Terbitkan Slip Keterlambatan</h3>
                  <p className="text-xs text-slate-500">Pencatatan izin masuk siswa terlambat</p>
                </div>
              </div>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSlip} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Pilih Siswa *</label>
                <select
                  required
                  value={targetStudentId}
                  onChange={(e) => setTargetStudentId(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-hidden focus:border-teal-600"
                >
                  <option value="">-- Pilih Siswa Terlambat --</option>
                  {studentsList.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.name} ({st.classSection || 'Kelas Belum Ditentukan'}) - {st.studentIdNumber || 'ID Siswa'}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Tanggal *</label>
                  <input
                    type="date"
                    required
                    value={slipDate}
                    onChange={(e) => setSlipDate(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-hidden focus:border-teal-600"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Jam Kedatangan *</label>
                  <input
                    type="time"
                    required
                    value={arrivalTime}
                    onChange={(e) => setArrivalTime(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-hidden focus:border-teal-600"
                  />
                </div>
              </div>

              <div className="p-3 bg-teal-50 border border-teal-100 rounded-xl flex items-center justify-between text-teal-900">
                <span>Estimasi Durasi Terlambat:</span>
                <span className="font-bold text-sm text-teal-700">{currentCalculatedLate} Menit</span>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Kategori Alasan *</label>
                <select
                  value={reasonCategory}
                  onChange={(e) => setReasonCategory(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-hidden focus:border-teal-600"
                >
                  <option value="Kemacetan Lalu Lintas">Kemacetan Lalu Lintas</option>
                  <option value="Kendala Kendaraan / Transportasi">Kendala Kendaraan / Ban Bocor</option>
                  <option value="Cuaca Buruk / Hujan Deras">Cuaca Buruk / Hujan Deras</option>
                  <option value="Urusan Keluarga Mendesak">Urusan Keluarga Mendesak</option>
                  <option value="Kondisi Kesehatan / Sakit Ringan">Kondisi Kesehatan / Sakit Ringan</option>
                  <option value="Bangun Kesiangan">Bangun Kesiangan</option>
                  <option value="Keterlambatan Tercatat Sistem Presensi GPS">Keterlambatan Tercatat Sistem Presensi GPS</option>
                  <option value="Lainnya">Alasan Lainnya</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Keterangan Tambahan (Opsional)</label>
                <input
                  type="text"
                  placeholder="Contoh: Lampirkan foto bengkel atau catatan orang tua"
                  value={customReason}
                  onChange={(e) => setCustomReason(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-hidden focus:border-teal-600"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Tindakan / Pembinaan Piket</label>
                <input
                  type="text"
                  value={sanctionAction}
                  onChange={(e) => setSanctionAction(e.target.value)}
                  placeholder="Contoh: Izin masuk kelas dengan pembinaan piket"
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-hidden focus:border-teal-600"
                />
              </div>

              <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
                <input
                  type="checkbox"
                  id="permitCheck"
                  checked={permitToClass}
                  onChange={(e) => setPermitToClass(e.target.checked)}
                  className="w-4 h-4 text-teal-600 rounded cursor-pointer"
                />
                <label htmlFor="permitCheck" className="font-bold text-slate-800 cursor-pointer">
                  Berikan Izin Masuk Kelas (Permit to Class)
                </label>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-50 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold cursor-pointer shadow-sm"
                >
                  Simpan & Terbitkan Slip
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PRINTABLE SLIP MODAL */}
      {printSlipData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 my-8 print:m-0 print:border-none print:shadow-none">
            {/* Header Sekolah */}
            <div className="text-center pb-4 border-b-2 border-slate-900">
              <h3 className="font-black text-sm uppercase tracking-wider text-slate-900">
                {branding.school_name}
              </h3>
              <p className="text-[10px] text-slate-600 font-medium">
                SURAT KETERANGAN KETERLAMBATAN & IZIN MASUK KELAS
              </p>
              <div className="inline-block mt-1 px-2.5 py-0.5 bg-slate-900 text-white font-mono text-[10px] font-bold rounded">
                NO: {printSlipData.slip_number}
              </div>
            </div>

            {/* Konten Surat */}
            <div className="space-y-2 text-xs py-2">
              <div className="grid grid-cols-3 gap-1">
                <span className="text-slate-500 font-medium">Nama Siswa:</span>
                <span className="col-span-2 font-bold text-slate-900">{printSlipData.student_name}</span>
              </div>
              <div className="grid grid-cols-3 gap-1">
                <span className="text-slate-500 font-medium">Kelas / Seksi:</span>
                <span className="col-span-2 font-semibold text-slate-800">{printSlipData.student_class}</span>
              </div>
              <div className="grid grid-cols-3 gap-1">
                <span className="text-slate-500 font-medium">Tanggal:</span>
                <span className="col-span-2 font-semibold text-slate-800">{printSlipData.date}</span>
              </div>
              <div className="grid grid-cols-3 gap-1">
                <span className="text-slate-500 font-medium">Waktu Tiba:</span>
                <span className="col-span-2 font-bold text-rose-600">
                  {printSlipData.arrival_time?.slice(0, 5)} WIB (Terlambat {printSlipData.late_duration_minutes} Menit)
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1">
                <span className="text-slate-500 font-medium">Alasan:</span>
                <span className="col-span-2 text-slate-800">{printSlipData.reason}</span>
              </div>
              <div className="grid grid-cols-3 gap-1">
                <span className="text-slate-500 font-medium">Pembinaan:</span>
                <span className="col-span-2 text-slate-800">{printSlipData.action_sanction || '-'}</span>
              </div>
              <div className="grid grid-cols-3 gap-1">
                <span className="text-slate-500 font-medium">Status Izin:</span>
                <span className="col-span-2 font-bold text-emerald-700">
                  {printSlipData.permit_to_class ? 'DIIZINKAN MASUK KELAS' : 'DITAHAN UNTUK PEMBINAAN'}
                </span>
              </div>
            </div>

            {/* Signature Area */}
            <div className="pt-4 border-t border-dashed border-slate-300 flex justify-between items-end text-[10px] text-center">
              <div>
                <p className="text-slate-500 mb-8">Siswa Bersangkutan,</p>
                <p className="font-bold text-slate-900">({printSlipData.student_name})</p>
              </div>
              <div>
                <p className="text-slate-500 mb-8">Guru Piket / Petugas,</p>
                <p className="font-bold text-slate-900">({printSlipData.issued_by_name})</p>
              </div>
            </div>

            {/* Buttons */}
            <div className="pt-4 border-t border-slate-100 flex items-center justify-between print:hidden">
              <button
                type="button"
                onClick={() => setPrintSlipData(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 cursor-pointer"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Cetak Sekarang</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
