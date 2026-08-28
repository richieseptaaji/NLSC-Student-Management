import React, { useState } from 'react';
import {
  FileText,
  Plus,
  Send,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Calendar,
  MessageSquare,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../common/StatusBadge';
import { Modal } from '../common/Modal';
import { DailyActivity } from '../../types';

export const StudentDailyActivitiesView: React.FC = () => {
  const { currentUser, placements, dailyActivities, submitDailyActivity } = useApp();

  const placement = placements.find(
    (p) => p.student_id === currentUser.id && p.status === 'ACTIVE'
  );

  const myActivities = dailyActivities.filter((a) => a.student_id === currentUser.id);

  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [selectedActivity, setSelectedActivity] = useState<DailyActivity | null>(null);

  // Form fields
  const [activityDate, setActivityDate] = useState(new Date().toISOString().slice(0, 10));
  const [whatDidYouDo, setWhatDidYouDo] = useState('');
  const [whatDidYouLearn, setWhatDidYouLearn] = useState('');
  const [challengeFaced, setChallengeFaced] = useState('');
  const [whatNext, setWhatNext] = useState('');
  const [evidenceName, setEvidenceName] = useState('');

  const handleOpenNewReport = () => {
    setActivityDate(new Date().toISOString().slice(0, 10));
    setWhatDidYouDo('');
    setWhatDidYouLearn('');
    setChallengeFaced('');
    setWhatNext('');
    setEvidenceName('');
    setIsSubmitModalOpen(true);
  };

  const handleResubmit = (act: DailyActivity) => {
    setActivityDate(act.date || new Date().toISOString().slice(0, 10));
    setWhatDidYouDo(act.what_did_you_do || '');
    setWhatDidYouLearn(act.what_did_you_learn || '');
    setChallengeFaced(act.challenge_faced || '');
    setWhatNext(act.what_next || '');
    setEvidenceName(act.evidence_name || '');
    setIsSubmitModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!placement) {
      alert('You have no active placement.');
      return;
    }
    if (!whatDidYouDo.trim() || !whatDidYouLearn.trim()) {
      alert('Please fill out the required daily activity fields.');
      return;
    }

    submitDailyActivity({
      student_id: currentUser.id,
      student_name: currentUser.name,
      placement_id: placement.placement_id,
      program_id: placement.program_id,
      date: activityDate,
      what_did_you_do: whatDidYouDo,
      what_did_you_learn: whatDidYouLearn,
      challenge_faced: challengeFaced,
      what_next: whatNext,
      evidence_name: evidenceName || undefined,
    });

    setIsSubmitModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight">Daily Activity Logbooks</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Document daily technical tasks, learning outcomes, and challenges for your Host Supervisor.
          </p>
        </div>

        <button
          onClick={handleOpenNewReport}
          disabled={!placement}
          className="px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 disabled:opacity-50 text-white text-xs font-bold shadow-xs transition flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>Submit Daily Activity Log</span>
        </button>
      </div>

      {/* Activity List */}
      {myActivities.length > 0 ? (
        <div className="grid grid-cols-1 gap-4">
          {myActivities.map((act) => (
            <div
              key={act.activity_id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-4 hover:border-slate-300 transition"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2.5 rounded-xl bg-teal-50 text-teal-700">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-sm text-slate-900">Activity Report • {act.date}</h3>
                      <StatusBadge status={act.status} type="activity" />
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Placement: {placement?.host_name} • Supervisor: {placement?.host_supervisor_name}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setSelectedActivity(act)}
                  className="text-xs text-teal-700 font-bold hover:underline"
                >
                  View Details
                </button>
              </div>

              {/* 4 Answers Summary */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs pt-1">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                  <p className="font-bold text-slate-700 text-[11px] uppercase tracking-wider">
                    What Did You Do Today?
                  </p>
                  <p className="text-slate-600 line-clamp-2 leading-relaxed">{act.what_did_you_do}</p>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                  <p className="font-bold text-slate-700 text-[11px] uppercase tracking-wider">
                    What Did You Learn?
                  </p>
                  <p className="text-slate-600 line-clamp-2 leading-relaxed">{act.what_did_you_learn}</p>
                </div>
              </div>

              {/* Supervisor Feedback Banner */}
              {act.supervisor_comment && (
                <div
                  className={`p-3.5 rounded-xl border text-xs flex items-start gap-2.5 ${
                    act.status === 'APPROVED'
                      ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                      : 'bg-amber-50 text-amber-900 border-amber-200'
                  }`}
                >
                  <MessageSquare className="w-4 h-4 shrink-0 mt-0.5 text-teal-600" />
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold">
                        Supervisor Feedback ({act.supervisor_name || placement?.host_supervisor_name})
                      </span>
                      <span className="text-[10px] opacity-75">
                        {act.reviewed_at ? new Date(act.reviewed_at).toLocaleDateString() : ''}
                      </span>
                    </div>
                    <p className="leading-relaxed">{act.supervisor_comment}</p>
                  </div>
                </div>
              )}

              {/* Revision Resubmit Action */}
              {act.status === 'REVISION_REQUESTED' && (
                <div className="flex justify-end pt-1">
                  <button
                    onClick={() => handleResubmit(act)}
                    className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shadow-xs transition flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Edit & Resubmit Report</span>
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 text-slate-400 space-y-3">
          <FileText className="w-10 h-10 mx-auto opacity-40 text-slate-300" />
          <h4 className="font-bold text-slate-700 text-sm">No Daily Activity Logs Submitted Yet</h4>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Click "+ Submit Daily Activity Log" to report your workplace achievements for supervisor verification.
          </p>
        </div>
      )}

      {/* Submission Modal */}
      <Modal
        isOpen={isSubmitModalOpen}
        onClose={() => setIsSubmitModalOpen(false)}
        title="Submit Daily Internship Activity"
        subtitle="Complete your structured logbook entry for supervisor review"
        maxWidth="2xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Activity Date *</label>
              <input
                type="date"
                required
                value={activityDate}
                onChange={(e) => setActivityDate(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-teal-500/20"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Host Company</label>
              <input
                type="text"
                disabled
                value={placement?.host_name || 'Assigned Host'}
                className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-xl text-xs text-slate-600 cursor-not-allowed"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              1. What did you do today? *
            </label>
            <textarea
              required
              rows={3}
              value={whatDidYouDo}
              onChange={(e) => setWhatDidYouDo(e.target.value)}
              placeholder="Describe tasks completed, tools used, client work, or team discussions..."
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-teal-500/20 leading-relaxed"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              2. What did you learn? *
            </label>
            <textarea
              required
              rows={2}
              value={whatDidYouLearn}
              onChange={(e) => setWhatDidYouLearn(e.target.value)}
              placeholder="Key skills, software techniques, industry terminology, or insights..."
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-teal-500/20 leading-relaxed"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                3. What challenge did you face?
              </label>
              <textarea
                rows={2}
                value={challengeFaced}
                onChange={(e) => setChallengeFaced(e.target.value)}
                placeholder="Technical hurdles or edge cases encountered..."
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-teal-500/20 leading-relaxed"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                4. What will you do next?
              </label>
              <textarea
                rows={2}
                value={whatNext}
                onChange={(e) => setWhatNext(e.target.value)}
                placeholder="Next planned milestones for tomorrow..."
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-teal-500/20 leading-relaxed"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Evidence / File Reference (Optional)
            </label>
            <input
              type="text"
              value={evidenceName}
              onChange={(e) => setEvidenceName(e.target.value)}
              placeholder="e.g. Figma_Wireframe_Link_v2, PR_781, Github Repo"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-hidden"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsSubmitModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs shadow-xs transition flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Submit to Supervisor</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* Detail Modal */}
      {selectedActivity && (
        <Modal
          isOpen={true}
          onClose={() => setSelectedActivity(null)}
          title={`Daily Activity Entry • ${selectedActivity.date}`}
          subtitle={`Submitted by ${selectedActivity.student_name}`}
          maxWidth="xl"
        >
          <div className="space-y-4 text-xs">
            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200">
              <span className="font-bold text-slate-700">Approval Status</span>
              <StatusBadge status={selectedActivity.status} type="activity" />
            </div>

            <div className="space-y-3">
              <div>
                <p className="font-bold text-slate-800 uppercase tracking-wider text-[11px] mb-1">
                  1. Tasks & Actions
                </p>
                <p className="text-slate-700 leading-relaxed bg-white p-3 rounded-xl border border-slate-200">
                  {selectedActivity.what_did_you_do}
                </p>
              </div>

              <div>
                <p className="font-bold text-slate-800 uppercase tracking-wider text-[11px] mb-1">
                  2. Learning & Skill Acquisitions
                </p>
                <p className="text-slate-700 leading-relaxed bg-white p-3 rounded-xl border border-slate-200">
                  {selectedActivity.what_did_you_learn}
                </p>
              </div>

              {selectedActivity.challenge_faced && (
                <div>
                  <p className="font-bold text-slate-800 uppercase tracking-wider text-[11px] mb-1">
                    3. Challenges Faced
                  </p>
                  <p className="text-slate-700 leading-relaxed bg-white p-3 rounded-xl border border-slate-200">
                    {selectedActivity.challenge_faced}
                  </p>
                </div>
              )}

              {selectedActivity.what_next && (
                <div>
                  <p className="font-bold text-slate-800 uppercase tracking-wider text-[11px] mb-1">
                    4. Next Steps
                  </p>
                  <p className="text-slate-700 leading-relaxed bg-white p-3 rounded-xl border border-slate-200">
                    {selectedActivity.what_next}
                  </p>
                </div>
              )}

              {selectedActivity.supervisor_comment && (
                <div className="p-3.5 bg-teal-50 border border-teal-200 rounded-xl text-teal-900 space-y-1">
                  <p className="font-bold">Supervisor Comment ({selectedActivity.supervisor_name})</p>
                  <p className="leading-relaxed">{selectedActivity.supervisor_comment}</p>
                </div>
              )}
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
