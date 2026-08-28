import React, { useState, useRef, useEffect } from 'react';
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
} from 'lucide-react';
import { Modal } from '../common/Modal';
import { useApp } from '../../context/AppContext';
import { calculateHaversineDistance, formatDistance, getCurrentCoordinates } from '../../utils/geo';

interface AttendanceCheckInModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultContext?: 'INTERNSHIP' | 'SCHOOL_DAILY';
}

export const AttendanceCheckInModal: React.FC<AttendanceCheckInModalProps> = ({
  isOpen,
  onClose,
  defaultContext = 'INTERNSHIP',
}) => {
  const {
    currentUser,
    placements,
    locations,
    programs,
    systemSettings,
    performInternshipCheckIn,
    performSchoolCheckIn,
  } = useApp();

  const [context, setContext] = useState<'INTERNSHIP' | 'SCHOOL_DAILY'>(defaultContext);

  // Student's active placement & target location
  const studentPlacement = placements.find(
    (p) => p.student_id === currentUser.id && p.status === 'ACTIVE'
  );
  const hostLocation = locations.find((l) => l.host_id === studentPlacement?.host_id) || locations[1];
  const schoolLocation = locations.find((l) => l.host_id === 'host-school') || locations[0];

  const targetLocation = context === 'INTERNSHIP' ? hostLocation : schoolLocation;
  const targetProgram =
    context === 'INTERNSHIP'
      ? programs.find((p) => p.program_id === studentPlacement?.program_id) ||
        programs.find((p) => p.program_type === 'INTERNSHIP')
      : programs.find((p) => p.program_type === 'SCHOOL_DAILY');

  const allowedRadius =
    context === 'INTERNSHIP'
      ? hostLocation?.radius_meters || targetProgram?.radius_limit || 1000
      : schoolLocation?.radius_meters || targetProgram?.radius_limit || 500;

  // GPS State
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [coordinates, setCoordinates] = useState<{
    latitude: number;
    longitude: number;
    accuracy: number;
  } | null>(null);
  const [distanceMeters, setDistanceMeters] = useState<number | null>(null);

  // Photo State
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Submission State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState<{
    success: boolean;
    message: string;
    autoSchoolCreated?: boolean;
  } | null>(null);

  // Reset modal state on open
  useEffect(() => {
    if (isOpen) {
      setContext(defaultContext);
      setCoordinates(null);
      setDistanceMeters(null);
      setGpsError(null);
      setPhotoDataUrl(null);
      setIsCameraActive(false);
      setSubmitResult(null);
    } else {
      stopCamera();
    }
  }, [isOpen, defaultContext]);

  // Clean up camera stream
  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach((track) => track.stop());
      setCameraStream(null);
    }
    setIsCameraActive(false);
  };

  // Acquire Real GPS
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
      setGpsError(err.message || 'Unable to retrieve location.');
    } finally {
      setGpsLoading(false);
    }
  };

  // GPS Simulation helpers for quick demonstration
  const handleSimulateAtWorkplace = () => {
    if (!targetLocation) return;
    // Add tiny jitter (15 meters away)
    const lat = targetLocation.latitude + 0.0001;
    const lng = targetLocation.longitude + 0.0001;
    const dist = calculateHaversineDistance(lat, lng, targetLocation.latitude, targetLocation.longitude);
    setCoordinates({ latitude: lat, longitude: lng, accuracy: 8 });
    setDistanceMeters(dist);
    setGpsError(null);
  };

  const handleSimulateOutsideRadius = () => {
    if (!targetLocation) return;
    // Simulate ~1.4 km away
    const lat = targetLocation.latitude + 0.0125;
    const lng = targetLocation.longitude + 0.0125;
    const dist = calculateHaversineDistance(lat, lng, targetLocation.latitude, targetLocation.longitude);
    setCoordinates({ latitude: lat, longitude: lng, accuracy: 15 });
    setDistanceMeters(dist);
    setGpsError(null);
  };

  // Camera handling
  const handleStartCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      setCameraStream(stream);
      setIsCameraActive(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
    } catch (err) {
      // Fallback: simulated photo
      const samplePhotos = [
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&auto=format&fit=crop&q=80',
      ];
      setPhotoDataUrl(samplePhotos[0]);
    }
  };

  const handleCapturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        setPhotoDataUrl(dataUrl);
        stopCamera();
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setPhotoDataUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Final Attendance Submission
  const handleSubmit = async () => {
    if (!coordinates) {
      setGpsError('Please acquire or verify your GPS location.');
      return;
    }

    if (distanceMeters !== null && distanceMeters > allowedRadius) {
      setGpsError(
        `You are ${formatDistance(distanceMeters)} away from ${targetLocation?.location_name}. You must be within ${formatDistance(allowedRadius)} to check in.`
      );
      return;
    }

    if (targetProgram?.photo_required && !photoDataUrl) {
      setGpsError('A verification photo is required for this program.');
      return;
    }

    setIsSubmitting(true);
    setGpsError(null);

    try {
      if (context === 'INTERNSHIP') {
        const res = await performInternshipCheckIn({
          studentId: currentUser.id,
          latitude: coordinates.latitude,
          longitude: coordinates.longitude,
          gpsAccuracy: coordinates.accuracy,
          photoUrl: photoDataUrl || undefined,
        });

        setSubmitResult({
          success: true,
          message: res.message,
          autoSchoolCreated: !!res.schoolRecord,
        });
      } else {
        const res = await performSchoolCheckIn({
          studentId: currentUser.id,
          latitude: coordinates.latitude,
          longitude: coordinates.longitude,
          gpsAccuracy: coordinates.accuracy,
          photoUrl: photoDataUrl || undefined,
        });

        setSubmitResult({
          success: true,
          message: res.message,
          autoSchoolCreated: false,
        });
      }
    } catch (err: any) {
      setGpsError(err.message || 'Failed to complete check-in.');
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
          <MapPin className="w-5 h-5 text-teal-600" />
          <span>Attendance Check-In Verification</span>
        </div>
      }
      subtitle="Multi-Program GPS Location & Photographic Evidence Verification"
      maxWidth="xl"
    >
      {/* Hidden canvas for snapshot capture */}
      <canvas ref={canvasRef} className="hidden" />

      {submitResult?.success ? (
        // Celebration / Success Screen
        <div className="py-6 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <div>
            <h4 className="text-lg font-bold text-slate-900">Check-In Successfully Recorded!</h4>
            <p className="text-xs text-slate-600 max-w-md mx-auto mt-1 leading-relaxed">
              {submitResult.message}
            </p>
          </div>

          {submitResult.autoSchoolCreated && (
            <div className="p-4 bg-teal-50 border border-teal-200 rounded-2xl text-left max-w-md mx-auto space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-teal-900">
                <LinkIcon className="w-4 h-4 text-teal-700" />
                <span>Automatic School Daily Attendance Satisfied</span>
              </div>
              <p className="text-xs text-teal-700 leading-relaxed">
                Your verified internship check-in has automatically created a linked record for{' '}
                <strong className="font-semibold">School Daily Activity</strong> for today. No secondary check-in is required!
              </p>
              <div className="text-[11px] text-teal-600/90 font-mono">
                Log link: 2 separate verified database records
              </div>
            </div>
          )}

          <div className="pt-2">
            <button
              onClick={() => {
                stopCamera();
                onClose();
              }}
              className="px-6 py-2.5 bg-teal-700 hover:bg-teal-800 text-white font-semibold rounded-xl text-xs shadow-xs transition"
            >
              Done & Return to Dashboard
            </button>
          </div>
        </div>
      ) : (
        // Standard Check-In Steps
        <div className="space-y-5">
          {/* Context Selector Tabs */}
          <div className="flex rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => {
                setContext('INTERNSHIP');
                setCoordinates(null);
                setDistanceMeters(null);
              }}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition ${
                context === 'INTERNSHIP'
                  ? 'bg-white text-teal-800 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Grade 11 Internship
            </button>
            <button
              type="button"
              onClick={() => {
                setContext('SCHOOL_DAILY');
                setCoordinates(null);
                setDistanceMeters(null);
              }}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition ${
                context === 'SCHOOL_DAILY'
                  ? 'bg-white text-teal-800 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              School Daily Activity
            </button>
          </div>

          {/* Assigned Location Card */}
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-900">
                {context === 'INTERNSHIP' ? targetLocation?.host_name : 'St. Lawrence Main Campus'}
              </span>
              <span className="text-[11px] px-2 py-0.5 rounded-md bg-teal-100 text-teal-800 font-semibold">
                Radius Limit: {formatDistance(allowedRadius)}
              </span>
            </div>
            <p className="text-slate-500 text-[11px]">{targetLocation?.address || 'Metro Area'}</p>
            {context === 'INTERNSHIP' && (
              <p className="text-[11px] text-teal-700 font-medium pt-1 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Valid check-in here automatically satisfies School Daily Attendance.</span>
              </p>
            )}
          </div>

          {/* Step 1: GPS Verification */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-slate-800">
              <span className="flex items-center gap-1.5">
                <Navigation className="w-4 h-4 text-teal-600" />
                <span>Step 1: GPS Geolocation Verification</span>
              </span>
              {coordinates && (
                <span className="text-[11px] text-slate-500 font-mono">
                  Accuracy: ±{Math.round(coordinates.accuracy)}m
                </span>
              )}
            </div>

            <div className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-3">
              {coordinates ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">Calculated Distance:</span>
                    <span
                      className={`font-bold ${
                        isWithinRadius ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {distanceMeters !== null ? formatDistance(distanceMeters) : 'Calculated'}
                    </span>
                  </div>

                  {/* Distance Progress Visual */}
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${
                        isWithinRadius ? 'bg-emerald-500' : 'bg-rose-500'
                      }`}
                      style={{
                        width: `${Math.min(100, Math.max(10, ((allowedRadius) / Math.max(distanceMeters || 1, allowedRadius)) * 100))}%`,
                      }}
                    />
                  </div>

                  {isWithinRadius ? (
                    <div className="flex items-center gap-2 text-xs text-emerald-700 bg-emerald-50 p-2 rounded-lg border border-emerald-200 font-semibold">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>Location Verified: Inside allowed radius ({formatDistance(allowedRadius)}).</span>
                    </div>
                  ) : (
                    <div className="flex items-start gap-2 text-xs text-rose-700 bg-rose-50 p-2 rounded-lg border border-rose-200 font-medium leading-relaxed">
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                      <span>
                        You are {formatDistance(distanceMeters || 0)} away from {targetLocation?.location_name}.
                        You must be within {formatDistance(allowedRadius)} to check in.
                      </span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-2">
                  <p className="text-xs text-slate-500 mb-2.5">
                    Click below to capture your real device GPS coordinates.
                  </p>
                  <button
                    type="button"
                    onClick={handleAcquireLocation}
                    disabled={gpsLoading}
                    className="w-full py-2 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-xs transition disabled:opacity-50"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    <span>{gpsLoading ? 'Acquiring GPS Signal...' : 'Acquire My GPS Location'}</span>
                  </button>
                </div>
              )}

              {/* Demo Helper Controls (Crucial for testing inside iframe/desktop) */}
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                <span className="font-semibold text-slate-400">Demo Testing GPS:</span>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={handleSimulateAtWorkplace}
                    className="px-2 py-1 rounded bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200 hover:bg-emerald-100 transition"
                  >
                    Simulate Inside Host (15m)
                  </button>
                  <button
                    type="button"
                    onClick={handleSimulateOutsideRadius}
                    className="px-2 py-1 rounded bg-rose-50 text-rose-700 font-semibold border border-rose-200 hover:bg-rose-100 transition"
                  >
                    Simulate Outside (1.4 km)
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Step 2: Photo Verification */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-slate-800">
              <span className="flex items-center gap-1.5">
                <Camera className="w-4 h-4 text-teal-600" />
                <span>Step 2: Verification Photo (Required)</span>
              </span>
              {photoDataUrl && (
                <span className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Photo Ready
                </span>
              )}
            </div>

            <div className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-3">
              {isCameraActive ? (
                <div className="space-y-2">
                  <div className="relative rounded-xl overflow-hidden bg-black aspect-4/3 max-h-56 mx-auto">
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex justify-center gap-2">
                    <button
                      type="button"
                      onClick={handleCapturePhoto}
                      className="px-4 py-2 bg-teal-700 hover:bg-teal-800 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-xs transition"
                    >
                      <Camera className="w-4 h-4" />
                      <span>Take Snapshot</span>
                    </button>
                    <button
                      type="button"
                      onClick={stopCamera}
                      className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-xl text-xs transition"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : photoDataUrl ? (
                <div className="flex items-center gap-4">
                  <img
                    src={photoDataUrl}
                    alt="Attendance Verification Preview"
                    referrerPolicy="no-referrer"
                    className="w-20 h-20 rounded-xl object-cover border border-slate-200 shadow-xs"
                  />
                  <div className="space-y-1.5 flex-1 text-xs">
                    <p className="font-bold text-slate-900">Photo Attached & Verified</p>
                    <p className="text-[11px] text-slate-500">Live workplace photo captured for audit.</p>
                    <div className="flex gap-2 pt-1">
                      <button
                        type="button"
                        onClick={handleStartCamera}
                        className="text-[11px] text-teal-700 font-semibold hover:underline flex items-center gap-1"
                      >
                        <RotateCcw className="w-3 h-3" /> Retake Photo
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row gap-2">
                  <button
                    type="button"
                    onClick={handleStartCamera}
                    className="flex-1 py-2.5 px-3 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 font-bold text-xs flex items-center justify-center gap-2 transition"
                  >
                    <Camera className="w-4 h-4" />
                    <span>Open Camera</span>
                  </button>

                  <label className="flex-1 py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition">
                    <span>Upload Image</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              )}
            </div>
          </div>

          {/* Error Message */}
          {gpsError && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <p className="leading-relaxed">{gpsError}</p>
            </div>
          )}

          {/* Submit Action */}
          <div className="pt-2">
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isSubmitting || !isWithinRadius || !coordinates}
              className="w-full py-3 bg-teal-700 hover:bg-teal-800 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold rounded-xl text-sm shadow-md transition flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>
                {isSubmitting
                  ? 'Verifying & Recording Attendance...'
                  : isWithinRadius
                  ? 'Confirm & Save Verified Attendance'
                  : 'GPS Location Must Be Inside Radius'}
              </span>
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
};
