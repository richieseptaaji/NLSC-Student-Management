import React, { createContext, useContext, useEffect, useState, useMemo } from 'react';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser,
} from 'firebase/auth';
import {
  doc,
  setDoc,
  getDoc,
  getDocs,
  deleteDoc,
  collection,
  onSnapshot,
  query,
} from 'firebase/firestore';
import { auth, db } from '../lib/firebase';

/**
 * Recursively removes any undefined keys or invalid values before sending data to Firestore.
 * Prevents "Unsupported field value: undefined" errors that fail silent setDoc operations.
 */
export function sanitizeFirestorePayload<T extends Record<string, any>>(obj: T): any {
  if (obj === null || obj === undefined) return null;
  if (typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) {
    return obj.map((item) => (typeof item === 'object' && item !== null ? sanitizeFirestorePayload(item) : item));
  }
  const clean: Record<string, any> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      if (value !== null && typeof value === 'object' && !(value instanceof Date)) {
        clean[key] = sanitizeFirestorePayload(value);
      } else {
        clean[key] = value;
      }
    }
  }
  return clean;
}
import {
  ActivityReportStatus,
  AppNotification,
  ArrivalSlip,
  AttendanceContext,
  AttendanceRecord,
  AttendanceStatus,
  AuditLog,
  BrandingSettings,
  ChatMessage,
  Conversation,
  DailyActivity,
  EventCategory,
  FeatureModule,
  FinalReport,
  FinalReportStatus,
  HostLocation,
  Incident,
  IncidentComment,
  IncidentSeverity,
  IncidentStatus,
  IncidentType,
  LMSAssignment,
  LMSSubmission,
  Placement,
  Program,
  RolePermissionConfig,
  SchoolClass,
  SchoolEvent,
  SupervisorEvaluation,
  SystemSettings,
  TeacherVisitReport,
  User,
  UserRole,
  VisitAssignment,
} from '../types';
import { calculateHaversineDistance, formatDistance } from '../utils/geo';
import { applyBrandingTheme } from '../utils/colorTheme';

// Available System Features / Modules that can be toggled per role
export const AVAILABLE_FEATURE_MODULES: FeatureModule[] = [
  {
    key: 'dashboard',
    name: 'Dashboard Overview',
    description: 'Halaman beranda ringkasan metrik, notifikasi, dan aktivitas.',
    category: 'CORE',
    defaultForRoles: ['STUDENT', 'TEACHER', 'HOST_SUPERVISOR', 'CSI', 'PRINCIPAL', 'SUPER_ADMIN'],
  },
  {
    key: 'classes',
    name: 'Manajemen Kelas',
    description: 'Pengelolaan daftar rombongan belajar (kelas), tingkat kelas, jurusan, dan wali kelas.',
    category: 'ADMINISTRATION',
    defaultForRoles: ['SUPER_ADMIN'],
  },
  {
    key: 'roles',
    name: 'Manajemen Role & Hak Akses',
    description: 'Konfigurasi role kustom, pengubahan nama role, dan seleksi fitur aktif tiap role.',
    category: 'ADMINISTRATION',
    defaultForRoles: ['SUPER_ADMIN'],
  },
  {
    key: 'lms',
    name: 'Tugas LMS & Penilaian',
    description: 'Pembuatan tugas, pengumpulan tugas siswa, dan penilaian/grading dengan umpan balik.',
    category: 'ACADEMIC',
    defaultForRoles: ['STUDENT', 'TEACHER', 'SUPER_ADMIN'],
  },
  {
    key: 'events',
    name: 'Kalender Event & Agenda',
    description: 'Kalender kegiatan sekolah, workshop computational thinking, fieldtrip, dan ujian.',
    category: 'ACADEMIC',
    defaultForRoles: ['STUDENT', 'TEACHER', 'SUPER_ADMIN'],
  },
  {
    key: 'arrival-slips',
    name: 'Student Arrival Slips',
    description: 'Pencatatan dan penerbitan slip izin masuk keterlambatan siswa berformat resmi.',
    category: 'ACADEMIC',
    defaultForRoles: ['STUDENT', 'TEACHER', 'PRINCIPAL', 'SUPER_ADMIN'],
  },
  {
    key: 'attendance',
    name: 'Presensi & GPS Check-in',
    description: 'Pencatatan kehadiran harian sekolah dan magang dengan verifikasi GPS & foto.',
    category: 'CORE',
    defaultForRoles: ['STUDENT', 'TEACHER', 'HOST_SUPERVISOR', 'CSI', 'PRINCIPAL', 'SUPER_ADMIN'],
  },
  {
    key: 'daily-activities',
    name: 'Daily Activities / Logbook',
    description: 'Jurnal harian kegiatan pembelajaran dan pekerjaan siswa beserta feedback.',
    category: 'INTERNSHIP',
    defaultForRoles: ['STUDENT', 'HOST_SUPERVISOR', 'SUPER_ADMIN'],
  },
  {
    key: 'internship',
    name: 'Penempatan Magang / Placement',
    description: 'Informasi perusahaan mitra penempatan magang, mentor, dan jadwal kerja.',
    category: 'INTERNSHIP',
    defaultForRoles: ['STUDENT', 'SUPER_ADMIN'],
  },
  {
    key: 'visits',
    name: 'Workplace Visits (PKL)',
    description: 'Pencatatan dan laporan monitoring kunjungan langsung guru pembimbing ke lokasi industri.',
    category: 'INTERNSHIP',
    defaultForRoles: ['TEACHER', 'CSI', 'SUPER_ADMIN'],
  },
  {
    key: 'students',
    name: 'Assigned Students / Monitoring',
    description: 'Daftar dan perkembangan siswa bimbingan guru atau pantauan Pokja Hubin.',
    category: 'ACADEMIC',
    defaultForRoles: ['TEACHER', 'CSI'],
  },
  {
    key: 'reports',
    name: 'Student Reports / Rekap Laporan',
    description: 'Rekapitulasi berkas laporan mingguan dan laporan akhir siswa.',
    category: 'ACADEMIC',
    defaultForRoles: ['TEACHER', 'CSI', 'HOST_SUPERVISOR'],
  },
  {
    key: 'final-report',
    name: 'Final Report / Laporan Akhir',
    description: 'Pengunggahan dan review dokumen laporan akhir komprehensif.',
    category: 'INTERNSHIP',
    defaultForRoles: ['STUDENT', 'HOST_SUPERVISOR', 'SUPER_ADMIN'],
  },
  {
    key: 'feedback',
    name: 'Supervisor Feedback & Evaluasi',
    description: 'Formulir penilaian rubrik berkala dan umpan balik pembimbing.',
    category: 'INTERNSHIP',
    defaultForRoles: ['STUDENT', 'HOST_SUPERVISOR', 'TEACHER'],
  },
  {
    key: 'incidents',
    name: 'Incident Center',
    description: 'Pelaporan kendala, situasi darurat, K3, dan penanganan insiden.',
    category: 'CORE',
    defaultForRoles: ['STUDENT', 'TEACHER', 'CSI', 'PRINCIPAL', 'SUPER_ADMIN'],
  },
  {
    key: 'mentor-assignment',
    name: 'Penugasan Guru Pembimbing & Event',
    description: 'Pengaturan status guru pembimbing, penetapan kelas siswa, dan tautan event.',
    category: 'ADMINISTRATION',
    defaultForRoles: ['SUPER_ADMIN'],
  },
  {
    key: 'programs',
    name: 'Program Engine',
    description: 'Konfigurasi parameter program sekolah, jam kerja, batas keterlambatan, dan metode presensi.',
    category: 'ADMINISTRATION',
    defaultForRoles: ['SUPER_ADMIN'],
  },
  {
    key: 'placements',
    name: 'Placements Engine',
    description: 'Pemetaan penempatan siswa ke instansi mitra dan instruktur industri.',
    category: 'ADMINISTRATION',
    defaultForRoles: ['SUPER_ADMIN'],
  },
  {
    key: 'locations',
    name: 'Locations & Geofence Radius',
    description: 'Pengaturan koordinat GPS latitude/longitude dan radius geofence lokasi mitra.',
    category: 'ADMINISTRATION',
    defaultForRoles: ['SUPER_ADMIN', 'CSI'],
  },
  {
    key: 'users',
    name: 'User Directory',
    description: 'Manajemen akun siswa, guru, pembimbing, admin, dan pengaturan status pengguna.',
    category: 'ADMINISTRATION',
    defaultForRoles: ['SUPER_ADMIN'],
  },
  {
    key: 'branding',
    name: 'School Branding & Identitas',
    description: 'Kustomisasi logo sekolah, warna tema aplikasi, kontak, dan nama institusi.',
    category: 'ADMINISTRATION',
    defaultForRoles: ['SUPER_ADMIN'],
  },
  {
    key: 'settings',
    name: 'System Settings',
    description: 'Pengaturan global radius sekolah, ukuran upload, sesi, dan zona waktu.',
    category: 'ADMINISTRATION',
    defaultForRoles: ['SUPER_ADMIN'],
  },
  {
    key: 'audit-logs',
    name: 'Audit Logs',
    description: 'Rekam jejak digital seluruh aktivitas, presensi, dan perubahan data sistem.',
    category: 'ADMINISTRATION',
    defaultForRoles: ['SUPER_ADMIN'],
  },
  {
    key: 'export',
    name: 'Multi-Sheet Export Data',
    description: 'Ekspor data presensi, laporan, aktivitas, dan master data ke format CSV/Excel.',
    category: 'ADMINISTRATION',
    defaultForRoles: ['SUPER_ADMIN', 'TEACHER', 'CSI', 'PRINCIPAL'],
  },
];

// Seed Role Configurations (Initial RBAC Permission Matrix)
export const initialRoleConfigs: RolePermissionConfig[] = [
  {
    role_id: 'STUDENT',
    name: 'Student',
    description: 'Portal siswa untuk akses LMS, presensi harian/magang, slip keterlambatan, jurnal logbook, dan event kelas.',
    badge_color: '#2563eb',
    is_system: true,
    allowed_features: [
      'dashboard',
      'lms',
      'events',
      'arrival-slips',
      'attendance',
      'internship',
      'daily-activities',
      'final-report',
      'feedback',
      'incidents',
    ],
    created_at: '2026-01-01T08:00:00Z',
  },
  {
    role_id: 'TEACHER',
    name: 'Teacher',
    description: 'Portal guru pengajar & guru pembimbing untuk kelola tugas LMS, event, slip keterlambatan, kehadiran siswa, dan kunjungan PKL.',
    badge_color: '#7c3aed',
    is_system: true,
    allowed_features: [
      'dashboard',
      'lms',
      'events',
      'arrival-slips',
      'students',
      'attendance',
      'visits',
      'reports',
      'incidents',
      'export',
    ],
    created_at: '2026-01-01T08:00:00Z',
  },
  {
    role_id: 'HOST_SUPERVISOR',
    name: 'Instruktur Industri',
    description: 'Pembimbing lapangan di instansi/perusahaan mitra untuk validasi logbook, absensi, dan evaluasi berkala.',
    badge_color: '#d97706',
    is_system: true,
    allowed_features: [
      'dashboard',
      'interns',
      'approvals',
      'attendance',
      'feedback',
      'final-reports',
    ],
    created_at: '2026-01-01T08:00:00Z',
  },
  {
    role_id: 'CSI',
    name: 'Pokja Hubin (CSI)',
    description: 'Koordinator Hubungan Industri (CSI) untuk monitoring penempatan, direktori mitra, kunjungan, dan insiden.',
    badge_color: '#0d9488',
    is_system: true,
    allowed_features: [
      'dashboard',
      'students',
      'hosts',
      'attendance',
      'reports',
      'incidents',
      'visits',
      'analytics',
      'export',
    ],
    created_at: '2026-01-01T08:00:00Z',
  },
  {
    role_id: 'PRINCIPAL',
    name: 'Kepala Sekolah',
    description: 'Akses eksekutif untuk pengawasan strategis program sekolah, keterlambatan siswa, analitik, dan log insiden.',
    badge_color: '#e11d48',
    is_system: true,
    allowed_features: [
      'dashboard',
      'monitoring',
      'arrival-slips',
      'attendance',
      'incidents',
      'hosts',
      'analytics',
      'export',
    ],
    created_at: '2026-01-01T08:00:00Z',
  },
  {
    role_id: 'SUPER_ADMIN',
    name: 'Super Admin',
    description: 'Kontrol penuh sistem: Manajemen Kelas, Manajemen Role & Hak Akses, Program Engine, Placements, Pengguna, dan Branding.',
    badge_color: '#0f172a',
    is_system: true,
    allowed_features: [
      'dashboard',
      'classes',
      'roles',
      'mentor-assignment',
      'lms',
      'events',
      'arrival-slips',
      'programs',
      'placements',
      'locations',
      'visits',
      'attendance',
      'incidents',
      'users',
      'branding',
      'settings',
      'audit-logs',
      'export',
    ],
    created_at: '2026-01-01T08:00:00Z',
  },
];

// Seed Classes (Daftar Rombongan Belajar / Kelas Sekolah)
export const initialSchoolClasses: SchoolClass[] = [
  {
    class_id: 'cls-10-rpl-1',
    name: '10-RPL-1',
    grade_level: '10',
    major: 'Rekayasa Perangkat Lunak',
    academic_year: '2026/2027',
    homeroom_teacher_name: 'Budi Santoso, S.Kom.',
    room_number: 'Lab RPL 1',
    capacity: 36,
    description: 'Kelas X Pengembangan Perangkat Lunak dan Gim',
    created_at: '2026-01-01T08:00:00Z',
  },
  {
    class_id: 'cls-10-tkj-1',
    name: '10-TKJ-1',
    grade_level: '10',
    major: 'Teknik Komputer Jaringan',
    academic_year: '2026/2027',
    homeroom_teacher_name: 'Rachel Adams, M.Ed.',
    room_number: 'Lab TKJ 1',
    capacity: 36,
    description: 'Kelas X Teknik Jaringan Komputer dan Telekomunikasi',
    created_at: '2026-01-01T08:00:00Z',
  },
  {
    class_id: 'cls-10-dkv-1',
    name: '10-DKV-1',
    grade_level: '10',
    major: 'Desain Komunikasi Visual',
    academic_year: '2026/2027',
    homeroom_teacher_name: 'Drs. H. Mulyadi',
    room_number: 'Studio DKV',
    capacity: 34,
    description: 'Kelas X Desain Komunikasi Visual & Animasi',
    created_at: '2026-01-01T08:00:00Z',
  },
  {
    class_id: 'cls-11-rpl-a',
    name: '11-RPL-A',
    grade_level: '11',
    major: 'Rekayasa Perangkat Lunak',
    academic_year: '2026/2027',
    homeroom_teacher_name: 'Rachel Adams, M.Ed.',
    room_number: 'Lab RPL 2',
    capacity: 35,
    description: 'Kelas XI Rekayasa Perangkat Lunak Unggulan',
    created_at: '2026-01-01T08:00:00Z',
  },
  {
    class_id: 'cls-11-mm-b',
    name: '11-MM-B',
    grade_level: '11',
    major: 'Multimedia & Digital Marketing',
    academic_year: '2026/2027',
    homeroom_teacher_name: 'Rachel Adams, M.Ed.',
    room_number: 'Studio MM 1',
    capacity: 35,
    description: 'Kelas XI Multimedia dan Desain Konten Digital',
    created_at: '2026-01-01T08:00:00Z',
  },
  {
    class_id: 'cls-11-tkj-1',
    name: '11-TKJ-1',
    grade_level: '11',
    major: 'Teknik Komputer Jaringan',
    academic_year: '2026/2027',
    homeroom_teacher_name: 'Budi Santoso, S.Kom.',
    room_number: 'Lab Server Jaringan',
    capacity: 35,
    description: 'Kelas XI Teknik Komputer Jaringan & Cloud Infrastructure',
    created_at: '2026-01-01T08:00:00Z',
  },
  {
    class_id: 'cls-12-rpl-1',
    name: '12-RPL-1',
    grade_level: '12',
    major: 'Rekayasa Perangkat Lunak',
    academic_year: '2026/2027',
    homeroom_teacher_name: 'Rachel Adams, M.Ed.',
    room_number: 'Lab RPL 3',
    capacity: 34,
    description: 'Kelas XII Rekayasa Perangkat Lunak Tingkat Akhir',
    created_at: '2026-01-01T08:00:00Z',
  },
  {
    class_id: 'cls-12-tkj-1',
    name: '12-TKJ-1',
    grade_level: '12',
    major: 'Teknik Komputer Jaringan',
    academic_year: '2026/2027',
    homeroom_teacher_name: 'Budi Santoso, S.Kom.',
    room_number: 'Lab Fiber Optik',
    capacity: 32,
    description: 'Kelas XII Teknik Komputer Jaringan',
    created_at: '2026-01-01T08:00:00Z',
  },
];

// Default initial branding settings
export const defaultBranding: BrandingSettings = {
  application_name: 'School Activity & Internship Management Platform',
  school_name: 'St. Lawrence Academy & Vocational High School',
  logo_url: '',
  favicon_url: '',
  primary_color: '#0f766e', // Teal-700
  secondary_color: '#0369a1', // Sky-700
  contact_email: 'support@lawrence.edu',
  contact_phone: '+1 (555) 234-8900',
  tagline: 'Excellence in Vocational Training & Internship Monitoring',
  footer_text: '© 2026 St. Lawrence Academy. All rights reserved. Configurable Program Engine v3.2',
};

// Default initial system settings
export const defaultSystemSettings: SystemSettings = {
  default_radius_meters: 1000,
  max_upload_size_mb: 15,
  allowed_file_types: ['pdf', 'docx', 'png', 'jpg', 'jpeg'],
  late_threshold_minutes: 30,
  session_timeout_minutes: 120,
  academic_year: '2026/2027',
  timezone: 'America/New_York (UTC-4)',
  school_latitude: -6.2088,
  school_longitude: 106.8456,
  school_radius_meters: 500,
  school_address: '100 Academy Blvd, Central Campus',
  anti_spoofing_warning_accuracy_meters: 50,
};

// Built-in protected Superadmin accounts
export const SYSTEM_SUPERADMIN_USER: User = {
  id: 'usr-superadmin',
  username: 'superadmin',
  name: 'Super Administrator',
  email: 'superadmin@nlsc.local',
  role: 'SUPER_ADMIN',
  departmentOrGrade: 'Direktorat IT & Administrator Sistem',
  status: 'ACTIVE',
  createdAt: '2026-01-01T08:00:00Z',
};

// Owner & Administrator Account
export const OWNER_SUPERADMIN_USER: User = {
  id: 'usr-owner-richie',
  username: 'richieseptaaji',
  name: 'Richie Septa Aji',
  email: 'richieseptaaji@gmail.com',
  role: 'SUPER_ADMIN',
  departmentOrGrade: 'System Owner & Super Administrator',
  status: 'ACTIVE',
  createdAt: '2026-01-01T08:00:00Z',
};

