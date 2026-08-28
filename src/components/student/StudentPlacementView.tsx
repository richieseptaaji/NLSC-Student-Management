import React from 'react';
import {
  Briefcase,
  Building2,
  MapPin,
  Calendar,
  User,
  Mail,
  Phone,
  Clock,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../common/StatusBadge';
import { formatDistance } from '../../utils/geo';

export const StudentPlacementView: React.FC = () => {
  const { currentUser, placements, locations, programs } = useApp();

  const placement = placements.find(
    (p) => p.student_id === currentUser.id && p.status === 'ACTIVE'
  );

  const hostLocation = locations.find((l) => l.host_id === placement?.host_id);
  const program = programs.find((p) => p.program_id === placement?.program_id);

  if (!placement) {
    return (
      <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 text-slate-400 space-y-3">
        <Briefcase className="w-12 h-12 mx-auto opacity-40 text-slate-300" />
        <h4 className="font-bold text-slate-700 text-sm">No Active Internship Placement</h4>
        <p className="text-xs text-slate-500 max-w-md mx-auto">
          You currently have no active placement registered. Placements are managed exclusively by your School Administrator.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight">Internship Placement Details</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Official industry partner assignment, mentor contacts, and workplace coordinates.
          </p>
        </div>

        <StatusBadge status={placement.status} type="program" />
      </div>

      {/* Main Placement Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-teal-50 text-teal-700">
              <Building2 className="w-7 h-7" />
            </div>
            <div>
              <span className="text-[10px] font-bold tracking-wider px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 uppercase">
                {placement.position}
              </span>
              <h3 className="text-lg font-black text-slate-900 mt-1">{placement.host_name}</h3>
              <p className="text-xs text-slate-500">{placement.program_name}</p>
            </div>
          </div>

          <div className="text-left sm:text-right text-xs">
            <p className="text-slate-400 font-bold uppercase text-[10px]">Internship Duration</p>
            <p className="font-bold text-slate-800 mt-0.5">
              {placement.start_date} to {placement.end_date}
            </p>
            <p className="text-slate-500 text-[11px]">Working Days: {placement.working_days?.join(', ') || 'Monday - Friday'}</p>
          </div>
        </div>

        {/* 3 Pillars Grid: Workplace Location, Host Supervisor, Teacher Mentor */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          {/* Pillar 1: Location */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
            <div className="flex items-center gap-2 text-slate-700 font-bold text-xs uppercase tracking-wider">
              <MapPin className="w-4 h-4 text-teal-600" />
              <span>Workplace Geolocation</span>
            </div>
            <div className="space-y-1 text-slate-600">
              <p className="font-bold text-slate-900">{hostLocation?.location_name || 'Assigned Office'}</p>
              <p className="text-[11px] leading-relaxed">{hostLocation?.address || placement.host_address}</p>
              <div className="pt-2 text-[11px] font-mono text-slate-500">
                Lat: {hostLocation?.latitude.toFixed(4)}, Lng: {hostLocation?.longitude.toFixed(4)}
              </div>
              <div className="p-2 rounded-lg bg-teal-50 border border-teal-200 text-teal-800 text-[11px] font-semibold mt-2">
                Allowed Radius: {formatDistance(hostLocation?.radius_meters || 1000)}
              </div>
            </div>
          </div>

          {/* Pillar 2: Host Supervisor */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
            <div className="flex items-center gap-2 text-slate-700 font-bold text-xs uppercase tracking-wider">
              <User className="w-4 h-4 text-amber-600" />
              <span>Host Supervisor</span>
            </div>
            <div className="space-y-1.5 text-slate-600">
              <p className="font-bold text-slate-900">{placement.host_supervisor_name}</p>
              <div className="flex items-center gap-1.5 text-[11px]">
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                <span>{placement.host_supervisor_email}</span>
              </div>
              <p className="text-[11px] text-slate-500">
                Approves daily activities and completes weekly performance evaluations.
              </p>
            </div>
          </div>

          {/* Pillar 3: Teacher Mentor */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
            <div className="flex items-center gap-2 text-slate-700 font-bold text-xs uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4 text-purple-600" />
              <span>Teacher Mentor</span>
            </div>
            <div className="space-y-1.5 text-slate-600">
              <p className="font-bold text-slate-900">{placement.teacher_mentor_name}</p>
              <div className="flex items-center gap-1.5 text-[11px]">
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                <span>{placement.teacher_mentor_email}</span>
              </div>
              <p className="text-[11px] text-slate-500">
                Conducts workplace monitoring visits and academic progress assessments.
              </p>
            </div>
          </div>
        </div>

        {/* Read-Only Notice */}
        <div className="p-3 bg-slate-100 rounded-xl text-[11px] text-slate-500 text-center">
          Note: Students cannot modify placement, host, or mentor assignments. Contact Super Admin for placement changes.
        </div>
      </div>
    </div>
  );
};
