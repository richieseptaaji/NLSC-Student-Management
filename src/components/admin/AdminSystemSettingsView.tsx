import React, { useState } from 'react';
import { Settings, Save, Check, ShieldAlert, Sliders, Clock, MapPin, HardDrive, RefreshCw } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getCurrentCoordinates } from '../../utils/geo';

export const AdminSystemSettingsView: React.FC = () => {
  const { systemSettings, updateSystemSettings, resetAllDataToDefaults, branding } = useApp();

  const [schoolName, setSchoolName] = useState(systemSettings?.school_name || branding?.school_name || 'Kampus Utama SMK');
  const [defaultRadius, setDefaultRadius] = useState(systemSettings?.default_radius_meters ?? 1000);
  const [maxUploadSize, setMaxUploadSize] = useState(systemSettings?.max_upload_size_mb ?? 15);
  const [lateThreshold, setLateThreshold] = useState(systemSettings?.late_threshold_minutes ?? 30);
  const [sessionTimeout, setSessionTimeout] = useState(systemSettings?.session_timeout_minutes ?? 120);
  const [academicYear, setAcademicYear] = useState(systemSettings?.academic_year || '2026/2027');
  const [timezone, setTimezone] = useState(systemSettings?.timezone || 'America/New_York (UTC-4)');
  const [schoolLatitude, setSchoolLatitude] = useState(systemSettings?.school_latitude ?? -6.2088);
  const [schoolLongitude, setSchoolLongitude] = useState(systemSettings?.school_longitude ?? 106.8456);
  const [schoolRadius, setSchoolRadius] = useState(systemSettings?.school_radius_meters ?? 500);
  const [schoolAddress, setSchoolAddress] = useState(systemSettings?.school_address || '100 Academy Blvd, Central Campus');
  const [antiSpoofingAccuracy, setAntiSpoofingAccuracy] = useState(
    systemSettings?.anti_spoofing_warning_accuracy_meters ?? 50
  );

  const [savedSuccess, setSavedSuccess] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  React.useEffect(() => {
    if (systemSettings) {
      setSchoolName(systemSettings.school_name || branding?.school_name || 'Kampus Utama SMK');
      setDefaultRadius(systemSettings.default_radius_meters ?? 1000);
      setMaxUploadSize(systemSettings.max_upload_size_mb ?? 15);
      setLateThreshold(systemSettings.late_threshold_minutes ?? 30);
      setSessionTimeout(systemSettings.session_timeout_minutes ?? 120);
      setAcademicYear(systemSettings.academic_year || '2026/2027');
      setTimezone(systemSettings.timezone || 'America/New_York (UTC-4)');
      setSchoolLatitude(systemSettings.school_latitude ?? -6.2088);
      setSchoolLongitude(systemSettings.school_longitude ?? 106.8456);
      setSchoolRadius(systemSettings.school_radius_meters ?? 500);
      setSchoolAddress(systemSettings.school_address || '100 Academy Blvd, Central Campus');
      setAntiSpoofingAccuracy(systemSettings.anti_spoofing_warning_accuracy_meters ?? 50);
    }
  }, [systemSettings, branding]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSystemSettings({
      school_name: schoolName,
      default_radius_meters: Number(defaultRadius),
      max_upload_size_mb: Number(maxUploadSize),
      late_threshold_minutes: Number(lateThreshold),
      session_timeout_minutes: Number(sessionTimeout),
      academic_year: academicYear,
      timezone: timezone,
      school_latitude: Number(schoolLatitude),
      school_longitude: Number(schoolLongitude),
      school_radius_meters: Number(schoolRadius),
      school_address: schoolAddress,
      anti_spoofing_warning_accuracy_meters: Number(antiSpoofingAccuracy),
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
          <Settings className="w-5 h-5 text-slate-700" />
          <span>System & Operational Settings</span>
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Konfigurasi parameter global seperti geofencing default, toleransi keterlambatan, kuota upload, dan keamanan absensi.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-6">
        <form onSubmit={handleSave} className="space-y-6 text-xs">
          
          {/* General Term Settings */}
          <div>
            <h3 className="font-bold text-sm text-slate-900 mb-3 flex items-center gap-2">
              <Sliders className="w-4 h-4 text-teal-600" />
              <span>Tahun Ajaran & Zona Waktu</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Tahun Ajaran Aktif *</label>
                <input
                  type="text"
                  required
                  value={academicYear}
                  onChange={(e) => setAcademicYear(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-900"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Zona Waktu Server / Sekolah *</label>
                <select
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-900 cursor-pointer"
                >
                  <option value="Asia/Jakarta (WIB UTC+7)">Asia/Jakarta (WIB UTC+7)</option>
                  <option value="Asia/Makassar (WITA UTC+8)">Asia/Makassar (WITA UTC+8)</option>
                  <option value="Asia/Jayapura (WIT UTC+9)">Asia/Jayapura (WIT UTC+9)</option>
                  <option value="America/New_York (UTC-4)">America/New_York (UTC-4)</option>
                  <option value="Europe/London (UTC+0)">Europe/London (UTC+0)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Attendance & Geofencing Parameters */}
          <div className="pt-4 border-t border-slate-100">
            <h3 className="font-bold text-sm text-slate-900 mb-3 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-teal-600" />
              <span>Geofencing & Kebijakan Presensi</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Radius Default Program (Meter)</label>
                <input
                  type="number"
                  min="50"
                  max="10000"
                  value={defaultRadius}
                  onChange={(e) => setDefaultRadius(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono"
                />
                <span className="text-[10px] text-slate-400">Default radius untuk mitra DUDI baru</span>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Toleransi Terlambat (Menit)</label>
                <input
                  type="number"
                  min="0"
                  max="120"
                  value={lateThreshold}
                  onChange={(e) => setLateThreshold(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono"
                />
                <span className="text-[10px] text-slate-400">Lewat dari ini terhitung status 'LATE'</span>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Ambang Akurasi GPS (Anti-Spoof)</label>
                <input
                  type="number"
                  min="10"
                  max="500"
                  value={antiSpoofingAccuracy}
                  onChange={(e) => setAntiSpoofingAccuracy(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono"
                />
                <span className="text-[10px] text-slate-400">Peringatan bila deviasi sinyal melebihi ambang</span>
              </div>
            </div>
          </div>

          {/* Main Campus Name, Coordinates & Geofencing */}
          <div className="pt-4 border-t border-slate-100">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
              <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                <Clock className="w-4 h-4 text-teal-600" />
                <span>Kampus Utama Sekolah & Titik Geofencing</span>
              </h3>
              <button
                type="button"
                onClick={async () => {
                  try {
                    const coords = await getCurrentCoordinates();
                    setSchoolLatitude(Number(coords.latitude.toFixed(6)));
                    setSchoolLongitude(Number(coords.longitude.toFixed(6)));
                  } catch (err: any) {
                    alert(err.message || 'Gagal mendeteksi lokasi GPS');
                  }
                }}
                className="text-[11px] px-3 py-1.5 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 font-bold flex items-center gap-1.5 transition self-start sm:self-auto"
              >
                <MapPin className="w-3.5 h-3.5 text-teal-700" />
                <span>Ambil GPS Lokasi Saya Saat Ini</span>
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Nama Kampus Utama / Sekolah (Tampil Saat Presensi Harian) *
                </label>
                <input
                  type="text"
                  required
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                  placeholder="e.g. SMK Negeri 1 Jakarta / Kampus Utama SMK"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900"
                />
                <span className="text-[10px] text-slate-500">
                  Nama ini langsung muncul saat siswa melakukan Presensi Harian Sekolah.
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Latitude Kampus</label>
                  <input
                    type="number"
                    step="any"
                    value={schoolLatitude}
                    onChange={(e) => setSchoolLatitude(Number(e.target.value))}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Longitude Kampus</label>
                  <input
                    type="number"
                    step="any"
                    value={schoolLongitude}
                    onChange={(e) => setSchoolLongitude(Number(e.target.value))}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Radius Kampus (Meter)</label>
                  <input
                    type="number"
                    value={schoolRadius}
                    onChange={(e) => setSchoolRadius(Number(e.target.value))}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Alamat Kampus Utama</label>
                <input
                  type="text"
                  value={schoolAddress}
                  onChange={(e) => setSchoolAddress(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
                />
              </div>
            </div>
          </div>

          {/* Storage & Limits */}
          <div className="pt-4 border-t border-slate-100">
            <h3 className="font-bold text-sm text-slate-900 mb-3 flex items-center gap-2">
              <HardDrive className="w-4 h-4 text-teal-600" />
              <span>Batas Unggah & File Storage</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Maksimal Ukuran File Unggahan (MB)</label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={maxUploadSize}
                  onChange={(e) => setMaxUploadSize(Number(e.target.value))}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Session Timeout (Menit)</label>
                <input
                  type="number"
                  min="15"
                  max="720"
                  value={sessionTimeout}
                  onChange={(e) => setSessionTimeout(Number(e.target.value))}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono"
                />
              </div>
            </div>
          </div>

          {/* Save Button */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-100">
            {savedSuccess ? (
              <span className="text-xs text-emerald-700 font-bold flex items-center gap-1.5">
                <Check className="w-4 h-4" />
                <span>Pengaturan sistem berhasil disimpan!</span>
              </span>
            ) : <div />}

            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-xs transition flex items-center gap-2 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Simpan Pengaturan Sistem</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
