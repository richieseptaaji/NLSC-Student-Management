import * as XLSX from 'xlsx';
import {
  AttendanceRecord,
  DailyActivity,
  FinalReport,
  Incident,
  Placement,
  SupervisorEvaluation,
  TeacherVisitReport,
} from '../types';

export interface InternshipExportData {
  placements: Placement[];
  attendance: AttendanceRecord[];
  dailyActivities: DailyActivity[];
  evaluations: SupervisorEvaluation[];
  visitReports: TeacherVisitReport[];
  incidents: Incident[];
  finalReports: FinalReport[];
}

export function exportMultiSheetInternshipWorkbook(
  data: InternshipExportData,
  fileNamePrefix: string = 'Internship_Comprehensive_Report'
) {
  const wb = XLSX.utils.book_new();

  // 1. Student Summary Sheet
  const summaryRows = data.placements.map((p, idx) => {
    const studentAttendance = data.attendance.filter(
      (a) => a.student_id === p.student_id && a.attendance_context === 'INTERNSHIP'
    );
    const presentCount = studentAttendance.filter((a) => a.status === 'PRESENT').length;
    const activities = data.dailyActivities.filter((act) => act.student_id === p.student_id);
    const approvedActivities = activities.filter((act) => act.status === 'APPROVED').length;
    const finalRep = data.finalReports.find((fr) => fr.student_id === p.student_id);
    const studentIncidents = data.incidents.filter((inc) => inc.student_id === p.student_id);

    return {
      'No.': idx + 1,
      'Student Name': p.student_name,
      'Student Email': p.student_email,
      Grade: p.student_grade || 'Grade 11',
      Host: p.host_name,
      Position: p.position,
      'Host Supervisor': p.host_supervisor_name,
      'Teacher Mentor': p.teacher_mentor_name,
      Program: p.program_name,
      'Start Date': p.start_date,
      'End Date': p.end_date,
      'Internship Present Days': presentCount,
      'Daily Activities Submitted': activities.length,
      'Daily Activities Approved': approvedActivities,
      'Final Report Status': finalRep ? finalRep.status : 'NOT_SUBMITTED',
      'Final Grade': finalRep?.grade_score ?? 'N/A',
      'Open Incidents': studentIncidents.filter((i) => i.status !== 'CLOSED').length,
      'Placement Status': p.status,
    };
  });
  const wsSummary = XLSX.utils.json_to_sheet(summaryRows);
  XLSX.utils.book_append_sheet(wb, wsSummary, 'Student Summary');

  // 2. Attendance Sheet
  const attendanceRows = data.attendance.map((a, idx) => ({
    'Record #': idx + 1,
    'Attendance ID': a.attendance_id,
    'Student Name': a.student_name,
    'Context / Type': a.attendance_context,
    Program: a.program_name,
    Date: a.date,
    'Check-in Time': a.check_in_time,
    'Check-out Time': a.check_out_time || 'N/A',
    Status: a.status,
    'Distance (m)': a.distance_meters != null ? a.distance_meters : 'N/A',
    'GPS Accuracy (m)': a.gps_accuracy != null ? a.gps_accuracy : 'N/A',
    Latitude: a.latitude ?? 'N/A',
    Longitude: a.longitude ?? 'N/A',
    'Has Photo': a.photo_url ? 'Yes' : 'No',
    'Linked Source ID': a.source_attendance_id || 'N/A',
    Notes: a.notes || '',
  }));
  const wsAttendance = XLSX.utils.json_to_sheet(attendanceRows);
  XLSX.utils.book_append_sheet(wb, wsAttendance, 'Attendance');

  // 3. Daily Activities Sheet
  const activityRows = data.dailyActivities.map((act, idx) => ({
    'No.': idx + 1,
    'Student Name': act.student_name,
    Date: act.date,
    'What Did You Do': act.what_did_you_do,
    'What Did You Learn': act.what_did_you_learn,
    'Challenges Faced': act.challenge_faced,
    'Next Steps': act.what_next,
    Status: act.status,
    'Supervisor Comment': act.supervisor_comment || '',
    'Supervisor Name': act.supervisor_name || '',
    'Reviewed At': act.reviewed_at || '',
  }));
  const wsActivities = XLSX.utils.json_to_sheet(activityRows);
  XLSX.utils.book_append_sheet(wb, wsActivities, 'Daily Activities');

  // 4. Supervisor Approvals
  const approvalRows = data.dailyActivities
    .filter((act) => act.status === 'APPROVED' || act.status === 'REVISION_REQUESTED')
    .map((act, idx) => ({
      'No.': idx + 1,
      'Student Name': act.student_name,
      'Activity Date': act.date,
      Verdict: act.status,
      'Supervisor Comment': act.supervisor_comment || act.revision_reason || 'Approved',
      'Reviewed At': act.reviewed_at || act.updated_at,
    }));
  const wsApprovals = XLSX.utils.json_to_sheet(
    approvalRows.length > 0 ? approvalRows : [{ Note: 'No approvals recorded yet.' }]
  );
  XLSX.utils.book_append_sheet(wb, wsApprovals, 'Supervisor Approvals');

  // 5. Supervisor Feedback / Evaluations Sheet
  const evaluationRows = data.evaluations.map((ev, idx) => ({
    'No.': idx + 1,
    'Student Name': ev.student_name,
    'Supervisor Name': ev.supervisor_name,
    'Week #': ev.week_number,
    'Period Start': ev.start_date,
    'Period End': ev.end_date,
    'Attendance (1-5)': ev.ratings.attendance,
    'Professionalism (1-5)': ev.ratings.professionalism,
    'Communication (1-5)': ev.ratings.communication,
    'Initiative (1-5)': ev.ratings.initiative,
    'Teamwork (1-5)': ev.ratings.teamwork,
    'Task Completion (1-5)': ev.ratings.task_completion,
    'Overall Average': ev.overall_average.toFixed(2),
    Comments: ev.comments,
    'Submitted At': ev.submitted_at,
  }));
  const wsEvaluations = XLSX.utils.json_to_sheet(
    evaluationRows.length > 0 ? evaluationRows : [{ Note: 'No evaluations recorded yet.' }]
  );
  XLSX.utils.book_append_sheet(wb, wsEvaluations, 'Supervisor Feedback');

  // 6. Teacher Visits Sheet
  const visitRows = data.visitReports.map((vr, idx) => ({
    'No.': idx + 1,
    'Teacher Mentor': vr.teacher_name,
    'Host Company': vr.host_name,
    'Students Visited': (vr.student_names || []).join(', '),
    'Visit Date': vr.visit_date,
    'Student Progress': vr.student_progress,
    'Host Feedback': vr.host_feedback,
    'Overall Condition': vr.overall_condition,
    Notes: vr.notes,
    'Photos Attached': vr.photo_urls?.length || 0,
    'Submitted At': vr.submitted_at,
  }));
  const wsVisits = XLSX.utils.json_to_sheet(
    visitRows.length > 0 ? visitRows : [{ Note: 'No teacher visits recorded yet.' }]
  );
  XLSX.utils.book_append_sheet(wb, wsVisits, 'Teacher Visits');

  // 7. Incidents Sheet
  const incidentRows = data.incidents.map((inc, idx) => ({
    'No.': idx + 1,
    'Incident ID': inc.incident_id,
    Type: inc.type,
    Severity: inc.severity,
    Status: inc.status,
    Date: inc.date,
    'Student Name': inc.student_name || 'N/A',
    'Host Name': inc.host_name || 'N/A',
    'Reporter Name': inc.reporter_name,
    'Reporter Role': inc.reporter_role,
    Title: inc.title,
    Description: inc.description,
    'Assigned Handler': inc.assigned_handler_name || 'Unassigned',
    'Resolution Notes': inc.resolution_notes || 'Pending',
    'Created At': inc.created_at,
  }));
  const wsIncidents = XLSX.utils.json_to_sheet(
    incidentRows.length > 0 ? incidentRows : [{ Note: 'No incidents recorded.' }]
  );
  XLSX.utils.book_append_sheet(wb, wsIncidents, 'Incidents');

  // 8. Final Reports Sheet
  const finalReportRows = data.finalReports.map((fr, idx) => ({
    'No.': idx + 1,
    'Student Name': fr.student_name,
    'Report Title': fr.report_name,
    'File Name': fr.file_name,
    'File Size (KB)': fr.file_size_kb,
    Version: `v${fr.version}`,
    Status: fr.status,
    'Grade / Score': fr.grade_score ?? 'N/A',
    'Supervisor Feedback': fr.supervisor_feedback || 'N/A',
    'Teacher Feedback': fr.teacher_feedback || 'N/A',
    'Uploaded At': fr.uploaded_at,
  }));
  const wsFinalReports = XLSX.utils.json_to_sheet(
    finalReportRows.length > 0 ? finalReportRows : [{ Note: 'No final reports uploaded yet.' }]
  );
  XLSX.utils.book_append_sheet(wb, wsFinalReports, 'Final Reports');

  // Write and trigger download
  const dateStr = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(wb, `${fileNamePrefix}_${dateStr}.xlsx`);
}

