import React, { useState, useEffect, useMemo, useRef } from 'react';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore, doc, setDoc, onSnapshot, getDoc } from 'firebase/firestore';
import {
  CheckCircle2,
  Circle,
  Plus,
  Trash2,
  LayoutDashboard,
  Sun,
  CalendarDays,
  RotateCcw,
  Download,
  Upload,
  Cloud,
  CloudOff,
  Copy,
  ArrowUpFromLine,
  ArrowDownToLine,
  KeyRound,
  Sparkles,
  Clock,
  Flame,
  CheckSquare,
  Square,
  Target,
  Briefcase,
  MapPin,
  Users,
  SlidersHorizontal,
  AlertTriangle,
  Calendar,
  GraduationCap,
  X,
  Check,
  RefreshCw,
  Building2,
  Calculator,
  UsersRound,
  MessageSquareWarning,
  ClipboardCheck,
  FileText,
  ShieldAlert,
  ShieldCheck,
  Bot,
  Send,
  Settings2,
  Wand2,
  Compass,
  Heart
} from 'lucide-react';

import AstrologyPanchangamTab from './AstrologyPanchangamTab';

// --- CONSTANTS & METADATA ---
const RTDB_BASE_URL = "https://task-management-system-dd988-default-rtdb.firebaseio.com";
const DEFAULT_FIREBASE_CONFIG = {"apiKey":"AIzaSyBjzw6hS7n1TzER6wFinC8m80K6kOQLNHo","authDomain":"task-management-system-dd988.firebaseapp.com","projectId":"task-management-system-dd988","storageBucket":"task-management-system-dd988.firebasestorage.app","messagingSenderId":"594761872296","appId":"1:594761872296:web:4ae7ca83662a3891daa39d","measurementId":"G-KJFK6N37ZW"};

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const FULL_DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS_SHORT = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
const VAPID_PUBLIC_KEY = "BN-S50qETfogxmJR3B7jlvkfki3s8ipAQ1Uk5dhAiVR5IByVelGb7jkibpvi7YNqhkctiNELzvbLL-IiJHp_tpo";

function urlBase64ToUint8Array(base64String) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  return Uint8Array.from([...rawData].map((char) => char.charCodeAt(0)));
}

const ALL_ACADEMIC_COMPONENTS = [
  { key: 'lecture', label: 'Lecture Class', short: 'Lectures', mandatory: false },
  { key: 'lab1', label: 'Lab 1', short: 'Lab 1', mandatory: false },
  { key: 'lab2', label: 'Lab 2', short: 'Lab 2', mandatory: false },
  { key: 'lab3', label: 'Lab 3', short: 'Lab 3', mandatory: false },
  { key: 'lab4', label: 'Lab 4', short: 'Lab 4', mandatory: false },
  { key: 'cat1', label: 'CAT 1', short: 'CAT 1', mandatory: false },
  { key: 'cat2', label: 'CAT 2', short: 'CAT 2', mandatory: false },
  { key: 'assessment', label: 'Assessment (TMA)', short: 'TMA / Assess', mandatory: false },
  { key: 'miniProject', label: 'Mini Project', short: 'Mini Proj', mandatory: false },
  { key: 'onlineQuiz', label: 'Online Quiz', short: 'Quiz', mandatory: false },
  { key: 'mockTest', label: 'Mock Test', short: 'Mock Test', mandatory: false },
  { key: 'finalExam', label: 'Final Exam', short: 'FINAL EXAM', mandatory: true },
];

const STATUS_CYCLE = ['Pending', 'In Progress', 'Done'];

const STATUS_BADGE_STYLES = {
  Done: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  'In Progress': 'bg-amber-100 text-amber-800 border-amber-300',
  Pending: 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200/70',
};

const WORK_CATEGORIES = ['Work Meeting', 'Customer Visit', 'Call Follow-up', 'Branch/System Update'];

const WORK_CATEGORY_STYLES = {
  'Work Meeting': { badge: 'bg-indigo-100 text-indigo-700 border-indigo-200', color: '#4f46e5' },
  'Customer Visit': { badge: 'bg-emerald-100 text-emerald-700 border-emerald-200', color: '#10b981' },
  'Call Follow-up': { badge: 'bg-amber-100 text-amber-800 border-amber-200', color: '#f59e0b' },
  'Branch/System Update': { badge: 'bg-sky-100 text-sky-700 border-sky-200', color: '#0284c7' },
};

const WORK_STATUS_STYLES = {
  Completed: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  'In Progress': 'bg-amber-100 text-amber-800 border-amber-200',
  Pending: 'bg-rose-100 text-rose-700 border-rose-200',
  Rescheduled: 'bg-purple-100 text-purple-700 border-purple-200',
};

const PRIORITY_STYLES = {
  Urgent: 'bg-rose-600 text-white',
  High: 'bg-amber-500 text-white',
  Normal: 'bg-slate-200 text-slate-700',
};

// --- INITIAL DATA (2ND YEAR OUSL BSc SE + FINANCE COMPANY WORK) ---

const INITIAL_SUBJECTS = [
  // SEMESTER 1
  {
    id: 'sem1-se',
    semester: 1,
    code: 'EEI4361',
    name: 'Software Engineering Concepts',
    examDate: '2026-07-18',
    enabledComponents: ['lecture', 'lab1', 'lab2', 'cat1', 'cat2', 'assessment', 'miniProject', 'onlineQuiz', 'mockTest', 'finalExam'],
    marks: {
      cat1: 72, cat2: 68, catCount: 2,
      oq1: 80, oq2: 75, oqCount: 2,
      mpMark: 78,
      lab1: 65, lab2: 70, lab3: 0, lab4: 0, labCount: 2,
    },
    statuses: {
      lecture: 'Done',
      lab1: 'Done',
      lab2: 'In Progress',
      cat1: 'Done',
      cat2: 'Pending',
      assessment: 'In Progress',
      miniProject: 'In Progress',
      onlineQuiz: 'Done',
      mockTest: 'Pending',
      finalExam: 'Pending',
    },
  },
  {
    id: 'sem1-dsa',
    semester: 1,
    code: 'EEI4362',
    name: 'Data Structures & Algorithms',
    examDate: '2026-07-22',
    enabledComponents: ['lecture', 'lab1', 'lab2', 'lab3', 'lab4', 'cat1', 'cat2', 'assessment', 'onlineQuiz', 'mockTest', 'finalExam'],
    marks: {
      cat1: 58, cat2: 62, catCount: 2,
      oq1: 70, oq2: 65, oqCount: 2,
      mpMark: 0,
      lab1: 35, lab2: 38, lab3: 32, lab4: 30, labCount: 4,
    },
    statuses: {
      lecture: 'Done',
      lab1: 'Done',
      lab2: 'Done',
      lab3: 'In Progress',
      lab4: 'Pending',
      cat1: 'Done',
      cat2: 'Pending',
      assessment: 'Done',
      onlineQuiz: 'Done',
      mockTest: 'Pending',
      finalExam: 'Pending',
    },
  },
  {
    id: 'sem1-math',
    semester: 1,
    code: 'MHZ4256',
    name: 'Mathematics for Computing',
    examDate: '2026-07-26',
    enabledComponents: ['lecture', 'cat1', 'cat2', 'assessment', 'onlineQuiz', 'mockTest', 'finalExam'],
    marks: {
      cat1: 64, cat2: 70, catCount: 2,
      oq1: 75, oq2: 80, oqCount: 2,
      mpMark: 0,
      lab1: 100, lab2: 100, lab3: 0, lab4: 0, labCount: 2,
    },
    statuses: {
      lecture: 'In Progress',
      cat1: 'Done',
      cat2: 'Pending',
      assessment: 'In Progress',
      onlineQuiz: 'Done',
      mockTest: 'Pending',
      finalExam: 'Pending',
    },
  },
  {
    id: 'sem1-econ',
    semester: 1,
    code: 'AGM4367',
    name: 'Economics & Marketing for Engineers',
    examDate: '2026-07-30',
    enabledComponents: ['lecture', 'cat1', 'assessment', 'onlineQuiz', 'mockTest', 'finalExam'],
    marks: {
      cat1: 82, cat2: 0, catCount: 1,
      oq1: 85, oq2: 0, oqCount: 1,
      mpMark: 0,
      lab1: 100, lab2: 100, lab3: 0, lab4: 0, labCount: 2,
    },
    statuses: {
      lecture: 'Done',
      cat1: 'Done',
      assessment: 'Done',
      onlineQuiz: 'In Progress',
      mockTest: 'Pending',
      finalExam: 'Pending',
    },
  },

  // SEMESTER 2
  {
    id: 'sem2-ai',
    semester: 2,
    code: 'EEI4366',
    name: 'Artificial Intelligence & Machine Learning',
    examDate: '2026-12-19',
    enabledComponents: ['lecture', 'lab1', 'lab2', 'lab3', 'cat1', 'cat2', 'assessment', 'miniProject', 'onlineQuiz', 'mockTest', 'finalExam'],
    marks: {
      cat1: 76, cat2: 81, catCount: 2,
      oq1: 85, oq2: 90, oqCount: 2,
      mpMark: 84,
      lab1: 55, lab2: 60, lab3: 58, lab4: 0, labCount: 3,
    },
    statuses: {
      lecture: 'Done',
      lab1: 'Done',
      lab2: 'Done',
      lab3: 'In Progress',
      cat1: 'Done',
      cat2: 'Done',
      assessment: 'Done',
      miniProject: 'In Progress',
      onlineQuiz: 'Done',
      mockTest: 'In Progress',
      finalExam: 'Pending',
    },
  },
  {
    id: 'sem2-dbms',
    semester: 2,
    code: 'EEI4363',
    name: 'Database Management Systems',
    examDate: '2026-12-22',
    enabledComponents: ['lecture', 'lab1', 'lab2', 'lab3', 'lab4', 'cat1', 'cat2', 'assessment', 'miniProject', 'onlineQuiz', 'mockTest', 'finalExam'],
    marks: {
      cat1: 68, cat2: 74, catCount: 2,
      oq1: 78, oq2: 80, oqCount: 2,
      mpMark: 76,
      lab1: 42, lab2: 45, lab3: 40, lab4: 44, labCount: 4,
    },
    statuses: {
      lecture: 'Done',
      lab1: 'Done',
      lab2: 'Done',
      lab3: 'Done',
      lab4: 'In Progress',
      cat1: 'Done',
      cat2: 'In Progress',
      assessment: 'Done',
      miniProject: 'In Progress',
      onlineQuiz: 'Done',
      mockTest: 'Pending',
      finalExam: 'Pending',
    },
  },
  {
    id: 'sem2-web',
    semester: 2,
    code: 'EEI4365',
    name: 'Web Technologies & OOP',
    examDate: '2026-12-27',
    enabledComponents: ['lecture', 'lab1', 'lab2', 'lab3', 'cat1', 'assessment', 'miniProject', 'onlineQuiz', 'mockTest', 'finalExam'],
    marks: {
      cat1: 62, cat2: 0, catCount: 1,
      oq1: 72, oq2: 0, oqCount: 1,
      mpMark: 65,
      lab1: 30, lab2: 28, lab3: 25, lab4: 0, labCount: 3,
    },
    statuses: {
      lecture: 'Done',
      lab1: 'Done',
      lab2: 'In Progress',
      lab3: 'Pending',
      cat1: 'Done',
      assessment: 'In Progress',
      miniProject: 'In Progress',
      onlineQuiz: 'Done',
      mockTest: 'Pending',
      finalExam: 'Pending',
    },
  },
  {
    id: 'sem2-net',
    semester: 2,
    code: 'EEI4364',
    name: 'Computer Networks & Security',
    examDate: '2026-12-30',
    enabledComponents: ['lecture', 'lab1', 'lab2', 'cat1', 'cat2', 'assessment', 'onlineQuiz', 'mockTest', 'finalExam'],
    marks: {
      cat1: 55, cat2: 60, catCount: 2,
      oq1: 68, oq2: 70, oqCount: 2,
      mpMark: 0,
      lab1: 48, lab2: 52, lab3: 0, lab4: 0, labCount: 2,
    },
    statuses: {
      lecture: 'Done',
      lab1: 'Done',
      lab2: 'Pending',
      cat1: 'Done',
      cat2: 'Pending',
      assessment: 'Done',
      onlineQuiz: 'In Progress',
      mockTest: 'Pending',
      finalExam: 'Pending',
    },
  },
];

// --- PART-TIME IT CLASS INITIAL DATA (SAT & SUN: G6-7 6:00-7:00 PM | G8-9 7:00-8:30 PM) ---
const INITIAL_IT_STUDENTS = [
  { id: 'st-1', name: 'A. R. Ahamed', grade: 'Grade 6', batch: 'Batch A (6:00 - 7:00 PM)', parentPhone: '077-3412890', attendanceSat: true, attendanceSun: true, examScore: 84, taskStatus: 'Completed', behaviorNote: 'Active in Scratch & MS Paint practicals' },
  { id: 'st-2', name: 'K. Fathima Zahra', grade: 'Grade 7', batch: 'Batch A (6:00 - 7:00 PM)', parentPhone: '071-5590231', attendanceSat: true, attendanceSun: false, examScore: 76, taskStatus: 'In Progress', behaviorNote: 'Missed Sunday class due to family event' },
  { id: 'st-3', name: 'M. S. Thashreef', grade: 'Grade 6', batch: 'Batch A (6:00 - 7:00 PM)', parentPhone: '076-8821340', attendanceSat: true, attendanceSun: true, examScore: 62, taskStatus: 'Pending', behaviorNote: 'Needs extra typing & file management practice' },
  { id: 'st-4', name: 'R. Nitharsan', grade: 'Grade 8', batch: 'Batch B (7:00 - 8:30 PM)', parentPhone: '077-9910452', attendanceSat: true, attendanceSun: true, examScore: 88, taskStatus: 'Completed', behaviorNote: 'Strong in HTML/CSS & Python basics' },
  { id: 'st-5', name: 'S. Ayesha Banu', grade: 'Grade 9', batch: 'Batch B (7:00 - 8:30 PM)', parentPhone: '075-4412908', attendanceSat: true, attendanceSun: true, examScore: 91, taskStatus: 'Completed', behaviorNote: 'Top scorer in O/L ICT foundation mock test' },
  { id: 'st-6', name: 'M. I. Hamzah', grade: 'Grade 9', batch: 'Batch B (7:00 - 8:30 PM)', parentPhone: '071-2239871', attendanceSat: false, attendanceSun: true, examScore: 54, taskStatus: 'Pending', behaviorNote: 'Late homework submission; parent informed' },
];

const INITIAL_IT_TASKS = [
  { id: 'itt-1', batch: 'Batch A (6:00 - 7:00 PM)', grade: 'Grade 6 & 7', title: 'MS Word Formatting & Poster Practical Worksheet', dueDate: 'Saturday 6:00 PM', status: 'Pending' },
  { id: 'itt-2', batch: 'Batch A (6:00 - 7:00 PM)', grade: 'Grade 6 & 7', title: 'Monthly Computer Hardware & OS Quiz (25 Marks)', dueDate: 'Sunday 6:30 PM', status: 'In Progress' },
  { id: 'itt-3', batch: 'Batch B (7:00 - 8:30 PM)', grade: 'Grade 8 & 9', title: 'HTML Web Page & Flowchart Assignment #04', dueDate: 'Saturday 7:00 PM', status: 'Pending' },
  { id: 'itt-4', batch: 'Batch B (7:00 - 8:30 PM)', grade: 'Grade 8 & 9', title: 'Term Practical Exam: Python & Number Systems', dueDate: 'Sunday 7:30 PM', status: 'Completed' },
];

const INITIAL_IT_COMPLAINTS = [
  { id: 'itc-1', studentName: 'M. I. Hamzah', grade: 'Grade 9', date: '2026-12-06', issue: 'Using phone during Python lab session & incomplete flowchart homework', actionTaken: 'Spoke with parent via call; agreed on weekly progress check', status: 'Open' },
  { id: 'itc-2', studentName: 'M. S. Thashreef', grade: 'Grade 6', date: '2026-11-30', issue: 'Disturbing adjacent PC student during typing test', actionTaken: 'Changed seating row; improved focus in next class', status: 'Resolved' },
];

const calculateStudentPerformance = (st) => {
  const attDays = Math.max(0, Number(st.attDays) || 0);
  const totalClassDays = Math.max(1, Number(st.totalClassDays) || 8);
  const attRate = Math.min(100, Math.round((attDays / totalClassDays) * 100));

  const bookKeepingRate = Math.min(100, Math.max(0, Number(st.bookKeepingRate) || 0));
  const answerRate = Math.min(100, Math.max(0, Number(st.answerRate) || 0));
  const timeMgmtRate = Math.min(100, Math.max(0, Number(st.timeMgmtRate) || 0));

  const overallPerformancePct = Math.round(
    (attRate + bookKeepingRate + answerRate + timeMgmtRate) / 4
  );

  return {
    attDays,
    totalClassDays,
    attRate,
    bookKeepingRate,
    answerRate,
    timeMgmtRate,
    overallPerformancePct,
  };
};

