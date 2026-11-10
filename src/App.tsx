import React, { useState } from 'react';
import { AppContextProvider, useApp } from './context/AppContext';
import { Navbar } from './components/common/Navbar';
import { Sidebar } from './components/common/Sidebar';
import { NotificationDrawer } from './components/common/NotificationDrawer';
import { ChatDrawer } from './components/common/ChatDrawer';
import { AuthModal } from './components/auth/AuthModal';
import { AuthView } from './components/auth/AuthView';
import { LogoutConfirmModal } from './components/auth/LogoutConfirmModal';
import { UserProfileModal } from './components/profile/UserProfileModal';

// Student Views
import { StudentDashboard } from './components/student/StudentDashboard';
import { StudentAttendanceView } from './components/student/StudentAttendanceView';
import { StudentDailyActivitiesView } from './components/student/StudentDailyActivitiesView';
import { StudentPlacementView } from './components/student/StudentPlacementView';
import { StudentFinalReportView } from './components/student/StudentFinalReportView';
import { StudentFeedbackView } from './components/student/StudentFeedbackView';
import { StudentIncidentsView } from './components/student/StudentIncidentsView';

// Common New Features (LMS, Events & Arrival Slips)
import { LMSAssignmentsView } from './components/common/LMSAssignmentsView';
import { EventsCalendarView } from './components/common/EventsCalendarView';
import { StudentArrivalSlipsView } from './components/common/StudentArrivalSlipsView';

// Teacher Views
import { TeacherDashboard } from './components/teacher/TeacherDashboard';
import { TeacherStudentsView } from './components/teacher/TeacherStudentsView';
import { TeacherVisitsView } from './components/teacher/TeacherVisitsView';
import { TeacherReportsView } from './components/teacher/TeacherReportsView';
import { TeacherAttendanceView } from './components/teacher/TeacherAttendanceView';
import { TeacherExportView } from './components/teacher/TeacherExportView';

// Host Views
import { HostDashboard } from './components/host/HostDashboard';
import { HostApprovalsView } from './components/host/HostApprovalsView';
import { HostInternsView } from './components/host/HostInternsView';
import { HostEvaluationView } from './components/host/HostEvaluationView';
import { HostAttendanceView } from './components/host/HostAttendanceView';
import { HostFinalReportsView } from './components/host/HostFinalReportsView';

// CSI Views
import { CsiDashboard } from './components/csi/CsiDashboard';
import { CsiStudentsView } from './components/csi/CsiStudentsView';
import { CsiHostsDirectoryView } from './components/csi/CsiHostsDirectoryView';
import { CsiIncidentsView } from './components/csi/CsiIncidentsView';
import { CsiAnalyticsView } from './components/csi/CsiAnalyticsView';
import { CsiVisitsView } from './components/csi/CsiVisitsView';
import { CsiExportView } from './components/csi/CsiExportView';

// Principal Views
import { PrincipalDashboard } from './components/principal/PrincipalDashboard';

// Admin Views
import { AdminDashboard } from './components/admin/AdminDashboard';
import { AdminProgramEngineView } from './components/admin/AdminProgramEngineView';
import { AdminPlacementsEngineView } from './components/admin/AdminPlacementsEngineView';
import { AdminLocationsRadiusView } from './components/admin/AdminLocationsRadiusView';
import { AdminUsersDirectoryView } from './components/admin/AdminUsersDirectoryView';
import { AdminSchoolBrandingView } from './components/admin/AdminSchoolBrandingView';
import { AdminSystemSettingsView } from './components/admin/AdminSystemSettingsView';
import { AdminAuditLogsView } from './components/admin/AdminAuditLogsView';
import { AdminMentorAssignmentView } from './components/admin/AdminMentorAssignmentView';
import { AdminClassesManagementView } from './components/admin/AdminClassesManagementView';
import { AdminRolesManagementView } from './components/admin/AdminRolesManagementView';
import { AdminAttendanceView } from './components/admin/AdminAttendanceView';
import { SyncStatusBanner } from './components/common/SyncStatusBanner';
import { DataSyncModal } from './components/common/DataSyncModal';

