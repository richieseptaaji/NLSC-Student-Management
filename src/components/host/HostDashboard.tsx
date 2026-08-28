import React from 'react';
import {
  Users,
  CheckCircle2,
  CalendarCheck,
  Award,
  Clock,
  Sparkles,
  ArrowRight,
  Building2,
  AlertTriangle,
  RotateCcw,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../common/StatusBadge';

interface HostDashboardProps {
  onNavigateTab: (tabId: string) => void;
}

export const HostDashboard: React.FC<HostDashboardProps> = ({ onNavigateTab }) => {
  const { currentUser, placements, dailyActivities, attendance, evaluations } = useApp();

  // Find placements supervised by current host
  const myPlacements = placements.filter(
    (p) => p.host_supervisor_id === currentUser.id || p.host_id === currentUser.hostId
  );
  const myInternIds = myPlacements.map((p) => p.student_id);

  // Daily activities from intern cohort
  const myInternActivities = dailyActivities.filter((a) => myInternIds.includes(a.student_id));
  const pendingApprovals = myInternActivities.filter((a) => a.status === 'SUBMITTED');

  // Attendance
  const myInternAttendance = attendance.filter(
    (a) => myInternIds.includes(a.student_id) && a.attendance_context === 'INTERNSHIP'
  );

  const todayStr = new Date().toISOString().slice(0, 10);
  const todayPresent = myInternAttendance.filter((a) => a.date === todayStr);

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="rounded-3xl bg-linear-to-r from-slate-900 via-teal-950 to-slate-900 text-white p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-semibold text-teal-200 border border-white/15">
              <Building2 className="w-3.5 h-3.5" />
              <span>Industry Host Workplace Portal</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
              WELCOME, {currentUser.name.toUpperCase()}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              Host Partner: {myPlacements[0]?.host_name || 'Apex Innovation Labs'} • Supervising {myPlacements.length} student intern placements
            </p>
          </div>

          <button
            onClick={() => onNavigateTab('approvals')}
            className="px-5 py-3 rounded-2xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs shadow-lg transition flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Review Pending Daily Logs ({pendingApprovals.length})</span>
          </button>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div
          onClick={() => onNavigateTab('interns')}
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
            <span className="text-xs text-slate-500 font-semibold">Active</span>
          </div>
        </div>

        {/* Metric 2 */}
        <div
          onClick={() => onNavigateTab('approvals')}
          className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs hover:border-amber-300 hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 group-hover:text-amber-600">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Pending Log Approvals</span>
            <div className="p-2 rounded-xl bg-slate-50 group-hover:bg-amber-50">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black text-amber-600">{pendingApprovals.length}</span>
            <span className="text-xs text-slate-500 font-semibold">Awaiting Review</span>
          </div>
        </div>

        {/* Metric 3 */}
        <div
          onClick={() => onNavigateTab('attendance')}
          className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs hover:border-teal-300 hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 group-hover:text-teal-600">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Today's Attendance</span>
            <div className="p-2 rounded-xl bg-slate-50 group-hover:bg-teal-50">
              <CalendarCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900">{todayPresent.length}</span>
            <span className="text-xs text-slate-500 font-semibold">/ {myPlacements.length} Checked In</span>
          </div>
        </div>

        {/* Metric 4 */}
        <div
          onClick={() => onNavigateTab('feedback')}
          className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs hover:border-emerald-300 hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 group-hover:text-emerald-600">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Evaluations</span>
            <div className="p-2 rounded-xl bg-slate-50 group-hover:bg-emerald-50">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900">
              {evaluations.filter((e) => myInternIds.includes(e.student_id)).length}
            </span>
            <span className="text-xs text-slate-500 font-semibold">Weekly Reviews</span>
          </div>
        </div>
      </div>

      {/* Pending Daily Approvals Queue */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
            Pending Daily Activity Approvals ({pendingApprovals.length})
          </h3>
          <button
            onClick={() => onNavigateTab('approvals')}
            className="text-xs text-teal-700 font-bold hover:underline"
          >
            Open Approvals Desk
          </button>
        </div>

        {pendingApprovals.length > 0 ? (
          <div className="space-y-3">
            {pendingApprovals.map((act) => (
              <div
                key={act.activity_id}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">{act.student_name}</span>
                    <span className="text-slate-400">• {act.date}</span>
                    <StatusBadge status={act.status} type="activity" />
                  </div>
                  <p className="text-slate-600 line-clamp-1">{act.what_did_you_do}</p>
                </div>

                <button
                  onClick={() => onNavigateTab('approvals')}
                  className="px-3.5 py-1.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs shadow-2xs whitespace-nowrap self-start sm:self-auto"
                >
                  Review & Approve
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-400 italic text-center py-6">
            All daily activity submissions have been reviewed and approved!
          </p>
        )}
      </div>
    </div>
  );
};
