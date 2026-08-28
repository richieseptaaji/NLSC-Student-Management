import React, { useState } from 'react';
import { Users, Search, Filter, Sparkles, Building2, MapPin, Calendar } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DataTable, Column } from '../common/DataTable';
import { StatusBadge } from '../common/StatusBadge';
import { Modal } from '../common/Modal';
import { Placement } from '../../types';

export const CsiStudentsView: React.FC = () => {
  const { placements, attendance, dailyActivities, finalReports, evaluations, incidents } = useApp();
  const [selectedPlacement, setSelectedPlacement] = useState<Placement | null>(null);

  const columns: Column<Placement>[] = [
    {
      key: 'student_name',
      header: 'Student',
      sortable: true,
      render: (p) => (
        <div>
          <p className="font-bold text-slate-900 text-xs">{p.student_name}</p>
          <p className="text-[10px] text-slate-400 font-mono">{p.student_id}</p>
        </div>
      ),
    },
    {
      key: 'host_name',
      header: 'Host Company & Position',
      sortable: true,
      render: (p) => (
        <div className="space-y-0.5">
          <p className="font-semibold text-slate-800 text-xs">{p.host_name}</p>
          <p className="text-[11px] text-slate-500">{p.position}</p>
        </div>
      ),
    },
    {
      key: 'teacher_mentor_name',
      header: 'Assigned Mentors',
      render: (p) => (
        <div className="text-xs space-y-0.5">
          <p className="text-slate-700">Teacher: {p.teacher_mentor_name}</p>
          <p className="text-slate-500 text-[11px]">Host: {p.host_supervisor_name}</p>
        </div>
      ),
    },
    {
      key: 'attendance_count',
      header: 'Attendance',
      sortable: true,
      render: (p) => {
        const count = attendance.filter((a) => a.student_id === p.student_id).length;
        return (
          <span className="font-bold text-xs px-2.5 py-1 rounded-md bg-teal-50 text-teal-800 border border-teal-200">
            {count} Days Logged
          </span>
        );
      },
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (p) => <StatusBadge status={p.status} type="program" />,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (p) => (
        <button
          onClick={() => setSelectedPlacement(p)}
          className="px-3 py-1 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg text-xs"
        >
          Student 360
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-black text-slate-900 tracking-tight">Student 360 & Placements</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Global directory of all {placements.length} registered student intern placements across partner facilities.
        </p>
      </div>

      <DataTable
        data={placements}
        columns={columns}
        searchPlaceholder="Search by student, host company, or mentor..."
        searchKeys={['student_name', 'host_name', 'position', 'teacher_mentor_name', 'host_supervisor_name']}
      />

      {/* Student 360 Modal */}
      {selectedPlacement && (
        <Modal
          isOpen={true}
          onClose={() => setSelectedPlacement(null)}
          title={`Student 360 • ${selectedPlacement.student_name}`}
          subtitle={`Placement ID: ${selectedPlacement.placement_id}`}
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
                  {dailyActivities.filter((a) => a.student_id === selectedPlacement.student_id).length} Done
                </p>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold">Evaluations</span>
                <p className="font-bold text-slate-800 text-sm mt-0.5">
                  {evaluations.filter((e) => e.student_id === selectedPlacement.student_id).length} Reviews
                </p>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold">Incidents</span>
                <p className="font-bold text-slate-800 text-sm mt-0.5">
                  {incidents.filter((i) => i.student_id === selectedPlacement.student_id).length} Logged
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 space-y-2 text-slate-700 leading-relaxed">
              <h5 className="font-bold text-slate-900 uppercase tracking-wider text-[11px]">Assignment Specs</h5>
              <div className="grid grid-cols-2 gap-2">
                <p><strong>Host:</strong> {selectedPlacement.host_name}</p>
                <p><strong>Role:</strong> {selectedPlacement.position}</p>
                <p><strong>Teacher Mentor:</strong> {selectedPlacement.teacher_mentor_name}</p>
                <p><strong>Host Supervisor:</strong> {selectedPlacement.host_supervisor_name}</p>
                <p><strong>Working Days:</strong> {selectedPlacement.working_days?.join(', ') || 'Monday - Friday'}</p>
                <p><strong>Duration:</strong> {selectedPlacement.start_date} to {selectedPlacement.end_date}</p>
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