// --- HELPER: OUSL ELIGIBILITY & STRENGTH CALCULATOR ---
const calculateOuslEligibility = (sub) => {
  const m = sub.marks || {};
  const catTotal = (Number(m.cat1) || 0) + (Number(m.cat2) || 0);
  const catCount = Number(m.catCount) || 0;
  const catScore = (catTotal * catCount) / 100;

  const oqTotal = (Number(m.oq1) || 0) + (Number(m.oq2) || 0);
  const oqCount = Number(m.oqCount) || 0;
  const oqScore = (oqTotal * oqCount) / 100;

  const mpScore = (Number(m.mpMark) || 0) * 0.3;

  const labTotal = (Number(m.lab1) || 0) + (Number(m.lab2) || 0) + (Number(m.lab3) || 0) + (Number(m.lab4) || 0);
  const labCount = Number(m.labCount) || 0;
  const labScore = (labTotal * labCount) / 100;

  const labGatePassed = labScore >= 40;
  const totalX = Number((catScore + oqScore + mpScore + labScore).toFixed(2));
  const isOverallEligible = labGatePassed && totalX >= 40;

  const completedTasks = sub.enabledComponents.filter((k) => sub.statuses[k] === 'Done').length;
  const taskPct = sub.enabledComponents.length ? (completedTasks / sub.enabledComponents.length) * 100 : 0;
  const normalizedX = Math.min(100, Math.max(0, totalX));
  const strengthPct = Math.round(normalizedX * 0.65 + taskPct * 0.35);

  let strengthLabel = 'Weak — Needs Focus';
  let strengthColor = 'bg-rose-500';
  let strengthText = 'text-rose-700';
  if (strengthPct >= 70 && labGatePassed) {
    strengthLabel = 'Strong — Exam Ready';
    strengthColor = 'bg-emerald-500';
    strengthText = 'text-emerald-700';
  } else if (strengthPct >= 45 && labGatePassed) {
    strengthLabel = 'Moderate — Push Further';
    strengthColor = 'bg-amber-500';
    strengthText = 'text-amber-700';
  }

  return {
    catScore: Number(catScore.toFixed(2)),
    oqScore: Number(oqScore.toFixed(2)),
    mpScore: Number(mpScore.toFixed(2)),
    labScore: Number(labScore.toFixed(2)),
    labGatePassed,
    totalX,
    isOverallEligible,
    strengthPct,
    strengthLabel,
    strengthColor,
    strengthText,
  };
};

const INITIAL_WORK_TASKS = [
  {
    id: 'wk-1',
    title: 'Branch Morning Briefing & Daily Recovery Target Review',
    category: 'Work Meeting',
    clientOrRef: 'Branch Manager & Recovery Team',
    locationOrContact: 'Muttur Main Branch',
    priority: 'High',
    dueDate: 'Today 9:00 AM',
    status: 'Completed',
    notes: 'Reviewed weekly micro-finance & leasing collection targets.',
  },
  {
    id: 'wk-2',
    title: 'Field Visit: SME Business Loan Verification & Docs',
    category: 'Customer Visit',
    clientOrRef: 'Mr. M. R. Farook (#LN-4821)',
    locationOrContact: 'Kinniya Road • 077-4521890',
    priority: 'Urgent',
    dueDate: 'Today 11:30 AM',
    status: 'Pending',
    notes: 'Verify shop inventory, guarantor NIC copies & sign facility agreement.',
  },
  {
    id: 'wk-3',
    title: 'Overdue Installment Reminder & Promise-to-Pay Call',
    category: 'Call Follow-up',
    clientOrRef: 'Mrs. S. Kavitha (#LS-1904)',
    locationOrContact: '071-8834120',
    priority: 'Urgent',
    dueDate: 'Today 2:30 PM',
    status: 'In Progress',
    notes: 'Customer requested 2-day grace period; confirm payment slip before 4 PM.',
  },
  {
    id: 'wk-4',
    title: 'Upload Daily Collection Sheet & CRM Field Remarks',
    category: 'Branch/System Update',
    clientOrRef: 'Core Finance ERP Portal',
    locationOrContact: 'Branch System',
    priority: 'Normal',
    dueDate: 'Today 4:45 PM',
    status: 'Pending',
    notes: 'Update all customer visit outcomes before evening closing.',
  },
];

const INITIAL_DAILY_HABITS = [
  { id: 'dh-1', title: 'Early Wakeup (5:15 AM) & Fajr / Morning Prayer', time: '05:15 AM', checks: [true, true, true, true, true, false, false] },
  { id: 'dh-2', title: 'Drink 3L Water & Healthy Hydration', time: 'All Day', checks: [true, true, true, false, true, false, false] },
  { id: 'dh-3', title: 'Morning Exercise / Stretching (25 Mins)', time: '06:00 AM', checks: [true, false, true, true, false, false, false] },
  { id: 'dh-4', title: 'Finance Branch Work & Field Follow-ups', time: '08:30 AM', checks: [false, true, true, true, true, false, false] },
  { id: 'dh-5', title: 'OUSL Evening Lecture / Coding & Lab Study (2 Hrs)', time: '08:45 PM', checks: [true, true, false, true, true, false, false] },
  { id: 'dh-6', title: 'Digital Detox & Sleep Before 11:15 PM', time: '11:15 PM', checks: [true, true, true, false, false, false, false] },
];

const INITIAL_WEEKLY_TODO = {
  Sunday: [
    { id: 'w-sun-1', text: 'Plan OUSL week & sync Moodle deadlines', done: true },
    { id: 'w-sun-2', text: 'Prepare IT Class worksheets (G6–9)', done: true },
  ],
  Monday: [
    { id: 'w-mon-1', text: 'Submit branch weekly recovery pipeline', done: true },
    { id: 'w-mon-2', text: 'Complete DSA Lab 3 code & report', done: false },
  ],
  Tuesday: [
    { id: 'w-tue-1', text: 'Customer field visit: 3 pending loan files', done: false },
    { id: 'w-tue-2', text: 'Revise AI & ML lecture slides', done: false },
  ],
  Wednesday: [
    { id: 'w-wed-1', text: 'Mid-week call follow-up for arrears', done: false },
    { id: 'w-wed-2', text: 'Attempt OUSL Online Quiz before deadline', done: false },
  ],
  Thursday: [
    { id: 'w-thu-1', text: 'Update DBMS mini project ER diagram', done: false },
  ],
  Friday: [
    { id: 'w-fri-1', text: 'Close weekly finance branch CRM updates', done: false },
    { id: 'w-fri-2', text: 'Practice past paper for CAT 2', done: false },
  ],
  Saturday: [
    { id: 'w-sat-1', text: 'Conduct Weekend IT Classes (6:00–8:30 PM)', done: false },
    { id: 'w-sat-2', text: 'Attend OUSL practical lab / day school', done: false },
  ],
};

const INITIAL_EVERYDAY_HABITS = [
  { id: 'ev-1', title: 'Make bed & tidy room', checks: [true, true, true, true, true, false, false] },
  { id: 'ev-2', title: 'Check OUSL Moodle announcements', checks: [true, true, true, true, true, false, false] },
  { id: 'ev-3', title: 'Update branch CRM / call sheet', checks: [false, true, true, true, true, false, false] },
  { id: 'ev-4', title: 'Read 10 pages / tech article', checks: [true, true, false, true, false, false, false] },
  { id: 'ev-5', title: 'Plan next day top 3 priorities', checks: [true, true, true, true, false, false, false] },
];

const INITIAL_MONTHLY_TASKS = [
  { id: 'mo-1', title: 'Monthly salary & expense budget review', checks: [true, true, true, true, true, true, true, true, true, true, true, false] },
  { id: 'mo-2', title: 'Monthly branch recovery target closure', checks: [true, true, true, true, true, true, true, true, true, true, true, false] },
  { id: 'mo-3', title: 'Backup study notes & GitHub repos', checks: [true, true, true, true, true, true, true, true, true, true, true, false] },
  { id: 'mo-4', title: 'Review semester GPA & exam readiness', checks: [true, false, true, false, true, true, true, false, true, false, true, false] },
];

const INITIAL_QUARTERLY = [
  { id: 'q-1', title: 'Review personal savings & emergency fund', checks: [true, true, true, false] },
  { id: 'q-2', title: 'Evaluate work KPI & incentive milestones', checks: [true, true, true, false] },
  { id: 'q-3', title: 'Upgrade portfolio & resume with projects', checks: [true, false, true, false] },
  { id: 'q-4', title: 'Health & eye checkup (screen time care)', checks: [true, true, false, false] },
];

const INITIAL_SEMI_ANNUAL = [
  { id: 'sa-1', title: 'Semester 1 & 2 Final Exam Readiness Audit', checks: [true, false] },
  { id: 'sa-2', title: 'Laptop cleanup, OS & dev tools update', checks: [true, true] },
  { id: 'sa-3', title: '6-Month career & skill roadmap review', checks: [true, false] },
];

const INITIAL_ANNUALLY = [
  { id: 'an-1', month: 'J', title: 'Set annual academic & career goals', done: true },
  { id: 'an-2', month: 'F', title: 'Register OUSL Semester 1 courses', done: true },
  { id: 'an-3', month: 'M', title: 'Q1 Finance branch performance review', done: true },
  { id: 'an-4', month: 'A', title: 'Complete Sem 1 CAT 1 & Lab milestones', done: true },
  { id: 'an-5', month: 'M', title: 'Submit Sem 1 Mini Projects & TMAs', done: true },
  { id: 'an-6', month: 'J', title: 'Mid-year financial & savings audit', done: true },
  { id: 'an-7', month: 'J', title: 'Ace Semester 1 Final Examinations', done: true },
  { id: 'an-8', month: 'A', title: 'Register OUSL Semester 2 courses', done: true },
  { id: 'an-9', month: 'S', title: 'Build full-stack portfolio project', done: true },
  { id: 'an-10', month: 'O', title: 'Complete Sem 2 CATs & Lab Tests', done: true },
  { id: 'an-11', month: 'N', title: 'Mock test sprint for Sem 2 Finals', done: true },
  { id: 'an-12', month: 'D', title: 'Ace Sem 2 Final Exams & Year Review', done: false },
];

const DAY_THEME = {
  Sunday: { headerBg: 'bg-amber-500', border: 'border-amber-200', lightBg: 'bg-amber-50/60', check: 'text-amber-600' },
  Monday: { headerBg: 'bg-teal-600', border: 'border-teal-200', lightBg: 'bg-teal-50/60', check: 'text-teal-600' },
  Tuesday: { headerBg: 'bg-indigo-600', border: 'border-indigo-200', lightBg: 'bg-indigo-50/60', check: 'text-indigo-600' },
  Wednesday: { headerBg: 'bg-yellow-500', border: 'border-yellow-200', lightBg: 'bg-yellow-50/60', check: 'text-yellow-600' },
  Thursday: { headerBg: 'bg-emerald-600', border: 'border-emerald-200', lightBg: 'bg-emerald-50/60', check: 'text-emerald-600' },
  Friday: { headerBg: 'bg-sky-600', border: 'border-sky-200', lightBg: 'bg-sky-50/60', check: 'text-sky-600' },
  Saturday: { headerBg: 'bg-rose-500', border: 'border-rose-200', lightBg: 'bg-rose-50/60', check: 'text-rose-600' },
};

// --- REUSABLE SVG DONUT CHART COMPONENT ---
const ProgressDonutChart = ({
  completed,
  total,
  title,
  subtitle,
  primaryColor = '#10b981',
  trackColor = '#e2e8f0',
  size = 175,
}) => {
  const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);
  const pending = Math.max(0, total - completed);
  const strokeWidth = 17;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm flex flex-col items-center justify-between">
      <div className="w-full text-center mb-1">
        <h3 className="text-sm font-bold text-slate-800">{title}</h3>
        {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
      </div>

      <div className="relative flex items-center justify-center my-2" style={{ width: size, height: size }}>
        <svg className="transform -rotate-90" width={size} height={size}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke={trackColor}
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke={primaryColor}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-500 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-extrabold text-slate-900">{percentage}%</span>
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Completed</span>
        </div>
      </div>

      <div className="w-full grid grid-cols-2 gap-2 mt-2 pt-3 border-t border-slate-100 text-xs">
        <div className="flex items-center justify-between bg-slate-50 px-3 py-1.5 rounded-lg">
          <span className="flex items-center gap-1.5 font-medium text-slate-600">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: primaryColor }} />
            Done
          </span>
          <span className="font-bold text-slate-800">{completed}</span>
        </div>
        <div className="flex items-center justify-between bg-slate-50 px-3 py-1.5 rounded-lg">
          <span className="flex items-center gap-1.5 font-medium text-slate-600">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
            Pending
          </span>
          <span className="font-bold text-slate-800">{pending}</span>
        </div>
      </div>
    </div>
  );
};

