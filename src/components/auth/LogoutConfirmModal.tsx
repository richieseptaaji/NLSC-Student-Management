import React, { useState } from 'react';
import { LogOut, AlertTriangle, Shield, CheckCircle2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Modal } from '../common/Modal';
import { StatusBadge } from '../common/StatusBadge';

export const LogoutConfirmModal: React.FC = () => {
  const { currentUser, isLogoutModalOpen, setIsLogoutModalOpen, realLogout } = useApp();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  if (!isLogoutModalOpen) return null;

  const handleConfirmLogout = async () => {
    setIsLoggingOut(true);
    try {
      await realLogout();
      setIsLogoutModalOpen(false);
    } catch (err) {
      console.error('Error during logout:', err);
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <Modal
      isOpen={isLogoutModalOpen}
      onClose={() => !isLoggingOut && setIsLogoutModalOpen(false)}
      title="Konfirmasi Keluar Akun"
      subtitle="Akhiri sesi kerja dan kembali ke halaman login"
      maxWidth="md"
    >
      <div className="space-y-4 text-xs" id="logout-confirm-content">
        {/* User Card */}
        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-900 text-teal-300 flex items-center justify-center font-black text-sm shrink-0 border border-slate-700 shadow-2xs">
            {currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <p className="font-bold text-slate-900 text-sm truncate">{currentUser?.name}</p>
              <StatusBadge status={currentUser?.role || 'STUDENT'} type="role" />
            </div>
            <p className="text-slate-500 font-mono text-[11px] mt-0.5 truncate">
              {currentUser?.username ? `Username: ${currentUser.username}` : currentUser?.email}
            </p>
            {currentUser?.departmentOrGrade && (
              <p className="text-slate-500 text-[11px] mt-0.5 truncate">
                {currentUser.departmentOrGrade}
              </p>
            )}
          </div>
        </div>

        {/* Warning Information */}
        <div className="p-3.5 bg-amber-50/80 border border-amber-200/80 rounded-2xl flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-amber-900 leading-relaxed">
            <p className="font-bold">Apakah Anda yakin ingin keluar?</p>
            <p className="text-[11px] text-amber-800 mt-0.5">
              Sesi aktif Anda akan ditutup. Anda dapat masuk kembali sewaktu-waktu melalui Halaman Login resmi.
            </p>
          </div>
        </div>

        {/* Modal Actions */}
        <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
          <button
            id="btn-cancel-logout"
            type="button"
            disabled={isLoggingOut}
            onClick={() => setIsLogoutModalOpen(false)}
            className="px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 font-bold transition cursor-pointer disabled:opacity-50"
          >
            Batal
          </button>
          <button
            id="btn-confirm-logout"
            type="button"
            disabled={isLoggingOut}
            onClick={handleConfirmLogout}
            className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold transition shadow-xs flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <LogOut className="w-4 h-4" />
            <span>{isLoggingOut ? 'Sedang Keluar...' : 'Ya, Keluar Sekarang'}</span>
          </button>
        </div>
      </div>
    </Modal>
  );
};
