import React, { useState, useEffect, useMemo } from 'react';
import {
  CheckCircle2,
  Circle,
  Plus,
  Trash2,
  LayoutDashboard,
  Sun,
  BookOpen,
  CalendarDays,
  RotateCcw,
  Download,
  Sparkles,
  Award,
  Clock,
  Filter,
  Flame,
  CheckSquare,
  Square,
  Target,
  TrendingUp,
  Briefcase,
  PhoneCall,
  MapPin,
  Users,
  FileSpreadsheet,
  SlidersHorizontal,
  AlertTriangle,
  Calendar,
  GraduationCap,
  X,
  Check,
  RefreshCw,
  Building2
} from 'lucide-react';

// --- CONSTANTS & METADATA ---

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const FULL_DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS_SHORT = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
const MONTHS_FULL = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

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

const INITIAL_WORK_TASKS = [
  {
    id: 'wk-1',
    title: 'Morning Branch Huddle & Recovery Target Review',
    category: 'Work Meeting',
    clientOrRef: 'Branch Manager & Recovery Team',
    locationOrContact: 'Muttur Branch Boardroom',
    priority: 'High',
    dueDate: '2026-12-07 08:30 AM',
    status: 'Pending',
    notes: 'Review overdue bucket list & weekly gold-loan disbursement target.',
  },
  {
    id: 'wk-2',
    title: 'Field Recovery Visit - Arrears Account #GL-4082',
    category: 'Customer Visit',
    clientOrRef: 'Mr. M. Razik (Gold Loan / Lease)',
    locationOrContact: 'Periyapalam, Muttur • 077-4521890',
    priority: 'Urgent',
    dueDate: '2026-12-07 10:30 AM',
    status: 'Pending',
    notes: 'Collect 2 overdue installments or sign rescheduled promise-to-pay.',
  },
  {
    id: 'wk-3',
    title: 'Payment Reminder Call - Pawning Renewal Due',
    category: 'Call Follow-up',
    clientOrRef: 'Mrs. S. Fathima (#PW-9914)',
    locationOrContact: '071-8834120',
    priority: 'High',
    dueDate: '2026-12-07 11:45 AM',
    status: 'In Progress',
    notes: 'Called once; promised to visit branch before 2:00 PM today.',
  },
  {
    id: 'wk-4',
    title: 'Update Daily Recovery Log & CRM Field Notes',
    category: 'Branch/System Update',
    clientOrRef: 'Core Finance ERP / Excel MIS',
    locationOrContact: 'Branch Terminal #04',
    priority: 'Normal',
    dueDate: '2026-12-07 04:45 PM',
    status: 'Pending',
    notes: 'Sync all customer visit photos, receipts, and call remarks before EOD.',
  },
  {
    id: 'wk-5',
    title: 'New Business / Gold Loan Valuation Visit',
    category: 'Customer Visit',
    clientOrRef: 'Mr. K. Thushyanthan (SME Client)',
    locationOrContact: 'Town Center • 076-9012345',
    priority: 'High',
    dueDate: '2026-12-08 02:00 PM',
    status: 'Pending',
    notes: 'Verify NIC, billing proof, and explain quick-disbursement scheme.',
  },
  {
    id: 'wk-6',
    title: '30-Day Arrears Bucket Call Follow-up (8 Clients)',
    category: 'Call Follow-up',
    clientOrRef: 'Batch List #DEC-W1',
    locationOrContact: 'Branch Desk',
    priority: 'Urgent',
    dueDate: '2026-12-07 03:00 PM',
    status: 'Completed',
    notes: '6 customers confirmed payment by Tuesday; 2 flagged for field visit.',
  },
];