// --- MULTI-SEGMENT SVG DONUT FOR WORK OPERATIONS ---
const WorkBreakdownDonut = ({ workTasks }) => {
  const size = 175;
  const strokeWidth = 18;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const counts = WORK_CATEGORIES.map((cat) => ({
    category: cat,
    count: workTasks.filter((t) => t.category === cat).length,
    color: WORK_CATEGORY_STYLES[cat].color,
  }));

  const total = workTasks.length;
  let cumulativePercent = 0;

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm flex flex-col items-center justify-between">
      <div className="w-full text-center mb-1">
        <h3 className="text-sm font-bold text-slate-800">Finance Work Operations</h3>
        <p className="text-xs text-slate-500 mt-0.5">Meetings, Visits, Calls & Updates</p>
      </div>

      <div className="relative flex items-center justify-center my-2" style={{ width: size, height: size }}>
        <svg className="transform -rotate-90" width={size} height={size}>
          {total === 0 ? (
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="transparent"
              stroke="#e2e8f0"
              strokeWidth={strokeWidth}
            />
          ) : (
            counts.map((seg) => {
              if (seg.count === 0) return null;
              const pct = seg.count / total;
              const dashArray = `${pct * circumference} ${circumference}`;
              const dashOffset = -cumulativePercent * circumference;
              cumulativePercent += pct;
              return (
                <circle
                  key={seg.category}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="transparent"
                  stroke={seg.color}
                  strokeWidth={strokeWidth}
                  strokeDasharray={dashArray}
                  strokeDashoffset={dashOffset}
                  className="transition-all duration-500"
                />
              );
            })
          )}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-extrabold text-slate-900">{total}</span>
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Work Tasks</span>
        </div>
      </div>

      <div className="w-full grid grid-cols-2 gap-1.5 mt-2 pt-3 border-t border-slate-100 text-[11px]">
        {counts.map((c) => (
          <div key={c.category} className="flex items-center justify-between bg-slate-50 px-2.5 py-1 rounded-md">
            <span className="flex items-center gap-1.5 text-slate-600 truncate">
              <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: c.color }} />
              <span className="truncate">{c.category.replace('Branch/System ', '')}</span>
            </span>
            <span className="font-bold text-slate-800 ml-1">{c.count}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

// Helper Functions (uniqueId & gradeRank)
const getGradeCode = (grade = '') => {
  const match = String(grade).match(/(\d+)/);
  return match ? `G${match[1]}` : 'G6';
};

const generateNextUniqueId = (studentsList, grade) => {
  const code = getGradeCode(grade);
  const prefix = `IT-${code}-`;
  let maxNum = 0;

  (studentsList || []).forEach((st) => {
    const uid = String(st.uniqueId || '');
    if (uid.startsWith(prefix)) {
      const num = parseInt(uid.slice(prefix.length), 10);
      if (!Number.isNaN(num) && num > maxNum) {
        maxNum = num;
      }
    }
  });

  return `${prefix}${String(maxNum + 1).padStart(2, '0')}`;
};

const computeGradeRankedStudents = (studentsList) => {
  const list = Array.isArray(studentsList) ? studentsList : [];
  const withIds = list.map((st, idx) => ({
    ...st,
    uniqueId: st.uniqueId || `IT-${getGradeCode(st.grade)}-${String(idx + 1).padStart(2, '0')}`,
  }));

  const gradeGroups = {};
  withIds.forEach((st) => {
    const g = st.grade || 'Grade 6';
    if (!gradeGroups[g]) gradeGroups[g] = [];
    gradeGroups[g].push(st);
  });

  const rankLookup = {};
  Object.entries(gradeGroups).forEach(([g, groupStudents]) => {
    const sorted = [...groupStudents].sort(
      (a, b) => (Number(b.examScore) || 0) - (Number(a.examScore) || 0)
    );
    let currentRank = 1;
    sorted.forEach((student, i) => {
      if (i > 0 && (Number(student.examScore) || 0) < (Number(sorted[i - 1].examScore) || 0)) {
        currentRank = i + 1;
      }
      rankLookup[student.id] = {
        gradeRank: currentRank,
        gradeTotal: sorted.length,
        gradeKey: g,
      };
    });
  });

  return withIds.map((st) => ({
    ...st,
    gradeRank: rankLookup[st.id]?.gradeRank ?? 1,
    gradeTotal: rankLookup[st.id]?.gradeTotal ?? 1,
  }));
};

 // Persistent state loader
  const loadState = (key, fallback) => {
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : fallback;
    } catch {
      return fallback;
    }
  };

// --- MAIN APPLICATION ---
export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [toastMessage, setToastMessage] = useState('');
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [weeklyNewInputs, setWeeklyNewInputs] = useState({});
  const [astroSyncData, setAstroSyncData] = useState(() => loadState('ousl_fin_astro_sync_v1', null));


  // --- PARENT READ-ONLY PORTAL STATE ---
  const urlParams = useMemo(() => new URLSearchParams(window.location.search), []);
  const isParentView = urlParams.get('view') === 'parent';
  const preselectedStudentId = urlParams.get('id') || '';
  const [parentSelectedId, setParentSelectedId] = useState(preselectedStudentId);

  // Lock-Screen Push State & Handlers
  const [pushSubscriptions, setPushSubscriptions] = useState([]);
  const [pushStatus, setPushStatus] = useState('idle');

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const enableLockScreenPush = async () => {
    try {
      setPushStatus('loading');
      if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
        showToast('Push notifications are not supported on this browser.');
        setPushStatus('error');
        return;
      }

      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        showToast('Please allow Notifications in browser/phone settings!');
        setPushStatus('denied');
        return;
      }

      const registration = await navigator.serviceWorker.register('/sw.js');
      await navigator.serviceWorker.ready;

      let subscription = await registration.pushManager.getSubscription();
      if (!subscription) {
        subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
        });
      }

      const subJson = subscription.toJSON();
      setPushSubscriptions((prev) => {
        const exists = prev.some((s) => s.endpoint === subJson.endpoint);
        return exists ? prev : [...prev, subJson];
      });

      setPushStatus('subscribed');
      showToast('Lock-Screen Push Enabled! Redmi 13 synced.');
    } catch (err) {
      console.error('Push subscribe error:', err);
      setPushStatus('error');
      showToast('Push setup error: ' + err.message);
    }
  };

  const sendTestLockScreenPush = async () => {
    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();
      if (!subscription) {
        showToast("First click 'Enable Lock-Screen Push' button!");
        return;
      }
      const res = await fetch('/api/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subscription: subscription.toJSON(),
          title: '🔔 AIRA OS Lock-Screen Alert',
          body: 'Super Aravinth! Unnoda Redmi 13 lock-screen notifications 100% live-la work aagudhu!',
        }),
      });
      if (res.ok) {
        showToast('Test Push Sent! Phone screen lock panni check pannunga!');
      } else {
        const errData = await res.json();
        showToast('Push Error: ' + (errData.error || 'Check Vercel Env Variables'));
      }
    } catch (err) {
      showToast('Network Error: ' + err.message);
    }
  };

  // Firebase Cloud Sync & Backup Refs/State
  const fileInputRef = useRef(null);
  const dbRef = useRef(null);
  const isRemoteUpdateRef = useRef(false);
  const hasPulledCloudRef = useRef(false);
  const [syncModalOpen, setSyncModalOpen] = useState(false);
  const [syncStatus, setSyncStatus] = useState('offline'); // 'offline' | 'connecting' | 'synced' | 'syncing' | 'error'
  const [lastSyncedAt, setLastSyncedAt] = useState('');
  const [syncErrorMsg, setSyncErrorMsg] = useState('');
  const [syncRoomId, setSyncRoomId] = useState(() => {
    try {
      return localStorage.getItem('ousl_fin_sync_room') || 'ousl-finance-personal-os';
    } catch {
      return 'ousl-finance-personal-os';
    }
  });
  const [savedFirebaseConfig, setSavedFirebaseConfig] = useState(() => {
    try {
      const raw = localStorage.getItem('ousl_fin_fb_config');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [roomInputText, setRoomInputText] = useState(syncRoomId);
  const [configInputText, setConfigInputText] = useState(() => {
    try {
      return localStorage.getItem('ousl_fin_fb_config') || '';
    } catch {
      return '';
    }
  });

  // AIRA AI Assistant State (Gemini / Groq / OpenAI)
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false);
  const [aiSettingsOpen, setAiSettingsOpen] = useState(false);
  const [aiProvider, setAiProvider] = useState(() => localStorage.getItem('ousl_fin_ai_provider') || 'gemini');
  const [aiApiKey, setAiApiKey] = useState(() => localStorage.getItem('ousl_fin_ai_key') || '');
  const [aiInput, setAiInput] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiMessages, setAiMessages] = useState([
    {
      id: 'welcome-aira',
      role: 'assistant',
      text: 'Vanakkam bro! I am AIRA, your personal OUSL SE, Finance Work & Weekend IT Class co-pilot. Ask me about your exam eligibility, weak subjects, parent WhatsApp messages, or tell me to add new tasks!',
      actions: [],
    },
  ]);
  const aiChatEndRef = useRef(null);


  const [subjects, setSubjects] = useState(() => loadState('ousl_fin_subjects_v2', INITIAL_SUBJECTS));
  const [selectedSemester, setSelectedSemester] = useState(2);
  const [configuringSubjectId, setConfiguringSubjectId] = useState(null);
  const [calculatorSubjectId, setCalculatorSubjectId] = useState(null);
  const [showAddSubjectModal, setShowAddSubjectModal] = useState(false);

  // Part-Time IT Class State (Sat & Sun 6:00 PM - 8:30 PM)
  const [itStudents, setItStudents] = useState(() => loadState('ousl_fin_it_students_v1', INITIAL_IT_STUDENTS));
  const [itTasks, setItTasks] = useState(() => loadState('ousl_fin_it_tasks_v1', INITIAL_IT_TASKS));
  const [itComplaints, setItComplaints] = useState(() => loadState('ousl_fin_it_complaints_v1', INITIAL_IT_COMPLAINTS));
  const [itBatchFilter, setItBatchFilter] = useState('All');
  const [newItStudentName, setNewItStudentName] = useState('');
  const [newItStudentGrade, setNewItStudentGrade] = useState('Grade 6');
  const [newItStudentPhone, setNewItStudentPhone] = useState('');
  const [newItTaskTitle, setNewItTaskTitle] = useState('');
  const [newItTaskBatch, setNewItTaskBatch] = useState('Batch A (6:00 - 7:00 PM)');
  const [newItTaskDue] = useState('Saturday 6:00 PM');
  const [newComplaintStudent, setNewComplaintStudent] = useState('');
  const [newComplaintGrade, setNewComplaintGrade] = useState('Grade 8');
  const [newComplaintIssue, setNewComplaintIssue] = useState('');
  const [newComplaintAction, setNewComplaintAction] = useState('');

  // Ranked Students State + URL ?id= Lookup
  const rankedItStudents = useMemo(() => computeGradeRankedStudents(itStudents), [itStudents]);

useEffect(() => {
  if (!preselectedStudentId || rankedItStudents.length === 0) return;
  const matched = rankedItStudents.find(
    (s) =>
      s.uniqueId.toLowerCase() === preselectedStudentId.toLowerCase() ||
      s.id.toLowerCase() === preselectedStudentId.toLowerCase()
  );
  if (matched && matched.id !== parentSelectedId) {
    setParentSelectedId(matched.id);
  }
}, [preselectedStudentId, rankedItStudents, parentSelectedId]);


  // New Subject Form State
  const [newSubCode, setNewSubCode] = useState('');
  const [newSubName, setNewSubName] = useState('');
  const [newSubExamDate, setNewSubExamDate] = useState('2026-12-28');
  const [newSubComponents, setNewSubComponents] = useState([
    'lecture',
    'lab1',
    'lab2',
    'cat1',
    'cat2',
    'assessment',
    'onlineQuiz',
    'mockTest',
    'finalExam',
  ]);

  // Finance Work State
  const [workTasks, setWorkTasks] = useState(() => loadState('ousl_fin_work_v2', INITIAL_WORK_TASKS));
  const [workFilter, setWorkFilter] = useState('All');
  const [newWorkTitle, setNewWorkTitle] = useState('');
  const [newWorkCategory, setNewWorkCategory] = useState('Call Follow-up');
  const [newWorkClient, setNewWorkClient] = useState('');
  const [newWorkLocation, setNewWorkLocation] = useState('');
  const [newWorkPriority, setNewWorkPriority] = useState('High');
  const [newWorkDue, setNewWorkDue] = useState('');
  const [newWorkNotes, setNewWorkNotes] = useState('');

  // Daily Habits & Master To-Do State
  const [dailyHabits, setDailyHabits] = useState(() => loadState('ousl_fin_daily_v2', INITIAL_DAILY_HABITS));
  const [newHabitTitle, setNewHabitTitle] = useState('');
  const [newHabitTime, setNewHabitTime] = useState('');

  const [weeklyTodo, setWeeklyTodo] = useState(() => loadState('ousl_fin_weekly_v2', INITIAL_WEEKLY_TODO));
  const [everydayHabits, setEverydayHabits] = useState(() => loadState('ousl_fin_everyday_v2', INITIAL_EVERYDAY_HABITS));
  const [monthlyTasks, setMonthlyTasks] = useState(() => loadState('ousl_fin_monthly_v2', INITIAL_MONTHLY_TASKS));
  const [quarterlyTasks, setQuarterlyTasks] = useState(() => loadState('ousl_fin_quarterly_v2', INITIAL_QUARTERLY));
  const [semiAnnualTasks, setSemiAnnualTasks] = useState(() => loadState('ousl_fin_semi_v2', INITIAL_SEMI_ANNUAL));
  const [annuallyTasks, setAnnuallyTasks] = useState(() => loadState('ousl_fin_annual_v2', INITIAL_ANNUALLY));

  // Save to localStorage
  useEffect(() => localStorage.setItem('ousl_fin_subjects_v2', JSON.stringify(subjects)), [subjects]);
  useEffect(() => localStorage.setItem('ousl_fin_it_students_v1', JSON.stringify(itStudents)), [itStudents]);
  useEffect(() => localStorage.setItem('ousl_fin_it_tasks_v1', JSON.stringify(itTasks)), [itTasks]);
  useEffect(() => localStorage.setItem('ousl_fin_it_complaints_v1', JSON.stringify(itComplaints)), [itComplaints]);
  useEffect(() => localStorage.setItem('ousl_fin_work_v2', JSON.stringify(workTasks)), [workTasks]);
  useEffect(() => localStorage.setItem('ousl_fin_daily_v2', JSON.stringify(dailyHabits)), [dailyHabits]);
  useEffect(() => localStorage.setItem('ousl_fin_weekly_v2', JSON.stringify(weeklyTodo)), [weeklyTodo]);
  useEffect(() => localStorage.setItem('ousl_fin_everyday_v2', JSON.stringify(everydayHabits)), [everydayHabits]);
  useEffect(() => localStorage.setItem('ousl_fin_monthly_v2', JSON.stringify(monthlyTasks)), [monthlyTasks]);
  useEffect(() => localStorage.setItem('ousl_fin_quarterly_v2', JSON.stringify(quarterlyTasks)), [quarterlyTasks]);
  useEffect(() => localStorage.setItem('ousl_fin_semi_v2', JSON.stringify(semiAnnualTasks)), [semiAnnualTasks]);
  useEffect(() => localStorage.setItem('ousl_fin_annual_v2', JSON.stringify(annuallyTasks)), [annuallyTasks]);
  useEffect(() => localStorage.setItem('ousl_fin_ai_provider', aiProvider), [aiProvider]);
  useEffect(() => localStorage.setItem('ousl_fin_ai_key', aiApiKey), [aiApiKey]);
  useEffect(() => localStorage.setItem('ousl_fin_astro_sync_v1', JSON.stringify(astroSyncData)), [astroSyncData]);

  // --- REALTIME DB SYNC FOR PARENT VIEW & AUTO-PUSH FROM ADMIN ---
  useEffect(() => {
    if (RTDB_BASE_URL.includes("YOUR-PROJECT-ID")) return;
    const studentsUrl = `${RTDB_BASE_URL}/it_students_public.json`;

    if (isParentView) {
      const fetchParentStudents = async () => {
        try {
          const res = await fetch(studentsUrl);
          if (!res.ok) return;
          const data = await res.json();
          if (Array.isArray(data) && data.length > 0) {
            setItStudents(data);
          }
        } catch (err) {
          console.error("Parent student fetch error:", err);
        }
      };
      fetchParentStudents();
      const poll = setInterval(fetchParentStudents, 10000);
      return () => clearInterval(poll);
    } else {
      fetch(studentsUrl, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(itStudents),
      }).catch(() => {});
    }
  }, [itStudents, isParentView]);

  useEffect(() => {
    aiChatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [aiMessages, aiDrawerOpen]);

  // --- FIREBASE FIRESTORE REAL-TIME SYNC ---
  const pushLocalStateToFirestore = async (dbInstance, room, silent = true) => {
    if (!dbInstance || !room) return;
    try {
      setSyncStatus('syncing');
      const docRef = doc(dbInstance, 'task_os_rooms', room);
      await setDoc(
        docRef,
        {
          updatedAt: new Date().toISOString(),
          subjects,
          itStudents,
          itTasks,
          itComplaints,
          workTasks,
          dailyHabits,
          weeklyTodo,
          everydayHabits,
          monthlyTasks,
          quarterlyTasks,
          semiAnnualTasks,
          annuallyTasks,
          pushSubscriptions,
          astrologyData: astroSyncData,
          aiConfig: { provider: aiProvider, apiKey: aiApiKey },
        },
        { merge: true }
      );
      setSyncStatus('synced');
      setLastSyncedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      if (!silent) showToast('Pushed local data to Cloud!');
    } catch (err) {
      setSyncStatus('error');
      setSyncErrorMsg(err?.message || 'Failed to write to Firestore');
    }
  };

  // --- AUTO-IMPORT GOOGLE FORM COMPLAINTS FROM FIREBASE REALTIME DB ---
  useEffect(() => {
    const RTDB_COMPLAINTS_URL =
      "https://task-management-system-dd988-default-rtdb.firebaseio.com/external_it_complaints.json";

    if (RTDB_COMPLAINTS_URL.includes("YOUR-PROJECT-ID")) return;

    const syncExternalComplaints = async () => {
      try {
        const res = await fetch(RTDB_COMPLAINTS_URL);
        if (!res.ok) return;
        const raw = await res.json();
        if (!raw || typeof raw !== "object") return;

        const incomingList = Object.entries(raw).map(([pushKey, item]) => ({
          id: item.externalId || `gf-${pushKey}`,
          studentName: item.studentName || "Unknown Student",
          grade: item.grade || "Grade 8",
          date: item.date || new Date().toISOString().slice(0, 10),
          issue: item.issue || "",
          actionTaken: item.actionTaken || "Submitted via Google Form",
          status: item.status || "Open",
        }));

        setItComplaints((prev) => {
          const existingIds = new Set(prev.map((c) => c.id));
          const brandNew = incomingList.filter((c) => !existingIds.has(c.id));
          if (brandNew.length === 0) return prev;
          showToast(`${brandNew.length} new Google Form complaint(s) synced!`);
          return [...brandNew, ...prev];
        });
      } catch (err) {
        console.error("Google Form complaint sync error:", err);
      }
    };

    syncExternalComplaints();
    const timer = setInterval(syncExternalComplaints, 15000); // Every 15s check pannum
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!savedFirebaseConfig || !syncRoomId) {
      setSyncStatus('offline');
      return;
    }
    let unsubscribe = () => {};
    try {
      setSyncStatus('connecting');
      setSyncErrorMsg('');
      const appName = `task-os-${savedFirebaseConfig.projectId || 'default'}`;
      const existing = getApps().find((a) => a.name === appName);
      const fbApp = existing ? getApp(appName) : initializeApp(savedFirebaseConfig, appName);
      const db = getFirestore(fbApp);
      dbRef.current = db;

      const docRef = doc(db, 'task_os_rooms', syncRoomId);
      unsubscribe = onSnapshot(
        docRef,
        (snap) => {
          if (snap.metadata?.hasPendingWrites) return;
          if (snap.exists()) {
            const data = snap.data();
            isRemoteUpdateRef.current = true;
            hasPulledCloudRef.current = true;
            if (Array.isArray(data.subjects)) setSubjects(data.subjects);
            if (Array.isArray(data.itStudents)) setItStudents(data.itStudents);
            if (Array.isArray(data.itTasks)) setItTasks(data.itTasks);
            if (Array.isArray(data.itComplaints)) setItComplaints(data.itComplaints);
            if (Array.isArray(data.workTasks)) setWorkTasks(data.workTasks);
            if (Array.isArray(data.dailyHabits)) setDailyHabits(data.dailyHabits);
            if (data.weeklyTodo && typeof data.weeklyTodo === 'object') setWeeklyTodo(data.weeklyTodo);
            if (Array.isArray(data.everydayHabits)) setEverydayHabits(data.everydayHabits);
            if (Array.isArray(data.monthlyTasks)) setMonthlyTasks(data.monthlyTasks);
            if (Array.isArray(data.quarterlyTasks)) setQuarterlyTasks(data.quarterlyTasks);
            if (Array.isArray(data.semiAnnualTasks)) setSemiAnnualTasks(data.semiAnnualTasks);
            if (Array.isArray(data.annuallyTasks)) setAnnuallyTasks(data.annuallyTasks);
            if (Array.isArray(data.pushSubscriptions)) {
              setPushSubscriptions(data.pushSubscriptions);
              if (data.pushSubscriptions.length > 0) setPushStatus('subscribed');
            }
            if (data.astrologyData) { // <-- idha puthusa add pannunga
              setAstroSyncData(data.astrologyData);
            }
            if (data.aiConfig && typeof data.aiConfig === 'object') {
              if (data.aiConfig.provider) setAiProvider(data.aiConfig.provider);
              if (data.aiConfig.apiKey) setAiApiKey(data.aiConfig.apiKey);
            }
            setSyncStatus('synced');
            setLastSyncedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
            setTimeout(() => {
              isRemoteUpdateRef.current = false;
            }, 1200);
          } else {
            hasPulledCloudRef.current = true;
            pushLocalStateToFirestore(db, syncRoomId, true);
          }
        },
        (err) => {
          setSyncStatus('error');
          setSyncErrorMsg(err?.message || 'Firestore listener error. Check Firestore rules.');
        }
      );
    } catch (err) {
      setSyncStatus('error');
      setSyncErrorMsg(err?.message || 'Invalid Firebase configuration.');
    }

    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, [savedFirebaseConfig, syncRoomId]);

  // Debounced auto-push on local state changes
  useEffect(() => {
    if (!dbRef.current || !savedFirebaseConfig || !hasPulledCloudRef.current || isRemoteUpdateRef.current) return;
    const timer = setTimeout(() => {
      pushLocalStateToFirestore(dbRef.current, syncRoomId, true);
    }, 1500);
    return () => clearTimeout(timer);
  }, [
    subjects,
    itStudents,
    itTasks,
    itComplaints,
    workTasks,
    dailyHabits,
    weeklyTodo,
    everydayHabits,
    monthlyTasks,
    quarterlyTasks,
    semiAnnualTasks,
    annuallyTasks,
    pushSubscriptions,
    astroSyncData,
    aiProvider,
    aiApiKey,
  ]);

  const handleSaveCloudConfig = (e) => {
    e.preventDefault();
    setSyncErrorMsg('');
    const cleanedRoom = roomInputText.trim() || 'ousl-finance-personal-os';
    try {
      const raw = configInputText.trim();
      const jsonNormalized = raw
        .replace(/const\s+\w+\s*=\s*/g, '')
        .replace(/;+\s*$/g, '')
        .replace(/([{,]\s*)([a-zA-Z0-9_]+)\s*:/g, '$1"$2":')
        .replace(/'/g, '"');
      const parsed = JSON.parse(jsonNormalized);
      if (!parsed.apiKey || !parsed.projectId) {
        throw new Error('Config must include at least apiKey and projectId.');
      }
      localStorage.setItem('ousl_fin_fb_config', JSON.stringify(parsed));
      localStorage.setItem('ousl_fin_sync_room', cleanedRoom);
      setSyncRoomId(cleanedRoom);
      setSavedFirebaseConfig(parsed);
      setSyncModalOpen(false);
      showToast('Connected to Firebase Cloud Sync!');
    } catch (err) {
      setSyncErrorMsg(`Could not parse Firebase config: ${err.message}`);
    }
  };

  const handleForcePullFromCloud = async () => {
    if (!dbRef.current || !syncRoomId) return;
    try {
      setSyncStatus('syncing');
      const docRef = doc(dbRef.current, 'task_os_rooms', syncRoomId);
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        const data = snap.data();
        isRemoteUpdateRef.current = true;
        hasPulledCloudRef.current = true;
        if (Array.isArray(data.subjects)) setSubjects(data.subjects);
        if (Array.isArray(data.itStudents)) setItStudents(data.itStudents);
        if (Array.isArray(data.itTasks)) setItTasks(data.itTasks);
        if (Array.isArray(data.itComplaints)) setItComplaints(data.itComplaints);
        if (Array.isArray(data.workTasks)) setWorkTasks(data.workTasks);
        if (Array.isArray(data.dailyHabits)) setDailyHabits(data.dailyHabits);
        if (data.weeklyTodo) setWeeklyTodo(data.weeklyTodo);
        if (Array.isArray(data.everydayHabits)) setEverydayHabits(data.everydayHabits);
        if (Array.isArray(data.monthlyTasks)) setMonthlyTasks(data.monthlyTasks);
        if (Array.isArray(data.quarterlyTasks)) setQuarterlyTasks(data.quarterlyTasks);
        if (Array.isArray(data.semiAnnualTasks)) setSemiAnnualTasks(data.semiAnnualTasks);
        if (Array.isArray(data.annuallyTasks)) setAnnuallyTasks(data.annuallyTasks);
        if (Array.isArray(data.pushSubscriptions)) setPushSubscriptions(data.pushSubscriptions);
        if (data.astrologyData) setAstroSyncData(data.astrologyData);
        if (data.aiConfig && typeof data.aiConfig === 'object') {
          if (data.aiConfig.provider) setAiProvider(data.aiConfig.provider);
          if (data.aiConfig.apiKey) setAiApiKey(data.aiConfig.apiKey);
        }
        setSyncStatus('synced');
        showToast('Pulled latest tasks from Cloud!');
        setTimeout(() => {
          isRemoteUpdateRef.current = false;
        }, 1200);
      } else {
        setSyncStatus('synced');
        showToast('No cloud document found yet for this Room ID.');
      }
    } catch (err) {
      setSyncStatus('error');
      setSyncErrorMsg(err?.message || 'Pull failed');
    }
  };

  const handleImportJSON = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target.result);
        if (Array.isArray(data.subjects)) setSubjects(data.subjects);
        if (Array.isArray(data.itStudents)) setItStudents(data.itStudents);
        if (Array.isArray(data.itTasks)) setItTasks(data.itTasks);
        if (Array.isArray(data.itComplaints)) setItComplaints(data.itComplaints);
        if (Array.isArray(data.workTasks)) setWorkTasks(data.workTasks);
        if (Array.isArray(data.dailyHabits)) setDailyHabits(data.dailyHabits);
        if (data.weeklyTodo) setWeeklyTodo(data.weeklyTodo);
        if (Array.isArray(data.everydayHabits)) setEverydayHabits(data.everydayHabits);
        if (Array.isArray(data.monthlyTasks)) setMonthlyTasks(data.monthlyTasks);
        if (Array.isArray(data.quarterlyTasks)) setQuarterlyTasks(data.quarterlyTasks);
        if (Array.isArray(data.semiAnnualTasks)) setSemiAnnualTasks(data.semiAnnualTasks);
        if (Array.isArray(data.annuallyTasks)) setAnnuallyTasks(data.annuallyTasks);
        showToast('Backup restored successfully!');
      } catch {
        showToast('Invalid JSON backup file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // --- AIRA AI ASSISTANT HANDLERS ---
  const buildLiveAppContext = () => {
    const academicSummary = subjects.map((s) => {
      const calc = calculateOuslEligibility(s);
      return {
        sem: s.semester,
        code: s.code,
        name: s.name,
        examDate: s.examDate,
        labScore: calc.labScore,
        labGatePassed: calc.labGatePassed,
        totalX: calc.totalX,
        eligible: calc.isOverallEligible,
        strengthPct: calc.strengthPct,
        strengthLabel: calc.strengthLabel,
      };
    });

    const pendingWork = workTasks
      .filter((w) => w.status !== 'Completed')
      .map((w) => ({
        title: w.title,
        category: w.category,
        client: w.clientOrRef,
        priority: w.priority,
        due: w.dueDate,
        status: w.status,
      }));

    const itSummary = {
      students: itStudents.map((st) => ({
        name: st.name,
        grade: st.grade,
        batch: st.batch,
        parentPhone: st.parentPhone,
        satPresent: st.attendanceSat,
        sunPresent: st.attendanceSun,
        examScore: st.examScore,
        taskStatus: st.taskStatus,
      })),
      openComplaints: itComplaints.filter((c) => c.status === 'Open'),
    };

    const todayTodos = weeklyTodo[FULL_DAYS[new Date().getDay()]] || [];

    return JSON.stringify({
      today: FULL_DAYS[new Date().getDay()],
      ouslSubjects: academicSummary,
      pendingFinanceWork: pendingWork,
      weekendItClass: itSummary,
      todayWeeklyTodos: todayTodos,
    });
  };

  const handleExecuteAiAction = (action) => {
    if (!action || !action.title) return;
    if (action.type === 'work') {
      const newWork = {
        id: `wk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: action.title,
        category: WORK_CATEGORIES.includes(action.category) ? action.category : 'Call Follow-up',
        clientOrRef: action.client || 'AIRA Scheduled',
        locationOrContact: 'Muttur Branch',
        priority: ['Urgent', 'High', 'Normal'].includes(action.priority) ? action.priority : 'High',
        dueDate: action.dueDate || 'Today',
        status: 'Pending',
        notes: 'Added via AIRA AI Assistant',
      };
      setWorkTasks((prev) => [newWork, ...prev]);
      showToast(`Added to Finance CRM: ${action.title}`);
    } else if (action.type === 'complaint') {
      const newComp = {
        id: `itc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        studentName: action.studentName || 'IT Student',
        grade: action.grade || 'Grade 8',
        date: new Date().toISOString().slice(0, 10),
        issue: action.title,
        actionTaken: 'Logged via AIRA AI Assistant',
        status: 'Open',
      };
      setItComplaints((prev) => [newComp, ...prev]);
      showToast(`Logged IT Class Complaint: ${action.title}`);
    } else {
      const todayDay = FULL_DAYS[new Date().getDay()];
      setWeeklyTodo((prev) => ({
        ...prev,
        [todayDay]: [
          ...(prev[todayDay] || []),
          { id: `w-${todayDay}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, text: action.title, done: false },
        ],
      }));
      showToast(`Added to ${todayDay} To-Do: ${action.title}`);
    }
  };

  const handleAstroAddWeeklyTodo = (text) => {
    if (!text) return;
    setWeeklyTodo((prev) => ({
      ...prev,
      [currentDayName]: [
        ...(prev[currentDayName] || []),
        { id: `w-${currentDayName}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`, text, done: false },
      ],
    }));
  };

  const handleSendAiPrompt = async (overridePrompt) => {
    const promptText = (overridePrompt !== undefined ? overridePrompt : aiInput).trim();
    if (!promptText || aiLoading) return;

    if (!aiApiKey.trim()) {
      setAiSettingsOpen(true);
      showToast('Please enter your Gemini, Groq, or OpenAI API key first!');
      return;
    }

    const userMsg = { id: `u-${Date.now()}`, role: 'user', text: promptText, actions: [] };
    setAiMessages((prev) => [...prev, userMsg]);
    if (overridePrompt === undefined) setAiInput('');
    setAiLoading(true);

    const systemInstruction = `You are AIRA, an intelligent, encouraging personal productivity assistant for a 2nd-year OUSL BSc Software Engineering student in Sri Lanka who also works at a finance company (Muttur branch) and teaches part-time weekend IT classes (Grade 6-7: Sat/Sun 6-7 PM, Grade 8-9: Sat/Sun 7-8:30 PM).
Respond clearly, concisely, and naturally (using friendly English or Tanglish if the user speaks Tanglish).
Here is the user's LIVE app data right now:
${buildLiveAppContext()}

IMPORTANT ACTION RULE:
Whenever the user asks you to add/schedule tasks, follow-ups, study goals, or complaints—OR when you recommend concrete next-step tasks—append a valid JSON block at the very end of your response using this exact format so the UI can render one-click Add buttons:
\`\`\`json
{"actions": [{"type": "todo", "title": "Revise EEI4362 Lab 3 & 4", "priority": "High"}, {"type": "work", "title": "Call overdue customer", "category": "Call Follow-up", "priority": "Urgent"}]}
\`\`\`
Valid "type" values: "todo" (for study/personal tasks), "work" (for finance branch/customer tasks), "complaint" (for IT student issues). Keep responses well-structured with bullet points.`;

    try {
      let rawReply = '';
      if (aiProvider === 'gemini') {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(
            aiApiKey.trim()
          )}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: systemInstruction }] },
              contents: [{ role: 'user', parts: [{ text: promptText }] }],
              generationConfig: { temperature: 0.6 },
            }),
          }
        );
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error?.message || 'Gemini API request failed');
        rawReply = data?.candidates?.[0]?.content?.parts?.[0]?.text || 'No response generated.';
      } else {
        const endpoint =
          aiProvider === 'groq'
            ? 'https://api.groq.com/openai/v1/chat/completions'
            : 'https://api.openai.com/v1/chat/completions';
        const model = aiProvider === 'groq' ? 'llama-3.3-70b-versatile' : 'gpt-4o-mini';

        const res = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${aiApiKey.trim()}`,
          },
          body: JSON.stringify({
            model,
            messages: [
              { role: 'system', content: systemInstruction },
              { role: 'user', content: promptText },
            ],
            temperature: 0.6,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error?.message || `${aiProvider.toUpperCase()} API request failed`);
        rawReply = data?.choices?.[0]?.message?.content || 'No response generated.';
      }

      let parsedActions = [];
      let cleanText = rawReply;
      const jsonMatch = rawReply.match(/```json\s*([\s\S]*?)```/i);
      if (jsonMatch) {
        try {
          const parsed = JSON.parse(jsonMatch[1].trim());
          if (Array.isArray(parsed.actions)) {
            parsedActions = parsed.actions;
          }
          cleanText = rawReply.replace(jsonMatch[0], '').trim();
        } catch {
          // Keep text if JSON block wasn't strictly valid
        }
      }

      setAiMessages((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, role: 'assistant', text: cleanText, actions: parsedActions },
      ]);
    } catch (err) {
      setAiMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          text: `⚠️ AI Connection Error: ${err.message}. Check your API key in AIRA Settings (⚙️).`,
          actions: [],
        },
      ]);
    } finally {
      setAiLoading(false);
    }
  };

  // --- COMPUTED METRICS ---
  const stats = useMemo(() => {
    const dailyTotal = dailyHabits.length * 7;
    const dailyDone = dailyHabits.reduce((acc, h) => acc + h.checks.filter(Boolean).length, 0);
    const dailyPct = dailyTotal === 0 ? 0 : Math.round((dailyDone / dailyTotal) * 100);

    const semSubjects = subjects.filter((s) => s.semester === selectedSemester);
    let semTotalComponents = 0;
    let semDoneComponents = 0;
    let finalExamsReady = 0;

    semSubjects.forEach((sub) => {
      sub.enabledComponents.forEach((compKey) => {
        semTotalComponents += 1;
        if (sub.statuses[compKey] === 'Done') {
          semDoneComponents += 1;
        }
      });
      if (sub.statuses.finalExam === 'Done') finalExamsReady += 1;
    });
    const semPct = semTotalComponents === 0 ? 0 : Math.round((semDoneComponents / semTotalComponents) * 100);
    const eligibleSubjectsCount = semSubjects.filter((s) => calculateOuslEligibility(s).isOverallEligible).length;

    const itTotalStudents = itStudents.length;
    const itSatPresent = itStudents.filter((s) => s.attendanceSat).length;
    const itSunPresent = itStudents.filter((s) => s.attendanceSun).length;
    const itAvgExam = itTotalStudents === 0 ? 0 : Math.round(itStudents.reduce((acc, s) => acc + (Number(s.examScore) || 0), 0) / itTotalStudents);
    const itOpenComplaints = itComplaints.filter((c) => c.status === 'Open').length;

    const workTotal = workTasks.length;
    const workCompleted = workTasks.filter((w) => w.status === 'Completed').length;
    const workPending = workTasks.filter((w) => w.status !== 'Completed').length;
    const urgentWork = workTasks.filter((w) => w.status !== 'Completed' && w.priority === 'Urgent').length;

    let weeklyTotal = 0;
    let weeklyDone = 0;
    Object.values(weeklyTodo).forEach((list) => {
      weeklyTotal += list.length;
      weeklyDone += list.filter((t) => t.done).length;
    });

    const everydayTotal = everydayHabits.length * 7;
    const everydayDone = everydayHabits.reduce((acc, e) => acc + e.checks.filter(Boolean).length, 0);

    const monthlyTotal = monthlyTasks.length * 12;
    const monthlyDone = monthlyTasks.reduce((acc, m) => acc + m.checks.filter(Boolean).length, 0);

    const quarterlyTotal = quarterlyTasks.length * 4;
    const quarterlyDone = quarterlyTasks.reduce((acc, q) => acc + q.checks.filter(Boolean).length, 0);

    const semiTotal = semiAnnualTasks.length * 2;
    const semiDone = semiAnnualTasks.reduce((acc, s) => acc + s.checks.filter(Boolean).length, 0);

    const annualTotal = annuallyTasks.length;
    const annualDone = annuallyTasks.filter((a) => a.done).length;

    return {
      dailyTotal,
      dailyDone,
      dailyPct,
      semSubjects,
      semTotalComponents,
      semDoneComponents,
      semPct,
      finalExamsReady,
      eligibleSubjectsCount,
      itTotalStudents,
      itSatPresent,
      itSunPresent,
      itAvgExam,
      itOpenComplaints,
      workTotal,
      workCompleted,
      workPending,
      urgentWork,
      weeklyTotal,
      weeklyDone,
      everydayTotal,
      everydayDone,
      monthlyTotal,
      monthlyDone,
      quarterlyTotal,
      quarterlyDone,
      semiTotal,
      semiDone,
      annualTotal,
      annualDone,
    };
  }, [dailyHabits, subjects, selectedSemester, itStudents, itComplaints, workTasks, weeklyTodo, everydayHabits, monthlyTasks, quarterlyTasks, semiAnnualTasks, annuallyTasks]);

  const currentDayIndex = new Date().getDay();
  const currentDayName = FULL_DAYS[currentDayIndex];

  // --- ACADEMIC HANDLERS ---
  const handleUpdateSubjectMark = (subjectId, field, value) => {
    const numVal = value === '' ? 0 : Math.max(0, Number(value));
    setSubjects((prev) =>
      prev.map((sub) =>
        sub.id === subjectId
          ? {
              ...sub,
              marks: {
                ...(sub.marks || {}),
                [field]: numVal,
              },
            }
          : sub
      )
    );
  };

  // --- IT CLASS HANDLERS ---
  const handleAddItStudent = (e) => {
    e.preventDefault();
    if (!newItStudentName.trim()) return;
    const isJunior = newItStudentGrade === 'Grade 6' || newItStudentGrade === 'Grade 7';
    
    // Add Student Handler-la Unique ID Generate Pannurathu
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
        dueDate: newItTaskDue.trim() || 'Weekend Class',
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

  const cycleComponentStatus = (subjectId, componentKey) => {
    setSubjects((prev) =>
      prev.map((sub) => {
        if (sub.id !== subjectId) return sub;
        const current = sub.statuses[componentKey] || 'Pending';
        const nextIdx = (STATUS_CYCLE.indexOf(current) + 1) % STATUS_CYCLE.length;
        const nextStatus = STATUS_CYCLE[nextIdx];
        return {
          ...sub,
          statuses: {
            ...sub.statuses,
            [componentKey]: nextStatus,
          },
        };
      })
    );
  };

  const toggleSubjectComponentEnabled = (subjectId, componentKey) => {
    if (componentKey === 'finalExam') return;
    setSubjects((prev) =>
      prev.map((sub) => {
        if (sub.id !== subjectId) return sub;
        const exists = sub.enabledComponents.includes(componentKey);
        const updatedEnabled = exists
          ? sub.enabledComponents.filter((k) => k !== componentKey)
          : [...sub.enabledComponents, componentKey];
        const ordered = ALL_ACADEMIC_COMPONENTS.map((c) => c.key).filter((k) => updatedEnabled.includes(k));
        return {
          ...sub,
          enabledComponents: ordered,
          statuses: {
            ...sub.statuses,
            [componentKey]: sub.statuses[componentKey] || 'Pending',
          },
        };
      })
    );
  };

  const handleUpdateExamDate = (subjectId, newDate) => {
    setSubjects((prev) =>
      prev.map((sub) => (sub.id === subjectId ? { ...sub, examDate: newDate } : sub))
    );
  };

  const handleAddSubject = (e) => {
    e.preventDefault();
    if (!newSubName.trim()) return;
    const ordered = ALL_ACADEMIC_COMPONENTS.map((c) => c.key).filter(
      (k) => newSubComponents.includes(k) || k === 'finalExam'
    );
    const initialStatuses = {};
    ordered.forEach((k) => {
      initialStatuses[k] = 'Pending';
    });

    const created = {
      id: `sub-${Date.now()}`,
      semester: selectedSemester,
      code: newSubCode.trim().toUpperCase() || `EEI43${Math.floor(10 + Math.random() * 89)}`,
      name: newSubName.trim(),
      examDate: newSubExamDate || '2026-12-30',
      enabledComponents: ordered,
      marks: {
        cat1: 0, cat2: 0, catCount: 2,
        oq1: 0, oq2: 0, oqCount: 2,
        mpMark: 0,
        lab1: 0, lab2: 0, lab3: 0, lab4: 0, labCount: 2,
      },
      statuses: initialStatuses,
    };

    setSubjects((prev) => [...prev, created]);
    setNewSubCode('');
    setNewSubName('');
    setShowAddSubjectModal(false);
    showToast(`Added ${created.name} to Semester ${selectedSemester}!`);
  };

  const deleteSubject = (id) => {
    setSubjects((prev) => prev.filter((s) => s.id !== id));
    showToast('Subject removed.');
  };

  // --- WORK OPERATIONS HANDLERS ---
  const handleAddWorkTask = (e) => {
    e.preventDefault();
    if (!newWorkTitle.trim()) return;
    const created = {
      id: `wk-${Date.now()}`,
      title: newWorkTitle.trim(),
      category: newWorkCategory,
      clientOrRef: newWorkClient.trim() || 'Branch / General',
      locationOrContact: newWorkLocation.trim() || 'Muttur Branch',
      priority: newWorkPriority,
      dueDate: newWorkDue.trim() || 'Today',
      status: 'Pending',
      notes: newWorkNotes.trim() || 'Follow-up scheduled.',
    };
    setWorkTasks((prev) => [created, ...prev]);
    setNewWorkTitle('');
    setNewWorkClient('');
    setNewWorkLocation('');
    setNewWorkDue('');
    setNewWorkNotes('');
    showToast('Work task / follow-up logged!');
  };

  const updateWorkStatus = (id, nextStatus) => {
    setWorkTasks((prev) => prev.map((w) => (w.id === id ? { ...w, status: nextStatus } : w)));
    showToast(`Marked as ${nextStatus}`);
  };

  const deleteWorkTask = (id) => {
    setWorkTasks((prev) => prev.filter((w) => w.id !== id));
    showToast('Work record removed.');
  };

  // --- DAILY & MASTER TO-DO HANDLERS ---
  const toggleDailyCheck = (id, dayIdx) => {
    setDailyHabits((prev) =>
      prev.map((h) => {
        if (h.id !== id) return h;
        const updated = [...h.checks];
        updated[dayIdx] = !updated[dayIdx];
        return { ...h, checks: updated };
      })
    );
  };

  const handleAddDailyHabit = (e) => {
    e.preventDefault();
    if (!newHabitTitle.trim()) return;
    setDailyHabits((prev) => [
      ...prev,
      {
        id: `dh-${Date.now()}`,
        title: newHabitTitle.trim(),
        time: newHabitTime.trim() || 'Daily',
        checks: [false, false, false, false, false, false, false],
      },
    ]);
    setNewHabitTitle('');
    setNewHabitTime('');
    showToast('Daily habit added!');
  };

  const deleteDailyHabit = (id) => {
    setDailyHabits((prev) => prev.filter((h) => h.id !== id));
  };

  const toggleWeeklyTodo = (day, id) => {
    setWeeklyTodo((prev) => ({
      ...prev,
      [day]: prev[day].map((item) => (item.id === id ? { ...item, done: !item.done } : item)),
    }));
  };

  const addWeeklyTodo = (day, e) => {
    e.preventDefault();
    const text = (weeklyNewInputs[day] || '').trim();
    if (!text) return;
    setWeeklyTodo((prev) => ({
      ...prev,
      [day]: [...prev[day], { id: `w-${day}-${Date.now()}`, text, done: false }],
    }));
    setWeeklyNewInputs((prev) => ({ ...prev, [day]: '' }));
    showToast(`Added to ${day}`);
  };

  const deleteWeeklyTodo = (day, id) => {
    setWeeklyTodo((prev) => ({
      ...prev,
      [day]: prev[day].filter((item) => item.id !== id),
    }));
  };

  const toggleGridCheck = (setter, id, idx) => {
    setter((prev) =>
      prev.map((row) => {
        if (row.id !== id) return row;
        const nextChecks = [...row.checks];
        nextChecks[idx] = !nextChecks[idx];
        return { ...row, checks: nextChecks };
      })
    );
  };

  const toggleAnnualTask = (id) => {
    setAnnuallyTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  };

  const handleResetWeek = () => {
    setDailyHabits((prev) => prev.map((h) => ({ ...h, checks: [false, false, false, false, false, false, false] })));
    setEverydayHabits((prev) => prev.map((e) => ({ ...e, checks: [false, false, false, false, false, false, false] })));
    setWeeklyTodo((prev) => {
      const resetObj = {};
      Object.keys(prev).forEach((day) => {
        resetObj[day] = prev[day].map((t) => ({ ...t, done: false }));
      });
      return resetObj;
    });
    setConfirmResetOpen(false);
    showToast('Weekly habit & planner checkboxes reset!');
  };

  const handleExportJSON = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      subjects,
      itStudents,
      itTasks,
      itComplaints,
      workTasks,
      dailyHabits,
      weeklyTodo,
      everydayHabits,
      monthlyTasks,
      quarterlyTasks,
      semiAnnualTasks,
      annuallyTasks,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `OUSL_SE_Finance_TaskOS_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Full system backup downloaded!');
  };

  const configuringSubject = subjects.find((s) => s.id === configuringSubjectId);
  const calculatorSubject = subjects.find((s) => s.id === calculatorSubjectId);
  const filteredWorkTasks = workFilter === 'All' ? workTasks : workTasks.filter((w) => w.category === workFilter);
  const filteredItStudents =
  itBatchFilter === 'All'
    ? rankedItStudents
    : rankedItStudents.filter((s) => s.batch === itBatchFilter);

  if (isParentView) {
    const activeStudent =
  rankedItStudents.find((s) => s.id === parentSelectedId) || rankedItStudents[0];
    const perf = activeStudent ? calculateStudentPerformance(activeStudent) : null;

    return (
      <div className="min-h-screen bg-slate-50 text-slate-800 p-4 sm:p-6">
        <div className="max-w-xl mx-auto space-y-5">
          <div className="bg-gradient-to-r from-teal-700 to-indigo-800 text-white p-5 rounded-2xl shadow-md">
            <span className="text-[10px] font-bold uppercase tracking-wider bg-white/20 px-2.5 py-0.5 rounded-full">
              Weekend IT Academy • Parent Portal
            </span>
            <h1 className="text-xl font-extrabold mt-2">Student Progress & Attendance Report</h1>
            <p className="text-xs text-teal-100 mt-0.5">
              Saturday & Sunday Classes (Grade 6–7 & Grade 8–9)
            </p>
          </div>

          {/* Student Selector */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">
              Select Student Name
            </label>
            <select
              value={activeStudent?.id || ''}
              onChange={(e) => setParentSelectedId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-slate-800 bg-slate-50"
            >
              {itStudents.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.name} — {st.grade} ({st.batch})
                </option>
              ))}
            </select>
          </div>

          {activeStudent && perf && (
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-5">
              {/* TOP HEADER ROW: Left-la Student Info, Right-la Rank & Exam Mark */}
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-extrabold px-2 py-0.5 rounded bg-slate-900 text-white font-mono">
                      {activeStudent.uniqueId}
                    </span>
                    <span className="text-xs font-bold text-indigo-600">{activeStudent.grade}</span>
                  </div>
                  <h2 className="text-lg font-extrabold text-slate-900 mt-1">{activeStudent.name}</h2>
                  <p className="text-xs text-slate-500">
                    {activeStudent.grade} • {activeStudent.batch}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <div className="text-center bg-amber-50 px-3 py-2 rounded-xl border border-amber-200">
                    <span className="block text-[10px] font-bold uppercase text-amber-600">Grade Rank</span>
                    <span className="text-xl font-extrabold text-amber-800">
                      #{activeStudent.gradeRank}
                      <span className="text-xs font-bold text-amber-600">/{activeStudent.gradeTotal}</span>
                    </span>
                  </div>

                  <div className="text-right bg-indigo-50 px-3.5 py-2 rounded-xl border border-indigo-200">
                    <span className="block text-[10px] font-bold uppercase text-indigo-500">Exam Mark</span>
                    <span className="text-xl font-extrabold text-indigo-700">{activeStudent.examScore ?? 0}%</span>
                  </div>
                </div>
              </div>

              {/* Overall Performance Progress Bar */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-slate-700 uppercase">
                    Overall Performance Progress
                  </span>
                  <span className="text-lg font-extrabold text-emerald-600">{perf.overallPerformancePct}%</span>
                </div>
                <div className="w-full h-3.5 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      perf.overallPerformancePct >= 75
                        ? 'bg-emerald-500'
                        : perf.overallPerformancePct >= 50
                        ? 'bg-amber-500'
                        : 'bg-rose-500'
                    }`}
                    style={{ width: `${perf.overallPerformancePct}%` }}
                  />
                </div>
              </div>

              {/* 4 Breakdown Metrics */}
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl border border-slate-200 bg-white">
                  <span className="text-slate-400 font-bold block">Monthly Attendance</span>
                  <span className="text-base font-extrabold text-slate-800 mt-0.5 block">
                    {perf.attDays} / {perf.totalClassDays} Days ({perf.attRate}%)
                  </span>
                </div>
                <div className="p-3 rounded-xl border border-slate-200 bg-white">
                  <span className="text-slate-400 font-bold block">Book Keeping Rate</span>
                  <span className="text-base font-extrabold text-slate-800 mt-0.5 block">
                    {perf.bookKeepingRate}%
                  </span>
                </div>
                <div className="p-3 rounded-xl border border-slate-200 bg-white">
                  <span className="text-slate-400 font-bold block">Answering Questions</span>
                  <span className="text-base font-extrabold text-slate-800 mt-0.5 block">
                    {perf.answerRate}%
                  </span>
                </div>
                <div className="p-3 rounded-xl border border-slate-200 bg-white">
                  <span className="text-slate-400 font-bold block">Time Management</span>
                  <span className="text-base font-extrabold text-slate-800 mt-0.5 block">
                    {perf.timeMgmtRate}%
                  </span>
                </div>
              </div>

              {/* Teacher Remarks */}
              <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 text-xs">
                <span className="font-extrabold text-amber-900 block mb-1">Teacher Remarks:</span>
                <p className="text-amber-800">{activeStudent.behaviorNote || 'Good progress.'}</p>
              </div>

              {/* Direct Complaint Form Button */}
              <a
                href="https://docs.google.com/forms/d/e/1FAIpQLSdQP6qWqGs17c_xC78sDNeQ58Xg5Ia_l0w8hVBrfmLUdEn3fg/viewform?usp=publish-editor"
                target="_blank"
                rel="noreferrer"
                className="block w-full text-center py-3 rounded-xl bg-rose-600 text-white font-bold text-xs hover:bg-rose-700 transition shadow-sm"
              >
                Submit Parent Feedback / Complaint
              </a>
            </div>
          )}
        </div>
      </div>
    );
  }


  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans pb-14">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 text-sm font-medium">
          <Sparkles className="w-4 h-4 text-emerald-400" />
          {toastMessage}
        </div>
      )}

      {/* Reset Week Confirmation Modal */}
      {confirmResetOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200">
            <h3 className="text-lg font-bold text-slate-900">Reset Weekly Checkboxes?</h3>
            <p className="text-sm text-slate-600 mt-2">
              Idhu unga Daily Routine & Weekly To-Do list checkmarks-a mattum reset pannum. Unga Academic Semester subjects matrum Work Follow-ups safe-ah irukkum.
            </p>
            <div className="mt-5 flex justify-end gap-3">
              <button
                onClick={() => setConfirmResetOpen(false)}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleResetWeek}
                className="px-4 py-2 rounded-xl text-sm font-semibold bg-rose-600 text-white hover:bg-rose-700 transition"
              >
                Reset Weekly Habits
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Configure Subject Components Modal */}
      {configuringSubject && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                  {configuringSubject.code} • Semester {configuringSubject.semester}
                </span>
                <h3 className="text-lg font-bold text-slate-900">{configuringSubject.name}</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Indha subject-ku enna assessment components irukko adha mattum ON pannunga (Final Exam mandatory).
                </p>
              </div>
              <button
                onClick={() => setConfiguringSubjectId(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 my-4">
              {ALL_ACADEMIC_COMPONENTS.map((comp) => {
                const isEnabled = configuringSubject.enabledComponents.includes(comp.key);
                return (
                  <button
                    key={comp.key}
                    type="button"
                    disabled={comp.mandatory}
                    onClick={() => toggleSubjectComponentEnabled(configuringSubject.id, comp.key)}
                    className={`flex items-center justify-between px-3 py-2.5 rounded-xl border text-xs font-semibold transition ${
                      isEnabled
                        ? 'bg-indigo-50 border-indigo-300 text-indigo-800'
                        : 'bg-slate-50 border-slate-200 text-slate-400 hover:bg-slate-100'
                    } ${comp.mandatory ? 'opacity-90 cursor-not-allowed' : ''}`}
                  >
                    <span>{comp.label}</span>
                    {isEnabled ? (
                      <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0" />
                    ) : (
                      <Circle className="w-4 h-4 text-slate-300 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100">
              <div className="flex items-center gap-2 text-xs">
                <span className="font-semibold text-slate-600">Final Exam Date:</span>
                <input
                  type="date"
                  value={configuringSubject.examDate}
                  onChange={(e) => handleUpdateExamDate(configuringSubject.id, e.target.value)}
                  className="px-2.5 py-1 rounded-lg border border-slate-200 text-slate-800 font-medium"
                />
              </div>
              <button
                onClick={() => setConfiguringSubjectId(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700 transition"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add New Subject Modal */}
      {showAddSubjectModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleAddSubject}
            className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Add Subject to Semester {selectedSemester}</h3>
                <p className="text-xs text-slate-500">Select the exact labs, CATs, and assessments for this course</p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddSubjectModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Course Code</label>
                <input
                  type="text"
                  placeholder="e.g., EEI4369"
                  value={newSubCode}
                  onChange={(e) => setNewSubCode(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-600 mb-1">Subject Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Mobile Application Development"
                  value={newSubName}
                  onChange={(e) => setNewSubName(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Final Exam Target Date</label>
              <input
                type="date"
                value={newSubExamDate}
                onChange={(e) => setNewSubExamDate(e.target.value)}
                className="px-3 py-2 text-xs rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-2">
                Required Assessment Components (Final Exam is mandatory)
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {ALL_ACADEMIC_COMPONENTS.map((comp) => {
                  const checked = newSubComponents.includes(comp.key) || comp.mandatory;
                  return (
                    <button
                      type="button"
                      key={comp.key}
                      disabled={comp.mandatory}
                      onClick={() =>
                        setNewSubComponents((prev) =>
                          prev.includes(comp.key) ? prev.filter((k) => k !== comp.key) : [...prev, comp.key]
                        )
                      }
                      className={`flex items-center justify-between px-2.5 py-2 rounded-lg border text-xs font-medium ${
                        checked
                          ? 'bg-indigo-50 border-indigo-300 text-indigo-800'
                          : 'bg-slate-50 border-slate-200 text-slate-500'
                      }`}
                    >
                      <span>{comp.label}</span>
                      {checked && <Check className="w-3.5 h-3.5 text-indigo-600" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowAddSubjectModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700"
              >
                Create Subject
              </button>
            </div>
          </form>
        </div>
      )}

      {/* OUSL Final Exam Eligibility Calculator Modal */}
      {calculatorSubject && (() => {
        const calc = calculateOuslEligibility(calculatorSubject);
        const m = calculatorSubject.marks || {};
        return (
          <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[92vh] overflow-y-auto">
              <div className="flex items-start justify-between border-b border-slate-100 pb-3">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                    {calculatorSubject.code} • Semester {calculatorSubject.semester}
                  </span>
                  <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                    <Calculator className="w-5 h-5 text-indigo-600" />
                    Final Exam Eligibility & Strength Calculator
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">{calculatorSubject.name}</p>
                </div>
                <button
                  onClick={() => setCalculatorSubjectId(null)}
                  className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div
                className={`p-4 rounded-2xl border ${
                  !calc.labGatePassed
                    ? 'bg-rose-50 border-rose-300 text-rose-900'
                    : calc.isOverallEligible
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                    : 'bg-amber-50 border-amber-300 text-amber-900'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    {!calc.labGatePassed ? (
                      <ShieldAlert className="w-6 h-6 text-rose-600 shrink-0 mt-0.5" />
                    ) : (
                      <ShieldCheck className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <p className="text-sm font-extrabold">
                        {!calc.labGatePassed
                          ? `NOT ELIGIBLE — Lab Component Score (${calc.labScore}) < 40`
                          : calc.isOverallEligible
                          ? `ELIGIBLE FOR FINAL EXAM — Total X = ${calc.totalX}`
                          : `LAB GATE PASSED (${calc.labScore} ≥ 40), NEED MORE MARKS (X = ${calc.totalX} / 40)`}
                      </p>
                      <p className="text-xs mt-0.5 opacity-90">
                        {!calc.labGatePassed
                          ? 'Rule: (Total Lab Marks × Lab Count / 100) must be ≥ 40 before overall eligibility applies.'
                          : 'Formula: X = (Total CAT × CAT Count / 100) + (Total OQ × OQ Count / 100) + (MP × 0.3) + (Total Lab × Lab Count / 100)'}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0 bg-white/80 px-3.5 py-2 rounded-xl border border-slate-200/60">
                    <span className="block text-[10px] font-bold uppercase text-slate-400">Calculated X</span>
                    <span className="text-2xl font-extrabold text-slate-900">{calc.totalX}</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-slate-800">1. Lab Tests (Gate ≥ 40)</span>
                    <span className={`text-xs font-bold ${calc.labGatePassed ? 'text-emerald-600' : 'text-rose-600'}`}>
                      Score: {calc.labScore}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500">Lab Count</label>
                      <input
                        type="number"
                        min="0"
                        max="10"
                        value={m.labCount ?? 0}
                        onChange={(e) => handleUpdateSubjectMark(calculatorSubject.id, 'labCount', e.target.value)}
                        className="w-full px-2 py-1.5 text-xs font-bold rounded-lg border border-slate-300 bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500">Lab 1</label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={m.lab1 ?? 0}
                        onChange={(e) => handleUpdateSubjectMark(calculatorSubject.id, 'lab1', e.target.value)}
                        className="w-full px-2 py-1.5 text-xs font-bold rounded-lg border border-slate-300 bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500">Lab 2</label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={m.lab2 ?? 0}
                        onChange={(e) => handleUpdateSubjectMark(calculatorSubject.id, 'lab2', e.target.value)}
                        className="w-full px-2 py-1.5 text-xs font-bold rounded-lg border border-slate-300 bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500">Lab 3</label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={m.lab3 ?? 0}
                        onChange={(e) => handleUpdateSubjectMark(calculatorSubject.id, 'lab3', e.target.value)}
                        className="w-full px-2 py-1.5 text-xs font-bold rounded-lg border border-slate-300 bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500">Lab 4</label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={m.lab4 ?? 0}
                        onChange={(e) => handleUpdateSubjectMark(calculatorSubject.id, 'lab4', e.target.value)}
                        className="w-full px-2 py-1.5 text-xs font-bold rounded-lg border border-slate-300 bg-white"
                      />
                    </div>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-slate-800">2. CAT Tests</span>
                    <span className="text-xs font-bold text-indigo-600">Score: {calc.catScore}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500">CAT Count</label>
                      <input
                        type="number"
                        min="0"
                        max="5"
                        value={m.catCount ?? 0}
                        onChange={(e) => handleUpdateSubjectMark(calculatorSubject.id, 'catCount', e.target.value)}
                        className="w-full px-2 py-1.5 text-xs font-bold rounded-lg border border-slate-300 bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500">CAT 1</label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={m.cat1 ?? 0}
                        onChange={(e) => handleUpdateSubjectMark(calculatorSubject.id, 'cat1', e.target.value)}
                        className="w-full px-2 py-1.5 text-xs font-bold rounded-lg border border-slate-300 bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500">CAT 2</label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={m.cat2 ?? 0}
                        onChange={(e) => handleUpdateSubjectMark(calculatorSubject.id, 'cat2', e.target.value)}
                        className="w-full px-2 py-1.5 text-xs font-bold rounded-lg border border-slate-300 bg-white"
                      />
                    </div>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-slate-800">3. Online Quizzes (OQ)</span>
                    <span className="text-xs font-bold text-indigo-600">Score: {calc.oqScore}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500">OQ Count</label>
                      <input
                        type="number"
                        min="0"
                        max="10"
                        value={m.oqCount ?? 0}
                        onChange={(e) => handleUpdateSubjectMark(calculatorSubject.id, 'oqCount', e.target.value)}
                        className="w-full px-2 py-1.5 text-xs font-bold rounded-lg border border-slate-300 bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500">OQ 1</label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={m.oq1 ?? 0}
                        onChange={(e) => handleUpdateSubjectMark(calculatorSubject.id, 'oq1', e.target.value)}
                        className="w-full px-2 py-1.5 text-xs font-bold rounded-lg border border-slate-300 bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500">OQ 2</label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={m.oq2 ?? 0}
                        onChange={(e) => handleUpdateSubjectMark(calculatorSubject.id, 'oq2', e.target.value)}
                        className="w-full px-2 py-1.5 text-xs font-bold rounded-lg border border-slate-300 bg-white"
                      />
                    </div>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-slate-800">4. Mini Project (MP × 0.3)</span>
                    <span className="text-xs font-bold text-indigo-600">Score: {calc.mpScore}</span>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500">Mini Project Mark (0 - 100)</label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={m.mpMark ?? 0}
                      onChange={(e) => handleUpdateSubjectMark(calculatorSubject.id, 'mpMark', e.target.value)}
                      className="w-full px-2.5 py-1.5 text-xs font-bold rounded-lg border border-slate-300 bg-white mt-0.5"
                    />
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-bold text-slate-700">Subject Strength / Weak Analysis:</span>
                  <span className={`font-extrabold ${calc.strengthText}`}>
                    {calc.strengthPct}% — {calc.strengthLabel}
                  </span>
                </div>
                <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${calc.strengthColor} transition-all duration-500`}
                    style={{ width: `${calc.strengthPct}%` }}
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2 border-t border-slate-100">
                <button
                  onClick={() => setCalculatorSubjectId(null)}
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700"
                >
                  Save & Close
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Cloud Sync Settings Modal (Firebase Firestore Real-Time Sync) */}
      {syncModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Cloud className="w-5 h-5 text-indigo-600" />
                  Laptop ↔ Redmi 13 Real-Time Cloud Sync
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Paste your Firebase Web App config once on laptop and once on mobile using the same Sync Room ID.
                </p>
              </div>
              <button
                onClick={() => setSyncModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {syncErrorMsg && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
                {syncErrorMsg}
              </div>
            )}

            <form onSubmit={handleSaveCloudConfig} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  1. Shared Sync Room ID (Must match on Laptop & Mobile)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={roomInputText}
                    onChange={(e) => setRoomInputText(e.target.value)}
                    placeholder="e.g., ousl-finance-personal-os"
                    className="flex-1 px-3 py-2 text-xs rounded-xl border border-slate-200 font-mono focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(roomInputText);
                      showToast('Sync Room ID copied!');
                    }}
                    className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold flex items-center gap-1"
                  >
                    <Copy className="w-3.5 h-3.5" /> Copy
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  2. Firebase Config Object (from Firebase Console → Project Settings → Your Apps)
                </label>
                <textarea
                  rows={6}
                  value={configInputText}
                  onChange={(e) => setConfigInputText(e.target.value)}
                  placeholder={`{\n  "apiKey": "AIzaSy...",\n  "authDomain": "your-app.firebaseapp.com",\n  "projectId": "your-app",\n  "storageBucket": "your-app.appspot.com",\n  "messagingSenderId": "123456789",\n  "appId": "1:123456789:web:abcdef"\n}`}
                  className="w-full p-3 text-xs font-mono rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-slate-50"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  Tip: In Firebase Console → Firestore Database → Rules, allow read/write for your room (<code className="font-mono">allow read, write: if true;</code> for personal testing, or restrict to <code className="font-mono">task_os_rooms/&#123;roomId&#125;</code>).
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                {savedFirebaseConfig ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => pushLocalStateToFirestore(dbRef.current, syncRoomId, false)}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                    >
                      <ArrowUpFromLine className="w-3.5 h-3.5" /> Push Local → Cloud
                    </button>
                    <button
                      type="button"
                      onClick={handleForcePullFromCloud}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100"
                    >
                      <ArrowDownToLine className="w-3.5 h-3.5" /> Pull Cloud → Local
                    </button>
                  </div>
                ) : (
                  <span className="text-[11px] text-slate-400">Currently running in offline localStorage mode</span>
                )}

                <div className="flex items-center gap-2 ml-auto">
                  <button
                    type="button"
                    onClick={() => setSyncModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700"
                  >
                    Save & Connect Sync
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TOP STICKY HEADER */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between py-3.5 gap-3">
            {/* Brand Identity */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-slate-900 via-indigo-800 to-emerald-600 flex items-center justify-center text-white shadow-sm shrink-0">
                <Target className="w-5 h-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-base sm:text-lg font-extrabold tracking-tight text-slate-900">
                    OUSL SE & Finance Work OS
                  </h1>
                  <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                    Year 2 • Sem {selectedSemester}
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  BSc Software Engineering Academic Matrix • Finance Branch CRM & Follow-ups • Daily Routine
                </p>
              </div>
            </div>

            {/* Header Actions, Lock-Screen Push & Live Cloud Sync Status */}
            <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
              <button
                onClick={enableLockScreenPush}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition ${
                  pushStatus === 'subscribed'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                    : 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
                }`}
              >
                <span>🔔</span>
                <span>
                  {pushStatus === 'loading'
                    ? 'Enabling...'
                    : pushStatus === 'subscribed'
                    ? 'Push Active'
                    : 'Enable Lock-Screen Push'}
                </span>
              </button>

              <button
                onClick={sendTestLockScreenPush}
                className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 transition"
                title="Send Test Lock-Screen Notification"
              >
                Test Push
              </button>

              <button
                onClick={() => {
                  setRoomInputText(syncRoomId);
                  setSyncModalOpen(true);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition ${
                  syncStatus === 'synced'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                    : syncStatus === 'syncing' || syncStatus === 'connecting'
                    ? 'bg-amber-50 text-amber-700 border-amber-200'
                    : syncStatus === 'error'
                    ? 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
                    : 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100'
                }`}
                title="Configure Real-Time Cloud Sync between Laptop & Mobile"
              >
                {syncStatus === 'synced' ? (
                  <>
                    <Cloud className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Live Synced {lastSyncedAt ? `(${lastSyncedAt})` : ''}</span>
                  </>
                ) : syncStatus === 'syncing' || syncStatus === 'connecting' ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-600" />
                    <span>Syncing...</span>
                  </>
                ) : syncStatus === 'error' ? (
                  <>
                    <CloudOff className="w-3.5 h-3.5 text-rose-600" />
                    <span>Sync Error — Fix</span>
                  </>
                ) : (
                  <>
                    <KeyRound className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Connect Cloud Sync</span>
                  </>
                )}
              </button>

              <button
                onClick={() => setConfirmResetOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Week
              </button>

              <button
                onClick={handleExportJSON}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white transition"
                title="Download JSON Backup"
              >
                <Download className="w-3.5 h-3.5" />
                Export
              </button>

              <button
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
                title="Restore JSON Backup"
              >
                <Upload className="w-3.5 h-3.5" />
                Import
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                onChange={handleImportJSON}
                className="hidden"
              />
            </div>
          </div>

          {/* 6-TAB NAVIGATION BAR */}
          <nav className="flex overflow-x-auto no-scrollbar gap-1 pt-1">
            {[
              { id: 'dashboard', label: 'Executive Dashboard', icon: LayoutDashboard },
              { id: 'academic', label: 'OUSL Academic Matrix', icon: GraduationCap },
              { id: 'work', label: 'Finance Work CRM', icon: Briefcase },
              { id: 'itclass', label: 'Part-Time IT Class (G6–9)', icon: UsersRound },
              { id: 'daily', label: 'Daily Routine', icon: Sun },
              { id: 'master', label: 'Master To-Do List', icon: CalendarDays },
              { id: 'astrology', label: 'Jathagam & Panchangam', icon: Sparkles },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-3 text-xs sm:text-sm font-semibold border-b-2 whitespace-nowrap transition-all ${
                    active
                      ? 'border-indigo-600 text-indigo-700 bg-indigo-50/50 rounded-t-lg'
                      : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-100/70 rounded-t-lg'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* MAIN CONTENT BODY */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {/* =====================================================================
            TAB 1: UNIFIED EXECUTIVE DASHBOARD
           ===================================================================== */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-start justify-between">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Semester {selectedSemester} Readiness
                  </p>
                  <p className="text-3xl font-extrabold text-slate-900 mt-1">{stats.semPct}%</p>
                  <p className="text-xs text-indigo-600 font-semibold mt-1">
                    {stats.semDoneComponents}/{stats.semTotalComponents} tasks • {stats.finalExamsReady}/{stats.semSubjects.length} Finals Done
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-indigo-50 text-indigo-600">
                  <GraduationCap className="w-6 h-6" />
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-start justify-between">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Work Follow-ups & Visits
                  </p>
                  <p className="text-3xl font-extrabold text-slate-900 mt-1">{stats.workPending}</p>
                  <p className="text-xs text-rose-600 font-semibold mt-1">
                    {stats.urgentWork} Urgent • {stats.workCompleted} Completed
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-amber-50 text-amber-600">
                  <Briefcase className="w-6 h-6" />
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-start justify-between">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Daily Routine Score
                  </p>
                  <p className="text-3xl font-extrabold text-slate-900 mt-1">{stats.dailyPct}%</p>
                  <p className="text-xs text-emerald-600 font-semibold mt-1">
                    {stats.dailyDone} / {stats.dailyTotal} weekly check-ins
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-emerald-50 text-emerald-600">
                  <Sun className="w-6 h-6" />
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-start justify-between">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Weekly To-Do Planner
                  </p>
                  <p className="text-3xl font-extrabold text-slate-900 mt-1">
                    {stats.weeklyDone}/{stats.weeklyTotal}
                  </p>
                  <p className="text-xs text-teal-600 font-semibold mt-1">
                    Today: {currentDayName}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-teal-50 text-teal-600">
                  <Flame className="w-6 h-6" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <ProgressDonutChart
                completed={stats.dailyDone}
                total={stats.dailyTotal}
                title="1. Daily Routine Consistency"
                subtitle="Wakeup, Water, Pray, Exercise & Night Study"
                primaryColor="#10b981"
              />

              <ProgressDonutChart
                completed={stats.semDoneComponents}
                total={stats.semTotalComponents}
                title={`2. OUSL Semester ${selectedSemester} Progress`}
                subtitle="Lectures, Labs, CATs, Mini Projects & Finals"
                primaryColor="#4f46e5"
              />

              <WorkBreakdownDonut workTasks={workTasks} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                      <Briefcase className="w-4 h-4 text-amber-600" />
                      Active Finance Work & Field Queue
                    </h3>
                    <p className="text-xs text-slate-500">Customer visits, recovery calls & branch updates</p>
                  </div>
                  <button
                    onClick={() => setActiveTab('work')}
                    className="text-xs font-bold text-indigo-600 hover:underline"
                  >
                    Open CRM →
                  </button>
                </div>

                <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                  {workTasks
                    .filter((w) => w.status !== 'Completed')
                    .map((task) => (
                      <div
                        key={task.id}
                        className="p-3 rounded-xl border border-slate-200/80 bg-slate-50/50 hover:bg-white transition flex items-start justify-between gap-3"
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${PRIORITY_STYLES[task.priority]}`}>
                              {task.priority}
                            </span>
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                                WORK_CATEGORY_STYLES[task.category]?.badge
                              }`}
                            >
                              {task.category}
                            </span>
                            <span className="text-[11px] text-slate-400 font-medium">{task.dueDate}</span>
                          </div>
                          <p className="text-xs sm:text-sm font-bold text-slate-800 truncate">{task.title}</p>
                          <p className="text-[11px] text-slate-500 truncate">
                            {task.clientOrRef} • {task.locationOrContact}
                          </p>
                        </div>
                        <button
                          onClick={() => updateWorkStatus(task.id, 'Completed')}
                          className="shrink-0 px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition flex items-center gap-1"
                          title="Mark Completed"
                        >
                          <Check className="w-3.5 h-3.5" /> Done
                        </button>
                      </div>
                    ))}
                  {workTasks.filter((w) => w.status !== 'Completed').length === 0 && (
                    <div className="text-center py-8 text-xs text-slate-400">
                      All finance work tasks & customer follow-ups completed!
                    </div>
                  )}
                </div>
              </div>

              <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                      <GraduationCap className="w-4 h-4 text-indigo-600" />
                      Semester {selectedSemester} Subjects & Final Exams
                    </h3>
                    <p className="text-xs text-slate-500">Click to open full assessment matrix</p>
                  </div>
                  <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
                    {[1, 2].map((sem) => (
                      <button
                        key={sem}
                        onClick={() => setSelectedSemester(sem)}
                        className={`px-2.5 py-1 rounded-md text-xs font-bold transition ${
                          selectedSemester === sem ? 'bg-white text-indigo-700 shadow-2xs' : 'text-slate-500'
                        }`}
                      >
                        Sem {sem}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  {stats.semSubjects.map((sub) => {
                    const total = sub.enabledComponents.length;
                    const done = sub.enabledComponents.filter((k) => sub.statuses[k] === 'Done').length;
                    const finalStatus = sub.statuses.finalExam || 'Pending';
                    const elig = calculateOuslEligibility(sub);

                    return (
                      <div
                        key={sub.id}
                        onClick={() => setActiveTab('academic')}
                        className="p-3.5 rounded-xl border border-slate-200/80 hover:border-indigo-300 bg-slate-50/40 hover:bg-indigo-50/20 cursor-pointer transition space-y-2"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="min-w-0">
                            <span className="text-[10px] font-extrabold text-indigo-600 uppercase mr-2">
                              {sub.code}
                            </span>
                            <span className="text-xs sm:text-sm font-bold text-slate-800">{sub.name}</span>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span
                              className={`text-[10px] font-extrabold px-2 py-0.5 rounded border ${
                                !elig.labGatePassed
                                  ? 'bg-rose-100 text-rose-800 border-rose-300'
                                  : elig.isOverallEligible
                                  ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                                  : 'bg-amber-100 text-amber-800 border-amber-300'
                              }`}
                            >
                              {!elig.labGatePassed
                                ? `Lab < 40 (${elig.labScore})`
                                : `X=${elig.totalX} (${elig.isOverallEligible ? 'Eligible' : 'Low'})`}
                            </span>
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                                finalStatus === 'Done'
                                  ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                                  : 'bg-slate-100 text-slate-700 border-slate-200'
                              }`}
                            >
                              Exam: {sub.examDate}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className={`text-[10px] font-bold w-28 shrink-0 ${elig.strengthText}`}>
                            Strength: {elig.strengthPct}%
                          </span>
                          <div className="flex-1 h-2 bg-slate-200/70 rounded-full overflow-hidden">
                            <div
                              className={`h-full ${elig.strengthColor} rounded-full transition-all duration-500`}
                              style={{ width: `${elig.strengthPct}%` }}
                            />
                          </div>
                          <span className="text-[11px] font-extrabold text-slate-600 w-14 text-right">
                            {done}/{total}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =====================================================================
            TAB 2: OUSL ACADEMIC SEMESTER & SUBJECT MATRIX
           ===================================================================== */}
        {activeTab === 'academic' && (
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
        )}

        {/* =====================================================================
            TAB 3: FINANCE WORK & FIELD OPERATIONS CRM
           ===================================================================== */}
        {activeTab === 'work' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 space-y-6">
              <form
                onSubmit={handleAddWorkTask}
                className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm space-y-4"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-indigo-600" />
                      Log Finance Work Activity / Customer Follow-up
                    </h2>
                    <p className="text-xs text-slate-500">
                      Track branch meetings, recovery field visits, customer calls, and system updates
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                  <div className="sm:col-span-6">
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Task / Action Title *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g., Gold Loan Arrears Follow-up Call"
                      value={newWorkTitle}
                      onChange={(e) => setNewWorkTitle(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Category</label>
                    <select
                      value={newWorkCategory}
                      onChange={(e) => setNewWorkCategory(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    >
                      {WORK_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-3">
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Priority</label>
                    <select
                      value={newWorkPriority}
                      onChange={(e) => setNewWorkPriority(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    >
                      <option value="Urgent">Urgent</option>
                      <option value="High">High</option>
                      <option value="Normal">Normal</option>
                    </select>
                  </div>

                  <div className="sm:col-span-4">
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Customer / Account Ref</label>
                    <input
                      type="text"
                      placeholder="e.g., Mr. Nimal (#GL-3012)"
                      value={newWorkClient}
                      onChange={(e) => setNewWorkClient(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-4">
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Location / Phone</label>
                    <input
                      type="text"
                      placeholder="e.g., Kinniya • 077-1234567"
                      value={newWorkLocation}
                      onChange={(e) => setNewWorkLocation(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-4">
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Schedule / Due Time</label>
                    <input
                      type="text"
                      placeholder="e.g., Today 3:30 PM"
                      value={newWorkDue}
                      onChange={(e) => setNewWorkDue(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-9">
                    <input
                      type="text"
                      placeholder="Notes / Call outcome / Promise-to-pay details..."
                      value={newWorkNotes}
                      onChange={(e) => setNewWorkNotes(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <button
                      type="submit"
                      className="w-full h-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700 transition"
                    >
                      <Plus className="w-4 h-4" /> Add Work Task
                    </button>
                  </div>
                </div>
              </form>

              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {['All', ...WORK_CATEGORIES].map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setWorkFilter(cat)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                          workFilter === cat
                            ? 'bg-slate-900 text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                  <span className="text-xs font-semibold text-slate-500">
                    Showing {filteredWorkTasks.length} records
                  </span>
                </div>

                <div className="divide-y divide-slate-100">
                  {filteredWorkTasks.map((task) => (
                    <div
                      key={task.id}
                      className={`p-4 transition ${
                        task.status === 'Completed' ? 'bg-slate-50/70 opacity-75' : 'hover:bg-slate-50/60'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${PRIORITY_STYLES[task.priority]}`}>
                              {task.priority}
                            </span>
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                                WORK_CATEGORY_STYLES[task.category]?.badge
                              }`}
                            >
                              {task.category}
                            </span>
                            <span className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                              <Clock className="w-3 h-3" /> {task.dueDate}
                            </span>
                          </div>

                          <h4
                            className={`text-sm font-bold ${
                              task.status === 'Completed' ? 'line-through text-slate-500' : 'text-slate-900'
                            }`}
                          >
                            {task.title}
                          </h4>

                          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                            <span className="flex items-center gap-1 font-medium">
                              <Users className="w-3.5 h-3.5 text-slate-400" /> {task.clientOrRef}
                            </span>
                            <span className="flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5 text-slate-400" /> {task.locationOrContact}
                            </span>
                          </div>

                          {task.notes && (
                            <p className="text-xs text-slate-500 bg-slate-100/80 px-3 py-1.5 rounded-lg inline-block">
                              Note: {task.notes}
                            </p>
                          )}
                        </div>

                        <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                          <select
                            value={task.status}
                            onChange={(e) => updateWorkStatus(task.id, e.target.value)}
                            className={`text-xs font-bold px-2.5 py-1.5 rounded-lg border cursor-pointer focus:outline-none ${
                              WORK_STATUS_STYLES[task.status]
                            }`}
                          >
                            <option value="Pending">Pending</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Completed">Completed</option>
                            <option value="Rescheduled">Rescheduled</option>
                          </select>

                          <button
                            onClick={() => deleteWorkTask(task.id)}
                            className="p-1.5 text-slate-300 hover:text-rose-600 rounded-lg transition"
                            title="Delete Record"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-4 space-y-6">
              <ProgressDonutChart
                completed={stats.workCompleted}
                total={stats.workTotal}
                title="Work Completion Rate"
                subtitle="Completed vs Pending Field & Desk Tasks"
                primaryColor="#f59e0b"
                size={195}
              />

              <WorkBreakdownDonut workTasks={workTasks} />
            </div>
          </div>
        )}

        {/* =====================================================================
            TAB 4: PART-TIME IT CLASS MANAGEMENT (SAT & SUN: G6-7 & G8-9)
           ===================================================================== */}
        {activeTab === 'itclass' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-extrabold text-slate-900">
                    Weekend Part-Time IT Academy (Saturday & Sunday)
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-teal-50 text-teal-700 border border-teal-200">
                    6:00 PM – 8:30 PM
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs text-slate-600">
                  <span className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-800 font-bold">
                    Batch A (Grade 6 & 7): 6:00 PM – 7:00 PM (1 Hr)
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-purple-50 text-purple-800 font-bold">
                    Batch B (Grade 8 & 9): 7:00 PM – 8:30 PM (1 Hr 30 Mins)
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5 text-center">
                <div className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="block text-[10px] font-bold uppercase text-slate-400">Attendance</span>
                  <span className="text-sm font-extrabold text-emerald-700">
                    Sat {stats.itSatPresent}/{stats.itTotalStudents} • Sun {stats.itSunPresent}/{stats.itTotalStudents}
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
                      {b === 'All' ? 'All Grades (6–9)' : b}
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
                    <option value="Grade 6">Grade 6 (6–7 PM)</option>
                    <option value="Grade 7">Grade 7 (6–7 PM)</option>
                    <option value="Grade 8">Grade 8 (7–8:30 PM)</option>
                    <option value="Grade 9">Grade 9 (7–8:30 PM)</option>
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
                              <span>•</span>
                              <span>{st.batch}</span>
                              <span>•</span>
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
                  <p className="text-xs text-slate-500">Manage weekly homework and tests for Grade 6–7 & Grade 8–9</p>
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
                    <option value="Batch A (6:00 - 7:00 PM)">Batch A (G6–7)</option>
                    <option value="Batch B (7:00 - 8:30 PM)">Batch B (G8–9)</option>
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
                <div>
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <MessageSquareWarning className="w-4 h-4 text-rose-600" />
                    Student Complaints & Parent Follow-up Log
                  </h3>
                  <p className="text-xs text-slate-500">Record discipline, late homework, or parent communication</p>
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
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-extrabold text-slate-900">{c.studentName}</span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-200 text-slate-700">
                            {c.grade}
                          </span>
                          <span className="text-[11px] text-slate-400">{c.date}</span>
                        </div>
                        <p className="text-xs font-semibold text-rose-700">{c.issue}</p>
                        <p className="text-[11px] text-slate-600">Action: {c.actionTaken}</p>
                      </div>
                      <button
                        onClick={() =>
                          setItComplaints((prev) =>
                            prev.map((item) =>
                              item.id === c.id
                                ? { ...item, status: item.status === 'Open' ? 'Resolved' : 'Open' }
                                : item
                            )
                          )
                        }
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border shrink-0 ${
                          c.status === 'Resolved'
                            ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                            : 'bg-rose-100 text-rose-800 border-rose-300'
                        }`}
                      >
                        {c.status}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =====================================================================
            TAB 5: DAILY ACTIVITY ROUTINE
           ===================================================================== */}
        {activeTab === 'daily' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
              <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Daily Activity Routine Tracker</h2>
                  <p className="text-xs text-slate-500">
                    Balance full-time finance work & evening OUSL engineering study
                  </p>
                </div>

                <form onSubmit={handleAddDailyHabit} className="flex flex-wrap sm:flex-nowrap gap-2">
                  <input
                    type="text"
                    placeholder="New habit..."
                    value={newHabitTitle}
                    onChange={(e) => setNewHabitTitle(e.target.value)}
                    className="px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 w-full sm:w-44"
                  />
                  <input
                    type="text"
                    placeholder="Time (e.g., 7:00 PM)"
                    value={newHabitTime}
                    onChange={(e) => setNewHabitTime(e.target.value)}
                    className="px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 w-28"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 transition shrink-0"
                  >
                    <Plus className="w-4 h-4" /> Add
                  </button>
                </form>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="py-3.5 px-4">Daily Activity / Habit</th>
                      {DAYS.map((d, idx) => (
                        <th
                          key={d}
                          className={`py-3.5 px-2 text-center ${
                            idx === currentDayIndex ? 'text-emerald-700 bg-emerald-50/70' : ''
                          }`}
                        >
                          {d}
                        </th>
                      ))}
                      <th className="py-3.5 px-3 text-center">Progress</th>
                      <th className="py-3.5 px-2 text-center"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {dailyHabits.map((habit) => {
                      const doneCount = habit.checks.filter(Boolean).length;
                      const pct = Math.round((doneCount / 7) * 100);
                      return (
                        <tr key={habit.id} className="hover:bg-slate-50/70 transition">
                          <td className="py-3 px-4">
                            <div className="font-semibold text-slate-800 text-xs sm:text-sm">{habit.title}</div>
                            <div className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                              <Clock className="w-3 h-3" /> {habit.time}
                            </div>
                          </td>
                          {habit.checks.map((checked, idx) => (
                            <td
                              key={idx}
                              className={`py-3 px-1.5 text-center ${
                                idx === currentDayIndex ? 'bg-emerald-50/40' : ''
                              }`}
                            >
                              <button
                                onClick={() => toggleDailyCheck(habit.id, idx)}
                                className={`w-8 h-8 rounded-lg inline-flex items-center justify-center transition-all ${
                                  checked
                                    ? 'bg-emerald-500 text-white shadow-xs scale-105'
                                    : 'bg-slate-100 text-slate-300 hover:bg-slate-200 hover:text-slate-500'
                                }`}
                              >
                                {checked ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4" />}
                              </button>
                            </td>
                          ))}
                          <td className="py-3 px-3">
                            <div className="flex items-center gap-2 justify-center">
                              <div className="w-14 h-2 bg-slate-100 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-emerald-500 rounded-full transition-all"
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                              <span className="text-xs font-bold text-slate-600 w-8 text-right">{pct}%</span>
                            </div>
                          </td>
                          <td className="py-3 px-2 text-center">
                            <button
                              onClick={() => deleteDailyHabit(habit.id)}
                              className="p-1.5 text-slate-300 hover:text-rose-500 rounded-lg transition"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="lg:col-span-4 space-y-6">
              <ProgressDonutChart
                completed={stats.dailyDone}
                total={stats.dailyTotal}
                title="Daily Routine Progress"
                subtitle="Live Done vs Pending Ratio"
                primaryColor="#10b981"
                size={205}
              />
            </div>
          </div>
        )}

        {/* =====================================================================
            TAB 6: MASTER TO-DO LIST (Multi-Horizon Planner)
           ===================================================================== */}
        {activeTab === 'master' && (
          <div className="space-y-8">
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-extrabold tracking-wide text-slate-900 uppercase">
                  Master Multi-Horizon To-Do List
                </h2>
                <p className="text-xs text-slate-500">
                  Sunday–Saturday Weekly Board + Everyday, Monthly, Quarterly, Semi-Annual & Annual Goals
                </p>
              </div>
              <div className="text-xs font-semibold text-slate-600 bg-slate-100 px-3.5 py-2 rounded-xl">
                Weekly Tasks Done:{' '}
                <span className="text-indigo-600 font-bold">
                  {stats.weeklyDone} / {stats.weeklyTotal}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-3.5">
              {FULL_DAYS.map((day) => {
                const theme = DAY_THEME[day];
                const tasks = weeklyTodo[day] || [];
                const doneCount = tasks.filter((t) => t.done).length;
                return (
                  <div
                    key={day}
                    className={`bg-white rounded-2xl border ${theme.border} shadow-sm flex flex-col overflow-hidden`}
                  >
                    <div className={`${theme.headerBg} text-white px-3 py-2.5 flex items-center justify-between`}>
                      <span className="text-xs font-extrabold uppercase tracking-wider">{day}</span>
                      <span className="text-[11px] font-bold bg-white/25 px-1.5 py-0.5 rounded">
                        {doneCount}/{tasks.length}
                      </span>
                    </div>

                    <div className="p-2.5 space-y-1.5 flex-1">
                      {tasks.map((task) => (
                        <div
                          key={task.id}
                          className="group flex items-start justify-between gap-1.5 p-1.5 rounded-lg hover:bg-slate-50 transition border-b border-slate-100 last:border-b-0"
                        >
                          <button
                            onClick={() => toggleWeeklyTodo(day, task.id)}
                            className="flex items-start gap-2 text-left flex-1"
                          >
                            {task.done ? (
                              <CheckCircle2 className={`w-4 h-4 mt-0.5 shrink-0 ${theme.check}`} />
                            ) : (
                              <Circle className="w-4 h-4 mt-0.5 shrink-0 text-slate-300" />
                            )}
                            <span
                              className={`text-xs leading-snug ${
                                task.done ? 'line-through text-slate-400' : 'text-slate-700 font-medium'
                              }`}
                            >
                              {task.text}
                            </span>
                          </button>
                          <button
                            onClick={() => deleteWeeklyTodo(day, task.id)}
                            className="opacity-0 group-hover:opacity-100 text-slate-300 hover:text-rose-500 transition p-0.5"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>

                    <form
                      onSubmit={(e) => addWeeklyTodo(day, e)}
                      className={`p-2 ${theme.lightBg} border-t ${theme.border} flex items-center gap-1`}
                    >
                      <input
                        type="text"
                        placeholder="+ Add task..."
                        value={weeklyNewInputs[day] || ''}
                        onChange={(e) => setWeeklyNewInputs((prev) => ({ ...prev, [day]: e.target.value }))}
                        className="w-full bg-white text-xs px-2 py-1.5 rounded-lg border border-slate-200 focus:outline-none"
                      />
                      <button
                        type="submit"
                        className={`p-1.5 rounded-lg ${theme.headerBg} text-white hover:opacity-90 transition shrink-0`}
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </form>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 bg-white rounded-2xl border border-lime-200 shadow-sm overflow-hidden">
                <div className="bg-lime-600 text-white px-4 py-2.5 flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase tracking-wider">Everyday</span>
                  <div className="flex gap-2.5 text-[11px] font-extrabold pr-1">
                    {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                      <span key={i} className="w-5 text-center">
                        {d}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="p-3 divide-y divide-slate-100">
                  {everydayHabits.map((row) => (
                    <div key={row.id} className="py-2 flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-slate-700 truncate">{row.title}</span>
                      <div className="flex gap-1.5 shrink-0">
                        {row.checks.map((val, idx) => (
                          <button
                            key={idx}
                            onClick={() => toggleGridCheck(setEverydayHabits, row.id, idx)}
                            className={`w-6 h-6 rounded transition ${
                              val ? 'bg-lime-500' : 'bg-lime-100/70 hover:bg-lime-200'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-7 bg-white rounded-2xl border border-amber-200 shadow-sm overflow-hidden">
                <div className="bg-amber-500 text-white px-4 py-2.5 flex items-center justify-between gap-2 overflow-x-auto">
                  <span className="text-xs font-extrabold uppercase tracking-wider shrink-0">Monthly</span>
                  <div className="flex gap-1.5 text-[11px] font-extrabold">
                    {MONTHS_SHORT.map((m, i) => (
                      <span key={i} className="w-5 text-center">
                        {m}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="p-3 divide-y divide-slate-100 overflow-x-auto">
                  {monthlyTasks.map((row) => (
                    <div key={row.id} className="py-2 flex items-center justify-between gap-3 min-w-[460px]">
                      <span className="text-xs font-medium text-slate-700 truncate">{row.title}</span>
                      <div className="flex gap-1 shrink-0">
                        {row.checks.map((val, idx) => (
                          <button
                            key={idx}
                            onClick={() => toggleGridCheck(setMonthlyTasks, row.id, idx)}
                            className={`w-5 h-5 rounded transition ${
                              val ? 'bg-amber-400' : 'bg-amber-100/70 hover:bg-amber-200'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-4 bg-white rounded-2xl border border-rose-200 shadow-sm overflow-hidden">
                <div className="bg-rose-400 text-white px-4 py-2.5 flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase tracking-wider">Quarterly</span>
                  <div className="flex gap-2 text-[11px] font-bold">
                    {['Q1', 'Q2', 'Q3', 'Q4'].map((q) => (
                      <span key={q} className="w-6 text-center">
                        {q}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="p-3 divide-y divide-slate-100">
                  {quarterlyTasks.map((row) => (
                    <div key={row.id} className="py-2 flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-slate-700 truncate">{row.title}</span>
                      <div className="flex gap-1.5 shrink-0">
                        {row.checks.map((val, idx) => (
                          <button
                            key={idx}
                            onClick={() => toggleGridCheck(setQuarterlyTasks, row.id, idx)}
                            className={`w-6 h-6 rounded transition ${
                              val ? 'bg-rose-400' : 'bg-rose-100/70 hover:bg-rose-200'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-3 bg-white rounded-2xl border border-purple-200 shadow-sm overflow-hidden">
                <div className="bg-purple-500 text-white px-4 py-2.5 flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase tracking-wider">Semi-Annual</span>
                  <div className="flex gap-2 text-[11px] font-bold">
                    <span className="w-6 text-center">H1</span>
                    <span className="w-6 text-center">H2</span>
                  </div>
                </div>
                <div className="p-3 divide-y divide-slate-100">
                  {semiAnnualTasks.map((row) => (
                    <div key={row.id} className="py-2 flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-slate-700 truncate">{row.title}</span>
                      <div className="flex gap-1.5 shrink-0">
                        {row.checks.map((val, idx) => (
                          <button
                            key={idx}
                            onClick={() => toggleGridCheck(setSemiAnnualTasks, row.id, idx)}
                            className={`w-6 h-6 rounded transition ${
                              val ? 'bg-purple-400' : 'bg-purple-100/70 hover:bg-purple-200'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5 bg-white rounded-2xl border border-teal-200 shadow-sm overflow-hidden">
                <div className="bg-teal-600 text-white px-4 py-2.5 flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase tracking-wider">Annually (Jan–Dec)</span>
                  <span className="text-[11px] font-bold">
                    {stats.annualDone}/{stats.annualTotal}
                  </span>
                </div>
                <div className="p-3 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5">
                  {annuallyTasks.map((task) => (
                    <button
                      key={task.id}
                      onClick={() => toggleAnnualTask(task.id)}
                      className="flex items-center justify-between gap-2 py-1.5 px-2 rounded-lg hover:bg-teal-50/60 transition border-b border-slate-100 text-left"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="w-5 h-5 rounded bg-teal-50 text-teal-700 font-extrabold text-[11px] flex items-center justify-center shrink-0">
                          {task.month}
                        </span>
                        <span
                          className={`text-xs truncate ${
                            task.done ? 'line-through text-slate-400' : 'text-slate-700 font-medium'
                          }`}
                        >
                          {task.title}
                        </span>
                      </div>
                      <span
                        className={`w-5 h-5 rounded shrink-0 transition ${
                          task.done ? 'bg-teal-500' : 'bg-teal-100/70'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
        {activeTab === 'astrology' && (
          <AstrologyPanchangamTab
            aiProvider={aiProvider}
            aiApiKey={aiApiKey}
            showToast={showToast}
            onAddWeeklyTodo={handleAstroAddWeeklyTodo}
            syncPayload={astroSyncData}
            onSaveSyncPayload={(payload) => setAstroSyncData(payload)}
          />
        )}
      </main>

      {/* =====================================================================
          FLOATING AIRA AI ASSISTANT BUTTON & SLIDE-OVER DRAWER
         ===================================================================== */}
      <button
        onClick={() => setAiDrawerOpen(true)}
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 text-white font-bold text-xs sm:text-sm shadow-xl shadow-indigo-600/30 hover:scale-105 active:scale-95 transition-all"
        title="Open AIRA Personal AI Assistant"
      >
        <Bot className="w-5 h-5 text-amber-300" />
        <span>Ask AIRA</span>
        <span className="px-1.5 py-0.5 text-[10px] rounded-md bg-white/20 uppercase tracking-wider">AI</span>
      </button>

      {aiDrawerOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex justify-end">
          <div className="w-full max-w-md bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col">
            <div className="p-4 bg-gradient-to-r from-slate-900 via-indigo-950 to-violet-950 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center">
                  <Bot className="w-5 h-5 text-amber-300" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold flex items-center gap-1.5">
                    AIRA Co-Pilot
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 uppercase">
                      {aiProvider}
                    </span>
                  </h3>
                  <p className="text-[11px] text-indigo-200">
                    Live OUSL • Finance CRM • IT Class Context
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setAiSettingsOpen((prev) => !prev)}
                  className={`p-2 rounded-xl border transition ${
                    aiSettingsOpen || !aiApiKey
                      ? 'bg-amber-400 text-slate-900 border-amber-300'
                      : 'bg-white/10 text-white border-white/15 hover:bg-white/20'
                  }`}
                  title="Configure AI Provider & API Key"
                >
                  <Settings2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setAiDrawerOpen(false)}
                  className="p-2 rounded-xl bg-white/10 text-white hover:bg-white/20 transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {(aiSettingsOpen || !aiApiKey) && (
              <div className="p-4 bg-indigo-50/90 border-b border-indigo-200 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-indigo-950">AI Engine & API Key Setup</span>
                  {aiApiKey && (
                    <button
                      onClick={() => setAiSettingsOpen(false)}
                      className="text-[11px] font-bold text-indigo-600 hover:underline"
                    >
                      Hide
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { id: 'gemini', label: 'Gemini 3.5' },
                    { id: 'groq', label: 'Groq Llama' },
                    { id: 'openai', label: 'ChatGPT' },
                  ].map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setAiProvider(p.id)}
                      className={`py-1.5 px-2 rounded-lg text-xs font-bold border transition ${
                        aiProvider === p.id
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>

                <div className="flex gap-2">
                  <input
                    type="password"
                    value={aiApiKey}
                    onChange={(e) => setAiApiKey(e.target.value)}
                    placeholder={
                      aiProvider === 'gemini'
                        ? 'Paste Gemini API Key (AIza...)'
                        : aiProvider === 'groq'
                        ? 'Paste Groq API Key (gsk_...)'
                        : 'Paste OpenAI API Key (sk-...)'
                    }
                    className="flex-1 px-3 py-2 text-xs rounded-xl border border-indigo-200 bg-white font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setAiSettingsOpen(false);
                      showToast(`${aiProvider.toUpperCase()} API Key saved & synced!`);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700"
                  >
                    Save
                  </button>
                </div>
                <p className="text-[11px] text-indigo-800/80">
                  Tip: Key saves locally and syncs automatically to your Redmi 13 when Firebase Cloud Sync is active.
                </p>
              </div>
            )}

            <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200/80 flex gap-1.5 overflow-x-auto no-scrollbar">
              {[
                {
                  label: 'OUSL Eligibility Check',
                  prompt: 'Check all my OUSL subjects, tell me which ones fail the Lab >= 40 gate or have weak strength, and suggest study tasks.',
                },
                {
                  label: "Today's Action Plan",
                  prompt: 'Give me a prioritized action plan for today balancing my Finance work follow-ups, OUSL study, and weekend IT class prep.',
                },
                {
                  label: 'Parent WhatsApp Msg',
                  prompt: 'Check which students were absent on Saturday or Sunday in my IT class and draft a polite WhatsApp message to send their parents.',
                },
                {
                  label: 'Finance CRM Summary',
                  prompt: 'Summarize my pending Finance branch work, customer visits, and urgent follow-ups.',
                },
              ].map((chip) => (
                <button
                  key={chip.label}
                  onClick={() => handleSendAiPrompt(chip.prompt)}
                  disabled={aiLoading}
                  className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50 text-[11px] font-bold text-slate-700 transition"
                >
                  <Wand2 className="w-3 h-3 text-indigo-600" />
                  {chip.label}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/50">
              {aiMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap shadow-2xs ${
                      msg.role === 'user'
                        ? 'bg-indigo-600 text-white rounded-br-xs'
                        : 'bg-white border border-slate-200/90 text-slate-800 rounded-bl-xs'
                    }`}
                  >
                    {msg.text}
                  </div>

                  {msg.actions && msg.actions.length > 0 && (
                    <div className="mt-2 space-y-1.5 w-full max-w-[88%]">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-600 block">
                        Suggested One-Click Actions:
                      </span>
                      {msg.actions.map((act, idx) => (
                        <button
                          key={idx}
                          onClick={() => handleExecuteAiAction(act)}
                          className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-left transition"
                        >
                          <div className="min-w-0">
                            <span className="text-[10px] font-extrabold uppercase text-indigo-700 block">
                              + Add to {act.type === 'work' ? 'Finance CRM' : act.type === 'complaint' ? 'IT Complaints' : 'Today To-Do'}
                            </span>
                            <span className="text-xs font-bold text-slate-800 truncate block">{act.title}</span>
                          </div>
                          <Plus className="w-4 h-4 text-indigo-600 shrink-0" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {aiLoading && (
                <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600 bg-white border border-indigo-100 px-3.5 py-2.5 rounded-2xl w-fit">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  AIRA is analyzing your tasks & marks...
                </div>
              )}
              <div ref={aiChatEndRef} />
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendAiPrompt();
              }}
              className="p-3 bg-white border-t border-slate-200 flex items-center gap-2"
            >
              <input
                type="text"
                value={aiInput}
                onChange={(e) => setAiInput(e.target.value)}
                placeholder="Ask AIRA or say 'Add CAT 2 study task'..."
                className="flex-1 px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                type="submit"
                disabled={aiLoading || !aiInput.trim()}
                className="p-2.5 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50 transition"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
