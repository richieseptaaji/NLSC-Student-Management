import React, { useState, useRef } from 'react';
import {
  Users,
  Plus,
  Edit2,
  Trash2,
  Shield,
  Lock,
  CheckCircle2,
  Camera,
  Upload,
  Image as ImageIcon,
  Phone,
  KeyRound,
  RotateCcw,
  Copy,
  Check,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DataTable, Column } from '../common/DataTable';
import { StatusBadge } from '../common/StatusBadge';
import { Modal } from '../common/Modal';
import { User, UserRole } from '../../types';
import { UserAvatar } from '../common/UserAvatar';

export const AdminUsersDirectoryView: React.FC = () => {
  const { users, currentUser, saveUser, deleteUser, resetUserPassword, classes, customRoles, getRoleDisplayName } = useApp();

  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);

  // Reset Password State
  const [userToReset, setUserToReset] = useState<User | null>(null);
  const [isResetting, setIsResetting] = useState(false);
  const [resetSuccessData, setResetSuccessData] = useState<{ user: User; defaultPassword: string } | null>(null);
  const [isCopied, setIsCopied] = useState(false);

  // Form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('STUDENT');
  const [classSection, setClassSection] = useState('');
  const [isMentor, setIsMentor] = useState(false);
  const [studentIdNumber, setStudentIdNumber] = useState('');
  const [department, setDepartment] = useState('');
  const [avatar, setAvatar] = useState('');
  const [phone, setPhone] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const isSelectedSuperAdmin =
    selectedUser?.role === 'SUPER_ADMIN' ||
    selectedUser?.username === 'superadmin' ||
    selectedUser?.id === 'usr-superadmin';

  const handleOpenCreate = () => {
    setSelectedUser(null);
    setName('');
    setEmail('');
    setRole('STUDENT');
    setClassSection(classes[0]?.name || '10-RPL-1');
    setIsMentor(false);
    setStudentIdNumber(`STU-${Date.now().toString().slice(-4)}`);
    setDepartment('Teknik Informatika');
    setAvatar('');
    setPhone('');
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (u: User) => {
    setSelectedUser(u);
    setName(u.name || '');
    setEmail(u.email || '');
    setRole(u.role || 'STUDENT');
    setClassSection(u.classSection || '');
    setIsMentor(u.isMentor || false);
    setStudentIdNumber(u.studentIdNumber || '');
    setDepartment(u.departmentOrGrade || '');
    setAvatar(u.avatar || '');
    setPhone(u.phone || '');
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const handleOpenReset = (u: User) => {
    setUserToReset(u);
    setResetSuccessData(null);
    setIsCopied(false);
  };

  const handleConfirmReset = async () => {
    if (!userToReset) return;
    setIsResetting(true);
    try {
      await resetUserPassword(userToReset.id, '1234');
      setResetSuccessData({ user: userToReset, defaultPassword: '1234' });
    } catch (err: any) {
      alert(err?.message || 'Gagal mereset kata sandi akun.');
    } finally {
      setIsResetting(false);
    }
  };

  const handleCopyCredentials = (userName: string, userEmail: string, pass: string) => {
    const text = `Kredensial Akun Institusi:\nNama: ${userName}\nEmail / Username: ${userEmail}\nKata Sandi Default Baru: ${pass}\n\nSilakan masuk dan segera ubah kata sandi melalui menu profil Anda.`;
    navigator.clipboard.writeText(text);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2500);
  };

  const handlePhotoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Mohon pilih file gambar yang valid (JPG, PNG, WebP).');
      return;
    }

    if (file.size > 3 * 1024 * 1024) {
      alert('Ukuran file maksimal 3MB.');
      return;
    }

    setIsUploading(true);
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxDim = 320;
        let w = img.width;
        let h = img.height;
        if (w > h) {
          if (w > maxDim) {
            h = Math.round((h * maxDim) / w);
            w = maxDim;
          }
        } else {
          if (h > maxDim) {
            w = Math.round((w * maxDim) / h);
            h = maxDim;
          }
        }
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, w, h);
          const compressed = canvas.toDataURL('image/jpeg', 0.85);
          setAvatar(compressed);
        } else {
          setAvatar(event.target?.result as string);
        }
        setIsUploading(false);
      };
      img.onerror = () => {
        setAvatar(event.target?.result as string);
        setIsUploading(false);
      };
      img.src = event.target?.result as string;
    };
    reader.onerror = () => {
      alert('Gagal membaca berkas gambar.');
      setIsUploading(false);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveAvatar = () => {
    setAvatar('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!name.trim()) {
      setErrorMsg('Nama lengkap wajib diisi.');
      return;
    }

    // Safeguard: Cannot manually assign or create SUPER_ADMIN
    if (role === 'SUPER_ADMIN' && !isSelectedSuperAdmin) {
      setErrorMsg('Pembuatan akun Super Admin tambahan tidak diizinkan oleh sistem.');
      return;
    }

    if (!isSelectedSuperAdmin && !email.trim()) {
      setErrorMsg('Email wajib diisi untuk pengguna standar.');
      return;
    }

    saveUser({
      id: selectedUser
        ? selectedUser.id
        : `usr-${role.toLowerCase().slice(0, 4)}-${Date.now().toString().slice(-4)}`,
      name: name.trim(),
      email: isSelectedSuperAdmin ? (selectedUser?.email || 'superadmin@nlsc.local') : email.trim(),
      username: isSelectedSuperAdmin ? 'superadmin' : undefined,
      role: isSelectedSuperAdmin ? 'SUPER_ADMIN' : role,
      classSection: role === 'STUDENT' ? classSection : undefined,
      isMentor: role === 'TEACHER' ? isMentor : undefined,
      studentIdNumber: role === 'STUDENT' ? studentIdNumber.trim() : undefined,
      departmentOrGrade: department.trim() || undefined,
      avatar: avatar.trim() || undefined,
      phone: phone.trim() || undefined,
      status: 'ACTIVE',
      createdAt: selectedUser ? selectedUser.createdAt : new Date().toISOString(),
    });

    setIsModalOpen(false);
  };

  const columns: Column<User>[] = [
    {
      key: 'name',
      header: 'Nama Pengguna',
      sortable: true,
      render: (u) => {
        const isSuper = u.role === 'SUPER_ADMIN' || u.username === 'superadmin';
        return (
          <div className="flex items-center gap-2.5">
            <UserAvatar user={u} size="sm" />
            <div>
              <div className="flex items-center gap-1.5">
                <p className="font-bold text-slate-900 text-xs">{u.name}</p>
                {isSuper && (
                  <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded-md bg-slate-900 text-teal-300 text-[9px] font-black border border-slate-700">
                    <Shield className="w-2.5 h-2.5" />
                    SISTEM
                  </span>
                )}
              </div>
              <p className="text-[10px] text-slate-400 font-mono">
                {u.username ? `User: ${u.username}` : u.email}
              </p>
            </div>
          </div>
        );
      },
    },
    {
      key: 'role',
      header: 'Peran Sistem',
      sortable: true,
      render: (u) => <StatusBadge status={u.role} type="role" />,
    },
    {
      key: 'departmentOrGrade' as any,
      header: 'Jurusan / Divisi',
      render: (u) => (
        <span className="text-xs text-slate-600">
          {u.departmentOrGrade || (u.studentIdNumber ? `NIS: ${u.studentIdNumber}` : 'Umum')}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Aksi',
      render: (u) => {
        const isSuper = u.role === 'SUPER_ADMIN' || u.username === 'superadmin';
        const isSelf = currentUser.id === u.id;

        return (
          <div className="flex items-center gap-2">
            {isSelf && (
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                Akun Anda
              </span>
            )}

            <button
              onClick={() => handleOpenEdit(u)}
              className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600 cursor-pointer transition"
              title="Edit Data Pengguna"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>

            {/* Reset Password Action for Superadmin */}
            {isSuper ? (
              <span
                className="p-1.5 rounded-lg bg-slate-100 text-slate-400 cursor-not-allowed"
                title="Kata sandi Super Administrator Sistem dilindungi"
              >
                <Lock className="w-3.5 h-3.5" />
              </span>
            ) : (
              <button
                onClick={() => handleOpenReset(u)}
                className="p-1.5 rounded-lg border border-amber-200 bg-amber-50/50 hover:bg-amber-100 text-amber-700 transition cursor-pointer"
                title="Reset Password Akun ke Default (1234)"
              >
                <KeyRound className="w-3.5 h-3.5" />
              </button>
            )}

            {isSuper ? (
              <span
                className="p-1.5 rounded-lg bg-slate-100 text-slate-400 cursor-not-allowed"
                title="Akun Super Administrator Sistem Dilindungi & Tidak Dapat Dihapus"
              >
                <Lock className="w-3.5 h-3.5" />
              </span>
            ) : (
              !isSelf && (
                <button
                  onClick={() => setUserToDelete(u)}
                  className="p-1.5 rounded-lg border border-rose-200 hover:bg-rose-50 text-rose-600 cursor-pointer"
                  title="Hapus Pengguna"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight">Direktori Pengguna (RBAC)</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Manajemen pengguna resmi dan pengaturan hak akses institusional.
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs shadow-xs transition flex items-center gap-2 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Pengguna Baru</span>
        </button>
      </div>

      <DataTable
        data={users}
        columns={columns}
        searchPlaceholder="Cari pengguna berdasarkan nama, email, atau peran..."
        searchKeys={['name', 'email', 'role', 'departmentOrGrade', 'studentIdNumber']}
      />

      {isModalOpen && (
        <Modal
          isOpen={true}
          onClose={() => setIsModalOpen(false)}
          title={selectedUser ? 'Edit Data Pengguna & Foto Profil' : 'Tambah Pengguna Baru'}
          subtitle={
            selectedUser
              ? `Kelola akun, foto profil, dan identitas ${selectedUser.name}`
              : 'Konfigurasi identitas, foto profil, dan peran institusi'
          }
          maxWidth="md"
        >
          <form onSubmit={handleSave} className="space-y-4 text-xs">
            {errorMsg && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs">
                {errorMsg}
              </div>
            )}

            {isSelectedSuperAdmin && (
              <div className="p-3 bg-slate-900 text-slate-200 rounded-xl border border-slate-700 flex items-start gap-2.5">
                <Shield className="w-4 h-4 text-teal-300 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-teal-300 text-xs">Akun Super Administrator Sistem</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Akun ini adalah entitas permanen dengan username <code className="text-teal-200">superadmin</code>. Peran sistem tidak dapat diubah.
                  </p>
                </div>
              </div>
            )}

            {/* Profile Photo Management Section */}
            <div className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-3">
              <label className="block font-bold text-slate-800 text-xs">
                Foto Profil Pengguna (Bisa diatur Superadmin)
              </label>
              <div className="flex items-center gap-4">
                <div className="relative shrink-0">
                  <UserAvatar
                    user={{
                      id: selectedUser?.id || 'temp',
                      name: name || 'User',
                      email: email || '',
                      role,
                      avatar,
                    }}
                    size="lg"
                  />
                  {avatar && (
                    <button
                      type="button"
                      onClick={handleRemoveAvatar}
                      className="absolute -top-1 -right-1 p-1 bg-rose-600 text-white rounded-full hover:bg-rose-700 transition cursor-pointer shadow-xs"
                      title="Hapus foto profil"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>

                <div className="flex-1 space-y-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png, image/jpeg, image/webp"
                    onChange={handlePhotoFileChange}
                    className="hidden"
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isUploading}
                      className="px-3 py-1.5 bg-white border border-slate-300 hover:border-teal-600 hover:text-teal-700 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer shadow-2xs"
                    >
                      <Camera className="w-3.5 h-3.5 text-teal-600" />
                      <span>{isUploading ? 'Memproses...' : 'Unggah File Foto'}</span>
                    </button>
                    {avatar && (
                      <button
                        type="button"
                        onClick={handleRemoveAvatar}
                        className="px-3 py-1.5 bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Hapus Foto</span>
                      </button>
                    )}
                  </div>
                  <p className="text-[10px] text-slate-400">
                    Format JPG, PNG, atau WebP. Maksimal 3MB.
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Atau tautkan URL Gambar Langsung (opsional)
                </label>
                <div className="flex items-center gap-2">
                  <ImageIcon className="w-4 h-4 text-slate-400 shrink-0" />
                  <input
                    type="url"
                    value={avatar.startsWith('data:') ? '' : avatar}
                    onChange={(e) => setAvatar(e.target.value)}
                    placeholder="https://images.unsplash.com/... atau tautan gambar lainnya"
                    className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:outline-hidden focus:border-teal-600"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Nama Lengkap & Gelar *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Budi Santoso, M.Kom."
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold focus:outline-hidden focus:border-teal-600"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {isSelectedSuperAdmin ? 'Email Sistem' : 'Email Resmi Institusi *'}
                </label>
                <input
                  type="email"
                  required={!isSelectedSuperAdmin}
                  disabled={isSelectedSuperAdmin}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@sekolah.sch.id"
                  className={`w-full px-3 py-2 border rounded-xl ${
                    isSelectedSuperAdmin
                      ? 'bg-slate-100 text-slate-500 border-slate-200 cursor-not-allowed'
                      : 'bg-slate-50 border-slate-200 focus:outline-hidden focus:border-teal-600'
                  }`}
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Nomor Telepon / WhatsApp</label>
                <div className="relative">
                  <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0812-3456-7890"
                    className="w-full pl-8 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:outline-hidden focus:border-teal-600 text-xs"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Peran / Role *</label>
                {isSelectedSuperAdmin ? (
                  <div className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-xl font-bold text-slate-700 flex items-center gap-1.5 text-xs">
                    <Lock className="w-3.5 h-3.5 text-slate-400" />
                    <span>SUPER_ADMIN (Super Admin)</span>
                  </div>
                ) : (
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as UserRole)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-xs focus:outline-hidden focus:border-teal-600 cursor-pointer"
                  >
                    {customRoles
                      .filter((r) => r.role_id !== 'SUPER_ADMIN')
                      .map((r) => (
                        <option key={r.role_id} value={r.role_id}>
                          {r.name} ({r.role_id})
                        </option>
                      ))}
                  </select>
                )}
                {!isSelectedSuperAdmin && (
                  <p className="text-[10px] text-slate-400 mt-1">
                    * Hak akses menu dan fitur untuk tiap role dapat dikonfigurasi di menu Manajemen Role.
                  </p>
                )}
              </div>

              {role === 'STUDENT' ? (
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Rombongan Belajar (Kelas) *
                  </label>
                  <select
                    value={classSection}
                    onChange={(e) => setClassSection(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-xs focus:outline-hidden focus:border-teal-600 cursor-pointer"
                  >
                    <option value="">-- Pilih Kelas --</option>
                    {classes.map((c) => (
                      <option key={c.class_id} value={c.name}>
                        {c.name} ({c.major})
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Divisi / Departemen
                  </label>
                  <input
                    type="text"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    placeholder="Contoh: Teknik Informatika / Manajemen"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:outline-hidden focus:border-teal-600 text-xs"
                  />
                </div>
              )}
            </div>

            {role === 'STUDENT' && (
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  NIS / Nomor Induk Siswa
                </label>
                <input
                  type="text"
                  value={studentIdNumber}
                  onChange={(e) => setStudentIdNumber(e.target.value)}
                  placeholder="STD-2026-001"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:outline-hidden focus:border-teal-600 text-xs"
                />
              </div>
            )}

            {role === 'TEACHER' && (
              <div className="p-3 bg-teal-50/70 border border-teal-200 rounded-xl flex items-start gap-2.5">
                <input
                  type="checkbox"
                  id="chk-teacher-is-mentor"
                  checked={isMentor}
                  onChange={(e) => setIsMentor(e.target.checked)}
                  className="mt-0.5 rounded text-teal-600 focus:ring-teal-500 w-4 h-4 cursor-pointer"
                />
                <label htmlFor="chk-teacher-is-mentor" className="text-xs cursor-pointer">
                  <span className="font-bold text-teal-900 block">
                    Tugaskan Sebagai Guru Pembimbing Lapangan (PKL / Magang)
                  </span>
                  <span className="text-[11px] text-teal-700">
                    Jika dicentang, guru ini akan mendapatkan modul Workplace Visits (PKL) dan dapat ditugaskan untuk membimbing siswa magang.
                  </span>
                </label>
              </div>
            )}

            {selectedUser && !isSelectedSuperAdmin && (
              <div className="p-3.5 bg-amber-50/70 border border-amber-200 rounded-2xl flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-amber-100 text-amber-700 shrink-0">
                    <KeyRound className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-bold text-amber-900 text-xs">Reset Kata Sandi Akun</p>
                    <p className="text-[11px] text-amber-700">
                      {selectedUser.passwordResetAt
                        ? `Terakhir direset: ${new Date(selectedUser.passwordResetAt).toLocaleDateString('id-ID')}`
                        : 'Pemilik akun lupa kata sandi? Reset langsung ke default "1234"'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const u = selectedUser;
                    setIsModalOpen(false);
                    handleOpenReset(u);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs transition flex items-center gap-1.5 shadow-2xs shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset ke 1234</span>
                </button>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold cursor-pointer hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold shadow-xs transition cursor-pointer"
              >
                Simpan Perubahan
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* In-app Delete User Confirmation Modal */}
      {userToDelete && (
        <Modal
          isOpen={true}
          onClose={() => setUserToDelete(null)}
          title="Konfirmasi Hapus Pengguna"
          subtitle={`Akun: ${userToDelete.name}`}
          maxWidth="sm"
        >
          <div className="space-y-4 text-xs">
            <p className="text-slate-600">
              Apakah Anda yakin ingin menghapus akun <strong>{userToDelete.name}</strong> ({userToDelete.email})? Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setUserToDelete(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-semibold cursor-pointer hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteUser(userToDelete.id);
                  setUserToDelete(null);
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold cursor-pointer"
              >
                Hapus Akun
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Superadmin Reset Password Modal */}
      {userToReset && (
        <Modal
          isOpen={true}
          onClose={() => {
            setUserToReset(null);
            setResetSuccessData(null);
          }}
          title={resetSuccessData ? 'Kata Sandi Berhasil Direset' : 'Reset Kata Sandi Akun Pengguna'}
          subtitle={
            resetSuccessData
              ? `Kredensial baru siap dibagikan kepada ${resetSuccessData.user.name}`
              : `Pengaturan kata sandi default untuk ${userToReset.name}`
          }
          maxWidth="sm"
        >
          <div className="space-y-4 text-xs">
            {resetSuccessData ? (
              <div className="space-y-4">
                <div className="p-4 bg-emerald-50/80 border border-emerald-200 rounded-2xl flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-emerald-100 text-emerald-700 shrink-0">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-emerald-950 text-xs">Reset Berhasil!</h4>
                    <p className="text-[11px] text-emerald-800 mt-0.5 leading-relaxed">
                      Kata sandi akun <strong>{resetSuccessData.user.name}</strong> telah berhasil direset ke kata sandi default sistem:
                    </p>
                    <div className="mt-2 inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-100/90 border border-emerald-300/80 font-mono font-black text-sm text-emerald-900 tracking-wider">
                      <KeyRound className="w-4 h-4 text-emerald-700" />
                      <span>{resetSuccessData.defaultPassword}</span>
                    </div>
                  </div>
                </div>

                {/* Account Summary Card */}
                <div className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-2">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-500 font-medium">Nama Pengguna:</span>
                    <span className="font-bold text-slate-900">{resetSuccessData.user.name}</span>
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-500 font-medium">Email / ID Login:</span>
                    <span className="font-mono font-bold text-slate-800">
                      {resetSuccessData.user.email || resetSuccessData.user.username}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-500 font-medium">Peran:</span>
                    <span className="font-semibold text-slate-700">
                      {getRoleDisplayName(resetSuccessData.user.role)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-200/60">
                    <span className="text-slate-500 font-medium">Kata Sandi Default Baru:</span>
                    <span className="font-mono font-black text-teal-800 bg-teal-50 px-2 py-0.5 rounded-md border border-teal-200">
                      {resetSuccessData.defaultPassword}
                    </span>
                  </div>
                </div>

                <div className="p-3 bg-blue-50/60 border border-blue-200/70 rounded-xl text-[11px] text-blue-800 leading-relaxed">
                  💡 Pemilik akun dapat langsung masuk dengan email dan kata sandi <strong className="font-mono">1234</strong>. Setelah masuk, disarankan bagi pemilik akun untuk mengubah kata sandi baru melalui menu Profil.
                </div>

                <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() =>
                      handleCopyCredentials(
                        resetSuccessData.user.name,
                        resetSuccessData.user.email || resetSuccessData.user.username || '',
                        resetSuccessData.defaultPassword
                      )
                    }
                    className="flex-1 py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer"
                  >
                    {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{isCopied ? 'Kredensial Tersalin!' : 'Salin Kredensial (WhatsApp / SMS)'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setUserToReset(null);
                      setResetSuccessData(null);
                    }}
                    className="py-2.5 px-4 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-100 transition cursor-pointer text-center"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {/* User card info */}
                <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-2xl flex items-center gap-3">
                  <UserAvatar user={userToReset} size="md" />
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-slate-900 text-xs truncate">{userToReset.name}</p>
                    <p className="text-[11px] text-slate-500 font-mono truncate">
                      {userToReset.username ? `User: ${userToReset.username}` : userToReset.email}
                    </p>
                    <div className="flex items-center gap-1.5 mt-1">
                      <StatusBadge status={userToReset.role} type="role" />
                      {userToReset.classSection && (
                        <span className="text-[10px] bg-slate-200 text-slate-700 font-bold px-1.5 py-0.2 rounded-md">
                          {userToReset.classSection}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Reset Warning & Explanation */}
                <div className="p-4 bg-amber-50/90 border border-amber-200 rounded-2xl space-y-2">
                  <div className="flex items-center gap-2 text-amber-900 font-bold text-xs">
                    <KeyRound className="w-4 h-4 text-amber-700 shrink-0" />
                    <span>Kata Sandi Default Baru: <code className="bg-amber-100 px-2 py-0.5 rounded-md font-mono text-sm">1234</code></span>
                  </div>
                  <p className="text-[11px] text-amber-800 leading-relaxed">
                    Tindakan ini akan mereset kata sandi akun pengguna menjadi <strong>"1234"</strong>. Gunakan fitur ini jika pemilik akun lupa kata sandi.
                  </p>
                  <p className="text-[10px] text-amber-700 leading-relaxed">
                    Setelah berhasil masuk dengan kata sandi <strong>1234</strong>, pengguna dapat memperbarui kata sandi mandiri di menu Profil.
                  </p>
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    disabled={isResetting}
                    onClick={() => setUserToReset(null)}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-semibold cursor-pointer hover:bg-slate-50 transition disabled:opacity-50"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    disabled={isResetting}
                    onClick={handleConfirmReset}
                    className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold transition flex items-center gap-1.5 shadow-2xs cursor-pointer disabled:opacity-50"
                  >
                    {isResetting ? (
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <RotateCcw className="w-3.5 h-3.5" />
                    )}
                    <span>{isResetting ? 'Mereset...' : 'Ya, Reset ke 1234'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
};
