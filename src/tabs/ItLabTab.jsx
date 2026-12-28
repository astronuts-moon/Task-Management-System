import React, { useMemo, useState } from 'react';
import {
  Laptop,
  Users,
  ClipboardCheck,
  AlertTriangle,
  Plus,
  Trophy,
} from 'lucide-react';
import {
  computeGradeRankedStudents,
  generateNextUniqueId,
  calculateStudentPerformance,
  STATUS_BADGE_STYLES,
} from '../constants/tmsData';

export default function ItLabTab({
  students = [],
  tasks = [],
  complaints = [],
  onUpdateStudent,
  onAddStudent,
  onUpdateTask,
  onAddTask,
  onAddComplaint,
}) {
  const [subView, setSubView] = useState('students'); // 'students' | 'tasks' | 'complaints'
  const [gradeFilter, setGradeFilter] = useState('All');
  const [newName, setNewName] = useState('');
  const [newGrade, setNewGrade] = useState('Grade 6');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newComplaintIssue, setNewComplaintIssue] = useState('');
  const [newComplaintStudent, setNewComplaintStudent] = useState('');

  const rankedStudents = useMemo(() => {
    const ranked = computeGradeRankedStudents(students);
    if (gradeFilter === 'All') return ranked;
    return ranked.filter((s) => s.grade === gradeFilter);
  }, [students, gradeFilter]);

  const handleAddStudent = (e) => {
    e.preventDefault();
    if (!newName.trim() || typeof onAddStudent !== 'function') return;
    const batch =
      newGrade === 'Grade 6' || newGrade === 'Grade 7'
        ? 'Batch A (6:00 - 7:00 PM)'
        : 'Batch B (7:00 - 8:30 PM)';
    onAddStudent({
      id: `st-${Date.now()}`,
      uniqueId: generateNextUniqueId(students, newGrade),
      name: newName.trim(),
      grade: newGrade,
      batch,
      parentPhone: '',
      attendanceSat: false,
      attendanceSun: false,
      examScore: 0,
      taskStatus: 'Pending',
      behaviorNote: '',
    });
    setNewName('');
  };

  const handleAddTask = (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim() || typeof onAddTask !== 'function') return;
    onAddTask({
      id: `itt-${Date.now()}`,
      batch: 'Batch A (6:00 - 7:00 PM)',
      grade: gradeFilter === 'All' ? 'Grade 6 & 7' : gradeFilter,
      title: newTaskTitle.trim(),
      dueDate: 'Saturday 6:00 PM',
      status: 'Pending',
    });
    setNewTaskTitle('');
  };

  const handleAddComplaint = (e) => {
    e.preventDefault();
    if (!newComplaintStudent.trim() || !newComplaintIssue.trim() || typeof onAddComplaint !== 'function') return;
    onAddComplaint({
      id: `itc-${Date.now()}`,
      studentName: newComplaintStudent.trim(),
      grade: 'Grade 6',
      date: new Date().toISOString().slice(0, 10),
      issue: newComplaintIssue.trim(),
      actionTaken: 'Pending parent follow-up',
      status: 'Open',
    });
    setNewComplaintStudent('');
    setNewComplaintIssue('');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-[#fff0d8] text-[#945a0a] flex items-center justify-center">
            <Laptop className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-[#1e1b33]">Weekend IT Class Tracker</h2>
            <p className="text-xs text-[#6f6b8a]">Saturday & Sunday cohorts, attendance, rankings & worksheets</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 bg-[#f5f3fc] p-1 rounded-2xl border border-[#e7e2f8]">
          {[
            { id: 'students', label: `Students (${students.length})`, icon: Users },
            { id: 'tasks', label: `Worksheets (${tasks.length})`, icon: ClipboardCheck },
            { id: 'complaints', label: `Notes (${complaints.length})`, icon: AlertTriangle },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSubView(tab.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition ${
                  subView === tab.id ? 'bg-[#635bff] text-white' : 'text-[#5e5c78] hover:bg-white/70'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {subView === 'students' && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {['All', 'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9'].map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGradeFilter(g)}
                  className={`px-3 py-1.5 rounded-2xl text-xs font-bold border ${
                    gradeFilter === g
                      ? 'bg-[#2bb686] text-white border-[#2bb686]'
                      : 'bg-white text-[#5e5c78] border-[#e7e2f8]'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>

            {typeof onAddStudent === 'function' && (
              <form onSubmit={handleAddStudent} className="flex gap-2">
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Student name"
                  className="px-3 py-1.5 rounded-xl border border-[#e4e0f4] bg-white text-xs"
                />
                <select
                  value={newGrade}
                  onChange={(e) => setNewGrade(e.target.value)}
                  className="px-2.5 py-1.5 rounded-xl border border-[#e4e0f4] bg-white text-xs font-semibold"
                >
                  <option>Grade 6</option>
                  <option>Grade 7</option>
                  <option>Grade 8</option>
                  <option>Grade 9</option>
                </select>
                <button
                  type="submit"
                  className="px-3.5 py-1.5 rounded-xl bg-[#635bff] text-white text-xs font-bold inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
              </form>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {rankedStudents.map((st) => {
              const perf = calculateStudentPerformance(st);
              return (
                <div key={st.id} className="rounded-3xl border border-[#ebe7f5] bg-white p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-[#ece8ff] text-[#4f40c7]">
                        {st.uniqueId} • {st.grade}
                      </span>
                      <h3 className="text-sm font-extrabold text-[#1e1b33] mt-1.5">{st.name}</h3>
                      <p className="text-[11px] text-[#6f6b8a]">{st.batch}</p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-extrabold px-2.5 py-1 rounded-xl bg-[#fff0d8] text-[#945a0a]">
                      <Trophy className="w-3.5 h-3.5" /> #{st.gradeRank}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => onUpdateStudent?.(st.id, { ...st, attendanceSat: !st.attendanceSat })}
                      className={`py-1.5 rounded-xl font-bold border ${
                        st.attendanceSat
                          ? 'bg-[#dff5ec] text-[#176b51] border-[#b7e7d3]'
                          : 'bg-[#faf9fe] text-[#6f6b8a] border-[#e4e0f4]'
                      }`}
                    >
                      Sat: {st.attendanceSat ? 'Present' : 'Absent'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateStudent?.(st.id, { ...st, attendanceSun: !st.attendanceSun })}
                      className={`py-1.5 rounded-xl font-bold border ${
                        st.attendanceSun
                          ? 'bg-[#dff5ec] text-[#176b51] border-[#b7e7d3]'
                          : 'bg-[#faf9fe] text-[#6f6b8a] border-[#e4e0f4]'
                      }`}
                    >
                      Sun: {st.attendanceSun ? 'Present' : 'Absent'}
                    </button>
                  </div>

                  <div className="flex items-center justify-between text-xs pt-2 border-t border-[#f3f1fa]">
                    <span className="text-[#6f6b8a]">Score: <strong className="text-[#1e1b33]">{st.examScore ?? 0}%</strong></span>
                    <span className="text-[#176b51] font-bold">Perf: {perf.overallPerformancePct}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {subView === 'tasks' && (
        <div className="space-y-3">
          {typeof onAddTask === 'function' && (
            <form onSubmit={handleAddTask} className="flex gap-2">
              <input
                type="text"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="New worksheet or practical test..."
                className="flex-1 px-3.5 py-2 rounded-xl border border-[#e4e0f4] bg-white text-xs"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#635bff] text-white text-xs font-bold"
              >
                Add Worksheet
              </button>
            </form>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {tasks.map((task) => (
              <div key={task.id} className="rounded-2xl border border-[#ebe7f5] bg-white p-4 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-extrabold text-[#1e1b33]">{task.title}</p>
                  <p className="text-[11px] text-[#6f6b8a] mt-0.5">{task.grade} • {task.dueDate}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const nextStatus = task.status === 'Completed' ? 'Pending' : 'Completed';
                    onUpdateTask?.(task.id, { ...task, status: nextStatus });
                  }}
                  className={`px-3 py-1 rounded-full text-[11px] font-bold border ${
                    STATUS_BADGE_STYLES[task.status] || STATUS_BADGE_STYLES.Pending
                  }`}
                >
                  {task.status}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {subView === 'complaints' && (
        <div className="space-y-3">
          {typeof onAddComplaint === 'function' && (
            <form onSubmit={handleAddComplaint} className="flex flex-wrap gap-2">
              <input
                type="text"
                value={newComplaintStudent}
                onChange={(e) => setNewComplaintStudent(e.target.value)}
                placeholder="Student name"
                className="px-3 py-2 rounded-xl border border-[#e4e0f4] bg-white text-xs"
              />
              <input
                type="text"
                value={newComplaintIssue}
                onChange={(e) => setNewComplaintIssue(e.target.value)}
                placeholder="Observation or parent note..."
                className="flex-1 min-w-[200px] px-3 py-2 rounded-xl border border-[#e4e0f4] bg-white text-xs"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#e04868] text-white text-xs font-bold"
              >
                Log Note
              </button>
            </form>
          )}
          <div className="space-y-2.5">
            {complaints.map((c) => (
              <div key={c.id} className="rounded-2xl border border-[#ebe7f5] bg-white p-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-extrabold text-[#1e1b33]">{c.studentName} ({c.grade})</span>
                  <span className="text-[11px] text-[#8a86a4]">{c.date} • {c.status}</span>
                </div>
                <p className="text-xs text-[#4c4866] mt-1">{c.issue}</p>
                <p className="text-[11px] text-[#176b51] mt-1 font-semibold">Action: {c.actionTaken}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
