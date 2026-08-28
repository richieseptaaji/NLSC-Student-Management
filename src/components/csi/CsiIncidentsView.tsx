import React, { useState } from 'react';
import { AlertCircle, Plus, Filter, ShieldCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DataTable, Column } from '../common/DataTable';
import { StatusBadge } from '../common/StatusBadge';
import { CreateIncidentModal } from '../incidents/CreateIncidentModal';
import { IncidentDetailModal } from '../incidents/IncidentDetailModal';
import { Incident } from '../../types';

export const CsiIncidentsView: React.FC = () => {
  const { incidents } = useApp();

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);

  const columns: Column<Incident>[] = [
    {
      key: 'severity',
      header: 'Severity',
      sortable: true,
      render: (i) => <StatusBadge status={i.severity} type="severity" />,
    },
    {
      key: 'title',
      header: 'Incident Summary',
      sortable: true,
      render: (i) => (
        <div className="space-y-0.5">
          <p className="font-bold text-slate-900 text-xs">{i.title}</p>
          <p className="text-[11px] text-slate-500 line-clamp-1">{i.description}</p>
        </div>
      ),
    },
    {
      key: 'student_name',
      header: 'Student / Host',
      sortable: true,
      render: (i) => (
        <div className="text-xs space-y-0.5">
          <p className="font-semibold text-slate-800">{i.student_name || 'N/A'}</p>
          <p className="text-[11px] text-slate-500">{i.host_name || 'School Campus'}</p>
        </div>
      ),
    },
    {
      key: 'reporter_name',
      header: 'Reported By',
      render: (i) => (
        <div className="text-xs">
          <p className="text-slate-800 font-medium">{i.reporter_name}</p>
          <p className="text-[10px] text-slate-400">({i.reporter_role}) • {i.date}</p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (i) => <StatusBadge status={i.status} type="incident" />,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (i) => (
        <button
          onClick={() => setSelectedIncident(i)}
          className="px-3 py-1 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg text-xs"
        >
          Manage Case
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight">Incident Command Center</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Centralized safety triage, emergency escalation, and multi-party case resolution.
          </p>
        </div>

        <button
          onClick={() => setIsCreateOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-xs transition flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>Log New Incident</span>
        </button>
      </div>

      <DataTable
        data={incidents}
        columns={columns}
        searchPlaceholder="Search incidents by title, student, host, or severity..."
        searchKeys={['title', 'description', 'student_name', 'host_name', 'severity', 'status']}
      />

      <CreateIncidentModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
      />

      <IncidentDetailModal
        incident={selectedIncident}
        onClose={() => setSelectedIncident(null)}
      />
    </div>
  );
};
