import React from 'react';
import { MapPin, Calendar, CheckCircle2, Clock, User, Building2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DataTable, Column } from '../common/DataTable';
import { StatusBadge } from '../common/StatusBadge';
import { VisitAssignment } from '../../types';

export const CsiVisitsView: React.FC = () => {
  const { visitAssignments } = useApp();

  const columns: Column<VisitAssignment>[] = [
    {
      key: 'host_name',
      header: 'Host Company',
      sortable: true,
      render: (v) => (
        <div>
          <p className="font-bold text-slate-900 text-xs">{v.host_name}</p>
          <p className="text-[10px] text-slate-400 font-mono">{v.assignment_id}</p>
        </div>
      ),
    },
    {
      key: 'student_names' as any,
      header: 'Assigned Students',
      sortable: true,
      render: (v) => <span className="font-semibold text-slate-800 text-xs">{v.student_names?.join(', ') || 'Assigned Interns'}</span>,
    },
    {
      key: 'teacher_name',
      header: 'Assigned Teacher Mentor',
      sortable: true,
      render: (v) => <span className="text-slate-700 text-xs">{v.teacher_name}</span>,
    },
    {
      key: 'visit_date',
      header: 'Schedule / Deadline',
      sortable: true,
      render: (v) => (
        <div className="text-xs">
          <p className="text-slate-800 font-mono font-medium">{v.visit_date || 'TBD'}</p>
          <p className="text-[10px] text-slate-500">Due: {v.deadline}</p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (v) => <StatusBadge status={v.status} type="visit" />,
    },
    {
      key: 'instructions' as any,
      header: 'Instructions / Priority',
      render: (v) => (
        <div className="text-xs">
          <span className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-bold mr-1.5 ${
            v.priority === 'HIGH' ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-700'
          }`}>
            {v.priority}
          </span>
          <span className="text-slate-600 line-clamp-1 max-w-xs">{v.instructions}</span>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-black text-slate-900 tracking-tight">Teacher Workplace Visits Oversight</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Track monitoring visits completed by teacher mentors at host company workplaces.
        </p>
      </div>

      <DataTable
        data={visitAssignments}
        columns={columns}
        searchPlaceholder="Search visits by host, students, or teacher..."
        searchKeys={['host_name', 'teacher_name', 'instructions', 'status']}
      />
    </div>
  );
};
