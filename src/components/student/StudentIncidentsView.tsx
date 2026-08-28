import React, { useState } from 'react';
import { AlertCircle, Plus, AlertTriangle, ShieldCheck, CheckCircle2, User } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../common/StatusBadge';
import { CreateIncidentModal } from '../incidents/CreateIncidentModal';
import { IncidentDetailModal } from '../incidents/IncidentDetailModal';
import { Incident } from '../../types';

export const StudentIncidentsView: React.FC = () => {
  const { currentUser, incidents } = useApp();

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);

  const myIncidents = incidents.filter(
    (i) => i.student_id === currentUser.id || i.reporter_id === currentUser.id
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight">Safety & Incident Center</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Report hazards, health concerns, or harassment. Immediate escalation matrix protection active.
          </p>
        </div>

        <button
          onClick={() => setIsCreateOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-xs transition flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>Report New Incident / Hazard</span>
        </button>
      </div>

      {/* Safety Matrix Explanation Banner */}
      <div className="p-4 rounded-2xl bg-slate-900 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-white/10 text-rose-400">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div className="text-xs space-y-0.5">
            <p className="font-bold text-white">Automated Incident Escalation Active</p>
            <p className="text-slate-300 text-[11px]">
              High & Emergency reports are automatically pushed to your Teacher Mentor, CSI Lead, and School Principal.
            </p>
          </div>
        </div>
      </div>

      {/* Incident List */}
      {myIncidents.length > 0 ? (
        <div className="grid grid-cols-1 gap-3">
          {myIncidents.map((inc) => (
            <div
              key={inc.incident_id}
              onClick={() => setSelectedIncident(inc)}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs hover:border-slate-300 hover:shadow-md transition cursor-pointer space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <StatusBadge status={inc.severity} type="severity" />
                  <StatusBadge status={inc.status} type="incident" />
                  <span className="text-[11px] font-mono text-slate-400">{inc.incident_id}</span>
                </div>

                <div className="text-xs text-slate-500">
                  <span>Reported on {inc.date}</span>
                </div>
              </div>

              <div>
                <h4 className="font-bold text-sm text-slate-900">{inc.title}</h4>
                <p className="text-xs text-slate-600 line-clamp-2 mt-1 leading-relaxed">
                  {inc.description}
                </p>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs text-slate-500">
                <span>Handler: <strong className="text-slate-700">{inc.assigned_handler_name || 'Assigned automatically'}</strong></span>
                <span className="text-teal-700 font-bold">View details & comments ({inc.comments.length}) →</span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 text-slate-400 space-y-3">
          <CheckCircle2 className="w-12 h-12 mx-auto text-emerald-500 opacity-60" />
          <h4 className="font-bold text-slate-700 text-sm">No Safety Incidents on Record</h4>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            You have no active safety or workplace incident reports. If any emergency or workplace issue arises, report it immediately above.
          </p>
        </div>
      )}

      {/* Modals */}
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
