import React, { useMemo, useState } from 'react';
import {
  GraduationCap,
  CheckCircle2,
  AlertTriangle,
  Plus,
  Calendar,
  SlidersHorizontal,
} from 'lucide-react';
import {
  ALL_ACADEMIC_COMPONENTS,
  STATUS_CYCLE,
  STATUS_BADGE_STYLES,
  calculateOuslEligibility,
} from '../constants/tmsData';

export default function OuslClassTab({
  subjects = [],
  onUpdateSubject,
  onAddSubject,
}) {
  const [semesterFilter, setSemesterFilter] = useState('all');
  const [selectedSubjectId, setSelectedSubjectId] = useState(subjects[0]?.id || '');
  const [newCode, setNewCode] = useState('');
  const [newName, setNewName] = useState('');
  const [newSemester, setNewSemester] = useState(2);

  const filteredSubjects = useMemo(() => {
    if (semesterFilter === 'all') return subjects;
    return subjects.filter((s) => Number(s.semester) === Number(semesterFilter));
  }, [subjects, semesterFilter]);

  const activeSubject =
    filteredSubjects.find((s) => s.id === selectedSubjectId) ||
    filteredSubjects[0] ||
    null;

  const cycleComponentStatus = (sub, key) => {
    if (!onUpdateSubject) return;
    const current = sub.statuses?.[key] || 'Pending';
    const next = STATUS_CYCLE[(STATUS_CYCLE.indexOf(current) + 1) % STATUS_CYCLE.length];
    onUpdateSubject(sub.id, {
      ...sub,
      statuses: { ...(sub.statuses || {}), [key]: next },
    });
  };

  const updateMark = (sub, field, value) => {
    if (!onUpdateSubject) return;
    const num = Math.max(0, Math.min(100, Number(value) || 0));
    onUpdateSubject(sub.id, {
      ...sub,
      marks: { ...(sub.marks || {}), [field]: num },
    });
  };

  const handleCreateSubject = (e) => {
    e.preventDefault();
    if (!newCode.trim() || !newName.trim() || typeof onAddSubject !== 'function') return;
    const created = {
      id: `sem${newSemester}-${Date.now()}`,
      semester: Number(newSemester),
      code: newCode.trim().toUpperCase(),
      name: newName.trim(),
      examDate: '2027-01-15',
      enabledComponents: ['lecture', 'lab1', 'cat1', 'assessment', 'onlineQuiz', 'finalExam'],
      marks: { cat1: 0, cat2: 0, catCount: 1, oq1: 0, oq2: 0, oqCount: 1, mpMark: 0, lab1: 0, lab2: 0, lab3: 0, lab4: 0, labCount: 2 },
      statuses: { lecture: 'Pending', lab1: 'Pending', cat1: 'Pending', assessment: 'Pending', onlineQuiz: 'Pending', finalExam: 'Pending' },
    };
    onAddSubject(created);
    setSelectedSubjectId(created.id);
    setNewCode('');
    setNewName('');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-[#ece8ff] text-[#4f40c7] flex items-center justify-center">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-[#1e1b33]">OUSL BSE Eligibility Matrix</h2>
            <p className="text-xs text-[#6f6b8a]">CA scores, 40% lab gate, and component completion</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 bg-[#f5f3fc] p-1 rounded-2xl border border-[#e7e2f8]">
          {[
            { id: 'all', label: 'All Sems' },
            { id: '1', label: 'Sem 1' },
            { id: '2', label: 'Sem 2' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setSemesterFilter(opt.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                semesterFilter === opt.id
                  ? 'bg-[#635bff] text-white shadow-xs'
                  : 'text-[#5e5c78] hover:bg-white/70'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3.5">
        {filteredSubjects.map((sub) => {
          const calc = calculateOuslEligibility(sub);
          const isSelected = activeSubject?.id === sub.id;
          return (
            <button
              key={sub.id}
              type="button"
              onClick={() => setSelectedSubjectId(sub.id)}
              className={`text-left p-4 rounded-3xl border transition ${
                isSelected
                  ? 'bg-[#f6f4ff] border-[#635bff] shadow-[0_12px_28px_-14px_rgba(99,91,255,0.35)]'
                  : 'bg-white border-[#ebe7f5] hover:border-[#cfc7f5]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-[#ece8ff] text-[#4f40c7]">
                  {sub.code} • S{sub.semester}
                </span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                    calc.isOverallEligible
                      ? 'bg-[#dff5ec] text-[#176b51] border-[#b7e7d3]'
                      : 'bg-[#ffe5ea] text-[#9e2a45] border-[#ffc4d0]'
                  }`}
                >
                  {calc.isOverallEligible ? 'Eligible' : 'At Risk'}
                </span>
              </div>

              <h3 className="text-sm font-extrabold text-[#1e1b33] mt-2.5 line-clamp-1">{sub.name}</h3>
              <p className="text-[11px] text-[#6f6b8a] mt-1 flex items-center gap-1">
                <Calendar className="w-3 h-3" /> Exam: {sub.examDate || 'TBD'}
              </p>

              <div className="mt-3 pt-3 border-t border-[#f1eff8] flex items-center justify-between text-xs">
                <span className="text-[#6f6b8a]">CA Total</span>
                <span className="font-extrabold text-[#1e1b33]">{calc.totalX}</span>
              </div>
              <div className="w-full h-2 rounded-full bg-[#ece9f9] mt-2 overflow-hidden">
                <div className={`h-full rounded-full ${calc.strengthColor}`} style={{ width: `${calc.strengthPct}%` }} />
              </div>
            </button>
          );
        })}
      </div>

      {activeSubject && (
        <div className="rounded-3xl border border-[#e7e2f8] bg-[#faf9fe] p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-extrabold text-[#1e1b33]">
                {activeSubject.code} — {activeSubject.name}
              </h3>
              <p className="text-xs text-[#6f6b8a]">Click any component pill to cycle Pending → In Progress → Done</p>
            </div>
            {(() => {
              const calc = calculateOuslEligibility(activeSubject);
              return (
                <div className="flex items-center gap-2 text-xs font-bold">
                  <span className="px-3 py-1.5 rounded-xl bg-white border border-[#e7e2f8] text-[#1e1b33]">
                    Lab: {calc.labScore}%
                  </span>
                  <span
                    className={`px-3 py-1.5 rounded-xl inline-flex items-center gap-1 ${
                      calc.labGatePassed ? 'bg-[#dff5ec] text-[#176b51]' : 'bg-[#fff0d8] text-[#945a0a]'
                    }`}
                  >
                    {calc.labGatePassed ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
                    {calc.strengthLabel}
                  </span>
                </div>
              );
            })()}
          </div>

          <div className="flex flex-wrap gap-2">
            {(activeSubject.enabledComponents || []).map((key) => {
              const meta = ALL_ACADEMIC_COMPONENTS.find((c) => c.key === key);
              const status = activeSubject.statuses?.[key] || 'Pending';
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => cycleComponentStatus(activeSubject, key)}
                  className={`px-3 py-1.5 rounded-2xl text-xs font-bold border transition ${
                    STATUS_BADGE_STYLES[status] || STATUS_BADGE_STYLES.Pending
                  }`}
                >
                  {meta?.short || key}: {status}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-[#ece8f7]">
            {[
              { key: 'cat1', label: 'CAT 1 Mark' },
              { key: 'cat2', label: 'CAT 2 Mark' },
              { key: 'lab1', label: 'Lab 1 Mark' },
              { key: 'mpMark', label: 'Mini Project' },
            ].map((field) => (
              <div key={field.key} className="bg-white p-3 rounded-2xl border border-[#e7e2f8]">
                <label className="block text-[11px] font-bold text-[#6f6b8a] mb-1 flex items-center gap-1">
                  <SlidersHorizontal className="w-3 h-3 text-[#635bff]" /> {field.label}
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={activeSubject.marks?.[field.key] ?? 0}
                  onChange={(e) => updateMark(activeSubject, field.key, e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-xl border border-[#e4e0f4] bg-[#faf9fe] text-xs font-extrabold text-[#1e1b33]"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {typeof onAddSubject === 'function' && (
        <form onSubmit={handleCreateSubject} className="rounded-3xl border border-[#e7e2f8] bg-white p-4 flex flex-wrap gap-2.5 items-center">
          <input
            type="text"
            value={newCode}
            onChange={(e) => setNewCode(e.target.value)}
            placeholder="Course code (e.g., EEI4368)"
            className="px-3 py-2 rounded-xl border border-[#e4e0f4] bg-[#faf9fe] text-xs font-semibold"
          />
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Subject name"
            className="flex-1 min-w-[180px] px-3 py-2 rounded-xl border border-[#e4e0f4] bg-[#faf9fe] text-xs"
          />
          <select
            value={newSemester}
            onChange={(e) => setNewSemester(e.target.value)}
            className="px-3 py-2 rounded-xl border border-[#e4e0f4] bg-[#faf9fe] text-xs font-bold"
          >
            <option value={1}>Semester 1</option>
            <option value={2}>Semester 2</option>
          </select>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-[#635bff] text-white text-xs font-bold inline-flex items-center gap-1.5 hover:bg-[#5249f0]"
          >
            <Plus className="w-3.5 h-3.5" /> Add Course
          </button>
        </form>
      )}
    </div>
  );
}
