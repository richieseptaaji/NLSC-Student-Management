import React, { useState } from 'react';
import { Layers, Plus, Edit2, Trash2, CheckCircle2, MapPin, Camera, Clock, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../common/StatusBadge';
import { Modal } from '../common/Modal';
import { Program, ProgramType } from '../../types';

export const AdminProgramEngineView: React.FC = () => {
  const { programs, saveProgram, deleteProgram } = useApp();

  const [selectedProgram, setSelectedProgram] = useState<Program | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form State
  const [programName, setProgramName] = useState('');
  const [programType, setProgramType] = useState<ProgramType>('INTERNSHIP');
  const [description, setDescription] = useState('');
  const [checkInWindowStart, setCheckInWindowStart] = useState('07:00');
  const [checkInWindowEnd, setCheckInWindowEnd] = useState('09:30');
  const [checkOutWindowStart, setCheckOutWindowStart] = useState('16:00');
  const [checkOutWindowEnd, setCheckOutWindowEnd] = useState('19:00');
  const [radiusLimit, setRadiusLimit] = useState(1000);
  const [gpsRequired, setGpsRequired] = useState(true);
  const [photoRequired, setPhotoRequired] = useState(true);
  const [autoLinkSchoolAttendance, setAutoLinkSchoolAttendance] = useState(true);
  const [scheduleDays, setScheduleDays] = useState<string[]>(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']);

  const handleOpenCreate = () => {
    setSelectedProgram(null);
    setProgramName('');
    setProgramType('INTERNSHIP');
    setDescription('');
    setCheckInWindowStart('07:00');
    setCheckInWindowEnd('09:30');
    setCheckOutWindowStart('16:00');
    setCheckOutWindowEnd('19:00');
    setRadiusLimit(1000);
    setGpsRequired(true);
    setPhotoRequired(true);
    setAutoLinkSchoolAttendance(true);
    setScheduleDays(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (p: Program) => {
    setSelectedProgram(p);
    setProgramName(p.program_name);
    setProgramType(p.program_type);
    setDescription(p.description || '');
    setCheckInWindowStart(p.start_time || '07:00');
    setCheckInWindowEnd('09:30');
    setCheckOutWindowStart('16:00');
    setCheckOutWindowEnd(p.end_time || '19:00');
    setRadiusLimit(p.radius_limit || 1000);
    setGpsRequired(p.location_required ?? true);
    setPhotoRequired(p.photo_required ?? true);
    setAutoLinkSchoolAttendance(true);
    setScheduleDays(p.active_days || ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']);
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!programName.trim()) return;

    saveProgram({
      program_id: selectedProgram ? selectedProgram.program_id : `prog-${Date.now().toString().slice(-4)}`,
      program_name: programName,
      program_type: programType,
      description,
      academic_year: '2026/2027',
      start_date: '2026-08-18',
      end_date: '2026-11-20',
      active_days: scheduleDays,
      start_time: checkInWindowStart,
      end_time: checkOutWindowEnd,
      late_threshold_minutes: 30,
      timezone: 'America/New_York (UTC-4)',
      attendance_enabled: true,
      attendance_method: gpsRequired && photoRequired ? 'GPS_AND_PHOTO' : gpsRequired ? 'GPS_ONLY' : 'PHOTO_ONLY',
      location_required: gpsRequired,
      photo_required: photoRequired,
      radius_limit: Number(radiusLimit),
      check_in_enabled: true,
      check_out_enabled: true,
      daily_report_enabled: true,
      supervisor_approval_enabled: true,
      incident_reporting_enabled: true,
      status: 'ACTIVE',
    });

    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight">Program Configuration Engine</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Configure flexible attendance policies, working days, GPS radius limits, and automatic linkage rules.
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs shadow-xs transition flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>Create New Program</span>
        </button>
      </div>

      {/* Program Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {programs.map((prog, idx) => (
          <div
            key={`${prog.program_id}-${idx}`}
            className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-4 hover:border-slate-300 transition flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-100 text-teal-900 uppercase">
                    {prog.program_type}
                  </span>
                  <h3 className="text-base font-bold text-slate-900 mt-1">{prog.program_name}</h3>
                  <p className="text-xs text-slate-500">{prog.description}</p>
                </div>
                <StatusBadge status={prog.status} type="program" />
              </div>

              {/* Policy Specifications */}
              <div className="grid grid-cols-2 gap-2 text-xs p-3 bg-slate-50 rounded-xl border border-slate-100">
                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-bold">Check-in Window</span>
                  <p className="font-semibold text-slate-800 font-mono">
                    {prog.start_time || (prog as any).check_in_window_start || '07:00'} - {prog.end_time || (prog as any).check_in_window_end || '17:00'}
                  </p>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-bold">GPS Geofence</span>
                  <p className="font-semibold text-slate-800 font-mono">{prog.radius_limit || 1000}m Radius</p>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-bold">Working Days</span>
                  <p className="font-semibold text-slate-800">{(prog.active_days || (prog as any).schedule_days || []).join(', ') || 'Mon - Fri'}</p>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-bold">Evidence Required</span>
                  <p className="font-semibold text-slate-800">
                    {(prog.location_required ?? (prog as any).gps_required) ? 'GPS ✓' : ''} {(prog.photo_required) ? 'Photo ✓' : ''}
                  </p>
                </div>
              </div>

              {/* Rule 2 Automatic Linkage Banner */}
              {((prog as any).auto_link_school_attendance ?? true) && (
                <div className="p-3 bg-teal-50 border border-teal-200 rounded-xl text-teal-900 text-xs flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-teal-700 shrink-0" />
                  <span>
                    <strong>Rule 2 Linkage:</strong> Verified check-in in this program automatically satisfies School Daily Attendance.
                  </span>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                onClick={() => handleOpenEdit(prog)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 font-semibold text-xs hover:bg-slate-50 flex items-center gap-1.5"
              >
                <Edit2 className="w-3.5 h-3.5" />
                <span>Edit Configuration</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Program Modal */}
      {isModalOpen && (
        <Modal
          isOpen={true}
          onClose={() => setIsModalOpen(false)}
          title={selectedProgram ? 'Edit Program Engine' : 'Create Program Engine'}
          subtitle="Configure parameters for attendance calculation and cross-program linkages"
          maxWidth="xl"
        >
          <form onSubmit={handleSave} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Program Name *</label>
              <input
                type="text"
                required
                value={programName}
                onChange={(e) => setProgramName(e.target.value)}
                placeholder="e.g. Grade 12 Advanced Industry Internship"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-semibold"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Program Type *</label>
                <select
                  value={programType}
                  onChange={(e) => setProgramType(e.target.value as ProgramType)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold"
                >
                  <option value="INTERNSHIP">INTERNSHIP</option>
                  <option value="SCHOOL_DAILY">SCHOOL_DAILY</option>
                  <option value="SPECIAL_EVENT">SPECIAL_EVENT</option>
                  <option value="VOCATIONAL_WORKSHOP">VOCATIONAL_WORKSHOP</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Allowed GPS Radius (Meters) *</label>
                <input
                  type="number"
                  min="50"
                  max="10000"
                  required
                  value={radiusLimit}
                  onChange={(e) => setRadiusLimit(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Description</label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div>
                <label className="block font-bold text-slate-700 mb-1">In Start</label>
                <input
                  type="time"
                  value={checkInWindowStart}
                  onChange={(e) => setCheckInWindowStart(e.target.value)}
                  className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-[11px]"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">In End</label>
                <input
                  type="time"
                  value={checkInWindowEnd}
                  onChange={(e) => setCheckInWindowEnd(e.target.value)}
                  className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-[11px]"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Out Start</label>
                <input
                  type="time"
                  value={checkOutWindowStart}
                  onChange={(e) => setCheckOutWindowStart(e.target.value)}
                  className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-[11px]"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Out End</label>
                <input
                  type="time"
                  value={checkOutWindowEnd}
                  onChange={(e) => setCheckOutWindowEnd(e.target.value)}
                  className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-[11px]"
                />
              </div>
            </div>

            {/* Checkboxes */}
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoLinkSchoolAttendance}
                  onChange={(e) => setAutoLinkSchoolAttendance(e.target.checked)}
                  className="rounded text-teal-600 focus:ring-0"
                />
                <span className="font-bold text-slate-800">
                  Automatic School Daily Attendance Linkage (Rule 2)
                </span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={gpsRequired}
                  onChange={(e) => setGpsRequired(e.target.checked)}
                  className="rounded text-teal-600 focus:ring-0"
                />
                <span>Enforce Haversine GPS Geofence Verification</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={photoRequired}
                  onChange={(e) => setPhotoRequired(e.target.checked)}
                  className="rounded text-teal-600 focus:ring-0"
                />
                <span>Enforce Photographic Evidence Upload</span>
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold shadow-xs transition"
              >
                Save Program Configuration
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
