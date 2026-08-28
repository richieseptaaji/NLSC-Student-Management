import React, { useState } from 'react';
import { FileSpreadsheet, MessageSquare, CheckCircle2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../common/StatusBadge';
import { Modal } from '../common/Modal';
import { FinalReport } from '../../types';

export const HostFinalReportsView: React.FC = () => {
  const { currentUser, placements, finalReports, updateFinalReportSupervisorFeedback } = useApp();

  const myPlacements = placements.filter(
    (p) => p.host_supervisor_id === currentUser.id || p.host_id === currentUser.hostId
  );
  const myInternIds = myPlacements.map((p) => p.student_id);

  const myInternReports = finalReports.filter((r) => myInternIds.includes(r.student_id));

  const [selectedReport, setSelectedReport] = useState<FinalReport | null>(null);
  const [feedbackText, setFeedbackText] = useState('');

  const handleOpenReview = (report: FinalReport) => {
    setSelectedReport(report);
    setFeedbackText(report.supervisor_feedback || 'Student showed exemplary professionalism.');
  };

  const handleSubmitFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReport) return;
    updateFinalReportSupervisorFeedback(selectedReport.report_id, feedbackText);
    setSelectedReport(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-black text-slate-900 tracking-tight">Final Reports Review</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Read final internship portfolios submitted by your interns and attach your workplace assessment comments.
        </p>
      </div>

      {myInternReports.length > 0 ? (
        <div className="grid grid-cols-1 gap-4">
          {myInternReports.map((rep) => (
            <div
              key={rep.report_id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-xl bg-teal-50 text-teal-700">
                    <FileSpreadsheet className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-sm text-slate-900">{rep.report_name}</h3>
                      <StatusBadge status={rep.status} type="report" />
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Intern: <strong>{rep.student_name}</strong> • File: {rep.file_name}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => handleOpenReview(rep)}
                  className="px-4 py-2 bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs rounded-xl shadow-xs transition"
                >
                  Attach Supervisor Feedback
                </button>
              </div>

              {rep.supervisor_feedback && (
                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1">
                  <span className="font-bold text-slate-800">Your Feedback on Record:</span>
                  <p className="text-slate-600 leading-relaxed">{rep.supervisor_feedback}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <p className="text-xs text-slate-400 italic text-center py-12">
          No final reports submitted by assigned interns yet.
        </p>
      )}

      {selectedReport && (
        <Modal
          isOpen={true}
          onClose={() => setSelectedReport(null)}
          title={`Supervisor Feedback • ${selectedReport.student_name}`}
          subtitle={`Report: ${selectedReport.report_name}`}
          maxWidth="lg"
        >
          <form onSubmit={handleSubmitFeedback} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Workplace Performance & Portfolio Comments *
              </label>
              <textarea
                required
                rows={4}
                value={feedbackText}
                onChange={(e) => setFeedbackText(e.target.value)}
                placeholder="Comment on practical technical contribution, work ethic, and workplace readiness..."
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-teal-500/20 leading-relaxed"
              />
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setSelectedReport(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold shadow-xs transition"
              >
                Save Feedback
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
