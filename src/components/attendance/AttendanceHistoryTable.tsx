import React, { useState } from 'react';
import {
  MapPin,
  Calendar,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Link as LinkIcon,
  Sparkles,
  Camera,
} from 'lucide-react';
import { DataTable, Column } from '../common/DataTable';
import { StatusBadge } from '../common/StatusBadge';
import { Modal } from '../common/Modal';
import { AttendanceRecord } from '../../types';
import { formatDistance } from '../../utils/geo';

interface AttendanceHistoryTableProps {
  records: AttendanceRecord[];
  showStudentName?: boolean;
}

export const AttendanceHistoryTable: React.FC<AttendanceHistoryTableProps> = ({
  records,
  showStudentName = false,
}) => {
  const [selectedContext, setSelectedContext] = useState<string>('ALL');
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);

  const filteredRecords = records.filter((r) => {
    if (selectedContext === 'ALL') return true;
    return r.attendance_context === selectedContext;
  });

  const columns: Column<AttendanceRecord>[] = [
    ...(showStudentName
      ? [
          {
            key: 'student_name',
            header: 'Student',
            sortable: true,
            render: (r: AttendanceRecord) => (
              <div>
                <p className="font-bold text-slate-900 text-xs">{r.student_name}</p>
                <p className="text-[10px] text-slate-500">{r.student_id}</p>
              </div>
            ),
          },
        ]
      : []),
    {
      key: 'date',
      header: 'Date',
      sortable: true,
      render: (r) => (
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
          <Calendar className="w-3.5 h-3.5 text-slate-400" />
          <span>{r.date}</span>
        </div>
      ),
    },
    {
      key: 'attendance_context',
      header: 'Program / Context',
      sortable: true,
      render: (r) => (
        <div className="space-y-1">
          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold ${
              r.attendance_context === 'INTERNSHIP'
                ? 'bg-blue-50 text-blue-800 border border-blue-200'
                : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
            }`}
          >
            {r.attendance_context === 'INTERNSHIP' ? 'Internship Attendance' : 'School Daily Attendance'}
          </span>
          <p className="text-[10px] text-slate-500 truncate max-w-[160px]">{r.program_name}</p>
        </div>
      ),
    },
    {
      key: 'check_in_time',
      header: 'Timestamps',
      render: (r) => (
        <div className="text-xs space-y-0.5">
          <p className="text-slate-900 font-mono">In: {r.check_in_time}</p>
          {r.check_out_time && (
            <p className="text-slate-500 font-mono text-[11px]">Out: {r.check_out_time}</p>
          )}
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (r) => <StatusBadge status={r.status} type="attendance" />,
    },
    {
      key: 'verification',
      header: 'Verification Details',
      render: (r) => (
        <div className="text-xs space-y-1 max-w-xs">
          {r.distance_meters != null && (
            <div className="flex items-center gap-1 text-[11px] text-slate-600 font-medium">
              <MapPin className="w-3 h-3 text-teal-600" />
              <span>Distance: {formatDistance(r.distance_meters)}</span>
              {r.gps_accuracy && (
                <span className="text-[10px] text-slate-400">(±{Math.round(r.gps_accuracy)}m)</span>
              )}
            </div>
          )}

          {r.source_attendance_id && (
            <div className="p-1.5 rounded-lg bg-teal-50/70 border border-teal-200/80 text-[11px] text-teal-800 flex items-start gap-1">
              <LinkIcon className="w-3.5 h-3.5 text-teal-600 shrink-0 mt-0.5" />
              <span className="leading-tight">
                Satisfied via verified internship check-in (
                <span className="font-mono text-[10px]">{r.source_attendance_id.slice(0, 14)}...</span>)
              </span>
            </div>
          )}

          {r.notes && !r.source_attendance_id && (
            <p className="text-[11px] text-slate-500 truncate">{r.notes}</p>
          )}
        </div>
      ),
    },
    {
      key: 'photo',
      header: 'Photos (In / Out)',
      render: (r) => (
        <div className="flex items-center gap-1.5">
          {r.photo_url ? (
            <button
              type="button"
              onClick={() => setSelectedPhoto(r.photo_url!)}
              className="group relative w-10 h-10 rounded-lg overflow-hidden border border-slate-200 hover:ring-2 hover:ring-teal-500 transition"
              title="Foto Masuk (Check-In)"
            >
              <img
                src={r.photo_url}
                alt="Foto Masuk"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform"
              />
              <span className="absolute bottom-0 inset-x-0 bg-black/60 text-[9px] font-bold text-white text-center leading-tight py-0.5">
                IN
              </span>
            </button>
          ) : (
            <span className="text-[10px] text-slate-400 italic">No photo</span>
          )}

          {r.check_out_photo_url && (
            <button
              type="button"
              onClick={() => setSelectedPhoto(r.check_out_photo_url!)}
              className="group relative w-10 h-10 rounded-lg overflow-hidden border border-slate-200 hover:ring-2 hover:ring-amber-500 transition"
              title="Foto Pulang (Check-Out)"
            >
              <img
                src={r.check_out_photo_url}
                alt="Foto Pulang"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform"
              />
              <span className="absolute bottom-0 inset-x-0 bg-amber-950/80 text-[9px] font-bold text-amber-200 text-center leading-tight py-0.5">
                OUT
              </span>
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      {/* Context Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200 shadow-2xs">
        <div className="flex rounded-xl bg-slate-100 p-1">
          <button
            onClick={() => setSelectedContext('ALL')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition ${
              selectedContext === 'ALL'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Contexts ({records.length})
          </button>
          <button
            onClick={() => setSelectedContext('INTERNSHIP')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition ${
              selectedContext === 'INTERNSHIP'
                ? 'bg-white text-blue-800 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Internship Only ({records.filter((r) => r.attendance_context === 'INTERNSHIP').length})
          </button>
          <button
            onClick={() => setSelectedContext('SCHOOL_DAILY')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition ${
              selectedContext === 'SCHOOL_DAILY'
                ? 'bg-white text-emerald-800 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            School Daily Only ({records.filter((r) => r.attendance_context === 'SCHOOL_DAILY').length})
          </button>
        </div>

        <div className="text-xs text-slate-500 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-teal-600" />
          <span>Independent Context Tracking (Rule 2)</span>
        </div>
      </div>

      {/* Main Table */}
      <DataTable
        data={filteredRecords}
        columns={columns}
        searchPlaceholder="Search by date, program, or status..."
        searchKeys={['date', 'program_name', 'status', 'student_name', 'notes']}
        emptyMessage="No attendance records found for this filter."
      />

      {/* Photo Preview Modal */}
      {selectedPhoto && (
        <Modal
          isOpen={true}
          onClose={() => setSelectedPhoto(null)}
          title="Attendance Verification Photo"
          subtitle="Timestamped photographic proof of workplace attendance"
          maxWidth="md"
        >
          <div className="space-y-4 text-center">
            <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-md max-h-96 mx-auto flex items-center justify-center bg-black">
              <img
                src={selectedPhoto}
                alt="Attendance Full Preview"
                referrerPolicy="no-referrer"
                className="max-w-full max-h-96 object-contain"
              />
            </div>
            <p className="text-xs text-slate-500">
              Photo captured during live GPS check-in workflow.
            </p>
          </div>
        </Modal>
      )}
    </div>
  );
};
