import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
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
  Flame,
  Target,
  Briefcase,
  GraduationCap,
  X,
  Check,
  RefreshCw,
  UsersRound,
  Bot,
  Send,
  Settings2,
  Wand2,
  ShieldAlert,
  Circle,
  CheckCircle2,
  Calculator,
  ShieldCheck,
  Plus,
  Wallet,
  MoreVertical,
  UserCircle2,
  LogOut,
} from 'lucide-react';

import ProfileVaultModal from './components/ProfileVaultModal';
import AuthPage from './components/AuthPage';
import AstrologyPanchangamTab from './AstrologyPanchangamTab';
import { useCloudSync } from './hooks/useCloudSync';
import OuslClassTab from './tabs/OuslClassTab';
import FinanceWorkTab from './tabs/FinanceWorkTab';
import ItLabTab from './tabs/ItLabTab';
import DailyMasterTab from './tabs/DailyMasterTab';
import FinancialFactTab from './tabs/FinancialFactTab';
import { ProgressDonutChart, WorkBreakdownDonut } from './components/ProgressCharts';
import {
  RTDB_BASE_URL,
  FULL_DAYS,
  VAPID_PUBLIC_KEY,
  urlBase64ToUint8Array,
  ALL_ACADEMIC_COMPONENTS,
  STATUS_CYCLE,
  WORK_CATEGORIES,
  WORK_CATEGORY_STYLES,
  PRIORITY_STYLES,
  INITIAL_SUBJECTS,
  INITIAL_IT_STUDENTS,
  INITIAL_IT_TASKS,
  INITIAL_IT_COMPLAINTS,
  INITIAL_WORK_TASKS,
  INITIAL_DAILY_HABITS,
  INITIAL_WEEKLY_TODO,
  INITIAL_EVERYDAY_HABITS,
  INITIAL_MONTHLY_TASKS,
  INITIAL_QUARTERLY,
  INITIAL_SEMI_ANNUAL,
  INITIAL_ANNUALLY,
  calculateStudentPerformance,
  calculateOuslEligibility,
  computeGradeRankedStudents,
} from './constants/tmsData';

