import React, { useState } from 'react';
import { CheckCircle2, RotateCcw, MessageSquare, FileText, Check, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../common/StatusBadge';
import { Modal } from '../common/Modal';
import { DailyActivity } from '../../types';

export const HostApprovalsView: React.FC = () => {
  const { currentUser, placements, dailyActivities, reviewDailyActivity } = useApp();

  const myPlacements = placements.filter(
    (p) => p.host_supervisor_id === currentUser.id || p.host_id === currentUser.hostId
  );
  const myInternIds = myPlacements.map((p) => p.student_id);

  const myInternActivities = dailyActivities.filter((a) => myInternIds.includes(a.student_id));

  const [selectedActivity, setSelectedActivity] = useState<DailyActivity | null>(null);
  const [comment, setComment] = useState('');
  const [actionType, setActionType] = useState<'APPROVE' | 'REVISE'>('APPROVE');

  const handleOpenReview = (act: DailyActivity, type: 'APPROVE' | 'REVISE') => {
    setSelectedActivity(act);
    setActionType(type);
    setComment(
      type === 'APPROVE'
        ? 'Good technical progress and diligence demonstrated.'
        : 'Please provide more details on the testing methodology.'
    );
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedActivity) return;

    reviewDailyActivity(
      selectedActivity.activity_id,
      actionType === 'APPROVE' ? 'APPROVED' : 'REVISION_REQUESTED',
      comment,
      currentUser.name
    );

    setSelectedActivity(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-black text-slate-900 tracking-tight">Daily Logbook Approvals</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Review intern daily technical achievements, verify learning outcomes, and provide direct feedback.
        </p>
      </div>

      <div className="space-y-4">
        {myInternActivities.length > 0 ? (
          <div className="grid grid-cols-1 gap-4">
            {myInternActivities.map((act) => (
              <div
                key={act.activity_id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-4 hover:border-slate-300 transition"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="p-3 rounded-xl bg-teal-50 text-teal-700">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-sm text-slate-900">{act.student_name}</h3>
                        <span className="text-slate-400 text-xs">• {act.date}</span>
                        <StatusBadge status={act.status} type="activity" />
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Log ID: {act.activity_id} {act.evidence_name && `• Evidence: ${act.evidence_name}`}
                      </p>
                    </div>
                  </div>

                  {act.status === 'SUBMITTED' && (
                    <div className="flex gap-2 self-start sm:self-auto">
                      <button
                        onClick={() => handleOpenReview(act, 'REVISE')}
                        className="px-3 py-1.5 rounded-xl border border-amber-300 bg-amber-50 text-amber-900 font-bold text-xs hover:bg-amber-100 transition flex items-center gap-1.5"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Request Revision</span>
                      </button>

                      <button
                        onClick={() => handleOpenReview(act, 'APPROVE')}
                        className="px-4 py-1.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs shadow-xs transition flex items-center gap-1.5"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Approve Daily Log</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Structured Questions */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                    <p className="font-bold text-slate-700 text-[11px] uppercase tracking-wider">
                      Tasks Completed
                    </p>
                    <p className="text-slate-700 leading-relaxed">{act.what_did_you_do}</p>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                    <p className="font-bold text-slate-700 text-[11px] uppercase tracking-wider">
                      Key Learnings
                    </p>
                    <p className="text-slate-700 leading-relaxed">{act.what_did_you_learn}</p>
                  </div>

                  {act.challenge_faced && (
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                      <p className="font-bold text-slate-700 text-[11px] uppercase tracking-wider">
                        Challenges Faced
                      </p>
                      <p className="text-slate-700 leading-relaxed">{act.challenge_faced}</p>
                    </div>
                  )}

                  {act.what_next && (
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                      <p className="font-bold text-slate-700 text-[11px] uppercase tracking-wider">
                        Next Steps
                      </p>
                      <p className="text-slate-700 leading-relaxed">{act.what_next}</p>
                    </div>
                  )}
                </div>

                {/* Supervisor Feedback Note if already reviewed */}
                {act.supervisor_comment && (
                  <div className="p-3 rounded-xl bg-teal-50 border border-teal-200 text-teal-900 text-xs space-y-0.5">
                    <p className="font-bold">Supervisor Review Remark:</p>
                    <p className="leading-relaxed">{act.supervisor_comment}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-400 italic text-center py-12">
            No daily activities submitted by assigned interns yet.
          </p>
        )}
      </div>

      {/* Review Modal */}
      {selectedActivity && (
        <Modal
          isOpen={true}
          onClose={() => setSelectedActivity(null)}
          title={
            actionType === 'APPROVE'
              ? `Approve Daily Activity • ${selectedActivity.student_name}`
              : `Request Revision • ${selectedActivity.student_name}`
          }
          subtitle={`Entry for date: ${selectedActivity.date}`}
          maxWidth="lg"
        >
          <form onSubmit={handleSubmitReview} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                {actionType === 'APPROVE' ? 'Supervisor Praise & Feedback *' : 'Revision Instructions *'}
              </label>
              <textarea
                required
                rows={4}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Enter feedback for the student intern..."
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-teal-500/20 leading-relaxed"
              />
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setSelectedActivity(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className={`px-5 py-2 rounded-xl text-white font-bold shadow-xs transition ${
                  actionType === 'APPROVE'
                    ? 'bg-teal-700 hover:bg-teal-800'
                    : 'bg-amber-600 hover:bg-amber-700'
                }`}
              >
                {actionType === 'APPROVE' ? 'Confirm Approval' : 'Send Revision Request'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
