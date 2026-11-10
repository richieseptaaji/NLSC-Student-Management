import React from 'react';
import {
  Bell,
  MessageSquare,
  Menu,
  GraduationCap,
  Building2,
  Briefcase,
  Shield,
  Layers,
  LogOut,
  Camera,
  RefreshCw,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { UserRole } from '../../types';
import { UserAvatar } from './UserAvatar';

interface NavbarProps {
  onToggleSidebar?: () => void;
  onToggleMobileMenu?: () => void;
  onOpenNotifications?: () => void;
  onOpenChat?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onToggleSidebar,
  onToggleMobileMenu,
  onOpenNotifications,
  onOpenChat,
}) => {
  const {
    currentUser,
    branding,
    systemSettings,
    notifications,
    conversations,
    getRoleDisplayName,
    setIsNotificationOpen,
    setIsChatOpen,
    setIsLogoutModalOpen,
    setIsProfileModalOpen,
    realLogout,
    isFirestoreQuotaExceeded,
    setIsSyncModalOpen,
  } = useApp();

  const handleToggleMenu = () => {
    if (onToggleSidebar) onToggleSidebar();
    else if (onToggleMobileMenu) onToggleMobileMenu();
  };

  const handleOpenNotifications = () => {
    if (onOpenNotifications) onOpenNotifications();
    else setIsNotificationOpen(true);
  };

  const handleOpenChat = () => {
    if (onOpenChat) onOpenChat();
    else setIsChatOpen(true);
  };

  const unreadNotifs = notifications.filter(
    (n) => (n.user_id === currentUser.id || n.user_id === 'ALL') && !n.read
  ).length;

  const unreadMessages = conversations
    .filter((c) => c.participants.some((p) => p.user_id === currentUser.id))
    .reduce((acc, c) => acc + (c.unread_count || 0), 0);

  const getRoleBadgeColor = (role: UserRole) => {
    switch (role) {
      case 'STUDENT':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'TEACHER':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'HOST_SUPERVISOR':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'CSI':
        return 'bg-teal-50 text-teal-700 border-teal-200';
      case 'PRINCIPAL':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'SUPER_ADMIN':
        return 'bg-slate-900 text-teal-300 border-slate-700';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const getRoleLabel = (role: UserRole) => {
    switch (role) {
      case 'STUDENT':
        return 'Student';
      case 'TEACHER':
        return currentUser.isMentor ? 'Teacher (Pembimbing)' : 'Teacher';
      case 'HOST_SUPERVISOR':
        return 'Instruktur Industri';
      case 'CSI':
        return 'Pokja Hubin (CSI)';
      case 'PRINCIPAL':
        return 'Kepala Sekolah';
      case 'SUPER_ADMIN':
        return 'Super Admin';
      default:
        return getRoleDisplayName ? getRoleDisplayName(role) : role;
    }
  };

  const handleLogout = () => {
    setIsLogoutModalOpen(true);
  };

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200 shadow-2xs">
      <div className="px-4 lg:px-6 py-2.5 flex items-center justify-between gap-4">
        {/* Left Side: Mobile toggle + School Logo & Title */}
        <div className="flex items-center gap-3">
          <button
            onClick={handleToggleMenu}
            className="p-2 -ml-1 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl md:hidden transition cursor-pointer"
            aria-label="Toggle navigation"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3">
            {branding.logo_url ? (
              <img
                src={branding.logo_url}
                alt="Logo Sekolah"
                className="w-10 h-10 object-contain rounded-xl border border-slate-200 bg-white p-1 shadow-2xs shrink-0"
              />
            ) : (
              <div
                className="w-10 h-10 rounded-xl text-white flex items-center justify-center font-black text-sm shadow-xs tracking-wider shrink-0"
                style={{ backgroundColor: branding.primary_color || '#0f766e' }}
              >
                {branding.school_name ? branding.school_name.charAt(0) : 'S'}
              </div>
            )}
            <div>
              <h1 className="text-sm md:text-base font-black text-slate-900 leading-tight tracking-tight flex items-center gap-2">
                <span>{branding.application_name}</span>
                <span className="hidden sm:inline-block text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 border border-slate-200">
                  {systemSettings.academic_year}
                </span>
              </h1>
              <p className="text-[11px] text-slate-500 font-semibold hidden md:block">
                {branding.school_name}
              </p>
            </div>
          </div>
        </div>

        {/* Right Side Controls */}
        <div className="flex items-center gap-2 md:gap-3">
          {/* Cloud Sync Status / Multi-Device Trigger */}
          <button
            onClick={() => setIsSyncModalOpen(true)}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer border ${
              isFirestoreQuotaExceeded
                ? 'bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100 animate-pulse'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
            title="Pusat Sinkronisasi Multi-Perangkat (HP & Laptop)"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isFirestoreQuotaExceeded ? 'text-amber-600' : 'text-teal-600'}`} />
            <span className="hidden sm:inline">
              {isFirestoreQuotaExceeded ? 'Sync Tertunda' : 'Sync Multi-Device'}
            </span>
          </button>

          {/* Chat Button */}
          <button
            onClick={handleOpenChat}
            className="relative p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition cursor-pointer"
            title="Pesan & Komunikasi"
            aria-label="Open messages"
          >
            <MessageSquare className="w-4.5 h-4.5" />
            {unreadMessages > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-teal-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {unreadMessages}
              </span>
            )}
          </button>

          {/* Notification Bell */}
          <button
            onClick={handleOpenNotifications}
            className="relative p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition cursor-pointer"
            title="Notifikasi Sistem"
            aria-label="Open notifications"
          >
            <Bell className="w-4.5 h-4.5" />
            {unreadNotifs > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-rose-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse">
                {unreadNotifs}
              </span>
            )}
          </button>

          {/* User Profile Pill - Clickable to open Profile & Photo modal */}
          <button
            id="btn-navbar-profile"
            type="button"
            onClick={() => setIsProfileModalOpen(true)}
            className="flex items-center gap-2.5 pl-2 border-l border-slate-200 hover:bg-slate-100/70 rounded-xl p-1 transition cursor-pointer text-left group"
            title="Klik untuk Kelola Profil & Foto"
          >
            <div className="relative">
              <UserAvatar user={currentUser} size="sm" />
              <div className="absolute -bottom-1 -right-1 bg-slate-900 text-white rounded-full p-0.5 shadow-xs opacity-0 group-hover:opacity-100 transition">
                <Camera className="w-2.5 h-2.5 text-teal-400" />
              </div>
            </div>
            <div className="hidden sm:block text-left">
              <div className="flex items-center gap-1.5">
                <p className="text-xs font-bold text-slate-900 leading-tight truncate max-w-[130px] group-hover:text-teal-700 transition">
                  {currentUser.name}
                </p>
                <span
                  className={`text-[9px] font-bold px-1.5 py-0.2 rounded-full border ${getRoleBadgeColor(
                    currentUser.role
                  )}`}
                >
                  {getRoleLabel(currentUser.role)}
                </span>
              </div>
              <p className="text-[10px] text-slate-500 truncate max-w-[150px]">
                {currentUser.departmentOrGrade || currentUser.email}
              </p>
            </div>
          </button>

          {/* Logout Button */}
          <button
            id="btn-navbar-logout"
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-rose-200 bg-rose-50/50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition cursor-pointer"
            title="Keluar dari Akun"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Keluar</span>
          </button>
        </div>
      </div>
    </header>
  );
};