export const exportMultiSheetAuditReport = (data: any, fileNamePrefix: string = 'Master_Audit_Report') => {
  const exportPayload: InternshipExportData = {
    placements: data.placements || [],
    attendance: data.attendance || [],
    dailyActivities: data.dailyActivities || [],
    evaluations: data.evaluations || [],
    visitReports: data.visitReports || [],
    incidents: data.incidents || [],
    finalReports: data.finalReports || [],
  };
  exportMultiSheetInternshipWorkbook(exportPayload, fileNamePrefix);
};

export const exportStudentAttendanceToExcel = (attendance: AttendanceRecord[], fileName: string = 'Attendance_Export') => {
  const wb = XLSX.utils.book_new();
  const rows = attendance.map((a, idx) => ({
    'Record #': idx + 1,
    'Attendance ID': a.attendance_id,
    'Student Name': a.student_name,
    'Context': a.attendance_context,
    'Program': a.program_name,
    'Date': a.date,
    'Check-in Time': a.check_in_time,
    'Check-out Time': a.check_out_time || 'N/A',
    'Status': a.status,
    'Distance (m)': a.distance_meters != null ? a.distance_meters : 'N/A',
    'GPS Accuracy (m)': a.gps_accuracy != null ? a.gps_accuracy : 'N/A',
    'Latitude': a.latitude ?? 'N/A',
    'Longitude': a.longitude ?? 'N/A',
    'Linked Source ID': a.source_attendance_id || 'N/A',
    'Notes': a.notes || '',
  }));
  const ws = XLSX.utils.json_to_sheet(rows);
  XLSX.utils.book_append_sheet(wb, ws, 'Attendance');
  XLSX.writeFile(wb, `${fileName}.xlsx`);
};

export function exportGenericCSV(rows: Record<string, any>[], filename: string) {
  const ws = XLSX.utils.json_to_sheet(rows);
  const csv = XLSX.utils.sheet_to_csv(ws);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export const exportToCSV = exportGenericCSV;
