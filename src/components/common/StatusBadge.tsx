import React from 'react';
import {
  ActivityReportStatus,
  AttendanceStatus,
  FinalReportStatus,
  IncidentSeverity,
  IncidentStatus,
} from '../../types';

interface StatusBadgeProps {
  status?: AttendanceStatus | ActivityReportStatus | FinalReportStatus | IncidentStatus | IncidentSeverity | string;
  type?: 'attendance' | 'activity' | 'report' | 'incident' | 'severity' | 'program' | 'role' | 'generic';
  label?: string;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  type = 'generic',
  label,
  className = '',
}) => {
  let displayLabel = label || status?.replace(/_/g, ' ') || 'UNKNOWN';

  let colorClasses = 'bg-slate-100 text-slate-700 border-slate-200';

  if (!status) {
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${colorClasses} ${className}`}>
        {displayLabel}
      </span>
    );
  }

  const s = status.toUpperCase();

  if (type === 'role') {
    if (s === 'STUDENT') {
      displayLabel = label || 'Student';
      colorClasses = 'bg-blue-50 text-blue-700 border-blue-200';
    } else if (s === 'TEACHER') {
      displayLabel = label || 'Teacher';
      colorClasses = 'bg-purple-50 text-purple-700 border-purple-200';
    } else if (s === 'HOST_SUPERVISOR') {
      displayLabel = label || 'Instruktur Industri';
      colorClasses = 'bg-amber-50 text-amber-700 border-amber-200';
    } else if (s === 'CSI') {
      displayLabel = label || 'Pokja Hubin (CSI)';
      colorClasses = 'bg-teal-50 text-teal-700 border-teal-200';
    } else if (s === 'PRINCIPAL') {
      displayLabel = label || 'Kepala Sekolah';
      colorClasses = 'bg-rose-50 text-rose-700 border-rose-200';
    } else if (s === 'SUPER_ADMIN') {
      displayLabel = label || 'Super Admin';
      colorClasses = 'bg-slate-900 text-teal-300 border-slate-700';
    } else {
      displayLabel = label || s;
      colorClasses = 'bg-slate-100 text-slate-700 border-slate-300';
    }

    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold border tracking-wide transition-colors ${colorClasses} ${className}`}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-current opacity-70" />
        {displayLabel}
      </span>
    );
  }

  // Attendance Statuses
  if (s === 'PRESENT' || s === 'APPROVED' || s === 'RESOLVED' || s === 'ACTIVE' || s === 'COMPLETED') {
    colorClasses = 'bg-emerald-50 text-emerald-800 border-emerald-300';
  } else if (s === 'LATE' || s === 'UNDER_REVIEW' || s === 'IN_PROGRESS' || s === 'PENDING' || s === 'UPCOMING') {
    colorClasses = 'bg-amber-50 text-amber-800 border-amber-300';
  } else if (s === 'REVISION_REQUESTED' || s === 'ACTION_REQUIRED' || s === 'HIGH') {
    colorClasses = 'bg-orange-50 text-orange-800 border-orange-300';
  } else if (s === 'REJECTED' || s === 'ABSENT' || s === 'EMERGENCY' || s === 'CRITICAL' || s === 'CANCELLED') {
    colorClasses = 'bg-rose-50 text-rose-800 border-rose-300';
  } else if (s === 'SUBMITTED') {
    colorClasses = 'bg-blue-50 text-blue-800 border-blue-300';
  } else if (s === 'DRAFT' || s === 'NOT_SUBMITTED' || s === 'LOW' || s === 'CLOSED' || s === 'ARCHIVED') {
    colorClasses = 'bg-slate-100 text-slate-700 border-slate-300';
  } else if (s === 'MEDIUM') {
    colorClasses = 'bg-yellow-50 text-yellow-800 border-yellow-300';
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border tracking-wide uppercase transition-colors ${colorClasses} ${className}`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          s === 'PRESENT' || s === 'APPROVED' || s === 'RESOLVED' || s === 'ACTIVE' || s === 'COMPLETED'
            ? 'bg-emerald-500'
            : s === 'REJECTED' || s === 'ABSENT' || s === 'EMERGENCY'
            ? 'bg-rose-500'
            : s === 'REVISION_REQUESTED' || s === 'HIGH' || s === 'ACTION_REQUIRED'
            ? 'bg-orange-500'
            : s === 'LATE' || s === 'UNDER_REVIEW' || s === 'PENDING'
            ? 'bg-amber-500'
            : s === 'SUBMITTED'
            ? 'bg-blue-500'
            : 'bg-slate-400'
        }`}
      />
      {displayLabel}
    </span>
  );
};
