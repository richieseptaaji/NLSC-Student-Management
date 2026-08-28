import React from 'react';
import { useApp } from '../../context/AppContext';
import { AttendanceHistoryTable } from '../attendance/AttendanceHistoryTable';

export const HostAttendanceView: React.FC = () => {
  const { currentUser, placements, attendance } = useApp();

  const myPlacements = placements.filter(
    (p) => p.host_supervisor_id === currentUser.id || p.host_id === currentUser.hostId
  );
  const myInternIds = myPlacements.map((p) => p.student_id);

  const myInternAttendance = attendance.filter((a) => myInternIds.includes(a.student_id));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-black text-slate-900 tracking-tight">Intern Workplace Attendance</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Audited GPS & photographic check-in records for your workplace interns.
        </p>
      </div>

      <AttendanceHistoryTable records={myInternAttendance} showStudentName={true} />
    </div>
  );
};
