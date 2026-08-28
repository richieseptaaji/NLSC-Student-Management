import React from 'react';
import { Database, ShieldCheck, Clock, User } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DataTable, Column } from '../common/DataTable';
import { AuditLog } from '../../types';

export const AdminAuditLogsView: React.FC = () => {
  const { auditLogs } = useApp();

  const columns: Column<AuditLog>[] = [
    {
      key: 'timestamp',
      header: 'Timestamp',
      sortable: true,
      render: (log) => (
        <span className="font-mono text-xs text-slate-700">
          {new Date(log.timestamp).toLocaleString()}
        </span>
      ),
    },
    {
      key: 'user_name',
      header: 'Actor',
      sortable: true,
      render: (log) => (
        <div className="text-xs">
          <p className="font-bold text-slate-900">{log.user_name}</p>
          <p className="text-[10px] text-slate-400 font-mono">{log.user_id}</p>
        </div>
      ),
    },
    {
      key: 'action',
      header: 'Action Taken',
      sortable: true,
      render: (log) => (
        <span className="font-mono font-bold text-xs px-2 py-0.5 rounded-md bg-slate-100 text-slate-800 border border-slate-200">
          {log.action}
        </span>
      ),
    },
    {
      key: 'target',
      header: 'Entity / Target ID',
      sortable: true,
      render: (log) => (
        <div className="text-xs">
          <span className="font-semibold text-slate-800">{log.target}</span>
        </div>
      ),
    },
    {
      key: 'details',
      header: 'Audit Payload Details',
      render: (log) => (
        <p className="text-xs text-slate-600 font-mono max-w-sm truncate">{log.details}</p>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-black text-slate-900 tracking-tight">System Audit & Change Ledger</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Immutable ledger of user actions, policy updates, attendance modifications, and permission overrides.
        </p>
      </div>

      <DataTable
        data={auditLogs}
        columns={columns}
        searchPlaceholder="Search audit log by actor, action, or target..."
        searchKeys={['user_name', 'action', 'target', 'details']}
      />
    </div>
  );
};
