import React, { useState } from 'react';
import {
  CalendarCheck,
  MapPin,
  Camera,
  CheckCircle2,
  Clock,
  Sparkles,
  Link as LinkIcon,
  ShieldCheck,
  LogOut,
  LogIn,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AttendanceCheckInModal } from '../attendance/AttendanceCheckInModal';
import { AttendanceHistoryTable } from '../attendance/AttendanceHistoryTable';
import { StatusBadge } from '../common/StatusBadge';

export const StudentAttendanceView: React.FC = () => {
  const { currentUser, attendance, placements, performCheckOut } = useApp();
  const [isCheckInOpen, setIsCheckInOpen] = useState(false);
  const [activeCheckInContext, setActiveCheckInContext] = useState<'INTERNSHIP' | 'SCHOOL_DAILY'>('INTERNSHIP');
  const [modalMode, setModalMode] = useState<'CHECK_IN' | 'CHECK_OUT'>('CHECK_IN');

  const todayStr = new Date().toISOString().slice(0, 10);
  const myAttendance = attendance.filter((a) => a.student_id === currentUser.id);

  const placement = placements.find((p) => p.student_id === currentUser.id && p.status === 'ACTIVE');

  // Today's records
  const todayInternship = myAttendance.find(
    (a) => a.attendance_context === 'INTERNSHIP' && a.date === todayStr
  );
  const todaySchool = myAttendance.find(
    (a) => a.attendance_context === 'SCHOOL_DAILY' && a.date === todayStr
  );

  const handleCheckOutQuick = async (attendanceId: string) => {
    try {
      await performCheckOut({ attendanceId });
    } catch (e: any) {
      alert(e.message || 'Error checking out.');
    }
  };

  return (
    <div className="space-y-6">
      {/* View Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight">Portal Presensi Siswa</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Presensi harian prakerin & sekolah terverifikasi lokasi GPS akurat dan foto kamera berwatermark.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Option 1 (Left): School Daily Activity */}
          <button
            onClick={() => {
              setActiveCheckInContext('SCHOOL_DAILY');
              setModalMode('CHECK_IN');
              setIsCheckInOpen(true);
            }}
            className="px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shadow-xs transition flex items-center gap-2"
          >
            <MapPin className="w-4 h-4" />
            <span>Presensi Harian Sekolah (GPS)</span>
          </button>

          {/* Option 2 (Right): Internship Activity */}
          {todayInternship && !todayInternship.check_out_time ? (
            <button
              onClick={() => {
                setActiveCheckInContext('INTERNSHIP');
                setModalMode('CHECK_OUT');
                setIsCheckInOpen(true);
              }}
              className="px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-xs transition flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              <span>Presensi Pulang Prakerin (GPS)</span>
            </button>
          ) : todayInternship && todayInternship.check_out_time ? (
            <div className="px-3.5 py-2 rounded-xl bg-blue-50 text-blue-800 border border-blue-200 text-xs font-bold flex items-center gap-1.5 shadow-2xs">
              <CheckCircle2 className="w-4 h-4 text-blue-600" />
              <span>Prakerin Selesai (In & Out)</span>
            </div>
          ) : (
            <button
              onClick={() => {
                setActiveCheckInContext('INTERNSHIP');
                setModalMode('CHECK_IN');
                setIsCheckInOpen(true);
              }}
              className="px-4 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold shadow-xs transition flex items-center gap-2"
            >
              <MapPin className="w-4 h-4" />
              <span>Presensi Masuk Prakerin (GPS)</span>
            </button>
          )}
        </div>
      </div>

      {/* Today's Dual Attendance Status Card: School Daily (First / Left), Internship (Second / Right) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Box 1 (Left / First): School Daily Attendance Status */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200">
              Presensi Harian Sekolah (School Daily)
            </span>
            <StatusBadge
              status={todaySchool?.status || 'NOT_YET'}
              type="attendance"
              label={todaySchool ? (todaySchool.check_out_time ? 'Hadir & Pulang' : 'Sudah Hadir') : 'Menunggu Presensi'}
            />
          </div>

          <div className="text-xs space-y-1">
            <p className="font-bold text-slate-900 text-sm">Aktivitas Harian Siswa</p>
            {todaySchool ? (
              <div className="space-y-1 text-slate-600 pt-1">
                <p className="font-mono text-emerald-700 font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Check In: {todaySchool.check_in_time} WIB</span>
                </p>
                {todaySchool.check_out_time && (
                  <p className="font-mono text-slate-600 text-[11px] flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-amber-600" />
                    <span>Check Out: {todaySchool.check_out_time} WIB</span>
                  </p>
                )}
                {todaySchool.source_attendance_id && (
                  <div className="p-2 rounded-lg bg-emerald-50 text-emerald-800 text-[11px] flex items-center gap-1.5 font-medium border border-emerald-200 mt-2">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                    <span>Terhubung otomatis dari presensi magang terverifikasi.</span>
                  </div>
                )}
              </div>
            ) : (
              <div className="pt-2 space-y-2">
                <p className="text-slate-500 text-[11px] leading-relaxed">
                  Lakukan presensi langsung untuk aktivitas harian sekolah atau otomatis terhubung saat presensi magang.
                </p>
                <button
                  onClick={() => {
                    setActiveCheckInContext('SCHOOL_DAILY');
                    setModalMode('CHECK_IN');
                    setIsCheckInOpen(true);
                  }}
                  className="text-xs px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold transition flex items-center gap-1.5 shadow-2xs"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Presensi Masuk Harian Sekolah</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Box 2 (Right / Second): Internship Attendance Status */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-blue-50 text-blue-800 border border-blue-200">
              Presensi Prakerin / Magang (Internship)
            </span>
            <StatusBadge
              status={todayInternship?.status || 'NOT_YET'}
              type="attendance"
              label={
                todayInternship
                  ? todayInternship.check_out_time
                    ? 'Selesai (In & Out)'
                    : 'Sudah Check In'
                  : 'Belum Presensi'
              }
            />
          </div>

          <div className="text-xs space-y-1">
            <p className="font-bold text-slate-900 text-sm">
              {placement ? placement.host_name : 'Belum Ada Penempatan'}
            </p>
            {todayInternship ? (
              <div className="space-y-2 text-slate-600 pt-1">
                <div className="space-y-0.5">
                  <p className="font-mono text-emerald-700 font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Check In: {todayInternship.check_in_time} WIB</span>
                  </p>
                  {todayInternship.check_out_time ? (
                    <p className="font-mono text-slate-700 font-bold flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-amber-600" />
                      <span>Check Out: {todayInternship.check_out_time} WIB</span>
                    </p>
                  ) : null}
                </div>

                {!todayInternship.check_out_time ? (
                  <div className="pt-1 flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => {
                        setActiveCheckInContext('INTERNSHIP');
                        setModalMode('CHECK_OUT');
                        setIsCheckInOpen(true);
                      }}
                      className="text-xs px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 font-bold text-white transition flex items-center gap-1.5 shadow-2xs"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Lakukan Presensi Pulang (Check Out GPS & Kamera)</span>
                    </button>
                    <button
                      onClick={() => handleCheckOutQuick(todayInternship.attendance_id)}
                      className="text-[11px] px-2.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold transition"
                      title="Check Out Cepat"
                    >
                      Check Out Cepat
                    </button>
                  </div>
                ) : (
                  <p className="text-[11px] text-emerald-700 font-medium">
                    ✓ Kehadiran hari ini telah lengkap (Masuk & Pulang tercatat).
                  </p>
                )}
              </div>
            ) : (
              <div className="pt-2">
                <p className="text-slate-400 italic mb-2">Belum ada presensi masuk hari ini.</p>
                <button
                  onClick={() => {
                    setActiveCheckInContext('INTERNSHIP');
                    setModalMode('CHECK_IN');
                    setIsCheckInOpen(true);
                  }}
                  className="text-xs px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold transition flex items-center gap-1.5 shadow-2xs"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Mulai Presensi Masuk Magang</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Complete Historical Attendance Log */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
          Riwayat Lengkap Log Presensi
        </h3>
        <AttendanceHistoryTable records={myAttendance} />
      </div>

      {/* Modal */}
      <AttendanceCheckInModal
        isOpen={isCheckInOpen}
        onClose={() => setIsCheckInOpen(false)}
        defaultContext={activeCheckInContext}
        initialMode={modalMode}
      />
    </div>
  );
};
