export const RTDB_BASE_URL = "https://task-management-system-dd988-default-rtdb.firebaseio.com";
export const DEFAULT_FIREBASE_CONFIG = {
  apiKey: "AIzaSyBjzw6hS7n1TzER6wFinC8m80K6kOQLNHo",
  authDomain: "task-management-system-dd988.firebaseapp.com",
  projectId: "task-management-system-dd988",
  storageBucket: "task-management-system-dd988.firebasestorage.app",
  messagingSenderId: "594761872296",
  appId: "1:594761872296:web:4ae7ca83662a3891daa39d",
  measurementId: "G-KJFK6N37ZW",
};

export const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const FULL_DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const MONTHS_SHORT = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
export const VAPID_PUBLIC_KEY = "BN-S50qETfogxmJR3B7jlvkfki3s8ipAQ1Uk5dhAiVR5IByVelGb7jkibpvi7YNqhkctiNELzvbLL-IiJHp_tpo";

export function urlBase64ToUint8Array(base64String) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  return Uint8Array.from([...rawData].map((char) => char.charCodeAt(0)));
}

export const ALL_ACADEMIC_COMPONENTS = [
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

export const STATUS_CYCLE = ['Pending', 'In Progress', 'Done'];

export const STATUS_BADGE_STYLES = {
  Done: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  Completed: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  'In Progress': 'bg-amber-100 text-amber-800 border-amber-300',
  Pending: 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200/70',
};

export const WORK_CATEGORIES = ['Work Meeting', 'Customer Visit', 'Call Follow-up', 'Branch/System Update'];

export const WORK_CATEGORY_STYLES = {
  'Work Meeting': { badge: 'bg-indigo-100 text-indigo-700 border-indigo-200', color: '#4f46e5' },
  'Customer Visit': { badge: 'bg-emerald-100 text-emerald-700 border-emerald-200', color: '#10b981' },
  'Call Follow-up': { badge: 'bg-amber-100 text-amber-800 border-amber-200', color: '#f59e0b' },
  'Branch/System Update': { badge: 'bg-sky-100 text-sky-700 border-sky-200', color: '#0284c7' },
};

export const WORK_STATUS_STYLES = {
  Completed: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  'In Progress': 'bg-amber-100 text-amber-800 border-amber-200',
  Pending: 'bg-rose-100 text-rose-700 border-rose-200',
  Rescheduled: 'bg-purple-100 text-purple-700 border-purple-200',
};

export const PRIORITY_STYLES = {
  Urgent: 'bg-rose-600 text-white',
  High: 'bg-amber-500 text-white',
  Normal: 'bg-slate-200 text-slate-700',
};

export const DAY_THEME = {
  Sunday: { headerBg: 'bg-amber-500', border: 'border-amber-200', lightBg: 'bg-amber-50/60', check: 'text-amber-600' },
  Monday: { headerBg: 'bg-teal-600', border: 'border-teal-200', lightBg: 'bg-teal-50/60', check: 'text-teal-600' },
  Tuesday: { headerBg: 'bg-indigo-600', border: 'border-indigo-200', lightBg: 'bg-indigo-50/60', check: 'text-indigo-600' },
  Wednesday: { headerBg: 'bg-yellow-500', border: 'border-yellow-200', lightBg: 'bg-yellow-50/60', check: 'text-yellow-600' },
  Thursday: { headerBg: 'bg-emerald-600', border: 'border-emerald-200', lightBg: 'bg-emerald-50/60', check: 'text-emerald-600' },
  Friday: { headerBg: 'bg-sky-600', border: 'border-sky-200', lightBg: 'bg-sky-50/60', check: 'text-sky-600' },
  Saturday: { headerBg: 'bg-rose-500', border: 'border-rose-200', lightBg: 'bg-rose-50/60', check: 'text-rose-600' },
};

export const INITIAL_SUBJECTS = [
  {
    id: 'sem1-se',
    semester: 1,
    code: 'EEI4361',
    name: 'Software Engineering Concepts',
    examDate: '2026-07-18',
    enabledComponents: ['lecture', 'lab1', 'lab2', 'cat1', 'cat2', 'assessment', 'miniProject', 'onlineQuiz', 'mockTest', 'finalExam'],
    marks: { cat1: 72, cat2: 68, catCount: 2, oq1: 80, oq2: 75, oqCount: 2, mpMark: 78, lab1: 65, lab2: 70, lab3: 0, lab4: 0, labCount: 2 },
    statuses: { lecture: 'Done', lab1: 'Done', lab2: 'In Progress', cat1: 'Done', cat2: 'Pending', assessment: 'In Progress', miniProject: 'In Progress', onlineQuiz: 'Done', mockTest: 'Pending', finalExam: 'Pending' },
  },
  {
    id: 'sem1-dsa',
    semester: 1,
    code: 'EEI4362',
    name: 'Data Structures & Algorithms',
    examDate: '2026-07-22',
    enabledComponents: ['lecture', 'lab1', 'lab2', 'lab3', 'lab4', 'cat1', 'cat2', 'assessment', 'onlineQuiz', 'mockTest', 'finalExam'],
    marks: { cat1: 58, cat2: 62, catCount: 2, oq1: 70, oq2: 65, oqCount: 2, mpMark: 0, lab1: 35, lab2: 38, lab3: 32, lab4: 30, labCount: 4 },
    statuses: { lecture: 'Done', lab1: 'Done', lab2: 'Done', lab3: 'In Progress', lab4: 'Pending', cat1: 'Done', cat2: 'Pending', assessment: 'Done', onlineQuiz: 'Done', mockTest: 'Pending', finalExam: 'Pending' },
  },
  {
    id: 'sem1-math',
    semester: 1,
    code: 'MHZ4256',
    name: 'Mathematics for Computing',
    examDate: '2026-07-26',
    enabledComponents: ['lecture', 'cat1', 'cat2', 'assessment', 'onlineQuiz', 'mockTest', 'finalExam'],
    marks: { cat1: 64, cat2: 70, catCount: 2, oq1: 75, oq2: 80, oqCount: 2, mpMark: 0, lab1: 100, lab2: 100, lab3: 0, lab4: 0, labCount: 2 },
    statuses: { lecture: 'In Progress', cat1: 'Done', cat2: 'Pending', assessment: 'In Progress', onlineQuiz: 'Done', mockTest: 'Pending', finalExam: 'Pending' },
  },
  {
    id: 'sem1-econ',
    semester: 1,
    code: 'AGM4367',
    name: 'Economics & Marketing for Engineers',
    examDate: '2026-07-30',
    enabledComponents: ['lecture', 'cat1', 'assessment', 'onlineQuiz', 'mockTest', 'finalExam'],
    marks: { cat1: 82, cat2: 0, catCount: 1, oq1: 85, oq2: 0, oqCount: 1, mpMark: 0, lab1: 100, lab2: 100, lab3: 0, lab4: 0, labCount: 2 },
    statuses: { lecture: 'Done', cat1: 'Done', assessment: 'Done', onlineQuiz: 'In Progress', mockTest: 'Pending', finalExam: 'Pending' },
  },
  {
    id: 'sem2-ai',
    semester: 2,
    code: 'EEI4366',
    name: 'Artificial Intelligence & Machine Learning',
    examDate: '2026-12-19',
    enabledComponents: ['lecture', 'lab1', 'lab2', 'lab3', 'cat1', 'cat2', 'assessment', 'miniProject', 'onlineQuiz', 'mockTest', 'finalExam'],
    marks: { cat1: 76, cat2: 81, catCount: 2, oq1: 85, oq2: 90, oqCount: 2, mpMark: 84, lab1: 55, lab2: 60, lab3: 58, lab4: 0, labCount: 3 },
    statuses: { lecture: 'Done', lab1: 'Done', lab2: 'Done', lab3: 'In Progress', cat1: 'Done', cat2: 'Done', assessment: 'Done', miniProject: 'In Progress', onlineQuiz: 'Done', mockTest: 'In Progress', finalExam: 'Pending' },
  },
  {
    id: 'sem2-dbms',
    semester: 2,
    code: 'EEI4363',
    name: 'Database Management Systems',
    examDate: '2026-12-22',
    enabledComponents: ['lecture', 'lab1', 'lab2', 'lab3', 'lab4', 'cat1', 'cat2', 'assessment', 'miniProject', 'onlineQuiz', 'mockTest', 'finalExam'],
    marks: { cat1: 68, cat2: 74, catCount: 2, oq1: 78, oq2: 80, oqCount: 2, mpMark: 76, lab1: 42, lab2: 45, lab3: 40, lab4: 44, labCount: 4 },
    statuses: { lecture: 'Done', lab1: 'Done', lab2: 'Done', lab3: 'Done', lab4: 'In Progress', cat1: 'Done', cat2: 'In Progress', assessment: 'Done', miniProject: 'In Progress', onlineQuiz: 'Done', mockTest: 'Pending', finalExam: 'Pending' },
  },
  {
    id: 'sem2-web',
    semester: 2,
    code: 'EEI4365',
    name: 'Web Technologies & OOP',
    examDate: '2026-12-27',
    enabledComponents: ['lecture', 'lab1', 'lab2', 'lab3', 'cat1', 'assessment', 'miniProject', 'onlineQuiz', 'mockTest', 'finalExam'],
    marks: { cat1: 62, cat2: 0, catCount: 1, oq1: 72, oq2: 0, oqCount: 1, mpMark: 65, lab1: 30, lab2: 28, lab3: 25, lab4: 0, labCount: 3 },
    statuses: { lecture: 'Done', lab1: 'Done', lab2: 'In Progress', lab3: 'Pending', cat1: 'Done', assessment: 'In Progress', miniProject: 'In Progress', onlineQuiz: 'Done', mockTest: 'Pending', finalExam: 'Pending' },
  },
  {
    id: 'sem2-net',
    semester: 2,
    code: 'EEI4364',
    name: 'Computer Networks & Security',
    examDate: '2026-12-30',
    enabledComponents: ['lecture', 'lab1', 'lab2', 'cat1', 'cat2', 'assessment', 'onlineQuiz', 'mockTest', 'finalExam'],
    marks: { cat1: 55, cat2: 60, catCount: 2, oq1: 68, oq2: 70, oqCount: 2, mpMark: 0, lab1: 48, lab2: 52, lab3: 0, lab4: 0, labCount: 2 },
    statuses: { lecture: 'Done', lab1: 'Done', lab2: 'Pending', cat1: 'Done', cat2: 'Pending', assessment: 'Done', onlineQuiz: 'In Progress', mockTest: 'Pending', finalExam: 'Pending' },
  },
];

export const INITIAL_IT_STUDENTS = [
  { id: 'st-1', name: 'A. R. Ahamed', grade: 'Grade 6', batch: 'Batch A (6:00 - 7:00 PM)', parentPhone: '077-3412890', attendanceSat: true, attendanceSun: true, examScore: 84, taskStatus: 'Completed', behaviorNote: 'Active in Scratch & MS Paint practicals' },
  { id: 'st-2', name: 'K. Fathima Zahra', grade: 'Grade 7', batch: 'Batch A (6:00 - 7:00 PM)', parentPhone: '071-5590231', attendanceSat: true, attendanceSun: false, examScore: 76, taskStatus: 'In Progress', behaviorNote: 'Missed Sunday class due to family event' },
  { id: 'st-3', name: 'M. S. Thashreef', grade: 'Grade 6', batch: 'Batch A (6:00 - 7:00 PM)', parentPhone: '076-8821340', attendanceSat: true, attendanceSun: true, examScore: 62, taskStatus: 'Pending', behaviorNote: 'Needs extra typing & file management practice' },
  { id: 'st-4', name: 'R. Nitharsan', grade: 'Grade 8', batch: 'Batch B (7:00 - 8:30 PM)', parentPhone: '077-9910452', attendanceSat: true, attendanceSun: true, examScore: 88, taskStatus: 'Completed', behaviorNote: 'Strong in HTML/CSS & Python basics' },
  { id: 'st-5', name: 'S. Ayesha Banu', grade: 'Grade 9', batch: 'Batch B (7:00 - 8:30 PM)', parentPhone: '075-4412908', attendanceSat: true, attendanceSun: true, examScore: 91, taskStatus: 'Completed', behaviorNote: 'Top scorer in O/L ICT foundation mock test' },
  { id: 'st-6', name: 'M. I. Hamzah', grade: 'Grade 9', batch: 'Batch B (7:00 - 8:30 PM)', parentPhone: '071-2239871', attendanceSat: false, attendanceSun: true, examScore: 54, taskStatus: 'Pending', behaviorNote: 'Late homework submission; parent informed' },
];

export const INITIAL_IT_TASKS = [
  { id: 'itt-1', batch: 'Batch A (6:00 - 7:00 PM)', grade: 'Grade 6 & 7', title: 'MS Word Formatting & Poster Practical Worksheet', dueDate: 'Saturday 6:00 PM', status: 'Pending' },
  { id: 'itt-2', batch: 'Batch A (6:00 - 7:00 PM)', grade: 'Grade 6 & 7', title: 'Monthly Computer Hardware & OS Quiz (25 Marks)', dueDate: 'Sunday 6:30 PM', status: 'In Progress' },
  { id: 'itt-3', batch: 'Batch B (7:00 - 8:30 PM)', grade: 'Grade 8 & 9', title: 'HTML Web Page & Flowchart Assignment #04', dueDate: 'Saturday 7:00 PM', status: 'Pending' },
  { id: 'itt-4', batch: 'Batch B (7:00 - 8:30 PM)', grade: 'Grade 8 & 9', title: 'Term Practical Exam: Python & Number Systems', dueDate: 'Sunday 7:30 PM', status: 'Completed' },
];

export const INITIAL_IT_COMPLAINTS = [
  { id: 'itc-1', studentName: 'M. I. Hamzah', grade: 'Grade 9', date: '2026-12-06', issue: 'Using phone during Python lab session & incomplete flowchart homework', actionTaken: 'Spoke with parent via call; agreed on weekly progress check', status: 'Open' },
  { id: 'itc-2', studentName: 'M. S. Thashreef', grade: 'Grade 6', date: '2026-11-30', issue: 'Disturbing adjacent PC student during typing test', actionTaken: 'Changed seating row; improved focus in next class', status: 'Resolved' },
];

export const INITIAL_WORK_TASKS = [
  { id: 'wk-1', title: 'Branch Morning Briefing & Daily Recovery Target Review', category: 'Work Meeting', clientOrRef: 'Branch Manager & Recovery Team', locationOrContact: 'Muttur Main Branch', priority: 'High', dueDate: 'Today 9:00 AM', status: 'Completed', notes: 'Reviewed weekly micro-finance & leasing collection targets.' },
  { id: 'wk-2', title: 'Field Visit: SME Business Loan Verification & Docs', category: 'Customer Visit', clientOrRef: 'Mr. M. R. Farook (#LN-4821)', locationOrContact: 'Kinniya Road - 077-4521890', priority: 'Urgent', dueDate: 'Today 11:30 AM', status: 'Pending', notes: 'Verify shop inventory, guarantor NIC copies & sign facility agreement.' },
  { id: 'wk-3', title: 'Overdue Installment Reminder & Promise-to-Pay Call', category: 'Call Follow-up', clientOrRef: 'Mrs. S. Kavitha (#LS-1904)', locationOrContact: '071-8834120', priority: 'Urgent', dueDate: 'Today 2:30 PM', status: 'In Progress', notes: 'Customer requested 2-day grace period; confirm payment slip before 4 PM.' },
  { id: 'wk-4', title: 'Upload Daily Collection Sheet & CRM Field Remarks', category: 'Branch/System Update', clientOrRef: 'Core Finance ERP Portal', locationOrContact: 'Branch System', priority: 'Normal', dueDate: 'Today 4:45 PM', status: 'Pending', notes: 'Update all customer visit outcomes before evening closing.' },
];

export const INITIAL_DAILY_HABITS = [
  { id: 'dh-1', title: 'Early Wakeup (5:15 AM) & Fajr / Morning Prayer', time: '05:15 AM', checks: [true, true, true, true, true, false, false] },
  { id: 'dh-2', title: 'Drink 3L Water & Healthy Hydration', time: 'All Day', checks: [true, true, true, false, true, false, false] },
  { id: 'dh-3', title: 'Morning Exercise / Stretching (25 Mins)', time: '06:00 AM', checks: [true, false, true, true, false, false, false] },
  { id: 'dh-4', title: 'Finance Branch Work & Field Follow-ups', time: '08:30 AM', checks: [false, true, true, true, true, false, false] },
  { id: 'dh-5', title: 'OUSL Evening Lecture / Coding & Lab Study (2 Hrs)', time: '08:45 PM', checks: [true, true, false, true, true, false, false] },
  { id: 'dh-6', title: 'Digital Detox & Sleep Before 11:15 PM', time: '11:15 PM', checks: [true, true, true, false, false, false, false] },
];

export const INITIAL_WEEKLY_TODO = {
  Sunday: [
    { id: 'w-sun-1', text: 'Plan OUSL week & sync Moodle deadlines', done: true },
    { id: 'w-sun-2', text: 'Prepare IT Class worksheets (G6-9)', done: true },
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
    { id: 'w-sat-1', text: 'Conduct Weekend IT Classes (6:00-8:30 PM)', done: false },
    { id: 'w-sat-2', text: 'Attend OUSL practical lab / day school', done: false },
  ],
};

export const INITIAL_EVERYDAY_HABITS = [
  { id: 'ev-1', title: 'Make bed & tidy room', checks: [true, true, true, true, true, false, false] },
  { id: 'ev-2', title: 'Check OUSL Moodle announcements', checks: [true, true, true, true, true, false, false] },
  { id: 'ev-3', title: 'Update branch CRM / call sheet', checks: [false, true, true, true, true, false, false] },
  { id: 'ev-4', title: 'Read 10 pages / tech article', checks: [true, true, false, true, false, false, false] },
  { id: 'ev-5', title: 'Plan next day top 3 priorities', checks: [true, true, true, true, false, false, false] },
];

export const INITIAL_MONTHLY_TASKS = [
  { id: 'mo-1', title: 'Monthly salary & expense budget review', checks: [true, true, true, true, true, true, true, true, true, true, true, false] },
  { id: 'mo-2', title: 'Monthly branch recovery target closure', checks: [true, true, true, true, true, true, true, true, true, true, true, false] },
  { id: 'mo-3', title: 'Backup study notes & GitHub repos', checks: [true, true, true, true, true, true, true, true, true, true, true, false] },
  { id: 'mo-4', title: 'Review semester GPA & exam readiness', checks: [true, false, true, false, true, true, true, false, true, false, true, false] },
];

export const INITIAL_QUARTERLY = [
  { id: 'q-1', title: 'Review personal savings & emergency fund', checks: [true, true, true, false] },
  { id: 'q-2', title: 'Evaluate work KPI & incentive milestones', checks: [true, true, true, false] },
  { id: 'q-3', title: 'Upgrade portfolio & resume with projects', checks: [true, false, true, false] },
  { id: 'q-4', title: 'Health & eye checkup (screen time care)', checks: [true, true, false, false] },
];

export const INITIAL_SEMI_ANNUAL = [
  { id: 'sa-1', title: 'Semester 1 & 2 Final Exam Readiness Audit', checks: [true, false] },
  { id: 'sa-2', title: 'Laptop cleanup, OS & dev tools update', checks: [true, true] },
  { id: 'sa-3', title: '6-Month career & skill roadmap review', checks: [true, false] },
];

export const INITIAL_ANNUALLY = [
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

export const getMonthWeekendDates = (monthKey = '2026-12') => {
  const [y, m] = String(monthKey || '2026-12').split('-').map(Number);
  if (!y || !m) return [];
  const daysInMonth = new Date(y, m, 0).getDate();
  const dates = [];

  for (let d = 1; d <= daysInMonth; d++) {
    const dt = new Date(y, m - 1, d);
    const dow = dt.getDay();
    if (dow === 0 || dow === 6) {
      const iso = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      dates.push({
        date: iso,
        dayLabel: dow === 6 ? 'Sat' : 'Sun',
        dayNum: d,
      });
    }
  }
  return dates;
};

export const TIME_MGMT_SCORES = {
  on_time: 100,
  late: 60,
  too_late: 20,
};

export const calculateStudentPerformance = (student, monthKey = null) => {
  const activeMonth =
    monthKey ||
    student?.attendanceMonth ||
    new Date().toISOString().slice(0, 7);

  const weekendSlots = getMonthWeekendDates(activeMonth);
  const monthlyRecords = student?.monthlyRecords?.[activeMonth] || {};

  let presentDays = 0;
  let absentDays = 0;
  let holidayDays = 0;
  let timeScoreSum = 0;
  let timeMarkedCount = 0;

  weekendSlots.forEach((slot) => {
    const rec = monthlyRecords[slot.date] || {};
    const status = rec.status || 'none';

    if (status === 'holiday') {
      holidayDays += 1;
      return;
    }
    if (status === 'present') presentDays += 1;
    if (status === 'absent') absentDays += 1;

    if (rec.timeMgmt && TIME_MGMT_SCORES[rec.timeMgmt] !== undefined) {
      timeScoreSum += TIME_MGMT_SCORES[rec.timeMgmt];
      timeMarkedCount += 1;
    }
  });

  const totalClassDays = presentDays + absentDays;
  const attDays = totalClassDays > 0 ? presentDays : Math.max(0, Number(student?.attDays) || 0);
  const effectiveTotalDays =
    totalClassDays > 0 ? totalClassDays : Math.max(1, Number(student?.totalClassDays) || 8);

  const attRate =
    totalClassDays > 0
      ? Math.round((presentDays / totalClassDays) * 100)
      : Math.min(100, Math.round((attDays / effectiveTotalDays) * 100));

  const bookKeepingStars = Math.min(
    5,
    Math.max(
      0,
      Number(
        student?.bookKeepingStars ??
          Math.round((Number(student?.bookKeepingRate ?? 0) / 100) * 5)
      )
    )
  );
  const bookKeepingRate = Math.round((bookKeepingStars / 5) * 100);

  const answerRate = Math.min(100, Math.max(0, Number(student?.answerRate ?? 0)));

  const timeMgmtRate =
    timeMarkedCount > 0
      ? Math.round(timeScoreSum / timeMarkedCount)
      : Math.min(100, Math.max(0, Number(student?.timeMgmtRate ?? 0)));

  const overallPerformancePct = Math.round(
    (attRate + bookKeepingRate + answerRate + timeMgmtRate) / 4
  );

  return {
    activeMonth,
    weekendCount: weekendSlots.length,
    attDays,
    attendedDays: presentDays,
    absentDays,
    holidayDays,
    totalClassDays: effectiveTotalDays,
    attRate,
    bookKeepingStars,
    bookKeepingRate,
    answerRate,
    timeMgmtRate,
    timeMarkedCount,
    overallPerformancePct,
  };
};


export const calculateOuslEligibility = (sub) => {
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

  let strengthLabel = 'Weak - Needs Focus';
  let strengthColor = 'bg-rose-500';
  let strengthText = 'text-rose-700';
  if (strengthPct >= 70 && labGatePassed) {
    strengthLabel = 'Strong - Exam Ready';
    strengthColor = 'bg-emerald-500';
    strengthText = 'text-emerald-700';
  } else if (strengthPct >= 45 && labGatePassed) {
    strengthLabel = 'Moderate - Push Further';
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

export const getGradeCode = (grade = '') => {
  const match = String(grade).match(/(\d+)/);
  return match ? `G${match[1]}` : 'G6';
};

export const generateNextUniqueId = (studentsList, grade) => {
  const code = getGradeCode(grade);
  const prefix = `IT-${code}-`;
  let maxNum = 0;

  (studentsList || []).forEach((st) => {
    const uid = String(st.uniqueId || '');
    if (uid.startsWith(prefix)) {
      const num = parseInt(uid.slice(prefix.length), 10);
      if (!Number.isNaN(num) && num > maxNum) maxNum = num;
    }
  });

  return `${prefix}${String(maxNum + 1).padStart(2, '0')}`;
};

export const computeGradeRankedStudents = (studentsList) => {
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
    const sorted = [...groupStudents].sort((a, b) => (Number(b.examScore) || 0) - (Number(a.examScore) || 0));
    let currentRank = 1;
    sorted.forEach((student, i) => {
      if (i > 0 && (Number(student.examScore) || 0) < (Number(sorted[i - 1].examScore) || 0)) {
        currentRank = i + 1;
      }
      rankLookup[student.id] = { gradeRank: currentRank, gradeTotal: sorted.length, gradeKey: g };
    });
  });

  return withIds.map((st) => ({
    ...st,
    gradeRank: rankLookup[st.id]?.gradeRank ?? 1,
    gradeTotal: rankLookup[st.id]?.gradeTotal ?? 1,
  }));
};