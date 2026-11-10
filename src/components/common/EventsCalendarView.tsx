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
  Edit2,
  Trash2,
  Layers,
  Building2,
  CheckCheck,
  Info,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { EventCategory, SchoolEvent, SchoolClass } from '../../types';

interface ClassItemDetail {
  name: string;
  gradeLevel: string;
  major?: string;
  studentCount: number;
  inManagement: boolean;
}

export const EventsCalendarView: React.FC = () => {
  const {
    currentUser,
    users,
    schoolEvents,
    saveSchoolEvent,
    deleteSchoolEvent,
    branding,
    classes,
    saveClass,
  } = useApp();

  const isTeacher = currentUser.role === 'TEACHER';
  const isSuperAdmin = currentUser.role === 'SUPER_ADMIN';
  const isPrincipal = currentUser.role === 'PRINCIPAL';
  const isCsi = currentUser.role === 'CSI';
  const isStudent = currentUser.role === 'STUDENT';
  const canManage = isTeacher || isSuperAdmin || isPrincipal || isCsi;

  const [currentMonthDate, setCurrentMonthDate] = useState(new Date(2026, 8, 1)); // September 2026
  const [viewMode, setViewMode] = useState<'CALENDAR' | 'LIST'>('CALENDAR');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('ALL');
  const [selectedClassFilter, setSelectedClassFilter] = useState<string>('ALL');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<SchoolEvent | null>(null);
  const [selectedEventDetail, setSelectedEventDetail] = useState<SchoolEvent | null>(null);

  // Form State
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<EventCategory>('COMPUTATIONAL_THINKING');
  const [selectedClasses, setSelectedClasses] = useState<string[]>([]);
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('Laboratorium Komputer & Multimedia');
  const [startDate, setStartDate] = useState('2026-09-10');
  const [startTime, setStartTime] = useState('08:00');
  const [endDate, setEndDate] = useState('2026-09-10');
  const [endTime, setEndTime] = useState('14:30');
  const [assignedTeacherId, setAssignedTeacherId] = useState(currentUser.id);
  const [assignedStudentIds, setAssignedStudentIds] = useState<string[]>([]);

  // Class Selection Sub-Filter & Quick Add State
  const [classGradeFilter, setClassGradeFilter] = useState<'ALL' | '10' | '11' | '12'>('ALL');
  const [classSearchInput, setClassSearchInput] = useState('');
  const [isAddingNewClass, setIsAddingNewClass] = useState(false);
  const [newClassNameInput, setNewClassNameInput] = useState('');
  const [newClassGradeInput, setNewClassGradeInput] = useState('10');
  const [newClassMajorInput, setNewClassMajorInput] = useState('');
  const [saveToClassManagement, setSaveToClassManagement] = useState(true);
  const [notificationMsg, setNotificationMsg] = useState<{ type: 'success' | 'info'; text: string } | null>(null);

  const showNotification = (type: 'success' | 'info', text: string) => {
    setNotificationMsg({ type, text });
    setTimeout(() => {
      setNotificationMsg(null);
    }, 4000);
  };

  // Compile Comprehensive Available Classes from Manajemen Kelas and Users
  const availableClassList = useMemo<ClassItemDetail[]>(() => {
    const classMap = new Map<string, ClassItemDetail>();

    // 1. Add all from Manajemen Kelas
    classes.forEach((cls) => {
      if (!cls.name) return;
      const trimmed = cls.name.trim();
      const count = users.filter((u) => u.role === 'STUDENT' && u.classSection === trimmed).length;
      classMap.set(trimmed, {
        name: trimmed,
        gradeLevel: cls.grade_level || (trimmed.startsWith('10') ? '10' : trimmed.startsWith('11') ? '11' : trimmed.startsWith('12') ? '12' : 'Lainnya'),
        major: cls.major,
        studentCount: count,
        inManagement: true,
      });
    });

    // 2. Add classes from users (students) if not in Manajemen Kelas
    users.forEach((u) => {
      if (u.classSection && !classMap.has(u.classSection.trim())) {
        const trimmed = u.classSection.trim();
        const count = users.filter((st) => st.role === 'STUDENT' && st.classSection === trimmed).length;
        classMap.set(trimmed, {
          name: trimmed,
          gradeLevel: trimmed.startsWith('10') ? '10' : trimmed.startsWith('11') ? '11' : trimmed.startsWith('12') ? '12' : 'Lainnya',
          major: 'Kelas Terdaftar Siswa',
          studentCount: count,
          inManagement: false,
        });
      }
    });

    // 3. Fallback defaults if empty
    if (classMap.size === 0) {
      ['10-RPL-1', '10-TKJ-1', '11-RPL-A', '11-MM-B', '11-TKJ-1', '12-RPL-1'].forEach((c) => {
        classMap.set(c, {
          name: c,
          gradeLevel: c.startsWith('10') ? '10' : c.startsWith('11') ? '11' : '12',
          studentCount: 0,
          inManagement: true,
        });
      });
    }

    // Sort order: 10, then 11, then 12, then others; alphabetical inside
    return Array.from(classMap.values()).sort((a, b) => {
      const rank = (lvl: string) => (lvl === '10' ? 1 : lvl === '11' ? 2 : lvl === '12' ? 3 : 4);
      const diff = rank(a.gradeLevel) - rank(b.gradeLevel);
      if (diff !== 0) return diff;
      return a.name.localeCompare(b.name, undefined, { numeric: true });
    });
  }, [classes, users]);

  // Filtered classes shown in the modal picker
  const filteredClassList = useMemo(() => {
    return availableClassList.filter((cls) => {
      if (classGradeFilter !== 'ALL' && cls.gradeLevel !== classGradeFilter) {
        return false;
      }
      if (classSearchInput.trim()) {
        const q = classSearchInput.toLowerCase();
        return cls.name.toLowerCase().includes(q) || (cls.major && cls.major.toLowerCase().includes(q));
      }
      return true;
    });
  }, [availableClassList, classGradeFilter, classSearchInput]);

  // Total Students Covered by Currently Selected Classes
  const totalTargetStudents = useMemo(() => {
    return users.filter(
      (u) => u.role === 'STUDENT' && u.classSection && selectedClasses.includes(u.classSection)
    ).length;
  }, [users, selectedClasses]);

  // Teachers list
  const teachersList = useMemo(() => {
    return users.filter((u) => u.role === 'TEACHER' || u.role === 'SUPER_ADMIN');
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

  // Open Create Event Modal
  const handleOpenCreate = () => {
    setEditingEvent(null);
    setTitle('');
    setCategory('COMPUTATIONAL_THINKING');
    // Pre-select first 1-2 available classes from manajemen kelas
    const defaultClasses = availableClassList.slice(0, 2).map((c) => c.name);
    setSelectedClasses(defaultClasses.length > 0 ? defaultClasses : ['10-RPL-1']);
    setDescription('');
    setLocation('Laboratorium Komputer & Multimedia');
    setStartDate('2026-09-10');
    setStartTime('08:00');
    setEndDate('2026-09-10');
    setEndTime('14:30');
    setAssignedTeacherId(currentUser.id);
    setAssignedStudentIds([]);
    setClassSearchInput('');
    setClassGradeFilter('ALL');
    setIsAddingNewClass(false);
    setIsModalOpen(true);
  };

  // Open Edit Event Modal
  const handleOpenEdit = (ev: SchoolEvent) => {
    setEditingEvent(ev);
    setTitle(ev.title);
    setCategory(ev.category);
    setSelectedClasses([...ev.target_classes]);
    setDescription(ev.description || '');
    setLocation(ev.location || '');
    setStartDate(ev.start_date);
    setStartTime(ev.start_time);
    setEndDate(ev.end_date);
    setEndTime(ev.end_time);
    setAssignedTeacherId(ev.teacher_id || currentUser.id);
    setAssignedStudentIds(ev.assigned_student_ids || []);
    setClassSearchInput('');
    setClassGradeFilter('ALL');
    setIsAddingNewClass(false);
    setSelectedEventDetail(null);
    setIsModalOpen(true);
  };

  // Toggle Class in Multi-Select
  const toggleClassSelection = (clsName: string) => {
    setSelectedClasses((prev) =>
      prev.includes(clsName) ? prev.filter((c) => c !== clsName) : [...prev, clsName]
    );
  };

  // Quick Select Helpers
  const handleSelectAllFiltered = () => {
    const namesToSelect = filteredClassList.map((c) => c.name);
    setSelectedClasses((prev) => Array.from(new Set([...prev, ...namesToSelect])));
  };

  const handleSelectGrade = (grade: string) => {
    const gradeNames = availableClassList.filter((c) => c.gradeLevel === grade).map((c) => c.name);
    setSelectedClasses((prev) => Array.from(new Set([...prev, ...gradeNames])));
  };

  const handleClearSelectedClasses = () => {
    setSelectedClasses([]);
  };

  // Direct On-the-fly Class Creation & Registration into Manajemen Kelas
  const handleAddNewClassDirectly = async (e: React.FormEvent) => {
    e.preventDefault();
    const formattedName = newClassNameInput.trim().toUpperCase();
    if (!formattedName) return;

    // 1. Add to selected classes for this event
    if (!selectedClasses.includes(formattedName)) {
      setSelectedClasses((prev) => [...prev, formattedName]);
    }

    // 2. Persist to School Classes Management if requested and not existing yet
    if (saveToClassManagement) {
      const existsInManagement = classes.some((c) => c.name.toUpperCase() === formattedName);
      if (!existsInManagement) {
        const classId = `cls-${formattedName.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;
        const newClassEntity: SchoolClass = {
          class_id: classId,
          name: formattedName,
          grade_level: newClassGradeInput,
          major: newClassMajorInput.trim() || 'Umum & Vokasi',
          academic_year: '2026/2027',
          capacity: 36,
          created_at: new Date().toISOString(),
        };

        try {
          await saveClass(newClassEntity);
          showNotification(
            'success',
            `Kelas "${formattedName}" berhasil disimpan ke Manajemen Kelas & ditargetkan pada event!`
          );
        } catch (err) {
          console.warn('Error saving class to management:', err);
        }
      } else {
        showNotification('info', `Kelas "${formattedName}" sudah ada di Manajemen Kelas dan kini dipilih.`);
      }
    }

    setNewClassNameInput('');
    setNewClassMajorInput('');
    setIsAddingNewClass(false);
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
      alert('Pilih minimal 1 kelas target event dari daftar kelas!');
      return;
    }

    const teacher = users.find((u) => u.id === assignedTeacherId) || currentUser;

    if (editingEvent) {
      // Update Existing Event
      const updatedEvent: SchoolEvent = {
        ...editingEvent,
        title: title.trim(),
        category,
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
        status: editingEvent.status || 'UPCOMING',
      };

      saveSchoolEvent(updatedEvent);
      showNotification('success', `Agenda event "${title}" dan target kelas berhasil diperbarui!`);
    } else {
      // Create New Event
      const newEvent: SchoolEvent = {
        event_id: `ev-${Date.now()}`,
        title: title.trim(),
        category,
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
      showNotification('success', `Event "${title}" berhasil dibuat untuk ${selectedClasses.length} kelas target!`);
    }

    setIsModalOpen(false);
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
      {/* Toast Notification */}
      {notificationMsg && (
        <div className="fixed top-20 right-6 z-50 animate-bounce">
          <div
            className={`px-4 py-3 rounded-2xl shadow-lg border flex items-center gap-2.5 text-xs font-bold ${
              notificationMsg.type === 'success'
                ? 'bg-emerald-900 text-emerald-100 border-emerald-700'
                : 'bg-teal-900 text-teal-100 border-teal-700'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{notificationMsg.text}</span>
          </div>
        </div>
      )}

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
              Pengaturan agenda Computational Thinking (CT), Fieldtrip, Penugasan Magang/PKL, dan Workshop multi-kelas terhubung langsung dengan Manajemen Kelas {branding.school_name}.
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
                onClick={handleOpenCreate}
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
              <option value="ALL">Semua Kelas ({availableClassList.length})</option>
              {availableClassList.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name} {c.studentCount > 0 ? `(${c.studentCount} siswa)` : ''}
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
              <option value="COMPUTATIONAL_THINKING">Computational Thinking</option>
              <option value="FIELDTRIP">Fieldtrip / Industri</option>
              <option value="WORKSHOP">Workshop & Bootcamp</option>
              <option value="INTERNSHIP">Internship / Magang</option>
              <option value="EXAM">Uji Kompetensi / Ujian</option>
              <option value="COMPETITION">Lomba & Kompetisi</option>
              <option value="GENERAL">Kegiatan Umum</option>
            </select>
          </div>
        </div>
      </div>

      {/* CALENDAR VIEW */}
      {viewMode === 'CALENDAR' && (
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <h3 className="text-lg font-black text-slate-900 capitalize">{monthYearStr}</h3>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-teal-50 text-teal-700 border border-teal-200">
                {displayedEvents.length} Agenda Aktif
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
                          title={`${ev.title} (${ev.start_time}) - Kelas: ${ev.target_classes.join(', ')}`}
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

                    <div className="flex flex-wrap items-center gap-1">
                      {ev.target_classes.map((cls) => (
                        <span
                          key={cls}
                          className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-teal-50 text-teal-800 border border-teal-200"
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
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleOpenEdit(ev)}
                        className="p-1.5 text-slate-500 hover:text-teal-700 hover:bg-teal-50 rounded-lg transition cursor-pointer"
                        title="Edit Event & Target Kelas"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`Hapus event agenda "${ev.title}"?`)) {
                            deleteSchoolEvent(ev.event_id);
                            showNotification('info', `Event "${ev.title}" telah dihapus.`);
                          }
                        }}
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition cursor-pointer"
                        title="Hapus Event"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* CREATE & EDIT EVENT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl border border-slate-100 space-y-4 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-teal-50 text-teal-700">
                  {editingEvent ? <Edit2 className="w-5 h-5" /> : <Calendar className="w-5 h-5" />}
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {editingEvent ? 'Edit Event & Target Kelas Agenda' : 'Buat Event / Agenda Sekolah Baru'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Pilih dan tambahkan target kelas sesuai dengan data Manajemen Kelas sekolah
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer transition"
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
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-hidden focus:border-teal-600 focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Kategori Event *</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as EventCategory)}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-hidden focus:border-teal-600 focus:bg-white"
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
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-hidden focus:border-teal-600 focus:bg-white"
                  >
                    {teachersList.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name} {t.isMentor ? '(Guru Pembimbing)' : ''}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* TARGET KELAS SECTION - DENGAN EDIT, TAMBAH, DAN SINKRONISASI MANAJEMEN KELAS */}
              <div className="p-4 bg-slate-50/80 border border-slate-200 rounded-2xl space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <label className="block font-bold text-slate-900 text-xs">
                      Target Kelas Siswa (Pilihan Multi-Kelas) *
                    </label>
                    <p className="text-[11px] text-slate-500">
                      Siswa dari kelas yang dicentang akan otomatis menerima agenda di kalender.
                    </p>
                  </div>

                  {/* Summary Counter */}
                  <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-teal-50 border border-teal-200 text-teal-800 font-bold text-[11px] shrink-0">
                    <CheckCheck className="w-3.5 h-3.5 text-teal-600" />
                    <span>
                      {selectedClasses.length} Kelas Dipilih (~{totalTargetStudents} Siswa)
                    </span>
                  </div>
                </div>

                {/* Selected Classes Tags Preview */}
                {selectedClasses.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5 p-2 bg-white rounded-xl border border-slate-200">
                    {selectedClasses.map((cls) => (
                      <span
                        key={cls}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold bg-teal-700 text-white shadow-2xs"
                      >
                        <span>{cls}</span>
                        <button
                          type="button"
                          onClick={() => toggleClassSelection(cls)}
                          className="hover:bg-teal-800 rounded-md p-0.5 transition cursor-pointer"
                          title="Hapus dari target"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                ) : (
                  <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-[11px] flex items-center gap-2 font-medium">
                    <AlertCircle className="w-4 h-4 shrink-0 text-amber-600" />
                    <span>Belum ada kelas yang dipilih. Silakan centang minimal 1 kelas di bawah.</span>
                  </div>
                )}

                {/* Quick Selection Toolbar & Filters */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-200/60">
                  {/* Grade Level Filter Tabs */}
                  <div className="flex items-center gap-1 bg-slate-200/70 p-1 rounded-xl">
                    <button
                      type="button"
                      onClick={() => setClassGradeFilter('ALL')}
                      className={`px-2 py-0.5 rounded-lg text-[10px] font-bold transition cursor-pointer ${
                        classGradeFilter === 'ALL'
                          ? 'bg-white text-slate-900 shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Semua
                    </button>
                    <button
                      type="button"
                      onClick={() => setClassGradeFilter('10')}
                      className={`px-2 py-0.5 rounded-lg text-[10px] font-bold transition cursor-pointer ${
                        classGradeFilter === '10'
                          ? 'bg-white text-teal-800 shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Kelas 10
                    </button>
                    <button
                      type="button"
                      onClick={() => setClassGradeFilter('11')}
                      className={`px-2 py-0.5 rounded-lg text-[10px] font-bold transition cursor-pointer ${
                        classGradeFilter === '11'
                          ? 'bg-white text-teal-800 shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Kelas 11
                    </button>
                    <button
                      type="button"
                      onClick={() => setClassGradeFilter('12')}
                      className={`px-2 py-0.5 rounded-lg text-[10px] font-bold transition cursor-pointer ${
                        classGradeFilter === '12'
                          ? 'bg-white text-teal-800 shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Kelas 12
                    </button>
                  </div>

                  {/* Quick Select Actions */}
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleSelectAllFiltered}
                      className="px-2 py-1 text-[10px] font-bold text-teal-700 bg-teal-50 hover:bg-teal-100 rounded-lg border border-teal-200 transition cursor-pointer"
                    >
                      Pilih Semua Tampil
                    </button>
                    {classGradeFilter !== 'ALL' && (
                      <button
                        type="button"
                        onClick={() => handleSelectGrade(classGradeFilter)}
                        className="px-2 py-1 text-[10px] font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg border border-blue-200 transition cursor-pointer"
                      >
                        Pilih Semua Kls {classGradeFilter}
                      </button>
                    )}
                    {selectedClasses.length > 0 && (
                      <button
                        type="button"
                        onClick={handleClearSelectedClasses}
                        className="px-2 py-1 text-[10px] font-bold text-rose-700 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                      >
                        Reset Pilihan
                      </button>
                    )}
                  </div>
                </div>

                {/* Class Search Bar */}
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                  <input
                    type="text"
                    placeholder="Cari kelas (contoh: 10-RPL-1, TKJ, DKV)..."
                    value={classSearchInput}
                    onChange={(e) => setClassSearchInput(e.target.value)}
                    className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-hidden focus:border-teal-500"
                  />
                </div>

                {/* Class Chips Grid from Manajemen Kelas */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-48 overflow-y-auto p-1">
                  {filteredClassList.map((cls) => {
                    const isSelected = selectedClasses.includes(cls.name);
                    return (
                      <button
                        key={cls.name}
                        type="button"
                        onClick={() => toggleClassSelection(cls.name)}
                        className={`p-2.5 rounded-xl text-left border transition cursor-pointer flex items-center justify-between gap-1.5 ${
                          isSelected
                            ? 'bg-teal-50 border-teal-500 text-teal-950 shadow-2xs ring-1 ring-teal-500'
                            : 'bg-white border-slate-200 hover:border-slate-300 text-slate-800'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="font-bold text-xs truncate">{cls.name}</p>
                          <div className="flex items-center gap-1 text-[10px] text-slate-500 truncate mt-0.5">
                            {cls.studentCount > 0 ? (
                              <span className="font-medium text-teal-700">{cls.studentCount} Siswa</span>
                            ) : (
                              <span>0 Siswa</span>
                            )}
                            {cls.major && <span className="truncate">• {cls.major}</span>}
                          </div>
                        </div>

                        <div
                          className={`w-4 h-4 rounded-md flex items-center justify-center shrink-0 border transition ${
                            isSelected
                              ? 'bg-teal-600 border-teal-600 text-white'
                              : 'border-slate-300 bg-slate-50'
                          }`}
                        >
                          {isSelected && <Check className="w-3 h-3" />}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {filteredClassList.length === 0 && (
                  <p className="text-center py-3 text-xs text-slate-400 italic">
                    Tidak ditemukan kelas yang cocok dengan pencarian "{classSearchInput}".
                  </p>
                )}

                {/* INLINE FORM: TAMBAHKAN KELAS BARU SESUAI MANAJEMEN KELAS */}
                <div className="pt-2 border-t border-slate-200/70">
                  {!isAddingNewClass ? (
                    <button
                      type="button"
                      onClick={() => setIsAddingNewClass(true)}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 hover:text-teal-800 hover:underline cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>+ Tambah Kelas Baru (Langsung Terdaftar ke Manajemen Kelas)</span>
                    </button>
                  ) : (
                    <div className="p-3 bg-white rounded-xl border border-teal-200 space-y-2.5 animate-fadeIn">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                          <Building2 className="w-3.5 h-3.5 text-teal-600" />
                          Tambah Kelas Baru ke Kalender & Manajemen Kelas
                        </span>
                        <button
                          type="button"
                          onClick={() => setIsAddingNewClass(false)}
                          className="text-slate-400 hover:text-slate-600"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <div className="sm:col-span-1">
                          <label className="block text-[10px] font-bold text-slate-600 mb-0.5">Nama Kelas *</label>
                          <input
                            type="text"
                            placeholder="Misal: 10-DKV-1"
                            value={newClassNameInput}
                            onChange={(e) => setNewClassNameInput(e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs focus:ring-1 focus:ring-teal-500 font-bold"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-slate-600 mb-0.5">Tingkat *</label>
                          <select
                            value={newClassGradeInput}
                            onChange={(e) => setNewClassGradeInput(e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs focus:ring-1 focus:ring-teal-500 font-medium"
                          >
                            <option value="10">Kelas 10</option>
                            <option value="11">Kelas 11</option>
                            <option value="12">Kelas 12</option>
                            <option value="Lainnya">Lainnya</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-slate-600 mb-0.5">Jurusan / Kejuruan</label>
                          <input
                            type="text"
                            placeholder="Misal: Desain Grafis"
                            value={newClassMajorInput}
                            onChange={(e) => setNewClassMajorInput(e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs focus:ring-1 focus:ring-teal-500"
                          />
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1">
                        <label className="flex items-center gap-2 cursor-pointer text-[11px] text-slate-600 font-medium">
                          <input
                            type="checkbox"
                            checked={saveToClassManagement}
                            onChange={(e) => setSaveToClassManagement(e.target.checked)}
                            className="rounded text-teal-600 focus:ring-teal-500 w-3.5 h-3.5"
                          />
                          <span>Simpan permanen ke database Manajemen Kelas</span>
                        </label>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setIsAddingNewClass(false)}
                            className="px-2.5 py-1 text-xs text-slate-600 hover:bg-slate-100 rounded-lg"
                          >
                            Batal
                          </button>
                          <button
                            type="button"
                            onClick={handleAddNewClassDirectly}
                            className="px-3 py-1 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-bold shadow-xs cursor-pointer"
                          >
                            + Tambahkan Kelas
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* DATE & TIME SETTINGS */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Tanggal Mulai *</label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-hidden focus:border-teal-600 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Jam Mulai *</label>
                  <input
                    type="time"
                    required
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-hidden focus:border-teal-600 focus:bg-white"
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
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-hidden focus:border-teal-600 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Jam Selesai *</label>
                  <input
                    type="time"
                    required
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-hidden focus:border-teal-600 focus:bg-white"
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
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-hidden focus:border-teal-600 focus:bg-white"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Deskripsi & Rincian Agenda *</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Tuliskan jadwal, instruksi peralatan yang wajib dibawa siswa, modul materi, dll..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-hidden focus:border-teal-600 focus:bg-white"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-50 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold cursor-pointer shadow-sm transition"
                >
                  {editingEvent ? 'Simpan Perubahan Event' : 'Simpan & Terbitkan Event'}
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
              <div>
                <span className="font-bold text-slate-700 block mb-1.5">Kategori & Target Kelas:</span>
                <div className="flex flex-wrap gap-1.5">
                  <span
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider border ${
                      getCategoryMeta(selectedEventDetail.category).color
                    }`}
                  >
                    {getCategoryMeta(selectedEventDetail.category).label}
                  </span>

                  {selectedEventDetail.target_classes.map((cls) => {
                    const count = users.filter((u) => u.role === 'STUDENT' && u.classSection === cls).length;
                    return (
                      <span
                        key={cls}
                        className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-teal-50 text-teal-800 border border-teal-200"
                      >
                        Kelas {cls} {count > 0 ? `(${count} siswa)` : ''}
                      </span>
                    );
                  })}
                </div>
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
                <p className="text-slate-600 leading-relaxed bg-slate-50/50 p-3 rounded-xl border border-slate-100 whitespace-pre-line">
                  {selectedEventDetail.description}
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              {canManage ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(selectedEventDetail)}
                    className="px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    <span>Edit Agenda & Target Kelas</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (confirm(`Hapus event "${selectedEventDetail.title}"?`)) {
                        deleteSchoolEvent(selectedEventDetail.event_id);
                        setSelectedEventDetail(null);
                        showNotification('info', `Event telah dihapus.`);
                      }
                    }}
                    className="p-2 text-slate-400 hover:text-rose-600 rounded-xl hover:bg-rose-50 transition cursor-pointer"
                    title="Hapus Event"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div />
              )}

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
