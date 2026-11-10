import React, { useState, useMemo } from 'react';
import {
  CalendarCheck,
  MapPin,
  Calendar,
  Clock,
  Search,
  Filter,
  Download,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Link as LinkIcon,
  Sparkles,
  ExternalLink,
  Shield,
  Eye,
  RefreshCw,
  Building2,
  GraduationCap,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AttendanceRecord } from '../../types';
import { DataTable, Column } from '../common/DataTable';
import { StatusBadge } from '../common/StatusBadge';
import { Modal } from '../common/Modal';
import { formatDistance } from '../../utils/geo';

export const AdminAttendanceView: React.FC = () => {
  const { attendance, users, classes, placements, deleteAttendanceRecord } = useApp();

  const [selectedContext, setSelectedContext] = useState<string>('ALL');
  const [selectedDateFilter, setSelectedDateFilter] = useState<'ALL' | 'TODAY' | 'LAST_7_DAYS' | 'CUSTOM'>('ALL');
  const [customDate, setCustomDate] = useState<string>('');
  const [selectedClass, setSelectedClass] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedPhoto, setSelectedPhoto] = useState<{ url: string; title: string; record: AttendanceRecord } | null>(null);
  const [recordToDelete, setRecordToDelete] = useState<AttendanceRecord | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const todayStr = new Date().toISOString().slice(0, 10);

  // Quick Stats
  const stats = useMemo(() => {
    const todayRecords = attendance.filter((a) => a.date === todayStr);
    const internshipCount = attendance.filter((a) => a.attendance_context === 'INTERNSHIP').length;
    const schoolCount = attendance.filter((a) => a.attendance_context === 'SCHOOL_DAILY').length;
    const withPhotoCount = attendance.filter((a) => a.photo_url || a.check_out_photo_url).length;

    return {
      total: attendance.length,
      today: todayRecords.length,
      internship: internshipCount,
      school: schoolCount,
      withPhoto: withPhotoCount,
    };
  }, [attendance, todayStr]);

  // Filtering
  const filteredRecords = useMemo(() => {
    return attendance.filter((r) => {
      // 1. Context Filter
      if (selectedContext !== 'ALL' && r.attendance_context !== selectedContext) {
        return false;
      }

      // 2. Date Filter
      if (selectedDateFilter === 'TODAY' && r.date !== todayStr) {
        return false;
      }
      if (selectedDateFilter === 'LAST_7_DAYS') {
        const recordDate = new Date(r.date).getTime();
        const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
        if (recordDate < sevenDaysAgo) return false;
      }
      if (selectedDateFilter === 'CUSTOM' && customDate && r.date !== customDate) {
        return false;
      }

      // 3. Status Filter
      if (selectedStatus !== 'ALL' && r.status !== selectedStatus) {
        return false;
      }

      // 4. Class Filter
      if (selectedClass !== 'ALL') {
        const student = users.find((u) => u.id === r.student_id);
        if (student?.classSection !== selectedClass) {
          return false;
        }
      }

      // 5. Search Filter
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const student = users.find((u) => u.id === r.student_id);
        const matchName = (r.student_name || '').toLowerCase().includes(query);
        const matchId = (r.student_id || '').toLowerCase().includes(query);
        const matchProgram = (r.program_name || '').toLowerCase().includes(query);
        const matchNotes = (r.notes || '').toLowerCase().includes(query);
        const matchClass = (student?.classSection || '').toLowerCase().includes(query);
        if (!matchName && !matchId && !matchProgram && !matchNotes && !matchClass) {
          return false;
        }
      }

      return true;
    });
  }, [attendance, selectedContext, selectedDateFilter, customDate, selectedStatus, selectedClass, searchQuery, users, todayStr]);

  // Delete Handler
  const handleDeleteConfirm = async () => {
    if (!recordToDelete) return;
    setIsDeleting(true);
    try {
      await deleteAttendanceRecord(recordToDelete.attendance_id);
      setRecordToDelete(null);
    } catch (e: any) {
      alert(e.message || 'Gagal menghapus catatan presensi');
    } finally {
      setIsDeleting(false);
    }
  };

  // CSV Export
  const handleExportCSV = () => {
    const headers = [
      'ID Presensi',
      'NIS / ID Siswa',
      'Nama Siswa',
      'Kelas',
      'Tanggal',
      'Jam Masuk (In)',
      'Jam Pulang (Out)',
      'Konteks Presensi',
      'Nama Program',
      'Status',
      'Jarak (m)',
      'Akurasi GPS (m)',
      'Latitude',
      'Longitude',
      'Terhubung Rule 2',
      'Catatan',
    ];

    const rows = filteredRecords.map((r) => {
      const student = users.find((u) => u.id === r.student_id);
      return [
        r.attendance_id,
        r.student_id,
        `"${(r.student_name || '').replace(/"/g, '""')}"`,
        student?.classSection || '-',
        r.date,
        r.check_in_time || '-',
        r.check_out_time || '-',
        r.attendance_context,
        `"${(r.program_name || '').replace(/"/g, '""')}"`,
        r.status,
        r.distance_meters != null ? Math.round(r.distance_meters) : '-',
        r.gps_accuracy != null ? Math.round(r.gps_accuracy) : '-',
        r.latitude || '-',
        r.longitude || '-',
        r.source_attendance_id ? 'YA' : 'TIDAK',
        `"${(r.notes || '').replace(/"/g, '""')}"`,
      ];
    });

    const csvContent = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Rekap_Presensi_Superadmin_${todayStr}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const columns: Column<AttendanceRecord>[] = [
    {
      key: 'student_name',
      header: 'Siswa / Peserta',
      sortable: true,
      render: (r: AttendanceRecord) => {
        const student = users.find((u) => u.id === r.student_id);
        return (
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center font-bold text-xs text-teal-800 shrink-0 uppercase">
              {r.student_name ? r.student_name.slice(0, 2) : 'SW'}
            </div>
            <div>
              <p className="font-bold text-slate-900 text-xs">{r.student_name}</p>
              <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                <span className="font-mono">{r.student_id}</span>
                {student?.classSection && (
                  <>
                    <span>•</span>
                    <span className="font-semibold text-teal-700">{student.classSection}</span>
                  </>
                )}
              </div>
            </div>
          </div>
        );
      },
    },
    {
      key: 'date',
      header: 'Tanggal & Waktu',
      sortable: true,
      render: (r: AttendanceRecord) => (
        <div className="space-y-1">
          <div className="flex items-center gap-1 text-xs font-semibold text-slate-900">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            <span>{r.date}</span>
            {r.date === todayStr && (
              <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-emerald-100 text-emerald-800 uppercase tracking-wider">
                Hari Ini
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 text-[11px] font-mono text-slate-600">
            <span className="text-emerald-700 font-bold">In: {r.check_in_time || '-'}</span>
            <span>•</span>
            <span className={r.check_out_time ? 'text-amber-700 font-bold' : 'text-slate-400'}>
              Out: {r.check_out_time || 'Belum Pulang'}
            </span>
          </div>
        </div>
      ),
    },
    {
      key: 'attendance_context',
      header: 'Konteks & Program',
      sortable: true,
      render: (r: AttendanceRecord) => (
        <div className="space-y-1">
          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${
              r.attendance_context === 'INTERNSHIP'
                ? 'bg-blue-50 text-blue-800 border border-blue-200'
                : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
            }`}
          >
            {r.attendance_context === 'INTERNSHIP' ? 'Prakerin / Magang' : 'Harian Sekolah'}
          </span>
          <p className="text-[11px] text-slate-600 truncate max-w-[170px]" title={r.program_name}>
            {r.program_name}
          </p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (r: AttendanceRecord) => <StatusBadge status={r.status} type="attendance" />,
    },
    {
      key: 'verification',
      header: 'Verifikasi GPS & Akurasi',
      render: (r: AttendanceRecord) => (
        <div className="text-xs space-y-1 max-w-xs">
          {r.distance_meters != null && (
            <div className="flex items-center gap-1 text-[11px] text-slate-700 font-medium">
              <MapPin className="w-3 h-3 text-teal-600 shrink-0" />
              <span>Jarak: {formatDistance(r.distance_meters)}</span>
              {r.gps_accuracy && (
                <span className="text-[10px] text-slate-400">(±{Math.round(r.gps_accuracy)}m)</span>
              )}
            </div>
          )}

          {r.source_attendance_id && (
            <div className="p-1 rounded bg-teal-50 border border-teal-200/70 text-[10px] text-teal-800 flex items-start gap-1">
              <LinkIcon className="w-3 h-3 text-teal-600 shrink-0 mt-0.5" />
              <span className="leading-tight">
                Sinkron otomatis Rule 2 dari presensi PKL
              </span>
            </div>
          )}

          {r.notes && !r.source_attendance_id && (
            <p className="text-[11px] text-slate-500 truncate" title={r.notes}>
              {r.notes}
            </p>
          )}
        </div>
      ),
    },
    {
      key: 'photo',
      header: 'Bukti Foto (In / Out)',
      render: (r: AttendanceRecord) => (
        <div className="flex items-center gap-1.5">
          {r.photo_url ? (
            <button
              type="button"
              onClick={() => setSelectedPhoto({ url: r.photo_url!, title: 'Foto Masuk (Check-In)', record: r })}
              className="group relative w-9 h-9 rounded-lg overflow-hidden border border-slate-200 hover:ring-2 hover:ring-teal-500 transition cursor-pointer shadow-2xs"
              title="Klik untuk melihat foto masuk beresolusi penuh"
            >
              <img
                src={r.photo_url}
                alt="Foto Masuk"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform"
              />
              <span className="absolute bottom-0 inset-x-0 bg-black/60 text-[8px] font-bold text-white text-center leading-tight py-0.5">
                IN
              </span>
            </button>
          ) : (
            <span className="text-[10px] text-slate-400 italic">No Photo</span>
          )}

          {r.check_out_photo_url && (
            <button
              type="button"
              onClick={() => setSelectedPhoto({ url: r.check_out_photo_url!, title: 'Foto Pulang (Check-Out)', record: r })}
              className="group relative w-9 h-9 rounded-lg overflow-hidden border border-slate-200 hover:ring-2 hover:ring-amber-500 transition cursor-pointer shadow-2xs"
              title="Klik untuk melihat foto pulang beresolusi penuh"
            >
              <img
                src={r.check_out_photo_url}
                alt="Foto Pulang"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform"
              />
              <span className="absolute bottom-0 inset-x-0 bg-amber-950/80 text-[8px] font-bold text-amber-200 text-center leading-tight py-0.5">
                OUT
              </span>
            </button>
          )}
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Aksi',
      render: (r: AttendanceRecord) => (
        <button
          type="button"
          onClick={() => setRecordToDelete(r)}
          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
          title="Hapus Catatan Presensi"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-3xl border border-slate-200 shadow-2xs">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-teal-50 text-teal-800 border border-teal-200">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Live Firebase Cloud Sync
            </span>
            <span className="text-xs text-slate-400">•</span>
            <span className="text-xs font-semibold text-slate-500">Super Administrator Intelligence</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Attendance Records & Live Monitoring
          </h2>
          <p className="text-xs text-slate-500">
            Rekap presensi seluruh siswa sekolah dan mitra PKL terverifikasi GPS, radius perimeter, dan foto kamera real-time.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleExportCSV}
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs transition flex items-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Ekspor Rekap (CSV)</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Total Presensi</span>
            <CalendarCheck className="w-4 h-4 text-teal-600" />
          </div>
          <p className="text-2xl font-black text-slate-900 mt-2">{stats.total}</p>
          <p className="text-[11px] text-slate-500 mt-0.5">Semua rekaman tersimpan</p>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Presensi Hari Ini</span>
            <Clock className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-black text-emerald-700 mt-2">{stats.today}</p>
          <p className="text-[11px] text-slate-500 mt-0.5">Tanggal {todayStr}</p>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Prakerin / PKL</span>
            <Building2 className="w-4 h-4 text-blue-600" />
          </div>
          <p className="text-2xl font-black text-blue-700 mt-2">{stats.internship}</p>
          <p className="text-[11px] text-slate-500 mt-0.5">Verifikasi lokasi mitra</p>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Harian Sekolah</span>
            <GraduationCap className="w-4 h-4 text-purple-600" />
          </div>
          <p className="text-2xl font-black text-purple-700 mt-2">{stats.school}</p>
          <p className="text-[11px] text-slate-500 mt-0.5">Langsung & Rule 2 auto-linked</p>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Context Filter Tabs */}
          <div className="flex rounded-xl bg-slate-100 p-1">
            <button
              onClick={() => setSelectedContext('ALL')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition cursor-pointer ${
                selectedContext === 'ALL'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Semua Konteks ({attendance.length})
            </button>
            <button
              onClick={() => setSelectedContext('INTERNSHIP')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition cursor-pointer ${
                selectedContext === 'INTERNSHIP'
                  ? 'bg-white text-blue-800 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Prakerin (PKL) ({attendance.filter((r) => r.attendance_context === 'INTERNSHIP').length})
            </button>
            <button
              onClick={() => setSelectedContext('SCHOOL_DAILY')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition cursor-pointer ${
                selectedContext === 'SCHOOL_DAILY'
                  ? 'bg-white text-emerald-800 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Harian Sekolah ({attendance.filter((r) => r.attendance_context === 'SCHOOL_DAILY').length})
            </button>
          </div>

          {/* Quick Date Filters */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setSelectedDateFilter('ALL')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition cursor-pointer ${
                selectedDateFilter === 'ALL'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Semua Tanggal
            </button>
            <button
              onClick={() => setSelectedDateFilter('TODAY')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition cursor-pointer ${
                selectedDateFilter === 'TODAY'
                  ? 'bg-emerald-700 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Hari Ini ({stats.today})
            </button>
            <button
              onClick={() => setSelectedDateFilter('LAST_7_DAYS')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition cursor-pointer ${
                selectedDateFilter === 'LAST_7_DAYS'
                  ? 'bg-blue-700 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              7 Hari Terakhir
            </button>
            <button
              onClick={() => setSelectedDateFilter('CUSTOM')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition cursor-pointer ${
                selectedDateFilter === 'CUSTOM'
                  ? 'bg-teal-700 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Pilih Tanggal
            </button>
            {selectedDateFilter === 'CUSTOM' && (
              <input
                type="date"
                value={customDate}
                onChange={(e) => setCustomDate(e.target.value)}
                className="px-2.5 py-1 text-xs rounded-lg border border-slate-300 bg-white text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-teal-500"
              />
            )}
          </div>
        </div>

        {/* Secondary Filters */}
        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100">
          <div className="flex-1 min-w-[220px]">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Cari nama siswa, NIS, atau instansi..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-1.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-teal-500"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 font-semibold">Kelas:</span>
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="px-2.5 py-1.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-teal-500"
            >
              <option value="ALL">Semua Kelas</option>
              {classes.map((c) => (
                <option key={c.class_id} value={c.class_name}>
                  {c.class_name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 font-semibold">Status:</span>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="px-2.5 py-1.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-teal-500"
            >
              <option value="ALL">Semua Status</option>
              <option value="PRESENT">Hadir (PRESENT)</option>
              <option value="LATE">Terlambat (LATE)</option>
              <option value="EXCUSED">Izin / Sakit (EXCUSED)</option>
              <option value="ABSENT">Alfa (ABSENT)</option>
            </select>
          </div>

          {(selectedContext !== 'ALL' ||
            selectedDateFilter !== 'ALL' ||
            selectedClass !== 'ALL' ||
            selectedStatus !== 'ALL' ||
            searchQuery) && (
            <button
              type="button"
              onClick={() => {
                setSelectedContext('ALL');
                setSelectedDateFilter('ALL');
                setCustomDate('');
                setSelectedClass('ALL');
                setSelectedStatus('ALL');
                setSearchQuery('');
              }}
              className="text-xs text-teal-700 hover:text-teal-800 font-bold px-2 py-1 rounded-lg hover:bg-teal-50 transition cursor-pointer"
            >
              Reset Filter
            </button>
          )}
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-4">
        <DataTable
          data={filteredRecords}
          columns={columns}
          searchPlaceholder="Cari data presensi..."
          searchKeys={['student_name', 'student_id', 'program_name', 'notes', 'date', 'status']}
          emptyMessage="Tidak ada rekaman presensi yang sesuai dengan filter."
        />
      </div>

      {/* Photo Preview Modal */}
      {selectedPhoto && (
        <Modal
          isOpen={true}
          onClose={() => setSelectedPhoto(null)}
          title={selectedPhoto.title}
          subtitle={`Verifikasi foto kehadiran untuk ${selectedPhoto.record.student_name}`}
          maxWidth="md"
        >
          <div className="space-y-4 text-center">
            <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-md max-h-96 mx-auto flex items-center justify-center bg-black">
              <img
                src={selectedPhoto.url}
                alt="Bukti Kehadiran"
                referrerPolicy="no-referrer"
                className="max-w-full max-h-96 object-contain"
              />
            </div>
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-left text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">Siswa:</span>
                <span className="font-bold text-slate-900">{selectedPhoto.record.student_name} ({selectedPhoto.record.student_id})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">Tanggal & Waktu:</span>
                <span className="font-mono font-semibold text-slate-800">{selectedPhoto.record.date} {selectedPhoto.record.check_in_time}</span>
              </div>
              {selectedPhoto.record.distance_meters != null && (
                <div className="flex justify-between">
                  <span className="text-slate-500 font-medium">Jarak Lokasi:</span>
                  <span className="font-semibold text-teal-700">{formatDistance(selectedPhoto.record.distance_meters)}</span>
                </div>
              )}
            </div>
          </div>
        </Modal>
      )}

      {/* Delete Confirmation Modal */}
      {recordToDelete && (
        <Modal
          isOpen={true}
          onClose={() => setRecordToDelete(null)}
          title="Hapus Catatan Presensi"
          subtitle="Tindakan ini akan menghapus catatan presensi terpilih dari Firestore database"
          maxWidth="sm"
        >
          <div className="space-y-4">
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-800">
              <p className="font-bold">Konfirmasi Penghapusan</p>
              <p className="mt-1">
                Apakah Anda yakin ingin menghapus catatan presensi untuk <strong>{recordToDelete.student_name}</strong> pada tanggal <strong>{recordToDelete.date}</strong> ({recordToDelete.attendance_context})?
              </p>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRecordToDelete(null)}
                disabled={isDeleting}
                className="px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded-xl transition cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                disabled={isDeleting}
                className="px-4 py-2 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded-xl shadow-xs transition flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{isDeleting ? 'Menghapus...' : 'Ya, Hapus'}</span>
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
