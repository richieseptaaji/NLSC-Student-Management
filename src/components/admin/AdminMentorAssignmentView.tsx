import React, { useState, useMemo } from 'react';
import {
  Users,
  Shield,
  GraduationCap,
  Briefcase,
  Calendar,
  CheckCircle2,
  Search,
  Plus,
  ArrowRight,
  Filter,
  Check,
  X,
  Sparkles,
  Award,
  BookOpen,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { User, SchoolEvent } from '../../types';

export const AdminMentorAssignmentView: React.FC = () => {
  const {
    users,
    schoolEvents,
    assignTeacherAsMentor,
    assignStudentClass,
    linkStudentEventTask,
    updateUser,
    saveSchoolEvent,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeSubTab, setActiveSubTab] = useState<'TEACHERS' | 'STUDENTS' | 'EVENTS'>('TEACHERS');
  const [selectedClassFilter, setSelectedClassFilter] = useState<string>('ALL');

  // Modal State
  const [selectedStudentForEvent, setSelectedStudentForEvent] = useState<User | null>(null);
  const [selectedEventId, setSelectedEventId] = useState<string>('');

  const teachers = useMemo(() => {
    return users.filter((u) => u.role === 'TEACHER');
  }, [users]);

  const students = useMemo(() => {
    return users.filter((u) => u.role === 'STUDENT');
  }, [users]);

  const availableClasses = useMemo(() => {
    const set = new Set<string>();
    users.forEach((u) => {
      if (u.classSection) set.add(u.classSection);
    });
    if (set.size === 0) {
      ['11-RPL-A', '11-MM-B', '11-TKJ-1', '10-RPL-1', '12-RPL-1'].forEach((c) => set.add(c));
    }
    return Array.from(set).sort();
  }, [users]);

  // Filtered teachers
  const filteredTeachers = useMemo(() => {
    return teachers.filter((t) => {
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        return (
          t.name.toLowerCase().includes(q) ||
          t.email.toLowerCase().includes(q) ||
          (t.departmentOrGrade && t.departmentOrGrade.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [teachers, searchQuery]);

  // Filtered students
  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      if (selectedClassFilter !== 'ALL' && s.classSection !== selectedClassFilter) {
        return false;
      }
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        return (
          s.name.toLowerCase().includes(q) ||
          s.email.toLowerCase().includes(q) ||
          (s.studentIdNumber && s.studentIdNumber.toLowerCase().includes(q)) ||
          (s.classSection && s.classSection.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [students, selectedClassFilter, searchQuery]);

  const handleLinkStudentToEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentForEvent || !selectedEventId) return;

    linkStudentEventTask(selectedStudentForEvent.id, selectedEventId);
    setSelectedStudentForEvent(null);
    setSelectedEventId('');
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-3xl bg-linear-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-semibold text-indigo-200 border border-white/15">
              <Shield className="w-3.5 h-3.5" />
              <span>Superadmin Academic Role & Event Governance</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
              PENGATURAN GURU PEMBIMBING & PENAUTAN EVENT SISWA
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Super Administrator dapat mengaktifkan peran Guru Pembimbing (agar menu Kunjungan/Workplace Visit hanya aktif bagi guru yang ditugaskan), mengatur kelas siswa, serta menautkan agenda event/magang dengan guru dan siswa.
            </p>
          </div>

          <div className="flex bg-white/10 p-1.5 rounded-2xl border border-white/15 text-xs font-bold shrink-0">
            <button
              onClick={() => setActiveSubTab('TEACHERS')}
              className={`px-4 py-2 rounded-xl transition cursor-pointer flex items-center gap-2 ${
                activeSubTab === 'TEACHERS' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-300 hover:text-white'
              }`}
            >
              <GraduationCap className="w-4 h-4" />
              <span>Guru & Pembimbing ({teachers.length})</span>
            </button>
            <button
              onClick={() => setActiveSubTab('STUDENTS')}
              className={`px-4 py-2 rounded-xl transition cursor-pointer flex items-center gap-2 ${
                activeSubTab === 'STUDENTS' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-300 hover:text-white'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Siswa & Kelas ({students.length})</span>
            </button>
          </div>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-2xs flex flex-col md:flex-row items-center justify-between gap-4 text-xs">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder={
              activeSubTab === 'TEACHERS'
                ? 'Cari nama guru atau mata pelajaran...'
                : 'Cari nama siswa, NISN, atau kelas...'
            }
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-hidden focus:border-indigo-600"
          />
        </div>

        {activeSubTab === 'STUDENTS' && (
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-500">Filter Kelas:</span>
            <select
              value={selectedClassFilter}
              onChange={(e) => setSelectedClassFilter(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-800 focus:outline-hidden focus:border-indigo-600"
            >
              <option value="ALL">Semua Kelas</option>
              {availableClasses.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* TEACHERS TAB */}
      {activeSubTab === 'TEACHERS' && (
        <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-2xs">
          <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-black text-slate-900">Daftar Guru Pengajar</h3>
              <p className="text-xs text-slate-500">
                Atur toggle "Guru Pembimbing" di bawah untuk mengaktifkan fitur Workplace Visit PKL bagi guru tertentu.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                {teachers.filter((t) => t.isMentor).length} Guru Pembimbing Aktif
              </span>
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {filteredTeachers.map((teacher) => (
              <div
                key={teacher.id}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 transition"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 text-sm">{teacher.name}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                      TEACHER
                    </span>
                    {teacher.isMentor ? (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800 flex items-center gap-1">
                        <Award className="w-3 h-3" />
                        <span>Guru Pembimbing Aktif</span>
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-500">
                        Bukan Guru Pembimbing
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500">
                    {teacher.email} • {teacher.departmentOrGrade || 'Guru Mata Pelajaran'}
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <button
                    onClick={() => assignTeacherAsMentor(teacher.id, !teacher.isMentor)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-2 ${
                      teacher.isMentor
                        ? 'bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200'
                        : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                    }`}
                  >
                    {teacher.isMentor ? (
                      <>
                        <X className="w-3.5 h-3.5" />
                        <span>Non-aktifkan Guru Pembimbing</span>
                      </>
                    ) : (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Jadikan Guru Pembimbing</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* STUDENTS TAB */}
      {activeSubTab === 'STUDENTS' && (
        <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-2xs">
          <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-black text-slate-900">Daftar Seluruh Siswa</h3>
              <p className="text-xs text-slate-500">
                Pilih kelas siswa, atau tautkan siswa ke event / tugas magang tertentu.
              </p>
            </div>
            <div className="text-xs text-slate-500 font-bold">
              Total {filteredStudents.length} Siswa Terdaftar
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {filteredStudents.map((student) => {
              const assignedEvents = schoolEvents.filter((ev) =>
                ev.assigned_student_ids?.includes(student.id) || (student.classSection && ev.target_classes.includes(student.classSection))
              );

              return (
                <div
                  key={student.id}
                  className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 transition"
                >
                  <div className="space-y-1 max-w-lg">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 text-sm">{student.name}</span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">
                        Kelas: {student.classSection || 'Belum diatur'}
                      </span>
                      {student.studentIdNumber && (
                        <span className="text-[10px] text-slate-400 font-medium">NISN: {student.studentIdNumber}</span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500">
                      {student.email} • {student.departmentOrGrade || 'Siswa Reguler'}
                    </p>

                    {/* Linked Event Badges */}
                    {assignedEvents.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {assignedEvents.map((ev) => (
                          <span
                            key={ev.event_id}
                            className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200"
                          >
                            📅 {ev.title}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {/* Change Class Dropdown */}
                    <select
                      value={student.classSection || ''}
                      onChange={(e) => assignStudentClass(student.id, e.target.value)}
                      className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-hidden focus:border-indigo-600"
                    >
                      <option value="">-- Pilih Kelas --</option>
                      {availableClasses.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>

                    <button
                      onClick={() => {
                        setSelectedStudentForEvent(student);
                        setSelectedEventId(schoolEvents[0]?.event_id || '');
                      }}
                      className="px-3.5 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs transition cursor-pointer flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Tautkan Event/Task</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* LINK STUDENT EVENT MODAL */}
      {selectedStudentForEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-indigo-50 text-indigo-700">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Tautkan Event / Tugas Khusus</h3>
                  <p className="text-xs text-slate-500">Siswa: {selectedStudentForEvent.name}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedStudentForEvent(null)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleLinkStudentToEvent} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1.5">Pilih Agenda / Event Sekolah *</label>
                <select
                  required
                  value={selectedEventId}
                  onChange={(e) => setSelectedEventId(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-hidden focus:border-indigo-600"
                >
                  {schoolEvents.map((ev) => (
                    <option key={ev.event_id} value={ev.event_id}>
                      [{ev.category}] {ev.title} ({ev.start_date})
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-slate-400 mt-1">
                  Event yang dipilih akan ditautkan secara langsung ke dashboard siswa ini dan guru pembimbingnya.
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedStudentForEvent(null)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-50 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold cursor-pointer shadow-sm"
                >
                  Simpan Penautan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
