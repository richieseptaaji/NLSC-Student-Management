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
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AttendanceCheckInModal } from '../attendance/AttendanceCheckInModal';
import { AttendanceHistoryTable } from '../attendance/AttendanceHistoryTable';
import { StatusBadge } from '../common/StatusBadge';

export const StudentAttendanceView: React.FC = () => {
  const { currentUser, attendance, placements, performCheckOut } = useApp();
  const [isCheckInOpen, setIsCheckInOpen] = useState(false);
  const [activeCheckInContext, setActiveCheckInContext] = useState<'INTERNSHIP' | 'SCHOOL_DAILY'>('INTERNSHIP');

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

  const handleCheckOut = async (attendanceId: string) => {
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
          <h2 className="text-xl font-black text-slate-900 tracking-tight">Student Attendance Portal</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Log and verify your daily internship attendance with GPS and photo evidence.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setActiveCheckInContext('INTERNSHIP');
              setIsCheckInOpen(true);
            }}
            className="px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold shadow-xs transition flex items-center gap-2"
          >
            <MapPin className="w-4 h-4" />
            <span>Check In (Internship GPS)</span>
          </button>
        </div>
      </div>

      {/* Today's Dual Attendance Status Card (Rule 2 & 41) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Box 1: Internship Attendance Status */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-blue-50 text-blue-800 border border-blue-200">
              Internship Attendance Today
            </span>
            <StatusBadge
              status={todayInternship?.status || 'NOT_YET'}
              type="attendance"
              label={todayInternship ? todayInternship.status : 'Pending Check-In'}
            />
          </div>

          <div className="text-xs space-y-1">
            <p className="font-bold text-slate-900 text-sm">
              {placement ? placement.host_name : 'No Placement Assigned'}
            </p>
            {todayInternship ? (
              <div className="space-y-1 text-slate-600">
                <p className="font-mono text-emerald-700 font-semibold">
                  ✓ Checked In at {todayInternship.check_in_time}
                </p>
                {todayInternship.check_out_time ? (
                  <p className="font-mono text-slate-700">Checked Out at {todayInternship.check_out_time}</p>
                ) : (
                  <button
                    onClick={() => handleCheckOut(todayInternship.attendance_id)}
                    className="mt-2 text-xs px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 font-semibold text-slate-700 transition"
                  >
                    Check Out for Today
                  </button>
                )}
              </div>
            ) : (
              <p className="text-slate-400 italic">No check-in recorded for today yet.</p>
            )}
          </div>
        </div>

        {/* Box 2: School Daily Attendance Status */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200">
              School Daily Activity Today
            </span>
            <StatusBadge
              status={todaySchool?.status || 'NOT_YET'}
              type="attendance"
              label={todaySchool ? todaySchool.status : 'Pending Check-In'}
            />
          </div>

          <div className="text-xs space-y-1">
            <p className="font-bold text-slate-900 text-sm">School Daily Activity 2026/2027</p>
            {todaySchool ? (
              <div className="space-y-1 text-slate-600">
                <p className="font-mono text-emerald-700 font-semibold">
                  ✓ Satisfied ({todaySchool.check_in_time})
                </p>
                {todaySchool.source_attendance_id && (
                  <div className="p-2 rounded-lg bg-emerald-50 text-emerald-800 text-[11px] flex items-center gap-1.5 font-medium border border-emerald-200">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                    <span>Auto-linked via verified internship attendance (Rule 2).</span>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-slate-400 italic">
                Will be automatically satisfied upon completing your internship check-in.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Complete Historical Attendance Log */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
          Complete Attendance History Log
        </h3>
        <AttendanceHistoryTable records={myAttendance} />
      </div>

      {/* Modal */}
      <AttendanceCheckInModal
        isOpen={isCheckInOpen}
        onClose={() => setIsCheckInOpen(false)}
        defaultContext={activeCheckInContext}
      />
    </div>
  );
};
