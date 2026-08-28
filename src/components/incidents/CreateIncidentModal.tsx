import React, { useState } from 'react';
import { AlertCircle, Send, AlertTriangle, ShieldAlert } from 'lucide-react';
import { Modal } from '../common/Modal';
import { useApp } from '../../context/AppContext';
import { IncidentSeverity, IncidentType } from '../../types';

interface CreateIncidentModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultStudentId?: string;
  defaultHostId?: string;
}

export const CreateIncidentModal: React.FC<CreateIncidentModalProps> = ({
  isOpen,
  onClose,
  defaultStudentId,
  defaultHostId,
}) => {
  const { currentUser, placements, createIncident } = useApp();

  const activePlacement = placements.find((p) =>
    currentUser.role === 'STUDENT'
      ? p.student_id === currentUser.id
      : defaultStudentId
      ? p.student_id === defaultStudentId
      : true
  );

  const [type, setType] = useState<IncidentType>('Safety');
  const [severity, setSeverity] = useState<IncidentSeverity>('LOW');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      alert('Please fill in both title and description.');
      return;
    }

    createIncident({
      reporter_id: currentUser.id,
      reporter_name: currentUser.name,
      reporter_role: currentUser.role,
      student_id: activePlacement?.student_id || defaultStudentId || (currentUser.role === 'STUDENT' ? currentUser.id : undefined),
      student_name: activePlacement?.student_name || (currentUser.role === 'STUDENT' ? currentUser.name : undefined),
      host_id: activePlacement?.host_id || defaultHostId,
      host_name: activePlacement?.host_name,
      program_id: activePlacement?.program_id,
      program_name: activePlacement?.program_name,
      type,
      date,
      title,
      description,
      evidence_urls: [],
      severity,
    });

    onClose();
  };

  const getEscalationNote = (sev: IncidentSeverity) => {
    switch (sev) {
      case 'EMERGENCY':
        return '🚨 EMERGENCY: Immediate high-priority alert broadcast to Assigned Teacher Mentor, CSI Global Support, and School Principal.';
      case 'HIGH':
        return '⚠️ HIGH: Escalated automatically to Assigned Teacher Mentor, CSI Support, and Principal.';
      case 'MEDIUM':
        return '⚡ MEDIUM: Handled cooperatively by Teacher Mentor and CSI Support.';
      case 'LOW':
      default:
        return 'ℹ️ LOW: Routed to Teacher Mentor for routine monitoring.';
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-rose-600" />
          <span>Report an Incident / Concern</span>
        </div>
      }
      subtitle="Report workplace safety, transport, or supervision concerns for immediate assistance"
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Incident Type *</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as IncidentType)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-hidden"
            >
              <option value="Safety">Safety / Workplace Hazard</option>
              <option value="Workplace">Workplace Conditions / Equipment</option>
              <option value="Supervisor">Supervisor / Task Concern</option>
              <option value="Attendance">Attendance / Logistics Issue</option>
              <option value="Transportation">Transportation / Transit Delay</option>
              <option value="Bullying">Bullying / Discrimination</option>
              <option value="Health/Emergency">Health / Medical Emergency</option>
              <option value="Other">Other Operational Concern</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Severity Level *</label>
            <select
              value={severity}
              onChange={(e) => setSeverity(e.target.value as IncidentSeverity)}
              className={`w-full px-3 py-2 border rounded-xl font-bold focus:outline-hidden ${
                severity === 'EMERGENCY'
                  ? 'bg-rose-50 border-rose-300 text-rose-800'
                  : severity === 'HIGH'
                  ? 'bg-orange-50 border-orange-300 text-orange-800'
                  : severity === 'MEDIUM'
                  ? 'bg-yellow-50 border-yellow-300 text-yellow-800'
                  : 'bg-slate-50 border-slate-200 text-slate-800'
              }`}
            >
              <option value="LOW">LOW (Standard Routine)</option>
              <option value="MEDIUM">MEDIUM (Teacher + CSI)</option>
              <option value="HIGH">HIGH (Teacher + CSI + Principal)</option>
              <option value="EMERGENCY">EMERGENCY (Immediate Action)</option>
            </select>
          </div>
        </div>

        {/* Escalation Matrix Alert Banner */}
        <div
          className={`p-3 rounded-xl border text-[11px] leading-relaxed font-semibold ${
            severity === 'EMERGENCY' || severity === 'HIGH'
              ? 'bg-rose-50 border-rose-200 text-rose-900'
              : 'bg-teal-50 border-teal-200 text-teal-900'
          }`}
        >
          {getEscalationNote(severity)}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Incident Date *</label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">Associated Host / Location</label>
            <input
              type="text"
              disabled
              value={activePlacement?.host_name || 'N/A'}
              className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-xl text-slate-600"
            />
          </div>
        </div>

        <div>
          <label className="block font-bold text-slate-700 mb-1">Incident Title / Summary *</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Brief summary of the issue (e.g. Broken AC in Design Room)..."
            className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-rose-500/20"
          />
        </div>

        <div>
          <label className="block font-bold text-slate-700 mb-1">Detailed Description *</label>
          <textarea
            required
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe what happened, who was involved, any immediate actions taken, and what support is needed..."
            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-rose-500/20 leading-relaxed"
          />
        </div>

        <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 font-semibold text-slate-600 hover:bg-slate-100"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold shadow-xs transition flex items-center gap-1.5"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Submit Incident Report</span>
          </button>
        </div>
      </form>
    </Modal>
  );
};
