import React from 'react';
import {
  Sparkles,
  Layers,
  Users,
  Building2,
  CalendarCheck,
  AlertCircle,
  BarChart3,
  Download,
  ArrowRight,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { exportMultiSheetAuditReport } from '../../utils/export';

interface PrincipalDashboardProps {
  onNavigateTab: (tabId: string) => void;
}

export const PrincipalDashboard: React.FC<PrincipalDashboardProps> = ({ onNavigateTab }) => {
  const {
    currentUser,
    programs,
    placements,
    locations,
    attendance,
    incidents,
    dailyActivities,
    visitAssignments,
    users,
  } = useApp();

  const totalPrograms = programs.length;
  const totalStudents = placements.length;
  const totalHosts = locations.filter((l) => l.host_id !== 'host-school').length;
  const openIncidents = incidents.filter((i) => i.status !== 'CLOSED');

  const handleExport = () => {
    exportMultiSheetAuditReport({
      placements,
      attendance,
      incidents,
      visitAssignments,
      dailyActivities,
      programs,
      users,
    });
  };

  return (
    <div className="space-y-6">
      {/* Executive Banner */}
      <div className="rounded-3xl bg-linear-to-r from-slate-900 via-teal-950 to-slate-950 text-white p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-semibold text-teal-200 border border-white/15">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Principal Executive Suite</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
              EXECUTIVE SCHOOL OVERSIGHT
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              St. Lawrence Vocational Academy • Real-time operational intelligence across all academic and workplace programs.
            </p>
          </div>

          <button
            onClick={handleExport}
            className="px-5 py-3 rounded-2xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs shadow-lg transition flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>Download Executive Board Report</span>
          </button>
        </div>
      </div>

      {/* Strategic Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          onClick={() => onNavigateTab('monitoring')}
          className="p-5 bg-white rounded-2xl border border-slate-200 shadow-2xs hover:border-teal-300 hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 group-hover:text-teal-600">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Active Programs</span>
            <div className="p-2 rounded-xl bg-slate-50 group-hover:bg-teal-50">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900">{totalPrograms}</span>
            <span className="text-xs text-slate-500 font-semibold">Configured</span>
          </div>
        </div>

        <div
          onClick={() => onNavigateTab('hosts')}
          className="p-5 bg-white rounded-2xl border border-slate-200 shadow-2xs hover:border-teal-300 hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 group-hover:text-teal-600">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Host Network</span>
            <div className="p-2 rounded-xl bg-slate-50 group-hover:bg-teal-50">
              <Building2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900">{totalHosts}</span>
            <span className="text-xs text-emerald-600 font-bold">Partners Active</span>
          </div>
        </div>

        <div
          onClick={() => onNavigateTab('attendance')}
          className="p-5 bg-white rounded-2xl border border-slate-200 shadow-2xs hover:border-teal-300 hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 group-hover:text-teal-600">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Student Interns</span>
            <div className="p-2 rounded-xl bg-slate-50 group-hover:bg-teal-50">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900">{totalStudents}</span>
            <span className="text-xs text-teal-700 font-bold">100% Deployed</span>
          </div>
        </div>

        <div
          onClick={() => onNavigateTab('incidents')}
          className="p-5 bg-white rounded-2xl border border-slate-200 shadow-2xs hover:border-rose-300 hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 group-hover:text-rose-600">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Safety Status</span>
            <div className="p-2 rounded-xl bg-slate-50 group-hover:bg-rose-50">
              <AlertCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black text-rose-600">{openIncidents.length}</span>
            <span className="text-xs text-slate-500 font-semibold">Active Escalations</span>
          </div>
        </div>
      </div>

      {/* Program Summary Grid */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
            Academic & Vocational Programs
          </h3>
          <button
            onClick={() => onNavigateTab('monitoring')}
            className="text-xs text-teal-700 font-bold hover:underline flex items-center gap-1"
          >
            <span>View Detailed Oversight</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {programs.map((prog, idx) => (
            <div
              key={`${prog.program_id}-${idx}`}
              className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-100 text-teal-900 uppercase">
                    {prog.program_type}
                  </span>
                  <h4 className="font-bold text-slate-900 text-sm mt-1">{prog.program_name}</h4>
                  <p className="text-xs text-slate-500">{prog.description}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs pt-1 border-t border-slate-200/60">
                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-bold">Schedule</span>
                  <p className="font-semibold text-slate-800">{(prog.active_days || (prog as any).schedule_days || []).join(', ') || 'Mon - Fri'}</p>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-bold">Radius Limit</span>
                  <p className="font-semibold text-slate-800">{prog.radius_limit} meters</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
