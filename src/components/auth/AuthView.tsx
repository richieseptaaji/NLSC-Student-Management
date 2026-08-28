import React, { useState } from 'react';
import {
  LogIn,
  Lock,
  User as UserIcon,
  Shield,
  GraduationCap,
  Briefcase,
  Building2,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  UserPlus,
  KeyRound,
  School,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { UserRole } from '../../types';

export const AuthView: React.FC = () => {
  const { branding, realLogin, realRegister } = useApp();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [role, setRole] = useState<UserRole>('STUDENT');
  const [departmentOrGrade, setDepartmentOrGrade] = useState('');
  const [classSection, setClassSection] = useState('11-RPL-A');
  const [studentIdNumber, setStudentIdNumber] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setIsLoading(true);

    try {
      await realLogin(identifier.trim(), password);
      setSuccessMsg('Autentikasi berhasil! Mengalihkan ke sistem...');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Gagal masuk. Periksa kembali user/email dan kata sandi Anda.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    // Extra safeguard against SUPER_ADMIN creation
    if ((role as string) === 'SUPER_ADMIN') {
      setErrorMsg('Pembuatan akun Super Admin tidak diizinkan melalui form pendaftaran.');
      return;
    }

    setIsLoading(true);

    try {
      await realRegister({
        email: registerEmail.trim(),
        password,
        name: fullName.trim(),
        role,
        departmentOrGrade: departmentOrGrade.trim(),
        classSection: role === 'STUDENT' ? classSection : undefined,
        studentIdNumber: role === 'STUDENT' ? studentIdNumber.trim() : undefined,
      });
      setSuccessMsg('Pendaftaran akun berhasil! Anda langsung dialihkan ke portal.');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Gagal mendaftarkan akun baru.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100/70 text-slate-800 flex flex-col justify-between selection:bg-teal-600 selection:text-white">
      {/* Top Navigation Bar */}
      <header className="w-full px-6 py-3.5 bg-white border-b border-slate-200/80 shadow-2xs">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            {branding.logo_url ? (
              <img
                src={branding.logo_url}
                alt="Logo Sekolah"
                className="w-10 h-10 object-contain rounded-xl bg-slate-50 p-1 border border-slate-200 shadow-2xs shrink-0"
              />
            ) : (
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-lg text-white shadow-2xs shrink-0"
                style={{ backgroundColor: branding.primary_color || '#0f766e' }}
              >
                {branding.school_name?.charAt(0) || 'S'}
              </div>
            )}
            <div>
              <h1 className="text-sm sm:text-base font-bold text-slate-900 leading-tight">
                {branding.school_name}
              </h1>
              <p className="text-[11px] text-slate-500 font-medium">
                {branding.application_name}
              </p>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-2 text-xs font-semibold text-teal-800 bg-teal-50 px-3 py-1.5 rounded-full border border-teal-200/80">
            <Shield className="w-3.5 h-3.5 text-teal-700" />
            <span>Portal Resmi Terproteksi & Akun Sistem</span>
          </div>
        </div>
      </header>

      {/* Main Authentication Center Container */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8">
        <div className="w-full max-w-lg bg-white border border-slate-200/90 rounded-3xl shadow-lg shadow-slate-200/50 overflow-hidden">
          
          {/* Card Top Header */}
          <div className="p-6 pb-4 border-b border-slate-100 text-center bg-slate-50/50">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-teal-600/10 text-teal-700 border border-teal-600/20 mb-3 shadow-2xs">
              {mode === 'login' ? <KeyRound className="w-6 h-6" /> : <UserPlus className="w-6 h-6" />}
            </div>
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">
              {mode === 'login' ? 'Masuk ke Portal Sistem' : 'Pendaftaran Akun Baru'}
            </h2>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto leading-relaxed">
              {mode === 'login'
                ? 'Gunakan kredensial akun terdaftar Anda atau akun Super Administrator sistem.'
                : 'Daftarkan akun resmi untuk Siswa (Student), Guru (Teacher), atau Instruktur Industri.'}
            </p>

            {/* Mode Switcher Tabs */}
            <div className="flex bg-slate-200/70 p-1 rounded-2xl border border-slate-200 mt-4 text-xs font-bold">
              <button
                id="tab-login"
                type="button"
                onClick={() => {
                  setMode('login');
                  setErrorMsg('');
                  setSuccessMsg('');
                }}
                className={`flex-1 py-2 rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5 ${
                  mode === 'login'
                    ? 'bg-white text-slate-900 shadow-xs font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Masuk (Login)</span>
              </button>
              <button
                id="tab-register"
                type="button"
                onClick={() => {
                  setMode('register');
                  setErrorMsg('');
                  setSuccessMsg('');
                }}
                className={`flex-1 py-2 rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5 ${
                  mode === 'register'
                    ? 'bg-white text-slate-900 shadow-xs font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Daftar Akun Baru</span>
              </button>
            </div>
          </div>

          {/* Form Content */}
          <div className="p-6 space-y-4">
            {/* Status Messages */}
            {errorMsg && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-2xl text-rose-700 text-xs flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
                <span className="leading-relaxed font-medium">{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-700 text-xs flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 mt-0.5" />
                <span className="leading-relaxed font-medium">{successMsg}</span>
              </div>
            )}

            {/* TAB 1: MASUK (LOGIN) */}
            {mode === 'login' && (
              <form onSubmit={handleLoginSubmit} className="space-y-4 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 mb-1.5">
                    User (Username) atau Email Resmi <span className="text-teal-600">*</span>
                  </label>
                  <div className="relative">
                    <UserIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      id="input-identifier"
                      type="text"
                      required
                      placeholder="superadmin atau nama@sekolah.sch.id"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:border-teal-600 focus:bg-white transition"
                    />
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Gunakan user: <code className="text-teal-700 font-mono font-bold bg-teal-50 px-1 py-0.5 rounded">superadmin</code> untuk Super Administrator (tanpa email).
                  </p>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block font-bold text-slate-700">
                      Kata Sandi / Password <span className="text-teal-600">*</span>
                    </label>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      id="input-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder="Masukkan kata sandi akun"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:border-teal-600 focus:bg-white transition"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                      title={showPassword ? 'Sembunyikan sandi' : 'Tampilkan sandi'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    id="btn-login-submit"
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-3 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs shadow-sm transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>{isLoading ? 'Memverifikasi Kredensial...' : 'Masuk ke Portal'}</span>
                  </button>
                </div>
              </form>
            )}

            {/* TAB 2: DAFTAR BARU (REGISTER) */}
            {mode === 'register' && (
              <form onSubmit={handleRegisterSubmit} className="space-y-3.5 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Nama Lengkap & Gelar <span className="text-teal-600">*</span>
                  </label>
                  <input
                    id="reg-input-name"
                    type="text"
                    required
                    placeholder="Contoh: Budi Santoso, S.Pd."
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:border-teal-600 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Email Resmi <span className="text-teal-600">*</span>
                  </label>
                  <input
                    id="reg-input-email"
                    type="email"
                    required
                    placeholder="nama@domain.com"
                    value={registerEmail}
                    onChange={(e) => setRegisterEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:border-teal-600 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Kata Sandi Akun <span className="text-teal-600">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="reg-input-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder="Minimal 6 karakter"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-3.5 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:border-teal-600 focus:bg-white"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Peran / Role <span className="text-teal-600">*</span>
                    </label>
                    {/* SUPER_ADMIN EXCLUDED FROM REGISTRATION */}
                    <select
                      id="reg-select-role"
                      value={role}
                      onChange={(e) => setRole(e.target.value as UserRole)}
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-900 focus:outline-hidden focus:border-teal-600 focus:bg-white cursor-pointer"
                    >
                      <option value="STUDENT">Student (Siswa)</option>
                      <option value="TEACHER">Teacher (Guru)</option>
                      <option value="HOST_SUPERVISOR">Supervisor Industri</option>
                      <option value="CSI">Pokja Hubin (CSI)</option>
                      <option value="PRINCIPAL">Kepala Sekolah</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      {role === 'STUDENT' ? 'NIS / ID Siswa *' : 'Jurusan / Divisi'}
                    </label>
                    <input
                      id="reg-input-details"
                      type="text"
                      required={role === 'STUDENT'}
                      placeholder={role === 'STUDENT' ? 'STD-2026-001' : 'Teknik Informatika'}
                      value={role === 'STUDENT' ? studentIdNumber : departmentOrGrade}
                      onChange={(e) =>
                        role === 'STUDENT'
                          ? setStudentIdNumber(e.target.value)
                          : setDepartmentOrGrade(e.target.value)
                      }
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:border-teal-600 focus:bg-white"
                    />
                  </div>
                </div>

                {role === 'STUDENT' && (
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Pilih Rombel / Kelas <span className="text-teal-600">*</span>
                    </label>
                    <select
                      id="reg-select-class"
                      value={classSection}
                      onChange={(e) => setClassSection(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-900 focus:outline-hidden focus:border-teal-600 focus:bg-white cursor-pointer text-sm"
                    >
                      <option value="11-RPL-A">11-RPL-A (Rekayasa Perangkat Lunak A)</option>
                      <option value="11-RPL-B">11-RPL-B (Rekayasa Perangkat Lunak B)</option>
                      <option value="11-MM-A">11-MM-A (Multimedia / DKV A)</option>
                      <option value="11-MM-B">11-MM-B (Multimedia / DKV B)</option>
                      <option value="11-TKJ-1">11-TKJ-1 (Teknik Komputer Jaringan 1)</option>
                      <option value="10-RPL-1">10-RPL-1 (Dasar Informatika & CT)</option>
                      <option value="12-RPL-1">12-RPL-1 (Persiapan UKK & Magang)</option>
                    </select>
                    <p className="text-[11px] text-slate-400 mt-1">
                      Kelas ini menentukan tugas LMS, agenda kalender event (seperti CT, Fieldtrip), dan pembagian guru pembimbing.
                    </p>
                  </div>
                )}

                {/* Explicit notice about Superadmin protection */}
                <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200 text-amber-800 text-[11px] leading-relaxed">
                  🛡️ <strong>Keamanan Akun:</strong> Akun Super Administrator adalah akun permanen sistem yang dilindungi dan tidak dapat dibuat secara bebas melalui formulir pendaftaran.
                </div>

                <div className="pt-2">
                  <button
                    id="btn-register-submit"
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-3 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs shadow-sm transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>{isLoading ? 'Mendaftarkan Akun...' : 'Daftar Akun & Masuk'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full px-6 py-3.5 border-t border-slate-200 bg-white text-center text-xs text-slate-500">
        <p>{branding.footer_text || `© ${new Date().getFullYear()} ${branding.school_name}. Hak Cipta Dilindungi.`}</p>
      </footer>
    </div>
  );
};