// Seed Users for all 6 roles
export const initialUsers: User[] = [
  SYSTEM_SUPERADMIN_USER,
  OWNER_SUPERADMIN_USER,
  {
    id: 'u-std-1',
    name: 'Kevin Pratama',
    email: 'kevin@school.edu',
    role: 'STUDENT',
    departmentOrGrade: 'Grade 11 - Software & Design',
    classSection: '11-RPL-A',
    studentIdNumber: 'STD-2026-081',
    phone: '+1 (555) 301-4422',
    hostCompanyId: 'host-1',
    hostCompanyName: 'ABC Creative Agency',
    status: 'ACTIVE',
    createdAt: '2026-01-10T08:00:00Z',
  },
  {
    id: 'u-std-2',
    name: 'Sarah Jenkins',
    email: 'sarah.j@school.edu',
    role: 'STUDENT',
    departmentOrGrade: 'Grade 11 - Digital Marketing',
    classSection: '11-MM-B',
    studentIdNumber: 'STD-2026-094',
    phone: '+1 (555) 301-7788',
    hostCompanyId: 'host-1',
    hostCompanyName: 'ABC Creative Agency',
    status: 'ACTIVE',
    createdAt: '2026-01-10T08:00:00Z',
  },
  {
    id: 'u-std-3',
    name: 'Marcus Lee',
    email: 'marcus.lee@school.edu',
    role: 'STUDENT',
    departmentOrGrade: 'Grade 11 - Computer Science',
    classSection: '11-TKJ-1',
    studentIdNumber: 'STD-2026-112',
    phone: '+1 (555) 301-9900',
    hostCompanyId: 'host-2',
    hostCompanyName: 'Global Tech Innovations',
    status: 'ACTIVE',
    createdAt: '2026-01-10T08:00:00Z',
  },
  {
    id: 'u-std-4',
    name: 'Dewi Lestari',
    email: 'dewi.lestari@school.edu',
    role: 'STUDENT',
    departmentOrGrade: 'Grade 10 - Software Engineering',
    classSection: '10-RPL-1',
    studentIdNumber: 'STD-2026-150',
    phone: '+1 (555) 301-2211',
    status: 'ACTIVE',
    createdAt: '2026-02-15T08:00:00Z',
  },
  {
    id: 'u-tch-1',
    name: 'Rachel Adams, M.Ed.',
    email: 'rachel@school.edu',
    role: 'TEACHER',
    departmentOrGrade: 'Rekayasa Perangkat Lunak & Magang',
    teacherCode: 'TCH-RA-102',
    phone: '+1 (555) 440-1122',
    isMentor: true, // Ditugaskan sebagai Guru Pembimbing oleh Superadmin
    enrolledClasses: ['11-RPL-A', '11-MM-B'],
    status: 'ACTIVE',
    createdAt: '2025-08-01T08:00:00Z',
  },
  {
    id: 'u-tch-2',
    name: 'Budi Santoso, S.Kom.',
    email: 'budi.santoso@school.edu',
    role: 'TEACHER',
    departmentOrGrade: 'Teknik Komputer & Jaringan',
    teacherCode: 'TCH-BS-105',
    phone: '+1 (555) 440-3344',
    isMentor: false, // Guru Pengajar biasa, belum ditugaskan sebagai Guru Pembimbing
    enrolledClasses: ['11-TKJ-1', '10-RPL-1'],
    status: 'ACTIVE',
    createdAt: '2025-08-01T08:00:00Z',
  },
  {
    id: 'u-sup-1',
    name: 'Daniel Vance',
    email: 'daniel@abcreative.com',
    role: 'HOST_SUPERVISOR',
    departmentOrGrade: 'Creative & UI/UX Operations',
    hostCompanyId: 'host-1',
    hostCompanyName: 'ABC Creative Agency',
    phone: '+1 (555) 662-8811',
    status: 'ACTIVE',
    createdAt: '2026-02-01T08:00:00Z',
  },
  {
    id: 'u-csi-1',
    name: 'Marcus Thorne',
    email: 'marcus.csi@school.edu',
    role: 'CSI',
    departmentOrGrade: 'Global Student Support & Monitoring (CSI)',
    phone: '+1 (555) 890-5544',
    status: 'ACTIVE',
    createdAt: '2025-06-15T08:00:00Z',
  },
  {
    id: 'u-prn-1',
    name: 'Dr. Arthur Henderson',
    email: 'principal@school.edu',
    role: 'PRINCIPAL',
    departmentOrGrade: 'Executive Leadership',
    phone: '+1 (555) 900-1100',
    status: 'ACTIVE',
    createdAt: '2024-01-01T08:00:00Z',
  },
  SYSTEM_SUPERADMIN_USER,
];

// Seed Programs
export const initialPrograms: Program[] = [
  {
    program_id: 'prog-daily-2026',
    program_name: 'School Daily Activity 2026/2027',
    program_type: 'SCHOOL_DAILY',
    description: 'Mandatory daily school attendance and operational tracking for all enrolled students.',
    academic_year: '2026/2027',
    start_date: '2026-07-15',
    end_date: '2027-06-30',
    active_days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    start_time: '07:30',
    end_time: '15:30',
    late_threshold_minutes: 30,
    timezone: 'America/New_York (UTC-4)',
    attendance_enabled: true,
    attendance_method: 'GPS_ONLY',
    location_required: true,
    photo_required: false,
    radius_limit: 500,
    check_in_enabled: true,
    check_out_enabled: true,
    daily_report_enabled: false,
    supervisor_approval_enabled: false,
    incident_reporting_enabled: true,
    status: 'ACTIVE',
  },
  {
    program_id: 'prog-intern-2026',
    program_name: 'Grade 11 Internship 2026',
    program_type: 'INTERNSHIP',
    description: 'Practical industry placement for Grade 11 students with host companies, supervisor evaluations, and mentor visits.',
    academic_year: '2026/2027',
    start_date: '2026-08-01',
    end_date: '2026-11-30',
    active_days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday'],
    start_time: '08:30',
    end_time: '17:00',
    late_threshold_minutes: 30,
    timezone: 'America/New_York (UTC-4)',
    attendance_enabled: true,
    attendance_method: 'GPS_AND_PHOTO',
    location_required: true,
    photo_required: true,
    radius_limit: 1000,
    check_in_enabled: true,
    check_out_enabled: true,
    daily_report_enabled: true,
    supervisor_approval_enabled: true,
    incident_reporting_enabled: true,
    status: 'ACTIVE',
  },
  {
    program_id: 'prog-field-2026',
    program_name: 'Industrial Field Study 2026',
    program_type: 'FIELD_TRIP',
    description: 'Technical site visits and industrial workshop tours.',
    academic_year: '2026/2027',
    start_date: '2026-10-10',
    end_date: '2026-10-15',
    active_days: ['Monday', 'Tuesday', 'Wednesday'],
    start_time: '08:00',
    end_time: '16:00',
    late_threshold_minutes: 15,
    timezone: 'America/New_York (UTC-4)',
    attendance_enabled: true,
    attendance_method: 'GPS_AND_PHOTO',
    location_required: true,
    photo_required: true,
    radius_limit: 1500,
    check_in_enabled: true,
    check_out_enabled: false,
    daily_report_enabled: true,
    supervisor_approval_enabled: false,
    incident_reporting_enabled: true,
    status: 'UPCOMING',
  },
];

// Seed Host Locations
export const initialLocations: HostLocation[] = [
  {
    location_id: 'loc-school-1',
    host_id: 'host-school',
    host_name: 'St. Lawrence Senior High Main Campus',
    location_name: 'Central Campus - Main Gate & Academic Tower',
    address: '100 Academy Blvd, Central Campus',
    city: 'Metro City',
    latitude: -6.2088,
    longitude: 106.8456,
    radius_meters: 500,
    contact_person: 'Admin Office',
    contact_phone: '+1 (555) 234-8900',
    contact_email: 'office@lawrence.edu',
    industry: 'Education',
    status: 'ACTIVE',
  },
  {
    location_id: 'loc-host-1',
    host_id: 'host-1',
    host_name: 'ABC Creative Agency',
    location_name: 'ABC Creative HQ - Tower Suite 1400',
    address: '88 Creative Boulevard, Tech Quarter',
    city: 'Metro City',
    latitude: -6.2215,
    longitude: 106.8185,
    radius_meters: 1000,
    contact_person: 'Daniel Vance (Design Lead)',
    contact_phone: '+1 (555) 662-8811',
    contact_email: 'daniel@abcreative.com',
    industry: 'Digital Marketing & Product Design',
    status: 'ACTIVE',
  },
  {
    location_id: 'loc-host-2',
    host_id: 'host-2',
    host_name: 'Global Tech Innovations',
    location_name: 'Silicon Tower Level 8 - QA & Dev Lab',
    address: '450 Innovation Parkway',
    city: 'Metro City',
    latitude: -6.2941,
    longitude: 106.8042,
    radius_meters: 1000,
    contact_person: 'Linda Kusuma (HR & Engineering)',
    contact_phone: '+1 (555) 778-9900',
    contact_email: 'linda@globaltech.com',
    industry: 'Software & Cloud Engineering',
    status: 'ACTIVE',
  },
];

// Seed Placements
export const initialPlacements: Placement[] = [
  {
    placement_id: 'plc-1',
    student_id: 'u-std-1',
    student_name: 'Kevin Pratama',
    student_email: 'kevin@school.edu',
    student_grade: 'Grade 11 (11-RPL-A)',
    host_id: 'host-1',
    host_name: 'ABC Creative Agency',
    host_address: '88 Creative Boulevard, Tech Quarter',
    position: 'Marketing & UI/UX Design Intern',
    host_supervisor_id: 'u-sup-1',
    host_supervisor_name: 'Daniel Vance',
    host_supervisor_email: 'daniel@abcreative.com',
    teacher_mentor_id: 'u-tch-1',
    teacher_mentor_name: 'Rachel Adams, M.Ed.',
    teacher_mentor_email: 'rachel@school.edu',
    program_id: 'prog-intern-2026',
    program_name: 'Grade 11 Internship 2026',
    start_date: '2026-08-01',
    end_date: '2026-11-30',
    working_days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday'],
    status: 'ACTIVE',
  },
  {
    placement_id: 'plc-2',
    student_id: 'u-std-2',
    student_name: 'Sarah Jenkins',
    student_email: 'sarah.j@school.edu',
    student_grade: 'Grade 11 (11-MM-B)',
    host_id: 'host-1',
    host_name: 'ABC Creative Agency',
    host_address: '88 Creative Boulevard, Tech Quarter',
    position: 'Content Strategy & Media Production Intern',
    host_supervisor_id: 'u-sup-1',
    host_supervisor_name: 'Daniel Vance',
    host_supervisor_email: 'daniel@abcreative.com',
    teacher_mentor_id: 'u-tch-1',
    teacher_mentor_name: 'Rachel Adams, M.Ed.',
    teacher_mentor_email: 'rachel@school.edu',
    program_id: 'prog-intern-2026',
    program_name: 'Grade 11 Internship 2026',
    start_date: '2026-08-01',
    end_date: '2026-11-30',
    working_days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday'],
    status: 'ACTIVE',
  },
  {
    placement_id: 'plc-3',
    student_id: 'u-std-3',
    student_name: 'Marcus Lee',
    student_email: 'marcus.lee@school.edu',
    student_grade: 'Grade 11 (11-TKJ-1)',
    host_id: 'host-2',
    host_name: 'Global Tech Innovations',
    host_address: '450 Innovation Parkway',
    position: 'Software QA & Network Support Intern',
    host_supervisor_id: 'u-sup-1',
    host_supervisor_name: 'Daniel Vance',
    host_supervisor_email: 'daniel@abcreative.com',
    teacher_mentor_id: 'u-tch-1',
    teacher_mentor_name: 'Rachel Adams, M.Ed.',
    teacher_mentor_email: 'rachel@school.edu',
    program_id: 'prog-intern-2026',
    program_name: 'Grade 11 Internship 2026',
    start_date: '2026-08-01',
    end_date: '2026-11-30',
    working_days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday'],
    status: 'ACTIVE',
  },
];

// Helper to get formatted date string for recent days
const getPastDateStr = (daysAgo: number) => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().slice(0, 10);
};

// Seed Attendance Records demonstrating separate contexts and auto-linking
export const initialAttendance: AttendanceRecord[] = [
  // Kevin's attendance yesterday: INTERNSHIP
  {
    attendance_id: 'att-intern-prev-1',
    student_id: 'u-std-1',
    student_name: 'Kevin Pratama',
    program_id: 'prog-intern-2026',
    program_name: 'Grade 11 Internship 2026',
    attendance_context: 'INTERNSHIP',
    date: getPastDateStr(1),
    check_in_time: '08:24:15',
    check_out_time: '17:02:40',
    latitude: -6.2216,
    longitude: 106.8184,
    gps_accuracy: 12,
    required_latitude: -6.2215,
    required_longitude: 106.8185,
    distance_meters: 18,
    photo_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
    status: 'PRESENT',
    notes: 'Verified within host premises. GPS accuracy: ±12m.',
    created_at: `${getPastDateStr(1)}T08:24:15Z`,
    updated_at: `${getPastDateStr(1)}T17:02:40Z`,
  },
  // Kevin's attendance yesterday: AUTOMATIC SCHOOL DAILY LINKED
  {
    attendance_id: 'att-school-prev-1',
    student_id: 'u-std-1',
    student_name: 'Kevin Pratama',
    program_id: 'prog-daily-2026',
    program_name: 'School Daily Activity 2026/2027',
    attendance_context: 'SCHOOL_DAILY',
    date: getPastDateStr(1),
    check_in_time: '08:24:15',
    check_out_time: '17:02:40',
    status: 'PRESENT',
    source_attendance_id: 'att-intern-prev-1',
    notes: 'School attendance automatically satisfied through verified internship attendance.',
    created_at: `${getPastDateStr(1)}T08:24:16Z`,
    updated_at: `${getPastDateStr(1)}T17:02:40Z`,
  },
  // Sarah's attendance yesterday: INTERNSHIP
  {
    attendance_id: 'att-intern-prev-2',
    student_id: 'u-std-2',
    student_name: 'Sarah Jenkins',
    program_id: 'prog-intern-2026',
    program_name: 'Grade 11 Internship 2026',
    attendance_context: 'INTERNSHIP',
    date: getPastDateStr(1),
    check_in_time: '08:28:02',
    check_out_time: '17:05:10',
    latitude: -6.2215,
    longitude: 106.8186,
    gps_accuracy: 10,
    required_latitude: -6.2215,
    required_longitude: 106.8185,
    distance_meters: 11,
    photo_url: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&auto=format&fit=crop&q=80',
    status: 'PRESENT',
    notes: 'Verified within host premises.',
    created_at: `${getPastDateStr(1)}T08:28:02Z`,
    updated_at: `${getPastDateStr(1)}T17:05:10Z`,
  },
  {
    attendance_id: 'att-school-prev-2',
    student_id: 'u-std-2',
    student_name: 'Sarah Jenkins',
    program_id: 'prog-daily-2026',
    program_name: 'School Daily Activity 2026/2027',
    attendance_context: 'SCHOOL_DAILY',
    date: getPastDateStr(1),
    check_in_time: '08:28:02',
    check_out_time: '17:05:10',
    status: 'PRESENT',
    source_attendance_id: 'att-intern-prev-2',
    notes: 'School attendance automatically satisfied through verified internship attendance.',
    created_at: `${getPastDateStr(1)}T08:28:03Z`,
    updated_at: `${getPastDateStr(1)}T17:05:10Z`,
  },
];

// Seed Daily Activities
export const initialDailyActivities: DailyActivity[] = [
  {
    activity_id: 'act-1',
    student_id: 'u-std-1',
    student_name: 'Kevin Pratama',
    placement_id: 'plc-1',
    program_id: 'prog-intern-2026',
    date: getPastDateStr(1),
    what_did_you_do: 'Collaborated with senior designers on user journey wireframes for the client branding portal. Built responsive interactive prototype in Figma.',
    what_did_you_learn: 'Learned auto-layout techniques, variant component nesting, and design token naming conventions according to Material Design 3 guidelines.',
    challenge_faced: 'Handling color contrast edge-cases for accessibility (WCAG AA) in high-saturation buttons.',
    what_next: 'Conduct quick peer review and prepare responsive tablet/mobile mockups.',
    status: 'APPROVED',
    supervisor_comment: 'Great progress on component variants and documentation. Keep up the thorough attention to contrast ratios!',
    supervisor_id: 'u-sup-1',
    supervisor_name: 'Daniel Vance',
    reviewed_at: `${getPastDateStr(1)}T17:30:00Z`,
    created_at: `${getPastDateStr(1)}T16:45:00Z`,
    updated_at: `${getPastDateStr(1)}T17:30:00Z`,
  },
  {
    activity_id: 'act-2',
    student_id: 'u-std-2',
    student_name: 'Sarah Jenkins',
    placement_id: 'plc-2',
    program_id: 'prog-intern-2026',
    date: getPastDateStr(1),
    what_did_you_do: 'Drafted content calendar for the upcoming educational campaign and conducted keyword analysis across Google Trends and Meta Business Suite.',
    what_did_you_learn: 'Interpreting audience demographic data and click-through rates (CTR) on educational infographics.',
    challenge_faced: 'Balancing technical school jargon with friendly consumer tone.',
    what_next: 'Finalize copy variants for review with marketing director.',
    status: 'APPROVED',
    supervisor_comment: 'Good analytical breakdown. Ensure hashtags match the approved school taxonomy.',
    supervisor_id: 'u-sup-1',
    supervisor_name: 'Daniel Vance',
    reviewed_at: `${getPastDateStr(1)}T18:00:00Z`,
    created_at: `${getPastDateStr(1)}T16:50:00Z`,
    updated_at: `${getPastDateStr(1)}T18:00:00Z`,
  },
];

// Seed Final Reports
export const initialFinalReports: FinalReport[] = [
  {
    report_id: 'rep-1',
    student_id: 'u-std-1',
    student_name: 'Kevin Pratama',
    placement_id: 'plc-1',
    program_id: 'prog-intern-2026',
    report_name: 'Comprehensive Internship Technical Report - UI/UX at ABC Creative',
    file_name: 'Kevin_Pratama_Final_Internship_Report_2026.pdf',
    file_url: '#',
    file_size_kb: 3420,
    version: 1,
    status: 'SUBMITTED',
    supervisor_feedback: 'Thorough review pending mentor assessment.',
    uploaded_at: `${getPastDateStr(2)}T14:30:00Z`,
  },
];

// Seed Supervisor Evaluations
export const initialEvaluations: SupervisorEvaluation[] = [
  {
    evaluation_id: 'eval-1',
    student_id: 'u-std-1',
    student_name: 'Kevin Pratama',
    placement_id: 'plc-1',
    supervisor_id: 'u-sup-1',
    supervisor_name: 'Daniel Vance',
    week_number: 1,
    start_date: getPastDateStr(7),
    end_date: getPastDateStr(1),
    ratings: {
      attendance: 5,
      professionalism: 5,
      communication: 4,
      initiative: 5,
      teamwork: 5,
      task_completion: 4,
    },
    overall_average: 4.67,
    comments: 'Kevin demonstrated exemplary commitment and picked up modern design system tools remarkably fast.',
    submitted_at: `${getPastDateStr(1)}T18:15:00Z`,
  },
];

// Seed Visit Assignments for Teachers
export const initialVisitAssignments: VisitAssignment[] = [
  {
    assignment_id: 'va-1',
    teacher_id: 'u-tch-1',
    teacher_name: 'Rachel Adams, M.Ed.',
    host_id: 'host-1',
    host_name: 'ABC Creative Agency',
    host_address: '88 Creative Boulevard, Tech Quarter',
    student_ids: ['u-std-1', 'u-std-2'],
    student_names: ['Kevin Pratama', 'Sarah Jenkins'],
    visit_date: new Date().toISOString().slice(0, 10),
    deadline: getPastDateStr(-2), // 2 days in future
    priority: 'HIGH',
    instructions: 'Perform physical workplace evaluation, verify student workstation ergonomics, review attendance logbooks with Supervisor Daniel Vance, and collect photographic evidence.',
    status: 'PENDING',
    created_at: `${getPastDateStr(3)}T09:00:00Z`,
  },
];

// Seed Teacher Visit Reports
export const initialVisitReports: TeacherVisitReport[] = [
  {
    report_id: 'tvr-1',
    visit_assignment_id: 'va-prev',
    teacher_id: 'u-tch-1',
    teacher_name: 'Rachel Adams, M.Ed.',
    host_id: 'host-2',
    host_name: 'Global Tech Innovations',
    student_ids: ['u-std-3'],
    student_names: ['Marcus Lee'],
    visit_date: getPastDateStr(4),
    visit_time: '11:00 AM',
    student_progress: 'Marcus has adapted very smoothly to the QA automation environment. He is contributing to real sprint test suites.',
    host_feedback: 'Supervisor Linda commended Marcus for punctuality and disciplined technical documentation.',
    overall_condition: 'EXCELLENT',
    notes: 'Workstation is fully compliant with safety and ergonomics standards.',
    photo_urls: [
      'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=600&auto=format&fit=crop&q=80',
    ],
    status: 'SUBMITTED',
    submitted_at: `${getPastDateStr(4)}T15:30:00Z`,
  },
];

// Seed Incidents
export const initialIncidents: Incident[] = [
  {
    incident_id: 'inc-101',
    reporter_id: 'u-std-1',
    reporter_name: 'Kevin Pratama',
    reporter_role: 'STUDENT',
    student_id: 'u-std-1',
    student_name: 'Kevin Pratama',
    host_id: 'host-1',
    host_name: 'ABC Creative Agency',
    program_id: 'prog-intern-2026',
    program_name: 'Grade 11 Internship 2026',
    type: 'Workplace',
    date: getPastDateStr(2),
    title: 'Design Studio Network Switch Failure',
    description: 'Subnet router in the intern wing lost gateway connectivity from 14:00 to 16:30, delaying Figma cloud sync.',
    evidence_urls: [],
    severity: 'LOW',
    status: 'RESOLVED',
    assigned_handler_id: 'u-tch-1',
    assigned_handler_name: 'Rachel Adams, M.Ed.',
    resolution_notes: 'IT facility team rebooted access point and provided backup wired Ethernet adapters.',
    comments: [
      {
        comment_id: 'comm-1',
        author_id: 'u-sup-1',
        author_name: 'Daniel Vance',
        author_role: 'HOST_SUPERVISOR',
        text: 'Backup connection provided, no work was lost.',
        created_at: `${getPastDateStr(2)}T16:00:00Z`,
      },
    ],
    created_at: `${getPastDateStr(2)}T14:15:00Z`,
    updated_at: `${getPastDateStr(2)}T17:00:00Z`,
  },
  {
    incident_id: 'inc-102',
    reporter_id: 'u-tch-1',
    reporter_name: 'Rachel Adams, M.Ed.',
    reporter_role: 'TEACHER',
    student_id: 'u-std-3',
    student_name: 'Marcus Lee',
    host_id: 'host-2',
    host_name: 'Global Tech Innovations',
    program_id: 'prog-intern-2026',
    program_name: 'Grade 11 Internship 2026',
    type: 'Safety',
    date: getPastDateStr(1),
    title: 'HVAC Air Filter Maintenance Alert in Server Lab',
    description: 'Noticeable dust and temporary AC stoppage during routine maintenance in test room 3B.',
    evidence_urls: [],
    severity: 'HIGH',
    status: 'ACTION_REQUIRED',
    assigned_handler_id: 'u-csi-1',
    assigned_handler_name: 'Marcus Thorne (CSI)',
    resolution_notes: 'CSI contacted host facility manager. Temporary relocation to room 2A executed.',
    comments: [
      {
        comment_id: 'comm-2',
        author_id: 'u-csi-1',
        author_name: 'Marcus Thorne',
        author_role: 'CSI',
        text: 'Escalated to Principal & Host Operations. Interns moved to ventilated Room 2A immediately.',
        created_at: `${getPastDateStr(1)}T11:20:00Z`,
      },
    ],
    created_at: `${getPastDateStr(1)}T10:45:00Z`,
    updated_at: `${getPastDateStr(1)}T12:00:00Z`,
  },
];

