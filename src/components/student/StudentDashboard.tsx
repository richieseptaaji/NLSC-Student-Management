import React, { useState } from 'react';
import {
  CalendarCheck,
  Briefcase,
  FileText,
  CheckCircle2,
  AlertCircle,
  Clock,
  ArrowRight,
  ShieldCheck,
  User,
  GraduationCap,
  Sparkles,
  MapPin,
  ExternalLink,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AttendanceCheckInModal } from '../attendance/AttendanceCheckInModal';
import { StatusBadge } from '../common/StatusBadge';
import { formatDistance } from '../../utils/geo';

interface StudentDashboardProps {
  onNavigateTab: (tabId: string) => void;
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({ onNavigateTab }) => {
  const {
    currentUser,
    placements,
    attendance,
    dailyActivities,
    incidents,
    locations,
  } = useApp();

  const [isCheckInOpen, setIsCheckInOpen] = useState(false);
  const [checkInContext, setCheckInContext] = useState<'INTERNSHIP' | 'SCHOOL_DAILY'>('INTERNSHIP');
  const [checkInMode, setCheckInMode] = useState<'CHECK_IN' | 'CHECK_OUT'>('CHECK_IN');

  const todayStr = new Date().toISOString().slice(0, 10);

  // Student's active placement
  const placement = placements.find(
    (p) => p.student_id === currentUser.id && p.status === 'ACTIVE'
  );
  const hostLocation = locations.find((l) => l.host_id === placement?.host_id);

  // Student's records
  const myAttendance = attendance.filter((a) => a.student_id === currentUser.id);
  const internshipAttendance = myAttendance.filter((a) => a.attendance_context === 'INTERNSHIP');
  const schoolAttendance = myAttendance.filter((a) => a.attendance_context === 'SCHOOL_DAILY');

  const myActivities = dailyActivities.filter((a) => a.student_id === currentUser.id);
  const approvedActivities = myActivities.filter((a) => a.status === 'APPROVED');
  const myIncidents = incidents.filter((i) => i.student_id === currentUser.id && i.status !== 'CLOSED');

  // Check today's check-in status
  const checkedInInternshipToday = internshipAttendance.find((a) => a.date === todayStr && a.status === 'PRESENT');
  const checkedOutInternshipToday = Boolean(checkedInInternshipToday?.check_out_time);
  const checkedInSchoolToday = schoolAttendance.find((a) => a.date === todayStr && a.status === 'PRESENT');

  return (
    <div className="space-y-6">
      {/* Welcome Banner with Quick Check-In CTA */}
      <div className="relative overflow-hidden rounded-3xl bg-linear-to-r from-teal-800 via-teal-900 to-slate-900 text-white p-6 sm:p-8 shadow-xl">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-xs font-semibold text-teal-200 border border-white/15">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Student Operations Portal</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              WELCOME, {currentUser.name.toUpperCase()}
            </h2>
            <p className="text-sm text-teal-100/90 leading-relaxed">
              {currentUser.departmentOrGrade || 'Grade 11 Vocational'} • ID: {currentUser.studentIdNumber || 'STD-2026'}
            </p>
          </div>

          {/* Big Primary Action: [ CHECK IN / CHECK OUT ] */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              onClick={() => {
                setCheckInContext('INTERNSHIP');
                if (checkedInInternshipToday && !checkedOutInternshipToday) {
                  setCheckInMode('CHECK_OUT');
                } else {
                  setCheckInMode('CHECK_IN');
                }
                setIsCheckInOpen(true);
              }}
              className="px-6 py-4 rounded-2xl bg-white hover:bg-teal-50 text-teal-900 font-extrabold text-sm shadow-xl hover:scale-102 transition-all flex items-center justify-center gap-3 cursor-pointer group"
            >
              <div
                className={`p-2 rounded-xl transition ${
                  checkedInInternshipToday && !checkedOutInternshipToday
                    ? 'bg-amber-100 text-amber-800 group-hover:bg-amber-200'
                    : checkedOutInternshipToday
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-teal-100 text-teal-800 group-hover:bg-teal-200'
                }`}
              >
                <CalendarCheck className="w-5 h-5" />
              </div>
              <div className="text-left">
                <div className="text-[11px] uppercase tracking-wider text-teal-600 font-bold">
                  Quick Attendance
                </div>
                <div className="text-base font-black">
                  {checkedOutInternshipToday
                    ? 'COMPLETED TODAY ✓'
                    : checkedInInternshipToday
                    ? '[ CHECK OUT NOW ]'
                    : '[ CHECK IN NOW ]'}
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* Ambient background blur decoration */}
        <div className="absolute -right-12 -bottom-12 w-64 h-64 bg-teal-500/20 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* Metric Cards (Section 7) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: Attendance */}
        <div
          onClick={() => onNavigateTab('attendance')}
          className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs hover:border-teal-300 hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 group-hover:text-teal-600 transition">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Attendance</span>
            <div className="p-2 rounded-xl bg-slate-50 group-hover:bg-teal-50">
              <CalendarCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900">{internshipAttendance.length}</span>
            <span className="text-xs text-slate-500 font-semibold">/ 20 Days</span>
          </div>
          <div className="w-full bg-slate-100 h-1.5 rounded-full mt-3 overflow-hidden">
            <div
              className="bg-teal-600 h-full rounded-full"
              style={{ width: `${Math.min(100, (internshipAttendance.length / 20) * 100)}%` }}
            />
          </div>
        </div>

        {/* Metric 2: Daily Reports */}
        <div
          onClick={() => onNavigateTab('daily-activities')}
          className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs hover:border-blue-300 hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 group-hover:text-blue-600 transition">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Daily Reports</span>
            <div className="p-2 rounded-xl bg-slate-50 group-hover:bg-blue-50">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900">{myActivities.length}</span>
            <span className="text-xs text-slate-500 font-semibold">/ {Math.max(1, internshipAttendance.length)} Days</span>
          </div>
          <div className="w-full bg-slate-100 h-1.5 rounded-full mt-3 overflow-hidden">
            <div
              className="bg-blue-600 h-full rounded-full"
              style={{ width: `${Math.min(100, (myActivities.length / Math.max(1, internshipAttendance.length)) * 100)}%` }}
            />
          </div>
        </div>

        {/* Metric 3: Supervisor Approval */}
        <div
          onClick={() => onNavigateTab('daily-activities')}
          className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs hover:border-emerald-300 hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 group-hover:text-emerald-600 transition">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Supervisor Approval</span>
            <div className="p-2 rounded-xl bg-slate-50 group-hover:bg-emerald-50">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900">{approvedActivities.length}</span>
            <span className="text-xs text-slate-500 font-semibold">/ {Math.max(1, myActivities.length)}</span>
          </div>
          <div className="w-full bg-slate-100 h-1.5 rounded-full mt-3 overflow-hidden">
            <div
              className="bg-emerald-600 h-full rounded-full"
              style={{ width: `${Math.min(100, (approvedActivities.length / Math.max(1, myActivities.length)) * 100)}%` }}
            />
          </div>
        </div>

        {/* Metric 4: Open Incidents */}
        <div
          onClick={() => onNavigateTab('incidents')}
          className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs hover:border-rose-300 hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 group-hover:text-rose-600 transition">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Open Incidents</span>
            <div className="p-2 rounded-xl bg-slate-50 group-hover:bg-rose-50">
              <AlertCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900">{myIncidents.length}</span>
            <span className="text-xs text-slate-500 font-semibold">Active</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">
            {myIncidents.length === 0 ? 'All safety logs clear' : 'Awaiting resolution'}
          </p>
        </div>
      </div>

      {/* Section: ACTIVE PROGRAMS (Separates School Daily vs Internship per Section 7 & 41) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">Active Enrolled Programs</h3>
          <span className="text-xs text-slate-400">Independent Context Separation Active</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Card 1 (Left / First): School Daily Activity */}
          <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-2xs space-y-4 relative overflow-hidden">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-emerald-50 text-emerald-700">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 uppercase">
                    School Daily Program
                  </span>
                  <h4 className="text-base font-bold text-slate-900 mt-1">School Daily Activity 2026/2027</h4>
                </div>
              </div>

              <StatusBadge
                status={checkedInSchoolToday ? 'PRESENT' : 'NOT YET'}
                type="attendance"
                label={checkedInSchoolToday ? 'Present Today' : 'Not Yet'}
              />
            </div>

            <div className="p-3.5 bg-emerald-50/50 border border-emerald-200/60 rounded-xl space-y-1.5 text-xs text-emerald-900">
              <p className="font-bold flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-emerald-700" />
                <span>Automatic School Daily Attendance Rule (Rule 2)</span>
              </p>
              <p className="text-[11px] text-emerald-800/90 leading-relaxed">
                When you check in at your verified internship host location, your School Daily Activity attendance
                record is created automatically with source verification.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 py-1 text-xs">
              <div>
                <p className="text-slate-400 text-[10px] uppercase font-bold">Standard School Hours</p>
                <p className="font-semibold text-slate-800 mt-0.5">07:30 - 15:30 (Mon-Fri)</p>
              </div>
              <div>
                <p className="text-slate-400 text-[10px] uppercase font-bold">Today's Record Source</p>
                <p className="font-semibold text-slate-800 mt-0.5">
                  {checkedInSchoolToday?.source_attendance_id
                    ? 'Auto-Linked via Internship'
                    : checkedInSchoolToday
                    ? 'Direct School Check-In'
                    : 'Awaiting Check-in'}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <button
                onClick={() => onNavigateTab('attendance')}
                className="text-xs text-emerald-700 font-bold hover:underline flex items-center gap-1"
              >
                <span>View Attendance Log</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => {
                  setCheckInContext('SCHOOL_DAILY');
                  setIsCheckInOpen(true);
                }}
                className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs shadow-xs transition"
              >
                Direct Campus Check-In
              </button>
            </div>
          </div>

          {/* Card 2 (Right / Second): Internship Program */}
          {placement ? (
            <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-2xs space-y-4 relative overflow-hidden">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-xl bg-blue-50 text-blue-700">
                    <Briefcase className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold tracking-wider px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 uppercase">
                      Internship Program
                    </span>
                    <h4 className="text-base font-bold text-slate-900 mt-1">{placement.program_name}</h4>
                  </div>
                </div>

                <StatusBadge
                  status={checkedInInternshipToday ? 'PRESENT' : 'NOT YET'}
                  type="attendance"
                  label={checkedInInternshipToday ? 'Checked In Today' : 'Not Checked In'}
                />
              </div>

              <div className="grid grid-cols-2 gap-3 py-2 text-xs border-y border-slate-100">
                <div>
                  <p className="text-slate-400 text-[10px] uppercase font-bold">Host Company</p>
                  <p className="font-bold text-slate-900 mt-0.5">{placement.host_name}</p>
                  <p className="text-slate-500 text-[11px]">{placement.position}</p>
                </div>
                <div>
                  <p className="text-slate-400 text-[10px] uppercase font-bold">Workplace Location</p>
                  <p className="font-semibold text-slate-800 mt-0.5 truncate">{hostLocation?.location_name || 'Assigned HQ'}</p>
                  <p className="text-slate-500 text-[11px]">Radius Limit: {hostLocation?.radius_meters || 1000}m</p>
                </div>
                <div>
                  <p className="text-slate-400 text-[10px] uppercase font-bold">Host Supervisor</p>
                  <p className="font-semibold text-slate-800 mt-0.5">{placement.host_supervisor_name}</p>
                  <p className="text-slate-500 text-[11px]">{placement.host_supervisor_email}</p>
                </div>
                <div>
                  <p className="text-slate-400 text-[10px] uppercase font-bold">Teacher Mentor</p>
                  <p className="font-semibold text-slate-800 mt-0.5">{placement.teacher_mentor_name}</p>
                  <p className="text-slate-500 text-[11px]">{placement.teacher_mentor_email}</p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <button
                  onClick={() => onNavigateTab('internship')}
                  className="text-xs text-blue-700 font-bold hover:underline flex items-center gap-1"
                >
                  <span>View Placement Details</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>

                {checkedInInternshipToday && !checkedOutInternshipToday ? (
                  <button
                    onClick={() => {
                      setCheckInContext('INTERNSHIP');
                      setCheckInMode('CHECK_OUT');
                      setIsCheckInOpen(true);
                    }}
                    className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shadow-xs transition"
                  >
                    Presensi Pulang (Check-Out)
                  </button>
                ) : checkedOutInternshipToday ? (
                  <button
                    onClick={() => {
                      setCheckInContext('INTERNSHIP');
                      setCheckInMode('CHECK_OUT');
                      setIsCheckInOpen(true);
                    }}
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs transition"
                  >
                    Presensi Lengkap ✓
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      setCheckInContext('INTERNSHIP');
                      setCheckInMode('CHECK_IN');
                      setIsCheckInOpen(true);
                    }}
                    className="px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs shadow-xs transition"
                  >
                    Internship GPS Check-In
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-2xs flex flex-col items-center justify-center text-center text-slate-400 py-10">
              <Briefcase className="w-8 h-8 opacity-40 mb-2" />
              <p className="text-xs font-semibold text-slate-600">No active internship placement assigned.</p>
              <p className="text-[11px] text-slate-400 mt-0.5">Please contact your School Administrator or Teacher Mentor.</p>
            </div>
          )}
        </div>
      </div>

      {/* Recent Activity Stream */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">Recent Activity & Submissions</h3>
          <button
            onClick={() => onNavigateTab('daily-activities')}
            className="text-xs text-teal-700 font-bold hover:underline"
          >
            View All Activities
          </button>
        </div>

        {myActivities.length > 0 ? (
          <div className="space-y-3">
            {myActivities.slice(0, 3).map((act) => (
              <div
                key={act.activity_id}
                className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div className="space-y-1 max-w-xl">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">{act.date}</span>
                    <StatusBadge status={act.status} type="activity" />
                  </div>
                  <p className="text-slate-600 line-clamp-1">{act.what_did_you_do}</p>
                  {act.supervisor_comment && (
                    <p className="text-[11px] text-teal-800 bg-teal-50 p-1.5 rounded-md border border-teal-100 font-medium">
                      Supervisor Feedback: "{act.supervisor_comment}"
                    </p>
                  )}
                </div>

                <div className="text-[11px] text-slate-400 whitespace-nowrap">
                  {new Date(act.updated_at).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-400 italic text-center py-6">No daily activity reports submitted yet.</p>
        )}
      </div>

      {/* Check-In / Check-Out Modal */}
      <AttendanceCheckInModal
        isOpen={isCheckInOpen}
        onClose={() => setIsCheckInOpen(false)}
        defaultContext={checkInContext}
        initialMode={checkInMode}
      />
    </div>
  );
};
