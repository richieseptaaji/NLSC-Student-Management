import React from 'react';
import { Award, Star, Calendar, MessageSquare, CheckCircle2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const StudentFeedbackView: React.FC = () => {
  const { currentUser, evaluations } = useApp();

  const myEvals = evaluations.filter((e) => e.student_id === currentUser.id);

  const criteriaLabels: Record<string, string> = {
    attendance: 'Attendance & Punctuality',
    professionalism: 'Workplace Professionalism',
    communication: 'Communication Skills',
    initiative: 'Initiative & Proactivity',
    teamwork: 'Teamwork & Collaboration',
    task_completion: 'Task Completion & Quality',
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-black text-slate-900 tracking-tight">Supervisor Weekly Evaluations</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Performance scores and qualitative feedback submitted by your Host Supervisor.
        </p>
      </div>

      {myEvals.length > 0 ? (
        <div className="space-y-4">
          {myEvals.map((ev) => (
            <div
              key={ev.evaluation_id}
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-5"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-2xl bg-amber-50 text-amber-700">
                    <Award className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-slate-900">
                      Week {ev.week_number} Performance Review
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Period: {ev.start_date} to {ev.end_date} • Evaluated by {ev.supervisor_name}
                    </p>
                  </div>
                </div>

                <div className="flex items-baseline gap-1.5 px-4 py-2 rounded-xl bg-amber-50 text-amber-900 border border-amber-200">
                  <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                  <span className="text-lg font-black">{ev.overall_average.toFixed(2)}</span>
                  <span className="text-xs font-semibold opacity-75">/ 5.0</span>
                </div>
              </div>

              {/* 6 Criteria Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {Object.entries(ev.ratings).map(([criterion, score]) => {
                  const numericScore = Number(score);
                  return (
                    <div key={criterion} className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                      <p className="text-[11px] font-bold text-slate-600">
                        {criteriaLabels[criterion] || criterion}
                      </p>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`w-3.5 h-3.5 ${
                              star <= numericScore
                                ? 'fill-amber-400 text-amber-400'
                                : 'fill-slate-200 text-slate-200'
                            }`}
                          />
                        ))}
                        <span className="text-xs font-bold text-slate-800 ml-1.5">{numericScore}/5</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Comments */}
              {ev.comments && (
                <div className="p-4 rounded-xl bg-teal-50/70 border border-teal-200/80 text-xs text-teal-900 space-y-1">
                  <div className="flex items-center gap-1.5 font-bold">
                    <MessageSquare className="w-3.5 h-3.5 text-teal-700" />
                    <span>Supervisor Qualitative Feedback</span>
                  </div>
                  <p className="leading-relaxed">{ev.comments}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 text-slate-400 space-y-3">
          <Award className="w-12 h-12 mx-auto opacity-40 text-slate-300" />
          <h4 className="font-bold text-slate-700 text-sm">No Weekly Evaluations Recorded Yet</h4>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Your host supervisor will submit weekly evaluations assessing attendance, communication, and task completion.
          </p>
        </div>
      )}
    </div>
  );
};