const MainLayout: React.FC = () => {
  const {
    currentUser,
    isAuthenticated,
    isNotificationOpen,
    setIsNotificationOpen,
    isChatOpen,
    setIsChatOpen,
    isAuthModalOpen,
    setIsAuthModalOpen,
    isProfileModalOpen,
    setIsProfileModalOpen,
  } = useApp();

  const [activeTab, setActiveTab] = useState('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // If user is not authenticated, display full-page AuthView (Login & Registration)
  if (!isAuthenticated || !currentUser) {
    return <AuthView />;
  }

  // Switch to default 'dashboard' when role changes if tab is not valid
  const handleRoleChangeReset = (tab: string) => {
    setActiveTab(tab);
  };

  const renderContent = () => {
    const role = currentUser.role;

    // STUDENT PORTAL
    if (role === 'STUDENT') {
      switch (activeTab) {
        case 'dashboard':
          return <StudentDashboard onNavigateTab={setActiveTab} />;
        case 'lms':
          return <LMSAssignmentsView />;
        case 'events':
          return <EventsCalendarView />;
        case 'arrival-slips':
          return <StudentArrivalSlipsView />;
        case 'attendance':
          return <StudentAttendanceView />;
        case 'logbook':
        case 'daily-activities':
          return <StudentDailyActivitiesView />;
        case 'placement':
        case 'internship':
          return <StudentPlacementView />;
        case 'final-report':
          return <StudentFinalReportView />;
        case 'feedback':
          return <StudentFeedbackView />;
        case 'incidents':
          return <StudentIncidentsView />;
        default:
          return <StudentDashboard onNavigateTab={setActiveTab} />;
      }
    }

    // TEACHER PORTAL
    if (role === 'TEACHER') {
      switch (activeTab) {
        case 'dashboard':
          return <TeacherDashboard onNavigateTab={setActiveTab} />;
        case 'lms':
          return <LMSAssignmentsView />;
        case 'events':
          return <EventsCalendarView />;
        case 'arrival-slips':
          return <StudentArrivalSlipsView />;
        case 'students':
          return <TeacherStudentsView />;
        case 'visits':
          return <TeacherVisitsView />;
        case 'reports':
          return <TeacherReportsView />;
        case 'attendance':
          return <TeacherAttendanceView />;
        case 'incidents':
          return <StudentIncidentsView />;
        case 'export':
          return <TeacherExportView />;
        default:
          return <TeacherDashboard onNavigateTab={setActiveTab} />;
      }
    }

    // HOST SUPERVISOR PORTAL
    if (role === 'HOST_SUPERVISOR') {
      switch (activeTab) {
        case 'dashboard':
          return <HostDashboard onNavigateTab={setActiveTab} />;
        case 'approvals':
          return <HostApprovalsView />;
        case 'interns':
          return <HostInternsView />;
        case 'evaluation':
        case 'feedback':
          return <HostEvaluationView />;
        case 'attendance':
          return <HostAttendanceView />;
        case 'final-reports':
          return <HostFinalReportsView />;
        case 'incidents':
          return <StudentIncidentsView />;
        default:
          return <HostDashboard onNavigateTab={setActiveTab} />;
      }
    }

    // CSI (HUBUNGAN INDUSTRI) PORTAL
    if (role === 'CSI') {
      switch (activeTab) {
        case 'dashboard':
          return <CsiDashboard onNavigateTab={setActiveTab} />;
        case 'students':
          return <CsiStudentsView />;
        case 'hosts':
          return <CsiHostsDirectoryView />;
        case 'visits':
          return <CsiVisitsView />;
        case 'attendance':
          return <AdminAttendanceView />;
        case 'reports':
          return <TeacherReportsView />;
        case 'incidents':
          return <CsiIncidentsView />;
        case 'analytics':
          return <CsiAnalyticsView />;
        case 'export':
          return <CsiExportView />;
        default:
          return <CsiDashboard onNavigateTab={setActiveTab} />;
      }
    }

    // PRINCIPAL PORTAL
    if (role === 'PRINCIPAL') {
      switch (activeTab) {
        case 'dashboard':
          return <PrincipalDashboard onNavigateTab={setActiveTab} />;
        case 'monitoring':
          return <CsiStudentsView />;
        case 'arrival-slips':
          return <StudentArrivalSlipsView />;
        case 'attendance':
          return <AdminAttendanceView />;
        case 'incidents':
          return <CsiIncidentsView />;
        case 'hosts':
          return <CsiHostsDirectoryView />;
        case 'analytics':
          return <CsiAnalyticsView />;
        case 'export':
          return <CsiExportView />;
        default:
          return <PrincipalDashboard onNavigateTab={setActiveTab} />;
      }
    }

    // SUPER ADMIN PORTAL
    if (role === 'SUPER_ADMIN') {
      switch (activeTab) {
        case 'dashboard':
          return <AdminDashboard onNavigateTab={setActiveTab} />;
        case 'classes':
          return <AdminClassesManagementView />;
        case 'roles':
          return <AdminRolesManagementView />;
        case 'mentor-assignment':
          return <AdminMentorAssignmentView />;
        case 'lms':
          return <LMSAssignmentsView />;
        case 'events':
          return <EventsCalendarView />;
        case 'arrival-slips':
          return <StudentArrivalSlipsView />;
        case 'programs':
          return <AdminProgramEngineView />;
        case 'placements':
          return <AdminPlacementsEngineView />;
        case 'locations':
          return <AdminLocationsRadiusView />;
        case 'visits':
          return <CsiVisitsView />;
        case 'attendance':
          return <AdminAttendanceView />;
        case 'incidents':
          return <CsiIncidentsView />;
        case 'users':
          return <AdminUsersDirectoryView />;
        case 'branding':
          return <AdminSchoolBrandingView />;
        case 'settings':
          return <AdminSystemSettingsView />;
        case 'audits':
        case 'audit-logs':
          return <AdminAuditLogsView />;
        case 'export':
          return <CsiExportView />;
        default:
          return <AdminDashboard onNavigateTab={setActiveTab} />;
      }
    }

    // Dynamic / Custom Role Portal
    switch (activeTab) {
      case 'dashboard':
        return <TeacherDashboard onNavigateTab={setActiveTab} />;
      case 'classes':
        return <AdminClassesManagementView />;
      case 'roles':
        return <AdminRolesManagementView />;
      case 'lms':
        return <LMSAssignmentsView />;
      case 'events':
        return <EventsCalendarView />;
      case 'arrival-slips':
        return <StudentArrivalSlipsView />;
      case 'attendance':
        return <TeacherAttendanceView />;
      case 'daily-activities':
        return <TeacherReportsView />;
      case 'students':
        return <TeacherStudentsView />;
      case 'incidents':
        return <TeacherStudentsView />;
      default:
        return <TeacherDashboard onNavigateTab={setActiveTab} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col antialiased text-slate-900 selection:bg-teal-500 selection:text-white">
      {/* Top Navbar */}
      <Navbar
        onToggleSidebar={() => setIsMobileMenuOpen((prev) => !prev)}
        onToggleMobileMenu={() => setIsMobileMenuOpen((prev) => !prev)}
        onOpenNotifications={() => setIsNotificationOpen(true)}
        onOpenChat={() => setIsChatOpen(true)}
      />

      {/* Cloud Sync Status / Quota Alert Banner */}
      <SyncStatusBanner />

      <div className="flex-1 flex overflow-hidden">
        {/* Responsive Sidebar Navigation */}
        <Sidebar
          activeTab={activeTab}
          onSelectTab={handleRoleChangeReset}
          isOpen={isMobileMenuOpen}
          onClose={() => setIsMobileMenuOpen(false)}
          isMobileOpen={isMobileMenuOpen}
          onCloseMobile={() => setIsMobileMenuOpen(false)}
        />

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">{renderContent()}</div>
        </main>
      </div>

      {/* Global Notifications Drawer */}
      <NotificationDrawer
        isOpen={isNotificationOpen}
        onClose={() => setIsNotificationOpen(false)}
      />

      {/* Global Support / AI Chat Drawer */}
      <ChatDrawer
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
      />

      {/* Real Firebase Authentication Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />

      {/* In-App Logout Confirmation Dialog */}
      <LogoutConfirmModal />

      {/* User Profile & Photo Management Modal */}
      <UserProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
      />

      {/* Multi-Device Data Sync & Migration Modal */}
      <DataSyncModal />
    </div>
  );
};

export default function App() {
  return (
    <AppContextProvider>
      <MainLayout />
    </AppContextProvider>
  );
}
