import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { AttendanceHistoryTable } from '../attendance/AttendanceHistoryTable';
import { AdminAttendanceView } from '../admin/AdminAttendanceView';
import { Users, Building2 } from 'lucide-react';

export const TeacherAttendanceView: React.FC = () => {
  const { currentUser, placements, attendance } = useApp();

  // If user is super admin, principal, or CSI, render the full institutional AdminAttendanceView
  if (
    currentUser.role === 'SUPER_ADMIN' ||
    currentUser.role === 'PRINCIPAL' ||
    currentUser.role === 'CSI'
  ) {
    return <AdminAttendanceView />;
  }

  const myPlacements = placements.filter((p) => p.teacher_mentor_id === currentUser.id);
  const myStudentIds = myPlacements.map((p) => p.student_id);

  const [scope, setScope] = useState<'MY_STUDENTS' | 'ALL_STUDENTS'>(
    myStudentIds.length > 0 ? 'MY_STUDENTS' : 'ALL_STUDENTS'
  );

  const displayRecords =
    scope === 'MY_STUDENTS' && myStudentIds.length > 0
      ? attendance.filter((a) => myStudentIds.includes(a.student_id))
      : attendance;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight">Monitoring Presensi Siswa</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Presensi GPS akurat dan foto kehadiran siswa sekolah & prakerin di mitra industri.
          </p>
        </div>

        <div className="flex rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setScope('MY_STUDENTS')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition cursor-pointer flex items-center gap-1.5 ${
              scope === 'MY_STUDENTS'
                ? 'bg-white text-teal-800 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Siswa Bimbingan ({myStudentIds.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setScope('ALL_STUDENTS')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition cursor-pointer flex items-center gap-1.5 ${
              scope === 'ALL_STUDENTS'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>Semua Siswa Sekolah ({attendance.length})</span>
          </button>
        </div>
      </div>

      <AttendanceHistoryTable records={displayRecords} showStudentName={true} />
    </div>
  );
};
