import React, { useState } from 'react';
import {
  AlertCircle,
  MessageSquare,
  Shield,
  User,
  Clock,
  CheckCircle2,
  Send,
  AlertTriangle,
  Building2,
} from 'lucide-react';
import { Modal } from '../common/Modal';
import { StatusBadge } from '../common/StatusBadge';
import { useApp } from '../../context/AppContext';
import { Incident, IncidentStatus } from '../../types';

interface IncidentDetailModalProps {
  incident: Incident | null;
  onClose: () => void;
}

export const IncidentDetailModal: React.FC<IncidentDetailModalProps> = ({
  incident,
  onClose,
}) => {
  const { currentUser, users, updateIncidentStatus, addIncidentComment } = useApp();

  const [commentText, setCommentText] = useState('');
  const [newStatus, setNewStatus] = useState<IncidentStatus>(incident?.status || 'SUBMITTED');
  const [resolutionNotes, setResolutionNotes] = useState(incident?.resolution_notes || '');
  const [assignedHandlerId, setAssignedHandlerId] = useState(incident?.assigned_handler_id || '');

  React.useEffect(() => {
    if (incident) {
      setNewStatus(incident.status || 'SUBMITTED');
      setResolutionNotes(incident.resolution_notes || '');
      setAssignedHandlerId(incident.assigned_handler_id || '');
    }
  }, [incident]);

  if (!incident) return null;

  const canManageStatus =
    currentUser.role === 'TEACHER' ||
    currentUser.role === 'CSI' ||
    currentUser.role === 'PRINCIPAL' ||
    currentUser.role === 'SUPER_ADMIN';

  const handleUpdateStatus = (e: React.FormEvent) => {
    e.preventDefault();
    updateIncidentStatus(incident.incident_id, newStatus, resolutionNotes, assignedHandlerId);
    alert('Incident status updated.');
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    addIncidentComment(incident.incident_id, commentText.trim());
    setCommentText('');
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={
        <div className="flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-rose-600" />
          <span>Incident Details • {incident.incident_id}</span>
        </div>
      }
      subtitle={`Reported on ${incident.date} by ${incident.reporter_name} (${incident.reporter_role})`}
      maxWidth="2xl"
    >
      <div className="space-y-5 text-xs">
        {/* Status Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-slate-50 border border-slate-200 rounded-2xl">
          <div className="flex items-center gap-2">
            <StatusBadge status={incident.severity} type="severity" />
            <StatusBadge status={incident.status} type="incident" />
            <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-slate-200 text-slate-700">
              Type: {incident.type}
            </span>
          </div>

          <div className="text-[11px] text-slate-500 font-medium">
            Assigned Handler: <strong className="text-slate-800">{incident.assigned_handler_name || 'Unassigned'}</strong>
          </div>
        </div>

        {/* Incident Summary & Description */}
        <div className="space-y-2">
          <h4 className="text-sm font-bold text-slate-900">{incident.title}</h4>
          <div className="p-4 rounded-xl bg-white border border-slate-200 text-slate-700 leading-relaxed whitespace-pre-wrap">
            {incident.description}
          </div>
        </div>

        {/* Associated Entity Details */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-3 bg-slate-50/70 border border-slate-100 rounded-xl">
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase">Student</span>
            <p className="font-semibold text-slate-800 mt-0.5">{incident.student_name || 'N/A'}</p>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase">Host Workplace</span>
            <p className="font-semibold text-slate-800 mt-0.5">{incident.host_name || 'N/A'}</p>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase">Program</span>
            <p className="font-semibold text-slate-800 mt-0.5">{incident.program_name || 'Vocational'}</p>
          </div>
        </div>

        {/* Resolution Notes */}
        {incident.resolution_notes && (
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-950 space-y-1">
            <p className="font-bold flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4 text-emerald-700" />
              <span>Resolution Notes</span>
            </p>
            <p className="leading-relaxed">{incident.resolution_notes}</p>
          </div>
        )}

        {/* Management Controls for Permitted Roles */}
        {canManageStatus && (
          <form onSubmit={handleUpdateStatus} className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
            <h5 className="font-bold text-slate-900 uppercase tracking-wider text-[11px]">
              Manage Incident Status & Resolution
            </h5>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Status</label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value as IncidentStatus)}
                  className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-slate-900 font-semibold"
                >
                  <option value="SUBMITTED">SUBMITTED</option>
                  <option value="UNDER_REVIEW">UNDER REVIEW</option>
                  <option value="ACTION_REQUIRED">ACTION REQUIRED</option>
                  <option value="RESOLVED">RESOLVED</option>
                  <option value="CLOSED">CLOSED</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Assign Handler</label>
                <select
                  value={assignedHandlerId}
                  onChange={(e) => setAssignedHandlerId(e.target.value)}
                  className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-slate-900"
                >
                  <option value="">-- Select Handler --</option>
                  {users
                    .filter((u) => u.role === 'TEACHER' || u.role === 'CSI' || u.role === 'SUPER_ADMIN')
                    .map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} ({u.role})
                      </option>
                    ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">Resolution Summary / Action Notes</label>
              <textarea
                rows={2}
                value={resolutionNotes}
                onChange={(e) => setResolutionNotes(e.target.value)}
                placeholder="Describe resolution or remediation actions taken..."
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-900"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs"
              >
                Update Incident Status
              </button>
            </div>
          </form>
        )}

        {/* Comments & Audit Trail */}
        <div className="space-y-3 pt-2">
          <h5 className="font-bold text-slate-800 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Incident Discussion & Case Notes ({incident.comments.length})</span>
          </h5>

          <div className="space-y-2 max-h-48 overflow-y-auto">
            {incident.comments.length > 0 ? (
              incident.comments.map((comm) => (
                <div key={comm.comment_id} className="p-3 bg-white border border-slate-200 rounded-xl space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">
                      {comm.author_name}{' '}
                      <span className="text-[10px] text-slate-400 font-normal">({comm.author_role})</span>
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {new Date(comm.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-slate-700 leading-relaxed">{comm.text}</p>
                </div>
              ))
            ) : (
              <p className="text-slate-400 text-center py-3 italic">No comments posted yet.</p>
            )}
          </div>

          {/* Add Comment */}
          <form onSubmit={handleAddComment} className="flex gap-2">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Add a case note or comment..."
              className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900"
            />
            <button
              type="submit"
              disabled={!commentText.trim()}
              className="px-4 py-2 bg-teal-700 hover:bg-teal-800 disabled:opacity-40 text-white font-bold rounded-xl text-xs flex items-center gap-1"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Post</span>
            </button>
          </form>
        </div>
      </div>
    </Modal>
  );
};
