import React from 'react';
import {
  Layers,
  Briefcase,
  MapPin,
  Users,
  Settings,
  Shield,
  Palette,
  Download,
  Sparkles,
  ArrowRight,
  Database,
  RotateCcw,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { exportMultiSheetAuditReport } from '../../utils/export';

interface AdminDashboardProps {
  onNavigateTab: (tabId: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onNavigateTab }) => {
  const {
    currentUser,
    programs,
    placements,
    locations,
    users,
    attendance,
    incidents,
    dailyActivities,
    visitAssignments,
    auditLogs,
    resetToDemoState,
  } = useApp();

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
      {/* Banner */}
      <div className="rounded-3xl bg-linear-to-r from-slate-900 via-teal-950 to-slate-950 text-white p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-semibold text-teal-200 border border-white/15">
              <Shield className="w-3.5 h-3.5" />
              <span>Super Administrator System Engine</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
              MASTER CONFIGURATION CENTER
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              Manage Program Rules, Placement Engines, GPS Geofences, User RBAC Directories, and School White-Label Branding.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={handleExport}
              className="px-4 py-2.5 rounded-2xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs shadow-md transition flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Export Master Audit (.xlsx)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Engine Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          onClick={() => onNavigateTab('programs')}
          className="p-5 bg-white rounded-2xl border border-slate-200 shadow-2xs hover:border-teal-300 hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 group-hover:text-teal-600">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Program Engine</span>
            <div className="p-2 rounded-xl bg-slate-50 group-hover:bg-teal-50">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900">{programs.length}</span>
            <span className="text-xs text-slate-500 font-semibold">Active Programs</span>
          </div>
        </div>

        <div
          onClick={() => onNavigateTab('placements')}
          className="p-5 bg-white rounded-2xl border border-slate-200 shadow-2xs hover:border-teal-300 hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 group-hover:text-teal-600">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Placements</span>
            <div className="p-2 rounded-xl bg-slate-50 group-hover:bg-teal-50">
              <Briefcase className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900">{placements.length}</span>
            <span className="text-xs text-emerald-600 font-bold">100% Deployed</span>
          </div>
        </div>

        <div
          onClick={() => onNavigateTab('locations')}
          className="p-5 bg-white rounded-2xl border border-slate-200 shadow-2xs hover:border-teal-300 hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 group-hover:text-teal-600">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Host Geofences</span>
            <div className="p-2 rounded-xl bg-slate-50 group-hover:bg-teal-50">
              <MapPin className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900">{locations.length}</span>
            <span className="text-xs text-slate-500 font-semibold">Configured</span>
          </div>
        </div>

        <div
          onClick={() => onNavigateTab('users')}
          className="p-5 bg-white rounded-2xl border border-slate-200 shadow-2xs hover:border-teal-300 hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 group-hover:text-teal-600">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">User Directory</span>
            <div className="p-2 rounded-xl bg-slate-50 group-hover:bg-teal-50">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900">{users.length}</span>
            <span className="text-xs text-slate-500 font-semibold">Across 6 Roles</span>
          </div>
        </div>
      </div>

      {/* Quick Access Control Panels */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div
          onClick={() => onNavigateTab('programs')}
          className="p-6 bg-white rounded-2xl border border-slate-200 hover:border-teal-300 hover:shadow-md transition cursor-pointer space-y-3"
        >
          <div className="p-3 rounded-xl bg-teal-50 text-teal-700 w-fit">
            <Layers className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-sm text-slate-900">Program Engine Rules</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Configure flexible program constraints, GPS radius requirements, photo verification, and linked attendance triggers.
          </p>
          <span className="text-xs font-bold text-teal-700 flex items-center gap-1">
            Configure Programs →
          </span>
        </div>

        <div
          onClick={() => onNavigateTab('placements')}
          className="p-6 bg-white rounded-2xl border border-slate-200 hover:border-teal-300 hover:shadow-md transition cursor-pointer space-y-3"
        >
          <div className="p-3 rounded-xl bg-blue-50 text-blue-700 w-fit">
            <Briefcase className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-sm text-slate-900">Placement Engine</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Assign students to industry host partners, assign academic teacher mentors, and define working day schedules.
          </p>
          <span className="text-xs font-bold text-blue-700 flex items-center gap-1">
            Manage Placements →
          </span>
        </div>

        <div
          onClick={() => onNavigateTab('branding')}
          className="p-6 bg-white rounded-2xl border border-slate-200 hover:border-teal-300 hover:shadow-md transition cursor-pointer space-y-3"
        >
          <div className="p-3 rounded-xl bg-purple-50 text-purple-700 w-fit">
            <Palette className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-sm text-slate-900">School Branding & White-Label</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Customize school name, portal logos, primary branding theme, and academic year configurations.
          </p>
          <span className="text-xs font-bold text-purple-700 flex items-center gap-1">
            Edit Branding →
          </span>
        </div>
      </div>
    </div>
  );
};
