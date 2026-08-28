import React, { useState } from 'react';
import { Briefcase, Plus, Edit2, Trash2, Users, Building2, Calendar, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DataTable, Column } from '../common/DataTable';
import { StatusBadge } from '../common/StatusBadge';
import { Modal } from '../common/Modal';
import { Placement } from '../../types';

export const AdminPlacementsEngineView: React.FC = () => {
  const { placements, users, locations, programs, savePlacement, deletePlacement } = useApp();

  const [selectedPlacement, setSelectedPlacement] = useState<Placement | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [placementToDelete, setPlacementToDelete] = useState<Placement | null>(null);

  // Form
  const [studentId, setStudentId] = useState('');
  const [programId, setProgramId] = useState(programs[0]?.program_id || 'prog-intern-1');
  const [hostId, setHostId] = useState(locations[1]?.host_id || 'host-apex');
  const [position, setPosition] = useState('Frontend Engineering Intern');
  const [teacherMentorId, setTeacherMentorId] = useState('');
  const [hostSupervisorId, setHostSupervisorId] = useState('');
  const [startDate, setStartDate] = useState('2026-08-18');
  const [endDate, setEndDate] = useState('2026-11-20');
  const [workingDays, setWorkingDays] = useState<string[]>([
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
  ]);

  const studentsList = users.filter((u) => u.role === 'STUDENT');
  const teachersList = users.filter((u) => u.role === 'TEACHER');
  const supervisorsList = users.filter((u) => u.role === 'HOST_SUPERVISOR');
  const hostLocs = locations.filter((l) => l.host_id !== 'host-school');

  const handleOpenCreate = () => {
    setSelectedPlacement(null);
    setStudentId(studentsList[0]?.id || '');
    setProgramId(programs[0]?.program_id || '');
    setHostId(hostLocs[0]?.host_id || '');
    setPosition('Technical Vocational Intern');
    setTeacherMentorId(teachersList[0]?.id || '');
    setHostSupervisorId(supervisorsList[0]?.id || '');
    setStartDate('2026-08-18');
    setEndDate('2026-11-20');
    setWorkingDays(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (p: Placement) => {
    setSelectedPlacement(p);
    setStudentId(p.student_id || '');
    setProgramId(p.program_id || '');
    setHostId(p.host_id || '');
    setPosition(p.position || '');
    setTeacherMentorId(p.teacher_mentor_id || '');
    setHostSupervisorId(p.host_supervisor_id || '');
    setStartDate(p.start_date || '2026-08-18');
    setEndDate(p.end_date || '2026-11-20');
    setWorkingDays(p.working_days || ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']);
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const student = users.find((u) => u.id === studentId);
    const teacher = users.find((u) => u.id === teacherMentorId);
    const supervisor = users.find((u) => u.id === hostSupervisorId);
    const hostLoc = locations.find((l) => l.host_id === hostId);
    const prog = programs.find((pr) => pr.program_id === programId);

    if (!student || !hostLoc) return;

    savePlacement({
      placement_id: selectedPlacement ? selectedPlacement.placement_id : `plc-${Date.now().toString().slice(-4)}`,
      student_id: student.id,
      student_name: student.name,
      program_id: prog?.program_id || programId,
      program_name: prog?.program_name || 'Vocational Internship',
      host_id: hostLoc.host_id,
      host_name: hostLoc.host_name,
      host_address: hostLoc.address,
      position,
      teacher_mentor_id: teacher?.id || 'usr-teacher-1',
      teacher_mentor_name: teacher?.name || 'Dr. Robert Martinez',
      teacher_mentor_email: teacher?.email || 'robert.martinez@school.edu',
      host_supervisor_id: supervisor?.id || 'usr-host-1',
      host_supervisor_name: supervisor?.name || 'Michael Chang',
      host_supervisor_email: supervisor?.email || 'michael.chang@apexlabs.com',
      start_date: startDate,
      end_date: endDate,
      working_days: workingDays,
      status: 'ACTIVE',
      created_at: selectedPlacement ? selectedPlacement.created_at : new Date().toISOString(),
    });

    setIsModalOpen(false);
  };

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
      header: 'Host Company & Role',
      sortable: true,
      render: (p) => (
        <div className="text-xs">
          <p className="font-bold text-slate-800">{p.host_name}</p>
          <p className="text-slate-500 text-[11px]">{p.position}</p>
        </div>
      ),
    },
    {
      key: 'teacher_mentor_name',
      header: 'Assigned Teacher',
      render: (p) => <span className="text-xs text-slate-700 font-medium">{p.teacher_mentor_name}</span>,
    },
    {
      key: 'host_supervisor_name',
      header: 'Host Supervisor',
      render: (p) => <span className="text-xs text-slate-700 font-medium">{p.host_supervisor_name}</span>,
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
        <div className="flex gap-2">
          <button
            onClick={() => handleOpenEdit(p)}
            className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600"
            title="Edit Placement"
          >
            <Edit2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setPlacementToDelete(p)}
            className="p-1.5 rounded-lg border border-rose-200 hover:bg-rose-50 text-rose-600 cursor-pointer"
            title="Delete Placement"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight">Placements Engine</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Link students with partner host workplaces, academic mentors, and schedule constraints.
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs shadow-xs transition flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>New Placement Assignment</span>
        </button>
      </div>

      <DataTable
        data={placements}
        columns={columns}
        searchPlaceholder="Search placements by student, company, mentor..."
        searchKeys={['student_name', 'host_name', 'position', 'teacher_mentor_name', 'host_supervisor_name']}
      />

      {/* Modal */}
      {isModalOpen && (
        <Modal
          isOpen={true}
          onClose={() => setIsModalOpen(false)}
          title={selectedPlacement ? 'Edit Placement Assignment' : 'Create Student Placement'}
          subtitle="Configure tripartite relationship between Student, Host, and Teacher Mentor"
          maxWidth="xl"
        >
          <form onSubmit={handleSave} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Student Intern *</label>
                <select
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold"
                >
                  {studentsList.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.studentIdNumber || s.id})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Program *</label>
                <select
                  value={programId}
                  onChange={(e) => setProgramId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold"
                >
                  {programs.map((pr, idx) => (
                    <option key={`${pr.program_id}-${idx}`} value={pr.program_id}>
                      {pr.program_name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Host Company Partner *</label>
                <select
                  value={hostId}
                  onChange={(e) => setHostId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold"
                >
                  {hostLocs.map((loc, idx) => (
                    <option key={`${loc.location_id || loc.host_id}-${idx}`} value={loc.host_id}>
                      {loc.host_name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Assigned Role / Position *</label>
                <input
                  type="text"
                  required
                  value={position}
                  onChange={(e) => setPosition(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Teacher Academic Mentor *</label>
                <select
                  value={teacherMentorId}
                  onChange={(e) => setTeacherMentorId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                >
                  {teachersList.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.email})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Host Workplace Supervisor *</label>
                <select
                  value={hostSupervisorId}
                  onChange={(e) => setHostSupervisorId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                >
                  {supervisorsList.map((sup) => (
                    <option key={sup.id} value={sup.id}>
                      {sup.name} ({sup.email})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Start Date *</label>
                <input
                  type="date"
                  required
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">End Date *</label>
                <input
                  type="date"
                  required
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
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
                Save Placement
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* In-app Delete Placement Confirmation Modal */}
      {placementToDelete && (
        <Modal
          isOpen={true}
          onClose={() => setPlacementToDelete(null)}
          title="Konfirmasi Hapus Penempatan"
          subtitle={`Siswa: ${placementToDelete.student_name}`}
          maxWidth="sm"
        >
          <div className="space-y-4 text-xs">
            <p className="text-slate-600">
              Apakah Anda yakin ingin menghapus penempatan magang untuk <strong>{placementToDelete.student_name}</strong> di <strong>{placementToDelete.host_company_name}</strong>? Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setPlacementToDelete(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-semibold cursor-pointer hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  deletePlacement(placementToDelete.placement_id);
                  setPlacementToDelete(null);
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold cursor-pointer"
              >
                Hapus Penempatan
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
