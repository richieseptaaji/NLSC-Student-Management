import React, { useState } from 'react';
import {
  Shield,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  Users,
  Lock,
  Layers,
  Sparkles,
  Sliders,
  Check,
  AlertTriangle,
  BookOpen,
  Calendar,
  Clock,
  MapPin,
  FileText,
  Building2,
  Palette,
  Download,
  Award,
  AlertCircle,
  BarChart3,
  Briefcase,
  CalendarCheck,
  RotateCcw,
  Loader2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Modal } from '../common/Modal';
import { RolePermissionConfig } from '../../types';

export const AdminRolesManagementView: React.FC = () => {
  const {
    customRoles,
    availableFeatures,
    saveCustomRole,
    deleteCustomRole,
    resetRolesToDefault,
    users,
  } = useApp();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<RolePermissionConfig | null>(null);
  const [deletingRoleId, setDeletingRoleId] = useState<string | null>(null);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [notificationMsg, setNotificationMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Form State
  const [roleName, setRoleName] = useState('');
  const [roleId, setRoleId] = useState('');
  const [roleDescription, setRoleDescription] = useState('');
  const [badgeColor, setBadgeColor] = useState('#2563eb');
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([]);

  const colorPalette = [
    '#2563eb', // Blue (Student)
    '#7c3aed', // Purple (Teacher)
    '#d97706', // Amber (Host Supervisor)
    '#0d9488', // Teal (CSI)
    '#e11d48', // Rose (Principal)
    '#0f172a', // Slate (Superadmin)
    '#059669', // Emerald
    '#4f46e5', // Indigo
    '#c026d3', // Fuchsia
    '#ea580c', // Orange
  ];

  const showNotification = (type: 'success' | 'error', text: string) => {
    setNotificationMsg({ type, text });
    setTimeout(() => {
      setNotificationMsg(null);
    }, 4000);
  };

  const handleOpenCreate = () => {
    setEditingRole(null);
    setRoleName('');
    setRoleId('');
    setRoleDescription('');
    setBadgeColor('#059669');
    setSelectedFeatures(['dashboard', 'events', 'arrival-slips']);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (role: RolePermissionConfig) => {
    setEditingRole(role);
    setRoleName(role.name);
    setRoleId(role.role_id);
    setRoleDescription(role.description || '');
    setBadgeColor(role.badge_color || '#2563eb');
    setSelectedFeatures(role.allowed_features && role.allowed_features.length > 0 ? role.allowed_features : ['dashboard']);
    setIsModalOpen(true);
  };

  const handleToggleFeature = (featureKey: string) => {
    setSelectedFeatures((prev) =>
      prev.includes(featureKey)
        ? prev.filter((k) => k !== featureKey)
        : [...prev, featureKey]
    );
  };

  const handleSelectAllFeatures = () => {
    setSelectedFeatures(availableFeatures.map((f) => f.key));
  };

  const handleDeselectAllFeatures = () => {
    // Keep at least dashboard
    setSelectedFeatures(['dashboard']);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!roleName.trim()) {
      showNotification('error', 'Nama role tidak boleh kosong');
      return;
    }

    try {
      setIsSaving(true);
      const finalRoleId = editingRole
        ? editingRole.role_id
        : (roleId.trim().toUpperCase() || `ROLE_${roleName.trim().toUpperCase().replace(/\s+/g, '_')}`);

      const config: RolePermissionConfig = {
        role_id: finalRoleId,
        name: roleName.trim(),
        description: roleDescription.trim(),
        badge_color: badgeColor,
        is_system: editingRole?.is_system ?? false,
        allowed_features: selectedFeatures.length > 0 ? selectedFeatures : ['dashboard'],
        created_at: editingRole ? editingRole.created_at : new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      await saveCustomRole(config);
      setIsModalOpen(false);
      showNotification('success', `Role "${config.name}" berhasil disimpan dan disinkronkan ke semua perangkat!`);
    } catch (err: unknown) {
      console.error('Save role error:', err);
      showNotification('error', `Gagal menyimpan role: ${err instanceof Error ? err.message : 'Terjadi kesalahan'}`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (targetId: string) => {
    try {
      await deleteCustomRole(targetId);
      setDeletingRoleId(null);
      showNotification('success', 'Role berhasil dihapus dari sistem');
    } catch (err: unknown) {
      showNotification('error', `Gagal menghapus role: ${err instanceof Error ? err.message : 'Terjadi kesalahan'}`);
    }
  };

  const handleResetToDefault = async () => {
    try {
      setIsResetting(true);
      await resetRolesToDefault();
      setIsResetConfirmOpen(false);
      showNotification('success', 'Semua role sistem (Student, Teacher, Instruktur, CSI, Kepala Sekolah, Superadmin) berhasil dipulihkan!');
    } catch (err: unknown) {
      showNotification('error', `Gagal mereset role: ${err instanceof Error ? err.message : 'Terjadi kesalahan'}`);
    } finally {
      setIsResetting(false);
    }
  };

  const getFeatureIcon = (key: string) => {
    switch (key) {
      case 'dashboard': return <BarChart3 className="w-3.5 h-3.5" />;
      case 'lms': return <BookOpen className="w-3.5 h-3.5" />;
      case 'events': return <Calendar className="w-3.5 h-3.5" />;
      case 'arrival-slips': return <Clock className="w-3.5 h-3.5" />;
      case 'attendance': return <CalendarCheck className="w-3.5 h-3.5" />;
      case 'daily-activities': return <FileText className="w-3.5 h-3.5" />;
      case 'internship': return <Briefcase className="w-3.5 h-3.5" />;
      case 'visits': return <MapPin className="w-3.5 h-3.5" />;
      case 'students': return <Users className="w-3.5 h-3.5" />;
      case 'reports': return <FileText className="w-3.5 h-3.5" />;
      case 'final-report': return <FileText className="w-3.5 h-3.5" />;
      case 'feedback': return <Award className="w-3.5 h-3.5" />;
      case 'incidents': return <AlertCircle className="w-3.5 h-3.5" />;
      case 'classes': return <Building2 className="w-3.5 h-3.5" />;
      case 'roles': return <Shield className="w-3.5 h-3.5" />;
      case 'mentor-assignment': return <Users className="w-3.5 h-3.5" />;
      case 'programs': return <Layers className="w-3.5 h-3.5" />;
      case 'placements': return <Briefcase className="w-3.5 h-3.5" />;
      case 'locations': return <MapPin className="w-3.5 h-3.5" />;
      case 'users': return <Users className="w-3.5 h-3.5" />;
      case 'branding': return <Palette className="w-3.5 h-3.5" />;
      case 'settings': return <Sliders className="w-3.5 h-3.5" />;
      case 'audit-logs': return <Shield className="w-3.5 h-3.5" />;
      case 'export': return <Download className="w-3.5 h-3.5" />;
      default: return <Layers className="w-3.5 h-3.5" />;
    }
  };

  const categories = [
    { id: 'CORE', label: '1. Modul Utama & Akses Dasar' },
    { id: 'ACADEMIC', label: '2. Modul Akademik & Pembelajaran' },
    { id: 'INTERNSHIP', label: '3. Modul Magang / PKL & Lapangan' },
    { id: 'ADMINISTRATION', label: '4. Modul Administrasi & Manajemen Sistem' },
  ] as const;

  return (
    <div className="space-y-6">
      {/* Toast / Notification Banner */}
      {notificationMsg && (
        <div
          className={`p-4 rounded-xl border flex items-center justify-between text-xs font-bold transition-all shadow-sm ${
            notificationMsg.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-rose-50 text-rose-800 border-rose-200'
          }`}
        >
          <div className="flex items-center gap-2">
            {notificationMsg.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            )}
            <span>{notificationMsg.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setNotificationMsg(null)}
            className="text-slate-400 hover:text-slate-600 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-purple-50 text-purple-700 border border-purple-200">
              <Shield className="w-5 h-5" />
            </span>
            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">
                Manajemen Role & Hak Akses (Role Engine)
              </h1>
              <p className="text-xs text-slate-500">
                Ubah nama role, tambah role baru, atau pilih fitur-fitur apa saja yang aktif untuk tiap role pengguna secara tersinkronisasi.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            id="btn-reset-custom-roles"
            type="button"
            onClick={() => setIsResetConfirmOpen(true)}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer border border-slate-200"
            title="Pulihkan role bawaan jika ada yang hilang"
          >
            <RotateCcw className="w-4 h-4 text-slate-500" />
            <span>Reset ke Standar Sistem</span>
          </button>

          <button
            id="btn-add-custom-role"
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Role Baru</span>
          </button>
        </div>
      </div>

      {/* Role Cards List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {customRoles.map((role) => {
          const membersCount = users.filter((u) => u.role === role.role_id).length;
          const activeFeaturesCount = role.allowed_features?.length || 0;

          return (
            <div
              key={role.role_id}
              className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs hover:shadow-md transition-all p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-xs"
                      style={{ backgroundColor: role.badge_color || '#2563eb' }}
                    >
                      <Shield className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-extrabold text-slate-900">
                          {role.name}
                        </h3>
                        {role.is_system ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200">
                            <Lock className="w-3 h-3 text-slate-500" />
                            Sistem
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded-md border border-teal-200">
                            <Sparkles className="w-3 h-3 text-teal-600" />
                            Kustom
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] font-mono text-slate-400 mt-0.5">
                        ID: {role.role_id}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(role)}
                      className="p-2 rounded-xl bg-slate-50 hover:bg-teal-50 text-slate-600 hover:text-teal-700 border border-slate-200 hover:border-teal-200 text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
                      title="Edit Nama & Hak Akses"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      <span>Edit & Hak Akses</span>
                    </button>

                    {!role.is_system && (
                      <button
                        type="button"
                        onClick={() => setDeletingRoleId(role.role_id)}
                        className="p-2 rounded-xl bg-slate-50 hover:bg-rose-50 text-slate-400 hover:text-rose-600 border border-slate-200 hover:border-rose-200 transition cursor-pointer"
                        title="Hapus Role"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <p className="text-xs text-slate-600 mt-3 leading-relaxed">
                  {role.description || 'Tidak ada deskripsi.'}
                </p>

                {/* Features chips */}
                <div className="mt-4 pt-3 border-t border-slate-100">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                      Fitur Aktif ({activeFeaturesCount} dari {availableFeatures.length})
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {role.allowed_features?.map((featKey) => {
                      const featDef = availableFeatures.find((f) => f.key === featKey);
                      return (
                        <span
                          key={featKey}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-50 border border-slate-200 text-slate-700"
                        >
                          {getFeatureIcon(featKey)}
                          <span>{featDef?.name || featKey}</span>
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Card Footer */}
              <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <div className="flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-slate-400" />
                  <span>
                    <strong className="text-slate-800 font-bold">{membersCount}</strong> Pengguna Terdaftar
                  </span>
                </div>

                <span className="text-[11px] text-slate-400">
                  {role.updated_at ? `Diperbarui ${new Date(role.updated_at).toLocaleDateString('id-ID')}` : 'Bawaan Sistem'}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* CREATE / EDIT ROLE MODAL */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => !isSaving && setIsModalOpen(false)}
        title={editingRole ? `Edit Role & Hak Akses: ${editingRole.name}` : 'Tambah Role Kustom Baru'}
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Nama Tampilan Role *
              </label>
              <input
                type="text"
                required
                disabled={isSaving}
                placeholder="Contoh: Teacher, Student, Guru BK"
                value={roleName}
                onChange={(e) => setRoleName(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-bold focus:outline-hidden focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 disabled:opacity-50"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                ID Role {editingRole && '(Terkunci)'}
              </label>
              <input
                type="text"
                disabled={Boolean(editingRole) || isSaving}
                placeholder="Contoh: ROLE_GURU_BK"
                value={roleId}
                onChange={(e) => setRoleId(e.target.value.toUpperCase())}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-mono uppercase font-semibold disabled:bg-slate-100 disabled:text-slate-500 focus:outline-hidden focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Warna Identitas Badge Role
            </label>
            <div className="flex items-center gap-2 flex-wrap">
              {colorPalette.map((c) => (
                <button
                  key={c}
                  type="button"
                  disabled={isSaving}
                  onClick={() => setBadgeColor(c)}
                  className={`w-7 h-7 rounded-lg transition-transform cursor-pointer flex items-center justify-center ${
                    badgeColor === c ? 'scale-110 ring-2 ring-slate-900 ring-offset-2' : 'hover:scale-105'
                  }`}
                  style={{ backgroundColor: c }}
                >
                  {badgeColor === c && <Check className="w-4 h-4 text-white" />}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Deskripsi Peran
            </label>
            <textarea
              rows={2}
              disabled={isSaving}
              placeholder="Jelaskan ruang lingkup dan tugas role ini..."
              value={roleDescription}
              onChange={(e) => setRoleDescription(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 disabled:opacity-50"
            />
          </div>

          {/* FEATURE PERMISSION MATRIX */}
          <div className="pt-2 border-t border-slate-200">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-900">
                  Matriks Fitur & Hak Akses Menu
                </h4>
                <p className="text-[11px] text-slate-500">
                  Centang modul dan fitur yang dapat diakses oleh role ini ({selectedFeatures.length} terpilih).
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={handleSelectAllFeatures}
                  className="px-2.5 py-1 text-[11px] font-bold rounded-lg bg-teal-50 text-teal-700 hover:bg-teal-100 transition cursor-pointer"
                >
                  Pilih Semua
                </button>
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={handleDeselectAllFeatures}
                  className="px-2.5 py-1 text-[11px] font-bold rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 transition cursor-pointer"
                >
                  Reset
                </button>
              </div>
            </div>

            <div className="space-y-4 max-h-72 overflow-y-auto pr-1">
              {categories.map((cat) => {
                const catFeatures = availableFeatures.filter((f) => f.category === cat.id);
                if (catFeatures.length === 0) return null;

                return (
                  <div key={cat.id} className="p-3 bg-slate-50/80 rounded-xl border border-slate-200/80 space-y-2">
                    <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      {cat.label}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {catFeatures.map((feat) => {
                        const isChecked = selectedFeatures.includes(feat.key);
                        return (
                          <label
                            key={feat.key}
                            className={`flex items-start gap-2.5 p-2 rounded-lg border text-xs cursor-pointer transition ${
                              isChecked
                                ? 'bg-white border-teal-500 shadow-2xs'
                                : 'bg-white/60 border-slate-200/80 hover:bg-white text-slate-600'
                            }`}
                          >
                            <input
                              type="checkbox"
                              disabled={isSaving}
                              checked={isChecked}
                              onChange={() => handleToggleFeature(feat.key)}
                              className="mt-0.5 rounded text-teal-600 focus:ring-teal-500 w-3.5 h-3.5 cursor-pointer"
                            />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className={isChecked ? 'text-teal-700' : 'text-slate-400'}>
                                  {getFeatureIcon(feat.key)}
                                </span>
                                <span className="font-bold text-slate-900 truncate">
                                  {feat.name}
                                </span>
                              </div>
                              <p className="text-[10px] text-slate-500 line-clamp-1 mt-0.5">
                                {feat.description}
                              </p>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
            <button
              type="button"
              disabled={isSaving}
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition cursor-pointer disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-bold text-white bg-teal-700 hover:bg-teal-800 shadow-xs transition cursor-pointer disabled:opacity-50"
            >
              {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{editingRole ? 'Perbarui Hak Akses' : 'Simpan Role Baru'}</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* RESET TO SYSTEM DEFAULTS CONFIRMATION MODAL */}
      <Modal
        isOpen={isResetConfirmOpen}
        onClose={() => !isResetting && setIsResetConfirmOpen(false)}
        title="Reset Semua Role ke Standar Sistem"
        size="sm"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900">
            <AlertTriangle className="w-5 h-5 shrink-0 text-amber-600 mt-0.5" />
            <div className="text-xs leading-relaxed">
              <p className="font-bold">Pulihkan seluruh role ke konfigurasi bawaan?</p>
              <p className="mt-1 text-amber-800">
                Tindakan ini akan memulihkan 6 role standar (<strong>Student</strong>, <strong>Teacher</strong>, <strong>Instruktur Industri</strong>, <strong>Pokja Hubin CSI</strong>, <strong>Kepala Sekolah</strong>, dan <strong>Super Admin</strong>) beserta hak akses lengkapnya.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              disabled={isResetting}
              onClick={() => setIsResetConfirmOpen(false)}
              className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition cursor-pointer disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={isResetting}
              onClick={handleResetToDefault}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 shadow-xs transition cursor-pointer disabled:opacity-50"
            >
              {isResetting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>Ya, Reset Semua Role</span>
            </button>
          </div>
        </div>
      </Modal>

      {/* DELETE ROLE MODAL */}
      <Modal
        isOpen={Boolean(deletingRoleId)}
        onClose={() => setDeletingRoleId(null)}
        title="Konfirmasi Hapus Role"
        size="sm"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800">
            <AlertTriangle className="w-5 h-5 shrink-0 text-rose-600 mt-0.5" />
            <div className="text-xs">
              <p className="font-bold">Hapus role kustom ini?</p>
              <p className="mt-1 text-rose-700">
                Pengguna yang memiliki role ini perlu dialihkan ke role lain agar tetap dapat mengakses portal.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setDeletingRoleId(null)}
              className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={() => deletingRoleId && handleDelete(deletingRoleId)}
              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 shadow-xs transition cursor-pointer"
            >
              Ya, Hapus Role
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