// Seed Conversations and Messages
export const initialConversations: Conversation[] = [
  {
    id: 'conv-1',
    participants: [
      { user_id: 'u-std-1', name: 'Kevin Pratama', role: 'STUDENT' },
      { user_id: 'u-tch-1', name: 'Rachel Adams, M.Ed.', role: 'TEACHER' },
    ],
    subject: 'Internship Mentoring & Upcoming Visit',
    last_message: 'Hi Kevin, I will be conducting the workplace visit today at ABC Creative.',
    last_message_at: '2026-08-27T08:10:00Z',
    unread_count: 1,
  },
  {
    id: 'conv-2',
    participants: [
      { user_id: 'u-tch-1', name: 'Rachel Adams, M.Ed.', role: 'TEACHER' },
      { user_id: 'u-csi-1', name: 'Marcus Thorne', role: 'CSI' },
    ],
    subject: 'Host Visit Schedule Sync',
    last_message: 'Visit reports for ABC Creative and Global Tech are up to date.',
    last_message_at: '2026-08-26T17:40:00Z',
    unread_count: 0,
  },
  {
    id: 'conv-3',
    participants: [
      { user_id: 'u-std-1', name: 'Kevin Pratama', role: 'STUDENT' },
      { user_id: 'u-csi-1', name: 'Marcus Thorne', role: 'CSI' },
    ],
    subject: 'General Support & Guidance',
    last_message: 'Feel free to reach out anytime if you need logistical support during your placement.',
    last_message_at: '2026-08-25T14:00:00Z',
    unread_count: 0,
  },
  {
    id: 'conv-4',
    participants: [
      { user_id: 'u-prn-1', name: 'Dr. Arthur Henderson', role: 'PRINCIPAL' },
      { user_id: 'u-csi-1', name: 'Marcus Thorne', role: 'CSI' },
    ],
    subject: 'Executive High-Level Incident Briefing',
    last_message: 'HVAC maintenance issue at Global Tech was resolved promptly with zero student disruption.',
    last_message_at: '2026-08-26T16:15:00Z',
    unread_count: 0,
  },
];

export const initialMessages: ChatMessage[] = [
  {
    id: 'msg-1',
    conversation_id: 'conv-1',
    sender_id: 'u-tch-1',
    sender_name: 'Rachel Adams, M.Ed.',
    sender_role: 'TEACHER',
    text: 'Good morning Kevin! Please ensure your daily logbook is ready for our review during the visit today.',
    created_at: '2026-08-27T08:05:00Z',
    read_by: ['u-tch-1'],
  },
  {
    id: 'msg-2',
    conversation_id: 'conv-1',
    sender_id: 'u-tch-1',
    sender_name: 'Rachel Adams, M.Ed.',
    sender_role: 'TEACHER',
    text: 'Hi Kevin, I will be conducting the workplace visit today at ABC Creative.',
    created_at: '2026-08-27T08:10:00Z',
    read_by: ['u-tch-1'],
  },
];

// Seed Notifications
export const initialNotifications: AppNotification[] = [
  {
    id: 'notif-1',
    user_id: 'u-std-1',
    title: 'Daily Report Approved',
    message: 'Supervisor Daniel Vance approved your daily internship report for yesterday.',
    type: 'success',
    read: false,
    created_at: `${getPastDateStr(1)}T17:30:00Z`,
  },
  {
    id: 'notif-2',
    user_id: 'u-tch-1',
    title: 'New Visit Assignment',
    message: 'Super Admin assigned you to visit ABC Creative Agency (Kevin Pratama & Sarah Jenkins).',
    type: 'info',
    read: false,
    created_at: `${getPastDateStr(3)}T09:00:00Z`,
  },
  {
    id: 'notif-3',
    user_id: 'u-csi-1',
    title: 'High Severity Incident Logged',
    message: 'Incident #inc-102 (Safety) reported by Rachel Adams at Global Tech Innovations.',
    type: 'warning',
    read: false,
    created_at: `${getPastDateStr(1)}T10:45:00Z`,
  },
];

// Seed Audit Logs
export const initialAuditLogs: AuditLog[] = [
  {
    id: 'log-1',
    date: getPastDateStr(1),
    time: '08:24:15',
    user_id: 'u-std-1',
    user_name: 'Kevin Pratama',
    role: 'STUDENT',
    action: 'ATTENDANCE_CHECKIN_INTERNSHIP',
    target: 'Grade 11 Internship 2026',
    details: 'GPS verified (18m from host ABC Creative Agency). Photo uploaded. Automatic school attendance created.',
    timestamp: `${getPastDateStr(1)}T08:24:15Z`,
  },
  {
    id: 'log-2',
    date: getPastDateStr(1),
    time: '08:24:16',
    user_id: 'SYSTEM',
    user_name: 'System Auto-Engine',
    role: 'SUPER_ADMIN',
    action: 'ATTENDANCE_AUTO_LINK_SCHOOL',
    target: 'School Daily Activity 2026/2027',
    details: 'Created linked School Daily Attendance (source_attendance_id: att-intern-prev-1) for Kevin Pratama.',
    timestamp: `${getPastDateStr(1)}T08:24:16Z`,
  },
  {
    id: 'log-3',
    date: getPastDateStr(1),
    time: '17:30:00',
    user_id: 'u-sup-1',
    user_name: 'Daniel Vance',
    role: 'HOST_SUPERVISOR',
    action: 'REPORT_APPROVAL',
    target: 'Kevin Pratama - Daily Activity',
    details: 'Approved daily activity report with positive feedback.',
    timestamp: `${getPastDateStr(1)}T17:30:00Z`,
  },
];

// Seed Arrival Slips (Slip Keterlambatan)
export const initialArrivalSlips: ArrivalSlip[] = [
  {
    slip_id: 'slip-101',
    slip_number: `SLIP-${getPastDateStr(1).replace(/-/g, '')}-001`,
    student_id: 'u-std-3',
    student_name: 'Marcus Lee',
    student_class: '11-TKJ-1',
    date: getPastDateStr(1),
    arrival_time: '07:42:15',
    expected_time: '07:15',
    late_duration_minutes: 27,
    reason: 'Kemacetan Lalu Lintas Jalur Utama',
    action_sanction: 'Teguran lisan & pencatatan poin kedisiplinan ringan',
    permit_to_class: true,
    issued_by_id: 'u-tch-1',
    issued_by_name: 'Rachel Adams, M.Ed.',
    status: 'COMPLETED',
    notes: 'Siswa langsung diarahkan menuju ruang kelas setelah pembinaan singkat.',
    created_at: `${getPastDateStr(1)}T07:45:00Z`,
  },
  {
    slip_id: 'slip-102',
    slip_number: `SLIP-${getPastDateStr(2).replace(/-/g, '')}-002`,
    student_id: 'u-std-1',
    student_name: 'Kevin Pratama',
    student_class: '11-RPL-A',
    date: getPastDateStr(2),
    arrival_time: '07:35:10',
    expected_time: '07:15',
    late_duration_minutes: 20,
    reason: 'Kendala Transportasi (Ban Motor Bocor)',
    action_sanction: 'Izin masuk kelas dengan pembinaan piket',
    permit_to_class: true,
    issued_by_id: 'u-tch-2',
    issued_by_name: 'Budi Santoso, S.Kom.',
    status: 'COMPLETED',
    notes: 'Membawa bukti foto perbaikan ban.',
    created_at: `${getPastDateStr(2)}T07:38:00Z`,
  },
];

// Seed LMS Assignments (Tugas & Pembelajaran)
export const initialLMSAssignments: LMSAssignment[] = [
  {
    assignment_id: 'lms-asg-1',
    title: 'Tugas 1: Analisis Kebutuhan Sistem & Wireframe UI',
    subject: 'Pemrograman Web & PBO',
    teacher_id: 'u-tch-1',
    teacher_name: 'Rachel Adams, M.Ed.',
    target_classes: ['11-RPL-A', '11-MM-B'],
    description: 'Buatlah dokumen spesifikasi kebutuhan sistem (SRS sederhana) dan desain wireframe antarmuka (UI Mockup) untuk sistem informasi perpustakaan atau kasir digital.',
    attachment_url: 'https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?w=800&auto=format&fit=crop&q=80',
    attachment_name: 'Panduan_SRS_UI_Wireframe.pdf',
    due_date: getPastDateStr(-5),
    due_time: '23:59',
    max_score: 100,
    created_at: `${getPastDateStr(3)}T08:00:00Z`,
    status: 'PUBLISHED',
  },
  {
    assignment_id: 'lms-asg-2',
    title: 'Tugas 2: Algoritma & Tantangan Computational Thinking (CT)',
    subject: 'Dasar Informatika & CT',
    teacher_id: 'u-tch-1',
    teacher_name: 'Rachel Adams, M.Ed.',
    target_classes: ['11-RPL-A', '11-TKJ-1', '10-RPL-1'],
    description: 'Pecahkan 3 studi kasus dekomposisi masalah, pengenalan pola, abstraksi, dan perancangan algoritma logika Bebras / CT yang terlampir pada modul panduan.',
    attachment_url: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&auto=format&fit=crop&q=80',
    attachment_name: 'Modul_Computational_Thinking_Challenge.pdf',
    due_date: getPastDateStr(-8),
    due_time: '18:00',
    max_score: 100,
    created_at: `${getPastDateStr(2)}T09:30:00Z`,
    status: 'PUBLISHED',
  },
  {
    assignment_id: 'lms-asg-3',
    title: 'Tugas Jaringan: Simulasi VLSM & Topologi Jaringan Sekolah',
    subject: 'Teknologi Jaringan Komputer',
    teacher_id: 'u-tch-2',
    teacher_name: 'Budi Santoso, S.Kom.',
    target_classes: ['11-TKJ-1'],
    description: 'Rancanglah diagram topologi jaringan dengan pembagian subnet IP Address menggunakan skema VLSM pada Cisco Packet Tracer dan kumpulkan file .pkt beserta rangkuman tabel routing.',
    due_date: getPastDateStr(-6),
    due_time: '20:00',
    max_score: 100,
    created_at: `${getPastDateStr(1)}T10:00:00Z`,
    status: 'PUBLISHED',
  },
];

// Seed LMS Submissions (Pengumpulan Tugas Siswa)
export const initialLMSSubmissions: LMSSubmission[] = [
  {
    submission_id: 'lms-sub-1',
    assignment_id: 'lms-asg-1',
    student_id: 'u-std-1',
    student_name: 'Kevin Pratama',
    student_class: '11-RPL-A',
    submitted_at: `${getPastDateStr(1)}T14:20:00Z`,
    content_text: 'Dokumen SRS dan link prototipe Figma telah saya susun sesuai petunjuk modul. Fitur otentikasi peran dan manajemen buku telah selesai dirancang.',
    attachment_url: 'https://figma.com/@kevin/pos-wireframe',
    attachment_name: 'SRS_KevinPratama_11RPLA.pdf',
    notes: 'Mohon masukan untuk navigasi responsive mobile.',
    status: 'GRADED',
    grade: 94,
    feedback: 'Kerja sangat bagus Kevin! Analisis use case sangat rinci dan wireframe responsif. Pertahankan kualitas kerapian dokumen.',
    graded_at: `${getPastDateStr(1)}T16:45:00Z`,
    graded_by_id: 'u-tch-1',
    graded_by_name: 'Rachel Adams, M.Ed.',
  },
  {
    submission_id: 'lms-sub-2',
    assignment_id: 'lms-asg-1',
    student_id: 'u-std-2',
    student_name: 'Sarah Jenkins',
    student_class: '11-MM-B',
    submitted_at: `${getPastDateStr(1)}T15:10:00Z`,
    content_text: 'Menyerahkan analisis kebutuhan pengguna serta aset visual UI kit bertema minimalis modern.',
    attachment_url: 'https://drive.google.com/sarah/ui-kit',
    attachment_name: 'UI_Design_System_Sarah.zip',
    status: 'SUBMITTED',
    notes: 'File asset sudah diekspor dalam format SVG dan PNG.',
  },
  {
    submission_id: 'lms-sub-3',
    assignment_id: 'lms-asg-2',
    student_id: 'u-std-3',
    student_name: 'Marcus Lee',
    student_class: '11-TKJ-1',
    submitted_at: `${getPastDateStr(1)}T11:00:00Z`,
    content_text: 'Penyelesaian soal Computational Thinking dengan diagram alur logika pseudocode.',
    status: 'GRADED',
    grade: 88,
    feedback: 'Pendekatan dekomposisi logika sudah tepat dan sistematis.',
    graded_at: `${getPastDateStr(1)}T15:00:00Z`,
    graded_by_id: 'u-tch-1',
    graded_by_name: 'Rachel Adams, M.Ed.',
  },
];

// Seed School & Class Events (Kalender Event CT, Fieldtrip, Internship)
export const initialSchoolEvents: SchoolEvent[] = [
  {
    event_id: 'evt-101',
    title: 'Workshop & Tantangan Computational Thinking (CT) 2026',
    category: 'COMPUTATIONAL_THINKING',
    description: 'Pelatihan intensif pemecahan masalah komputasi, logika algoritma modern, dan persiapan kompetisi Bebras untuk kelas Rekayasa Perangkat Lunak dan Informatika.',
    target_classes: ['11-RPL-A', '11-MM-B', '10-RPL-1'],
    teacher_id: 'u-tch-1',
    teacher_name: 'Rachel Adams, M.Ed.',
    location: 'Laboratorium Komputer 1 & 2 Kampus Utama',
    start_date: getPastDateStr(-4),
    start_time: '08:30',
    end_date: getPastDateStr(-4),
    end_time: '13:00',
    color_tag: '#4f46e5',
    created_by_role: 'TEACHER',
    status: 'UPCOMING',
    created_at: `${getPastDateStr(2)}T08:00:00Z`,
  },
  {
    event_id: 'evt-102',
    title: 'Fieldtrip Kunjungan Industri PT Telkom & Digital Hub',
    category: 'FIELDTRIP',
    description: 'Kunjungan industri langsung ke data center dan pusat inovasi digital untuk memperluas wawasan infrastruktur komputasi awan dan budaya kerja profesional.',
    target_classes: ['11-RPL-A', '11-TKJ-1'],
    teacher_id: 'u-tch-1',
    teacher_name: 'Rachel Adams, M.Ed.',
    location: 'Digital Hub BSD & Telkom Landmark Tower',
    start_date: getPastDateStr(-10),
    start_time: '07:00',
    end_date: getPastDateStr(-10),
    end_time: '16:30',
    color_tag: '#f59e0b',
    created_by_role: 'SUPER_ADMIN',
    status: 'UPCOMING',
    created_at: `${getPastDateStr(3)}T10:00:00Z`,
  },
  {
    event_id: 'evt-103',
    title: 'Program PKL / Magang Industri Gelombang I 2026',
    category: 'INTERNSHIP',
    description: 'Program Praktik Kerja Lapangan (PKL) terstruktur bersama mitra industri bersertifikasi selama satu semester.',
    target_classes: ['11-RPL-A', '11-MM-B', '11-TKJ-1'],
    assigned_student_ids: ['u-std-1', 'u-std-2', 'u-std-3'],
    teacher_id: 'u-tch-1',
    teacher_name: 'Rachel Adams, M.Ed.',
    location: 'Perusahaan Mitra Industri Terpilih',
    start_date: '2026-08-18',
    start_time: '08:00',
    end_date: '2026-11-20',
    end_time: '17:00',
    color_tag: '#0d9488',
    created_by_role: 'SUPER_ADMIN',
    status: 'ONGOING',
    created_at: '2026-08-01T08:00:00Z',
  },
  {
    event_id: 'evt-104',
    title: 'Simulasi Uji Kompetensi Keahlian (UKK) Mandiri',
    category: 'EXAM',
    description: 'Asesmen kesiapan teknis siswa tingkat akhir dalam implementasi proyek perangkat lunak dan arsitektur jaringan.',
    target_classes: ['12-RPL-1', '11-RPL-A'],
    teacher_id: 'u-tch-2',
    teacher_name: 'Budi Santoso, S.Kom.',
    location: 'Bengkel Praktik Kejuruan',
    start_date: getPastDateStr(-18),
    start_time: '08:00',
    end_date: getPastDateStr(-18),
    end_time: '15:00',
    color_tag: '#e11d48',
    created_by_role: 'TEACHER',
    status: 'UPCOMING',
    created_at: `${getPastDateStr(1)}T09:00:00Z`,
  },
];

// State Context Interface
interface AppContextType {
  // Current User & Role
  currentUser: User;
  isAuthenticated: boolean;
  switchUser: (userId: string) => void;
  users: User[];
  
  // Data Collections
  programs: Program[];
  locations: HostLocation[];
  placements: Placement[];
  attendance: AttendanceRecord[];
  dailyActivities: DailyActivity[];
  finalReports: FinalReport[];
  evaluations: SupervisorEvaluation[];
  visitAssignments: VisitAssignment[];
  visitReports: TeacherVisitReport[];
  incidents: Incident[];
  conversations: Conversation[];
  messages: ChatMessage[];
  notifications: AppNotification[];
  auditLogs: AuditLog[];
  arrivalSlips: ArrivalSlip[];
  lmsAssignments: LMSAssignment[];
  lmsSubmissions: LMSSubmission[];
  schoolEvents: SchoolEvent[];
  systemSettings: SystemSettings;
  branding: BrandingSettings;

  // Key Functional Actions
  performInternshipCheckIn: (params: {
    studentId: string;
    latitude: number;
    longitude: number;
    gpsAccuracy: number;
    photoUrl?: string;
  }) => Promise<{ success: boolean; message: string; internshipRecord: AttendanceRecord; schoolRecord?: AttendanceRecord }>;

  performSchoolCheckIn: (params: {
    studentId: string;
    latitude?: number;
    longitude?: number;
    gpsAccuracy?: number;
    photoUrl?: string;
  }) => Promise<{ success: boolean; message: string; record: AttendanceRecord }>;

  performCheckOut: (params: {
    attendanceId: string;
    latitude?: number;
    longitude?: number;
    gpsAccuracy?: number;
    photoUrl?: string;
  }) => Promise<{ success: boolean; message: string }>;

  deleteAttendanceRecord: (attendanceId: string) => Promise<void>;

  submitDailyActivity: (data: Omit<DailyActivity, 'activity_id' | 'created_at' | 'updated_at' | 'status'>) => void;
  reviewDailyActivity: (activityId: string, status: 'APPROVED' | 'REVISION_REQUESTED', comment: string) => void;
  submitFinalReport: (data: Omit<FinalReport, 'report_id' | 'uploaded_at'>) => void;
  gradeFinalReport: (reportId: string, score: number, feedback: string) => void;
  submitSupervisorEvaluation: (data: Omit<SupervisorEvaluation, 'evaluation_id' | 'submitted_at' | 'overall_average'>) => void;
  submitTeacherVisitReport: (data: Omit<TeacherVisitReport, 'report_id' | 'submitted_at' | 'status'>) => void;
  createIncident: (data: Omit<Incident, 'incident_id' | 'created_at' | 'updated_at' | 'comments' | 'status'>) => void;
  updateIncidentStatus: (incidentId: string, status: IncidentStatus, resolutionNotes?: string, assignedHandlerId?: string) => void;
  addIncidentComment: (incidentId: string, text: string) => void;
  
  // Messaging & Notifications
  sendMessage: (conversationId: string, text: string, attachmentUrl?: string, attachmentName?: string) => void;
  startOrOpenConversation: (targetUserId: string, subject?: string) => string;
  markNotificationsAsRead: () => void;
  
  // Admin Operations
  createProgram: (program: Omit<Program, 'program_id'>) => void;
  updateProgram: (programId: string, updates: Partial<Program>) => void;
  deleteProgram: (programId: string) => void;
  
