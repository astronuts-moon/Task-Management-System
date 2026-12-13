import React from 'react';

export default function OuslClassTab({
  subjects,
  setSubjects,
  selectedSemester,
  setSelectedSemester,
  cycleSubjectStatus,
  toggleAssessment,
  addSubjectCourse,
  newCourseCode,
  setNewCourseCode,
  newCourseTitle,
  setNewCourseTitle,
  newCourseCredits,
  setNewCourseCredits,
  newCourseSemester,
  setNewCourseSemester,
  showToast,
}) {
  return (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  OUSL BSc Software Engineering — Year 2 Assessment Matrix
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Click any status badge (<span className="font-semibold text-slate-700">Pending → In Progress → Done</span>) to update. Every subject includes a mandatory <span className="font-bold text-rose-600">Final Exam</span>.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="inline-flex bg-slate-100 p-1 rounded-xl border border-slate-200/70">
                  {[1, 2].map((sem) => (
                    <button
                      key={sem}
                      onClick={() => setSelectedSemester(sem)}
                      className={`px-4 py-2 rounded-lg text-xs font-extrabold transition ${
                        selectedSemester === sem
                          ? 'bg-indigo-600 text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Semester {sem}
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => setShowAddSubjectModal(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-900 text-white hover:bg-slate-800 transition"
                >
                  <Plus className="w-4 h-4" /> Add Subject
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-9 space-y-5">
                {stats.semSubjects.map((sub) => {
                  const total = sub.enabledComponents.length;
                  const done = sub.enabledComponents.filter((k) => sub.statuses[k] === 'Done').length;
                  const pct = total === 0 ? 0 : Math.round((done / total) * 100);
                  const finalDone = sub.statuses.finalExam === 'Done';
                  const elig = calculateOuslEligibility(sub);

                  return (
                    <div
                      key={sub.id}
                      className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden"
                    >
                      <div className="p-4 sm:p-5 bg-slate-50/80 border-b border-slate-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="px-2.5 py-0.5 rounded-md text-xs font-extrabold bg-indigo-600 text-white">
                              {sub.code}
                            </span>
                            <h3 className="text-base font-bold text-slate-900">{sub.name}</h3>
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border ${
                                !elig.labGatePassed
                                  ? 'bg-rose-100 text-rose-800 border-rose-300'
                                  : elig.isOverallEligible
                                  ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                                  : 'bg-amber-100 text-amber-800 border-amber-300'
                              }`}
                            >
                              {!elig.labGatePassed
                                ? `Not Eligible (Lab ${elig.labScore} < 40)`
                                : elig.isOverallEligible
                                ? `Eligible • X = ${elig.totalX}`
                                : `Pending Marks • X = ${elig.totalX}`}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs text-slate-500">
                            <span className="flex items-center gap-1 font-medium">
                              <Calendar className="w-3.5 h-3.5 text-rose-500" />
                              Final Exam Date: <strong className="text-slate-700">{sub.examDate}</strong>
                            </span>
                            <span>•</span>
                            <span>
                              Tasks: <strong className="text-indigo-700">{done} / {total}</strong> ({pct}%)
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 self-start sm:self-center">
                          <button
                            onClick={() => setCalculatorSubjectId(sub.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700 transition shadow-2xs"
                            title="Enter CAT, OQ, MP, and Lab marks to check Final Exam Eligibility"
                          >
                            <Calculator className="w-3.5 h-3.5" />
                            Eligibility & Marks
                          </button>
                          <button
                            onClick={() => setConfiguringSubjectId(sub.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 transition"
                            title="Customize Labs, CATs, Mini Project for this subject"
                          >
                            <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-600" />
                            Tasks
                          </button>
                          <button
                            onClick={() => deleteSubject(sub.id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                            title="Remove Subject"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="px-4 sm:px-5 py-2.5 bg-white border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-bold text-slate-600">Subject Strength:</span>
                          <span className={`font-extrabold ${elig.strengthText}`}>
                            {elig.strengthPct}% ({elig.strengthLabel})
                          </span>
                        </div>
                        <div className="w-full sm:w-64 h-2.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full ${elig.strengthColor} rounded-full transition-all duration-500`}
                            style={{ width: `${elig.strengthPct}%` }}
                          />
                        </div>
                      </div>

                      <div className="p-4 sm:p-5">
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6 gap-2.5">
                          {sub.enabledComponents.map((compKey) => {
                            const meta = ALL_ACADEMIC_COMPONENTS.find((c) => c.key === compKey);
                            const status = sub.statuses[compKey] || 'Pending';
                            const isFinal = compKey === 'finalExam';

                            return (
                              <button
                                key={compKey}
                                onClick={() => cycleComponentStatus(sub.id, compKey)}
                                className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between gap-2 ${
                                  isFinal
                                    ? finalDone
                                      ? 'bg-emerald-50 border-emerald-400 ring-2 ring-emerald-500/20'
                                      : 'bg-rose-50/70 border-rose-300 ring-2 ring-rose-500/15 hover:border-rose-400'
                                    : status === 'Done'
                                    ? 'bg-emerald-50/50 border-emerald-200'
                                    : status === 'In Progress'
                                    ? 'bg-amber-50/50 border-amber-200'
                                    : 'bg-white border-slate-200 hover:border-indigo-300'
                                }`}
                              >
                                <div className="flex items-center justify-between gap-1">
                                  <span
                                    className={`text-xs font-extrabold ${
                                      isFinal ? 'text-rose-700' : 'text-slate-800'
                                    }`}
                                  >
                                    {meta?.label || compKey}
                                  </span>
                                  {isFinal && <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0" />}
                                </div>

                                <span
                                  className={`inline-flex items-center justify-center w-full py-1 px-2 rounded-lg text-[11px] font-bold border ${STATUS_BADGE_STYLES[status]}`}
                                >
                                  {status}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="lg:col-span-3 space-y-6">
                <ProgressDonutChart
                  completed={stats.semDoneComponents}
                  total={stats.semTotalComponents}
                  title={`Semester ${selectedSemester} Overall`}
                  subtitle="All Subjects & Labs Combined"
                  primaryColor="#4f46e5"
                  size={185}
                />

                <div className="bg-white rounded-2xl border border-rose-200 p-5 shadow-sm">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-3">
                    <AlertTriangle className="w-4 h-4 text-rose-600" />
                    Final Exam Watchlist
                  </h3>
                  <div className="space-y-2.5">
                    {stats.semSubjects.map((s) => {
                      const isDone = s.statuses.finalExam === 'Done';
                      return (
                        <div
                          key={s.id}
                          className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/70 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-slate-800 truncate">{s.code}</p>
                            <p className="text-[11px] text-slate-500">{s.examDate}</p>
                          </div>
                          <button
                            onClick={() => cycleComponentStatus(s.id, 'finalExam')}
                            className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border ${
                              isDone
                                ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                                : 'bg-rose-100 text-rose-700 border-rose-200'
                            }`}
                          >
                            {s.statuses.finalExam || 'Pending'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
  );
}