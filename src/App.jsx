import React, { useState, useEffect, useCallback } from 'react';
import AuthPage from './components/AuthPage';
import TaskManagementSystem from './components/TaskManagementSystem';
import OuslClassTab from './tabs/OuslClassTab';
import FinanceWorkTab from './tabs/FinanceWorkTab';
import ItLabTab from './tabs/ItLabTab';
import DailyMasterTab from './tabs/DailyMasterTab';
import FinancialFactTab from './tabs/FinancialFactTab';
import AstrologyPanchangamTab from './tabs/AstrologyPanchangamTab';
import {
  INITIAL_SUBJECTS,
  INITIAL_WORK_TASKS,
  INITIAL_IT_STUDENTS,
  INITIAL_IT_TASKS,
  INITIAL_IT_COMPLAINTS,
  INITIAL_DAILY_HABITS,
  INITIAL_WEEKLY_TODO,
  INITIAL_EVERYDAY_HABITS,
  INITIAL_MONTHLY_TASKS,
  INITIAL_ANNUALLY,
} from './constants/tmsData';

const STORAGE_KEY = 'tms_workspace_state_v1';

const DEFAULT_PROFILE = {
  fullName: 'Thevalingam Aravinth',
  username: 'Aravinth',
  role: 'Software engineer | Gold loan executive',
  location: '88A, Vivehanadar street, Kanguveli , Muthur , Trincomalee',
  phone: '',
  email: '',
  bio: 'Software engineer and Gold loan executive (OUSL BSE student).',
  vaultSalt: '',
  documents: [],
};

function loadSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export default function App() {
  const saved = loadSavedState();

  const [sessionUser, setSessionUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('tms_active_user_v1') || 'null');
    } catch {
      return null;
    }
  });

  const [profile, setProfile] = useState(() => ({
    ...DEFAULT_PROFILE,
    ...(saved?.profile || {}),
  }));

  const [subjects, setSubjects] = useState(() => saved?.subjects || INITIAL_SUBJECTS);
  const [workTasks, setWorkTasks] = useState(() => saved?.workTasks || INITIAL_WORK_TASKS);
  const [itStudents, setItStudents] = useState(() => saved?.itStudents || INITIAL_IT_STUDENTS);
  const [itTasks, setItTasks] = useState(() => saved?.itTasks || INITIAL_IT_TASKS);
  const [itComplaints, setItComplaints] = useState(() => saved?.itComplaints || INITIAL_IT_COMPLAINTS);

  const [dailyHabits, setDailyHabits] = useState(() => saved?.dailyHabits || INITIAL_DAILY_HABITS);
  const [weeklyTodo, setWeeklyTodo] = useState(() => saved?.weeklyTodo || INITIAL_WEEKLY_TODO);
  const [everydayHabits, setEverydayHabits] = useState(() => saved?.everydayHabits || INITIAL_EVERYDAY_HABITS);
  const [monthlyTasks, setMonthlyTasks] = useState(() => saved?.monthlyTasks || INITIAL_MONTHLY_TASKS);
  const [annuallyTasks, setAnnuallyTasks] = useState(() => saved?.annuallyTasks || INITIAL_ANNUALLY);

  const [financialRecords, setFinancialRecords] = useState(() => saved?.financialRecords || []);
  const [birthMeta, setBirthMeta] = useState(() => saved?.birthMeta || null);
  const [toast, setToast] = useState('');

  const showToast = useCallback((msg) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          profile,
          subjects,
          workTasks,
          itStudents,
          itTasks,
          itComplaints,
          dailyHabits,
          weeklyTodo,
          everydayHabits,
          monthlyTasks,
          annuallyTasks,
          financialRecords,
          birthMeta,
        })
      );
    } catch {
      // Ignore quota errors
    }
  }, [
    profile,
    subjects,
    workTasks,
    itStudents,
    itTasks,
    itComplaints,
    dailyHabits,
    weeklyTodo,
    everydayHabits,
    monthlyTasks,
    annuallyTasks,
    financialRecords,
    birthMeta,
  ]);

  const handleLogout = () => {
    localStorage.removeItem('tms_active_user_v1');
    setSessionUser(null);
  };

  const renderTabContent = (tabId) => {
    switch (tabId) {
      case 'ousl':
        return (
          <OuslClassTab
            subjects={subjects}
            onUpdateSubject={(id, updated) =>
              setSubjects((prev) => prev.map((s) => (s.id === id ? updated : s)))
            }
            onAddSubject={(created) => {
              setSubjects((prev) => [...prev, created]);
              showToast(`Added ${created.code}`);
            }}
          />
        );

      case 'finance-work':
        return (
          <FinanceWorkTab
            workTasks={workTasks}
            onAddWorkTask={(task) => {
              setWorkTasks((prev) => [task, ...prev]);
              showToast('Finance task added');
            }}
            onUpdateWorkTask={(id, updated) =>
              setWorkTasks((prev) => prev.map((t) => (t.id === id ? updated : t)))
            }
          />
        );

      case 'it-lab':
        return (
          <ItLabTab
            students={itStudents}
            tasks={itTasks}
            complaints={itComplaints}
            onAddStudent={(st) => {
              setItStudents((prev) => [...prev, st]);
              showToast(`Added ${st.name}`);
            }}
            onUpdateStudent={(id, updated) =>
              setItStudents((prev) => prev.map((s) => (s.id === id ? updated : s)))
            }
            onAddTask={(task) => {
              setItTasks((prev) => [task, ...prev]);
              showToast('Worksheet added');
            }}
            onUpdateTask={(id, updated) =>
              setItTasks((prev) => prev.map((t) => (t.id === id ? updated : t)))
            }
            onAddComplaint={(entry) => {
              setItComplaints((prev) => [entry, ...prev]);
              showToast('Class note logged');
            }}
          />
        );

      case 'todos':
        return (
          <DailyMasterTab
            dailyHabits={dailyHabits}
            weeklyTodo={weeklyTodo}
            everydayHabits={everydayHabits}
            monthlyTasks={monthlyTasks}
            annuallyTasks={annuallyTasks}
            onToggleDailyHabitCheck={(id, idx) =>
              setDailyHabits((prev) =>
                prev.map((h) => {
                  if (h.id !== id) return h;
                  const checks = [...(h.checks || [])];
                  checks[idx] = !checks[idx];
                  return { ...h, checks };
                })
              )
            }
            onToggleWeeklyTodo={(day, itemId) =>
              setWeeklyTodo((prev) => ({
                ...prev,
                [day]: (prev[day] || []).map((item) =>
                  item.id === itemId ? { ...item, done: !item.done } : item
                ),
              }))
            }
            onAddWeeklyTodo={(day, text) =>
              setWeeklyTodo((prev) => ({
                ...prev,
                [day]: [...(prev[day] || []), { id: `w-${Date.now()}`, text, done: false }],
              }))
            }
            onToggleEverydayCheck={(id, idx) =>
              setEverydayHabits((prev) =>
                prev.map((h) => {
                  if (h.id !== id) return h;
                  const checks = [...(h.checks || [])];
                  checks[idx] = !checks[idx];
                  return { ...h, checks };
                })
              )
            }
            onToggleMonthlyCheck={(id, idx) =>
              setMonthlyTasks((prev) =>
                prev.map((t) => {
                  if (t.id !== id) return t;
                  const checks = [...(t.checks || [])];
                  checks[idx] = !checks[idx];
                  return { ...t, checks };
                })
              )
            }
            onToggleAnnualTask={(id) =>
              setAnnuallyTasks((prev) =>
                prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item))
              )
            }
          />
        );

      case 'financial-fact':
        return (
          <FinancialFactTab
            records={financialRecords}
            onAddRecord={(rec) => {
              setFinancialRecords((prev) => [rec, ...prev]);
              showToast('Financial entry saved');
            }}
            onDeleteRecord={(id) => {
              setFinancialRecords((prev) => prev.filter((r) => r.id !== id));
              showToast('Entry deleted');
            }}
          />
        );

      case 'astrology':
        return (
          <AstrologyPanchangamTab
            birthMeta={birthMeta}
            onSaveBirthMeta={(meta) => {
              setBirthMeta(meta);
              showToast('Birth details saved');
            }}
          />
        );

      default:
        return null;
    }
  };

  if (!sessionUser) {
    return <AuthPage onAuthSuccess={(user) => setSessionUser(user)} />;
  }

  return (
    <>
      <TaskManagementSystem
        sessionUser={sessionUser}
        syncStatus="Local + Ready"
        subjects={subjects}
        workTasks={workTasks}
        itStudents={itStudents}
        itTasks={itTasks}
        profile={profile}
        setProfile={setProfile}
        onLogout={handleLogout}
        showToast={showToast}
        renderTabContent={renderTabContent}
      />

      {toast && (
        <div className="fixed bottom-20 right-4 z-50 px-4 py-2.5 rounded-2xl bg-[#1e1b33] text-white text-xs font-bold shadow-xl">
          {toast}
        </div>
      )}
    </>
  );
}
