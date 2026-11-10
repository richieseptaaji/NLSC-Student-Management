import React, { useState, useRef } from 'react';
import {
  RefreshCw,
  Download,
  Upload,
  AlertTriangle,
  CheckCircle2,
  Database,
  Smartphone,
  Laptop,
  Users,
  Briefcase,
  Shield,
  ExternalLink,
  Copy,
  Check,
  FileJson,
  ArrowRight,
  Info,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Modal } from './Modal';

export const DataSyncModal: React.FC = () => {
  const {
    isSyncModalOpen,
    setIsSyncModalOpen,
    isFirestoreQuotaExceeded,
    firestoreQuotaErrorDetails,
    users,
    placements,
    locations,
    classes,
    attendance,
    exportAllPlatformData,
    importPlatformData,
    syncAllLocalDataToFirestore,
    currentUser,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'MIGRATE' | 'ACCOUNTS_RBAC' | 'CLOUD_PUSH'>('MIGRATE');
  const [jsonInput, setJsonInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);
  const [isCopied, setIsCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isSyncModalOpen) return null;

  const handleDownloadBackup = () => {
    try {
      const jsonStr = exportAllPlatformData();
      const dateStr = new Date().toISOString().slice(0, 10);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `SchoolActivity_Data_Backup_${dateStr}.json`;
      link.click();
      URL.revokeObjectURL(url);
      setStatusMessage({
        type: 'success',
        text: `File backup berhasil diunduh! Berisi ${users.length} pengguna dan ${placements.length} penempatan PKL. Kirimkan file ini ke laptop Anda.`,
      });
    } catch (err: any) {
      setStatusMessage({
        type: 'error',
        text: `Gagal mengekspor data: ${err.message}`,
      });
    }
  };

  const handleCopyJson = () => {
    try {
      const jsonStr = exportAllPlatformData();
      navigator.clipboard.writeText(jsonStr);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 3000);
      setStatusMessage({
        type: 'success',
        text: 'Teks JSON data berhasil disalin ke clipboard!',
      });
    } catch {
      setStatusMessage({
        type: 'error',
        text: 'Gagal menyalin teks ke clipboard.',
      });
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const content = event.target?.result as string;
      if (content) {
        setIsProcessing(true);
        const result = await importPlatformData(content);
        setIsProcessing(false);
        setStatusMessage({
          type: result.success ? 'success' : 'error',
          text: result.message,
        });
      }
    };
    reader.readAsText(file);
    // Reset file input so same file can be selected again
    e.target.value = '';
  };

  const handleApplyJsonInput = async () => {
    if (!jsonInput.trim()) {
      setStatusMessage({ type: 'error', text: 'Silakan tempel teks JSON backup terlebih dahulu.' });
      return;
    }
    setIsProcessing(true);
    const result = await importPlatformData(jsonInput);
    setIsProcessing(false);
    setStatusMessage({
      type: result.success ? 'success' : 'error',
      text: result.message,
    });
    if (result.success) {
      setJsonInput('');
    }
  };

  const handleManualPushToCloud = async () => {
    setIsProcessing(true);
    const result = await syncAllLocalDataToFirestore();
    setIsProcessing(false);
    setStatusMessage({
      type: result.success ? 'success' : 'error',
      text: result.message,
    });
  };

  const firestoreConsoleUrl =
    'https://console.firebase.google.com/project/stoked-sandbox-hf6jr/firestore/databases/ai-studio-schoolactivityin-d469f115-eac1-49ba-b817-66830ea24347/data?openUpgradeDialog=true';

  return (
    <Modal
      isOpen={isSyncModalOpen}
      onClose={() => setIsSyncModalOpen(false)}
      title="Pusat Sinkronisasi & Migrasi Antar Perangkat"
      subtitle="Sinkronkan User Directory & Placements Engine antara HP dan Laptop"
      maxWidth="2xl"
    >
      <div className="space-y-4 text-xs">
        {/* Firestore Quota Status Notice Banner */}
        {isFirestoreQuotaExceeded ? (
          <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 space-y-2">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-sm text-amber-950">
                  Batas Kuota Baca Harian Firestore (Free Tier) Tercapai
                </p>
                <p className="mt-1 leading-relaxed text-amber-800">
                  Database Firestore paket gratis (Spark) telah mencapai batas kuota baca harian (50.000 read/hari).
                  Data di HP Anda <strong>tersimpan aman di cache lokal</strong>, namun perangkat baru (seperti laptop ini) belum dapat menarik data otomatis dari cloud sampai kuota di-reset besok (00:00 PST) atau di-upgrade.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-amber-200/80">
              <a
                href={firestoreConsoleUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-[11px] transition shadow-2xs"
              >
                <span>Buka Firebase Console Database</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <span className="text-[11px] text-amber-700">
                Gunakan fitur <strong>Migrasi Instan</strong> di bawah untuk memindahkan data dari HP ke laptop dalam 1 detik!
              </span>
            </div>
          </div>
        ) : (
          <div className="p-3 rounded-2xl bg-teal-50 border border-teal-200 text-teal-900 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
              <span className="font-semibold text-xs">
                Firestore Cloud Database Siap Terhubung (ai-studio-schoolactivityin)
              </span>
            </div>
            <span className="px-2 py-0.5 rounded-md bg-teal-100 text-teal-800 text-[10px] font-bold">
              Multi-Device Ready
            </span>
          </div>
        )}

        {/* Tab Selection */}
        <div className="flex rounded-xl bg-slate-100 p-1 font-bold text-xs">
          <button
            type="button"
            onClick={() => setActiveTab('MIGRATE')}
            className={`flex-1 py-2 rounded-lg transition cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'MIGRATE' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5 text-teal-600" />
            <ArrowRight className="w-3 h-3 text-slate-400" />
            <Laptop className="w-3.5 h-3.5 text-blue-600" />
            <span>Migrasi Instan (HP & Laptop)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('ACCOUNTS_RBAC')}
            className={`flex-1 py-2 rounded-lg transition cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'ACCOUNTS_RBAC' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Shield className="w-3.5 h-3.5 text-purple-600" />
            <span>Panduan Akun & Hak Akses</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('CLOUD_PUSH')}
            className={`flex-1 py-2 rounded-lg transition cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'CLOUD_PUSH' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Database className="w-3.5 h-3.5 text-indigo-600" />
            <span>Kirim ke Cloud Firestore</span>
          </button>
        </div>

        {/* Feedback Message */}
        {statusMessage && (
          <div
            className={`p-3 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
              statusMessage.type === 'success'
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : statusMessage.type === 'error'
                ? 'bg-rose-50 text-rose-800 border-rose-200'
                : 'bg-blue-50 text-blue-800 border-blue-200'
            }`}
          >
            {statusMessage.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            )}
            <span>{statusMessage.text}</span>
          </div>
        )}

        {/* TAB 1: MIGRASI INSTAN */}
        {activeTab === 'MIGRATE' && (
          <div className="space-y-4">
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl space-y-1.5">
              <p className="font-bold text-slate-900">
                Data di Perangkat Saat Ini ({currentUser.name} - {currentUser.role}):
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                <div className="bg-white p-2 rounded-xl border border-slate-200 text-center">
                  <p className="text-lg font-black text-slate-900">{users.length}</p>
                  <p className="text-[10px] text-slate-500 font-bold uppercase">User Directory</p>
                </div>
                <div className="bg-white p-2 rounded-xl border border-slate-200 text-center">
                  <p className="text-lg font-black text-teal-700">{placements.length}</p>
                  <p className="text-[10px] text-slate-500 font-bold uppercase">Penempatan PKL</p>
                </div>
                <div className="bg-white p-2 rounded-xl border border-slate-200 text-center">
                  <p className="text-lg font-black text-blue-700">{locations.length}</p>
                  <p className="text-[10px] text-slate-500 font-bold uppercase">Mitra Industri</p>
                </div>
                <div className="bg-white p-2 rounded-xl border border-slate-200 text-center">
                  <p className="text-lg font-black text-purple-700">{classes.length}</p>
                  <p className="text-[10px] text-slate-500 font-bold uppercase">Manajemen Kelas</p>
                </div>
              </div>
            </div>

            {/* Step by step migration */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Step 1: Export from source device */}
              <div className="p-4 bg-white border border-slate-200 rounded-2xl space-y-3">
                <div className="flex items-center gap-2 text-teal-800 font-bold">
                  <div className="w-5 h-5 rounded-full bg-teal-100 flex items-center justify-center text-xs">1</div>
                  <span>Langkah 1 (Lakukan di HP Anda)</span>
                </div>
                <p className="text-slate-600 text-[11px] leading-relaxed">
                  Karena data di HP sudah lengkap, ekspor semua data menjadi file backup JSON untuk dikirimkan ke laptop:
                </p>
                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadBackup}
                    className="w-full px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs shadow-xs transition flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download File Backup Data (JSON)</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyJson}
                    className="w-full px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-[11px] transition flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{isCopied ? 'Teks Tersalin!' : 'Atau Salin Teks JSON Data'}</span>
                  </button>
                </div>
              </div>

              {/* Step 2: Import into target device */}
              <div className="p-4 bg-white border border-slate-200 rounded-2xl space-y-3">
                <div className="flex items-center gap-2 text-blue-800 font-bold">
                  <div className="w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center text-xs">2</div>
                  <span>Langkah 2 (Lakukan di Laptop Ini)</span>
                </div>
                <p className="text-slate-600 text-[11px] leading-relaxed">
                  Unggah file backup yang Anda kirim dari HP ke laptop, atau tempel teks JSON di bawah:
                </p>

                <input
                  type="file"
                  ref={fileInputRef}
                  accept=".json"
                  onChange={handleFileUpload}
                  className="hidden"
                />

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isProcessing}
                  className="w-full px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Upload className="w-4 h-4" />
                  <span>{isProcessing ? 'Mengimpor...' : 'Pilih File Backup JSON dari Laptop'}</span>
                </button>

                <div className="space-y-1.5">
                  <textarea
                    rows={2}
                    value={jsonInput}
                    onChange={(e) => setJsonInput(e.target.value)}
                    placeholder="Atau tempel teks JSON backup di sini..."
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl font-mono text-[10px] text-slate-800"
                  />
                  {jsonInput.trim() && (
                    <button
                      type="button"
                      onClick={handleApplyJsonInput}
                      disabled={isProcessing}
                      className="w-full px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs"
                    >
                      Terapkan Teks JSON
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: PANDUAN AKUN & ROLE (RBAC) */}
        {activeTab === 'ACCOUNTS_RBAC' && (
          <div className="space-y-3">
            <div className="p-3 bg-purple-50 border border-purple-200 rounded-2xl text-purple-900">
              <p className="font-bold text-xs flex items-center gap-1.5">
                <Info className="w-4 h-4 text-purple-600" />
                <span>Mengapa Hasilnya Berbeda Saat Membuka dengan Akun Lain?</span>
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-purple-800">
                Aplikasi ini menerapkan <strong>Role-Based Access Control (RBAC)</strong>. Setiap peran memiliki filter privasi dan hak akses yang berbeda sesuai tugasnya:
              </p>
            </div>

            <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl bg-white overflow-hidden">
              <div className="p-3 flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-slate-900 text-teal-300 font-bold flex items-center justify-center shrink-0">
                  SA
                </div>
                <div>
                  <p className="font-bold text-slate-900">
                    Super Administrator (<span className="text-teal-700 font-mono">superadmin</span> atau <span className="text-teal-700 font-mono">richieseptaaji@gmail.com</span>)
                  </p>
                  <p className="text-slate-600 text-[11px] mt-0.5">
                    Melihat <strong>SEMUA</strong> menu, seluruh data User Directory ({users.length} pengguna), seluruh Placements Engine ({placements.length} penempatan), dan seluruh data sekolah.
                  </p>
                </div>
              </div>

              <div className="p-3 flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 font-bold flex items-center justify-center shrink-0">
                  GR
                </div>
                <div>
                  <p className="font-bold text-slate-900">Guru Pembimbing (Teacher)</p>
                  <p className="text-slate-600 text-[11px] mt-0.5">
                    <strong>HANYA</strong> menampilkan penempatan siswa yang ditugaskan khusus kepadanya sebagai pembimbing. Menu User Directory & Placements Engine tidak ditampilkan untuk privasi institusi.
                  </p>
                </div>
              </div>

              <div className="p-3 flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 font-bold flex items-center justify-center shrink-0">
                  DU
                </div>
                <div>
                  <p className="font-bold text-slate-900">Instruktur Industri (Host Supervisor DUDI)</p>
                  <p className="text-slate-600 text-[11px] mt-0.5">
                    <strong>HANYA</strong> menampilkan siswa magang yang ditempatkan di perusahaannya sendiri.
                  </p>
                </div>
              </div>

              <div className="p-3 flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-700 font-bold flex items-center justify-center shrink-0">
                  SW
                </div>
                <div>
                  <p className="font-bold text-slate-900">Siswa (Student)</p>
                  <p className="text-slate-600 text-[11px] mt-0.5">
                    <strong>HANYA</strong> menampilkan penempatan, presensi, logbook, dan tugas miliknya pribadi.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-[11px] text-slate-600">
              <p className="font-bold text-slate-800">Tips:</p>
              <p>
                Untuk melihat seluruh User Directory dan Placements Engine di laptop, pastikan Anda masuk menggunakan akun <strong>Super Administrator</strong> (Username: <code className="font-bold text-slate-900">superadmin</code> atau Email: <code className="font-bold text-slate-900">richieseptaaji@gmail.com</code>).
              </p>
            </div>
          </div>
        )}

        {/* TAB 3: KIRIM DATA KE CLOUD */}
        {activeTab === 'CLOUD_PUSH' && (
          <div className="space-y-3">
            <div className="p-3 bg-indigo-50 border border-indigo-200 rounded-2xl text-indigo-900">
              <p className="font-bold text-xs flex items-center gap-1.5">
                <Database className="w-4 h-4 text-indigo-600" />
                <span>Unggah Ulang Data Lokal ke Firestore Cloud</span>
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-indigo-800">
                Jika kuota Firestore harian sudah direset atau di-upgrade, Anda dapat mengunggah seluruh data lokal saat ini ({users.length} users, {placements.length} placements, {locations.length} lokasi) ke database cloud dalam 1 kali klik.
              </p>
            </div>

            <button
              type="button"
              onClick={handleManualPushToCloud}
              disabled={isProcessing}
              className="w-full px-4 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-xs transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${isProcessing ? 'animate-spin' : ''}`} />
              <span>{isProcessing ? 'Sedang Mengunggah ke Cloud...' : 'Unggah Semua Data Lokal ke Firestore Cloud'}</span>
            </button>
          </div>
        )}

        {/* Footer */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
          <span className="text-[11px] text-slate-400">
            Platform Multi-Device Realtime Sync v3.0
          </span>
          <button
            type="button"
            onClick={() => setIsSyncModalOpen(false)}
            className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-50 transition cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </Modal>
  );
};
