import React, { useState } from 'react';
import { Award, Star, Plus, Send, CheckCircle2, User } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Modal } from '../common/Modal';

export const HostEvaluationView: React.FC = () => {
  const { currentUser, placements, evaluations, submitEvaluation } = useApp();

  const myPlacements = placements.filter(
    (p) => p.host_supervisor_id === currentUser.id || p.host_id === currentUser.hostId
  );
  const myInternIds = myPlacements.map((p) => p.student_id);

  const myEvals = evaluations.filter((e) => myInternIds.includes(e.student_id));

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState(myPlacements[0]?.student_id || '');
  const [weekNumber, setWeekNumber] = useState(1);
  const [startDate, setStartDate] = useState('2026-08-18');
  const [endDate, setEndDate] = useState('2026-08-22');

  const [ratings, setRatings] = useState({
    attendance: 5,
    professionalism: 5,
    communication: 4,
    initiative: 4,
    teamwork: 5,
    task_completion: 4,
  });
  const [comments, setComments] = useState('');

  const criteriaLabels: Record<string, string> = {
    attendance: 'Attendance & Punctuality',
    professionalism: 'Workplace Professionalism & Demeanor',
    communication: 'Communication & Active Listening',
    initiative: 'Initiative & Problem-Solving',
    teamwork: 'Collaboration & Team Dynamics',
    task_completion: 'Technical Task Completion & Accuracy',
  };

  const handleOpenNewEval = () => {
    setSelectedStudentId(myPlacements[0]?.student_id || '');
    setWeekNumber(myEvals.length + 1);
    setComments('');
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const student = myPlacements.find((p) => p.student_id === selectedStudentId);
    if (!student) return;

    submitEvaluation({
      student_id: student.student_id,
      student_name: student.student_name,
      placement_id: student.placement_id,
      supervisor_id: currentUser.id,
      supervisor_name: currentUser.name,
      week_number: weekNumber,
      start_date: startDate,
      end_date: endDate,
      ratings,
      comments,
    });

    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight">Weekly Intern Evaluations</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Submit 6-point competency evaluations and qualitative performance assessments.
          </p>
        </div>

        <button
          onClick={handleOpenNewEval}
          disabled={myPlacements.length === 0}
          className="px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 disabled:opacity-50 text-white text-xs font-bold shadow-xs transition flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>Submit Weekly Evaluation</span>
        </button>
      </div>

      {myEvals.length > 0 ? (
        <div className="grid grid-cols-1 gap-4">
          {myEvals.map((ev) => (
            <div
              key={ev.evaluation_id}
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-2xl bg-amber-50 text-amber-700">
                    <Award className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-slate-900">
                      {ev.student_name} • Week {ev.week_number} Review
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Period: {ev.start_date} to {ev.end_date}
                    </p>
                  </div>
                </div>

                <div className="flex items-baseline gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-50 text-amber-900 border border-amber-200">
                  <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                  <span className="text-base font-black">{ev.overall_average.toFixed(2)}</span>
                  <span className="text-xs font-semibold opacity-75">/ 5.0</span>
                </div>
              </div>

              {/* Ratings */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {Object.entries(ev.ratings).map(([crit, val]) => (
                  <div key={crit} className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                    <p className="text-[11px] font-bold text-slate-600 truncate">{criteriaLabels[crit] || crit}</p>
                    <p className="font-bold text-slate-900 mt-0.5">{val} / 5 Stars</p>
                  </div>
                ))}
              </div>

              {ev.comments && (
                <div className="p-3 rounded-xl bg-teal-50 border border-teal-200 text-xs text-teal-900">
                  <span className="font-bold">Supervisor Assessment Notes: </span>
                  <span>{ev.comments}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 text-slate-400 space-y-3">
          <Award className="w-12 h-12 mx-auto opacity-40 text-slate-300" />
          <h4 className="font-bold text-slate-700 text-sm">No Weekly Evaluations Submitted Yet</h4>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Click "+ Submit Weekly Evaluation" to record performance ratings for your interns.
          </p>
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <Modal
          isOpen={true}
          onClose={() => setIsModalOpen(false)}
          title="Submit Weekly Intern Evaluation"
          subtitle="Score 6 performance competencies on a 1-5 scale"
          maxWidth="xl"
        >
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Select Intern *</label>
                <select
                  value={selectedStudentId}
                  onChange={(e) => setSelectedStudentId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900"
                >
                  {myPlacements.map((p) => (
                    <option key={p.student_id} value={p.student_id}>
                      {p.student_name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Week Number *</label>
                <input
                  type="number"
                  min="1"
                  max="52"
                  value={weekNumber}
                  onChange={(e) => setWeekNumber(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">End Date *</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
            </div>

            {/* 6 Competencies */}
            <div className="space-y-3 pt-2">
              <h5 className="font-bold text-slate-800 uppercase tracking-wider text-[11px]">
                Competency Scoring (1 = Poor, 5 = Outstanding)
              </h5>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {Object.entries(criteriaLabels).map(([key, label]) => (
                  <div key={key} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                    <div className="flex justify-between font-bold text-slate-800">
                      <span>{label}</span>
                      <span className="text-teal-700 font-extrabold">{ratings[key as keyof typeof ratings]}/5</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="5"
                      step="1"
                      value={ratings[key as keyof typeof ratings] ?? 5}
                      onChange={(e) =>
                        setRatings((prev) => ({ ...prev, [key]: Number(e.target.value) }))
                      }
                      className="w-full accent-teal-600"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Qualitative Feedback & Mentorship Remarks *</label>
              <textarea
                required
                rows={3}
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                placeholder="Key strengths, areas for technical development, workplace contributions..."
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-teal-500/20"
              />
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold shadow-xs transition"
              >
                Submit Evaluation
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
