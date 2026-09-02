import React, { useState, useMemo } from 'react';
import {
  Calendar,
  Plus,
  Search,
  Filter,
  MapPin,
  Clock,
  Users,
  CheckCircle2,
  Tag,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  X,
  Check,
  AlertCircle,
  Briefcase,
  Compass,
  GraduationCap,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { EventCategory, SchoolEvent } from '../../types';

export const EventsCalendarView: React.FC = () => {
  const {
    currentUser,
    users,
    schoolEvents,
    saveSchoolEvent,
    deleteSchoolEvent,
    branding,
  } = useApp();

  const isTeacher = currentUser.role === 'TEACHER';
  const isSuperAdmin = currentUser.role === 'SUPER_ADMIN';
  const isStudent = currentUser.role === 'STUDENT';
  const canManage = isTeacher || isSuperAdmin;

  const [currentMonthDate, setCurrentMonthDate] = useState(new Date(2026, 8, 1)); // September 2026
  const [viewMode, setViewMode] = useState<'CALENDAR' | 'LIST'>('CALENDAR');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('ALL');
  const [selectedClassFilter, setSelectedClassFilter] = useState<string>('ALL');

  // Modal State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedEventDetail, setSelectedEventDetail] = useState<SchoolEvent | null>(null);

  // Create Form State
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<EventCategory>('COMPUTATIONAL_THINKING');
  const [selectedClasses, setSelectedClasses] = useState<string[]>(['11-RPL-A', '11-MM-B']);
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('Laboratorium Komputer & Multimedia');
  const [startDate, setStartDate] = useState('2026-09-10');
  const [startTime, setStartTime] = useState('08:00');
  const [endDate, setEndDate] = useState('2026-09-10');
  const [endTime, setEndTime] = useState('14:30');
  const [assignedTeacherId, setAssignedTeacherId] = useState(currentUser.id);
  const [assignedStudentIds, setAssignedStudentIds] = useState<string[]>([]);

  // Unique list of classes
  const availableClasses = useMemo(() => {
    const setCls = new Set<string>();
    users.forEach((u) => {
      if (u.classSection) setCls.add(u.classSection);
    });
    if (setCls.size === 0) {
      ['11-RPL-A', '11-MM-B', '11-TKJ-1', '10-RPL-1', '12-RPL-1'].forEach((c) => setCls.add(c));
    }
    return Array.from(setCls).sort();
  }, [users]);

  // Teachers list
  const teachersList = useMemo(() => {
    return users.filter((u) => u.role === 'TEACHER' || u.role === 'SUPER_ADMIN');
  }, [users]);

  // Students list
  const studentsList = useMemo(() => {
    return users.filter((u) => u.role === 'STUDENT');
  }, [users]);

  // Filtered Events
  const displayedEvents = useMemo(() => {
    return schoolEvents.filter((ev) => {
      // If student, filter to events containing their class or assigned to them
      if (isStudent) {
        const matchesClass = currentUser.classSection && ev.target_classes.includes(currentUser.classSection);
        const matchesAssigned = ev.assigned_student_ids?.includes(currentUser.id);
        if (!matchesClass && !matchesAssigned && ev.target_classes.length > 0) {
          return false;
        }
      }

      if (selectedCategoryFilter !== 'ALL' && ev.category !== selectedCategoryFilter) {
        return false;
      }
      if (selectedClassFilter !== 'ALL' && !ev.target_classes.includes(selectedClassFilter)) {
        return false;
      }
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        return (
          ev.title.toLowerCase().includes(q) ||
          ev.description.toLowerCase().includes(q) ||
          ev.location.toLowerCase().includes(q) ||
          ev.teacher_name.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [schoolEvents, isStudent, currentUser.classSection, currentUser.id, selectedCategoryFilter, selectedClassFilter, searchQuery]);

  const toggleClassSelection = (cls: string) => {
    setSelectedClasses((prev) =>
      prev.includes(cls) ? prev.filter((c) => c !== cls) : [...prev, cls]
    );
  };

  const getCategoryMeta = (cat: EventCategory) => {
    switch (cat) {
      case 'COMPUTATIONAL_THINKING':
        return {
          label: 'Computational Thinking (CT)',
          color: 'bg-teal-50 text-teal-700 border-teal-200',
          badge: 'bg-teal-500',
        };
      case 'FIELDTRIP':
        return {
          label: 'Fieldtrip & Industri',
          color: 'bg-blue-50 text-blue-700 border-blue-200',
          badge: 'bg-blue-500',
        };
      case 'WORKSHOP':
        return {
          label: 'Workshop & Bootcamp',
          color: 'bg-indigo-50 text-indigo-700 border-indigo-200',
          badge: 'bg-indigo-500',
        };
      case 'EXAM':
        return {
          label: 'Uji Kompetensi / Ujian',
          color: 'bg-purple-50 text-purple-700 border-purple-200',
          badge: 'bg-purple-500',
        };
      case 'INTERNSHIP':
        return {
          label: 'Internship & Magang PKL',
          color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
          badge: 'bg-emerald-500',
        };
      case 'COMPETITION':
        return {
          label: 'Lomba & Kompetisi',
          color: 'bg-amber-50 text-amber-700 border-amber-200',
          badge: 'bg-amber-500',
        };
      default:
        return {
          label: 'Kegiatan Umum Sekolah',
          color: 'bg-slate-50 text-slate-700 border-slate-200',
          badge: 'bg-slate-500',
        };
    }
  };

  const handleSaveEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedClasses.length === 0) {
      alert('Pilih minimal 1 kelas target event!');
      return;
    }

    const teacher = users.find((u) => u.id === assignedTeacherId) || currentUser;

    const newEvent: SchoolEvent = {
      event_id: `ev-${Date.now()}`,
      title: title.trim(),
      category: category,
      description: description.trim(),
      target_classes: selectedClasses,
      assigned_student_ids: assignedStudentIds.length > 0 ? assignedStudentIds : undefined,
      teacher_id: teacher.id,
      teacher_name: teacher.name,
      location: location.trim(),
      start_date: startDate,
      start_time: startTime,
      end_date: endDate,
      end_time: endTime,
      created_by_role: currentUser.role,
      status: 'UPCOMING',
      created_at: new Date().toISOString(),
    };

    saveSchoolEvent(newEvent);
    setIsCreateModalOpen(false);

    // Reset Form
    setTitle('');
    setDescription('');
  };

  // Calendar Day Generation Logic
  const monthYearStr = currentMonthDate.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
  const year = currentMonthDate.getFullYear();
  const month = currentMonthDate.getMonth();
  const firstDayOfWeek = new Date(year, month, 1).getDay(); // 0 = Sunday
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const calendarDays = useMemo(() => {
    const days = [];
    // Blank days for previous month
    for (let i = 0; i < firstDayOfWeek; i++) {
      days.push({ dayNumber: null, dateStr: '' });
    }
    // Days in current month
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      days.push({ dayNumber: d, dateStr });
    }
    return days;
  }, [year, month, firstDayOfWeek, daysInMonth]);

  const prevMonth = () => {
    setCurrentMonthDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentMonthDate(new Date(year, month + 1, 1));
  };

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="rounded-3xl bg-linear-to-r from-slate-900 via-slate-800 to-teal-950 text-white p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-semibold text-teal-200 border border-white/15">
              <Calendar className="w-3.5 h-3.5" />
              <span>School Events & Class Activities Calendar</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
              KALENDER EVENT & AGENDA KELAS
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              Pengaturan agenda Computational Thinking (CT), Fieldtrip, Penugasan Magang/PKL, dan Workshop multi-kelas {branding.school_name}.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div className="flex bg-white/10 p-1 rounded-xl border border-white/15 text-xs font-bold">
              <button
                onClick={() => setViewMode('CALENDAR')}
                className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                  viewMode === 'CALENDAR' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-300 hover:text-white'
                }`}
              >
                Tampilan Kalender
              </button>
              <button
                onClick={() => setViewMode('LIST')}
                className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                  viewMode === 'LIST' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-300 hover:text-white'
                }`}
              >
                Daftar List
              </button>
            </div>

            {canManage && (
              <button
                id="btn-create-event"
                onClick={() => {
                  setAssignedTeacherId(currentUser.id);
                  setIsCreateModalOpen(true);
                }}
                className="px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs shadow-md transition flex items-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Buat Event Kelas</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-2xs flex flex-col md:flex-row items-center justify-between gap-4 text-xs">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Cari nama event, lokasi, atau guru..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-hidden focus:border-teal-600"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* Class Filter */}
          <div className="flex items-center gap-1.5">
            <span className="font-bold text-slate-500">Kelas:</span>
            <select
              value={selectedClassFilter}
              onChange={(e) => setSelectedClassFilter(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-800 focus:outline-hidden focus:border-teal-600"
            >
              <option value="ALL">Semua Kelas</option>
              {availableClasses.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Category Filter */}
          <div className="flex items-center gap-1.5">
            <span className="font-bold text-slate-500">Kategori:</span>
            <select
              value={selectedCategoryFilter}
              onChange={(e) => setSelectedCategoryFilter(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-800 focus:outline-hidden focus:border-teal-600"
            >
              <option value="ALL">Semua Kategori</option>
              <option value="COMPUTATIONAL_THINKING">Computational Thinking (CT)</option>
              <option value="FIELDTRIP">Fieldtrip & Kunjungan</option>
              <option value="WORKSHOP">Workshop & Pelatihan</option>
              <option value="INTERNSHIP">Internship & Magang PKL</option>
              <option value="EXAM">Uji Kompetensi / Ujian</option>
              <option value="COMPETITION">Lomba & Kompetisi</option>
            </select>
          </div>
        </div>
      </div>

      {/* CALENDAR VIEW */}
      {viewMode === 'CALENDAR' && (
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-2xs space-y-4">
          {/* Calendar Header Navigation */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <h3 className="text-lg font-black text-slate-900 capitalize">{monthYearStr}</h3>
              <span className="px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-700 text-xs font-bold border border-teal-200">
                {displayedEvents.length} Event Terdaftar
              </span>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={prevMonth}
                className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 transition cursor-pointer"
                title="Bulan Sebelumnya"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setCurrentMonthDate(new Date(2026, 8, 1))}
                className="px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 transition cursor-pointer"
              >
                Hari Ini
              </button>
              <button
                onClick={nextMonth}
                className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 transition cursor-pointer"
                title="Bulan Berikutnya"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Days of Week Header */}
          <div className="grid grid-cols-7 gap-2 text-center text-xs font-black text-slate-400 py-1 uppercase tracking-wider">
            <span>Min</span>
            <span>Sen</span>
            <span>Sel</span>
            <span>Rab</span>
            <span>Kam</span>
            <span>Jum</span>
            <span>Sab</span>
          </div>

          {/* Calendar Day Grid */}
          <div className="grid grid-cols-7 gap-2">
            {calendarDays.map((cd, idx) => {
              if (!cd.dayNumber) {
                return (
                  <div
                    key={`blank-${idx}`}
                    className="min-h-28 p-2 rounded-2xl bg-slate-50/50 border border-transparent"
                  />
                );
              }

              const dayEvents = displayedEvents.filter((ev) => ev.start_date === cd.dateStr);
              const isToday = cd.dateStr === '2026-09-02' || cd.dateStr === new Date().toISOString().slice(0, 10);

              return (
                <div
                  key={cd.dateStr}
                  className={`min-h-28 p-2 rounded-2xl border transition flex flex-col justify-between ${
                    isToday
                      ? 'bg-teal-50/40 border-teal-300 shadow-2xs'
                      : 'bg-white border-slate-200/80 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-xs font-black w-6 h-6 rounded-full flex items-center justify-center ${
                        isToday ? 'bg-teal-600 text-white' : 'text-slate-700'
                      }`}
                    >
                      {cd.dayNumber}
                    </span>
                    {dayEvents.length > 0 && (
                      <span className="text-[10px] font-bold text-slate-400">{dayEvents.length} ev</span>
                    )}
                  </div>

                  <div className="space-y-1 mt-1 overflow-y-auto max-h-20">
                    {dayEvents.map((ev) => {
                      const meta = getCategoryMeta(ev.category);
                      return (
                        <div
                          key={ev.event_id}
                          onClick={() => setSelectedEventDetail(ev)}
                          className={`p-1.5 rounded-lg text-[10px] font-bold truncate cursor-pointer transition border ${meta.color}`}
                          title={`${ev.title} (${ev.start_time})`}
                        >
                          <span className="block truncate">
                            {ev.start_time} {ev.title}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* LIST VIEW */}
      {viewMode === 'LIST' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {displayedEvents.map((ev) => {
            const meta = getCategoryMeta(ev.category);
            return (
              <div
                key={ev.event_id}
                className="p-5 bg-white border border-slate-200 rounded-2xl shadow-2xs hover:border-teal-300 hover:shadow-md transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                    <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider border ${meta.color}`}>
                      {meta.label}
                    </span>

                    <div className="flex items-center gap-1">
                      {ev.target_classes.map((cls) => (
                        <span
                          key={cls}
                          className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 text-slate-700"
                        >
                          {cls}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="py-3">
                    <h4 className="text-sm font-bold text-slate-900 leading-snug">{ev.title}</h4>
                    <p className="text-xs text-slate-600 line-clamp-3 mt-1.5 leading-relaxed">
                      {ev.description}
                    </p>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl space-y-1.5 text-xs text-slate-600 mb-3">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                      <span className="font-semibold text-slate-800">
                        {ev.start_date} {ev.end_date !== ev.start_date ? `s/d ${ev.end_date}` : ''}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>
                        {ev.start_time} - {ev.end_time} WIB
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{ev.location}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">Penanggung Jawab: {ev.teacher_name}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <button
                    onClick={() => setSelectedEventDetail(ev)}
                    className="px-3.5 py-1.5 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-700 text-xs font-bold transition cursor-pointer"
                  >
                    Lihat Rincian Agenda
                  </button>

                  {canManage && (
                    <button
                      onClick={() => {
                        if (confirm('Hapus event agenda ini?')) {
                          deleteSchoolEvent(ev.event_id);
                        }
                      }}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition cursor-pointer"
                      title="Hapus Event"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* CREATE EVENT MODAL */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-slate-100 space-y-4 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-teal-50 text-teal-700">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Buat Event / Agenda Sekolah Baru</h3>
                  <p className="text-xs text-slate-500">Pilih multi-kelas agar notifikasi terkirim otomatis</p>
                </div>
              </div>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEvent} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Judul Event / Kegiatan *</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Computational Thinking (CT) Challenge Tahap 1"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-hidden focus:border-teal-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Kategori Event *</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as EventCategory)}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-hidden focus:border-teal-600"
                  >
                    <option value="COMPUTATIONAL_THINKING">Computational Thinking (CT)</option>
                    <option value="FIELDTRIP">Fieldtrip & Kunjungan Industri</option>
                    <option value="WORKSHOP">Workshop & Pelatihan</option>
                    <option value="INTERNSHIP">Internship & Magang PKL</option>
                    <option value="EXAM">Uji Kompetensi / Ujian</option>
                    <option value="COMPETITION">Lomba & Kompetisi</option>
                    <option value="GENERAL">Kegiatan Umum Sekolah</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Guru Penanggung Jawab *</label>
                  <select
                    value={assignedTeacherId}
                    onChange={(e) => setAssignedTeacherId(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-hidden focus:border-teal-600"
                  >
                    {teachersList.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name} {t.isMentor ? '(Guru Pembimbing)' : ''}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Multi-Select Target Classes */}
              <div>
                <label className="block font-bold text-slate-700 mb-1.5">
                  Target Kelas Siswa (Bisa Pilih Lebih Dari 1 Kelas) *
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
                            ? 'bg-teal-600 text-white shadow-xs'
                            : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {isSelected && <Check className="w-3.5 h-3.5" />}
                        <span>{cls}</span>
                      </button>
                    );
                  })}
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  Siswa yang terdaftar di kelas yang dicentang akan otomatis menerima event di kalender & notifikasi.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Tanggal Mulai *</label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-hidden focus:border-teal-600"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Jam Mulai *</label>
                  <input
                    type="time"
                    required
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-hidden focus:border-teal-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Tanggal Selesai *</label>
                  <input
                    type="date"
                    required
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-hidden focus:border-teal-600"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Jam Selesai *</label>
                  <input
                    type="time"
                    required
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-hidden focus:border-teal-600"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Lokasi / Ruangan *</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Lab Komputer 1 / Aula Graha Edukasi / PT ABC"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-hidden focus:border-teal-600"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Deskripsi & Rincian Agenda *</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Tuliskan jadwal, instruksi peralatan yang wajib dibawa siswa, dll..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-hidden focus:border-teal-600"
                />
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
                  className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold cursor-pointer shadow-sm"
                >
                  Simpan & Terbitkan Event
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EVENT DETAIL MODAL */}
      {selectedEventDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 space-y-4 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <span className="text-[10px] font-bold text-teal-600 uppercase tracking-wider">
                  Rincian Agenda Kegiatan
                </span>
                <h3 className="text-base font-bold text-slate-900">{selectedEventDetail.title}</h3>
              </div>
              <button
                onClick={() => setSelectedEventDetail(null)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex flex-wrap gap-1.5">
                <span
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider border ${
                    getCategoryMeta(selectedEventDetail.category).color
                  }`}
                >
                  {getCategoryMeta(selectedEventDetail.category).label}
                </span>

                {selectedEventDetail.target_classes.map((cls) => (
                  <span
                    key={cls}
                    className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 text-slate-700"
                  >
                    Kelas: {cls}
                  </span>
                ))}
              </div>

              <div className="p-3 bg-slate-50 rounded-2xl space-y-2 text-slate-700">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-teal-600 shrink-0" />
                  <span className="font-bold text-slate-900">
                    {selectedEventDetail.start_date} {selectedEventDetail.end_date !== selectedEventDetail.start_date ? `s/d ${selectedEventDetail.end_date}` : ''}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-slate-500 shrink-0" />
                  <span>
                    {selectedEventDetail.start_time} - {selectedEventDetail.end_time} WIB
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-slate-500 shrink-0" />
                  <span>{selectedEventDetail.location}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-slate-500 shrink-0" />
                  <span>Guru Pembimbing / Penanggung Jawab: {selectedEventDetail.teacher_name}</span>
                </div>
              </div>

              <div>
                <h4 className="font-bold text-slate-800 mb-1">Deskripsi Lengkap:</h4>
                <p className="text-slate-600 leading-relaxed bg-slate-50/50 p-3 rounded-xl border border-slate-100">
                  {selectedEventDetail.description}
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedEventDetail(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
