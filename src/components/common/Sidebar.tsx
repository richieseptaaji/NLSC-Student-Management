import React from 'react';
import {
  LayoutDashboard,
  MapPin,
  CalendarCheck,
  FileText,
  AlertCircle,
  Briefcase,
  Users,
  Award,
  Download,
  Building2,
  Settings,
  Shield,
  Layers,
  Palette,
  ClipboardList,
  BarChart3,
  CheckCircle2,
  FileSpreadsheet,
  LogOut,
  UserCog,
  BookOpen,
  Calendar,
  Clock,
  GraduationCap,
  RefreshCw,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { UserAvatar } from './UserAvatar';

export interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  badge?: number | string;
}

interface SidebarProps {
  activeTab: string;
  onSelectTab: (tabId: string) => void;
  isOpen?: boolean;
  onClose?: () => void;
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  isOpen,
  onClose,
  isMobileOpen,
  onCloseMobile,
}) => {
  const {
    currentUser,
    incidents,
    visitAssignments,
    dailyActivities,
    lmsAssignments,
    arrivalSlips,
    schoolEvents,
    getRolePermissions,
    getRoleDisplayName,
    availableFeatures,
    setIsLogoutModalOpen,
    setIsProfileModalOpen,
    setIsSyncModalOpen,
  } = useApp();

  const isSidebarOpen = isOpen ?? isMobileOpen ?? false;
  const handleClose = () => {
    onClose?.();
    onCloseMobile?.();
  };

  const allowedFeatureKeys = getRolePermissions(currentUser.role);

  const getNavItems = (): NavItem[] => {
    let rawItems: NavItem[] = [];

    switch (currentUser.role) {
      case 'STUDENT': {
        const studentClass = currentUser.classSection;
        const activeAssignments = lmsAssignments.filter((a) =>
          studentClass ? a.target_classes.includes(studentClass) : true
        ).length;
        const mySlips = arrivalSlips.filter((s) => s.student_id === currentUser.id).length;

        rawItems = [
          { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
          {
            id: 'lms',
            label: 'Tugas LMS & Penilaian',
            icon: <BookOpen className="w-4 h-4" />,
            badge: activeAssignments > 0 ? activeAssignments : undefined,
          },
          { id: 'events', label: 'Kalender Event Kelas', icon: <Calendar className="w-4 h-4" /> },
          {
            id: 'arrival-slips',
            label: 'Slip Keterlambatan',
            icon: <Clock className="w-4 h-4" />,
            badge: mySlips > 0 ? mySlips : undefined,
          },
          { id: 'attendance', label: 'Attendance & GPS', icon: <CalendarCheck className="w-4 h-4" /> },
          { id: 'internship', label: 'Internship Placement', icon: <Briefcase className="w-4 h-4" /> },
          { id: 'daily-activities', label: 'Daily Activities', icon: <FileText className="w-4 h-4" /> },
          { id: 'final-report', label: 'Final Report', icon: <FileSpreadsheet className="w-4 h-4" /> },
          { id: 'feedback', label: 'Supervisor Feedback', icon: <Award className="w-4 h-4" /> },
          { id: 'incidents', label: 'Incidents', icon: <AlertCircle className="w-4 h-4" /> },
        ];
        break;
      }

      case 'TEACHER': {
        const pendingVisits = visitAssignments.filter(
          (v) => v.teacher_id === currentUser.id && v.status === 'PENDING'
        ).length;

        rawItems = [
          { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
          { id: 'lms', label: 'Tugas LMS & Penilaian', icon: <BookOpen className="w-4 h-4" /> },
          { id: 'events', label: 'Kalender Event & Agenda', icon: <Calendar className="w-4 h-4" /> },
          { id: 'arrival-slips', label: 'Student Arrival Slips', icon: <Clock className="w-4 h-4" /> },
          { id: 'students', label: 'Assigned Students', icon: <Users className="w-4 h-4" /> },
          { id: 'attendance', label: 'Student Attendance', icon: <CalendarCheck className="w-4 h-4" /> },
        ];

        // Only show Workplace Visits if the teacher is assigned as a Mentor (Guru Pembimbing) or has visit assignments
        if (currentUser.isMentor || pendingVisits > 0) {
          rawItems.push({
            id: 'visits',
            label: 'Workplace Visits (PKL)',
            icon: <MapPin className="w-4 h-4" />,
            badge: pendingVisits > 0 ? pendingVisits : undefined,
          });
        }

        rawItems.push(
          { id: 'reports', label: 'Student Reports', icon: <FileText className="w-4 h-4" /> },
          { id: 'incidents', label: 'Incident Center', icon: <AlertCircle className="w-4 h-4" /> },
          { id: 'export', label: 'Data Export', icon: <Download className="w-4 h-4" /> }
        );
        break;
      }

      case 'HOST_SUPERVISOR': {
        const pendingApprovals = dailyActivities.filter(
          (a) => a.status === 'SUBMITTED'
        ).length;
        rawItems = [
          { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
          { id: 'interns', label: 'Assigned Interns', icon: <Users className="w-4 h-4" /> },
          {
            id: 'approvals',
            label: 'Daily Approvals',
            icon: <CheckCircle2 className="w-4 h-4" />,
            badge: pendingApprovals > 0 ? pendingApprovals : undefined,
          },
          { id: 'attendance', label: 'Intern Attendance', icon: <CalendarCheck className="w-4 h-4" /> },
          { id: 'feedback', label: 'Weekly Evaluation', icon: <Award className="w-4 h-4" /> },
          { id: 'final-reports', label: 'Final Reports', icon: <FileSpreadsheet className="w-4 h-4" /> },
        ];
        break;
      }

      case 'CSI': {
        const openIncidents = incidents.filter((i) => i.status !== 'CLOSED').length;
        rawItems = [
          { id: 'dashboard', label: 'Global Monitoring', icon: <LayoutDashboard className="w-4 h-4" /> },
          { id: 'students', label: 'Student 360 View', icon: <Users className="w-4 h-4" /> },
          { id: 'hosts', label: 'Host Directory', icon: <Building2 className="w-4 h-4" /> },
          { id: 'attendance', label: 'Global Attendance', icon: <CalendarCheck className="w-4 h-4" /> },
          { id: 'reports', label: 'Activity Reports', icon: <FileText className="w-4 h-4" /> },
          {
            id: 'incidents',
            label: 'Incident Command',
            icon: <AlertCircle className="w-4 h-4" />,
            badge: openIncidents > 0 ? openIncidents : undefined,
          },
          { id: 'visits', label: 'Teacher Visits', icon: <MapPin className="w-4 h-4" /> },
          { id: 'analytics', label: 'Analytics', icon: <BarChart3 className="w-4 h-4" /> },
          { id: 'export', label: 'Export Data', icon: <Download className="w-4 h-4" /> },
        ];
        break;
      }

      case 'PRINCIPAL':
        rawItems = [
          { id: 'dashboard', label: 'Executive Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
          { id: 'monitoring', label: 'Program Oversight', icon: <Layers className="w-4 h-4" /> },
          { id: 'attendance', label: 'Attendance Intelligence', icon: <CalendarCheck className="w-4 h-4" /> },
          { id: 'incidents', label: 'Incident Oversight', icon: <AlertCircle className="w-4 h-4" /> },
          { id: 'hosts', label: 'Host Network', icon: <Building2 className="w-4 h-4" /> },
          { id: 'analytics', label: 'Strategic Analytics', icon: <BarChart3 className="w-4 h-4" /> },
          { id: 'export', label: 'Executive Export', icon: <Download className="w-4 h-4" /> },
        ];
        break;

      case 'SUPER_ADMIN':
        rawItems = [
          { id: 'dashboard', label: 'System Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
          { id: 'classes', label: 'Manajemen Kelas', icon: <GraduationCap className="w-4 h-4" /> },
          { id: 'roles', label: 'Manajemen Role & Hak Akses', icon: <Shield className="w-4 h-4" /> },
          { id: 'mentor-assignment', label: 'Guru Pembimbing & Event', icon: <Users className="w-4 h-4" /> },
          { id: 'lms', label: 'Tugas LMS & Penilaian', icon: <BookOpen className="w-4 h-4" /> },
          { id: 'events', label: 'Kalender Event Sekolah', icon: <Calendar className="w-4 h-4" /> },
          { id: 'arrival-slips', label: 'Student Arrival Slips', icon: <Clock className="w-4 h-4" /> },
          { id: 'programs', label: 'Program Engine', icon: <Layers className="w-4 h-4" /> },
          { id: 'placements', label: 'Placements Engine', icon: <Briefcase className="w-4 h-4" /> },
          { id: 'locations', label: 'Locations & Radius', icon: <MapPin className="w-4 h-4" /> },
          { id: 'visits', label: 'Visit Assignments', icon: <ClipboardList className="w-4 h-4" /> },
          { id: 'attendance', label: 'Attendance Records', icon: <CalendarCheck className="w-4 h-4" /> },
          { id: 'incidents', label: 'Incidents Master', icon: <AlertCircle className="w-4 h-4" /> },
          { id: 'users', label: 'User Directory', icon: <Users className="w-4 h-4" /> },
          { id: 'branding', label: 'School Branding', icon: <Palette className="w-4 h-4" /> },
          { id: 'settings', label: 'System Settings', icon: <Settings className="w-4 h-4" /> },
          { id: 'audit-logs', label: 'Audit Logs', icon: <Shield className="w-4 h-4" /> },
          { id: 'export', label: 'Multi-Sheet Export', icon: <Download className="w-4 h-4" /> },
        ];
        break;

      default: {
        // Custom dynamic roles created by Superadmin
        rawItems = [
          { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
          { id: 'lms', label: 'Tugas LMS', icon: <BookOpen className="w-4 h-4" /> },
          { id: 'events', label: 'Event Sekolah', icon: <Calendar className="w-4 h-4" /> },
          { id: 'arrival-slips', label: 'Arrival Slips', icon: <Clock className="w-4 h-4" /> },
          { id: 'attendance', label: 'Presensi Kehadiran', icon: <CalendarCheck className="w-4 h-4" /> },
          { id: 'daily-activities', label: 'Jurnal Kegiatan', icon: <FileText className="w-4 h-4" /> },
          { id: 'students', label: 'Daftar Siswa', icon: <Users className="w-4 h-4" /> },
          { id: 'reports', label: 'Laporan', icon: <FileText className="w-4 h-4" /> },
          { id: 'incidents', label: 'Insiden', icon: <AlertCircle className="w-4 h-4" /> },
        ];
        break;
      }
    }

    // Filter items based on superadmin allowed_features matrix (always allow dashboard)
    if (currentUser.role !== 'SUPER_ADMIN') {
      return rawItems.filter((item) => item.id === 'dashboard' || allowedFeatureKeys.includes(item.id));
    }

    return rawItems;
  };

  const navItems = getNavItems();

  return (
    <>
      {/* Mobile Backdrop */}
      {isSidebarOpen && (
        <div
          onClick={handleClose}
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs md:hidden cursor-pointer"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed md:sticky top-0 md:top-[57px] left-0 z-40 md:z-10 h-screen md:h-[calc(100vh-57px)] w-64 bg-white border-r border-slate-200 flex flex-col transition-transform duration-200 ease-in-out ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {/* Role Header in Sidebar */}
        <div className="p-4 border-b border-slate-100 bg-slate-50/50">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Workspace Portal
          </div>
          <div className="text-xs font-bold text-slate-900 mt-0.5 flex items-center justify-between">
            <span className="uppercase">{getRoleDisplayName(currentUser.role)} PORTAL</span>
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          </div>
        </div>

        {/* Navigation List */}
        <nav className="flex-1 px-3 py-3 overflow-y-auto space-y-1">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onSelectTab(item.id);
                  handleClose();
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-teal-700 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className={isActive ? 'text-white' : 'text-slate-500'}>{item.icon}</span>
                  <span>{item.label}</span>
                </div>
                {item.badge !== undefined && (
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full ${
                      isActive ? 'bg-white text-teal-800' : 'bg-rose-500 text-white'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom User Card */}
        <div className="p-3 border-t border-slate-200 bg-slate-50/60">
          <div className="p-2.5 rounded-xl bg-white border border-slate-200/80 shadow-2xs space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Sesi Aktif</p>
              <button
                id="btn-sidebar-logout"
                type="button"
                onClick={() => setIsLogoutModalOpen(true)}
                className="text-[11px] text-rose-600 hover:text-rose-700 font-bold flex items-center gap-1 hover:underline cursor-pointer"
                title="Keluar dari akun"
              >
                <LogOut className="w-3 h-3" />
                <span>Keluar</span>
              </button>
            </div>

            <div className="flex items-center gap-2 pt-0.5">
              <UserAvatar user={currentUser} size="sm" />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-slate-900 truncate">{currentUser.name}</p>
                <p className="text-[10px] text-slate-500 truncate">{currentUser.email}</p>
              </div>
            </div>

            <button
              id="btn-sidebar-profile"
              type="button"
              onClick={() => setIsProfileModalOpen(true)}
              className="w-full py-1.5 px-2.5 rounded-lg border border-slate-200 hover:border-teal-400 hover:bg-teal-50/50 text-slate-700 hover:text-teal-800 text-[11px] font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
              title="Ubah profil atau foto"
            >
              <UserCog className="w-3.5 h-3.5 text-teal-600" />
              <span>Kelola Profil & Foto</span>
            </button>

            <button
              id="btn-sidebar-sync"
              type="button"
              onClick={() => setIsSyncModalOpen(true)}
              className="w-full py-1.5 px-2.5 rounded-lg bg-slate-100 hover:bg-blue-50 hover:border-blue-300 text-slate-700 hover:text-blue-800 border border-slate-200 text-[11px] font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
              title="Pusat Sinkronisasi & Migrasi Data Antar Perangkat"
            >
              <RefreshCw className="w-3.5 h-3.5 text-blue-600" />
              <span>Sinkronisasi Data HP/Laptop</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
