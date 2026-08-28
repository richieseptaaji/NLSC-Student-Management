import React from 'react';
import { Users, Mail, MapPin, Calendar, FileText, CheckCircle2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../common/StatusBadge';

export const HostInternsView: React.FC = () => {
  const { currentUser, placements, attendance, dailyActivities } = useApp();

  const myPlacements = placements.filter(
    (p) => p.host_supervisor_id === currentUser.id || p.host_id === currentUser.hostId
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-black text-slate-900 tracking-tight">Assigned Student Interns</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Student intern profiles, active placement duration, attendance rates, and contact details.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {myPlacements.map((plc) => {
          const internAtt = attendance.filter((a) => a.student_id === plc.student_id);
          const internLogs = dailyActivities.filter((a) => a.student_id === plc.student_id);

          return (
            <div
              key={plc.placement_id}
              className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-4 hover:border-slate-300 transition"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-bold text-sm text-slate-900">{plc.student_name}</h3>
                  <p className="text-[11px] text-slate-500">ID: {plc.student_id}</p>
                </div>
                <StatusBadge status={plc.status} type="program" />
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1 text-xs">
                <p className="font-bold text-slate-800">Assigned Role: {plc.position}</p>
                <p className="text-slate-500 text-[11px]">Academic Mentor: {plc.teacher_mentor_name}</p>
                <p className="text-slate-500 text-[11px]">Working Days: {plc.working_days?.join(', ') || 'Monday - Friday'}</p>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2 rounded-lg bg-teal-50 text-teal-900 border border-teal-100">
                  <span className="text-[10px] text-teal-700 font-bold uppercase">Attendance</span>
                  <p className="font-bold text-sm mt-0.5">{internAtt.length} Days</p>
                </div>
                <div className="p-2 rounded-lg bg-blue-50 text-blue-900 border border-blue-100">
                  <span className="text-[10px] text-blue-700 font-bold uppercase">Daily Logs</span>
                  <p className="font-bold text-sm mt-0.5">{internLogs.length} Submitted</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