const loadState = (key, fallback) => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
};

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [toastMessage, setToastMessage] = useState('');
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [astroSyncData, setAstroSyncData] = useState(() => loadState('ousl_fin_astro_sync_v1', null));

  const [tmsUser, setTmsUser] = useState(() => loadState('tms_active_user_v1', null));
  const handleTmsLogout = () => {
    localStorage.removeItem('tms_active_user_v1');
    setTmsUser(null);
    showToast('Logged out from TMS');
  };

  const urlParams = useMemo(() => new URLSearchParams(window.location.search), []);
  const isParentView = urlParams.get('view') === 'parent';
  const preselectedStudentId = urlParams.get('id') || '';
  const [parentSelectedId, setParentSelectedId] = useState(preselectedStudentId);

  const [pushSubscriptions, setPushSubscriptions] = useState([]);
  const [pushStatus, setPushStatus] = useState('idle');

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
  const fileInputRef = useRef(null);

  const [subjects, setSubjects] = useState(() => loadState('ousl_fin_subjects_v2', INITIAL_SUBJECTS));
  const [selectedSemester, setSelectedSemester] = useState(2);
  const [showAddSubjectModal, setShowAddSubjectModal] = useState(false);
  const [calculatorSubjectId, setCalculatorSubjectId] = useState(null);
  const [configuringSubjectId, setConfiguringSubjectId] = useState(null);

  const [newSubCode, setNewSubCode] = useState('');
  const [newSubName, setNewSubName] = useState('');
  const [newSubExamDate, setNewSubExamDate] = useState('2026-12-30');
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

  const configuringSubject = subjects.find((s) => s.id === configuringSubjectId);
  const calculatorSubject = subjects.find((s) => s.id === calculatorSubjectId);

  const [itStudents, setItStudents] = useState(() => loadState('ousl_fin_it_students_v1', INITIAL_IT_STUDENTS));
  const [itTasks, setItTasks] = useState(() => loadState('ousl_fin_it_tasks_v1', INITIAL_IT_TASKS));
  const [itComplaints, setItComplaints] = useState(() => loadState('ousl_fin_it_complaints_v1', INITIAL_IT_COMPLAINTS));

  const [workTasks, setWorkTasks] = useState(() => loadState('ousl_fin_work_v2', INITIAL_WORK_TASKS));

  const [dailyHabits, setDailyHabits] = useState(() => loadState('ousl_fin_daily_v2', INITIAL_DAILY_HABITS));
  const [weeklyTodo, setWeeklyTodo] = useState(() => loadState('ousl_fin_weekly_v2', INITIAL_WEEKLY_TODO));
  const [everydayHabits, setEverydayHabits] = useState(() => loadState('ousl_fin_everyday_v2', INITIAL_EVERYDAY_HABITS));
  const [monthlyTasks, setMonthlyTasks] = useState(() => loadState('ousl_fin_monthly_v2', INITIAL_MONTHLY_TASKS));
  const [quarterlyTasks, setQuarterlyTasks] = useState(() => loadState('ousl_fin_quarterly_v2', INITIAL_QUARTERLY));
  const [semiAnnualTasks, setSemiAnnualTasks] = useState(() => loadState('ousl_fin_semi_v2', INITIAL_SEMI_ANNUAL));
  const [annuallyTasks, setAnnuallyTasks] = useState(() => loadState('ousl_fin_annual_v2', INITIAL_ANNUALLY));
  const [financeData, setFinanceData] = useState(() => loadState('tms_financial_fact_v1', {}));


  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const {
    currentUser,
    authLoading,
    handleGoogleSignIn,
    handleGoogleSignOut,
    dbRef,
    syncModalOpen,
    setSyncModalOpen,
    syncStatus,
    lastSyncedAt,
    syncErrorMsg,
    syncRoomId,
    roomInputText,
    setRoomInputText,
    configInputText,
    setConfigInputText,
    handleSaveCloudConfig,
    handleForcePullFromCloud,
    pushLocalStateToFirestore,
  } = useCloudSync({
    rtdbBaseUrl: RTDB_BASE_URL,
    isParentView,
    subjects,
    setSubjects,
    itStudents,
    setItStudents,
    itTasks,
    setItTasks,
    itComplaints,
    setItComplaints,
    workTasks,
    setWorkTasks,
    dailyHabits,
    setDailyHabits,
    weeklyTodo,
    setWeeklyTodo,
    everydayHabits,
    setEverydayHabits,
    monthlyTasks,
    setMonthlyTasks,
    quarterlyTasks,
    setQuarterlyTasks,
    semiAnnualTasks,
    setSemiAnnualTasks,
    annuallyTasks,
    setAnnuallyTasks,
    pushSubscriptions,
    setPushSubscriptions,
    setPushStatus,
    astroSyncData,
    setAstroSyncData,
    aiProvider,
    setAiProvider,
    aiApiKey,
    setAiApiKey,
    showToast,
  });

  const rankedItStudents = useMemo(() => computeGradeRankedStudents(itStudents), [itStudents]);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [userProfile, setUserProfile] = useState(() => {
    const saved = loadState('tms_user_profile_v1', {
      fullName: 'Thevalingam Aravinth',
      username: 'Aravinth',
      role: 'Software engineer | Gold loan executive',
      location: '88A, Vivehanadar street, Kanguveli , Muthur , Trincomalee',
      phone: '',
      email: '',
      bio: 'Software engineer and Gold loan executive.',
      documents: [],
    });

    return {
      fullName: saved?.fullName || 'Thevalingam Aravinth',
      username: saved?.username || 'Aravinth',
      role:
        !saved?.role || saved.role.includes('Financial Recovery')
          ? 'Software engineer | Gold loan executive'
          : saved.role,
      location:
        !saved?.location || saved.location.toLowerCase().includes('uppuveli')
          ? '88A, Vivehanadar street, Kanguveli , Muthur , Trincomalee'
          : saved.location,
      phone: saved?.phone || '',
      email: saved?.email || '',
      bio: saved?.bio || 'Software engineer and Gold loan executive.',
      documents: Array.isArray(saved?.documents) ? saved.documents : [],
    };
  });

  useEffect(() => {
    localStorage.setItem('tms_user_profile_v1', JSON.stringify(userProfile));
  }, [userProfile]);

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
  useEffect(() => localStorage.setItem('tms_financial_fact_v1', JSON.stringify(financeData)), [financeData]);


  useEffect(() => {
    aiChatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [aiMessages, aiDrawerOpen]);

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
          title: 'AIRA OS Lock-Screen Alert',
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
        if (data.financeData) setFinanceData(data.financeData);
        showToast('Backup restored successfully!');
      } catch {
        showToast('Invalid JSON backup file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const currentDayIndex = new Date().getDay();
  const currentDayName = FULL_DAYS[currentDayIndex];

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

    const todayTodos = weeklyTodo[currentDayName] || [];

    return JSON.stringify({
      today: currentDayName,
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
      setWeeklyTodo((prev) => ({
        ...prev,
        [currentDayName]: [
          ...(prev[currentDayName] || []),
          { id: `w-${currentDayName}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, text: action.title, done: false },
        ],
      }));
      showToast(`Added to ${currentDayName} To-Do: ${action.title}`);
    }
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
Whenever the user asks you to add/schedule tasks, follow-ups, study goals, or complaints - OR when you recommend concrete next-step tasks - append a valid JSON block at the very end of your response using this exact format so the UI can render one-click Add buttons:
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
          // Ignore malformed JSON block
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
          text: `AI Connection Error: ${err.message}. Check your API key in AIRA Settings.`,
          actions: [],
        },
      ]);
    } finally {
      setAiLoading(false);
    }
  };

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
        if (sub.statuses[compKey] === 'Done') semDoneComponents += 1;
      });
      if (sub.statuses.finalExam === 'Done') finalExamsReady += 1;
    });
    const semPct = semTotalComponents === 0 ? 0 : Math.round((semDoneComponents / semTotalComponents) * 100);
    const eligibleSubjectsCount = semSubjects.filter((s) => calculateOuslEligibility(s).isOverallEligible).length;

    const itTotalStudents = itStudents.length;
    const itSatPresent = itStudents.filter((s) => s.attendanceSat).length;
    const itSunPresent = itStudents.filter((s) => s.attendanceSun).length;
    const itAvgExam =
      itTotalStudents === 0
        ? 0
        : Math.round(itStudents.reduce((acc, s) => acc + (Number(s.examScore) || 0), 0) / itTotalStudents);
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
  }, [
    dailyHabits,
    subjects,
    selectedSemester,
    itStudents,
    itComplaints,
    workTasks,
    weeklyTodo,
    everydayHabits,
    monthlyTasks,
    quarterlyTasks,
    semiAnnualTasks,
    annuallyTasks,
  ]);

  const cycleComponentStatus = (subjectId, componentKey) => {
    setSubjects((prev) =>
      prev.map((sub) => {
        if (sub.id !== subjectId) return sub;
        const current = sub.statuses[componentKey] || 'Pending';
        const nextIdx = (STATUS_CYCLE.indexOf(current) + 1) % STATUS_CYCLE.length;
        return { ...sub, statuses: { ...sub.statuses, [componentKey]: STATUS_CYCLE[nextIdx] } };
      })
    );
  };

  const deleteSubject = (subjectId) => {
    setSubjects((prev) => prev.filter((sub) => sub.id !== subjectId));
    showToast('Subject removed.');
  };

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

  const handleUpdateExamDate = (subjectId, newDate) => {
    setSubjects((prev) =>
      prev.map((sub) => (sub.id === subjectId ? { ...sub, examDate: newDate } : sub))
    );
  };

  const handleAddSubjectForm = (e) => {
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

    handleAddSubject(created);
    setNewSubCode('');
    setNewSubName('');
    setShowAddSubjectModal(false);
    showToast(`Added ${created.name} to Semester ${selectedSemester}!`);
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
          statuses: { ...sub.statuses, [componentKey]: sub.statuses[componentKey] || 'Pending' },
        };
      })
    );
  };

  const handleAddSubject = (newSub) => {
    setSubjects((prev) => [...prev, newSub]);
  };

  

  const updateWorkStatus = (id, nextStatus) => {
    setWorkTasks((prev) => prev.map((w) => (w.id === id ? { ...w, status: nextStatus } : w)));
    showToast(`Marked as ${nextStatus}`);
  };

  const deleteWorkTask = (id) => {
    setWorkTasks((prev) => prev.filter((w) => w.id !== id));
    showToast('Work record removed.');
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
      financeData,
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

  if (isParentView) {
    const activeStudent = rankedItStudents.find((s) => s.id === parentSelectedId) || rankedItStudents[0];
    const perf = activeStudent ? calculateStudentPerformance(activeStudent) : null;

    return (
      <div className="min-h-screen bg-slate-50 text-slate-800 p-4 sm:p-6">
        <div className="max-w-xl mx-auto space-y-5">
          <div className="bg-gradient-to-r from-teal-700 to-indigo-800 text-white p-5 rounded-2xl shadow-md">
            <span className="text-[10px] font-bold uppercase tracking-wider bg-white/20 px-2.5 py-0.5 rounded-full">
              Weekend IT Academy - Parent Portal
            </span>
            <h1 className="text-xl font-extrabold mt-2">Student Progress & Attendance Report</h1>
            <p className="text-xs text-teal-100 mt-0.5">Saturday & Sunday Classes (Grade 6-7 & Grade 8-9)</p>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Select Student Name</label>
            <select
              value={activeStudent?.id || ''}
              onChange={(e) => setParentSelectedId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-slate-800 bg-slate-50"
            >
              {itStudents.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.name} - {st.grade} ({st.batch})
                </option>
              ))}
            </select>
          </div>

          {activeStudent && perf && (
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-5">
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
                    {activeStudent.grade} - {activeStudent.batch}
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

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-slate-700 uppercase">Overall Performance Progress</span>
                  <span className="text-lg font-extrabold text-emerald-600">{perf.overallPerformancePct}%</span>
                </div>
                <div className="w-full h-3.5 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className={
                      perf.overallPerformancePct >= 75
                        ? 'h-full rounded-full transition-all duration-500 bg-emerald-500'
                        : perf.overallPerformancePct >= 50
                        ? 'h-full rounded-full transition-all duration-500 bg-amber-500'
                        : 'h-full rounded-full transition-all duration-500 bg-rose-500'
                    }
                    style={{ width: `${perf.overallPerformancePct}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl border border-slate-200 bg-white">
                  <span className="text-slate-400 font-bold block">Monthly Attendance</span>
                  <span className="text-base font-extrabold text-slate-800 mt-0.5 block">
                    {perf.attDays} / {perf.totalClassDays} Days ({perf.attRate}%)
                  </span>
                </div>
                <div className="p-3 rounded-xl border border-slate-200 bg-white">
                  <span className="text-slate-400 font-bold block">Book Keeping Rate</span>
                  <span className="text-base font-extrabold text-slate-800 mt-0.5 block">{perf.bookKeepingRate}%</span>
                </div>
                <div className="p-3 rounded-xl border border-slate-200 bg-white">
                  <span className="text-slate-400 font-bold block">Answering Questions</span>
                  <span className="text-base font-extrabold text-slate-800 mt-0.5 block">{perf.answerRate}%</span>
                </div>
                <div className="p-3 rounded-xl border border-slate-200 bg-white">
                  <span className="text-slate-400 font-bold block">Time Management</span>
                  <span className="text-base font-extrabold text-slate-800 mt-0.5 block">{perf.timeMgmtRate}%</span>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 text-xs">
                <span className="font-extrabold text-amber-900 block mb-1">Teacher Remarks:</span>
                <p className="text-amber-800">{activeStudent.behaviorNote || 'Good progress.'}</p>
              </div>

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

  if (!tmsUser) {
    return (
      <AuthPage
        firestoreDb={dbRef.current}
        onAuthSuccess={(userObj) => {
          setTmsUser(userObj);
          showToast(`Welcome, ${userObj.username}!`);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans pb-14">
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 text-sm font-medium">
          <Sparkles className="w-4 h-4 text-emerald-400" />
          {toastMessage}
        </div>
      )}

      {confirmResetOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200">
            <h3 className="text-lg font-bold text-slate-900">Reset Weekly Checkboxes?</h3>
            <p className="text-sm text-slate-600 mt-2">
              This resets Daily Routine & Weekly To-Do checkmarks while keeping OUSL subjects and Finance work records safe.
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

      {showAddSubjectModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleAddSubjectForm}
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

      
      {syncModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Cloud className="w-5 h-5 text-indigo-600" />
                  Laptop &lt;-&gt; Redmi 13 Real-Time Cloud Sync
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Keep your laptop and Redmi 13 synchronized using the same Sync Room ID.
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
                <label className="block text-xs font-bold text-slate-700 mb-1">2. Firebase Config Object</label>
                <textarea
                  rows={6}
                  value={configInputText}
                  onChange={(e) => setConfigInputText(e.target.value)}
                  className="w-full p-3 text-xs font-mono rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-slate-50"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => pushLocalStateToFirestore(dbRef.current, syncRoomId, false)}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                  >
                    <ArrowUpFromLine className="w-3.5 h-3.5" /> Push Local -&gt; Cloud
                  </button>
                  <button
                    type="button"
                    onClick={handleForcePullFromCloud}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100"
                  >
                    <ArrowDownToLine className="w-3.5 h-3.5" /> Pull Cloud -&gt; Local
                  </button>
                </div>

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
      
      <ProfileVaultModal
            open={profileModalOpen}
            onClose={() => setProfileModalOpen(false)}
            profile={userProfile}
            setProfile={setUserProfile}
            tmsUsername={tmsUser?.username}
            googleUser={currentUser}
            showToast={showToast}
            />

      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between py-3.5 gap-3">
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
                    Year 2 - Sem {selectedSemester}
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  BSc Software Engineering Academic Matrix - Finance Branch CRM & Follow-ups - Daily Routine
                </p>
              </div>
            </div>

           <div className="relative flex items-center gap-2 self-start md:self-auto">
              {/* Compact Live Sync Badge */}
              <button
                type="button"
                onClick={() => {
                  setRoomInputText(syncRoomId);
                  setSyncModalOpen(true);
                }}
                className={`inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-bold border transition ${
                  syncStatus === 'synced'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : syncStatus === 'error'
                    ? 'bg-rose-50 text-rose-700 border-rose-200'
                    : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                }`}
                title="Cloud Sync Status"
              >
                <Cloud className="w-3.5 h-3.5" />
                <span>{syncStatus === 'synced' ? 'Live Synced' : 'Sync'}</span>
              </button>

              {/* Profile Button */}
              <button
                type="button"
                onClick={() => setProfileModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-slate-900 text-white hover:bg-slate-800 transition shadow-xs"
              >
                <UserCircle2 className="w-4 h-4 text-emerald-300" />
                <span className="max-w-[140px] truncate">
                  {userProfile?.fullName || tmsUser?.username || 'Profile'}
                </span>
              </button>

              {/* Three-Dot Menu Button */}
              <button
                type="button"
                onClick={() => setMoreMenuOpen((prev) => !prev)}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition"
                aria-label="More options"
                title="More actions"
              >
                <MoreVertical className="w-4 h-4" />
              </button>

              {moreMenuOpen && (
                <div className="absolute right-0 top-12 z-50 w-64 bg-white rounded-2xl shadow-2xl border border-slate-200 p-2 space-y-1 text-xs">
                  <div className="px-3 py-2 border-b border-slate-100">
                    <p className="font-extrabold text-slate-800 truncate">
                      {userProfile?.fullName || 'Thevalingam Aravinth'}
                    </p>
                    <p className="text-[11px] text-slate-500 font-mono truncate">
                      @{tmsUser?.username || 'Aravinth'}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setMoreMenuOpen(false);
                      setProfileModalOpen(true);
                    }}
                    className="w-full px-3 py-2 rounded-xl hover:bg-slate-50 text-left font-semibold text-slate-700 flex items-center gap-2"
                  >
                    <UserCircle2 className="w-4 h-4 text-indigo-600" /> Profile & Safe Folders
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMoreMenuOpen(false);
                      enableLockScreenPush();
                    }}
                    className="w-full px-3 py-2 rounded-xl hover:bg-slate-50 text-left font-semibold text-slate-700"
                  >
                    {pushStatus === 'subscribed' ? 'Push Active (Lock-Screen)' : 'Enable Lock-Screen Push'}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMoreMenuOpen(false);
                      sendTestLockScreenPush();
                    }}
                    className="w-full px-3 py-2 rounded-xl hover:bg-slate-50 text-left font-semibold text-slate-700"
                  >
                    Send Test Push
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMoreMenuOpen(false);
                      setRoomInputText(syncRoomId);
                      setSyncModalOpen(true);
                    }}
                    className="w-full px-3 py-2 rounded-xl hover:bg-slate-50 text-left font-semibold text-slate-700"
                  >
                    Cloud Sync Settings {lastSyncedAt ? `(${lastSyncedAt})` : ''}
                  </button>

                  <div className="border-t border-slate-100 my-1" />

                  <button
                    type="button"
                    onClick={() => {
                      setMoreMenuOpen(false);
                      handleExportJSON();
                    }}
                    className="w-full px-3 py-2 rounded-xl hover:bg-slate-50 text-left font-semibold text-slate-700"
                  >
                    Export JSON Backup
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMoreMenuOpen(false);
                      fileInputRef.current?.click();
                    }}
                    className="w-full px-3 py-2 rounded-xl hover:bg-slate-50 text-left font-semibold text-slate-700"
                  >
                    Import JSON Backup
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMoreMenuOpen(false);
                      setConfirmResetOpen(true);
                    }}
                    className="w-full px-3 py-2 rounded-xl hover:bg-slate-50 text-left font-semibold text-amber-700"
                  >
                    Reset Weekly Checkboxes
                  </button>

                  <div className="border-t border-slate-100 my-1" />

                  {currentUser && (
                    <button
                      type="button"
                      onClick={() => {
                        setMoreMenuOpen(false);
                        handleGoogleSignOut();
                      }}
                      className="w-full px-3 py-2 rounded-xl hover:bg-rose-50 text-left font-bold text-rose-600 flex items-center gap-2"
                    >
                      <LogOut className="w-4 h-4" /> Google Sign Out
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setMoreMenuOpen(false);
                      handleTmsLogout();
                    }}
                    className="w-full px-3 py-2 rounded-xl hover:bg-rose-50 text-left font-bold text-rose-600 flex items-center gap-2"
                  >
                    <LogOut className="w-4 h-4" /> Logout (@{tmsUser?.username || 'Aravinth'})
                  </button>
                </div>
              )}

              <input ref={fileInputRef} type="file" accept=".json" onChange={handleImportJSON} className="hidden" />
            </div> 
          </div>

          <nav className="flex overflow-x-auto no-scrollbar gap-1 pt-1">
            {[
              { id: 'dashboard', label: 'Executive Dashboard', icon: LayoutDashboard },
              { id: 'academic', label: 'OUSL Academic Matrix', icon: GraduationCap },
              { id: 'work', label: 'Finance Work CRM', icon: Briefcase },
              { id: 'itclass', label: 'Part-Time IT Class (G6-9)', icon: UsersRound },
              { id: 'daily', label: 'Daily Routine', icon: Sun },
              { id: 'master', label: 'Master To-Do List', icon: CalendarDays },
              { id: 'astrology', label: 'Jathagam & Panchangam', icon: Sparkles },
              { id: 'financial_fact', label: 'Financial Fact', icon: Wallet },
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

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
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
                    {stats.semDoneComponents}/{stats.semTotalComponents} tasks - {stats.finalExamsReady}/{stats.semSubjects.length} Finals Done
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-indigo-50 text-indigo-600">
                  <GraduationCap className="w-6 h-6" />
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-start justify-between">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Work Follow-ups & Visits</p>
                  <p className="text-3xl font-extrabold text-slate-900 mt-1">{stats.workPending}</p>
                  <p className="text-xs text-rose-600 font-semibold mt-1">
                    {stats.urgentWork} Urgent - {stats.workCompleted} Completed
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-amber-50 text-amber-600">
                  <Briefcase className="w-6 h-6" />
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-start justify-between">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Daily Routine Score</p>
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
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Weekly To-Do Planner</p>
                  <p className="text-3xl font-extrabold text-slate-900 mt-1">
                    {stats.weeklyDone}/{stats.weeklyTotal}
                  </p>
                  <p className="text-xs text-teal-600 font-semibold mt-1">Today: {currentDayName}</p>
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
                  <button onClick={() => setActiveTab('work')} className="text-xs font-bold text-indigo-600 hover:underline">
                    Open CRM -&gt;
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
                            {task.clientOrRef} - {task.locationOrContact}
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

        {activeTab === 'academic' && (
          <OuslClassTab
            selectedSemester={selectedSemester}
            setSelectedSemester={setSelectedSemester}
            cycleComponentStatus={cycleComponentStatus}
            deleteSubject={deleteSubject}
            setShowAddSubjectModal={setShowAddSubjectModal}
            setCalculatorSubjectId={setCalculatorSubjectId}
            setConfiguringSubjectId={setConfiguringSubjectId}
            stats={stats}
          />
        )}

        {activeTab === 'work' && (
          <FinanceWorkTab
            workTasks={workTasks}
            setWorkTasks={setWorkTasks}
            stats={stats}
            updateWorkStatus={updateWorkStatus}
            deleteWorkTask={deleteWorkTask}
            showToast={showToast}
          />
        )}

        {activeTab === 'itclass' && (
          <ItLabTab
            rankedItStudents={rankedItStudents}
            setItStudents={setItStudents}
            itTasks={itTasks}
            setItTasks={setItTasks}
            itComplaints={itComplaints}
            setItComplaints={setItComplaints}
            stats={stats}
            showToast={showToast}
          />
        )}

        {(activeTab === 'daily' || activeTab === 'master') && (
          <DailyMasterTab
            mode={activeTab}
            dailyHabits={dailyHabits}
            setDailyHabits={setDailyHabits}
            currentDayIndex={currentDayIndex}
            weeklyTodo={weeklyTodo}
            setWeeklyTodo={setWeeklyTodo}
            everydayHabits={everydayHabits}
            setEverydayHabits={setEverydayHabits}
            monthlyTasks={monthlyTasks}
            setMonthlyTasks={setMonthlyTasks}
            quarterlyTasks={quarterlyTasks}
            setQuarterlyTasks={setQuarterlyTasks}
            semiAnnualTasks={semiAnnualTasks}
            setSemiAnnualTasks={setSemiAnnualTasks}
            annuallyTasks={annuallyTasks}
            setAnnuallyTasks={setAnnuallyTasks}
            stats={stats}
            showToast={showToast}
          />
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

        {activeTab === 'financial_fact' && (
          <FinancialFactTab
            financeData={financeData}
            setFinanceData={setFinanceData}
            showToast={showToast}
          />
        )}
      </main>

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
                  <p className="text-[11px] text-indigo-200">Live OUSL - Finance CRM - IT Class Context</p>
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
                <div key={msg.id} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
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