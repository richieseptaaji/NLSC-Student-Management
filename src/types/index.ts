export type UserRole = 
  | 'STUDENT'
  | 'TEACHER'
  | 'HOST_SUPERVISOR'
  | 'CSI'
  | 'PRINCIPAL'
  | 'SUPER_ADMIN'
  | (string & {});

// System Modules & Features that can be enabled/disabled per role
export interface FeatureModule {
  key: string;
  name: string;
  description: string;
  category: 'CORE' | 'ACADEMIC' | 'INTERNSHIP' | 'ADMINISTRATION';
  defaultForRoles: UserRole[];
}

// Role Permission Configuration for Superadmin Role Engine
export interface RolePermissionConfig {
  role_id: string; // e.g. "STUDENT", "TEACHER", "HOST_SUPERVISOR", "CSI", "PRINCIPAL", "SUPER_ADMIN", or custom ID
  name: string; // Display Name, e.g. "Student", "Teacher", "Staff Tata Usaha"
  description: string;
  badge_color?: string; // hex or Tailwind color class
  is_system?: boolean; // System roles cannot be deleted
  allowed_features: string[]; // List of active feature keys
  created_at: string;
  updated_at?: string;
}

// School Class Entity (Synchronized across all devices)
export interface SchoolClass {
  class_id: string; // e.g. "cls-10-rpl-1" or unique id
  name: string; // e.g. "10-RPL-1", "11-TKJ-2", "12-MM-A"
  grade_level: string; // "10" | "11" | "12" | "Lainnya"
  major: string; // e.g. "Rekayasa Perangkat Lunak", "Teknik Jaringan", "Multimedia", "DKV"
  academic_year: string; // e.g. "2026/2027"
  homeroom_teacher_id?: string;
  homeroom_teacher_name?: string;
  room_number?: string;
  capacity?: number;
  description?: string;
  created_at: string;
}

export type ProgramType = 
  | 'SCHOOL_DAILY'
  | 'INTERNSHIP'
  | 'FIELD_TRIP'
  | 'EXTRACURRICULAR'
  | 'SPECIAL_PROGRAM';

export type AttendanceContext = 
  | 'SCHOOL_DAILY'
  | 'INTERNSHIP'
  | 'FIELD_TRIP'
  | 'EXTRACURRICULAR';

export type AttendanceStatus = 
  | 'PRESENT'
  | 'LATE'
  | 'ABSENT'
  | 'REJECTED'
  | 'EXCUSED';

export type ActivityReportStatus = 
  | 'DRAFT'
  | 'SUBMITTED'
  | 'APPROVED'
  | 'REVISION_REQUESTED';

export type FinalReportStatus = 
  | 'NOT_SUBMITTED'
  | 'SUBMITTED'
  | 'UNDER_REVIEW'
  | 'APPROVED'
  | 'REVISION_REQUESTED';

export type IncidentSeverity = 
  | 'LOW'
  | 'MEDIUM'
  | 'HIGH'
  | 'EMERGENCY';

export type IncidentStatus = 
  | 'SUBMITTED'
  | 'UNDER_REVIEW'
  | 'ACTION_REQUIRED'
  | 'RESOLVED'
  | 'CLOSED';

export type IncidentType = 
  | 'Safety'
  | 'Workplace'
  | 'Supervisor'
  | 'Attendance'
  | 'Transportation'
  | 'Bullying'
  | 'Health/Emergency'
  | 'Other';

export interface User {
  id: string;
  name: string;
  email: string;
  username?: string;
  password?: string; // Stored credential for institutional & multi-device fallback
  passwordResetAt?: string; // Timestamp when password was reset by administrator
  role: UserRole;
  avatar?: string;
  phone?: string;
  departmentOrGrade?: string;
  classSection?: string;
  studentIdNumber?: string;
  teacherCode?: string;
  hostCompanyId?: string;
  hostCompanyName?: string;
  status: 'ACTIVE' | 'INACTIVE';
  createdAt: string;
  isMentor?: boolean; // When true, designated as Guru Pembimbing Magang by Superadmin
  assignedEvents?: string[]; // IDs of events/tasks student or teacher is linked to
  enrolledClasses?: string[]; // List of classes taught by teacher
}

export interface Program {
  program_id: string;
  program_name: string;
  program_type: ProgramType;
  description?: string;
  academic_year: string;
  start_date: string; // YYYY-MM-DD
  end_date: string;   // YYYY-MM-DD
  active_days: string[]; // ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
  start_time: string; // HH:mm
  end_time: string;   // HH:mm
  late_threshold_minutes: number;
  timezone: string;
  attendance_enabled: boolean;
  attendance_method: 'GPS_ONLY' | 'PHOTO_ONLY' | 'GPS_AND_PHOTO' | 'MANUAL';
  location_required: boolean;
  photo_required: boolean;
  radius_limit: number; // in meters (default 1000)
  check_in_enabled: boolean;
  check_out_enabled: boolean;
  daily_report_enabled: boolean;
  supervisor_approval_enabled: boolean;
  incident_reporting_enabled: boolean;
  status: 'ACTIVE' | 'UPCOMING' | 'COMPLETED' | 'ARCHIVED';
}

