import React from 'react';
import { useApp } from '../../context/AppContext';
import { AttendanceHistoryTable } from '../attendance/AttendanceHistoryTable';

export const TeacherAttendanceView: React.FC = () => {
  const { currentUser, placements, attendance } = useApp();

  const myPlacements = placements.filter((p) => p.teacher_mentor_id === currentUser.id);
  const myStudentIds = myPlacements.map((p) => p.student_id);

  const myStudentsAttendance = attendance.filter((a) => myStudentIds.includes(a.student_id));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-black text-slate-900 tracking-tight">Student Attendance Monitoring</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Live GPS check-ins and automatic school daily records for your {myPlacements.length} assigned students.
        </p>
      </div>

      <AttendanceHistoryTable records={myStudentsAttendance} showStudentName={true} />
    </div>
  );
};
