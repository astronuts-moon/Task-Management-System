import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  ClipboardCheck,
  Plus,
  Trash2,
  FileText,
  MessageSquareWarning,
  RefreshCw,
  Star,
  Calendar,
  Clock,
  Award,
  Send,
  Share2,
} from 'lucide-react';
import {
  STATUS_BADGE_STYLES,
  generateNextUniqueId,
  getMonthWeekendDates,
  calculateStudentPerformance,
} from '../constants/tmsData';

const PARENT_COMPLAINT_CSV_URL =
  'https://docs.google.com/spreadsheets/d/e/2PACX-1vSb3KI2ffrcbRCU9TQSlzBZWfJf3h2YA0gLFkYKa6nVxMyR6JJZzWg8CXQ1EUsgAACfUZKabA0ejjSq/pub?gid=1339985776&single=true&output=csv';

const ATTENDANCE_OPTIONS = [
  { id: 'present', label: 'Present', cls: 'bg-emerald-100 text-emerald-800 border-emerald-300' },
  { id: 'absent', label: 'Absent', cls: 'bg-rose-100 text-rose-800 border-rose-300' },
  { id: 'holiday', label: 'Holiday', cls: 'bg-amber-100 text-amber-800 border-amber-300' },
];

const TIME_OPTIONS = [
  { id: 'on_time', label: 'On Time' },
  { id: 'late', label: 'Late' },
  { id: 'too_late', label: 'Too Late' },
];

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
  const [gradeFilter, setGradeFilter] = useState('All');
  const [selectedMonth, setSelectedMonth] = useState(() => new Date().toISOString().slice(0, 7));
  const [expandedStudentId, setExpandedStudentId] = useState(null);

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

  const [waGroupMsg, setWaGroupMsg] = useState('');
  const parentPortalUrl = `${window.location.origin}/?view=parent`;

  const openWhatsAppShare = (text) => {
    const encoded = encodeURIComponent(text);
    window.open(`https://wa.me/?text=${encoded}`, '_blank', 'noopener,noreferrer');
  };

  const handleSendEmergencyMsg = (e) => {
    e.preventDefault();
    if (!waGroupMsg.trim()) return;
    const msg = `🚨 *IT Class Important Notice*\n\n${waGroupMsg.trim()}\n\n— IT Academy`;
    openWhatsAppShare(msg);
    setWaGroupMsg('');
    showToast('Opening WhatsApp to send emergency message!');
  };

  const handlePublishToParents = () => {
    const msg = `📢 *Student Performance Report Updated!*\n\nவணக்கம் / அன்புள்ள பெற்றோர்களே,\nஇந்த மாதத்திற்கான தகவல் தொழில்நுட்ப (IT) வகுப்பில் வருகை, 5★ நட்சத்திர மதிப்பீடு, பதிலளிக்கும் விகிதம், நேர மேலாண்மை மற்றும் ஒட்டுமொத்த செயல்பாடு குறித்த விவரங்கள் புதுப்பிக்கப்பட்டுள்ளன.\n\n🔗 *View Parent Dashboard:*\n${parentPortalUrl}\n\n— IT Academy (Grade 6–9)`;
    openWhatsAppShare(msg);
    showToast('Parent Dashboard link ready in WhatsApp!');
  };

  const handleShareTaskReminder = (task) => {
    const msg = `📝 *IT Class Task Reminder*\n\n• *Task:* ${task.title}\n• *Grade:* ${task.grade} (${task.batch})\n• *Due:* ${task.dueDate}\n• *Status:* ${task.status}\n\nPlease complete on time!`;
    openWhatsAppShare(msg);
    showToast('Task reminder opened in WhatsApp!');
  };


  const weekendSlots = useMemo(() => getMonthWeekendDates(selectedMonth), [selectedMonth]);

  const [dismissedComplaintIds, setDismissedComplaintIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ousl_fin_dismissed_complaints_v1') || '[]');
    } catch {
      return [];
    }
  });

  const handleDeleteComplaint = async (item) => {
    const targetId = item?.id;
    if (!targetId) return;

    // 1. Update UI + local cache together
    setComplaints((prev) => {
    const next = prev.filter((c) => c.id !== targetId);
    try {
      localStorage.setItem('tms_it_complaints_v1', JSON.stringify(next));
    } catch {}
    return next;
    });

    // 2. Delete from Firestore if present
    try {
      if (firestoreDb) {
        await deleteDoc(doc(firestoreDb, 'it_class_complaints', targetId));
      }
    } catch (err) {
      console.error('Delete failed:', err);
    }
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
              dismissedComplaintIds.includes(sheetRowId) ||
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
    [dismissedComplaintIds, setItComplaints, showToast]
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
      attendanceMonth: selectedMonth,
      monthlyRecords: {},
      attendanceSat: true,
      attendanceSun: true,
      bookKeepingStars: 4,
      bookKeepingRate: 80,
      answerRate: 75,
      timeMgmtRate: 80,
      examScore: 0,
      taskStatus: 'Pending',
      behaviorNote: 'New student enrolled',
    };
    setItStudents((prev) => [...prev, created]);
    setNewItStudentName('');
    setNewItStudentPhone('');
    setExpandedStudentId(created.id);
    showToast(`Added ${created.name} (${created.grade})!`);
  };

  const updateItStudentField = (id, field, val) => {
    setItStudents((prev) =>
      prev.map((st) => (st.id === id ? { ...st, [field]: val, attendanceMonth: selectedMonth } : st))
    );
  };

  const handleBookKeepingStar = (student, stars) => {
    const rate = Math.round((stars / 5) * 100);
    setItStudents((prev) =>
      prev.map((st) =>
        st.id === student.id
          ? { ...st, attendanceMonth: selectedMonth, bookKeepingStars: stars, bookKeepingRate: rate }
          : st
      )
    );
    showToast(`${student.name} Book Keeping: ${stars}★ (${rate}%)`);
  };

  const handleUpdateDayRecord = (studentId, dateStr, field, value) => {
    setItStudents((prev) =>
      prev.map((st) => {
        if (st.id !== studentId) return st;
        const monthMap = st.monthlyRecords?.[selectedMonth] || {};
        const prevDay = monthMap[dateStr] || { status: 'none', timeMgmt: 'on_time' };
        const nextDay = { ...prevDay, [field]: value };

        if (field === 'status' && value === 'holiday') {
          nextDay.timeMgmt = '';
        } else if (field === 'status' && prevDay.status === 'holiday' && !nextDay.timeMgmt) {
          nextDay.timeMgmt = 'on_time';
        }

        const updatedStudent = {
          ...st,
          attendanceMonth: selectedMonth,
          monthlyRecords: {
            ...(st.monthlyRecords || {}),
            [selectedMonth]: {
              ...monthMap,
              [dateStr]: nextDay,
            },
          },
        };

        const perf = calculateStudentPerformance(updatedStudent, selectedMonth);
        return {
          ...updatedStudent,
          attDays: perf.attDays,
          totalClassDays: perf.totalClassDays,
          attendanceRate: perf.attRate,
          timeMgmtRate: perf.timeMgmtRate,
          attendanceSat: nextDay.status === 'present' ? true : st.attendanceSat,
          attendanceSun: nextDay.status === 'present' ? true : st.attendanceSun,
        };
      })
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
    gradeFilter === 'All'
      ? rankedItStudents
      : rankedItStudents.filter((s) => s.grade === gradeFilter);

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

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
            <Calendar className="w-4 h-4 text-indigo-600" />
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="text-xs font-bold text-slate-800 bg-transparent focus:outline-none"
            />
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-center">
            <span className="block text-[10px] font-bold uppercase text-slate-400">Complaints</span>
            <span className="text-sm font-extrabold text-rose-600">{stats.itOpenComplaints} Open</span>
          </div>
        </div>
      </div>

      /*Emergency Notice + Publish Parent Link Bar*/
      <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-2xl border border-emerald-200 p-4 sm:p-5 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        <form onSubmit={handleSendEmergencyMsg} className="lg:col-span-7 flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={waGroupMsg}
            onChange={(e) => setWaGroupMsg(e.target.value)}
            placeholder="Emergency / class notice type pannunga..."
            className="flex-1 px-3.5 py-2 text-xs rounded-xl border border-emerald-200 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <button
            type="submit"
            disabled={!waGroupMsg.trim()}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50 shrink-0"
          >
            <Send className="w-3.5 h-3.5" /> Send Notice
          </button>
        </form>

        <div className="lg:col-span-5 flex flex-wrap lg:justify-end gap-2">
          <button
            type="button"
            onClick={handlePublishToParents}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-slate-900 text-white hover:bg-slate-800 shadow-xs"
          >
            <Share2 className="w-3.5 h-3.5 text-emerald-300" /> Publish Parent Link
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2 mr-2">
              <ClipboardCheck className="w-4 h-4 text-teal-600" />
              Monthly Register ({selectedMonth}) — 25% Each Overall
            </h3>
            {['All', 'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9'].map((g) => {
              const count =
                g === 'All'
                  ? rankedItStudents.length
                  : rankedItStudents.filter((s) => s.grade === g).length;
              return (
                <button
                  key={g}
                  onClick={() => setGradeFilter(g)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                    gradeFilter === g
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {g === 'All' ? `All (${count})` : `${g} (${count})`}
                </button>
              );
            })}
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

        <div className="divide-y divide-slate-200">
          {filteredItStudents.map((st) => {
            const perf = calculateStudentPerformance(st, selectedMonth);
            const monthMap = st.monthlyRecords?.[selectedMonth] || {};
            const isOpen = expandedStudentId === st.id || filteredItStudents.length === 1;

            return (
              <div key={st.id} className="p-4 sm:p-5 space-y-4 hover:bg-slate-50/40 transition">
                <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-slate-900 text-white font-mono text-[10px] font-extrabold">
                        {st.uniqueId}
                      </span>
                      <span className="text-xs font-bold text-indigo-600">{st.grade}</span>
                      <span className="text-xs text-slate-400">• {st.batch}</span>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                        Rank #{st.gradeRank} of {st.gradeTotal}
                      </span>
                    </div>
                    <h4 className="text-sm sm:text-base font-extrabold text-slate-900 mt-1">{st.name}</h4>
                    <p className="text-xs font-semibold text-emerald-700 mt-0.5">
                      Classes Attended: {perf.attendedDays} / {perf.totalClassDays} ({perf.attRate}%) • Holidays: {perf.holidayDays}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 items-stretch">
                    <div className="p-2.5 rounded-xl bg-amber-50/80 border border-amber-200">
                      <span className="text-[10px] font-bold uppercase text-amber-800 block">
                        Book Keeping ({perf.bookKeepingRate}%)
                      </span>
                      <div className="flex items-center gap-0.5 mt-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => handleBookKeepingStar(st, star)}
                            className="p-0.5"
                            title={`${star} Star (${star * 20}%)`}
                          >
                            <Star
                              className={`w-3.5 h-3.5 ${
                                star <= perf.bookKeepingStars
                                  ? 'fill-amber-400 text-amber-500'
                                  : 'text-slate-300'
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="p-2.5 rounded-xl bg-indigo-50/80 border border-indigo-200">
                      <label className="text-[10px] font-bold uppercase text-indigo-800 block">Answering %</label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={perf.answerRate}
                        onChange={(e) =>
                          updateItStudentField(
                            st.id,
                            'answerRate',
                            Math.min(100, Math.max(0, Number(e.target.value) || 0))
                          )
                        }
                        className="w-full mt-0.5 px-2 py-0.5 text-xs font-extrabold text-indigo-950 bg-white border border-indigo-200 rounded-lg"
                      />
                    </div>

                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                      <span className="text-[10px] font-bold uppercase text-slate-500 block">Time Mgmt Avg</span>
                      <span className="text-sm font-extrabold text-slate-900">{perf.timeMgmtRate}%</span>
                    </div>

                    <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200">
                      <span className="text-[10px] font-bold uppercase text-emerald-800 flex items-center gap-1">
                        <Award className="w-3 h-3" /> Overall
                      </span>
                      <span className="text-base font-extrabold text-emerald-900">{perf.overallPerformancePct}%</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setExpandedStudentId((prev) => (prev === st.id ? null : st.id))}
                        className="flex-1 px-3 py-2 rounded-xl text-xs font-bold bg-slate-900 text-white hover:bg-slate-800 transition"
                      >
                        {isOpen ? 'Hide Days' : 'Sat/Sun Grid'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setItStudents((prev) => prev.filter((item) => item.id !== st.id))}
                        className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                        title="Remove student"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {isOpen && (
                  <div className="space-y-3 pt-2 border-t border-slate-100">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-extrabold text-slate-700 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-indigo-600" />
                        {selectedMonth} — Saturdays & Sundays (Attendance + Timing Right Next to Each Day)
                      </span>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min="0"
                          max="100"
                          value={st.examScore ?? 0}
                          onChange={(e) => updateItStudentField(st.id, 'examScore', Number(e.target.value))}
                          className="w-20 px-2 py-1 rounded-lg border border-slate-200 font-bold text-slate-800"
                          title="Exam Score (%)"
                        />
                        <select
                          value={st.taskStatus || 'Pending'}
                          onChange={(e) => updateItStudentField(st.id, 'taskStatus', e.target.value)}
                          className={`px-2.5 py-1 rounded-lg font-bold border ${STATUS_BADGE_STYLES[st.taskStatus || 'Pending']}`}
                        >
                          <option value="Pending">Pending</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Completed">Completed</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                      {weekendSlots.map((slot) => {
                        const entry = monthMap[slot.date] || { status: 'none', timeMgmt: 'on_time' };
                        const isHoliday = entry.status === 'holiday';

                        return (
                          <div
                            key={slot.date}
                            className="p-3 rounded-xl border border-slate-200 bg-slate-50/80 space-y-2"
                          >
                            <div className="flex items-center justify-between text-xs font-extrabold text-slate-800">
                              <span>{slot.date}</span>
                              <span className="px-2 py-0.5 rounded bg-indigo-100 text-indigo-700 text-[10px]">
                                {slot.dayLabel}
                              </span>
                            </div>

                            <div className="grid grid-cols-3 gap-1">
                              {ATTENDANCE_OPTIONS.map((opt) => {
                                const active = entry.status === opt.id;
                                return (
                                  <button
                                    key={opt.id}
                                    type="button"
                                    onClick={() => handleUpdateDayRecord(st.id, slot.date, 'status', opt.id)}
                                    className={`py-1 rounded-lg text-[10px] font-bold border transition ${
                                      active
                                        ? opt.cls
                                        : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-100'
                                    }`}
                                  >
                                    {opt.label}
                                  </button>
                                );
                              })}
                            </div>

                            <div className="flex items-center justify-between gap-1.5 pt-1 border-t border-slate-200/70">
                              <span className="text-[10px] font-bold text-slate-500 shrink-0">Timing:</span>
                              <select
                                disabled={isHoliday}
                                value={isHoliday ? '' : entry.timeMgmt || 'on_time'}
                                onChange={(e) => handleUpdateDayRecord(st.id, slot.date, 'timeMgmt', e.target.value)}
                                className="w-full text-[11px] font-bold px-2 py-1 rounded-lg border border-slate-200 bg-white text-slate-700 disabled:opacity-40"
                              >
                                {isHoliday && <option value="">Holiday</option>}
                                {TIME_OPTIONS.map((t) => (
                                  <option key={t.id} value={t.id}>
                                    {t.label}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <input
                      type="text"
                      value={st.behaviorNote || ''}
                      onChange={(e) => updateItStudentField(st.id, 'behaviorNote', e.target.value)}
                      placeholder="Progress report / teacher remarks..."
                      className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-200 text-slate-700 bg-white"
                    />
                  </div>
                )}
              </div>
            );
          })}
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
                  /*Task Reminder Share Button*/
                  <button
                    type="button"
                    onClick={() => handleShareTaskReminder(t)}
                    className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200"
                    title="Share Task Reminder to WhatsApp Group"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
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