export interface HostLocation {
  location_id: string;
  host_id: string;
  host_name: string;
  location_name: string;
  address: string;
  city: string;
  latitude: number;
  longitude: number;
  radius_meters: number;
  contact_person: string;
  contact_phone: string;
  contact_email: string;
  industry: string;
  status: 'ACTIVE' | 'INACTIVE';
}

export interface Placement {
  placement_id: string;
  student_id: string;
  student_name: string;
  student_email: string;
  student_grade?: string;
  host_id: string;
  host_name: string;
  host_address?: string;
  position: string;
  host_supervisor_id: string;
  host_supervisor_name: string;
  host_supervisor_email: string;
  teacher_mentor_id: string;
  teacher_mentor_name: string;
  teacher_mentor_email: string;
  program_id: string;
  program_name: string;
  start_date: string;
  end_date: string;
  working_days: string[];
  status: 'ACTIVE' | 'PENDING' | 'COMPLETED' | 'CANCELLED';
}

export interface AttendanceRecord {
  attendance_id: string;
  student_id: string;
  student_name: string;
  program_id: string;
  program_name: string;
  attendance_context: AttendanceContext;
  date: string; // YYYY-MM-DD
  check_in_time: string; // HH:mm:ss
  check_out_time?: string;
  check_out_latitude?: number;
  check_out_longitude?: number;
  check_out_gps_accuracy?: number;
  check_out_photo_url?: string;
  latitude?: number;
  longitude?: number;
  gps_accuracy?: number;
  required_latitude?: number;
  required_longitude?: number;
  distance_meters?: number;
  photo_url?: string;
  status: AttendanceStatus;
  source_attendance_id?: string; // Links automatic school daily attendance back to internship attendance
  notes?: string;
  rejection_reason?: string;
  created_at: string;
  updated_at: string;
}

export interface DailyActivity {
  activity_id: string;
  student_id: string;
  student_name: string;
  placement_id: string;
  program_id: string;
  date: string; // YYYY-MM-DD
  what_did_you_do: string;
  what_did_you_learn: string;
  challenge_faced: string;
  what_next: string;
  evidence_url?: string;
  evidence_name?: string;
  status: ActivityReportStatus;
  supervisor_comment?: string;
  supervisor_id?: string;
  supervisor_name?: string;
  reviewed_at?: string;
  revision_reason?: string;
  created_at: string;
  updated_at: string;
}

export interface FinalReport {
  report_id: string;
  student_id: string;
  student_name: string;
  placement_id: string;
  program_id: string;
  report_name: string;
  file_name: string;
  file_url: string;
  file_size_kb: number;
  version: number;
  status: FinalReportStatus;
  supervisor_feedback?: string;
  teacher_feedback?: string;
  grade_score?: number; // 0-100
  uploaded_at: string;
  reviewed_at?: string;
}

export interface SupervisorEvaluation {
  evaluation_id: string;
  student_id: string;
  student_name: string;
  placement_id: string;
  supervisor_id: string;
  supervisor_name: string;
  week_number: number;
  start_date: string;
  end_date: string;
  ratings: {
    attendance: number;      // 1-5
    professionalism: number; // 1-5
    communication: number;   // 1-5
    initiative: number;      // 1-5
    teamwork: number;        // 1-5
    task_completion: number; // 1-5
  };
  overall_average: number;
  comments: string;
  submitted_at: string;
}

export interface VisitAssignment {
  assignment_id: string;
  teacher_id: string;
  teacher_name: string;
  host_id: string;
  host_name: string;
  host_address: string;
  student_ids: string[];
  student_names: string[];
  visit_date: string; // YYYY-MM-DD
  deadline: string;   // YYYY-MM-DD
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  instructions: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';
  created_at: string;
}

export interface TeacherVisitReport {
  report_id: string;
  visit_assignment_id: string;
  teacher_id: string;
  teacher_name: string;
  host_id: string;
  host_name: string;
  student_ids: string[];
  student_names: string[];
  visit_date: string;
  visit_time?: string;
  student_progress: string;
  host_feedback: string;
  overall_condition: 'EXCELLENT' | 'GOOD' | 'SATISFACTORY' | 'NEEDS_ATTENTION' | 'CRITICAL';
  notes: string;
  photo_urls: string[];
  status: 'SUBMITTED' | 'APPROVED';
  submitted_at: string;
}

export interface IncidentComment {
  comment_id: string;
  author_id: string;
  author_name: string;
  author_role: UserRole;
  text: string;
  created_at: string;
}

