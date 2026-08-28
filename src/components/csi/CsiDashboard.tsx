import React from 'react';
import {
  Users,
  Building2,
  CalendarCheck,
  AlertCircle,
  MapPin,
  FileText,
  Sparkles,
  ArrowRight,
  TrendingUp,
  Download,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../common/StatusBadge';
import { exportMultiSheetAuditReport } from '../../utils/export';

interface CsiDashboardProps {
  onNavigateTab: (tabId: string) => void;
}

export const CsiDashboard: React.FC<CsiDashboardProps> = ({ onNavigateTab }) => {
  const {
    currentUser,
    placements,
    locations,
    attendance,
    incidents,
    visitAssignments,
    dailyActivities,
    programs,
    users,
  } = useApp();

  const totalStudents = placements.length;
  const totalHosts = locations.filter((l) => l.host_id !== 'host-school').length;
  const openIncidents = incidents.filter((i) => i.status !== 'CLOSED');
  const emergencyIncidents = incidents.filter((i) => i.severity === 'EMERGENCY' || i.severity === 'HIGH');

  const todayStr = new Date().toISOString().slice(0, 10);
  const todayAttendance = attendance.filter((a) => a.date === todayStr);

  const handleQuickExport = () => {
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
      {/* Banner */}
      <div className="rounded-3xl bg-linear-to-r from-teal-900 via-slate-900 to-indigo-950 text-white p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-semibold text-teal-200 border border-white/15">
              <Sparkles className="w-3.5 h-3.5" />
              <span>CSI Central Operations Command</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
              COMMUNITY & INTERNSHIP OVERSIGHT
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              Logged in as {currentUser.name} • Monitoring {totalStudents} active student placements across {totalHosts} host partner facilities.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={handleQuickExport}
              className="px-4 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/20 transition flex items-center gap-1.5"
            >
              <Download className="w-4 h-4" />
              <span>Master Excel Export</span>
            </button>
            <button
              onClick={() => onNavigateTab('incidents')}
              className="px-4 py-2.5 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-md transition flex items-center gap-1.5"
            >
              <AlertCircle className="w-4 h-4" />
              <span>Incident Command ({openIncidents.length})</span>
            </button>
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
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Interns</span>
            <div className="p-2 rounded-xl bg-slate-50 group-hover:bg-teal-50">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900">{totalStudents}</span>
            <span className="text-xs text-emerald-600 font-bold">100% Placed</span>
          </div>
        </div>

        {/* Metric 2 */}
        <div
          onClick={() => onNavigateTab('hosts')}
          className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs hover:border-teal-300 hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 group-hover:text-teal-600">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Partner Hosts</span>
            <div className="p-2 rounded-xl bg-slate-50 group-hover:bg-teal-50">
              <Building2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900">{totalHosts}</span>
            <span className="text-xs text-slate-500 font-semibold">Active Locations</span>
          </div>
        </div>

        {/* Metric 3 */}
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
            <span className="text-xs text-slate-500 font-semibold">Verified Logs</span>
          </div>
        </div>

        {/* Metric 4 */}
        <div
          onClick={() => onNavigateTab('incidents')}
          className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs hover:border-rose-300 hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 group-hover:text-rose-600">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Active Incidents</span>
            <div className="p-2 rounded-xl bg-slate-50 group-hover:bg-rose-50">
              <AlertCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black text-rose-600">{openIncidents.length}</span>
            <span className="text-xs text-rose-700 font-semibold font-mono">
              ({emergencyIncidents.length} High/Emerg)
            </span>
          </div>
        </div>
      </div>

      {/* Live System Activity Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Box 1: Open Incidents Triage */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
              High Priority Incidents ({emergencyIncidents.length})
            </h3>
            <button
              onClick={() => onNavigateTab('incidents')}
              className="text-xs text-teal-700 font-bold hover:underline"
            >
              Command Center →
            </button>
          </div>

          {openIncidents.length > 0 ? (
            <div className="space-y-3">
              {openIncidents.slice(0, 3).map((inc) => (
                <div
                  key={inc.incident_id}
                  className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <StatusBadge status={inc.severity} type="severity" />
                      <StatusBadge status={inc.status} type="incident" />
                    </div>
                    <span className="text-slate-400 text-[11px]">{inc.date}</span>
                  </div>
                  <h4 className="font-bold text-slate-900">{inc.title}</h4>
                  <p className="text-slate-600 line-clamp-1">{inc.description}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400 italic text-center py-6">All incident reports closed.</p>
          )}
        </div>

        {/* Box 2: Host Network Density */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
              Host Distribution & Radius Limits
            </h3>
            <button
              onClick={() => onNavigateTab('hosts')}
              className="text-xs text-teal-700 font-bold hover:underline"
            >
              View Directory →
            </button>
          </div>

          <div className="space-y-2.5">
            {locations.filter((l) => l.host_id !== 'host-school').slice(0, 4).map((loc) => {
              const placed = placements.filter((p) => p.host_id === loc.host_id).length;
              return (
                <div
                  key={loc.location_id}
                  className="p-3 rounded-xl border border-slate-100 bg-slate-50/50 flex items-center justify-between text-xs"
                >
                  <div className="space-y-0.5">
                    <p className="font-bold text-slate-900">{loc.host_name}</p>
                    <p className="text-[11px] text-slate-500">{loc.address}</p>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-teal-800">{placed} Interns</span>
                    <p className="text-[10px] text-slate-400">Radius: {loc.radius_meters}m</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
