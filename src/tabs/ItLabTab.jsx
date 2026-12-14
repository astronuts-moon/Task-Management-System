import React, { useState, useEffect, useCallback } from 'react';
import { ClipboardCheck, Plus, Trash2, FileText, MessageSquareWarning, RefreshCw } from 'lucide-react';
import { STATUS_BADGE_STYLES, generateNextUniqueId } from '../constants/tmsData';

const PARENT_COMPLAINT_CSV_URL =
  'https://docs.google.com/spreadsheets/d/e/2PACX-1vSb3KI2ffrcbRCU9TQSlzBZWfJf3h2YA0gLFkYKa6nVxMyR6JJZzWg8CXQ1EUsgAACfUZKabA0ejjSq/pub?gid=1339985776&single=true&output=csv';

function parseCsvRows(csvText) {
  const rows = [];
  let row = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const ch = csvText[i];
    const next = csvText[i + 1];

    if (ch === '"' && inQuotes && next === '"') {
      cell += '"';
      i++;
    } else if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === ',' && !inQuotes) {
      row.push(cell.trim());
      cell = '';
    } else if ((ch === '\n' || ch === '\r') && !inQuotes) {
      if (ch === '\r' && next === '\n') i++;
      row.push(cell.trim());
      if (row.some((c) => c !== '')) rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell.trim());
    if (row.some((c) => c !== '')) rows.push(row);
  }
  return rows;
}

function formatSheetTimestamp(rawTs) {
  if (!rawTs) return new Date().toISOString().slice(0, 10);
  const datePart = rawTs.split(' ')[0];
  const parts = datePart.split('/');
  if (parts.length === 3) {
    const [m, d, y] = parts;
    return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  }
  return datePart;
}

