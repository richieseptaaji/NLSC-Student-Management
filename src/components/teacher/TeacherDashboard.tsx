import React, { useState } from 'react';
import {
  Users,
  CalendarCheck,
  MapPin,
  FileText,
  AlertCircle,
  Clock,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Building2,
  Download,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../common/StatusBadge';
import { exportStudentAttendanceToExcel } from '../../utils/export';

interface TeacherDashboardProps {
  onNavigateTab: (tabId: string) => void;
}

export const TeacherDashboard: React.FC<TeacherDashboardProps> = ({ onNavigateTab }) => {
  const {
    currentUser,
    placements,
    attendance,
    visitAssignments,
    dailyActivities,
    finalReports,
    incidents,
  } = useApp();

  // Teacher's assigned placements
  const myPlacements = placements.filter((p) => p.teacher_mentor_id === currentUser.id);
  const myStudentIds = myPlacements.map((p) => p.student_id);

  // Filter records belonging to teacher's students
  const myStudentsAttendance = attendance.filter((a) => myStudentIds.includes(a.student_id));
  const myVisits = visitAssignments.filter((v) => v.teacher_id === currentUser.id);
  const pendingVisits = myVisits.filter((v) => v.status === 'PENDING');
  const completedVisits = myVisits.filter((v) => v.status === 'COMPLETED');

  const myStudentsActivities = dailyActivities.filter((a) => myStudentIds.includes(a.student_id));
  const myStudentsReports = finalReports.filter((r) => myStudentIds.includes(r.student_id));

  const myIncidents = incidents.filter(
    (i) => (i.student_id && myStudentIds.includes(i.student_id)) || i.assigned_handler_id === currentUser.id
  );

  const todayStr = new Date().toISOString().slice(0, 10);
  const todayAttendance = myStudentsAttendance.filter((a) => a.date === todayStr);

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="rounded-3xl bg-linear-to-r from-teal-900 via-slate-900 to-slate-950 text-white p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-semibold text-teal-200 border border-white/15">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Teacher Academic Mentorship Center</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
              WELCOME, {currentUser.name.toUpperCase()}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              Department: {currentUser.departmentOrGrade || 'Computer Science & Engineering'} • Supervising {myPlacements.length} active intern placements
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => onNavigateTab('lms')}
              className="px-4 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/20 transition flex items-center gap-1.5 cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5 text-teal-300" />
              <span>Kelola LMS</span>
            </button>
            <button
              onClick={() => onNavigateTab('arrival-slips')}
              className="px-4 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/20 transition flex items-center gap-1.5 cursor-pointer"
            >
              <Clock className="w-3.5 h-3.5 text-amber-300" />
              <span>Arrival Slips</span>
            </button>
            {(currentUser.isMentor || myVisits.length > 0) && (
              <button
                onClick={() => onNavigateTab('visits')}
                className="px-5 py-2.5 rounded-2xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs shadow-lg transition flex items-center gap-2 cursor-pointer"
              >
                <MapPin className="w-4 h-4" />
                <span>Log Workplace Visit</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div
          onClick={() => onNavigateTab('students')}
          className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs hover:border-teal-300 hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 group-hover:text-teal-600">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Assigned Interns</span>
            <div className="p-2 rounded-xl bg-slate-50 group-hover:bg-teal-50">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900">{myPlacements.length}</span>
            <span className="text-xs text-slate-500 font-semibold">Active Students</span>
          </div>
        </div>

        {/* Metric 2 */}
        <div
          onClick={() => onNavigateTab('attendance')}
          className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs hover:border-teal-300 hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 group-hover:text-teal-600">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Today's Check-ins</span>
            <div className="p-2 rounded-xl bg-slate-50 group-hover:bg-teal-50">
              <CalendarCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900">{todayAttendance.length}</span>
            <span className="text-xs text-slate-500 font-semibold">/ {myPlacements.length} Present</span>
          </div>
        </div>

        {/* Metric 3 */}
        <div
          onClick={() => onNavigateTab('visits')}
          className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs hover:border-teal-300 hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 group-hover:text-teal-600">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Workplace Visits</span>
            <div className="p-2 rounded-xl bg-slate-50 group-hover:bg-teal-50">
              <MapPin className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900">{completedVisits.length}</span>
            <span className="text-xs text-slate-500 font-semibold">/ {myVisits.length} Completed</span>
          </div>
        </div>

        {/* Metric 4 */}
        <div
          onClick={() => onNavigateTab('incidents')}
          className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs hover:border-rose-300 hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 group-hover:text-rose-600">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Student Incidents</span>
            <div className="p-2 rounded-xl bg-slate-50 group-hover:bg-rose-50">
              <AlertCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900">{myIncidents.length}</span>
            <span className="text-xs text-slate-500 font-semibold">Tracked</span>
          </div>
        </div>
      </div>

      {/* Assigned Interns Quick Status Grid */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
            Assigned Student Interns ({myPlacements.length})
          </h3>
          <button
            onClick={() => onNavigateTab('students')}
            className="text-xs text-teal-700 font-bold hover:underline flex items-center gap-1"
          >
            <span>View Full Roster</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {myPlacements.map((plc) => {
            const studentAtt = myStudentsAttendance.filter((a) => a.student_id === plc.student_id);
            const studentActs = myStudentsActivities.filter((a) => a.student_id === plc.student_id);

            return (
              <div
                key={plc.placement_id}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:border-teal-300 transition space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="font-bold text-slate-900 text-xs">{plc.student_name}</h4>
                    <p className="text-[11px] text-slate-500">{plc.position}</p>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                    {plc.host_name}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px] pt-1 border-t border-slate-200/60">
                  <div>
                    <span className="text-slate-400">Total Check-ins</span>
                    <p className="font-bold text-slate-800">{studentAtt.length} days</p>
                  </div>
                  <div>
                    <span className="text-slate-400">Daily Logs</span>
                    <p className="font-bold text-slate-800">{studentActs.length} logs</p>
                  </div>
                </div>

                <div className="text-[11px] text-slate-500 pt-1">
                  Supervisor: <strong className="text-slate-700">{plc.host_supervisor_name}</strong>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Workplace Visits Pending */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
            Workplace Monitoring Visits ({myVisits.length})
          </h3>
          <button
            onClick={() => onNavigateTab('visits')}
            className="text-xs text-teal-700 font-bold hover:underline"
          >
            Manage Visits
          </button>
        </div>

        {myVisits.length > 0 ? (
          <div className="space-y-3">
            {myVisits.map((visit) => (
              <div
                key={visit.assignment_id}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">{visit.host_name}</span>
                    <StatusBadge status={visit.status} type="visit" />
                  </div>
                  <p className="text-slate-600">
                    Student: <strong>{visit.student_name}</strong> • Scheduled Date: {visit.scheduled_date || 'TBD'}
                  </p>
                  {visit.visit_notes && (
                    <p className="text-[11px] text-slate-500 italic">Notes: "{visit.visit_notes}"</p>
                  )}
                </div>

                <button
                  onClick={() => onNavigateTab('visits')}
                  className="px-3.5 py-1.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs shadow-2xs whitespace-nowrap self-start sm:self-auto"
                >
                  {visit.status === 'COMPLETED' ? 'View Visit Report' : 'Execute Workplace Visit'}
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-400 italic text-center py-4">No visits scheduled.</p>
        )}
      </div>
    </div>
  );
};
