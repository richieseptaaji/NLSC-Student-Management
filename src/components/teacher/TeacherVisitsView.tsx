import React, { useState } from 'react';
import {
  MapPin,
  Calendar,
  CheckCircle2,
  AlertTriangle,
  Send,
  Navigation,
  FileText,
  Building2,
  Clock,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../common/StatusBadge';
import { Modal } from '../common/Modal';
import { VisitAssignment } from '../../types';
import { calculateHaversineDistance, formatDistance, getCurrentCoordinates } from '../../utils/geo';

export const TeacherVisitsView: React.FC = () => {
  const { currentUser, visitAssignments, visitReports, locations, submitTeacherVisitReport } = useApp();

  const myVisits = visitAssignments.filter((v) => v.teacher_id === currentUser.id);

  const [activeVisit, setActiveVisit] = useState<VisitAssignment | null>(null);

  // Visit submission form
  const [visitNotes, setVisitNotes] = useState('');
  const [hostFeedback, setHostFeedback] = useState('');
  const [studentProgress, setStudentProgress] = useState('Satisfactory engagement in daily tasks and technical learning.');
  const [overallCondition, setOverallCondition] = useState<'EXCELLENT' | 'GOOD' | 'SATISFACTORY' | 'NEEDS_ATTENTION' | 'CRITICAL'>('GOOD');
  const [isGpsVerifying, setIsGpsVerifying] = useState(false);
  const [verifiedGps, setVerifiedGps] = useState<{ lat: number; lng: number } | null>(null);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [distanceMeters, setDistanceMeters] = useState<number | null>(null);

  const handleOpenVisit = (visit: VisitAssignment) => {
    setActiveVisit(visit);
    const existingReport = visitReports.find((r) => r.visit_assignment_id === visit.assignment_id);
    setVisitNotes(existingReport?.notes || '');
    setHostFeedback(existingReport?.host_feedback || '');
    setStudentProgress(existingReport?.student_progress || 'Satisfactory engagement in daily tasks and technical learning.');
    setOverallCondition(existingReport?.overall_condition || 'GOOD');
    setVerifiedGps(null);
    setDistanceMeters(null);
    setGpsError(null);
  };

  const handleVerifyGPS = async () => {
    if (!activeVisit) return;
    setIsGpsVerifying(true);
    setGpsError(null);
    try {
      const coords = await getCurrentCoordinates();
      setVerifiedGps({ lat: coords.latitude, lng: coords.longitude });

      const hostLoc = locations.find((l) => l.host_id === activeVisit.host_id);
      if (hostLoc) {
        const dist = calculateHaversineDistance(
          coords.latitude,
          coords.longitude,
          hostLoc.latitude,
          hostLoc.longitude
        );
        setDistanceMeters(dist);
      }
    } catch (err: any) {
      setGpsError(err.message || 'GPS location error.');
    } finally {
      setIsGpsVerifying(false);
    }
  };

  const handleSimulateGPS = () => {
    if (!activeVisit) return;
    const hostLoc = locations.find((l) => l.host_id === activeVisit.host_id);
    if (hostLoc) {
      const lat = hostLoc.latitude + 0.0001;
      const lng = hostLoc.longitude + 0.0001;
      setVerifiedGps({ lat, lng });
      setDistanceMeters(14);
      setGpsError(null);
    }
  };

  const handleCompleteVisit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeVisit) return;
    if (!visitNotes.trim()) {
      alert('Please fill in your visit observation notes.');
      return;
    }

    submitTeacherVisitReport({
      visit_assignment_id: activeVisit.assignment_id,
      teacher_id: currentUser.id,
      teacher_name: currentUser.name,
      host_id: activeVisit.host_id,
      host_name: activeVisit.host_name,
      student_ids: activeVisit.student_ids || [],
      student_names: activeVisit.student_names || [],
      visit_date: new Date().toISOString().slice(0, 10),
      student_progress: studentProgress,
      host_feedback: hostFeedback,
      overall_condition: overallCondition,
      notes: visitNotes,
      photo_urls: [
        'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=600&auto=format&fit=crop&q=80',
      ],
    });

    setActiveVisit(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-black text-slate-900 tracking-tight">Workplace Monitoring Visits</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Execute on-site host visits, verify workplace environments, and document student progress.
        </p>
      </div>

      {/* Visits List */}
      <div className="space-y-4">
        {myVisits.length > 0 ? (
          <div className="grid grid-cols-1 gap-4">
            {myVisits.map((visit) => (
              <div
                key={visit.assignment_id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs hover:border-slate-300 transition space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="p-3 rounded-xl bg-teal-50 text-teal-700">
                      <Building2 className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-sm text-slate-900">{visit.host_name}</h3>
                        <StatusBadge status={visit.status} type="visit" />
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Assigned Students: <strong>{visit.student_names?.join(', ') || 'Interns'}</strong> • Date: {visit.visit_date || 'TBD'}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleOpenVisit(visit)}
                    className="px-4 py-2 bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs rounded-xl shadow-xs transition"
                  >
                    {visit.status === 'COMPLETED' ? 'Review / Edit Visit Report' : 'Execute & Log Visit'}
                  </button>
                </div>

                {/* Visit Summary if completed */}
                {visit.status === 'COMPLETED' && (() => {
                  const rep = visitReports.find((r) => r.visit_assignment_id === visit.assignment_id);
                  return (
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-800 uppercase tracking-wider text-[10px]">
                          Teacher Observation Notes
                        </span>
                        <span className="text-emerald-700 font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Completed {rep?.submitted_at ? new Date(rep.submitted_at).toLocaleDateString() : 'Yes'}
                        </span>
                      </div>
                      <p className="text-slate-700 leading-relaxed">{rep?.notes || 'Visit logged successfully.'}</p>
                      {rep?.host_feedback && (
                        <p className="text-[11px] text-teal-800 bg-teal-50 p-2 rounded-lg border border-teal-100 font-medium">
                          Host Feedback: "{rep.host_feedback}"
                        </p>
                      )}
                    </div>
                  );
                })()}
              </div>
            ))}
          </div>
        ) : (
          <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 text-slate-400 space-y-3">
            <MapPin className="w-12 h-12 mx-auto opacity-40 text-slate-300" />
            <h4 className="font-bold text-slate-700 text-sm">No Workplace Visits Assigned</h4>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Workplace visit quotas and assignments are scheduled by the CSI team and School Administrators.
            </p>
          </div>
        )}
      </div>

      {/* Execute Visit Modal */}
      {activeVisit && (
        <Modal
          isOpen={true}
          onClose={() => setActiveVisit(null)}
          title={`Log Workplace Visit • ${activeVisit.host_name}`}
          subtitle={`Students: ${activeVisit.student_names?.join(', ') || 'Interns'} • Assigned Teacher: ${currentUser.name}`}
          maxWidth="xl"
        >
          <form onSubmit={handleCompleteVisit} className="space-y-4 text-xs">
            {/* GPS Verification for Visit */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-800 flex items-center gap-1.5">
                  <Navigation className="w-4 h-4 text-teal-600" />
                  <span>Teacher On-Site GPS Geolocation Verification</span>
                </span>
                {verifiedGps && (
                  <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    GPS Logged
                  </span>
                )}
              </div>

              {verifiedGps ? (
                <div className="p-2.5 bg-emerald-50 rounded-lg border border-emerald-200 text-emerald-900 text-[11px] space-y-1">
                  <p className="font-bold">✓ Teacher Location Verified at Host Workplace</p>
                  {distanceMeters !== null && <p>Distance to Host Center: {formatDistance(distanceMeters)}</p>}
                </div>
              ) : (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleVerifyGPS}
                    disabled={isGpsVerifying}
                    className="flex-1 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    <span>{isGpsVerifying ? 'Checking GPS...' : 'Acquire My GPS at Host'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSimulateGPS}
                    className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs"
                  >
                    Simulate (At Host)
                  </button>
                </div>
              )}

              {gpsError && <p className="text-[11px] text-rose-600">{gpsError}</p>}
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Teacher Observation & Student Assessment Notes *
              </label>
              <textarea
                required
                rows={4}
                value={visitNotes}
                onChange={(e) => setVisitNotes(e.target.value)}
                placeholder="Describe student tasks observed, workplace safety conditions, mentor interactions..."
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-teal-500/20 leading-relaxed"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Host Supervisor Verbal Feedback / Discussion Summary
              </label>
              <textarea
                rows={2}
                value={hostFeedback}
                onChange={(e) => setHostFeedback(e.target.value)}
                placeholder="Key takeaways from conversation with the workplace supervisor..."
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-teal-500/20 leading-relaxed"
              />
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setActiveVisit(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold shadow-xs transition"
              >
                Submit Visit Report
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