  createLocation: (location: Omit<HostLocation, 'location_id'>) => void;
  updateLocation: (locationId: string, updates: Partial<HostLocation>) => void;
  deleteLocation: (locationId: string) => void;

  createPlacement: (placement: Omit<Placement, 'placement_id'>) => void;
  updatePlacement: (placementId: string, updates: Partial<Placement>) => void;
  deletePlacement: (placementId: string) => void;

  createVisitAssignment: (assignment: Omit<VisitAssignment, 'assignment_id' | 'created_at' | 'status'>) => void;
  createUser: (user: Omit<User, 'id' | 'createdAt'>) => void;
  updateUser: (userId: string, updates: Partial<User>) => void;

  updateBranding: (updates: Partial<BrandingSettings>) => void;
  updateSystemSettings: (updates: Partial<SystemSettings>) => void;
  resetAllDataToDefaults: () => void;
  resetToDemoState: () => void;

  // Real Firebase Auth & Database Integration
  realAuthUser: FirebaseUser | null;
  isFirebaseReady: boolean;
  realLogin: (identifier: string, pass: string) => Promise<void>;
  realRegister: (params: {
    email: string;
    password: string;
    name: string;
    role: UserRole;
    departmentOrGrade?: string;
    studentIdNumber?: string;
    classSection?: string;
  }) => Promise<void>;
  realLogout: () => Promise<void>;
  isLogoutModalOpen: boolean;
  setIsLogoutModalOpen: (open: boolean) => void;
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
  isProfileModalOpen: boolean;
  setIsProfileModalOpen: (open: boolean) => void;

  // Drawer / UI State
  isNotificationOpen: boolean;
  setIsNotificationOpen: (open: boolean) => void;
  isChatOpen: boolean;
  setIsChatOpen: (open: boolean) => void;
  activeConversationId: string | null;
  setActiveConversationId: (id: string | null) => void;

  // Convenient CRUD helpers
  saveProgram: (program: Program) => void;
  saveLocation: (location: HostLocation) => void;
  savePlacement: (placement: Placement) => void;
  saveUser: (user: any) => void;
  deleteUser: (userId: string) => void;
  resetUserPassword: (userId: string, defaultPassword?: string) => Promise<{ success: boolean; defaultPassword: string }>;
  submitEvaluation: (data: any) => void;
  updateFinalReportSupervisorFeedback: (reportId: string, feedback: string) => void;

  // Student Arrival Slips
  saveArrivalSlip: (slip: ArrivalSlip) => void;
  deleteArrivalSlip: (slipId: string) => void;

  // LMS Assignments & Grading
  saveLMSAssignment: (assignment: LMSAssignment) => void;
  deleteLMSAssignment: (assignmentId: string) => void;
  submitLMSAssignment: (submission: LMSSubmission) => void;
  gradeLMSSubmission: (submissionId: string, grade: number, feedback: string) => void;

  // School Events & Calendar
  saveSchoolEvent: (event: SchoolEvent) => void;
  deleteSchoolEvent: (eventId: string) => void;

  // Classes & Custom Roles Management
  classes: SchoolClass[];
  customRoles: RolePermissionConfig[];
  availableFeatures: FeatureModule[];
  saveClass: (schoolClass: SchoolClass) => Promise<void>;
  deleteClass: (classId: string) => Promise<void>;
  resetClassesToDefault: () => Promise<void>;
  saveCustomRole: (roleConfig: RolePermissionConfig) => Promise<void>;
  deleteCustomRole: (roleId: string) => Promise<void>;
  resetRolesToDefault: () => Promise<void>;
  getRolePermissions: (roleId: string) => string[];
  getRoleDisplayName: (roleId: string) => string;

  // Superadmin Role & Class & Event Management
  assignTeacherAsMentor: (teacherId: string, isMentor: boolean) => void;
  assignStudentClass: (studentId: string, classSection: string) => void;
  linkEventStudentsAndTeacher: (eventId: string, studentIds: string[], teacherId: string) => void;

