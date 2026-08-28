import React from 'react';
import { Download, FileSpreadsheet, FileText, CheckCircle2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { exportStudentAttendanceToExcel, exportToCSV } from '../../utils/export';

export const TeacherExportView: React.FC = () => {
  const { currentUser, placements, attendance, dailyActivities, visitAssignments } = useApp();

  const myPlacements = placements.filter((p) => p.teacher_mentor_id === currentUser.id);
  const myStudentIds = myPlacements.map((p) => p.student_id);

  const myStudentsAttendance = attendance.filter((a) => myStudentIds.includes(a.student_id));
  const myStudentsLogs = dailyActivities.filter((a) => myStudentIds.includes(a.student_id));
  const myVisits = visitAssignments.filter((v) => v.teacher_id === currentUser.id);

  const handleExportAttendanceXLSX = () => {
    exportStudentAttendanceToExcel(myStudentsAttendance, `Teacher_${currentUser.name.replace(/\s+/g, '_')}_Attendance`);
  };

  const handleExportLogsCSV = () => {
    const csvData = myStudentsLogs.map((log) => ({
      'Activity ID': log.activity_id,
      'Student Name': log.student_name,
      'Date': log.date,
      'Status': log.status,
      'Tasks Done': log.what_did_you_do,
      'Learnings': log.what_did_you_learn,
      'Challenges': log.challenge_faced || '',
      'Supervisor Comment': log.supervisor_comment || '',
    }));
    exportToCSV(csvData, `Teacher_${currentUser.name.replace(/\s+/g, '_')}_DailyLogs`);
  };

  const handleExportVisitsCSV = () => {
    const csvData = myVisits.map((v) => ({
      'Assignment ID': v.assignment_id,
      'Host Name': v.host_name,
      'Student Name': v.student_name,
      'Status': v.status,
      'Scheduled Date': v.scheduled_date || '',
      'Completed Date': v.completed_at || '',
      'Visit Notes': v.visit_notes || '',
      'Host Feedback': v.host_feedback || '',
    }));
    exportToCSV(csvData, `Teacher_${currentUser.name.replace(/\s+/g, '_')}_Visits`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-black text-slate-900 tracking-tight">Mentorship Data Export</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Generate multi-format Excel spreadsheets and CSV reports for your assigned student cohort.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Export 1 */}
        <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-4 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="p-3 rounded-xl bg-emerald-50 text-emerald-700 w-fit">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-sm text-slate-900">Student Attendance Ledger</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Complete multi-sheet formatted Excel workbook containing daily timestamps, GPS distances, and auto-linked records.
            </p>
            <p className="text-[11px] font-bold text-slate-400">{myStudentsAttendance.length} records ready</p>
          </div>

          <button
            onClick={handleExportAttendanceXLSX}
            className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl text-xs shadow-xs transition flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>Export Excel (.xlsx)</span>
          </button>
        </div>

        {/* Export 2 */}
        <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-4 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="p-3 rounded-xl bg-blue-50 text-blue-700 w-fit">
              <FileText className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-sm text-slate-900">Daily Activity Logbooks</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              CSV compilation of 4 structured question responses, approval statuses, and supervisor review remarks.
            </p>
            <p className="text-[11px] font-bold text-slate-400">{myStudentsLogs.length} logs ready</p>
          </div>

          <button
            onClick={handleExportLogsCSV}
            className="w-full py-2.5 bg-blue-700 hover:bg-blue-800 text-white font-bold rounded-xl text-xs shadow-xs transition flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV (.csv)</span>
          </button>
        </div>

        {/* Export 3 */}
        <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-4 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="p-3 rounded-xl bg-purple-50 text-purple-700 w-fit">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-sm text-slate-900">Workplace Monitoring Visits</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Full documentation of on-site monitoring visits, verified coordinates, observation findings, and host notes.
            </p>
            <p className="text-[11px] font-bold text-slate-400">{myVisits.length} visits on record</p>
          </div>

          <button
            onClick={handleExportVisitsCSV}
            className="w-full py-2.5 bg-purple-700 hover:bg-purple-800 text-white font-bold rounded-xl text-xs shadow-xs transition flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV (.csv)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