export interface Incident {
  incident_id: string;
  reporter_id: string;
  reporter_name: string;
  reporter_role: UserRole;
  student_id?: string;
  student_name?: string;
  host_id?: string;
  host_name?: string;
  program_id?: string;
  program_name?: string;
  type: IncidentType;
  date: string;
  title: string;
  description: string;
  evidence_urls: string[];
  severity: IncidentSeverity;
  status: IncidentStatus;
  assigned_handler_id?: string;
  assigned_handler_name?: string;
  resolution_notes?: string;
  comments: IncidentComment[];
  created_at: string;
  updated_at: string;
}

export interface ChatMessage {
  id: string;
  conversation_id: string;
  sender_id: string;
  sender_name: string;
  sender_role: UserRole;
  text: string;
  attachment_url?: string;
  attachment_name?: string;
  created_at: string;
  read_by: string[];
}

export interface Conversation {
  id: string;
  participants: {
    user_id: string;
    name: string;
    role: UserRole;
    avatar?: string;
  }[];
  subject?: string;
  last_message?: string;
  last_message_at?: string;
  unread_count?: number;
}

export interface AppNotification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  read: boolean;
  link?: string;
  created_at: string;
}

export interface AuditLog {
  id: string;
  date: string;
  time: string;
  user_id: string;
  user_name: string;
  role: UserRole;
  action: string;
  target: string;
  details: string;
  ip_address?: string;
  timestamp: string;
}

export interface SystemSettings {
  school_name?: string;
  default_host_name?: string;
  default_radius_meters: number;
  max_upload_size_mb: number;
  allowed_file_types: string[];
  late_threshold_minutes: number;
  session_timeout_minutes: number;
  academic_year: string;
  timezone: string;
  school_latitude: number;
  school_longitude: number;
  school_radius_meters: number;
  school_address: string;
  anti_spoofing_warning_accuracy_meters: number;
}

export interface BrandingSettings {
  application_name: string;
  school_name: string;
  logo_url: string;
  favicon_url: string;
  primary_color: string;
  secondary_color: string;
  contact_email: string;
  contact_phone: string;
  tagline: string;
  footer_text: string;
}

// Student Arrival Slip (Slip Keterlambatan Siswa)
export interface ArrivalSlip {
  slip_id: string;
  slip_number: string; // e.g. "SLIP-20260828-001"
  student_id: string;
  student_name: string;
  student_class: string;
  date: string; // YYYY-MM-DD
  arrival_time: string; // HH:mm:ss
  expected_time?: string; // e.g. "07:15"
  late_duration_minutes: number;
  reason: string;
  action_sanction?: string;
  consequence_or_action?: string;
  permit_to_class?: boolean;
  issued_by_id?: string;
  issued_by_name?: string;
  authorized_by_teacher_id?: string;
  authorized_by_teacher_name?: string;
  status?: 'ISSUED' | 'ACKNOWLEDGED' | 'COMPLETED';
  notes?: string;
  created_at: string;
}

// LMS Assignment & Submission System
export interface LMSAssignment {
  assignment_id: string;
  title: string;
  subject: string;
  teacher_id: string;
  teacher_name: string;
  target_classes: string[]; // e.g. ["11-RPL-A", "11-MM-B"]
  description: string;
  attachment_url?: string;
  attachment_name?: string;
  due_date: string; // YYYY-MM-DD
  due_time: string; // HH:mm
  max_score: number; // default 100
  created_at: string;
  status: 'PUBLISHED' | 'DRAFT' | 'CLOSED';
}

export interface LMSSubmission {
  submission_id: string;
  assignment_id: string;
  student_id: string;
  student_name: string;
  student_class: string;
  submitted_at: string;
  content_text?: string;
  attachment_url?: string;
  attachment_name?: string;
  notes?: string;
  status: 'SUBMITTED' | 'LATE' | 'GRADED';
  grade?: number; // 0-100
  feedback?: string;
  graded_at?: string;
  graded_by_id?: string;
  graded_by_name?: string;
}

// School & Class Events (Kalender Event)
export type EventCategory = 
  | 'COMPUTATIONAL_THINKING'
  | 'FIELDTRIP'
  | 'WORKSHOP'
  | 'EXAM'
  | 'COMPETITION'
  | 'INTERNSHIP'
  | 'GENERAL';

export interface SchoolEvent {
  event_id: string;
  title: string;
  category: EventCategory;
  description: string;
  target_classes: string[]; // Multi-select classes, e.g. ["11-RPL-A", "11-MM-B"]
  assigned_student_ids?: string[];
  teacher_id: string; // Teacher / Guru Pembimbing
  teacher_name: string;
  location: string;
  start_date: string; // YYYY-MM-DD
  start_time: string; // HH:mm
  end_date: string; // YYYY-MM-DD
  end_time: string; // HH:mm
  color_tag?: string;
  created_by_role: UserRole;
  status: 'UPCOMING' | 'ONGOING' | 'COMPLETED' | 'CANCELLED';
  created_at: string;
}

