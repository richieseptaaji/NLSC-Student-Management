import React, { useState } from 'react';
import { Users, Mail, MapPin, CalendarCheck, FileText, Award, AlertCircle, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../common/StatusBadge';
import { Modal } from '../common/Modal';
import { Placement } from '../../types';

export const TeacherStudentsView: React.FC = () => {
  const { currentUser, placements, attendance, dailyActivities, finalReports, evaluations, incidents } = useApp();

  const myPlacements = placements.filter((p) => p.teacher_mentor_id === currentUser.id);
  const [selectedPlacement, setSelectedPlacement] = useState<Placement | null>(null);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-black text-slate-900 tracking-tight">Assigned Student Interns</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Student roster, host placement details, attendance metrics, and portfolio tracking.
        </p>
      </div>

      {/* Grid of Student Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {myPlacements.map((plc) => {
          const studentAtt = attendance.filter((a) => a.student_id === plc.student_id);
          const studentActs = dailyActivities.filter((a) => a.student_id === plc.student_id);
          const studentReport = finalReports.find((r) => r.student_id === plc.student_id);
          const studentEvals = evaluations.filter((e) => e.student_id === plc.student_id);
          const studentIncidents = incidents.filter((i) => i.student_id === plc.student_id && i.status !== 'CLOSED');

          return (
            <div
              key={plc.placement_id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs hover:border-teal-300 hover:shadow-md transition space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-sm text-slate-900">{plc.student_name}</h3>
                    <p className="text-[11px] text-slate-500">{plc.student_id}</p>
                  </div>
                  <StatusBadge status={plc.status} type="program" />
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1 text-xs">
                  <p className="font-bold text-slate-800">{plc.host_name}</p>
                  <p className="text-slate-500 text-[11px]">Role: {plc.position}</p>
                  <p className="text-slate-500 text-[11px]">Supervisor: {plc.host_supervisor_name}</p>
                </div>

                {/* Progress Indicators */}
                <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                  <div className="p-2.5 rounded-lg bg-teal-50/50 border border-teal-100">
                    <span className="text-[10px] text-teal-800 font-bold uppercase">Attendance</span>
                    <p className="font-bold text-teal-950 text-sm mt-0.5">{studentAtt.length} / 20 Days</p>
                  </div>

                  <div className="p-2.5 rounded-lg bg-blue-50/50 border border-blue-100">
                    <span className="text-[10px] text-blue-800 font-bold uppercase">Daily Logs</span>
                    <p className="font-bold text-blue-950 text-sm mt-0.5">{studentActs.length} logs</p>
                  </div>
                </div>

                {/* Badges row */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {studentReport && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                      Report: {studentReport.status}
                    </span>
                  )}
                  {studentIncidents.length > 0 && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-100 text-rose-800 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      <span>{studentIncidents.length} Open Incident</span>
                    </span>
                  )}
                </div>
              </div>

              <button
                onClick={() => setSelectedPlacement(plc)}
                className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs shadow-2xs transition"
              >
                View 360 Student Profile
              </button>
            </div>
          );
        })}
      </div>

      {/* Student 360 Modal */}
      {selectedPlacement && (
        <Modal
          isOpen={true}
          onClose={() => setSelectedPlacement(null)}
          title={`Student 360 Overview • ${selectedPlacement.student_name}`}
          subtitle={`Placement ID: ${selectedPlacement.placement_id} • ${selectedPlacement.host_name}`}
          maxWidth="2xl"
        >
          <div className="space-y-4 text-xs">
            {/* Quick Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200 text-center">
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold">Attendance</span>
                <p className="font-bold text-slate-800 text-sm mt-0.5">
                  {attendance.filter((a) => a.student_id === selectedPlacement.student_id).length} Days
                </p>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold">Daily Reports</span>
                <p className="font-bold text-slate-800 text-sm mt-0.5">
                  {dailyActivities.filter((a) => a.student_id === selectedPlacement.student_id).length} Submissions
                </p>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold">Weekly Evals</span>
                <p className="font-bold text-slate-800 text-sm mt-0.5">
                  {evaluations.filter((e) => e.student_id === selectedPlacement.student_id).length} Done
                </p>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold">Incidents</span>
                <p className="font-bold text-slate-800 text-sm mt-0.5">
                  {incidents.filter((i) => i.student_id === selectedPlacement.student_id).length} Logged
                </p>
              </div>
            </div>

            {/* Placement Details */}
            <div className="p-4 rounded-xl border border-slate-200 space-y-2">
              <h5 className="font-bold text-slate-800 uppercase tracking-wider text-[11px]">Workplace Details</h5>
              <div className="grid grid-cols-2 gap-2 text-slate-700">
                <p><strong>Host:</strong> {selectedPlacement.host_name}</p>
                <p><strong>Address:</strong> {selectedPlacement.host_address}</p>
                <p><strong>Role:</strong> {selectedPlacement.position}</p>
                <p><strong>Supervisor:</strong> {selectedPlacement.host_supervisor_name} ({selectedPlacement.host_supervisor_email})</p>
                <p><strong>Working Days:</strong> {selectedPlacement.working_days?.join(', ') || 'Monday - Friday'}</p>
                <p><strong>Period:</strong> {selectedPlacement.start_date} to {selectedPlacement.end_date}</p>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setSelectedPlacement(null)}
                className="px-4 py-2 bg-slate-900 text-white font-bold rounded-xl text-xs"
              >
                Close Profile
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