const INITIAL_DAILY_HABITS = [
  { id: 'dh-1', title: 'Early Wakeup', time: '5:30 AM', checks: [true, true, true, false, true, false, false] },
  { id: 'dh-2', title: 'Drink Water (3L Hydration)', time: 'All Day', checks: [true, true, true, true, true, false, false] },
  { id: 'dh-3', title: 'Pray / Spiritual Mindfulness', time: '6:00 AM', checks: [true, true, true, true, false, false, false] },
  { id: 'dh-4', title: 'Exercise / Workout (30 Mins)', time: '6:30 AM', checks: [false, true, false, true, false, false, false] },
  { id: 'dh-5', title: 'Office Prep & On-Time Commute', time: '7:45 AM', checks: [true, true, true, true, true, false, false] },
  { id: 'dh-6', title: 'Evening OUSL Lecture / Lab Study', time: '7:30 PM', checks: [true, true, true, false, true, false, false] },
  { id: 'dh-7', title: 'Code / Mini Project Practice', time: '9:00 PM', checks: [false, true, true, true, false, false, false] },
  { id: 'dh-8', title: 'Plan Next Day Work & Study', time: '10:15 PM', checks: [true, true, false, true, false, false, false] },
];

const INITIAL_WEEKLY_TODO = {
  Sunday: [
    { id: 'w-sun-1', text: 'Attend OUSL Weekend Day School / Lab', done: true },
    { id: 'w-sun-2', text: 'Complete TMA / Assessment draft', done: false },
    { id: 'w-sun-3', text: 'Review personal budget & savings', done: true },
    { id: 'w-sun-4', text: 'Plan Monday customer visit route', done: false },
  ],
  Monday: [
    { id: 'w-mon-1', text: 'Morning branch meeting & target check', done: true },
    { id: 'w-mon-2', text: 'Follow up weekend overdue accounts', done: true },
    { id: 'w-mon-3', text: 'Revise DSA / AI lecture notes (1 hr)', done: false },
    { id: 'w-mon-4', text: 'Update CRM daily log before 5 PM', done: false },
  ],
  Tuesday: [
    { id: 'w-tue-1', text: 'Field customer visits (Morning slot)', done: true },
    { id: 'w-tue-2', text: 'Submit online quiz on OUSL Moodle', done: true },
    { id: 'w-tue-3', text: 'Call 10 pawning renewal customers', done: false },
  ],
  Wednesday: [
    { id: 'w-wed-1', text: 'Mid-week recovery status report', done: true },
    { id: 'w-wed-2', text: 'Work on Mini Project backend APIs', done: false },
    { id: 'w-wed-3', text: 'Organize branch & study documents', done: false },
  ],
  Thursday: [
    { id: 'w-thu-1', text: 'Customer follow-up calls (Bucket 1)', done: false },
    { id: 'w-thu-2', text: 'Practice CAT / Past paper questions', done: true },
    { id: 'w-thu-3', text: 'Clear pending work emails & updates', done: true },
  ],
  Friday: [
    { id: 'w-fri-1', text: 'Weekly branch closing & MIS update', done: false },
    { id: 'w-fri-2', text: 'Complete Lab sheet exercises', done: false },
    { id: 'w-fri-3', text: 'Backup project code to GitHub', done: true },
  ],
  Saturday: [
    { id: 'w-sat-1', text: 'Half-day branch / field recovery drive', done: false },
    { id: 'w-sat-2', text: 'Mock test timed practice (2 hrs)', done: false },
    { id: 'w-sat-3', text: 'Rest & family time', done: true },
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

// --- MAIN APPLICATION ---
export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [toastMessage, setToastMessage] = useState('');
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  // Persistent state loader
  const loadState = (key, fallback) => {
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : fallback;
    } catch {
      return fallback;
    }
  };

  const [subjects, setSubjects] = useState(() => loadState('ousl_fin_subjects_v2', INITIAL_SUBJECTS));
  const [selectedSemester, setSelectedSemester] = useState(2); // Default to active Sem 2
  const [configuringSubjectId, setConfiguringSubjectId] = useState(null);
  const [showAddSubjectModal, setShowAddSubjectModal] = useState(false);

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
  const [weeklyNewInputs, setWeeklyNewInputs] = useState({});

  // Save to localStorage
  useEffect(() => localStorage.setItem('ousl_fin_subjects_v2', JSON.stringify(subjects)), [subjects]);
  useEffect(() => localStorage.setItem('ousl_fin_work_v2', JSON.stringify(workTasks)), [workTasks]);
  useEffect(() => localStorage.setItem('ousl_fin_daily_v2', JSON.stringify(dailyHabits)), [dailyHabits]);
  useEffect(() => localStorage.setItem('ousl_fin_weekly_v2', JSON.stringify(weeklyTodo)), [weeklyTodo]);
  useEffect(() => localStorage.setItem('ousl_fin_everyday_v2', JSON.stringify(everydayHabits)), [everydayHabits]);
  useEffect(() => localStorage.setItem('ousl_fin_monthly_v2', JSON.stringify(monthlyTasks)), [monthlyTasks]);
  useEffect(() => localStorage.setItem('ousl_fin_quarterly_v2', JSON.stringify(quarterlyTasks)), [quarterlyTasks]);
  useEffect(() => localStorage.setItem('ousl_fin_semi_v2', JSON.stringify(semiAnnualTasks)), [semiAnnualTasks]);
  useEffect(() => localStorage.setItem('ousl_fin_annual_v2', JSON.stringify(annuallyTasks)), [annuallyTasks]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  // --- COMPUTED METRICS ---
  const stats = useMemo(() => {
    // 1. Daily Routine
    const dailyTotal = dailyHabits.length * 7;
    const dailyDone = dailyHabits.reduce((acc, h) => acc + h.checks.filter(Boolean).length, 0);
    const dailyPct = dailyTotal === 0 ? 0 : Math.round((dailyDone / dailyTotal) * 100);

    // 2. Semester Academic Metrics (for active selectedSemester)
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

    // 3. Finance Work Metrics
    const workTotal = workTasks.length;
    const workCompleted = workTasks.filter((w) => w.status === 'Completed').length;
    const workPending = workTasks.filter((w) => w.status !== 'Completed').length;
    const urgentWork = workTasks.filter((w) => w.status !== 'Completed' && w.priority === 'Urgent').length;

    // 4. Master To-Do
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
  }, [dailyHabits, subjects, selectedSemester, workTasks, weeklyTodo, everydayHabits, monthlyTasks, quarterlyTasks, semiAnnualTasks, annuallyTasks]);

  const currentDayIndex = new Date().getDay();
  const currentDayName = FULL_DAYS[currentDayIndex];

  // --- ACADEMIC HANDLERS ---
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
    if (componentKey === 'finalExam') return; // Final exam is mandatory for all subjects
    setSubjects((prev) =>
      prev.map((sub) => {
        if (sub.id !== subjectId) return sub;
        const exists = sub.enabledComponents.includes(componentKey);
        const updatedEnabled = exists
          ? sub.enabledComponents.filter((k) => k !== componentKey)
          : [...sub.enabledComponents, componentKey];
        // Maintain canonical order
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
  const filteredWorkTasks = workFilter === 'All' ? workTasks : workTasks.filter((w) => w.category === workFilter);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans pb-14">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 text-sm font-medium animate-bounce">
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

      {/* TOP STICKY HEADER */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between py-3.5 gap-3">
            {/* Brand Identity */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-slate-900 via-indigo-800 to-emerald-600 flex items-center justify-center text-white shadow-sm">
                <Target className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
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

            {/* Header Actions */}
            <div className="flex items-center gap-2 self-start md:self-auto">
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
              >
                <Download className="w-3.5 h-3.5" />
                Backup JSON
              </button>
            </div>
          </div>

          {/* 5-TAB NAVIGATION BAR */}
          <nav className="flex overflow-x-auto no-scrollbar gap-1 pt-1">
            {[
              { id: 'dashboard', label: 'Executive Dashboard', icon: LayoutDashboard },
              { id: 'academic', label: 'OUSL Academic Matrix (Sem 1 & 2)', icon: GraduationCap },
              { id: 'work', label: 'Finance Work & Field CRM', icon: Briefcase },
              { id: 'daily', label: 'Daily Activity Routine', icon: Sun },
              { id: 'master', label: 'Master To-Do List', icon: CalendarDays },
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
            {/* Top 4 KPI Cards */}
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

            {/* 3 Live Pie / Donut Charts Row */}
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

            {/* Critical Action Queue: Work + Study + Today's Habits */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left 6 Cols: Priority Finance Work Follow-ups & Visits */}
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

              {/* Right 6 Cols: Semester Subject & Final Exam Readiness */}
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
                    const pct = total === 0 ? 0 : Math.round((done / total) * 100);
                    const finalStatus = sub.statuses.finalExam || 'Pending';

                    return (
                      <div
                        key={sub.id}
                        onClick={() => setActiveTab('academic')}
                        className="p-3.5 rounded-xl border border-slate-200/80 hover:border-indigo-300 bg-slate-50/40 hover:bg-indigo-50/20 cursor-pointer transition"
                      >
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <div className="min-w-0">
                            <span className="text-[10px] font-extrabold text-indigo-600 uppercase mr-2">
                              {sub.code}
                            </span>
                            <span className="text-xs sm:text-sm font-bold text-slate-800">{sub.name}</span>
                          </div>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded border shrink-0 ${
                              finalStatus === 'Done'
                                ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                                : 'bg-rose-50 text-rose-700 border-rose-200'
                            }`}
                          >
                            Final Exam: {finalStatus} ({sub.examDate})
                          </span>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="flex-1 h-2 bg-slate-200/70 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-indigo-600 rounded-full transition-all duration-500"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="text-xs font-extrabold text-slate-700 w-16 text-right">
                            {done}/{total} ({pct}%)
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
            {/* Header Controls & Semester Switcher */}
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
                {/* Semester Toggle Pills */}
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

            {/* Subject Cards Grid + Semester Donut Summary */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left 9 Cols: Subject Cards */}
              <div className="lg:col-span-9 space-y-5">
                {stats.semSubjects.map((sub) => {
                  const total = sub.enabledComponents.length;
                  const done = sub.enabledComponents.filter((k) => sub.statuses[k] === 'Done').length;
                  const pct = total === 0 ? 0 : Math.round((done / total) * 100);
                  const finalDone = sub.statuses.finalExam === 'Done';

                  return (
                    <div
                      key={sub.id}
                      className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden"
                    >
                      {/* Subject Header */}
                      <div className="p-4 sm:p-5 bg-slate-50/80 border-b border-slate-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="px-2.5 py-0.5 rounded-md text-xs font-extrabold bg-indigo-600 text-white">
                              {sub.code}
                            </span>
                            <h3 className="text-base font-bold text-slate-900">{sub.name}</h3>
                          </div>
                          <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs text-slate-500">
                            <span className="flex items-center gap-1 font-medium">
                              <Calendar className="w-3.5 h-3.5 text-rose-500" />
                              Final Exam Date: <strong className="text-slate-700">{sub.examDate}</strong>
                            </span>
                            <span>•</span>
                            <span>
                              Completed: <strong className="text-indigo-700">{done} / {total}</strong> tasks ({pct}%)
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 self-start sm:self-center">
                          <button
                            onClick={() => setConfiguringSubjectId(sub.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 transition"
                            title="Customize Labs, CATs, Mini Project for this subject"
                          >
                            <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-600" />
                            Customize Tasks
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

                      {/* Progress Bar */}
                      <div className="w-full h-1.5 bg-slate-100">
                        <div
                          className="h-full bg-gradient-to-r from-indigo-600 to-emerald-500 transition-all duration-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>

                      {/* Interactive Component Pills Matrix */}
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

              {/* Right 3 Cols: Semester Donut & Final Exam Countdown */}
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
            {/* Left 8 Cols: Quick Log Form & Work CRM Table */}
            <div className="lg:col-span-8 space-y-6">
              {/* Log New Work Activity Form */}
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

              {/* Filter Tabs & Work Items List */}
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

                        {/* Status Selector & Quick Actions */}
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

            {/* Right 4 Cols: Work Operations Charts */}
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
            TAB 4: DAILY ACTIVITY ROUTINE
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
            TAB 5: MASTER TO-DO LIST (Multi-Horizon Planner)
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

            {/* 7-Column Sunday-Saturday Board */}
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

            {/* Everyday & Monthly */}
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

            {/* Quarterly, Semi-Annual & Annually */}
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
      </main>
    </div>
  );
}