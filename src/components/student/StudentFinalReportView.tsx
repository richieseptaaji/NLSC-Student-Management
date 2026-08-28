import React, { useState } from 'react';
import {
  FileSpreadsheet,
  Upload,
  CheckCircle2,
  AlertCircle,
  FileText,
  Download,
  Calendar,
  Award,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../common/StatusBadge';
import { Modal } from '../common/Modal';

export const StudentFinalReportView: React.FC = () => {
  const { currentUser, placements, finalReports, submitFinalReport } = useApp();

  const placement = placements.find(
    (p) => p.student_id === currentUser.id && p.status === 'ACTIVE'
  );

  const myReport = finalReports.find((r) => r.student_id === currentUser.id);

  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [reportTitle, setReportTitle] = useState(
    'Comprehensive Final Vocational Internship Report'
  );
  const [fileName, setFileName] = useState('');
  const [fileSizeKb, setFileSizeKb] = useState(2500);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
      setFileSizeKb(Math.round(file.size / 1024));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!placement) return;
    if (!fileName) {
      alert('Please choose a file to upload.');
      return;
    }

    submitFinalReport({
      student_id: currentUser.id,
      student_name: currentUser.name,
      placement_id: placement.placement_id,
      program_id: placement.program_id,
      report_name: reportTitle,
      file_name: fileName,
      file_url: '#',
      file_size_kb: fileSizeKb,
      version: myReport ? myReport.version + 1 : 1,
      status: 'SUBMITTED',
    });

    setIsUploadModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight">Final Internship Report</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Upload your complete internship portfolio (PDF or DOCX) for supervisor and teacher mentor grading.
          </p>
        </div>

        <button
          onClick={() => {
            setFileName('');
            setIsUploadModalOpen(true);
          }}
          disabled={!placement}
          className="px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 disabled:opacity-50 text-white text-xs font-bold shadow-xs transition flex items-center gap-2"
        >
          <Upload className="w-4 h-4" />
          <span>{myReport ? 'Upload New Revision' : 'Upload Final Report'}</span>
        </button>
      </div>

      {/* Current Report Card */}
      {myReport ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-teal-50 text-teal-700">
                <FileSpreadsheet className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-base text-slate-900">{myReport.report_name}</h3>
                  <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-100 font-mono font-bold text-slate-700">
                    v{myReport.version}.0
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-2">
                  <span>File: {myReport.file_name}</span>
                  <span>•</span>
                  <span>{(myReport.file_size_kb / 1024).toFixed(2)} MB</span>
                  <span>•</span>
                  <span>Uploaded {new Date(myReport.uploaded_at).toLocaleDateString()}</span>
                </p>
              </div>
            </div>

            <StatusBadge status={myReport.status} type="report" />
          </div>

          {/* Grading & Feedback */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-700 uppercase tracking-wider text-[11px]">
                  Academic Mentor Assessment
                </span>
                {myReport.grade_score != null && (
                  <span className="text-xs font-black px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                    Grade: {myReport.grade_score} / 100
                  </span>
                )}
              </div>
              <p className="text-slate-600 leading-relaxed">
                {myReport.teacher_feedback || 'Teacher Mentor review is currently pending.'}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
              <span className="font-bold text-slate-700 uppercase tracking-wider text-[11px]">
                Host Supervisor Review
              </span>
              <p className="text-slate-600 leading-relaxed">
                {myReport.supervisor_feedback || 'Host supervisor evaluation is on file.'}
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 text-slate-400 space-y-3">
          <FileSpreadsheet className="w-12 h-12 mx-auto opacity-40 text-slate-300" />
          <h4 className="font-bold text-slate-700 text-sm">No Final Report Uploaded Yet</h4>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Once your internship period concludes, compile your technical summary into a PDF or DOCX file and upload it here.
          </p>
        </div>
      )}

      {/* Upload Modal */}
      <Modal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        title="Upload Final Internship Portfolio"
        subtitle="Supported formats: PDF, DOCX (Max 15MB)"
        maxWidth="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Report Title *</label>
            <input
              type="text"
              required
              value={reportTitle}
              onChange={(e) => setReportTitle(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-teal-500/20"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Select Document File *</label>
            <div className="border-2 border-dashed border-slate-200 rounded-2xl p-6 text-center hover:border-teal-500 bg-slate-50/50 transition">
              <input
                type="file"
                id="reportFileInput"
                accept=".pdf,.docx,.doc"
                onChange={handleFileUpload}
                className="hidden"
              />
              <label htmlFor="reportFileInput" className="cursor-pointer space-y-2 block">
                <Upload className="w-8 h-8 mx-auto text-teal-600" />
                <p className="font-bold text-slate-700 text-xs">
                  {fileName ? `Selected: ${fileName}` : 'Click to Browse or Drag File Here'}
                </p>
                <p className="text-[11px] text-slate-400">PDF, DOCX up to 15MB</p>
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsUploadModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!fileName}
              className="px-5 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 disabled:opacity-50 text-white font-bold shadow-xs transition"
            >
              Submit Report
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