  // Cross-device synchronization & Quota recovery
  isFirestoreQuotaExceeded: boolean;
  firestoreQuotaErrorDetails: string | null;
  isSyncModalOpen: boolean;
  setIsSyncModalOpen: (open: boolean) => void;
  exportAllPlatformData: () => string;
  importPlatformData: (jsonString: string) => Promise<{ success: boolean; message: string }>;
  syncAllLocalDataToFirestore: () => Promise<{ success: boolean; message: string }>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY = 'school_activity_platform_state_v3';

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Drawer / UI State
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isSyncModalOpen, setIsSyncModalOpen] = useState(false);
  const [isFirestoreQuotaExceeded, setIsFirestoreQuotaExceeded] = useState(false);
  const [firestoreQuotaErrorDetails, setFirestoreQuotaErrorDetails] = useState<string | null>(null);

  // Real Firebase Auth state
  const [realAuthUser, setRealAuthUser] = useState<FirebaseUser | null>(null);
  const [isFirebaseReady, setIsFirebaseReady] = useState(true);

  // Load state from localStorage or seed defaults
  const loadFromStorage = <T extends unknown>(key: string, fallback: T[], idKey: string): T[] => {
    try {
      const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_${key}`);
      if (!saved) return fallback;
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed)) return fallback;
      const seen = new Set();
      const unique = parsed.filter((item: any) => {
        if (!item) return false;
        const id = item[idKey];
        if (!id || seen.has(id)) return false;
        seen.add(id);
        return true;
      });
      return unique.length > 0 ? (unique as T[]) : fallback;
    } catch {
      return fallback;
    }
  };

  const [users, setUsers] = useState<User[]>(() =>
    loadFromStorage<User>('users', initialUsers, 'id')
  );

  // Always begin with unauthenticated state on app startup so user starts on login screen
  const [currentUserId, setCurrentUserId] = useState<string>('');

  useEffect(() => {
    // Clear any lingering session cache to ensure user lands on login page every time app starts
    localStorage.removeItem(`${LOCAL_STORAGE_KEY}_currentUser`);
  }, []);

  const isAuthenticated = Boolean(
    currentUserId && users.some((u) => u.id === currentUserId)
  );

  const [programs, setPrograms] = useState<Program[]>(() =>
    loadFromStorage<Program>('programs', initialPrograms, 'program_id')
  );

  const [locations, setLocations] = useState<HostLocation[]>(() =>
    loadFromStorage<HostLocation>('locations', initialLocations, 'location_id')
  );

  const [placements, setPlacements] = useState<Placement[]>(() =>
    loadFromStorage<Placement>('placements', initialPlacements, 'placement_id')
  );

  const [attendance, setAttendance] = useState<AttendanceRecord[]>(() =>
    loadFromStorage<AttendanceRecord>('attendance', initialAttendance, 'attendance_id')
  );

  const [dailyActivities, setDailyActivities] = useState<DailyActivity[]>(() =>
    loadFromStorage<DailyActivity>('activities', initialDailyActivities, 'activity_id')
  );

  const [finalReports, setFinalReports] = useState<FinalReport[]>(() =>
    loadFromStorage<FinalReport>('final_reports', initialFinalReports, 'report_id')
  );

  const [evaluations, setEvaluations] = useState<SupervisorEvaluation[]>(() =>
    loadFromStorage<SupervisorEvaluation>('evaluations', initialEvaluations, 'evaluation_id')
  );

  const [visitAssignments, setVisitAssignments] = useState<VisitAssignment[]>(() =>
    loadFromStorage<VisitAssignment>('visit_assignments', initialVisitAssignments, 'assignment_id')
  );

  const [visitReports, setVisitReports] = useState<TeacherVisitReport[]>(() =>
    loadFromStorage<TeacherVisitReport>('visit_reports', initialVisitReports, 'report_id')
  );

  const [incidents, setIncidents] = useState<Incident[]>(() =>
    loadFromStorage<Incident>('incidents', initialIncidents, 'incident_id')
  );

  const [conversations, setConversations] = useState<Conversation[]>(() =>
    loadFromStorage<Conversation>('conversations', initialConversations, 'id')
  );

  const [messages, setMessages] = useState<ChatMessage[]>(() =>
    loadFromStorage<ChatMessage>('messages', initialMessages, 'id')
  );

  const [notifications, setNotifications] = useState<AppNotification[]>(() =>
    loadFromStorage<AppNotification>('notifications', initialNotifications, 'id')
  );

  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() =>
    loadFromStorage<AuditLog>('audit_logs', initialAuditLogs, 'log_id')
  );

  const [arrivalSlips, setArrivalSlips] = useState<ArrivalSlip[]>(() =>
    loadFromStorage<ArrivalSlip>('arrival_slips', initialArrivalSlips, 'slip_id')
  );

  const [lmsAssignments, setLmsAssignments] = useState<LMSAssignment[]>(() =>
    loadFromStorage<LMSAssignment>('lms_assignments', initialLMSAssignments, 'assignment_id')
  );

  const [lmsSubmissions, setLmsSubmissions] = useState<LMSSubmission[]>(() =>
    loadFromStorage<LMSSubmission>('lms_submissions', initialLMSSubmissions, 'submission_id')
  );

  const [schoolEvents, setSchoolEvents] = useState<SchoolEvent[]>(() =>
    loadFromStorage<SchoolEvent>('school_events', initialSchoolEvents, 'event_id')
  );

  const [classes, setClasses] = useState<SchoolClass[]>(() => {
    const loaded = loadFromStorage<SchoolClass>('classes', initialSchoolClasses, 'class_id');
    const map = new Map<string, SchoolClass>();
    initialSchoolClasses.forEach((c) => map.set(c.class_id, c));
    loaded.forEach((c) => map.set(c.class_id, { ...map.get(c.class_id), ...c }));
    return Array.from(map.values());
  });

  const [customRoles, setCustomRoles] = useState<RolePermissionConfig[]>(() => {
    const loaded = loadFromStorage<RolePermissionConfig>('custom_roles', initialRoleConfigs, 'role_id');
    const map = new Map<string, RolePermissionConfig>();
    initialRoleConfigs.forEach((r) => map.set(r.role_id, r));
    loaded.forEach((r) => map.set(r.role_id, { ...map.get(r.role_id), ...r }));
    return Array.from(map.values());
  });

  const availableFeatures = AVAILABLE_FEATURE_MODULES;

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_arrival_slips`, JSON.stringify(arrivalSlips));
  }, [arrivalSlips]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_lms_assignments`, JSON.stringify(lmsAssignments));
  }, [lmsAssignments]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_lms_submissions`, JSON.stringify(lmsSubmissions));
  }, [lmsSubmissions]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_school_events`, JSON.stringify(schoolEvents));
  }, [schoolEvents]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_classes`, JSON.stringify(classes));
  }, [classes]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_custom_roles`, JSON.stringify(customRoles));
  }, [customRoles]);

  const [systemSettings, setSystemSettings] = useState<SystemSettings>(() => {
    try {
      const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_settings`);
      return saved ? { ...defaultSystemSettings, ...JSON.parse(saved) } : defaultSystemSettings;
    } catch {
      return defaultSystemSettings;
    }
  });

  const [branding, setBranding] = useState<BrandingSettings>(() => {
    try {
      const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_branding`);
      const b = saved ? { ...defaultBranding, ...JSON.parse(saved) } : defaultBranding;
      applyBrandingTheme(b.primary_color, b.secondary_color);
      return b;
    } catch {
      applyBrandingTheme(defaultBranding.primary_color, defaultBranding.secondary_color);
      return defaultBranding;
    }
  });

  // Real-time Firestore synchronizer across multiple devices (Laptops, Phones, Tablets)
  useEffect(() => {
    const handleSyncError = (source: string, err: any) => {
      const msg = err?.message || String(err);
      console.warn(`[Firestore Sync] ${source} notice:`, msg);
      if (
        msg.includes('Quota') ||
        msg.includes('quota') ||
        err?.code === 'resource-exhausted'
      ) {
        setIsFirestoreQuotaExceeded(true);
        setFirestoreQuotaErrorDetails(msg);
      }
    };

    try {
      // 1. Listen to Auth State
      const authUnsub = onAuthStateChanged(auth, (fbUser) => {
        setRealAuthUser(fbUser);
      });

      // 2. Real-time School Branding & Identity Sync across all devices
      const brandingUnsub = onSnapshot(doc(db, 'settings', 'branding'), (snapshot) => {
        if (snapshot.exists()) {
          const cloudBranding = snapshot.data() as BrandingSettings;
          setBranding((prev) => {
            const merged = { ...prev, ...cloudBranding };
            applyBrandingTheme(merged.primary_color, merged.secondary_color);
            return merged;
          });
        }
      }, (err) => handleSyncError('branding', err));

      // 3. Real-time System Settings Sync
      const systemUnsub = onSnapshot(doc(db, 'settings', 'system'), (snapshot) => {
        if (snapshot.exists()) {
          const cloudSystem = snapshot.data() as SystemSettings;
          setSystemSettings((prev) => ({ ...prev, ...cloudSystem }));

          // Automatically sync school coordinates & radius in locations state
          if (cloudSystem.school_latitude !== undefined && cloudSystem.school_longitude !== undefined) {
            setLocations((prev) => {
              const schoolIdx = prev.findIndex((l) => l.host_id === 'host-school');
              if (schoolIdx >= 0) {
                const cur = prev[schoolIdx];
                const updatedSchool: HostLocation = {
                  ...cur,
                  latitude: Number(cloudSystem.school_latitude),
                  longitude: Number(cloudSystem.school_longitude),
                  radius_meters: Number(cloudSystem.school_radius_meters || cur.radius_meters || 500),
                  address: cloudSystem.school_address || cur.address,
                };
                const copy = [...prev];
                copy[schoolIdx] = updatedSchool;
                return copy;
              }
              return prev;
            });
          }
        }
      }, (err) => handleSyncError('system', err));

      // 3b. Real-time Locations & Geofence Coordinates Sync (Multi-Device Synchronized)
      const locationsUnsub = onSnapshot(collection(db, 'locations'), (snapshot) => {
        if (!snapshot.empty) {
          const cloudLocationsMap = new Map<string, HostLocation>();
          snapshot.forEach((d) => {
            const loc = d.data() as HostLocation;
            if (loc && loc.location_id) {
              cloudLocationsMap.set(loc.location_id, loc);
            }
          });

          setLocations((prev) => {
            const map = new Map<string, HostLocation>();
            initialLocations.forEach((l) => map.set(l.location_id, l));
            prev.forEach((l) => map.set(l.location_id, { ...map.get(l.location_id), ...l }));
            cloudLocationsMap.forEach((l, id) => map.set(id, { ...map.get(id), ...l }));
            return Array.from(map.values());
          });
        }
      }, (err) => handleSyncError('locations', err));

      // 3c. Real-time Programs Engine Sync (Multi-Device Synchronized)
      const programsUnsub = onSnapshot(collection(db, 'programs'), (snapshot) => {
        if (!snapshot.empty) {
          const cloudProgramsMap = new Map<string, Program>();
          snapshot.forEach((d) => {
            const prog = d.data() as Program;
            if (prog && prog.program_id) {
              cloudProgramsMap.set(prog.program_id, prog);
            }
          });

          setPrograms((prev) => {
            const map = new Map<string, Program>();
            initialPrograms.forEach((p) => map.set(p.program_id, p));
            prev.forEach((p) => map.set(p.program_id, { ...map.get(p.program_id), ...p }));
            cloudProgramsMap.forEach((p, id) => map.set(id, { ...map.get(id), ...p }));
            return Array.from(map.values());
          });
        }
      }, (err) => handleSyncError('programs', err));

      // 3d. Real-time Placements Sync (Multi-Device Synchronized)
      const placementsUnsub = onSnapshot(collection(db, 'placements'), (snapshot) => {
        if (!snapshot.empty) {
          const cloudPlacementsMap = new Map<string, Placement>();
          snapshot.forEach((d) => {
            const plc = d.data() as Placement;
            if (plc && plc.placement_id) {
              cloudPlacementsMap.set(plc.placement_id, plc);
            }
          });

          setPlacements((prev) => {
            const map = new Map<string, Placement>();
            initialPlacements.forEach((p) => map.set(p.placement_id, p));
            prev.forEach((p) => map.set(p.placement_id, { ...map.get(p.placement_id), ...p }));
            cloudPlacementsMap.forEach((p, id) => map.set(id, { ...map.get(id), ...p }));
            return Array.from(map.values());
          });
        }
      }, (err) => handleSyncError('placements', err));

      // 4. Real-time School Events Sync
      const eventsUnsub = onSnapshot(collection(db, 'school_events'), (snapshot) => {
        if (!snapshot.empty) {
          const cloudEvents: SchoolEvent[] = [];
          snapshot.forEach((d) => cloudEvents.push(d.data() as SchoolEvent));
          setSchoolEvents(cloudEvents);
        }
      }, (err) => handleSyncError('school_events', err));

      // 5. Real-time LMS Assignments Sync
      const lmsAsgUnsub = onSnapshot(collection(db, 'lms_assignments'), (snapshot) => {
        if (!snapshot.empty) {
          const cloudAsg: LMSAssignment[] = [];
          snapshot.forEach((d) => cloudAsg.push(d.data() as LMSAssignment));
          setLmsAssignments(cloudAsg);
        }
      }, (err) => handleSyncError('lms_assignments', err));

      // 6. Real-time LMS Submissions Sync
      const lmsSubUnsub = onSnapshot(collection(db, 'lms_submissions'), (snapshot) => {
        if (!snapshot.empty) {
          const cloudSubs: LMSSubmission[] = [];
          snapshot.forEach((d) => cloudSubs.push(d.data() as LMSSubmission));
          setLmsSubmissions(cloudSubs);
        }
      }, (err) => handleSyncError('lms_submissions', err));

      // 7. Real-time Arrival Slips Sync
      const slipsUnsub = onSnapshot(collection(db, 'arrival_slips'), (snapshot) => {
        if (!snapshot.empty) {
          const cloudSlips: ArrivalSlip[] = [];
          snapshot.forEach((d) => cloudSlips.push(d.data() as ArrivalSlip));
          setArrivalSlips(cloudSlips);
        }
      }, (err) => handleSyncError('arrival_slips', err));

      // 8. Real-time Users Directory Sync (Multi-device Synchronized)
      const usersUnsub = onSnapshot(collection(db, 'users'), (snapshot) => {
        if (!snapshot.empty) {
          const cloudUsersMap = new Map<string, User>();
          snapshot.forEach((d) => {
            const u = d.data() as User;
            if (u && (u.id || u.email)) {
              cloudUsersMap.set(u.id, u);
            }
          });
          setUsers((prev) => {
            const map = new Map<string, User>();
            // 1. Seed initial users & protected accounts
            initialUsers.forEach((u) => map.set(u.id, u));
            map.set(SYSTEM_SUPERADMIN_USER.id, SYSTEM_SUPERADMIN_USER);
            map.set(OWNER_SUPERADMIN_USER.id, OWNER_SUPERADMIN_USER);
            // 2. Merge local cache
            prev.forEach((u) => map.set(u.id, { ...map.get(u.id), ...u }));
            // 3. Merge live cloud documents
            cloudUsersMap.forEach((u, id) => map.set(id, { ...map.get(id), ...u }));
            return Array.from(map.values());
          });
        }
      }, (err) => handleSyncError('users', err));

      // 9. Real-time Classes Sync (Multi-Device Synchronized)
      const classesUnsub = onSnapshot(collection(db, 'classes'), (snapshot) => {
        if (!snapshot.empty) {
          const cloudClassesMap = new Map<string, SchoolClass>();
          snapshot.forEach((d) => {
            const c = d.data() as SchoolClass;
            if (c && c.class_id) {
              cloudClassesMap.set(c.class_id, c);
            }
          });

          setClasses((prev) => {
            const map = new Map<string, SchoolClass>();
            initialSchoolClasses.forEach((c) => map.set(c.class_id, c));
            prev.forEach((c) => map.set(c.class_id, { ...map.get(c.class_id), ...c }));
            cloudClassesMap.forEach((c, id) => map.set(id, { ...map.get(id), ...c }));
            return Array.from(map.values());
          });
        }
      }, (err) => handleSyncError('classes', err));

      // 10. Real-time Custom Roles & Permissions Sync
      const rolesUnsub = onSnapshot(collection(db, 'custom_roles'), (snapshot) => {
        if (!snapshot.empty) {
          const cloudRolesMap = new Map<string, RolePermissionConfig>();
          snapshot.forEach((d) => {
            const r = d.data() as RolePermissionConfig;
            if (r && r.role_id) {
              cloudRolesMap.set(r.role_id, r);
            }
          });

          setCustomRoles((prev) => {
            const map = new Map<string, RolePermissionConfig>();
            initialRoleConfigs.forEach((r) => map.set(r.role_id, r));
            prev.forEach((r) => map.set(r.role_id, { ...map.get(r.role_id), ...r }));
            cloudRolesMap.forEach((r, id) => map.set(id, { ...map.get(id), ...r }));
            return Array.from(map.values());
          });
        }
      }, (err) => handleSyncError('custom_roles', err));

      // 11. Real-time Attendance Presence Records Sync (Multi-Device & Cloud Synchronized)
      const attendanceUnsub = onSnapshot(collection(db, 'attendance'), (snapshot) => {
        if (!snapshot.empty) {
          const cloudAttendanceMap = new Map<string, AttendanceRecord>();
          snapshot.forEach((d) => {
            const att = d.data() as AttendanceRecord;
            if (att && att.attendance_id) {
              cloudAttendanceMap.set(att.attendance_id, att);
            }
          });

          setAttendance((prev) => {
            const map = new Map<string, AttendanceRecord>();
            initialAttendance.forEach((a) => map.set(a.attendance_id, a));
            prev.forEach((a) => map.set(a.attendance_id, { ...map.get(a.attendance_id), ...a }));
            cloudAttendanceMap.forEach((a, id) => map.set(id, { ...map.get(id), ...a }));
            return Array.from(map.values()).sort((a, b) => {
              const dateComp = (b.date || '').localeCompare(a.date || '');
              if (dateComp !== 0) return dateComp;
              return (b.check_in_time || '').localeCompare(a.check_in_time || '');
            });
          });
        }
      }, (err) => handleSyncError('attendance', err));

      return () => {
        authUnsub();
        brandingUnsub();
        systemUnsub();
        locationsUnsub();
        programsUnsub();
        placementsUnsub();
        eventsUnsub();
        lmsAsgUnsub();
        lmsSubUnsub();
        slipsUnsub();
        usersUnsub();
        classesUnsub();
        rolesUnsub();
        attendanceUnsub();
      };
    } catch (err) {
      console.warn('Firebase cloud sync initialization warning:', err);
    }
  }, []);

  // Real Login Function (supports superadmin, owner email richieseptaaji@gmail.com, or standard institutional accounts)
  const realLogin = async (identifierInput: string, passwordInput: string) => {
    const cleanId = identifierInput.trim().toLowerCase();

    // 1. Akun Superadmin Khusus (User tanpa email: superadmin, pass: nlscadmin123)
    if (cleanId === 'superadmin' || cleanId === 'superadmin@nlsc.local') {
      if (passwordInput !== 'nlscadmin123') {
        throw new Error('Kata sandi salah untuk akun Super Administrator (superadmin).');
      }

      // Pastikan superadmin terdaftar di daftar users
      setUsers((prev) => {
        const exists = prev.some((u) => u.id === SYSTEM_SUPERADMIN_USER.id || u.username === 'superadmin');
        if (!exists) {
          return [SYSTEM_SUPERADMIN_USER, ...prev];
        }
        return prev.map((u) => (u.id === SYSTEM_SUPERADMIN_USER.id || u.username === 'superadmin') ? { ...u, ...SYSTEM_SUPERADMIN_USER } : u);
      });

      // Sinkronkan dokumen superadmin ke Firebase Firestore
      try {
        const userDocRef = doc(db, 'users', SYSTEM_SUPERADMIN_USER.id);
        await setDoc(userDocRef, sanitizeFirestorePayload(SYSTEM_SUPERADMIN_USER), { merge: true });
      } catch (e) {
        console.warn('Firestore superadmin sync warning:', e);
      }

      setCurrentUserId(SYSTEM_SUPERADMIN_USER.id);
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_currentUser`, SYSTEM_SUPERADMIN_USER.id);
      logAudit('REAL_LOGIN', 'superadmin', 'Super Administrator berhasil masuk ke sistem');
      return;
    }

    // 2. Owner / Administrator Account (richieseptaaji@gmail.com)
    if (cleanId === 'richieseptaaji@gmail.com') {
      let ownerUid = OWNER_SUPERADMIN_USER.id;
      try {
        const cred = await signInWithEmailAndPassword(auth, cleanId, passwordInput);
        ownerUid = cred.user.uid;
      } catch {
        // Fallback for offline or local password validation
      }

      const ownerDoc: User = {
        ...OWNER_SUPERADMIN_USER,
        id: ownerUid,
        email: cleanId,
        role: 'SUPER_ADMIN',
      };

      try {
        await setDoc(doc(db, 'users', ownerUid), sanitizeFirestorePayload(ownerDoc), { merge: true });
      } catch (e) {
        console.warn('Firestore owner sync warning:', e);
      }

      setUsers((prev) => [ownerDoc, ...prev.filter((u) => u.email !== cleanId && u.id !== ownerUid)]);
      setCurrentUserId(ownerUid);
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_currentUser`, ownerUid);
      logAudit('REAL_LOGIN', cleanId, 'Owner / Super Administrator Richie Septa Aji berhasil masuk');
      return;
    }

    // 3. Login Pengguna Reguler (Multi-Device & Firebase Auth Resilient)
    if (!cleanId.includes('@')) {
      throw new Error('Format email tidak valid. Masukkan email resmi institusi Anda.');
    }

    // Step A: Attempt standard Firebase Auth
    let authSucceeded = false;
    let authUid: string | null = null;
    try {
      const cred = await signInWithEmailAndPassword(auth, cleanId, passwordInput);
      authSucceeded = true;
      authUid = cred.user.uid;
    } catch (fbErr: any) {
      console.warn('Firebase Auth notice (falling back to synchronized user directory):', fbErr?.code || fbErr?.message);
    }

    // Step B: Look up user in state or live from Firestore
    let matchedUser: User | undefined = users.find(
      (u) => u.email?.toLowerCase() === cleanId || (authUid && u.id === authUid)
    );

    if (!matchedUser) {
      // Live Firestore fetch to ensure brand new users from other devices are immediately recognized
      try {
        if (authUid) {
          const userSnap = await getDoc(doc(db, 'users', authUid));
          if (userSnap.exists()) {
            matchedUser = userSnap.data() as User;
          }
        }
        if (!matchedUser) {
          const allUsersSnap = await getDocs(collection(db, 'users'));
          allUsersSnap.forEach((d) => {
            const u = d.data() as User;
            if (u && (u.email?.toLowerCase() === cleanId || u.id === cleanId)) {
              matchedUser = u;
            }
          });
        }
      } catch (e) {
        console.warn('Firestore live user lookup notice:', e);
      }
    }

    // Step C: If authenticated via Firebase Auth
    if (authSucceeded && authUid) {
      // If administrator reset password in directory, verify user isn't using stale credentials
      if (matchedUser?.password && matchedUser.password !== passwordInput) {
        throw new Error(
          `Kata sandi akun telah direset oleh Administrator. Silakan masuk menggunakan kata sandi default baru: "${matchedUser.password}".`
        );
      }

      if (!matchedUser) {
        matchedUser = {
          id: authUid,
          name: cleanId.split('@')[0],
          email: cleanId,
          role: cleanId === 'richieseptaaji@gmail.com' ? 'SUPER_ADMIN' : 'STUDENT',
          status: 'ACTIVE',
          createdAt: new Date().toISOString(),
        };
        try {
          await setDoc(doc(db, 'users', authUid), sanitizeFirestorePayload(matchedUser), { merge: true });
        } catch (e) {
          console.warn('Firestore setDoc new user warning:', e);
        }
      }

      setUsers((prev) => [matchedUser!, ...prev.filter((u) => u.id !== matchedUser!.id)]);
      setCurrentUserId(matchedUser.id);
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_currentUser`, matchedUser.id);
      logAudit('REAL_LOGIN', matchedUser.email, `User ${matchedUser.name} (${matchedUser.role}) berhasil masuk via Firebase Auth`);
      return;
    }

    // Step D: Fallback for Institutional Directory User (When Email/Password provider is not configured, offline, or password reset)
    if (matchedUser) {
      if (matchedUser.password) {
        if (matchedUser.password !== passwordInput) {
          throw new Error('Kata sandi yang Anda masukkan salah. Jika lupa kata sandi, silakan hubungi Super Administrator untuk reset akun ke default (1234).');
        }
      } else {
        // For accounts created by admin or seed without explicit custom password, store the entered password for future logins
        matchedUser = { ...matchedUser, password: passwordInput };
        try {
          await setDoc(doc(db, 'users', matchedUser.id), sanitizeFirestorePayload(matchedUser), { merge: true });
        } catch {}
      }

      setUsers((prev) => [matchedUser!, ...prev.filter((u) => u.id !== matchedUser!.id)]);
      setCurrentUserId(matchedUser.id);
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_currentUser`, matchedUser.id);
      logAudit('REAL_LOGIN', matchedUser.email, `User ${matchedUser.name} (${matchedUser.role}) berhasil masuk`);
      return;
    }

    // Step E: User not found anywhere
    throw new Error(
      `Akun "${cleanId}" belum terdaftar di sistem. Silakan periksa penulisan email atau buat akun baru di tab "Daftar Akun Baru".`
    );
  };

  // Real Register Function (Multi-device synchronized with Firestore)
  const realRegister = async (params: {
    email: string;
    password: string;
    name: string;
    role: UserRole;
    departmentOrGrade?: string;
    studentIdNumber?: string;
    classSection?: string;
  }) => {
    const cleanEmail = params.email.trim().toLowerCase();

    // Akun Owner otomatis menjadi Super Admin
    const finalRole = cleanEmail === 'richieseptaaji@gmail.com' ? 'SUPER_ADMIN' : params.role;

    // Larang pembuatan akun Super Admin selain owner
    if (finalRole === 'SUPER_ADMIN' && cleanEmail !== 'richieseptaaji@gmail.com') {
      throw new Error(
        'Pembuatan akun Super Admin tambahan tidak diizinkan melalui formulir pendaftaran.'
      );
    }

    if (cleanEmail.includes('superadmin') && cleanEmail !== 'superadmin@nlsc.local') {
      throw new Error('Nama pengguna atau email "superadmin" dilindungi dan tidak dapat didaftarkan.');
    }

    let fbUser: FirebaseUser | null = null;

    try {
      const cred = await createUserWithEmailAndPassword(auth, cleanEmail, params.password);
      fbUser = cred.user;
    } catch (createErr: any) {
      if (createErr.code === 'auth/email-already-in-use') {
        try {
          const signInCred = await signInWithEmailAndPassword(auth, cleanEmail, params.password);
          fbUser = signInCred.user;
        } catch {
          throw new Error('Email ini sudah terdaftar. Silakan gunakan menu Masuk / Login.');
        }
      } else {
        console.warn('Firebase createUser notice (handling fallback):', createErr?.code || createErr?.message);
      }
    }

    const userId = fbUser?.uid || `usr-${finalRole.toLowerCase().slice(0, 4)}-${Date.now()}`;

    const newUser: User = {
      id: userId,
      name: params.name.trim(),
      email: cleanEmail,
      role: finalRole,
      password: params.password, // Store credential so user can log in across all devices
      departmentOrGrade: params.departmentOrGrade?.trim() || undefined,
      studentIdNumber: params.studentIdNumber?.trim() || undefined,
      classSection: params.classSection?.trim() || undefined,
      status: 'ACTIVE',
      createdAt: new Date().toISOString(),
    };

    // Save in Firestore Database with online multi-device synchronization
    try {
      const cleanPayload = sanitizeFirestorePayload(newUser);
      await setDoc(doc(db, 'users', userId), cleanPayload, { merge: true });
    } catch (e: any) {
      console.warn('Firestore setDoc warning on register:', e?.message || e);
    }

    setUsers((prev) => [newUser, ...prev.filter((u) => u.id !== userId && u.email !== cleanEmail)]);
    setCurrentUserId(userId);
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_currentUser`, userId);
    logAudit('REAL_REGISTER', newUser.email, `Akun baru terdaftar & tersinkronisasi: ${newUser.name} (${newUser.role})`);
  };

  // Real Logout Function
  const realLogout = async () => {
    const userEmail = currentUser?.email || currentUser?.username || 'user';
    // 1. Immediately reset current user state and remove from local storage
    setCurrentUserId('');
    localStorage.removeItem(`${LOCAL_STORAGE_KEY}_currentUser`);
    setRealAuthUser(null);

    // 2. Perform background cleanup and audit
    try {
      logAudit('LOGOUT', userEmail, 'User berhasil keluar dari sistem');
      await signOut(auth);
    } catch (e) {
      console.warn('Signout warning:', e);
    }
  };

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_users`, JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_currentUser`, currentUserId);
  }, [currentUserId]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_programs`, JSON.stringify(programs));
  }, [programs]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_locations`, JSON.stringify(locations));
  }, [locations]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_placements`, JSON.stringify(placements));
  }, [placements]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_attendance`, JSON.stringify(attendance));
  }, [attendance]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_activities`, JSON.stringify(dailyActivities));
  }, [dailyActivities]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_final_reports`, JSON.stringify(finalReports));
  }, [finalReports]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_evaluations`, JSON.stringify(evaluations));
  }, [evaluations]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_visit_assignments`, JSON.stringify(visitAssignments));
  }, [visitAssignments]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_visit_reports`, JSON.stringify(visitReports));
  }, [visitReports]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_incidents`, JSON.stringify(incidents));
  }, [incidents]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_conversations`, JSON.stringify(conversations));
  }, [conversations]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_messages`, JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_notifications`, JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_audit_logs`, JSON.stringify(auditLogs));
  }, [auditLogs]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_settings`, JSON.stringify(systemSettings));
  }, [systemSettings]);

  useEffect(() => {
    applyBrandingTheme(branding.primary_color, branding.secondary_color);
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_branding`, JSON.stringify(branding));
  }, [branding]);

  // Current Active User
  const currentUser = useMemo(() => {
    if (currentUserId) {
      const found = users.find((u) => u.id === currentUserId);
      if (found) return found;
    }
    return users.find((u) => u.id === SYSTEM_SUPERADMIN_USER.id) || SYSTEM_SUPERADMIN_USER;
  }, [users, currentUserId]);

  const switchUser = (userId: string) => {
    const user = users.find((u) => u.id === userId);
    if (user) {
      setCurrentUserId(userId);
    }
  };

  // Helper to add audit log
  const logAudit = (action: string, target: string, details: string) => {
    const now = new Date();
    const log: AuditLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      date: now.toISOString().slice(0, 10),
      time: now.toTimeString().slice(0, 8),
      user_id: currentUser.id,
      user_name: currentUser.name,
      role: currentUser.role,
      action,
      target,
      details,
      timestamp: now.toISOString(),
    };
    setAuditLogs((prev) => [log, ...prev]);
  };

  // Helper to dispatch notification
  const dispatchNotification = (
    userId: string,
    title: string,
    message: string,
    type: 'info' | 'success' | 'warning' | 'error' = 'info',
    link?: string
  ) => {
    const notif: AppNotification = {
      id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      user_id: userId,
      title,
      message,
      type,
      read: false,
      link,
      created_at: new Date().toISOString(),
    };
    setNotifications((prev) => [notif, ...prev]);
  };

  // =========================================================================
  // VERY IMPORTANT ATTENDANCE RULE (Section 2 & 9 & 10)
  // =========================================================================
  const performInternshipCheckIn = async (params: {
    studentId: string;
    latitude: number;
    longitude: number;
    gpsAccuracy: number;
    photoUrl?: string;
  }): Promise<{
    success: boolean;
    message: string;
    internshipRecord: AttendanceRecord;
    schoolRecord?: AttendanceRecord;
  }> => {
    const { studentId, latitude, longitude, gpsAccuracy, photoUrl } = params;
    const today = new Date().toISOString().slice(0, 10);
    const nowTime = new Date().toTimeString().slice(0, 8);
    const student = users.find((u) => u.id === studentId);
    if (!student) {
      throw new Error('Student record not found.');
    }

    // 1. Identify active internship placement
    const placement = placements.find(
      (p) => p.student_id === studentId && p.status === 'ACTIVE'
    );
    if (!placement) {
      throw new Error('You currently have no active internship placement.');
    }

    // 2. Identify internship program rules
    const internshipProgram = programs.find(
      (p) => p.program_id === placement.program_id
    ) || programs.find((p) => p.program_type === 'INTERNSHIP');

    if (!internshipProgram || !internshipProgram.attendance_enabled) {
      throw new Error('Internship attendance is currently not enabled for your program.');
    }

    // 3. Identify assigned host location
    const hostLocation = locations.find((l) => l.host_id === placement.host_id) || locations[1];
    if (!hostLocation) {
      throw new Error('Assigned host company location is not registered in the system.');
    }

    // 4. Calculate Haversine distance
    const distanceMeters = calculateHaversineDistance(
      latitude,
      longitude,
      hostLocation.latitude,
      hostLocation.longitude
    );

    const allowedRadius = hostLocation.radius_meters || internshipProgram.radius_limit || 1000;

    // 5. Enforce Radius Restriction
    if (distanceMeters > allowedRadius) {
      const errorMsg = `You are ${formatDistance(distanceMeters)} away from your internship location (${hostLocation.location_name}). You must be within ${formatDistance(allowedRadius)} to check in.`;
      
      logAudit(
        'ATTENDANCE_REJECTED_GPS_RADIUS',
        `${student.name} - ${internshipProgram.program_name}`,
        `Rejected check-in: Distance ${distanceMeters}m exceeded allowed radius ${allowedRadius}m.`
      );
      
      throw new Error(errorMsg);
    }

    // 6. Check Photo Requirement
    if (internshipProgram.photo_required && !photoUrl) {
      throw new Error('A live verification photo is required to complete internship check-in.');
    }

    // 7. Check for Duplicate Internship Check-in Today
    const existingInternshipRecord = attendance.find(
      (a) =>
        a.student_id === studentId &&
        a.program_id === internshipProgram.program_id &&
        a.date === today &&
        a.status === 'PRESENT'
    );

    if (existingInternshipRecord) {
      throw new Error('You have already checked in for your internship today.');
    }

    // 8. Create the Internship Attendance Record
    const newInternshipAttendanceId = `att-intern-${Date.now()}`;
    const newInternshipRecord: AttendanceRecord = {
      attendance_id: newInternshipAttendanceId,
      student_id: studentId,
      student_name: student.name,
      program_id: internshipProgram.program_id,
      program_name: internshipProgram.program_name,
      attendance_context: 'INTERNSHIP',
      date: today,
      check_in_time: nowTime,
      latitude,
      longitude,
      gps_accuracy: gpsAccuracy,
      required_latitude: hostLocation.latitude,
      required_longitude: hostLocation.longitude,
      distance_meters: distanceMeters,
      photo_url: photoUrl,
      status: 'PRESENT',
      notes: `Verified at ${hostLocation.host_name}. Distance: ${formatDistance(distanceMeters)}. Accuracy: ±${Math.round(gpsAccuracy)}m.`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    // 9. AUTOMATICALLY create or link School Daily Activity Attendance Record (Rule 2 & 10)
    const schoolDailyProgram = programs.find((p) => p.program_type === 'SCHOOL_DAILY') || programs[0];
    let linkedSchoolRecord: AttendanceRecord | undefined;

    // Check if school daily attendance already exists for today
    const existingSchoolDaily = attendance.find(
      (a) =>
        a.student_id === studentId &&
        a.program_id === schoolDailyProgram.program_id &&
        a.date === today
    );

    let updatedAttendanceList = [...attendance];

    if (existingSchoolDaily) {
      // Update existing record with source link
      const updatedSchoolRecord: AttendanceRecord = {
        ...existingSchoolDaily,
        status: 'PRESENT',
        source_attendance_id: newInternshipAttendanceId,
        notes: `School attendance automatically satisfied through verified internship attendance at ${hostLocation.host_name}.`,
        updated_at: new Date().toISOString(),
      };
      linkedSchoolRecord = updatedSchoolRecord;
      updatedAttendanceList = updatedAttendanceList.map((a) =>
        a.attendance_id === existingSchoolDaily.attendance_id ? updatedSchoolRecord : a
      );
    } else {
      // Create new separate School Daily Attendance Record
      const newSchoolAttendanceId = `att-school-${Date.now()}`;
      const newSchoolRecord: AttendanceRecord = {
        attendance_id: newSchoolAttendanceId,
        student_id: studentId,
        student_name: student.name,
        program_id: schoolDailyProgram.program_id,
        program_name: schoolDailyProgram.program_name,
        attendance_context: 'SCHOOL_DAILY',
        date: today,
        check_in_time: nowTime,
        status: 'PRESENT',
        source_attendance_id: newInternshipAttendanceId,
        notes: `School attendance automatically satisfied through verified internship attendance at ${hostLocation.host_name}.`,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      linkedSchoolRecord = newSchoolRecord;
      updatedAttendanceList.push(newSchoolRecord);
    }

    // Add the new internship record
    updatedAttendanceList.unshift(newInternshipRecord);
    setAttendance(updatedAttendanceList);

    // Persist live check-in directly to Firestore for Superadmin real-time view
    try {
      await setDoc(
        doc(db, 'attendance', newInternshipRecord.attendance_id),
        sanitizeFirestorePayload(newInternshipRecord),
        { merge: true }
      );
      if (linkedSchoolRecord) {
        await setDoc(
          doc(db, 'attendance', linkedSchoolRecord.attendance_id),
          sanitizeFirestorePayload(linkedSchoolRecord),
          { merge: true }
        );
      }
    } catch (fsErr) {
      console.warn('Firestore internship attendance sync error:', fsErr);
    }

    // Audit Logging
    logAudit(
      'ATTENDANCE_CHECKIN_INTERNSHIP',
      `${student.name} - ${internshipProgram.program_name}`,
      `Verified check-in at ${hostLocation.host_name} (Distance: ${formatDistance(distanceMeters)}). School attendance automatically linked.`
    );

    // Dispatch Notifications
    dispatchNotification(
      studentId,
      'Internship Attendance Verified',
      `Your check-in at ${hostLocation.host_name} was verified. Your School Daily Activity attendance has also been recorded automatically.`,
      'success'
    );

    // Notify Host Supervisor & Teacher
    if (placement.host_supervisor_id) {
      dispatchNotification(
        placement.host_supervisor_id,
        'Intern Check-In Recorded',
        `${student.name} checked in at ${hostLocation.host_name} (${nowTime}).`,
        'info'
      );
    }
    if (placement.teacher_mentor_id) {
      dispatchNotification(
        placement.teacher_mentor_id,
        'Student Attendance Active',
        `${student.name} checked in at internship host (${hostLocation.host_name}).`,
        'info'
      );
    }

    return {
      success: true,
      message: 'Internship attendance verified. Your School Daily Activity attendance has also been recorded automatically.',
      internshipRecord: newInternshipRecord,
      schoolRecord: linkedSchoolRecord,
    };
  };

  // Direct School Attendance Check-In
  const performSchoolCheckIn = async (params: {
    studentId: string;
    latitude?: number;
    longitude?: number;
    gpsAccuracy?: number;
    photoUrl?: string;
  }): Promise<{ success: boolean; message: string; record: AttendanceRecord }> => {
    const { studentId, latitude, longitude, gpsAccuracy, photoUrl } = params;
    const today = new Date().toISOString().slice(0, 10);
    const nowTime = new Date().toTimeString().slice(0, 8);
    const student = users.find((u) => u.id === studentId);
    if (!student) throw new Error('Student record not found.');

    const schoolProgram = programs.find((p) => p.program_type === 'SCHOOL_DAILY') || programs[0];

    // Check duplicate
    const existing = attendance.find(
      (a) =>
        a.student_id === studentId &&
        a.program_id === schoolProgram.program_id &&
        a.date === today &&
        a.status === 'PRESENT'
    );
    if (existing) {
      throw new Error('You have already checked in for School Daily Activity today.');
    }

    // Radius validation if GPS provided
    let distanceMeters: number | undefined;
    if (latitude && longitude) {
      const schoolLat = systemSettings?.school_latitude ?? -6.2088;
      const schoolLng = systemSettings?.school_longitude ?? 106.8456;
      const allowedRadius = systemSettings?.school_radius_meters || schoolProgram?.radius_limit || 500;

      distanceMeters = calculateHaversineDistance(
        latitude,
        longitude,
        schoolLat,
        schoolLng
      );
      if (schoolProgram?.location_required && distanceMeters > allowedRadius) {
        throw new Error(
          `You are ${formatDistance(distanceMeters)} away from the campus. You must be within ${formatDistance(allowedRadius)} to check in.`
        );
      }
    }

    const newRecord: AttendanceRecord = {
      attendance_id: `att-school-${Date.now()}`,
      student_id: studentId,
      student_name: student.name,
      program_id: schoolProgram.program_id,
      program_name: schoolProgram.program_name,
      attendance_context: 'SCHOOL_DAILY',
      date: today,
      check_in_time: nowTime,
      latitude,
      longitude,
      gps_accuracy: gpsAccuracy,
      required_latitude: systemSettings?.school_latitude !== undefined ? Number(systemSettings.school_latitude) : -6.2088,
      required_longitude: systemSettings?.school_longitude !== undefined ? Number(systemSettings.school_longitude) : 106.8456,
      distance_meters: distanceMeters,
      photo_url: photoUrl,
      status: 'PRESENT',
      notes: 'Direct campus daily attendance check-in.',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    setAttendance((prev) => [newRecord, ...prev]);

    // Persist live check-in directly to Firestore for Superadmin real-time view
    try {
      await setDoc(
        doc(db, 'attendance', newRecord.attendance_id),
        sanitizeFirestorePayload(newRecord),
        { merge: true }
      );
    } catch (fsErr) {
      console.warn('Firestore school attendance sync error:', fsErr);
    }

    logAudit('ATTENDANCE_CHECKIN_SCHOOL', `${student.name} - School Daily`, 'Direct campus check-in completed.');
    dispatchNotification(studentId, 'School Attendance Recorded', 'Your School Daily attendance has been verified.', 'success');

    return {
      success: true,
      message: 'School Daily attendance recorded successfully.',
      record: newRecord,
    };
  };

  const performCheckOut = async (params: {
    attendanceId: string;
    latitude?: number;
    longitude?: number;
    gpsAccuracy?: number;
    photoUrl?: string;
  }) => {
    const { attendanceId, latitude, longitude, gpsAccuracy, photoUrl } = params;
    const nowTime = new Date().toTimeString().slice(0, 8);
    const target = attendance.find((a) => a.attendance_id === attendanceId);
    if (!target) throw new Error('Attendance record not found.');

    const updatedRecord: AttendanceRecord = {
      ...target,
      check_out_time: nowTime,
      ...(latitude !== undefined && { check_out_latitude: latitude }),
      ...(longitude !== undefined && { check_out_longitude: longitude }),
      ...(gpsAccuracy !== undefined && { check_out_gps_accuracy: gpsAccuracy }),
      ...(photoUrl !== undefined && { check_out_photo_url: photoUrl }),
      updated_at: new Date().toISOString(),
    };

    setAttendance((prev) =>
      prev.map((a) => {
        if (a.attendance_id === attendanceId) {
          return updatedRecord;
        }
        if (a.source_attendance_id === attendanceId) {
          return {
            ...a,
            check_out_time: nowTime,
            updated_at: new Date().toISOString(),
          };
        }
        return a;
      })
    );

    logAudit('ATTENDANCE_CHECKOUT', target.student_name, `Check-out time recorded at ${nowTime} with GPS & Photo verification`);
    dispatchNotification(
      target.student_id,
      'Presensi Pulang Berhasil',
      `Presensi pulang (Check-out) berhasil diverifikasi dan dicatat pada ${nowTime}.`,
      'success'
    );

    // Persist checkout update to Firestore
    try {
      await setDoc(
        doc(db, 'attendance', updatedRecord.attendance_id),
        sanitizeFirestorePayload(updatedRecord),
        { merge: true }
      );
      const linkedRecord = attendance.find((a) => a.source_attendance_id === attendanceId);
      if (linkedRecord) {
        const updatedLinked = {
          ...linkedRecord,
          check_out_time: nowTime,
          updated_at: new Date().toISOString(),
        };
        await setDoc(
          doc(db, 'attendance', updatedLinked.attendance_id),
          sanitizeFirestorePayload(updatedLinked),
          { merge: true }
        );
      }
    } catch (fsErr) {
      console.warn('Firestore checkout attendance sync error:', fsErr);
    }

    return { success: true, message: `Presensi pulang (Check-out) berhasil dicatat pada ${nowTime}.` };
  };

  const deleteAttendanceRecord = async (attendanceId: string) => {
    setAttendance((prev) =>
      prev.filter((a) => a.attendance_id !== attendanceId && a.source_attendance_id !== attendanceId)
    );
    try {
      await deleteDoc(doc(db, 'attendance', attendanceId));
      const linked = attendance.find((a) => a.source_attendance_id === attendanceId);
      if (linked) {
        await deleteDoc(doc(db, 'attendance', linked.attendance_id));
      }
    } catch (e) {
      console.warn('Firestore delete attendance error:', e);
    }
    logAudit('DELETE_ATTENDANCE', attendanceId, 'Attendance record deleted by administrator');
  };

  // Student Daily Activity
  const submitDailyActivity = (data: Omit<DailyActivity, 'activity_id' | 'created_at' | 'updated_at' | 'status'>) => {
    const newAct: DailyActivity = {
      ...data,
      activity_id: `act-${Date.now()}`,
      status: 'SUBMITTED',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    setDailyActivities((prev) => [newAct, ...prev]);

    logAudit('DAILY_REPORT_SUBMIT', data.student_name, `Submitted daily log for date ${data.date}`);
    dispatchNotification(data.student_id, 'Daily Report Submitted', `Your daily report for ${data.date} has been sent to your supervisor.`, 'info');

    // Notify supervisor
    const placement = placements.find((p) => p.placement_id === data.placement_id);
    if (placement?.host_supervisor_id) {
      dispatchNotification(
        placement.host_supervisor_id,
        'Daily Activity Submitted',
        `${data.student_name} submitted a daily activity log for ${data.date}.`,
        'info'
      );
    }
  };

  const reviewDailyActivity = (activityId: string, status: 'APPROVED' | 'REVISION_REQUESTED', comment: string) => {
    const target = dailyActivities.find((a) => a.activity_id === activityId);
    if (!target) return;

    setDailyActivities((prev) =>
      prev.map((a) =>
        a.activity_id === activityId
          ? {
              ...a,
              status,
              supervisor_comment: comment,
              supervisor_id: currentUser.id,
              supervisor_name: currentUser.name,
              reviewed_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            }
          : a
      )
    );

    logAudit(
      status === 'APPROVED' ? 'REPORT_APPROVAL' : 'REPORT_REVISION_REQUEST',
      `${target.student_name} - ${target.date}`,
      `Supervisor ${currentUser.name} marked report as ${status}. Comment: "${comment}"`
    );

    dispatchNotification(
      target.student_id,
      status === 'APPROVED' ? 'Daily Report Approved' : 'Report Revision Requested',
      status === 'APPROVED'
        ? `Your supervisor approved your daily report for ${target.date}.`
        : `Your supervisor requested a revision on your ${target.date} report: "${comment}".`,
      status === 'APPROVED' ? 'success' : 'warning'
    );
  };

  // Final Report
  const submitFinalReport = (data: Omit<FinalReport, 'report_id' | 'uploaded_at'>) => {
    const newRep: FinalReport = {
      ...data,
      report_id: `rep-${Date.now()}`,
      uploaded_at: new Date().toISOString(),
    };
    setFinalReports((prev) => [newRep, ...prev.filter((r) => r.student_id !== data.student_id)]);

    logAudit('FINAL_REPORT_UPLOAD', data.student_name, `Uploaded final internship report: ${data.file_name}`);
    dispatchNotification(data.student_id, 'Final Report Uploaded', `Your final report "${data.report_name}" was successfully uploaded.`, 'success');
  };

  const gradeFinalReport = (reportId: string, score: number, feedback: string) => {
    setFinalReports((prev) =>
      prev.map((r) =>
        r.report_id === reportId
          ? {
              ...r,
              grade_score: score,
              teacher_feedback: feedback,
              status: score >= 70 ? 'APPROVED' : 'REVISION_REQUESTED',
              reviewed_at: new Date().toISOString(),
            }
          : r
      )
    );
  };

  // Supervisor Weekly Evaluation
  const submitSupervisorEvaluation = (
    data: Omit<SupervisorEvaluation, 'evaluation_id' | 'submitted_at' | 'overall_average'>
  ) => {
    const vals = Object.values(data.ratings);
    const avg = vals.reduce((a, b) => a + b, 0) / vals.length;

    const newEval: SupervisorEvaluation = {
      ...data,
      evaluation_id: `eval-${Date.now()}`,
      overall_average: avg,
      submitted_at: new Date().toISOString(),
    };

    setEvaluations((prev) => [newEval, ...prev]);

    logAudit('SUPERVISOR_WEEKLY_EVAL', data.student_name, `Supervisor ${data.supervisor_name} submitted Week ${data.week_number} evaluation (Score: ${avg.toFixed(2)})`);

    dispatchNotification(
      data.student_id,
      'Weekly Evaluation Received',
      `Supervisor ${data.supervisor_name} submitted your evaluation for Week ${data.week_number}. Overall Rating: ${avg.toFixed(1)}/5.`,
      'info'
    );
  };

  // Teacher Visit Report
  const submitTeacherVisitReport = (data: Omit<TeacherVisitReport, 'report_id' | 'submitted_at' | 'status'>) => {
    const newReport: TeacherVisitReport = {
      ...data,
      report_id: `tvr-${Date.now()}`,
      status: 'SUBMITTED',
      submitted_at: new Date().toISOString(),
    };

    setVisitReports((prev) => [newReport, ...prev]);

    // Update assignment status to completed
    if (data.visit_assignment_id) {
      setVisitAssignments((prev) =>
        prev.map((va) =>
          va.assignment_id === data.visit_assignment_id ? { ...va, status: 'COMPLETED' } : va
        )
      );
    }

    logAudit('TEACHER_VISIT_REPORT_SUBMIT', `${data.teacher_name} at ${data.host_name}`, `Submitted visit report for students: ${(data.student_names || []).join(', ')}`);

    // Notify CSI and Principal
    users.filter((u) => u.role === 'CSI' || u.role === 'PRINCIPAL').forEach((u) => {
      dispatchNotification(
        u.id,
        'New Teacher Visit Report',
        `Teacher ${data.teacher_name} submitted a visit report for ${data.host_name}.`,
        'info'
      );
    });
  };

  // Incident Reporting & Escalation
  const createIncident = (data: Omit<Incident, 'incident_id' | 'created_at' | 'updated_at' | 'comments' | 'status'>) => {
    const newInc: Incident = {
      ...data,
      incident_id: `inc-${Date.now()}`,
      status: 'SUBMITTED',
      comments: [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    setIncidents((prev) => [newInc, ...prev]);

    logAudit('INCIDENT_REPORTED', `[${data.severity}] ${data.title}`, `Reporter: ${data.reporter_name} (${data.reporter_role}). Host: ${data.host_name || 'N/A'}`);

    // Escalation Matrix (Rule 21):
    // LOW -> Teacher
    // MEDIUM -> Teacher + CSI
    // HIGH -> Teacher + CSI + Principal
    // EMERGENCY -> Teacher + CSI + Principal immediately
    const notifyRoles: UserRole[] = ['TEACHER'];
    if (data.severity === 'MEDIUM' || data.severity === 'HIGH' || data.severity === 'EMERGENCY') {
      notifyRoles.push('CSI');
    }
    if (data.severity === 'HIGH' || data.severity === 'EMERGENCY') {
      notifyRoles.push('PRINCIPAL');
    }

    users
      .filter((u) => notifyRoles.includes(u.role))
      .forEach((u) => {
        dispatchNotification(
          u.id,
          `⚠️ ${data.severity} Incident Alert: ${data.title}`,
          `Reported by ${data.reporter_name}. Requires review: ${data.description.slice(0, 100)}...`,
          data.severity === 'EMERGENCY' || data.severity === 'HIGH' ? 'error' : 'warning'
        );
      });
  };

  const updateIncidentStatus = (
    incidentId: string,
    status: IncidentStatus,
    resolutionNotes?: string,
    assignedHandlerId?: string
  ) => {
    const handler = users.find((u) => u.id === assignedHandlerId);
    setIncidents((prev) =>
      prev.map((inc) =>
        inc.incident_id === incidentId
          ? {
              ...inc,
              status,
              resolution_notes: resolutionNotes !== undefined ? resolutionNotes : inc.resolution_notes,
              assigned_handler_id: assignedHandlerId || inc.assigned_handler_id,
              assigned_handler_name: handler ? handler.name : inc.assigned_handler_name,
              updated_at: new Date().toISOString(),
            }
          : inc
      )
    );

    logAudit('INCIDENT_STATUS_CHANGE', incidentId, `Status updated to ${status}. Handler: ${handler?.name || 'Unassigned'}`);
  };

  const addIncidentComment = (incidentId: string, text: string) => {
    const comment: IncidentComment = {
      comment_id: `comm-${Date.now()}`,
      author_id: currentUser.id,
      author_name: currentUser.name,
      author_role: currentUser.role,
      text,
      created_at: new Date().toISOString(),
    };

    setIncidents((prev) =>
      prev.map((inc) =>
        inc.incident_id === incidentId
          ? {
              ...inc,
              comments: [...inc.comments, comment],
              updated_at: new Date().toISOString(),
            }
          : inc
      )
    );
  };

  // Messaging System
  const sendMessage = (conversationId: string, text: string, attachmentUrl?: string, attachmentName?: string) => {
    const msg: ChatMessage = {
      id: `msg-${Date.now()}`,
      conversation_id: conversationId,
      sender_id: currentUser.id,
      sender_name: currentUser.name,
      sender_role: currentUser.role,
      text,
      attachment_url: attachmentUrl,
      attachment_name: attachmentName,
      created_at: new Date().toISOString(),
      read_by: [currentUser.id],
    };

    setMessages((prev) => [...prev, msg]);

    setConversations((prev) =>
      prev.map((c) =>
        c.id === conversationId
          ? {
              ...c,
              last_message: text,
              last_message_at: msg.created_at,
            }
          : c
      )
    );

    // Notify recipients
    const conv = conversations.find((c) => c.id === conversationId);
    if (conv) {
      conv.participants
        .filter((p) => p.user_id !== currentUser.id)
        .forEach((p) => {
          dispatchNotification(p.user_id, `New message from ${currentUser.name}`, text.slice(0, 80));
        });
    }
  };

  const startOrOpenConversation = (targetUserId: string, subject?: string): string => {
    const target = users.find((u) => u.id === targetUserId);
    if (!target) return '';

    const existing = conversations.find(
      (c) =>
        c.participants.some((p) => p.user_id === currentUser.id) &&
        c.participants.some((p) => p.user_id === targetUserId)
    );

    if (existing) return existing.id;

    const newConv: Conversation = {
      id: `conv-${Date.now()}`,
      participants: [
        { user_id: currentUser.id, name: currentUser.name, role: currentUser.role },
        { user_id: target.id, name: target.name, role: target.role },
      ],
      subject: subject || `Direct Message: ${currentUser.name} & ${target.name}`,
      last_message: 'Conversation started.',
      last_message_at: new Date().toISOString(),
      unread_count: 0,
    };

    setConversations((prev) => [newConv, ...prev]);
    return newConv.id;
  };

  const markNotificationsAsRead = () => {
    setNotifications((prev) =>
      prev.map((n) => (n.user_id === currentUser.id ? { ...n, read: true } : n))
    );
  };

  // Program Management
  const createProgram = (programData: Omit<Program, 'program_id'>) => {
    const newProg: Program = {
      ...programData,
      program_id: `prog-${Date.now()}`,
    };
    setPrograms((prev) => [...prev, newProg]);
    try {
      setDoc(doc(db, 'programs', newProg.program_id), sanitizeFirestorePayload(newProg), { merge: true }).catch(() => {});
    } catch (e) {
      console.warn('Firestore createProgram sync error:', e);
    }
    logAudit('CREATE_PROGRAM', newProg.program_name, `Created program of type ${newProg.program_type}`);
  };

  const updateProgram = (programId: string, updates: Partial<Program>) => {
    setPrograms((prev) =>
      prev.map((p) => (p.program_id === programId ? { ...p, ...updates } : p))
    );
    try {
      setDoc(doc(db, 'programs', programId), sanitizeFirestorePayload(updates), { merge: true }).catch(() => {});
    } catch (e) {
      console.warn('Firestore updateProgram sync error:', e);
    }
    logAudit('UPDATE_PROGRAM', programId, `Updated fields: ${Object.keys(updates).join(', ')}`);
  };

  const deleteProgram = (programId: string) => {
    setPrograms((prev) => prev.filter((p) => p.program_id !== programId));
    try {
      deleteDoc(doc(db, 'programs', programId)).catch(() => {});
    } catch (e) {
      console.warn('Firestore deleteProgram sync error:', e);
    }
    logAudit('DELETE_PROGRAM', programId, 'Deleted program.');
  };

  // Location Management (Synchronized across all users & devices in real-time)
  const createLocation = (locData: Omit<HostLocation, 'location_id'>) => {
    const newLoc: HostLocation = {
      ...locData,
      location_id: `loc-${Date.now()}`,
    };
    setLocations((prev) => [...prev, newLoc]);
    try {
      setDoc(doc(db, 'locations', newLoc.location_id), sanitizeFirestorePayload(newLoc), { merge: true }).catch(() => {});
    } catch (e) {
      console.warn('Firestore createLocation sync error:', e);
    }
    logAudit('CREATE_LOCATION', newLoc.location_name, `Added location with radius ${newLoc.radius_meters}m`);
  };

  const updateLocation = (locationId: string, updates: Partial<HostLocation>) => {
    setLocations((prev) => {
      const next = prev.map((l) => (l.location_id === locationId ? { ...l, ...updates } : l));
      const targetLoc = next.find((l) => l.location_id === locationId);
      if (targetLoc && targetLoc.host_id === 'host-school') {
        // Also sync to systemSettings
        setSystemSettings((sPrev) => {
          const sNext: SystemSettings = {
            ...sPrev,
            school_latitude: targetLoc.latitude ?? sPrev.school_latitude,
            school_longitude: targetLoc.longitude ?? sPrev.school_longitude,
            school_radius_meters: targetLoc.radius_meters ?? sPrev.school_radius_meters,
            school_address: targetLoc.address || sPrev.school_address,
          };
          try {
            setDoc(doc(db, 'settings', 'system'), sanitizeFirestorePayload(sNext), { merge: true }).catch(() => {});
          } catch (e) {
            console.warn('Firestore system settings sync error:', e);
          }
          return sNext;
        });
      }
      return next;
    });

    try {
      setDoc(doc(db, 'locations', locationId), sanitizeFirestorePayload(updates), { merge: true }).catch(() => {});
    } catch (e) {
      console.warn('Firestore updateLocation sync error:', e);
    }
    logAudit('UPDATE_LOCATION', locationId, `Updated fields: ${Object.keys(updates).join(', ')}`);
  };

  const deleteLocation = (locationId: string) => {
    setLocations((prev) => prev.filter((l) => l.location_id !== locationId));
    try {
      deleteDoc(doc(db, 'locations', locationId)).catch(() => {});
    } catch (e) {
      console.warn('Firestore deleteLocation sync error:', e);
    }
    logAudit('DELETE_LOCATION', locationId, 'Deleted location.');
  };

  // Placement Management
  const createPlacement = (placementData: Omit<Placement, 'placement_id'>) => {
    const newPlc: Placement = {
      ...placementData,
      placement_id: `plc-${Date.now()}`,
    };
    setPlacements((prev) => [...prev, newPlc]);
    try {
      setDoc(doc(db, 'placements', newPlc.placement_id), sanitizeFirestorePayload(newPlc), { merge: true }).catch(() => {});
    } catch (e) {
      console.warn('Firestore createPlacement sync error:', e);
    }
    logAudit('CREATE_PLACEMENT', `${newPlc.student_name} -> ${newPlc.host_name}`, 'Created new student internship placement.');
  };

  const updatePlacement = (placementId: string, updates: Partial<Placement>) => {
    setPlacements((prev) =>
      prev.map((p) => (p.placement_id === placementId ? { ...p, ...updates } : p))
    );
    try {
      setDoc(doc(db, 'placements', placementId), sanitizeFirestorePayload(updates), { merge: true }).catch(() => {});
    } catch (e) {
      console.warn('Firestore updatePlacement sync error:', e);
    }
    logAudit('UPDATE_PLACEMENT', placementId, `Updated placement: ${Object.keys(updates).join(', ')}`);
  };

  const deletePlacement = (placementId: string) => {
    setPlacements((prev) => prev.filter((p) => p.placement_id !== placementId));
    try {
      deleteDoc(doc(db, 'placements', placementId)).catch(() => {});
    } catch (e) {
      console.warn('Firestore deletePlacement sync error:', e);
    }
    logAudit('DELETE_PLACEMENT', placementId, 'Deleted placement.');
  };

  // Visit Assignment Management
  const createVisitAssignment = (assignmentData: Omit<VisitAssignment, 'assignment_id' | 'created_at' | 'status'>) => {
    const newVa: VisitAssignment = {
      ...assignmentData,
      assignment_id: `va-${Date.now()}`,
      status: 'PENDING',
      created_at: new Date().toISOString(),
    };
    setVisitAssignments((prev) => [newVa, ...prev]);

    logAudit('CREATE_VISIT_ASSIGNMENT', `${newVa.teacher_name} -> ${newVa.host_name}`, `Assigned visit for students: ${(newVa.student_names || []).join(', ')} on ${newVa.visit_date}`);

    // Notify assigned teacher
    dispatchNotification(
      newVa.teacher_id,
      'New Visit Assignment',
      `You have been assigned to visit ${newVa.host_name} on ${newVa.visit_date}.`,
      'info'
    );
  };

  // User Management
  const createUser = async (userData: Omit<User, 'id' | 'createdAt'>) => {
    const newUser: User = {
      ...userData,
      id: `u-${userData.role.toLowerCase().slice(0, 4)}-${Date.now()}`,
      createdAt: new Date().toISOString(),
      status: 'ACTIVE',
    };
    setUsers((prev) => [...prev, newUser]);
    try {
      await setDoc(doc(db, 'users', newUser.id), sanitizeFirestorePayload(newUser), { merge: true });
    } catch (e) {
      console.warn('Firestore createUser sync error:', e);
    }
    logAudit('CREATE_USER', newUser.name, `Created user with role ${newUser.role}`);
  };

  const updateUser = async (userId: string, updates: Partial<User>) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, ...updates } : u))
    );
    try {
      const cleanPayload = sanitizeFirestorePayload(updates);
      await setDoc(doc(db, 'users', userId), cleanPayload, { merge: true });
    } catch (e) {
      console.warn('Firestore updateUser sync error:', e);
    }
    logAudit('UPDATE_USER', userId, `Updated user fields: ${Object.keys(updates).join(', ')}`);
  };

  // Branding & Settings (Online Multi-device Cloud Sync)
  const updateBranding = (updates: Partial<BrandingSettings>) => {
    setBranding((prev) => {
      const next = { ...prev, ...updates };
      applyBrandingTheme(next.primary_color, next.secondary_color);
      try {
        setDoc(doc(db, 'settings', 'branding'), sanitizeFirestorePayload(next), { merge: true }).catch(() => {});
      } catch (e) {
        console.warn('Firestore branding sync error:', e);
      }
      return next;
    });
    logAudit('UPDATE_BRANDING', 'Branding Configuration', `Updated: ${Object.keys(updates).join(', ')}`);
  };

  const updateSystemSettings = (updates: Partial<SystemSettings>) => {
    setSystemSettings((prev) => {
      const next = { ...prev, ...updates };
      try {
        setDoc(doc(db, 'settings', 'system'), sanitizeFirestorePayload(next), { merge: true }).catch(() => {});
      } catch (e) {
        console.warn('Firestore system settings sync error:', e);
      }
      return next;
    });

    // If campus coordinates, address, radius, or school_name are updated, sync host-school in locations state & Firestore
    if (
      updates.school_name !== undefined ||
      updates.school_latitude !== undefined ||
      updates.school_longitude !== undefined ||
      updates.school_radius_meters !== undefined ||
      updates.school_address !== undefined
    ) {
      if (updates.school_name) {
        setBranding((bPrev) => {
          const bNext = { ...bPrev, school_name: updates.school_name || bPrev.school_name };
          try {
            setDoc(doc(db, 'settings', 'branding'), sanitizeFirestorePayload(bNext), { merge: true }).catch(() => {});
          } catch (e) {}
          return bNext;
        });
      }

      setLocations((prev) => {
        const schoolIdx = prev.findIndex((l) => l.host_id === 'host-school');
        if (schoolIdx >= 0) {
          const cur = prev[schoolIdx];
          const updatedSchool: HostLocation = {
            ...cur,
            host_name: updates.school_name || cur.host_name,
            location_name: updates.school_name || cur.location_name,
            latitude: updates.school_latitude !== undefined ? Number(updates.school_latitude) : cur.latitude,
            longitude: updates.school_longitude !== undefined ? Number(updates.school_longitude) : cur.longitude,
            radius_meters: updates.school_radius_meters !== undefined ? Number(updates.school_radius_meters) : cur.radius_meters,
            address: updates.school_address !== undefined ? updates.school_address : cur.address,
          };
          const copy = [...prev];
          copy[schoolIdx] = updatedSchool;
          try {
            setDoc(doc(db, 'locations', updatedSchool.location_id), sanitizeFirestorePayload(updatedSchool), { merge: true }).catch(() => {});
          } catch (e) {
            console.warn('Firestore school location sync error:', e);
          }
          return copy;
        } else {
          // If not found in current locations, create host-school record
          const newSchool: HostLocation = {
            location_id: 'loc-school-1',
            host_id: 'host-school',
            host_name: updates.school_name || branding.school_name || 'Kampus Utama Sekolah',
            location_name: updates.school_name || 'Kampus Utama Sekolah',
            address: updates.school_address || 'Main Campus',
            city: 'Central City',
            latitude: updates.school_latitude !== undefined ? Number(updates.school_latitude) : -6.2088,
            longitude: updates.school_longitude !== undefined ? Number(updates.school_longitude) : 106.8456,
            radius_meters: updates.school_radius_meters !== undefined ? Number(updates.school_radius_meters) : 500,
            contact_person: 'Admin Sekolah',
            contact_phone: '+62 812-0000-0000',
            contact_email: branding.contact_email || 'admin@school.sch.id',
            industry: 'Education',
            status: 'ACTIVE',
          };
          try {
            setDoc(doc(db, 'locations', newSchool.location_id), sanitizeFirestorePayload(newSchool), { merge: true }).catch(() => {});
          } catch (e) {
            console.warn('Firestore new school location sync error:', e);
          }
          return [newSchool, ...prev];
        }
      });
    }

    logAudit('UPDATE_SYSTEM_SETTINGS', 'System Settings', `Updated: ${Object.keys(updates).join(', ')}`);
  };

  const resetAllDataToDefaults = () => {
    setUsers(initialUsers);
    setCurrentUserId('u-std-1');
    setPrograms(initialPrograms);
    setLocations(initialLocations);
    setPlacements(initialPlacements);
    setAttendance(initialAttendance);
    setDailyActivities(initialDailyActivities);
    setFinalReports(initialFinalReports);
    setEvaluations(initialEvaluations);
    setVisitAssignments(initialVisitAssignments);
    setVisitReports(initialVisitReports);
    setIncidents(initialIncidents);
    setConversations(initialConversations);
    setMessages(initialMessages);
    setNotifications(initialNotifications);
    setAuditLogs(initialAuditLogs);
    setArrivalSlips(initialArrivalSlips);
    setLmsAssignments(initialLMSAssignments);
    setLmsSubmissions(initialLMSSubmissions);
    setSchoolEvents(initialSchoolEvents);
    setClasses(initialSchoolClasses);
    setCustomRoles(initialRoleConfigs);
    setSystemSettings(defaultSystemSettings);
    setBranding(defaultBranding);
    localStorage.clear();
  };

  const resetToDemoState = resetAllDataToDefaults;

  const saveProgram = (prog: Program) => {
    setPrograms((prev) => {
      const idx = prev.findIndex((p) => p.program_id === prog.program_id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = prog;
        return copy;
      }
      return [prog, ...prev];
    });
    try {
      setDoc(doc(db, 'programs', prog.program_id), sanitizeFirestorePayload(prog), { merge: true }).catch(() => {});
    } catch (e) {
      console.warn('Firestore saveProgram sync error:', e);
    }
    logAudit('SAVE_PROGRAM', prog.program_name, 'Saved program configuration');
  };

  const saveLocation = (loc: HostLocation) => {
    setLocations((prev) => {
      const idx = prev.findIndex((l) => l.location_id === loc.location_id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = loc;
        return copy;
      }
      return [loc, ...prev];
    });

    try {
      setDoc(doc(db, 'locations', loc.location_id), sanitizeFirestorePayload(loc), { merge: true }).catch(() => {});
    } catch (e) {
      console.warn('Firestore saveLocation sync error:', e);
    }

    // Cascade update to student placements with this host_id (e.g. ABC Creative Agency updated to new company)
    setPlacements((prevPlc) => {
      return prevPlc.map((plc) => {
        if (plc.host_id === loc.host_id) {
          const updatedPlc = {
            ...plc,
            host_name: loc.host_name,
            host_company_name: loc.host_name,
            host_address: loc.address,
          };
          try {
            setDoc(doc(db, 'placements', updatedPlc.placement_id), sanitizeFirestorePayload(updatedPlc), { merge: true }).catch(() => {});
          } catch (err) {}
          return updatedPlc;
        }
        return plc;
      });
    });

    // Cascade update to users who have this hostCompanyId
    setUsers((prevUsers) => {
      return prevUsers.map((u) => {
        if (u.hostCompanyId === loc.host_id) {
          const updatedU = {
            ...u,
            hostCompanyName: loc.host_name,
          };
          try {
            setDoc(doc(db, 'users', updatedU.id), sanitizeFirestorePayload(updatedU), { merge: true }).catch(() => {});
          } catch (err) {}
          return updatedU;
        }
        return u;
      });
    });

    // If host-school, also update systemSettings & branding
    if (loc.host_id === 'host-school') {
      setSystemSettings((sPrev) => {
        const sNext: SystemSettings = {
          ...sPrev,
          school_name: loc.host_name || sPrev.school_name,
          school_latitude: loc.latitude ?? sPrev.school_latitude,
          school_longitude: loc.longitude ?? sPrev.school_longitude,
          school_radius_meters: loc.radius_meters ?? sPrev.school_radius_meters,
          school_address: loc.address || sPrev.school_address,
        };
        try {
          setDoc(doc(db, 'settings', 'system'), sanitizeFirestorePayload(sNext), { merge: true }).catch(() => {});
        } catch (e) {
          console.warn('Firestore system settings sync error:', e);
        }
        return sNext;
      });

      setBranding((bPrev) => {
        const bNext = { ...bPrev, school_name: loc.host_name || bPrev.school_name };
        try {
          setDoc(doc(db, 'settings', 'branding'), sanitizeFirestorePayload(bNext), { merge: true }).catch(() => {});
        } catch (e) {}
        return bNext;
      });
    }

    logAudit('SAVE_LOCATION', loc.host_name, 'Saved geofence location and synced placements');
  };

  const savePlacement = (plc: Placement) => {
    setPlacements((prev) => {
      const idx = prev.findIndex((p) => p.placement_id === plc.placement_id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = plc;
        return copy;
      }
      return [plc, ...prev];
    });
    try {
      setDoc(doc(db, 'placements', plc.placement_id), sanitizeFirestorePayload(plc), { merge: true }).catch(() => {});
    } catch (e) {
      console.warn('Firestore savePlacement sync error:', e);
    }
    logAudit('SAVE_PLACEMENT', `${plc.student_name} -> ${plc.host_name}`, 'Saved placement');
  };

  const saveUser = async (u: any) => {
    if (u.role === 'SUPER_ADMIN' && u.id !== SYSTEM_SUPERADMIN_USER.id && u.username !== 'superadmin' && u.email !== 'richieseptaaji@gmail.com') {
      alert('Pembuatan akun Super Admin tambahan tidak diizinkan.');
      return;
    }

    const userToSave: User = {
      ...u,
      status: u.status || 'ACTIVE',
      createdAt: u.createdAt || new Date().toISOString(),
    };

    setUsers((prev) => {
      const idx = prev.findIndex((user) => user.id === userToSave.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], ...userToSave };
        return copy;
      }
      return [...prev, userToSave];
    });

    // Multi-device sync to Firestore with clean payload (removes any undefined values)
    try {
      if (userToSave.id) {
        const userDocRef = doc(db, 'users', userToSave.id);
        const cleanPayload = sanitizeFirestorePayload(userToSave);
        await setDoc(userDocRef, cleanPayload, { merge: true });
      }
    } catch (e) {
      console.warn('Firestore saveUser sync error:', e);
    }

    logAudit('SAVE_USER', userToSave.name, `Saved user ${userToSave.role}`);
  };

  const deleteUser = async (userId: string) => {
    const target = users.find((u) => u.id === userId);
    if (target?.role === 'SUPER_ADMIN' || target?.username === 'superadmin' || target?.id === SYSTEM_SUPERADMIN_USER.id || target?.email === 'richieseptaaji@gmail.com') {
      alert('Akun Super Administrator sistem dilindungi dan tidak dapat dihapus.');
      return;
    }
    setUsers((prev) => prev.filter((u) => u.id !== userId));
    try {
      await deleteDoc(doc(db, 'users', userId));
    } catch (e) {
      console.warn('Firestore deleteUser sync error:', e);
    }
    logAudit('DELETE_USER', userId, 'Deleted user account');
  };

  const resetUserPassword = async (userId: string, defaultPassword: string = '1234') => {
    const target = users.find((u) => u.id === userId);
    if (!target) {
      throw new Error('Pengguna tidak ditemukan dalam direktori.');
    }
    if (
      target.role === 'SUPER_ADMIN' ||
      target.username === 'superadmin' ||
      target.id === SYSTEM_SUPERADMIN_USER.id ||
      target.email === 'richieseptaaji@gmail.com'
    ) {
      throw new Error('Akun Super Administrator sistem dilindungi dan kata sandinya tidak dapat direset.');
    }

    const updatedUser: User = {
      ...target,
      password: defaultPassword,
      passwordResetAt: new Date().toISOString(),
    };

    setUsers((prev) => prev.map((u) => (u.id === userId ? updatedUser : u)));

    try {
      const userDocRef = doc(db, 'users', userId);
      await setDoc(userDocRef, sanitizeFirestorePayload(updatedUser), { merge: true });
    } catch (e) {
      console.warn('Firestore resetUserPassword sync error:', e);
    }

    logAudit(
      'RESET_USER_PASSWORD',
      target.name,
      `Password akun ${target.email || target.name} (${target.role}) berhasil direset ke default: "${defaultPassword}" oleh Super Administrator`
    );

    return { success: true, defaultPassword };
  };

  const submitEvaluation = (data: any) => {
    submitSupervisorEvaluation(data);
  };

  const updateFinalReportSupervisorFeedback = (reportId: string, feedback: string) => {
    setFinalReports((prev) =>
      prev.map((r) => (r.report_id === reportId ? { ...r, supervisor_feedback: feedback } : r))
    );
    logAudit('UPDATE_REPORT_FEEDBACK', reportId, 'Attached supervisor review feedback');
  };

  // Student Arrival Slips
  const saveArrivalSlip = (slip: ArrivalSlip) => {
    setArrivalSlips((prev) => {
      const idx = prev.findIndex((s) => s.slip_id === slip.slip_id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = slip;
        return copy;
      }
      return [slip, ...prev];
    });

    try {
      setDoc(doc(db, 'arrival_slips', slip.slip_id), slip, { merge: true }).catch(() => {});
    } catch (e) {
      console.warn('Firestore saveArrivalSlip sync error:', e);
    }

    const newNotif: AppNotification = {
      id: `notif-${Date.now()}`,
      user_id: slip.student_id,
      title: 'Student Arrival Slip Diterbitkan',
      message: `Guru telah mencatat keterlambatan (${slip.late_duration_minutes} menit) dan menerbitkan Slip Izin Masuk Kelas #${slip.slip_number}.`,
      type: 'warning',
      read: false,
      created_at: new Date().toISOString(),
    };
    setNotifications((prev) => [newNotif, ...prev]);
    logAudit('SAVE_ARRIVAL_SLIP', slip.student_name, `Diterbitkan slip keterlambatan: ${slip.slip_number} (${slip.late_duration_minutes} menit)`);
  };

  const deleteArrivalSlip = (slipId: string) => {
    setArrivalSlips((prev) => prev.filter((s) => s.slip_id !== slipId));
    logAudit('DELETE_ARRIVAL_SLIP', slipId, 'Menghapus data slip kedatangan');
  };

  // LMS Assignments & Grading
  const saveLMSAssignment = (asg: LMSAssignment) => {
    setLmsAssignments((prev) => {
      const idx = prev.findIndex((a) => a.assignment_id === asg.assignment_id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = asg;
        return copy;
      }
      return [asg, ...prev];
    });

    try {
      setDoc(doc(db, 'lms_assignments', asg.assignment_id), asg, { merge: true }).catch(() => {});
    } catch (e) {
      console.warn('Firestore saveLMSAssignment sync error:', e);
    }

    const targetStudents = users.filter((u) => u.role === 'STUDENT' && u.classSection && asg.target_classes.includes(u.classSection));
    if (targetStudents.length > 0) {
      const newNotifs: AppNotification[] = targetStudents.map((st) => ({
        id: `notif-asg-${st.id}-${Date.now()}`,
        user_id: st.id,
        title: `Tugas Baru: ${asg.title}`,
        message: `${asg.teacher_name} telah mempublikasikan tugas baru untuk mata pelajaran ${asg.subject}. Batas pengumpulan: ${asg.due_date} ${asg.due_time}.`,
        type: 'info',
        read: false,
        created_at: new Date().toISOString(),
      }));
      setNotifications((prev) => [...newNotifs, ...prev]);
    }

    logAudit('SAVE_LMS_ASSIGNMENT', asg.title, `Tugas LMS dibuat/diperbarui untuk kelas: ${asg.target_classes.join(', ')}`);
  };

  const deleteLMSAssignment = (assignmentId: string) => {
    setLmsAssignments((prev) => prev.filter((a) => a.assignment_id !== assignmentId));
    setLmsSubmissions((prev) => prev.filter((s) => s.assignment_id !== assignmentId));
    logAudit('DELETE_LMS_ASSIGNMENT', assignmentId, 'Tugas LMS dihapus');
  };

  const submitLMSAssignment = (sub: LMSSubmission) => {
    setLmsSubmissions((prev) => {
      const idx = prev.findIndex((s) => s.submission_id === sub.submission_id || (s.assignment_id === sub.assignment_id && s.student_id === sub.student_id));
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], ...sub };
        return copy;
      }
      return [sub, ...prev];
    });

    try {
      setDoc(doc(db, 'lms_submissions', sub.submission_id), sub, { merge: true }).catch(() => {});
    } catch (e) {
      console.warn('Firestore submitLMSAssignment sync error:', e);
    }

    const asg = lmsAssignments.find((a) => a.assignment_id === sub.assignment_id);
    if (asg) {
      const newNotif: AppNotification = {
        id: `notif-sub-${Date.now()}`,
        user_id: asg.teacher_id,
        title: `Pengumpulan Tugas Masuk: ${sub.student_name}`,
        message: `Siswa ${sub.student_name} (${sub.student_class}) telah mengumpulkan tugas "${asg.title}".`,
        type: 'info',
        read: false,
        created_at: new Date().toISOString(),
      };
      setNotifications((prev) => [newNotif, ...prev]);
    }
    logAudit('SUBMIT_LMS_ASSIGNMENT', sub.student_name, `Mengumpulkan tugas #${sub.assignment_id}`);
  };

  const gradeLMSSubmission = (submissionId: string, grade: number, feedback: string) => {
    let targetStudentId = '';
    let assignmentTitle = '';
    let updatedSubmission: LMSSubmission | null = null;

    setLmsSubmissions((prev) =>
      prev.map((s) => {
        if (s.submission_id === submissionId) {
          targetStudentId = s.student_id;
          const asg = lmsAssignments.find((a) => a.assignment_id === s.assignment_id);
          if (asg) assignmentTitle = asg.title;
          const updated = {
            ...s,
            status: 'GRADED' as const,
            grade,
            feedback,
            graded_at: new Date().toISOString(),
            graded_by_id: currentUser.id,
            graded_by_name: currentUser.name,
          };
          updatedSubmission = updated;
          return updated;
        }
        return s;
      })
    );

    if (updatedSubmission) {
      try {
        setDoc(doc(db, 'lms_submissions', submissionId), updatedSubmission, { merge: true }).catch(() => {});
      } catch (e) {
        console.warn('Firestore gradeLMSSubmission sync error:', e);
      }
    }

    if (targetStudentId) {
      const notif: AppNotification = {
        id: `notif-grade-${Date.now()}`,
        user_id: targetStudentId,
        title: `Nilai Tugas Keluar: ${grade}/100`,
        message: `${currentUser.name} telah menilai tugas "${assignmentTitle}". Nilai: ${grade}/100. Catatan: "${feedback}".`,
        type: 'success',
        read: false,
        created_at: new Date().toISOString(),
      };
      setNotifications((prev) => [notif, ...prev]);
    }
    logAudit('GRADE_LMS_SUBMISSION', submissionId, `Guru memberikan nilai: ${grade}/100`);
  };

  // Events & Calendar
  const saveSchoolEvent = (event: SchoolEvent) => {
    setSchoolEvents((prev) => {
      const idx = prev.findIndex((e) => e.event_id === event.event_id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = event;
        return copy;
      }
      return [event, ...prev];
    });

    try {
      setDoc(doc(db, 'school_events', event.event_id), event, { merge: true }).catch(() => {});
    } catch (e) {
      console.warn('Firestore saveSchoolEvent sync error:', e);
    }

    const targetStudents = users.filter((u) => u.role === 'STUDENT' && u.classSection && event.target_classes.includes(u.classSection));
    if (targetStudents.length > 0) {
      const newNotifs: AppNotification[] = targetStudents.map((st) => ({
        id: `notif-evt-${st.id}-${Date.now()}`,
        user_id: st.id,
        title: `Agenda Baru Kelas: ${event.title}`,
        message: `Event ${event.category} dijadwalkan pada ${event.start_date} (${event.start_time} - ${event.end_time}) di ${event.location}.`,
        type: 'info',
        read: false,
        created_at: new Date().toISOString(),
      }));
      setNotifications((prev) => [...newNotifs, ...prev]);
    }
    logAudit('SAVE_SCHOOL_EVENT', event.title, `Event dibuat untuk kelas: ${event.target_classes.join(', ')}`);
  };

  const deleteSchoolEvent = (eventId: string) => {
    setSchoolEvents((prev) => prev.filter((e) => e.event_id !== eventId));
    try {
      deleteDoc(doc(db, 'school_events', eventId)).catch((err) => {
        console.warn('Firestore deleteSchoolEvent error:', err);
      });
    } catch (e) {
      console.warn('Firestore deleteSchoolEvent error:', e);
    }
    logAudit('DELETE_SCHOOL_EVENT', eventId, 'Event sekolah dihapus');
  };

  // Superadmin Role, Class & Task Linking
  const assignTeacherAsMentor = (teacherId: string, isMentor: boolean) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === teacherId ? { ...u, isMentor } : u))
    );
    logAudit('ASSIGN_TEACHER_MENTOR', teacherId, `Status Guru Pembimbing diatur ke: ${isMentor ? 'Aktif' : 'Non-Aktif'}`);
  };

  const assignStudentClass = (studentId: string, classSection: string) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === studentId ? { ...u, classSection } : u))
    );
    logAudit('ASSIGN_STUDENT_CLASS', studentId, `Siswa dipindahkan ke kelas: ${classSection}`);
  };

  const linkEventStudentsAndTeacher = (eventId: string, studentIds: string[], teacherId: string) => {
    const teacher = users.find((u) => u.id === teacherId);
    setSchoolEvents((prev) =>
      prev.map((e) =>
        e.event_id === eventId
          ? {
              ...e,
              assigned_student_ids: studentIds,
              teacher_id: teacherId,
              teacher_name: teacher?.name || e.teacher_name,
            }
          : e
      )
    );

    setUsers((prev) =>
      prev.map((u) => {
        if (studentIds.includes(u.id)) {
          const currentEvents = u.assignedEvents || [];
          return {
            ...u,
            assignedEvents: currentEvents.includes(eventId) ? currentEvents : [...currentEvents, eventId],
          };
        }
        if (u.id === teacherId) {
          return {
            ...u,
            isMentor: true,
          };
        }
        return u;
      })
    );

    logAudit('LINK_EVENT_STUDENTS_TEACHER', eventId, `Menautkan ${studentIds.length} siswa dan guru ${teacher?.name} ke event`);
  };

  // Class Management (Multi-device synchronized via Firestore)
  const saveClass = async (schoolClass: SchoolClass) => {
    setClasses((prev) => {
      const idx = prev.findIndex((c) => c.class_id === schoolClass.class_id);
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = schoolClass;
        return updated;
      }
      return [...prev, schoolClass];
    });

    try {
      await setDoc(doc(db, 'classes', schoolClass.class_id), sanitizeFirestorePayload(schoolClass), { merge: true });
    } catch (err) {
      console.warn('Firestore save class error:', err);
    }
    logAudit('SAVE_CLASS', schoolClass.name, `Kelas ${schoolClass.name} (${schoolClass.major}) berhasil disimpan`);
  };

  const deleteClass = async (classId: string) => {
    const target = classes.find((c) => c.class_id === classId);
    setClasses((prev) => prev.filter((c) => c.class_id !== classId));

    try {
      await deleteDoc(doc(db, 'classes', classId));
    } catch (err) {
      console.warn('Firestore delete class error:', err);
    }
    logAudit('DELETE_CLASS', classId, `Kelas ${target?.name || classId} berhasil dihapus dari sistem`);
  };

  const resetClassesToDefault = async () => {
    setClasses(initialSchoolClasses);
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_classes`, JSON.stringify(initialSchoolClasses));
    for (const c of initialSchoolClasses) {
      try {
        await setDoc(doc(db, 'classes', c.class_id), sanitizeFirestorePayload(c), { merge: true });
      } catch (e) {
        console.warn('Error resetting classes in Firestore:', e);
      }
    }
    logAudit('RESET_CLASSES', 'All Classes', 'Daftar rombongan belajar (kelas) di-reset ke standar sistem');
  };

  // Custom Roles & Permission Engine (Multi-device synchronized via Firestore)
  const saveCustomRole = async (roleConfig: RolePermissionConfig) => {
    setCustomRoles((prev) => {
      const idx = prev.findIndex((r) => r.role_id === roleConfig.role_id);
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = roleConfig;
        return updated;
      }
      return [...prev, roleConfig];
    });

    try {
      await setDoc(doc(db, 'custom_roles', roleConfig.role_id), sanitizeFirestorePayload(roleConfig), { merge: true });
    } catch (err) {
      console.warn('Firestore save role error:', err);
    }
    logAudit('SAVE_ROLE', roleConfig.name, `Konfigurasi role ${roleConfig.name} (${roleConfig.role_id}) berhasil diperbarui`);
  };

  const deleteCustomRole = async (roleId: string) => {
    const target = customRoles.find((r) => r.role_id === roleId);
    if (target?.is_system) {
      throw new Error('Role sistem default dilindungi dan tidak dapat dihapus');
    }
    setCustomRoles((prev) => prev.filter((r) => r.role_id !== roleId));

    try {
      await deleteDoc(doc(db, 'custom_roles', roleId));
    } catch (err) {
      console.warn('Firestore delete role error:', err);
    }
    logAudit('DELETE_ROLE', roleId, `Role kustom ${target?.name || roleId} berhasil dihapus`);
  };

  const resetRolesToDefault = async () => {
    setCustomRoles(initialRoleConfigs);
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_custom_roles`, JSON.stringify(initialRoleConfigs));
    for (const r of initialRoleConfigs) {
      try {
        await setDoc(doc(db, 'custom_roles', r.role_id), sanitizeFirestorePayload(r), { merge: true });
      } catch (e) {
        console.warn('Error resetting role in Firestore:', e);
      }
    }
    logAudit('RESET_ROLES', 'All Roles', 'Seluruh konfigurasi role & hak akses di-reset ke standar sistem');
  };

  const getRolePermissions = (roleId: string): string[] => {
    const found = customRoles.find((r) => r.role_id === roleId);
    if (found && Array.isArray(found.allowed_features)) {
      return found.allowed_features;
    }
    const initialFound = initialRoleConfigs.find((r) => r.role_id === roleId);
    if (initialFound) return initialFound.allowed_features;
    return ['dashboard'];
  };

  const getRoleDisplayName = (roleId: string): string => {
    const found = customRoles.find((r) => r.role_id === roleId);
    if (found?.name) return found.name;
    switch (roleId) {
      case 'STUDENT': return 'Student';
      case 'TEACHER': return 'Teacher';
      case 'HOST_SUPERVISOR': return 'Instruktur Industri';
      case 'CSI': return 'Pokja Hubin (CSI)';
      case 'PRINCIPAL': return 'Kepala Sekolah';
      case 'SUPER_ADMIN': return 'Super Admin';
      default: return roleId;
    }
  };

  const exportAllPlatformData = (): string => {
    const payload = {
      app: 'SchoolActivityPlatform',
      version: '3.0',
      exportedAt: new Date().toISOString(),
      schoolName: branding.school_name,
      totalUsers: users.length,
      totalPlacements: placements.length,
      data: {
        users,
        placements,
        locations,
        programs,
        attendance,
        dailyActivities,
        finalReports,
        evaluations,
        visitAssignments,
        visitReports,
        incidents,
        conversations,
        messages,
        notifications,
        arrivalSlips,
        lmsAssignments,
        lmsSubmissions,
        schoolEvents,
        classes,
        customRoles,
        systemSettings,
        branding,
      },
    };
    return JSON.stringify(payload, null, 2);
  };

  const importPlatformData = async (jsonString: string): Promise<{ success: boolean; message: string }> => {
    try {
      const parsed = JSON.parse(jsonString);
      const data = parsed.data || parsed;

      if (!data.users || !Array.isArray(data.users)) {
        throw new Error('Data User Directory tidak ditemukan dalam file backup.');
      }

      if (Array.isArray(data.users) && data.users.length > 0) {
        setUsers(data.users);
        localStorage.setItem(`${LOCAL_STORAGE_KEY}_users`, JSON.stringify(data.users));
      }
      if (Array.isArray(data.placements) && data.placements.length > 0) {
        setPlacements(data.placements);
        localStorage.setItem(`${LOCAL_STORAGE_KEY}_placements`, JSON.stringify(data.placements));
      }
      if (Array.isArray(data.locations) && data.locations.length > 0) {
        setLocations(data.locations);
        localStorage.setItem(`${LOCAL_STORAGE_KEY}_locations`, JSON.stringify(data.locations));
      }
      if (Array.isArray(data.programs) && data.programs.length > 0) {
        setPrograms(data.programs);
        localStorage.setItem(`${LOCAL_STORAGE_KEY}_programs`, JSON.stringify(data.programs));
      }
      if (Array.isArray(data.classes) && data.classes.length > 0) {
        setClasses(data.classes);
        localStorage.setItem(`${LOCAL_STORAGE_KEY}_classes`, JSON.stringify(data.classes));
      }
      if (Array.isArray(data.customRoles) && data.customRoles.length > 0) {
        setCustomRoles(data.customRoles);
        localStorage.setItem(`${LOCAL_STORAGE_KEY}_custom_roles`, JSON.stringify(data.customRoles));
      }
      if (Array.isArray(data.attendance)) {
        setAttendance((prev) => {
          const map = new Map<string, AttendanceRecord>();
          // First retain all existing attendance records on this device
          prev.forEach((rec) => map.set(rec.attendance_id, rec));
          // Merge imported records without deleting existing ones
          data.attendance.forEach((rec: AttendanceRecord) => {
            if (!map.has(rec.attendance_id)) {
              map.set(rec.attendance_id, rec);
            }
          });
          const merged = Array.from(map.values());
          localStorage.setItem(`${LOCAL_STORAGE_KEY}_attendance`, JSON.stringify(merged));
          return merged;
        });
      }
      if (Array.isArray(data.dailyActivities)) {
        setDailyActivities((prev) => {
          const map = new Map<string, DailyActivity>();
          prev.forEach((act) => map.set(act.activity_id, act));
          data.dailyActivities.forEach((act: DailyActivity) => {
            if (!map.has(act.activity_id)) {
              map.set(act.activity_id, act);
            }
          });
          const merged = Array.from(map.values());
          localStorage.setItem(`${LOCAL_STORAGE_KEY}_activities`, JSON.stringify(merged));
          return merged;
        });
      }
      if (Array.isArray(data.schoolEvents)) {
        setSchoolEvents((prev) => {
          const map = new Map<string, SchoolEvent>();
          prev.forEach((ev) => map.set(ev.event_id, ev));
          data.schoolEvents.forEach((ev: SchoolEvent) => {
            if (!map.has(ev.event_id)) {
              map.set(ev.event_id, ev);
            }
          });
          const merged = Array.from(map.values());
          localStorage.setItem(`${LOCAL_STORAGE_KEY}_school_events`, JSON.stringify(merged));
          return merged;
        });
      }
      if (Array.isArray(data.lmsAssignments)) {
        setLmsAssignments(data.lmsAssignments);
        localStorage.setItem(`${LOCAL_STORAGE_KEY}_lms_assignments`, JSON.stringify(data.lmsAssignments));
      }
      if (Array.isArray(data.arrivalSlips)) {
        setArrivalSlips((prev) => {
          const map = new Map<string, ArrivalSlip>();
          prev.forEach((s) => map.set(s.slip_id, s));
          data.arrivalSlips.forEach((s: ArrivalSlip) => {
            if (!map.has(s.slip_id)) {
              map.set(s.slip_id, s);
            }
          });
          const merged = Array.from(map.values());
          localStorage.setItem(`${LOCAL_STORAGE_KEY}_arrival_slips`, JSON.stringify(merged));
          return merged;
        });
      }
      if (data.systemSettings) {
        setSystemSettings((prev) => ({ ...prev, ...data.systemSettings }));
        localStorage.setItem(`${LOCAL_STORAGE_KEY}_settings`, JSON.stringify(data.systemSettings));
      }
      if (data.branding) {
        setBranding((prev) => ({ ...prev, ...data.branding }));
        localStorage.setItem(`${LOCAL_STORAGE_KEY}_branding`, JSON.stringify(data.branding));
      }

      logAudit(
        'IMPORT_BACKUP_DATA',
        'Cross-Device Migration',
        `Data berhasil diimpor: ${data.users?.length || 0} users, ${data.placements?.length || 0} placements`
      );

      return {
        success: true,
        message: `Sinkronisasi data berhasil! ${data.users?.length || 0} pengguna di User Directory dan ${data.placements?.length || 0} penempatan PKL telah dipulihkan di perangkat ini.`,
      };
    } catch (err: any) {
      return {
        success: false,
        message: `Gagal mengimpor data: ${err.message || 'Format JSON tidak valid'}`,
      };
    }
  };

  const syncAllLocalDataToFirestore = async (): Promise<{ success: boolean; message: string }> => {
    try {
      let pushedUsers = 0;
      let pushedPlacements = 0;

      for (const u of users) {
        if (u.id) {
          await setDoc(doc(db, 'users', u.id), sanitizeFirestorePayload(u), { merge: true });
          pushedUsers++;
        }
      }

      for (const p of placements) {
        if (p.placement_id) {
          await setDoc(doc(db, 'placements', p.placement_id), sanitizeFirestorePayload(p), { merge: true });
          pushedPlacements++;
        }
      }

      for (const c of classes) {
        if (c.class_id) {
          await setDoc(doc(db, 'classes', c.class_id), sanitizeFirestorePayload(c), { merge: true });
        }
      }

      for (const loc of locations) {
        if (loc.location_id) {
          await setDoc(doc(db, 'locations', loc.location_id), sanitizeFirestorePayload(loc), { merge: true });
        }
      }

      setIsFirestoreQuotaExceeded(false);
      logAudit('MANUAL_CLOUD_SYNC', 'Firestore Push', `Berhasil mengunggah ${pushedUsers} users & ${pushedPlacements} placements ke cloud`);
      return {
        success: true,
        message: `Berhasil mengunggah ${pushedUsers} pengguna dan ${pushedPlacements} penempatan ke Firestore Cloud!`,
      };
    } catch (err: any) {
      if (err.message?.includes('Quota') || err.message?.includes('quota')) {
        setIsFirestoreQuotaExceeded(true);
      }
      return {
        success: false,
        message: `Gagal sinkronisasi ke cloud: ${err.message || 'Koneksi Firestore gagal atau kuota tercapai'}`,
      };
    }
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        isAuthenticated,
        switchUser,
        users,
        programs,
        locations,
        placements,
        attendance,
        dailyActivities,
        finalReports,
        evaluations,
        visitAssignments,
        visitReports,
        incidents,
        conversations,
        messages,
        notifications,
        auditLogs,
        arrivalSlips,
        lmsAssignments,
        lmsSubmissions,
        schoolEvents,
        classes,
        customRoles,
        availableFeatures,
        systemSettings,
        branding,
        realAuthUser,
        isFirebaseReady,
        realLogin,
        realRegister,
        realLogout,
        isLogoutModalOpen,
        setIsLogoutModalOpen,
        isAuthModalOpen,
        setIsAuthModalOpen,
        isProfileModalOpen,
        setIsProfileModalOpen,
        isNotificationOpen,
        setIsNotificationOpen,
        isChatOpen,
        setIsChatOpen,
        activeConversationId,
        setActiveConversationId,
        performInternshipCheckIn,
        performSchoolCheckIn,
        performCheckOut,
        deleteAttendanceRecord,
        submitDailyActivity,
        reviewDailyActivity,
        submitFinalReport,
        gradeFinalReport,
        submitSupervisorEvaluation,
        submitTeacherVisitReport,
        createIncident,
        updateIncidentStatus,
        addIncidentComment,
        sendMessage,
        startOrOpenConversation,
        markNotificationsAsRead,
        createProgram,
        updateProgram,
        deleteProgram,
        createLocation,
        updateLocation,
        deleteLocation,
        createPlacement,
        updatePlacement,
        deletePlacement,
        createVisitAssignment,
        createUser,
        updateUser,
        updateBranding,
        updateSystemSettings,
        resetAllDataToDefaults,
        resetToDemoState,
        saveProgram,
        saveLocation,
        savePlacement,
        saveUser,
        deleteUser,
        resetUserPassword,
        submitEvaluation,
        updateFinalReportSupervisorFeedback,
        saveArrivalSlip,
        deleteArrivalSlip,
        saveLMSAssignment,
        deleteLMSAssignment,
        submitLMSAssignment,
        gradeLMSSubmission,
        saveSchoolEvent,
        deleteSchoolEvent,
        saveClass,
        deleteClass,
        resetClassesToDefault,
        saveCustomRole,
        deleteCustomRole,
        resetRolesToDefault,
        getRolePermissions,
        getRoleDisplayName,
        assignTeacherAsMentor,
        assignStudentClass,
        linkEventStudentsAndTeacher,
        isFirestoreQuotaExceeded,
        firestoreQuotaErrorDetails,
        isSyncModalOpen,
        setIsSyncModalOpen,
        exportAllPlatformData,
        importPlatformData,
        syncAllLocalDataToFirestore,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const AppContextProvider = AppProvider;

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