export default function ItLabTab({
  rankedItStudents,
  setItStudents,
  itTasks,
  setItTasks,
  itComplaints,
  setItComplaints,
  stats,
  showToast,
}) {
  const [itBatchFilter, setItBatchFilter] = useState('All');
  const [newItStudentName, setNewItStudentName] = useState('');
  const [newItStudentGrade, setNewItStudentGrade] = useState('Grade 6');
  const [newItStudentPhone, setNewItStudentPhone] = useState('');
  const [newItTaskTitle, setNewItTaskTitle] = useState('');
  const [newItTaskBatch, setNewItTaskBatch] = useState('Batch A (6:00 - 7:00 PM)');
  const [newComplaintStudent, setNewComplaintStudent] = useState('');
  const [newComplaintGrade, setNewComplaintGrade] = useState('Grade 8');
  const [newComplaintIssue, setNewComplaintIssue] = useState('');
  const [newComplaintAction, setNewComplaintAction] = useState('');
  const [syncingSheet, setSyncingSheet] = useState(false);

  const [dismissedComplaintIds, setDismissedComplaintIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ousl_fin_dismissed_complaints_v1') || '[]');
    } catch {
      return [];
    }
  });

  const handleDeleteComplaint = (complaint) => {
    setItComplaints((prev) => prev.filter((item) => item.id !== complaint.id));
    setDismissedComplaintIds((prev) => {
      const updated = Array.from(new Set([...prev, complaint.id]));
      localStorage.setItem('ousl_fin_dismissed_complaints_v1', JSON.stringify(updated));
      return updated;
    });
    showToast(`Deleted complaint for ${complaint.studentName}`);
  };

  const syncComplaintsFromSheet = useCallback(
    async (notify = false) => {
      try {
        setSyncingSheet(true);
        const res = await fetch(`${PARENT_COMPLAINT_CSV_URL}&_t=${Date.now()}`);
        if (!res.ok) throw new Error('Unable to fetch Parent Complaint Google Sheet');
        const csvText = await res.text();
        const rows = parseCsvRows(csvText);
        if (rows.length <= 1) return;

        const dataRows = rows.slice(1);
        let addedCount = 0;

        setItComplaints((prev) => {
          const existingKeys = new Set(
            prev.map((c) => `${(c.studentName || '').toLowerCase()}|${c.date}|${(c.issue || '').toLowerCase()}`)
          );
          const existingIds = new Set(prev.map((c) => c.id));
          const incoming = [];

          dataRows.forEach((cols, idx) => {
            const [timestamp = '', studentName = '', phone = '', rawGrade = '', complaintText = ''] = cols;
            if (!studentName && !complaintText) return;

            const cleanName = studentName.trim();
            const cleanIssue = complaintText.trim() || 'Parent feedback submitted';
            const cleanDate = formatSheetTimestamp(timestamp);
            const cleanGrade = /^\d+$/.test(rawGrade.trim())
              ? `Grade ${rawGrade.trim()}`
              : rawGrade.trim() || 'Grade 8';
            const sheetRowId = `gsheet-${timestamp.trim()}-${cleanName}`;
            const dedupeKey = `${cleanName.toLowerCase()}|${cleanDate}|${cleanIssue.toLowerCase()}`;
            const altDedupeKey = `${cleanName.toLowerCase()}|${cleanDate}|${rawGrade.trim().toLowerCase()}`;

            if (
              existingIds.has(sheetRowId) ||
              existingKeys.has(dedupeKey) ||
              existingKeys.has(altDedupeKey)
            ) {
              return;
            }

            addedCount++;
            incoming.push({
              id: `${sheetRowId}-${idx}`,
              studentName: cleanName,
              phone: phone.trim(),
              grade: cleanGrade,
              date: cleanDate,
              issue: cleanIssue,
              actionTaken: `Parent Contact (${phone.trim() || 'N/A'}): ${cleanIssue}`,
              status: 'Open',
            });
          });

          return incoming.length > 0 ? [...incoming.reverse(), ...prev] : prev;
        });

        if (notify) {
          showToast(
            addedCount > 0
              ? `Synced ${addedCount} new complaint(s) from Google Sheet!`
              : 'Parent Complaint Google Sheet is up to date!'
          );
        }
      } catch (err) {
        if (notify) showToast('Sheet sync error: ' + err.message);
      } finally {
        setSyncingSheet(false);
      }
    },
    [setItComplaints, showToast]
  );

  useEffect(() => {
    syncComplaintsFromSheet(false);
  }, [syncComplaintsFromSheet]);

  const handleAddItStudent = (e) => {
    e.preventDefault();
    if (!newItStudentName.trim()) return;
    const isJunior = newItStudentGrade === 'Grade 6' || newItStudentGrade === 'Grade 7';
    const nextUniqueId = generateNextUniqueId(rankedItStudents, newItStudentGrade);

    const created = {
      id: `st-${Date.now()}`,
      uniqueId: nextUniqueId,
      name: newItStudentName.trim(),
      grade: newItStudentGrade,
      batch: isJunior ? 'Batch A (6:00 - 7:00 PM)' : 'Batch B (7:00 - 8:30 PM)',
      parentPhone: newItStudentPhone.trim() || 'Not provided',
      attendanceSat: true,
      attendanceSun: true,
      examScore: 0,
      taskStatus: 'Pending',
      behaviorNote: 'New student enrolled',
    };
    setItStudents((prev) => [...prev, created]);
    setNewItStudentName('');
    setNewItStudentPhone('');
    showToast(`Added ${created.name} (${created.grade})!`);
  };

  const toggleItAttendance = (id, dayField) => {
    setItStudents((prev) =>
      prev.map((st) => (st.id === id ? { ...st, [dayField]: !st[dayField] } : st))
    );
  };

  const updateItStudentField = (id, field, val) => {
    setItStudents((prev) =>
      prev.map((st) => (st.id === id ? { ...st, [field]: val } : st))
    );
  };

  const handleAddItTask = (e) => {
    e.preventDefault();
    if (!newItTaskTitle.trim()) return;
    const gradeLabel = newItTaskBatch.includes('Batch A') ? 'Grade 6 & 7' : 'Grade 8 & 9';
    setItTasks((prev) => [
      {
        id: `itt-${Date.now()}`,
        batch: newItTaskBatch,
        grade: gradeLabel,
        title: newItTaskTitle.trim(),
        dueDate: 'Saturday 6:00 PM',
        status: 'Pending',
      },
      ...prev,
    ]);
    setNewItTaskTitle('');
    showToast('IT Class task added!');
  };

  const handleAddItComplaint = (e) => {
    e.preventDefault();
    if (!newComplaintStudent.trim() || !newComplaintIssue.trim()) return;
    setItComplaints((prev) => [
      {
        id: `itc-${Date.now()}`,
        studentName: newComplaintStudent.trim(),
        grade: newComplaintGrade,
        date: new Date().toISOString().slice(0, 10),
        issue: newComplaintIssue.trim(),
        actionTaken: newComplaintAction.trim() || 'Under observation',
        status: 'Open',
      },
      ...prev,
    ]);
    setNewComplaintStudent('');
    setNewComplaintIssue('');
    setNewComplaintAction('');
    showToast('Student complaint logged!');
  };

  const filteredItStudents =
    itBatchFilter === 'All'
      ? rankedItStudents
      : rankedItStudents.filter((s) => s.batch === itBatchFilter);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-extrabold text-slate-900">
              Weekend Part-Time IT Academy (Saturday & Sunday)
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-teal-50 text-teal-700 border border-teal-200">
              6:00 PM - 8:30 PM
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs text-slate-600">
            <span className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-800 font-bold">
              Batch A (Grade 6 & 7): 6:00 PM - 7:00 PM (1 Hr)
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-purple-50 text-purple-800 font-bold">
              Batch B (Grade 8 & 9): 7:00 PM - 8:30 PM (1 Hr 30 Mins)
            </span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2.5 text-center">
          <div className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200">
            <span className="block text-[10px] font-bold uppercase text-slate-400">Attendance</span>
            <span className="text-sm font-extrabold text-emerald-700">
              Sat {stats.itSatPresent}/{stats.itTotalStudents} - Sun {stats.itSunPresent}/{stats.itTotalStudents}
            </span>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200">
            <span className="block text-[10px] font-bold uppercase text-slate-400">Avg Exam</span>
            <span className="text-sm font-extrabold text-indigo-700">{stats.itAvgExam}%</span>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200">
            <span className="block text-[10px] font-bold uppercase text-slate-400">Complaints</span>
            <span className="text-sm font-extrabold text-rose-600">{stats.itOpenComplaints} Open</span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2 mr-2">
              <ClipboardCheck className="w-4 h-4 text-teal-600" />
              Student Attendance, Exam & Report Register
            </h3>
            {['All', 'Batch A (6:00 - 7:00 PM)', 'Batch B (7:00 - 8:30 PM)'].map((b) => (
              <button
                key={b}
                onClick={() => setItBatchFilter(b)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  itBatchFilter === b ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {b === 'All' ? 'All Grades (6-9)' : b}
              </button>
            ))}
          </div>

          <form onSubmit={handleAddItStudent} className="flex flex-wrap sm:flex-nowrap gap-2">
            <input
              type="text"
              placeholder="Student name..."
              value={newItStudentName}
              onChange={(e) => setNewItStudentName(e.target.value)}
              className="px-3 py-1.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
            <select
              value={newItStudentGrade}
              onChange={(e) => setNewItStudentGrade(e.target.value)}
              className="px-2.5 py-1.5 text-xs font-bold rounded-xl border border-slate-200 bg-white"
            >
              <option value="Grade 6">Grade 6 (6-7 PM)</option>
              <option value="Grade 7">Grade 7 (6-7 PM)</option>
              <option value="Grade 8">Grade 8 (7-8:30 PM)</option>
              <option value="Grade 9">Grade 9 (7-8:30 PM)</option>
            </select>
            <input
              type="text"
              placeholder="Parent phone..."
              value={newItStudentPhone}
              onChange={(e) => setNewItStudentPhone(e.target.value)}
              className="px-3 py-1.5 text-xs rounded-xl border border-slate-200 w-32"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-teal-600 text-white hover:bg-teal-700 shrink-0"
            >
              <Plus className="w-3.5 h-3.5" /> Add Student
            </button>
          </form>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">Student & Grade</th>
                <th className="py-3 px-3 text-center">Sat Att.</th>
                <th className="py-3 px-3 text-center">Sun Att.</th>
                <th className="py-3 px-3 text-center">Exam Mark (%)</th>
                <th className="py-3 px-3 text-center">Student Task</th>
                <th className="py-3 px-4">Progress Report / Remarks</th>
                <th className="py-3 px-2"></th>
                <th className="py-3 px-3 text-center">Grade Rank</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredItStudents.map((st) => {
                const rankBadgeClass =
                  st.gradeRank === 1
                    ? 'bg-amber-100 text-amber-900 border-amber-300'
                    : st.gradeRank === 2
                    ? 'bg-slate-200/90 text-slate-800 border-slate-300'
                    : st.gradeRank === 3
                    ? 'bg-orange-100 text-orange-800 border-orange-300'
                    : 'bg-indigo-50 text-indigo-700 border-indigo-200';

                return (
                  <tr key={st.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded bg-slate-900 text-white font-mono text-[10px] font-extrabold">
                        {st.uniqueId}
                      </span>
                      <div className="font-bold text-slate-900 text-sm mt-0.5">{st.name}</div>
                      <div className="flex items-center gap-2 mt-0.5 text-[11px] text-slate-500">
                        <span className="font-bold text-indigo-600">{st.grade}</span>
                        <span>-</span>
                        <span>{st.batch}</span>
                        <span>-</span>
                        <span>{st.parentPhone}</span>
                      </div>
                    </td>

                    <td className="py-3 px-3 text-center">
                      <button
                        onClick={() => toggleItAttendance(st.id, 'attendanceSat')}
                        className={`px-2.5 py-1 rounded-lg font-bold transition ${
                          st.attendanceSat
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            : 'bg-rose-100 text-rose-700 border border-rose-200'
                        }`}
                      >
                        {st.attendanceSat ? 'Present' : 'Absent'}
                      </button>
                    </td>

                    <td className="py-3 px-3 text-center">
                      <button
                        onClick={() => toggleItAttendance(st.id, 'attendanceSun')}
                        className={`px-2.5 py-1 rounded-lg font-bold transition ${
                          st.attendanceSun
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            : 'bg-rose-100 text-rose-700 border border-rose-200'
                        }`}
                      >
                        {st.attendanceSun ? 'Present' : 'Absent'}
                      </button>
                    </td>

                    <td className="py-3 px-3 text-center">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={st.examScore}
                        onChange={(e) => updateItStudentField(st.id, 'examScore', Number(e.target.value))}
                        className="w-16 text-center px-2 py-1 rounded-lg border border-slate-200 font-extrabold text-slate-800"
                      />
                    </td>

                    <td className="py-3 px-3 text-center">
                      <select
                        value={st.taskStatus}
                        onChange={(e) => updateItStudentField(st.id, 'taskStatus', e.target.value)}
                        className={`px-2.5 py-1 rounded-lg font-bold border ${STATUS_BADGE_STYLES[st.taskStatus]}`}
                      >
                        <option value="Pending">Pending</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                      </select>
                    </td>

                    <td className="py-3 px-4">
                      <input
                        type="text"
                        value={st.behaviorNote}
                        onChange={(e) => updateItStudentField(st.id, 'behaviorNote', e.target.value)}
                        className="w-full min-w-[200px] px-2.5 py-1 rounded-lg border border-slate-200 text-slate-700 bg-white"
                      />
                    </td>

                    <td className="py-3 px-2 text-center">
                      <button
                        onClick={() => setItStudents((prev) => prev.filter((item) => item.id !== st.id))}
                        className="p-1 text-slate-300 hover:text-rose-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>

                    <td className="py-3 px-3 text-center">
                      <span className={`inline-flex flex-col items-center px-2.5 py-1 rounded-xl border font-extrabold ${rankBadgeClass}`}>
                        <span className="text-xs">#{st.gradeRank}</span>
                        <span className="text-[9px] font-bold opacity-80">
                          of {st.gradeTotal} ({st.grade.replace('Grade ', 'G')})
                        </span>
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <FileText className="w-4 h-4 text-indigo-600" />
              Batch Assignments, Practicals & Exams
            </h3>
            <p className="text-xs text-slate-500">Manage weekly homework and tests for Grade 6-7 & Grade 8-9</p>
          </div>

          <form onSubmit={handleAddItTask} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
            <input
              type="text"
              placeholder="Assignment / Exam title..."
              value={newItTaskTitle}
              onChange={(e) => setNewItTaskTitle(e.target.value)}
              className="sm:col-span-5 px-3 py-2 text-xs rounded-xl border border-slate-200"
            />
            <select
              value={newItTaskBatch}
              onChange={(e) => setNewItTaskBatch(e.target.value)}
              className="sm:col-span-4 px-2.5 py-2 text-xs font-semibold rounded-xl border border-slate-200 bg-white"
            >
              <option value="Batch A (6:00 - 7:00 PM)">Batch A (G6-7)</option>
              <option value="Batch B (7:00 - 8:30 PM)">Batch B (G8-9)</option>
            </select>
            <button
              type="submit"
              className="sm:col-span-3 inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </form>

          <div className="space-y-2.5">
            {itTasks.map((t) => (
              <div
                key={t.id}
                className="p-3 rounded-xl border border-slate-200/80 bg-slate-50/50 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-extrabold px-2 py-0.5 rounded bg-indigo-100 text-indigo-800">
                      {t.grade}
                    </span>
                    <span className="text-[11px] text-slate-500">{t.dueDate}</span>
                  </div>
                  <p className="text-xs sm:text-sm font-bold text-slate-800 mt-1 truncate">{t.title}</p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <select
                    value={t.status}
                    onChange={(e) =>
                      setItTasks((prev) =>
                        prev.map((item) => (item.id === t.id ? { ...item, status: e.target.value } : item))
                      )
                    }
                    className={`text-[11px] font-bold px-2 py-1 rounded-lg border ${STATUS_BADGE_STYLES[t.status]}`}
                  >
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                  <button
                    onClick={() => setItTasks((prev) => prev.filter((item) => item.id !== t.id))}
                    className="p-1 text-slate-300 hover:text-rose-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <MessageSquareWarning className="w-4 h-4 text-rose-600" />
                Student Complaints & Parent Follow-up Log
              </h3>
              <p className="text-xs text-slate-500">Record discipline, late homework, or parent communication</p>
            </div>
            <button
              type="button"
              onClick={() => syncComplaintsFromSheet(true)}
              disabled={syncingSheet}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 shrink-0"
              title="Sync latest rows from Parent Complaint Google Sheet"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncingSheet ? 'animate-spin' : ''}`} />
              {syncingSheet ? 'Syncing...' : 'Sync Sheet'}
            </button>
          </div>

          <form onSubmit={handleAddItComplaint} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
            <input
              type="text"
              placeholder="Student name..."
              value={newComplaintStudent}
              onChange={(e) => setNewComplaintStudent(e.target.value)}
              className="sm:col-span-4 px-3 py-2 text-xs rounded-xl border border-slate-200"
            />
            <select
              value={newComplaintGrade}
              onChange={(e) => setNewComplaintGrade(e.target.value)}
              className="sm:col-span-3 px-2.5 py-2 text-xs font-semibold rounded-xl border border-slate-200 bg-white"
            >
              <option value="Grade 6">Grade 6</option>
              <option value="Grade 7">Grade 7</option>
              <option value="Grade 8">Grade 8</option>
              <option value="Grade 9">Grade 9</option>
            </select>
            <input
              type="text"
              placeholder="Complaint / Issue..."
              value={newComplaintIssue}
              onChange={(e) => setNewComplaintIssue(e.target.value)}
              className="sm:col-span-5 px-3 py-2 text-xs rounded-xl border border-slate-200"
            />
            <input
              type="text"
              placeholder="Action taken / Parent call note..."
              value={newComplaintAction}
              onChange={(e) => setNewComplaintAction(e.target.value)}
              className="sm:col-span-9 px-3 py-2 text-xs rounded-xl border border-slate-200"
            />
            <button
              type="submit"
              className="sm:col-span-3 inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl text-xs font-bold bg-rose-600 text-white hover:bg-rose-700"
            >
              <Plus className="w-3.5 h-3.5" /> Log
            </button>
          </form>

          <div className="space-y-2.5">
            {itComplaints.map((c) => (
              <div
                key={c.id}
                className="p-3 rounded-xl border border-slate-200/80 bg-slate-50/50 flex items-start justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-extrabold text-slate-900">{c.studentName}</span>
                    {c.phone && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-200/80 text-slate-700 font-mono">
                        {c.phone}
                      </span>
                    )}
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-200 text-slate-700">
                      {c.grade}
                    </span>
                    <span className="text-[11px] text-slate-400">{c.date}</span>
                  </div>
                  <p className="text-xs font-semibold text-rose-700">{c.issue}</p>
                  <p className="text-[11px] text-slate-600">Action: {c.actionTaken}</p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() =>
                      setItComplaints((prev) =>
                        prev.map((item) =>
                          item.id === c.id ? { ...item, status: item.status === 'Open' ? 'Resolved' : 'Open' } : item
                        )
                      )
                    }
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border ${
                      c.status === 'Resolved'
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                        : 'bg-rose-100 text-rose-800 border-rose-300'
                    }`}
                  >
                    {c.status}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteComplaint(c)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                    title="Delete complaint"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}