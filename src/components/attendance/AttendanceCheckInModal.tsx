import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  MapPin,
  Camera,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Navigation,
  Sparkles,
  Link as LinkIcon,
  ShieldCheck,
  LogOut,
  LogIn,
  Clock,
  RefreshCw,
  GraduationCap,
  Briefcase,
} from 'lucide-react';
import { Modal } from '../common/Modal';
import { useApp } from '../../context/AppContext';
import { calculateHaversineDistance, formatDistance, getCurrentCoordinates } from '../../utils/geo';

interface AttendanceCheckInModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultContext?: 'INTERNSHIP' | 'SCHOOL_DAILY';
  initialMode?: 'CHECK_IN' | 'CHECK_OUT';
}

export const AttendanceCheckInModal: React.FC<AttendanceCheckInModalProps> = ({
  isOpen,
  onClose,
  defaultContext = 'SCHOOL_DAILY',
  initialMode,
}) => {
  const {
    currentUser,
    placements,
    locations,
    programs,
    systemSettings,
    branding,
    attendance,
    performInternshipCheckIn,
    performSchoolCheckIn,
    performCheckOut,
  } = useApp();

  const [context, setContext] = useState<'INTERNSHIP' | 'SCHOOL_DAILY'>(defaultContext);
  const [mode, setMode] = useState<'CHECK_IN' | 'CHECK_OUT'>(initialMode || 'CHECK_IN');

  const todayStr = new Date().toISOString().slice(0, 10);

  // Student's active placement & target location
  const studentPlacement = placements.find(
    (p) => p.student_id === currentUser.id && p.status === 'ACTIVE'
  );
  const hostLocation = useMemo(() => {
    const found = locations.find((l) => l.host_id === studentPlacement?.host_id);
    if (found) return found;
    const fallback = locations.find((l) => l.host_id !== 'host-school') || locations[1] || locations[0];
    return {
      ...fallback,
      host_name: studentPlacement?.host_name || fallback?.host_name || 'ABC Creative Agency',
      location_name: studentPlacement?.host_name || fallback?.location_name || 'ABC Creative Agency HQ',
    };
  }, [locations, studentPlacement]);

  const schoolLocation = useMemo(() => {
    const raw = locations.find((l) => l.host_id === 'host-school') || locations[0];
    const resolvedSchoolName = systemSettings?.school_name || branding?.school_name || raw?.host_name || 'Kampus Utama SMK';
    return {
      ...raw,
      latitude: systemSettings?.school_latitude !== undefined ? Number(systemSettings.school_latitude) : (raw?.latitude ?? -6.2088),
      longitude: systemSettings?.school_longitude !== undefined ? Number(systemSettings.school_longitude) : (raw?.longitude ?? 106.8456),
      radius_meters: systemSettings?.school_radius_meters !== undefined ? Number(systemSettings.school_radius_meters) : (raw?.radius_meters ?? 500),
      address: systemSettings?.school_address || raw?.address || 'Main Campus',
      location_name: resolvedSchoolName,
      host_name: resolvedSchoolName,
    };
  }, [locations, systemSettings, branding]);

  const targetLocation = context === 'INTERNSHIP' ? hostLocation : schoolLocation;
  const targetProgram =
    context === 'INTERNSHIP'
      ? programs.find((p) => p.program_id === studentPlacement?.program_id) ||
        programs.find((p) => p.program_type === 'INTERNSHIP')
      : programs.find((p) => p.program_type === 'SCHOOL_DAILY');

  const allowedRadius =
    context === 'INTERNSHIP'
      ? hostLocation?.radius_meters || targetProgram?.radius_limit || 1000
      : schoolLocation?.radius_meters || systemSettings?.school_radius_meters || targetProgram?.radius_limit || 500;

  // Today's attendance record for current student and context
  const todayRecord = attendance.find(
    (a) => a.student_id === currentUser.id && a.attendance_context === context && a.date === todayStr
  );
  const hasCheckedInToday = Boolean(todayRecord);
  const hasCheckedOutToday = Boolean(todayRecord?.check_out_time);

  // GPS State (strictly real device GPS, no demo simulation)
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [coordinates, setCoordinates] = useState<{
    latitude: number;
    longitude: number;
    accuracy: number;
  } | null>(null);
  const [distanceMeters, setDistanceMeters] = useState<number | null>(null);

  // Camera State (camera only, no file upload)
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isVideoReady, setIsVideoReady] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [liveCameraTime, setLiveCameraTime] = useState<string>('');
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Submission State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState<{
    success: boolean;
    mode: 'CHECK_IN' | 'CHECK_OUT';
    message: string;
    autoSchoolCreated?: boolean;
    timestamp?: string;
  } | null>(null);

  // Initialize and auto-detect mode on open
  useEffect(() => {
    if (isOpen) {
      setContext(defaultContext);
      setPhotoDataUrl(null);
      setIsCameraActive(false);
      setIsVideoReady(false);
      setCameraError(null);
      setSubmitResult(null);
      setGpsError(null);

      // Determine appropriate mode
      if (initialMode) {
        setMode(initialMode);
      } else if (todayRecord && !todayRecord.check_out_time) {
        setMode('CHECK_OUT');
      } else {
        setMode('CHECK_IN');
      }

      // Auto-trigger GPS acquisition on open
      handleAcquireLocation();
    } else {
      stopCamera();
    }
  }, [isOpen, defaultContext, initialMode]);

  // Adjust mode if context changes
  useEffect(() => {
    if (!isOpen) return;
    const currentContextRecord = attendance.find(
      (a) => a.student_id === currentUser.id && a.attendance_context === context && a.date === todayStr
    );
    if (!initialMode) {
      if (currentContextRecord && !currentContextRecord.check_out_time) {
        setMode('CHECK_OUT');
      } else if (!currentContextRecord) {
        setMode('CHECK_IN');
      }
    }
    // Re-calculate distance with new target location if coordinates already acquired
    if (coordinates && targetLocation) {
      const dist = calculateHaversineDistance(
        coordinates.latitude,
        coordinates.longitude,
        targetLocation.latitude,
        targetLocation.longitude
      );
      setDistanceMeters(dist);
    }
  }, [context]);

  // Live clock ticker for the on-camera HUD
  useEffect(() => {
    if (!isCameraActive) return;
    const tick = () => {
      const now = new Date();
      setLiveCameraTime(
        `${now.toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric' })} ${now.toLocaleTimeString('id-ID')} WIB`
      );
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [isCameraActive]);

  // Dedicated effect to bind active camera stream to video element
  useEffect(() => {
    if (isCameraActive && cameraStream && videoRef.current) {
      const video = videoRef.current;
      video.srcObject = cameraStream;
      video.muted = true;
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            setIsVideoReady(true);
          })
          .catch((err) => {
            console.warn('Video auto-play handled:', err);
          });
      }
    }
  }, [cameraStream, isCameraActive]);

  // Clean up camera stream
  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach((track) => track.stop());
      setCameraStream(null);
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
    setIsVideoReady(false);
  };

  // Acquire Real GPS Geolocation
  const handleAcquireLocation = async () => {
    setGpsLoading(true);
    setGpsError(null);
    try {
      const coords = await getCurrentCoordinates();
      setCoordinates({
        latitude: coords.latitude,
        longitude: coords.longitude,
        accuracy: coords.accuracy,
      });

      if (targetLocation) {
        const dist = calculateHaversineDistance(
          coords.latitude,
          coords.longitude,
          targetLocation.latitude,
          targetLocation.longitude
        );
        setDistanceMeters(dist);
      }
    } catch (err: any) {
      setGpsError(
        err.message || 'Tidak dapat mendeteksi sinyal GPS. Pastikan izin lokasi (Geolocation) diizinkan di browser Anda.'
      );
    } finally {
      setGpsLoading(false);
    }
  };

  // Start Real Device Camera with Fallback Support
  const handleStartCamera = async () => {
    setCameraError(null);
    setIsVideoReady(false);
    // If coordinates are not acquired yet, trigger GPS acquisition in parallel
    if (!coordinates) {
      handleAcquireLocation();
    }

    try {
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: 'user',
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });
      } catch (firstErr) {
        console.warn('Ideal video constraints failed, trying basic video constraints...', firstErr);
        stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });
      }

      setCameraStream(stream);
      setIsCameraActive(true);
    } catch (err: any) {
      console.error('Camera access error:', err);
      setCameraError(
        'Kamera tidak dapat diakses (' +
          (err.name === 'NotAllowedError'
            ? 'Izin akses kamera diblokir di browser'
            : err.message || 'Perangkat kamera tidak merespons') +
          '). Mohon izinkan akses kamera di pengaturan browser Anda untuk mengambil foto bukti presensi langsung.'
      );
    }
  };

  // Capture Photo and Burn-in Permanent High-Accuracy GPS Watermark onto Canvas
  const handleCapturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;

    // Check if video is loaded and rendering frames
    if (video.videoWidth === 0 && video.readyState < 2) {
      alert('Kamera sedang mempersiapkan tampilan frame, silakan klik tombol Ambil Foto lagi dalam 1 detik.');
      return;
    }

    const w = video.videoWidth || video.clientWidth || 640;
    const h = video.videoHeight || video.clientHeight || 480;

    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 1. Draw raw video feed
    ctx.drawImage(video, 0, 0, w, h);

    // 2. Draw Permanent High-Contrast Watermark Banner at Bottom of Photo
    const bannerHeight = Math.max(96, Math.round(h * 0.25));
    const gradient = ctx.createLinearGradient(0, h - bannerHeight, 0, h);
    gradient.addColorStop(0, 'rgba(15, 23, 42, 0)');
    gradient.addColorStop(0.2, 'rgba(15, 23, 42, 0.88)');
    gradient.addColorStop(1, 'rgba(15, 23, 42, 0.98)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, h - bannerHeight, w, bannerHeight);

    // Dynamic text sizing
    const titleSize = Math.max(13, Math.round(w / 38));
    const bodySize = Math.max(10, Math.round(w / 50));

    // Watermark Line 1: Mode & Verification Header
    ctx.fillStyle = mode === 'CHECK_OUT' ? '#f59e0b' : '#10b981';
    ctx.font = `bold ${titleSize}px system-ui, -apple-system, sans-serif`;
    const modeText =
      mode === 'CHECK_OUT'
        ? '● PRESENSI PULANG (CHECK-OUT) TERVERIFIKASI'
        : '● PRESENSI MASUK (CHECK-IN) TERVERIFIKASI';
    ctx.fillText(modeText, 16, h - bannerHeight + 24);

    // Watermark Line 2: Real GPS Coordinates & Accuracy
    ctx.fillStyle = '#38bdf8';
    ctx.font = `bold ${bodySize + 1}px monospace, monospace`;
    const gpsInfo = coordinates
      ? `GPS: ${coordinates.latitude.toFixed(6)}, ${coordinates.longitude.toFixed(6)} (Akurasi: ±${Math.round(coordinates.accuracy)}m)`
      : 'GPS: Menggunakan Sinyal Lokasi Perangkat';
    ctx.fillText(gpsInfo, 16, h - bannerHeight + 46);

    // Watermark Line 3: Live Timestamp
    ctx.fillStyle = '#e2e8f0';
    ctx.font = `normal ${bodySize}px system-ui, -apple-system, sans-serif`;
    const nowTimestamp = `${new Date().toLocaleDateString('id-ID', { dateStyle: 'full' })} • ${new Date().toLocaleTimeString('id-ID')} WIB`;
    ctx.fillText(`Waktu: ${nowTimestamp}`, 16, h - bannerHeight + 66);

    // Watermark Line 4: Location & Student Information
    const locName = targetLocation?.host_name || targetLocation?.location_name || 'Lokasi Presensi';
    const distText = distanceMeters !== null ? `• Jarak: ${formatDistance(distanceMeters)}` : '';
    ctx.fillText(
      `Lokasi: ${locName} ${distText} | Siswa: ${currentUser.name}`,
      16,
      h - bannerHeight + 84
    );

    // Export burned-in image
    const finalDataUrl = canvas.toDataURL('image/jpeg', 0.92);
    setPhotoDataUrl(finalDataUrl);
    stopCamera();
  };

  // Submit Attendance (Check-In or Check-Out)
  const handleSubmit = async () => {
    if (!coordinates) {
      setGpsError('Silakan ambil koordinat GPS perangkat terlebih dahulu.');
      return;
    }

    if (distanceMeters !== null && distanceMeters > allowedRadius) {
      setGpsError(
        `Posisi Anda berjarak ${formatDistance(distanceMeters)} dari ${targetLocation?.location_name || 'lokasi presensi'}. Batas radius maksimum adalah ${formatDistance(allowedRadius)}.`
      );
      return;
    }

    if (!photoDataUrl) {
      setGpsError('Foto verifikasi wajah dengan kamera perangkat wajib diambil.');
      return;
    }

    setIsSubmitting(true);
    setGpsError(null);

    const nowTime = new Date().toTimeString().slice(0, 8);

    try {
      if (mode === 'CHECK_IN') {
        if (context === 'INTERNSHIP') {
          const res = await performInternshipCheckIn({
            studentId: currentUser.id,
            latitude: coordinates.latitude,
            longitude: coordinates.longitude,
            gpsAccuracy: coordinates.accuracy,
            photoUrl: photoDataUrl,
          });

          setSubmitResult({
            success: true,
            mode: 'CHECK_IN',
            message: res.message,
            autoSchoolCreated: !!res.schoolRecord,
            timestamp: nowTime,
          });
        } else {
          const res = await performSchoolCheckIn({
            studentId: currentUser.id,
            latitude: coordinates.latitude,
            longitude: coordinates.longitude,
            gpsAccuracy: coordinates.accuracy,
            photoUrl: photoDataUrl,
          });

          setSubmitResult({
            success: true,
            mode: 'CHECK_IN',
            message: res.message,
            autoSchoolCreated: false,
            timestamp: nowTime,
          });
        }
      } else {
        // MODE: CHECK_OUT
        if (!todayRecord) {
          throw new Error('Data check-in hari ini tidak ditemukan untuk diproses check-out.');
        }

        const res = await performCheckOut({
          attendanceId: todayRecord.attendance_id,
          latitude: coordinates.latitude,
          longitude: coordinates.longitude,
          gpsAccuracy: coordinates.accuracy,
          photoUrl: photoDataUrl,
        });

        setSubmitResult({
          success: true,
          mode: 'CHECK_OUT',
          message: res.message,
          timestamp: nowTime,
        });
      }
    } catch (err: any) {
      setGpsError(err.message || 'Gagal menyimpan presensi. Silakan coba kembali.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const isWithinRadius = distanceMeters !== null && distanceMeters <= allowedRadius;

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        stopCamera();
        onClose();
      }}
      title={
        <div className="flex items-center gap-2">
          {mode === 'CHECK_OUT' ? (
            <LogOut className="w-5 h-5 text-amber-600" />
          ) : (
            <LogIn className="w-5 h-5 text-teal-600" />
          )}
          <span>
            {mode === 'CHECK_OUT' ? 'Presensi Pulang (Check-Out)' : 'Presensi Masuk (Check-In)'}
          </span>
        </div>
      }
      subtitle="Verifikasi Lokasi GPS Akurat & Bukti Foto Kamera Asli dengan Watermark"
      maxWidth="xl"
    >
      {/* Hidden canvas for rendering image with real-time watermark */}
      <canvas ref={canvasRef} className="hidden" />

      {submitResult?.success ? (
        // Success / Celebration View
        <div className="py-6 text-center space-y-4">
          <div
            className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto ${
              submitResult.mode === 'CHECK_OUT'
                ? 'bg-amber-100 text-amber-600'
                : 'bg-emerald-100 text-emerald-600'
            }`}
          >
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <div>
            <h4 className="text-lg font-bold text-slate-900">
              {submitResult.mode === 'CHECK_OUT'
                ? 'Presensi Pulang Berhasil Dicatat!'
                : 'Presensi Masuk Berhasil Dicatat!'}
            </h4>
            <p className="text-xs text-slate-600 max-w-md mx-auto mt-1 leading-relaxed">
              {submitResult.message}
            </p>
            {submitResult.timestamp && (
              <p className="text-xs font-mono font-bold text-slate-700 mt-2">
                Pukul: {submitResult.timestamp} WIB
              </p>
            )}
          </div>

          {submitResult.autoSchoolCreated && (
            <div className="p-4 bg-teal-50 border border-teal-200 rounded-2xl text-left max-w-md mx-auto space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-teal-900">
                <LinkIcon className="w-4 h-4 text-teal-700" />
                <span>Presensi Sekolah Harian Otomatis Terpenuhi</span>
              </div>
              <p className="text-xs text-teal-700 leading-relaxed">
                Presensi magang yang terverifikasi secara otomatis membuat catatan terhubung untuk{' '}
                <strong className="font-semibold">Presensi Harian Sekolah</strong> hari ini.
              </p>
            </div>
          )}

          <div className="pt-2">
            <button
              onClick={() => {
                stopCamera();
                onClose();
              }}
              className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-xl text-xs shadow-xs transition"
            >
              Selesai & Kembali ke Portal
            </button>
          </div>
        </div>
      ) : (
        // Main Attendance Form
        <div className="space-y-5">
          {/* Mode Selector: Check-In vs Check-Out */}
          <div className="flex rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => {
                setMode('CHECK_IN');
                setGpsError(null);
              }}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition flex items-center justify-center gap-1.5 ${
                mode === 'CHECK_IN'
                  ? 'bg-white text-teal-800 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Presensi Masuk (Check-In)</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMode('CHECK_OUT');
                setGpsError(null);
              }}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition flex items-center justify-center gap-1.5 ${
                mode === 'CHECK_OUT'
                  ? 'bg-white text-amber-800 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Presensi Pulang (Check-Out)</span>
            </button>
          </div>

          {/* Context Selector: School Daily (First / Left) vs Internship (Second / Right) */}
          <div className="flex items-center justify-between text-xs px-1">
            <span className="text-slate-500 font-semibold">Pilih Program Presensi:</span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setContext('SCHOOL_DAILY');
                  setGpsError(null);
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                  context === 'SCHOOL_DAILY'
                    ? 'bg-emerald-100 text-emerald-900 border border-emerald-300 shadow-2xs'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <GraduationCap className="w-3.5 h-3.5 text-emerald-700" />
                <span>Harian Sekolah</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setContext('INTERNSHIP');
                  setGpsError(null);
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                  context === 'INTERNSHIP'
                    ? 'bg-blue-100 text-blue-900 border border-blue-300 shadow-2xs'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Briefcase className="w-3.5 h-3.5 text-blue-700" />
                <span>Prakerin / Magang</span>
              </button>
            </div>
          </div>

          {/* Status Alert for Mode Check-Out or Check-In */}
          {mode === 'CHECK_OUT' && (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-amber-900">
                <Clock className="w-4 h-4 text-amber-600" />
                <span>Mode Presensi Pulang (Check-Out)</span>
              </div>
              {hasCheckedInToday ? (
                <p className="text-amber-800 text-[11px]">
                  Anda telah Check-In hari ini pukul{' '}
                  <strong className="font-mono">{todayRecord?.check_in_time} WIB</strong>.
                  {hasCheckedOutToday && (
                    <span className="block text-emerald-700 font-semibold mt-0.5">
                      ✓ Anda sudah pernah melakukan Check-Out pada {todayRecord?.check_out_time} WIB.
                    </span>
                  )}
                </p>
              ) : (
                <p className="text-amber-700 text-[11px] font-medium">
                  Perhatian: Anda belum tercatat melakukan Check-In untuk program ini hari ini.
                </p>
              )}
            </div>
          )}

          {/* Assigned Location Card */}
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-900">
                {context === 'INTERNSHIP'
                  ? (studentPlacement?.host_name || targetLocation?.host_name || 'Mitra Industri / DUDI')
                  : (schoolLocation?.host_name || systemSettings?.school_name || branding?.school_name || 'Kampus Utama Sekolah')}
              </span>
              <span className="text-[11px] px-2 py-0.5 rounded-md bg-teal-100 text-teal-800 font-semibold">
                Batas Radius: {formatDistance(allowedRadius)}
              </span>
            </div>
            <p className="text-slate-500 text-[11px]">
              {targetLocation?.address || (context === 'SCHOOL_DAILY' ? (systemSettings?.school_address || schoolLocation?.address || 'Area Kampus Utama') : 'Area Perusahaan / DUDI')}
            </p>
            {context === 'INTERNSHIP' && mode === 'CHECK_IN' && (
              <p className="text-[11px] text-teal-700 font-medium pt-1 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Presensi magang valid otomatis memenuhi Presensi Harian Sekolah.</span>
              </p>
            )}
          </div>

          {/* Step 1: Real GPS Verification (Strictly Real Geolocation) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-slate-800">
              <span className="flex items-center gap-1.5">
                <Navigation className="w-4 h-4 text-teal-600" />
                <span>Langkah 1: Deteksi Lokasi GPS Akurat</span>
              </span>
              {coordinates && (
                <span className="text-[11px] text-emerald-700 font-mono font-semibold">
                  Akurasi: ±{Math.round(coordinates.accuracy)} meter
                </span>
              )}
            </div>

            <div className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-3">
              {coordinates ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">Jarak ke Lokasi Presensi:</span>
                    <span
                      className={`font-bold ${
                        isWithinRadius ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {distanceMeters !== null ? formatDistance(distanceMeters) : 'Menghitung...'}
                    </span>
                  </div>

                  {/* Distance Progress Visual */}
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${
                        isWithinRadius ? 'bg-emerald-500' : 'bg-rose-500'
                      }`}
                      style={{
                        width: `${Math.min(
                          100,
                          Math.max(
                            10,
                            (allowedRadius / Math.max(distanceMeters || 1, allowedRadius)) * 100
                          )
                        )}%`,
                      }}
                    />
                  </div>

                  {isWithinRadius ? (
                    <div className="flex items-center justify-between text-xs text-emerald-700 bg-emerald-50 p-2 rounded-lg border border-emerald-200 font-semibold">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                        <span>Lokasi Terverifikasi: Berada di dalam radius ({formatDistance(allowedRadius)}).</span>
                      </div>
                      <button
                        type="button"
                        onClick={handleAcquireLocation}
                        disabled={gpsLoading}
                        title="Perbarui GPS"
                        className="text-[11px] text-emerald-800 underline hover:text-emerald-950 flex items-center gap-1 shrink-0"
                      >
                        <RefreshCw className={`w-3 h-3 ${gpsLoading ? 'animate-spin' : ''}`} />
                        <span>Refresh</span>
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="flex items-start gap-2 text-xs text-rose-700 bg-rose-50 p-2 rounded-lg border border-rose-200 font-medium leading-relaxed">
                        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                        <span>
                          Anda berjarak {formatDistance(distanceMeters || 0)} dari {targetLocation?.location_name}.
                          Anda harus berada di dalam batas radius {formatDistance(allowedRadius)} untuk melanjutkan.
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={handleAcquireLocation}
                        disabled={gpsLoading}
                        className="w-full py-1.5 px-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs flex items-center justify-center gap-1.5 transition"
                      >
                        <RefreshCw className={`w-3 h-3 ${gpsLoading ? 'animate-spin' : ''}`} />
                        <span>Deteksi Ulang GPS Perangkat</span>
                      </button>
                    </div>
                  )}

                  {/* GPS Details Tag */}
                  <div className="text-[10px] text-slate-500 font-mono flex items-center justify-between pt-0.5">
                    <span>
                      Koordinat: {coordinates.latitude.toFixed(6)}, {coordinates.longitude.toFixed(6)}
                    </span>
                    <span className="text-emerald-600 font-semibold">GPS Asli Perangkat Aktif</span>
                  </div>
                </div>
              ) : (
                <div className="text-center py-2">
                  <p className="text-xs text-slate-500 mb-2.5">
                    Mengambil sinyal koordinat GPS presisi langsung dari perangkat Anda...
                  </p>
                  <button
                    type="button"
                    onClick={handleAcquireLocation}
                    disabled={gpsLoading}
                    className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-xs transition disabled:opacity-50"
                  >
                    <Navigation className={`w-3.5 h-3.5 ${gpsLoading ? 'animate-spin' : ''}`} />
                    <span>{gpsLoading ? 'Mendeteksi Sinyal GPS...' : 'Ambil Lokasi GPS Saya'}</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Step 2: Live Camera with Real-Time GPS HUD (No File Upload) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-slate-800">
              <span className="flex items-center gap-1.5">
                <Camera className="w-4 h-4 text-teal-600" />
                <span>Langkah 2: Foto Bukti Langsung Kamera (Dengan GPS)</span>
              </span>
              {photoDataUrl && (
                <span className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Foto Berwatermark Siap
                </span>
              )}
            </div>

            <div className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-3">
              {isCameraActive ? (
                <div className="space-y-3">
                  {/* Live Camera Viewfinder with GPS HUD Overlay */}
                  <div className="relative rounded-xl overflow-hidden bg-slate-950 aspect-4/3 max-h-72 mx-auto border-2 border-teal-500/50 shadow-inner">
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      onLoadedMetadata={(e) => {
                        const v = e.currentTarget;
                        v.play().catch((err) => console.warn('Autoplay warning:', err));
                      }}
                      onPlaying={() => setIsVideoReady(true)}
                      className="w-full h-full object-cover"
                    />

                    {!isVideoReady && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950 text-white gap-2 z-10">
                        <div className="w-7 h-7 border-2 border-teal-400 border-t-transparent rounded-full animate-spin" />
                        <span className="text-[11px] font-semibold text-teal-300">Menghubungkan Sensor Video...</span>
                      </div>
                    )}

                    {/* Top HUD Indicators */}
                    <div className="absolute top-2 left-2 right-2 flex items-center justify-between pointer-events-none">
                      <div className="px-2 py-1 rounded-md bg-black/60 backdrop-blur-xs text-[10px] font-bold text-white flex items-center gap-1.5 border border-white/20">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                        <span className="w-2 h-2 rounded-full bg-emerald-500 -ml-3.5" />
                        <span>KAMERA PRESENSI AKTIF</span>
                      </div>
                      <div
                        className={`px-2 py-1 rounded-md text-[10px] font-bold border ${
                          mode === 'CHECK_OUT'
                            ? 'bg-amber-950/80 text-amber-300 border-amber-500/40'
                            : 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40'
                        }`}
                      >
                        {mode === 'CHECK_OUT' ? 'CHECK-OUT (PULANG)' : 'CHECK-IN (MASUK)'}
                      </div>
                    </div>

                    {/* Bottom HUD: Live GPS and Time Overlay */}
                    <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-slate-950/95 via-slate-950/80 to-transparent p-3 pt-6 text-white pointer-events-none space-y-0.5">
                      <div className="flex items-center justify-between text-[11px] font-mono">
                        <span className="text-sky-300 font-bold flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-sky-400 shrink-0" />
                          {coordinates
                            ? `${coordinates.latitude.toFixed(6)}, ${coordinates.longitude.toFixed(6)}`
                            : 'Mendeteksi koordinat GPS...'}
                        </span>
                        {coordinates && (
                          <span className="text-emerald-400 text-[10px]">
                            ±{Math.round(coordinates.accuracy)}m
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-slate-300 flex items-center justify-between">
                        <span>{liveCameraTime || 'Memuat Waktu...'}</span>
                        <span className="text-slate-400 truncate max-w-[140px]">
                          {targetLocation?.location_name || targetLocation?.host_name}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Camera Controls */}
                  <div className="flex justify-center gap-3">
                    <button
                      type="button"
                      onClick={handleCapturePhoto}
                      className="px-6 py-2.5 bg-teal-700 hover:bg-teal-800 text-white font-bold rounded-xl text-xs flex items-center gap-2 shadow-sm transition active:scale-95"
                    >
                      <Camera className="w-4 h-4" />
                      <span>Ambil Foto Presensi (Capture)</span>
                    </button>
                    <button
                      type="button"
                      onClick={stopCamera}
                      className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl text-xs transition"
                    >
                      Batal
                    </button>
                  </div>
                </div>
              ) : photoDataUrl ? (
                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 p-2 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="relative group">
                    <img
                      src={photoDataUrl}
                      alt="Bukti Foto Presensi Berwatermark"
                      referrerPolicy="no-referrer"
                      className="w-36 h-28 rounded-xl object-cover border border-slate-300 shadow-xs"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-xl flex items-center justify-center text-white text-[10px] font-semibold pointer-events-none">
                      Watermark Aktif
                    </div>
                  </div>

                  <div className="space-y-1.5 flex-1 text-xs text-left">
                    <div className="flex items-center gap-1.5 text-emerald-700 font-bold">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Foto Kamera Asli + Watermark GPS Presisi</span>
                    </div>
                    <p className="text-[11px] text-slate-600 leading-relaxed">
                      Foto langsung dari kamera perangkat telah dibubuhi koordinat GPS, stempel waktu, dan identitas siswa secara permanen.
                    </p>
                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={handleStartCamera}
                        className="text-[11px] text-teal-700 hover:text-teal-900 font-semibold hover:underline flex items-center gap-1 transition"
                      >
                        <RotateCcw className="w-3 h-3" /> Ambil Ulang Foto Kamera
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={handleStartCamera}
                    className="w-full py-3 px-4 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 font-bold text-xs flex items-center justify-center gap-2 shadow-2xs transition"
                  >
                    <Camera className="w-4 h-4 text-teal-700" />
                    <span>Buka Kamera Presensi (Open Camera)</span>
                  </button>
                  <p className="text-[11px] text-slate-500 text-center">
                    Kamera langsung akan aktif dan secara otomatis menyematkan koordinat GPS serta stempel waktu ke dalam foto.
                  </p>
                </div>
              )}

              {cameraError && (
                <div className="p-2.5 bg-rose-50 border border-rose-200 text-rose-800 rounded-lg text-xs flex items-start gap-1.5">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
                  <p>{cameraError}</p>
                </div>
              )}
            </div>
          </div>

          {/* Validation / GPS Error Alert */}
          {gpsError && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <p className="leading-relaxed">{gpsError}</p>
            </div>
          )}

          {/* Submit Action Button */}
          <div className="pt-2">
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isSubmitting || !isWithinRadius || !coordinates || !photoDataUrl}
              className={`w-full py-3.5 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold rounded-xl text-sm shadow-md transition flex items-center justify-center gap-2 ${
                mode === 'CHECK_OUT'
                  ? 'bg-amber-600 hover:bg-amber-700'
                  : 'bg-teal-700 hover:bg-teal-800'
              }`}
            >
              <ShieldCheck className="w-5 h-5" />
              <span>
                {isSubmitting
                  ? 'Memverifikasi & Menyimpan Presensi...'
                  : !coordinates
                  ? 'Menunggu Sinyal GPS...'
                  : !isWithinRadius
                  ? 'Lokasi di Luar Batas Radius Presensi'
                  : !photoDataUrl
                  ? 'Ambil Foto Bukti Kamera Terlebih Dahulu'
                  : mode === 'CHECK_OUT'
                  ? 'Konfirmasi & Simpan Presensi Pulang (Check-Out)'
                  : 'Konfirmasi & Simpan Presensi Masuk (Check-In)'}
              </span>
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
};
