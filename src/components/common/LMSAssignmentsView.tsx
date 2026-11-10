import React, { useState, useMemo } from 'react';
import {
  BookOpen,
  Plus,
  Search,
  Calendar,
  Clock,
  FileText,
  Upload,
  CheckCircle2,
  Award,
  AlertCircle,
  ExternalLink,
  Users,
  X,
  Send,
  Sparkles,
  Paperclip,
  Check,
  Edit3,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { LMSAssignment, LMSSubmission, User } from '../../types';

export const LMSAssignmentsView: React.FC = () => {
  const {
    currentUser,
    users,
    lmsAssignments,
    lmsSubmissions,
    saveLMSAssignment,
    deleteLMSAssignment,
    submitLMSAssignment,
    gradeLMSSubmission,
    branding,
    classes,
  } = useApp();

  const isTeacher = currentUser.role === 'TEACHER';
  const isSuperAdmin = currentUser.role === 'SUPER_ADMIN';
  const isStudent = currentUser.role === 'STUDENT';
  const canManage = isTeacher || isSuperAdmin;

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedClassFilter, setSelectedClassFilter] = useState<string>('ALL');
  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState<string>('ALL');

  // Modals state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [viewSubmissionsAssignment, setViewSubmissionsAssignment] = useState<LMSAssignment | null>(null);
  const [activeSubmissionStudent, setActiveSubmissionStudent] = useState<LMSAssignment | null>(null);
  const [gradeModalSubmission, setGradeModalSubmission] = useState<LMSSubmission | null>(null);

  // Create Assignment Form State
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('Pemrograman Web & PBO');
  const [selectedClasses, setSelectedClasses] = useState<string[]>(['11-RPL-A']);
  const [description, setDescription] = useState('');
  const [attachmentUrl, setAttachmentUrl] = useState('');
  const [attachmentName, setAttachmentName] = useState('');
  const [dueDate, setDueDate] = useState(
    new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
  );
  const [dueTime, setDueTime] = useState('23:59');
  const [maxScore, setMaxScore] = useState(100);

  // Student Submission Form State
  const [submitText, setSubmitText] = useState('');
  const [submitLink, setSubmitLink] = useState('');
  const [submitFileName, setSubmitFileName] = useState('');
  const [submitNotes, setSubmitNotes] = useState('');

  // Grading Form State
  const [inputGrade, setInputGrade] = useState<number>(90);
  const [inputFeedback, setInputFeedback] = useState('');

  // Comprehensive classes list from Manajemen Kelas and users
  const availableClasses = useMemo(() => {
    const list = new Set<string>();
    classes.forEach((c) => {
      if (c.name) list.add(c.name.trim());
    });
    users.forEach((u) => {
      if (u.classSection) list.add(u.classSection.trim());
    });
    if (list.size === 0) {
      ['11-RPL-A', '11-MM-B', '11-TKJ-1', '10-RPL-1', '12-RPL-1'].forEach((c) => list.add(c));
    }
    return Array.from(list).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  }, [classes, users]);

  // Unique subjects
  const availableSubjects = useMemo(() => {
    const list = new Set<string>();
    lmsAssignments.forEach((a) => list.add(a.subject));
    return Array.from(list).sort();
  }, [lmsAssignments]);

  // Filtered assignments
  const displayedAssignments = useMemo(() => {
    return lmsAssignments.filter((asg) => {
      // If student, only show assignments targeted for student's class
      if (isStudent && currentUser.classSection && !asg.target_classes.includes(currentUser.classSection)) {
        return false;
      }
      if (selectedClassFilter !== 'ALL' && !asg.target_classes.includes(selectedClassFilter)) {
        return false;
      }
      if (selectedSubjectFilter !== 'ALL' && asg.subject !== selectedSubjectFilter) {
        return false;
      }
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        return (
          asg.title.toLowerCase().includes(q) ||
          asg.subject.toLowerCase().includes(q) ||
          asg.teacher_name.toLowerCase().includes(q) ||
          asg.description.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [lmsAssignments, isStudent, currentUser.classSection, selectedClassFilter, selectedSubjectFilter, searchQuery]);

  // Handle Class Multi-Select Checkbox
  const toggleClassSelection = (cls: string) => {
    setSelectedClasses((prev) =>
      prev.includes(cls) ? prev.filter((c) => c !== cls) : [...prev, cls]
    );
  };

  const handleSaveAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedClasses.length === 0) {
      alert('Pilih minimal 1 kelas target tugas!');
      return;
    }

    const newAsg: LMSAssignment = {
      assignment_id: `lms-asg-${Date.now()}`,
      title: title.trim(),
      subject: subject.trim(),
      teacher_id: currentUser.id,
      teacher_name: currentUser.name,
      target_classes: selectedClasses,
      description: description.trim(),
      attachment_url: attachmentUrl.trim() || undefined,
      attachment_name: attachmentName.trim() || undefined,
      due_date: dueDate,
      due_time: dueTime,
      max_score: Number(maxScore) || 100,
      created_at: new Date().toISOString(),
      status: 'PUBLISHED',
    };

    saveLMSAssignment(newAsg);
    setIsCreateModalOpen(false);

    // Reset Form
    setTitle('');
    setDescription('');
    setAttachmentUrl('');
    setAttachmentName('');
  };

  const handleStudentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSubmissionStudent) return;

    const newSub: LMSSubmission = {
      submission_id: `lms-sub-${activeSubmissionStudent.assignment_id}-${currentUser.id}`,
      assignment_id: activeSubmissionStudent.assignment_id,
      student_id: currentUser.id,
      student_name: currentUser.name,
      student_class: currentUser.classSection || '11-RPL-A',
      submitted_at: new Date().toISOString(),
      content_text: submitText.trim() || undefined,
      attachment_url: submitLink.trim() || undefined,
      attachment_name: submitFileName.trim() || undefined,
      notes: submitNotes.trim() || undefined,
      status: 'SUBMITTED',
    };

    submitLMSAssignment(newSub);
    setActiveSubmissionStudent(null);
    setSubmitText('');
    setSubmitLink('');
    setSubmitFileName('');
    setSubmitNotes('');
  };

  const handleGradeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!gradeModalSubmission) return;

    gradeLMSSubmission(gradeModalSubmission.submission_id, inputGrade, inputFeedback);
    setGradeModalSubmission(null);
  };

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="rounded-3xl bg-linear-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-semibold text-indigo-200 border border-white/15">
              <BookOpen className="w-3.5 h-3.5" />
              <span>Learning Management System (LMS) & Tasks Desk</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
              TUGAS & PEMBELAJARAN DIGITAL
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              Platform kolaboratif penugasan materi, pengumpulan proyek, dan penilaian terpadu untuk seluruh kelas dan siswa {branding.school_name}.
            </p>
          </div>

          {canManage && (
            <div className="flex gap-3 shrink-0">
              <button
                id="btn-create-assignment"
                onClick={() => setIsCreateModalOpen(true)}
                className="px-5 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg transition flex items-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Buat Tugas Baru</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Filter and Search */}
      <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-2xs flex flex-col md:flex-row items-center justify-between gap-4 text-xs">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Cari judul tugas, mata pelajaran, atau guru..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-hidden focus:border-indigo-600"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* Class Filter */}
          <div className="flex items-center gap-1.5">
            <span className="font-bold text-slate-500">Kelas:</span>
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

          {/* Subject Filter */}
          {availableSubjects.length > 0 && (
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-slate-500">Mapel:</span>
              <select
                value={selectedSubjectFilter}
                onChange={(e) => setSelectedSubjectFilter(e.target.value)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-800 focus:outline-hidden focus:border-indigo-600"
              >
                <option value="ALL">Semua Mapel</option>
                {availableSubjects.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Assignments Grid */}
      {displayedAssignments.length === 0 ? (
        <div className="p-12 text-center bg-white border border-slate-200 rounded-3xl shadow-2xs">
          <BookOpen className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-slate-700">Belum Ada Tugas Aktif</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
            {isStudent
              ? 'Tidak ada tugas yang tertagih untuk kelas Anda saat ini. Cek kembali secara berkala!'
              : 'Belum ada tugas yang dipublikasikan. Klik "Buat Tugas Baru" untuk mulai memberikan tugas.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {displayedAssignments.map((asg) => {
            const assignmentSubs = lmsSubmissions.filter((s) => s.assignment_id === asg.assignment_id);
            const studentSub = isStudent
              ? lmsSubmissions.find((s) => s.assignment_id === asg.assignment_id && s.student_id === currentUser.id)
              : null;

            const isPastDue = new Date(`${asg.due_date}T${asg.due_time || '23:59'}`) < new Date();

            return (
              <div
                key={asg.assignment_id}
                className="p-5 bg-white border border-slate-200 rounded-2xl shadow-2xs hover:border-indigo-300 hover:shadow-md transition flex flex-col justify-between"
              >
                <div>
                  {/* Subject Tag & Target Classes */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                    <span className="px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider bg-indigo-50 text-indigo-700 border border-indigo-200">
                      {asg.subject}
                    </span>

                    <div className="flex items-center gap-1">
                      {asg.target_classes.map((cls) => (
                        <span
                          key={cls}
                          className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 text-slate-700"
                        >
                          {cls}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Title & Description */}
                  <div className="py-3">
                    <h4 className="text-sm font-bold text-slate-900 leading-snug">{asg.title}</h4>
                    <p className="text-xs text-slate-600 line-clamp-3 mt-1.5 leading-relaxed">
                      {asg.description}
                    </p>

                    {asg.attachment_name && (
                      <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700">
                        <Paperclip className="w-3.5 h-3.5 text-indigo-600" />
                        <span className="truncate max-w-48">{asg.attachment_name}</span>
                        {asg.attachment_url && (
                          <a
                            href={asg.attachment_url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-indigo-600 hover:text-indigo-800 ml-1"
                          >
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Schedule Details */}
                  <div className="p-3 bg-slate-50 rounded-xl space-y-1.5 text-xs text-slate-600 mb-3">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Guru Pengampu:</span>
                      <span className="font-semibold text-slate-800">{asg.teacher_name}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Tenggat Waktu:</span>
                      <span className={`font-bold ${isPastDue ? 'text-rose-600' : 'text-slate-800'}`}>
                        {asg.due_date} • {asg.due_time} {isPastDue && '(Berakhir)'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Nilai Maksimal:</span>
                      <span className="font-bold text-indigo-700">{asg.max_score} Poin</span>
                    </div>
                  </div>
                </div>

                {/* Bottom Actions based on Role */}
                <div className="pt-3 border-t border-slate-100">
                  {isStudent ? (
                    <div>
                      {studentSub ? (
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5">
                            {studentSub.status === 'GRADED' ? (
                              <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-black">
                                Nilai: {studentSub.grade}/{asg.max_score}
                              </span>
                            ) : (
                              <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-xs font-bold">
                                Sudah Dikumpulkan ✓
                              </span>
                            )}
                          </div>
                          <button
                            onClick={() => {
                              setActiveSubmissionStudent(asg);
                              setSubmitText(studentSub.content_text || '');
                              setSubmitLink(studentSub.attachment_url || '');
                              setSubmitFileName(studentSub.attachment_name || '');
                              setSubmitNotes(studentSub.notes || '');
                            }}
                            className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer transition"
                          >
                            Lihat / Edit Pengumpulan
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => {
                            setActiveSubmissionStudent(asg);
                            setSubmitText('');
                            setSubmitLink('');
                            setSubmitFileName('');
                            setSubmitNotes('');
                          }}
                          className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-sm transition flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <Upload className="w-4 h-4" />
                          <span>Kumpulkan Tugas Ini</span>
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="flex items-center justify-between">
                      <div className="text-xs text-slate-500 font-medium">
                        <span className="font-bold text-indigo-700">{assignmentSubs.length}</span> Siswa Mengumpulkan
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => setViewSubmissionsAssignment(asg)}
                          className="px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs transition cursor-pointer flex items-center gap-1"
                        >
                          <Users className="w-3.5 h-3.5" />
                          <span>Periksa & Nilai ({assignmentSubs.length})</span>
                        </button>
                        {canManage && (
                          <button
                            onClick={() => {
                              if (confirm('Hapus tugas ini beserta seluruh pengumpulan siswa?')) {
                                deleteLMSAssignment(asg.assignment_id);
                              }
                            }}
                            className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition cursor-pointer"
                            title="Hapus Tugas"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* CREATE ASSIGNMENT MODAL */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-slate-100 space-y-4 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-indigo-50 text-indigo-700">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Publikasikan Tugas LMS Baru</h3>
                  <p className="text-xs text-slate-500">Penugasan materi & proyek untuk kelas tertentu</p>
                </div>
              </div>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveAssignment} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Judul Tugas *</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Tugas 1: Algoritma & Perancangan Wireframe UI"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-hidden focus:border-indigo-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Mata Pelajaran *</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Pemrograman Web / Jaringan"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-hidden focus:border-indigo-600"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Nilai Maksimal</label>
                  <input
                    type="number"
                    min={10}
                    max={100}
                    value={maxScore}
                    onChange={(e) => setMaxScore(Number(e.target.value))}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-hidden focus:border-indigo-600"
                  />
                </div>
              </div>

              {/* Target Classes Multi-select */}
              <div>
                <label className="block font-bold text-slate-700 mb-1.5">
                  Target Kelas (Bisa Pilih Lebih Dari 1 Kelas) *
                </label>
                <div className="flex flex-wrap gap-2 p-3 bg-slate-50 border border-slate-200 rounded-xl">
                  {availableClasses.map((cls) => {
                    const isSelected = selectedClasses.includes(cls);
                    return (
                      <button
                        key={cls}
                        type="button"
                        onClick={() => toggleClassSelection(cls)}
                        className={`px-3 py-1.5 rounded-lg font-bold text-xs transition cursor-pointer flex items-center gap-1.5 ${
                          isSelected
                            ? 'bg-indigo-600 text-white shadow-xs'
                            : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {isSelected && <Check className="w-3.5 h-3.5" />}
                        <span>{cls}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Deskripsi & Petunjuk Pengerjaan *</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Jelaskan instruksi tugas, format pengumpulan file, dan kriteria penilaian..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-hidden focus:border-indigo-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Nama File Panduan/Lampiran</label>
                  <input
                    type="text"
                    placeholder="Contoh: Modul_Tugas_Praktik.pdf"
                    value={attachmentName}
                    onChange={(e) => setAttachmentName(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-hidden focus:border-indigo-600"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Link URL Lampiran</label>
                  <input
                    type="url"
                    placeholder="https://drive.google.com/..."
                    value={attachmentUrl}
                    onChange={(e) => setAttachmentUrl(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-hidden focus:border-indigo-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Tenggat Tanggal *</label>
                  <input
                    type="date"
                    required
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-hidden focus:border-indigo-600"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Tenggat Jam *</label>
                  <input
                    type="time"
                    required
                    value={dueTime}
                    onChange={(e) => setDueTime(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-hidden focus:border-indigo-600"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-50 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold cursor-pointer shadow-sm"
                >
                  Publikasikan Tugas
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* STUDENT SUBMIT TASK MODAL */}
      {activeSubmissionStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 space-y-4 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider">
                  Pengumpulan Tugas Siswa
                </span>
                <h3 className="text-base font-bold text-slate-900">{activeSubmissionStudent.title}</h3>
              </div>
              <button
                onClick={() => setActiveSubmissionStudent(null)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleStudentSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Rangkuman / Jawaban Teks *</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Tuliskan jawaban, penjelasan proyek, atau ringkasan tugas yang dikerjakan..."
                  value={submitText}
                  onChange={(e) => setSubmitText(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-hidden focus:border-indigo-600"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Link Dokumen / GitHub / Figma / Drive</label>
                <input
                  type="url"
                  placeholder="https://github.com/... atau link dokumen cloud"
                  value={submitLink}
                  onChange={(e) => setSubmitLink(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-hidden focus:border-indigo-600"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Nama File / Judul Lampiran</label>
                <input
                  type="text"
                  placeholder="Contoh: Laporan_Kevin_11RPLA.pdf"
                  value={submitFileName}
                  onChange={(e) => setSubmitFileName(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-hidden focus:border-indigo-600"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Catatan Tambahan untuk Guru</label>
                <input
                  type="text"
                  placeholder="Opsional: pertanyaan atau kendala yang dialami"
                  value={submitNotes}
                  onChange={(e) => setSubmitNotes(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-hidden focus:border-indigo-600"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setActiveSubmissionStudent(null)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-50 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold cursor-pointer shadow-sm flex items-center gap-1.5"
                >
                  <Send className="w-4 h-4" />
                  <span>Kirim Pengumpulan</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TEACHER VIEW SUBMISSIONS DRAWER / MODAL */}
      {viewSubmissionsAssignment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-3xl w-full p-6 shadow-2xl border border-slate-100 space-y-4 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider">
                  Daftar Pengumpulan Tugas Siswa
                </span>
                <h3 className="text-base font-bold text-slate-900">{viewSubmissionsAssignment.title}</h3>
                <p className="text-xs text-slate-500">
                  Target Kelas: {viewSubmissionsAssignment.target_classes.join(', ')} • Max Nilai:{' '}
                  {viewSubmissionsAssignment.max_score} Poin
                </p>
              </div>
              <button
                onClick={() => setViewSubmissionsAssignment(null)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* List of submissions */}
            {(() => {
              const subs = lmsSubmissions.filter(
                (s) => s.assignment_id === viewSubmissionsAssignment.assignment_id
              );
              if (subs.length === 0) {
                return (
                  <div className="p-8 text-center bg-slate-50 rounded-2xl">
                    <Users className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="text-xs text-slate-600 font-bold">Belum Ada Siswa yang Mengumpulkan</p>
                    <p className="text-[11px] text-slate-400">Siswa di kelas target akan muncul di sini setelah mengumpulkan tugas.</p>
                  </div>
                );
              }
              return (
                <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                  {subs.map((sub) => (
                    <div
                      key={sub.submission_id}
                      className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs"
                    >
                      <div className="space-y-1 max-w-xl">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900 text-sm">{sub.student_name}</span>
                          <span className="px-2 py-0.5 rounded bg-white border border-slate-200 text-[10px] font-bold text-slate-600">
                            {sub.student_class}
                          </span>
                          <span className="text-[10px] text-slate-400">{sub.submitted_at?.slice(0, 16).replace('T', ' ')}</span>
                        </div>

                        {sub.content_text && (
                          <p className="text-slate-700 text-xs leading-relaxed line-clamp-2">{sub.content_text}</p>
                        )}

                        {sub.attachment_url && (
                          <a
                            href={sub.attachment_url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-indigo-600 font-semibold hover:underline"
                          >
                            <Paperclip className="w-3 h-3" />
                            <span>{sub.attachment_name || 'Lihat File Lampiran'}</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}

                        {sub.status === 'GRADED' && (
                          <div className="mt-2 p-2 bg-emerald-50 border border-emerald-100 rounded-lg text-[11px] text-emerald-900">
                            <span className="font-bold text-emerald-700">Komentar Guru: </span>
                            {sub.feedback || 'Nilai tersimpan.'}
                          </div>
                        )}
                      </div>

                      <div className="flex flex-col sm:flex-row items-end md:items-center gap-2 shrink-0">
                        {sub.status === 'GRADED' ? (
                          <div className="text-right">
                            <span className="text-sm font-black text-emerald-700 bg-emerald-100 px-3 py-1 rounded-xl">
                              {sub.grade} / {viewSubmissionsAssignment.max_score}
                            </span>
                            <button
                              onClick={() => {
                                setGradeModalSubmission(sub);
                                setInputGrade(sub.grade || 90);
                                setInputFeedback(sub.feedback || '');
                              }}
                              className="block text-[11px] text-indigo-600 hover:underline mt-1 cursor-pointer"
                            >
                              Edit Nilai
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => {
                              setGradeModalSubmission(sub);
                              setInputGrade(85);
                              setInputFeedback('Bagus, tugas telah diperiksa.');
                            }}
                            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-xs cursor-pointer flex items-center gap-1.5"
                          >
                            <Award className="w-4 h-4" />
                            <span>Beri Nilai</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              );
            })()}

            <div className="pt-3 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={() => setViewSubmissionsAssignment(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* GRADE SUBMISSION MODAL */}
      {gradeModalSubmission && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-emerald-50 text-emerald-700">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Penilaian Tugas Siswa</h3>
                  <p className="text-xs text-slate-500">{gradeModalSubmission.student_name} ({gradeModalSubmission.student_class})</p>
                </div>
              </div>
              <button
                onClick={() => setGradeModalSubmission(null)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleGradeSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Skor Nilai (0 - 100) *</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  required
                  value={inputGrade}
                  onChange={(e) => setInputGrade(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-black text-lg text-slate-900 focus:outline-hidden focus:border-indigo-600"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Catatan & Masukan Guru (Feedback) *</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Tuliskan evaluasi, masukan perbaikan, atau apresiasi untuk siswa..."
                  value={inputFeedback}
                  onChange={(e) => setInputFeedback(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-hidden focus:border-indigo-600"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setGradeModalSubmission(null)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-50 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer shadow-sm"
                >
                  Simpan & Kirim Nilai
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
