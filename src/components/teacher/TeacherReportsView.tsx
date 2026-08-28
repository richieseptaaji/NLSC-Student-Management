import React, { useState } from 'react';
import { FileText, FileSpreadsheet, CheckCircle2, Award, Download, MessageSquare } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../common/StatusBadge';
import { Modal } from '../common/Modal';
import { FinalReport } from '../../types';

export const TeacherReportsView: React.FC = () => {
  const { currentUser, placements, finalReports, dailyActivities, updateFinalReportGrade } = useApp();

  const myPlacements = placements.filter((p) => p.teacher_mentor_id === currentUser.id);
  const myStudentIds = myPlacements.map((p) => p.student_id);

  const myStudentsReports = finalReports.filter((r) => myStudentIds.includes(r.student_id));
  const myStudentsDailyLogs = dailyActivities.filter((a) => myStudentIds.includes(a.student_id));

  const [activeTab, setActiveTab] = useState<'FINAL' | 'DAILY'>('FINAL');
  const [selectedReport, setSelectedReport] = useState<FinalReport | null>(null);

  // Grade state
  const [gradeScore, setGradeScore] = useState<number>(85);
  const [teacherFeedback, setTeacherFeedback] = useState<string>('');

  const handleOpenGradeModal = (report: FinalReport) => {
    setSelectedReport(report);
    setGradeScore(report.grade_score || 85);
    setTeacherFeedback(report.teacher_feedback || '');
  };

  const handleSubmitGrade = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReport) return;

    updateFinalReportGrade(
      selectedReport.report_id,
      gradeScore,
      teacherFeedback,
      gradeScore >= 60 ? 'APPROVED' : 'REVISION_REQUESTED'
    );

    setSelectedReport(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight">Student Reports & Grading</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Evaluate final internship portfolios and review continuous daily activity logbooks.
          </p>
        </div>

        <div className="flex rounded-xl bg-slate-100 p-1">
          <button
            onClick={() => setActiveTab('FINAL')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition ${
              activeTab === 'FINAL' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            Final Reports ({myStudentsReports.length})
          </button>
          <button
            onClick={() => setActiveTab('DAILY')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition ${
              activeTab === 'DAILY' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            Daily Logs ({myStudentsDailyLogs.length})
          </button>
        </div>
      </div>

      {activeTab === 'FINAL' ? (
        /* Final Reports List */
        <div className="space-y-4">
          {myStudentsReports.length > 0 ? (
            myStudentsReports.map((rep) => (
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
                        Student: <strong>{rep.student_name}</strong> • File: {rep.file_name} (
                        {(rep.file_size_kb / 1024).toFixed(2)} MB)
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleOpenGradeModal(rep)}
                    className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-xs transition"
                  >
                    Grade & Submit Assessment
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="flex items-center justify-between font-bold text-slate-700 mb-1">
                      <span>Academic Grade</span>
                      {rep.grade_score != null && (
                        <span className="text-emerald-700">{rep.grade_score} / 100</span>
                      )}
                    </div>
                    <p className="text-slate-600 leading-relaxed">
                      {rep.teacher_feedback || 'No teacher mentor feedback recorded yet.'}
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="font-bold text-slate-700 mb-1">Supervisor Comments</div>
                    <p className="text-slate-600 leading-relaxed">
                      {rep.supervisor_feedback || 'Host supervisor comments on file.'}
                    </p>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <p className="text-xs text-slate-400 italic text-center py-8">
              No final reports submitted by assigned students yet.
            </p>
          )}
        </div>
      ) : (
        /* Daily Activity Logs */
        <div className="space-y-3">
          {myStudentsDailyLogs.map((log) => (
            <div
              key={log.activity_id}
              className="p-4 bg-white rounded-xl border border-slate-200 text-xs space-y-2"
            >
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-900">{log.student_name}</span>
                  <span className="text-slate-400 ml-2">• {log.date}</span>
                </div>
                <StatusBadge status={log.status} type="activity" />
              </div>
              <p className="text-slate-700 leading-relaxed">{log.what_did_you_do}</p>
              {log.supervisor_comment && (
                <p className="text-[11px] text-teal-800 bg-teal-50 p-2 rounded-lg border border-teal-100">
                  Supervisor Comment: "{log.supervisor_comment}"
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Grade Modal */}
      {selectedReport && (
        <Modal
          isOpen={true}
          onClose={() => setSelectedReport(null)}
          title={`Grade Final Report • ${selectedReport.student_name}`}
          subtitle={`Document: ${selectedReport.file_name} (v${selectedReport.version}.0)`}
          maxWidth="lg"
        >
          <form onSubmit={handleSubmitGrade} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Grade Score (0 - 100) *</label>
              <input
                type="number"
                min="0"
                max="100"
                required
                value={gradeScore}
                onChange={(e) => setGradeScore(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-bold"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Teacher Assessment & Feedback *</label>
              <textarea
                required
                rows={4}
                value={teacherFeedback}
                onChange={(e) => setTeacherFeedback(e.target.value)}
                placeholder="Comprehensive feedback on technical rigor, documentation structure, and learnings..."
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
                Save Grade & Feedback
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
