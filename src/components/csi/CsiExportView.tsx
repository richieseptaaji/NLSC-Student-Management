import React from 'react';
import { Download, FileSpreadsheet, FileText, Database } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { exportMultiSheetAuditReport, exportToCSV } from '../../utils/export';

export const CsiExportView: React.FC = () => {
  const { placements, attendance, incidents, visitAssignments, dailyActivities, programs, users } = useApp();

  const handleExportFullAudit = () => {
    exportMultiSheetAuditReport({
      placements,
      attendance,
      incidents,
      visitAssignments,
      dailyActivities,
      programs,
      users,
    });
  };

  const handleExportIncidentsCSV = () => {
    const csvData = incidents.map((i) => ({
      'Incident ID': i.incident_id,
      'Date': i.date,
      'Severity': i.severity,
      'Type': i.type,
      'Status': i.status,
      'Reporter': `${i.reporter_name} (${i.reporter_role})`,
      'Student': i.student_name || '',
      'Host': i.host_name || '',
      'Title': i.title,
      'Description': i.description,
      'Handler': i.assigned_handler_name || '',
      'Resolution Notes': i.resolution_notes || '',
    }));
    exportToCSV(csvData, 'CSI_Incident_Log');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-black text-slate-900 tracking-tight">CSI Data Export Portal</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Generate comprehensive multi-sheet Excel workbooks and CSV extracts for compliance audits.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Full Workbook */}
        <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-4 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="p-3 rounded-xl bg-teal-50 text-teal-700 w-fit">
              <Database className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-sm text-slate-900">Comprehensive Multi-Sheet Master Workbook</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Consolidated Excel file with dedicated sheets for Placements, Attendance Ledger, Incidents, Workplace Visits, and Daily Logbooks.
            </p>
          </div>

          <button
            onClick={handleExportFullAudit}
            className="w-full py-3 bg-teal-700 hover:bg-teal-800 text-white font-bold rounded-xl text-xs shadow-xs transition flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>Generate Master Audit Workbook (.xlsx)</span>
          </button>
        </div>

        {/* Incident CSV */}
        <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-4 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="p-3 rounded-xl bg-rose-50 text-rose-700 w-fit">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-sm text-slate-900">Safety & Incident Command Log</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Complete history of reported hazards, emergency triage logs, escalation records, and resolution summaries.
            </p>
          </div>

          <button
            onClick={handleExportIncidentsCSV}
            className="w-full py-3 bg-rose-700 hover:bg-rose-800 text-white font-bold rounded-xl text-xs shadow-xs transition flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>Export Incident Log (.csv)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
