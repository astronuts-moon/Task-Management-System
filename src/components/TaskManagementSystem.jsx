import React, { useState } from 'react';
import {
  LayoutDashboard,
  GraduationCap,
  Briefcase,
  Laptop,
  CheckSquare,
  Sparkles,
  Landmark,
  Bot,
  Bell,
  User,
  LogOut,
  Cloud,
  X,
  Send,
} from 'lucide-react';
import { ProgressDonutChart, WorkBreakdownDonut } from "./ProgressCharts";
import ProfileVaultModal from './ProfileVaultModal';
import { calculateOuslEligibility } from '../constants/tmsData';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'ousl', label: 'OUSL Matrix', icon: GraduationCap },
  { id: 'finance-work', label: 'Finance CRM', icon: Briefcase },
  { id: 'it-lab', label: 'IT Class', icon: Laptop },
  { id: 'todos', label: 'Daily & Master', icon: CheckSquare },
  { id: 'financial-fact', label: 'Financial Fact', icon: Landmark },
  { id: 'astrology', label: 'Jathagam', icon: Sparkles },
];

export default function TaskManagementSystem({
  sessionUser,
  googleUser,
  syncStatus = 'Synced',
  subjects = [],
  workTasks = [],
  itStudents = [],
  itTasks = [],
  profile = {},
  setProfile,
  onLogout,
  showToast = () => {},
  renderTabContent,
  onAskAira,
}) {
  const [activeTab, setActiveTab] = useState('overview');
  const [profileOpen, setProfileOpen] = useState(false);
  const [airaOpen, setAiraOpen] = useState(false);
  const [airaInput, setAiraInput] = useState('');
  const [airaMessages, setAiraMessages] = useState([
    {
      role: 'assistant',
      text: 'Vanakkam bro! AIRA ready — OUSL eligibility, recovery follow-ups, IT class attendance, or Financial Fact summary kekkalaam.',
    },
  ]);

  const allComponents = subjects.reduce((acc, s) => acc + (s.enabledComponents?.length || 0), 0);
  const doneComponents = subjects.reduce(
    (acc, s) =>
      acc + (s.enabledComponents || []).filter((k) => s.statuses?.[k] === 'Done').length,
    0
  );

  const completedWork = workTasks.filter((t) => t.status === 'Completed').length;
  const eligibleCount = subjects.filter((s) => calculateOuslEligibility(s).isOverallEligible).length;

  const handleSendAira = async (e) => {
    e.preventDefault();
    const prompt = airaInput.trim();
    if (!prompt) return;
    setAiraMessages((prev) => [...prev, { role: 'user', text: prompt }]);
    setAiraInput('');

    if (typeof onAskAira === 'function') {
      const reply = await onAskAira(prompt);
      setAiraMessages((prev) => [...prev, { role: 'assistant', text: reply || 'Done bro.' }]);
    } else {
      setAiraMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: `Summary: ${eligibleCount}/${subjects.length} OUSL subjects eligible, ${completedWork}/${workTasks.length} finance tasks completed.`,
        },
      ]);
    }
  };

  return (
    <div className="min-h-screen pb-24">
      <header className="sticky top-0 z-30 px-4 pt-4">
        <div className="max-w-7xl mx-auto tms-card px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#6c5ce7] to-[#56b5a4] text-white flex items-center justify-center font-extrabold shadow-sm">
              T
            </div>
            <div>
              <h1 className="text-sm sm:text-base font-extrabold text-[#1e1b33] leading-tight">
                Task Management System
              </h1>
              <div className="flex items-center gap-2 text-[11px] text-[#6f6b8a]">
                <span className="inline-flex items-center gap-1 text-[#176b51] font-semibold">
                  <Cloud className="w-3.5 h-3.5 text-[#2bb686]" /> {syncStatus}
                </span>
                <span>•</span>
                <span>@{sessionUser?.username || profile?.username || 'Aravinth'}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setAiraOpen(true)}
              className="px-3.5 py-2 rounded-2xl bg-[#ece8ff] text-[#4f40c7] hover:bg-[#e1dbff] text-xs font-bold inline-flex items-center gap-1.5 transition"
            >
              <Bot className="w-4 h-4" /> AIRA
            </button>
            <button
              type="button"
              onClick={() => setProfileOpen(true)}
              className="px-3.5 py-2 rounded-2xl bg-[#f4f2fc] text-[#2b2742] hover:bg-[#eae6f8] text-xs font-bold inline-flex items-center gap-1.5 transition"
            >
              <User className="w-4 h-4 text-[#635bff]" /> Safe Vault
            </button>
            {onLogout && (
              <button
                type="button"
                onClick={onLogout}
                className="p-2 rounded-2xl bg-[#fff0f3] text-[#c43452] hover:bg-[#ffe1e7] transition"
                title="Sign out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 pt-5 space-y-5">
        {activeTab === 'overview' ? (
          <>
            <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div className="tms-card p-4 bg-gradient-to-br from-white to-[#f5f2ff]">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#6f6b8a]">OUSL Eligible</p>
                <p className="text-2xl font-extrabold text-[#1e1b33] mt-1">
                  {eligibleCount} / {subjects.length}
                </p>
                <span className="inline-block mt-2 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#ece8ff] text-[#4f40c7]">
                  Lab & CA Tracked
                </span>
              </div>

              <div className="tms-card p-4 bg-gradient-to-br from-white to-[#effaf5]">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#6f6b8a]">Finance CRM Done</p>
                <p className="text-2xl font-extrabold text-[#1e1b33] mt-1">
                  {completedWork} / {workTasks.length}
                </p>
                <span className="inline-block mt-2 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#dff5ec] text-[#176b51]">
                  Recovery & Visits
                </span>
              </div>

              <div className="tms-card p-4 bg-gradient-to-br from-white to-[#fff8ee]">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#6f6b8a]">IT Class Cohort</p>
                <p className="text-2xl font-extrabold text-[#1e1b33] mt-1">{itStudents.length}</p>
                <span className="inline-block mt-2 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#fff0d8] text-[#945a0a]">
                  {itTasks.length} Active Tasks
                </span>
              </div>

              <div className="tms-card p-4 bg-gradient-to-br from-white to-[#f0f7ff]">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#6f6b8a]">Academic Tasks</p>
                <p className="text-2xl font-extrabold text-[#1e1b33] mt-1">
                  {doneComponents} / {allComponents}
                </p>
                <span className="inline-block mt-2 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#e3f1ff] text-[#225d9a]">
                  Sem 1 & 2 Matrix
                </span>
              </div>
            </section>

            <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <ProgressDonutChart
                completed={doneComponents}
                total={allComponents}
                title="OUSL Academic Progress"
                subtitle="Lectures, Labs, CATs & Exams"
                primaryColor="#635bff"
                trackColor="#ece9f9"
              />
              <ProgressDonutChart
                completed={completedWork}
                total={workTasks.length}
                title="Finance Recovery Completion"
                subtitle="Branch & Field Follow-ups"
                primaryColor="#2bb686"
                trackColor="#e3f5ee"
              />
              <WorkBreakdownDonut workTasks={workTasks} />
            </section>
          </>
        ) : (
          <section className="tms-card p-4 sm:p-6">
            {typeof renderTabContent === 'function' ? (
              renderTabContent(activeTab)
            ) : (
              <div className="text-sm text-[#6f6b8a] flex items-center gap-2">
                <Bell className="w-4 h-4 text-[#635bff]" />
                Connect your tab renderer for <strong className="text-[#1e1b33]">{activeTab}</strong>.
              </div>
            )}
          </section>
        )}
      </main>

      <nav className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 tms-pill-nav rounded-full px-2 py-1.5 flex items-center gap-1 max-w-[96vw] overflow-x-auto">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap inline-flex items-center gap-1.5 transition ${
                isActive
                  ? 'bg-[#635bff] text-white shadow-sm'
                  : 'text-[#5e5c78] hover:bg-[#f4f2fc]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {airaOpen && (
        <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-white shadow-2xl border-l border-[#e7e2f8] flex flex-col">
          <div className="p-4 bg-gradient-to-r from-[#6c5ce7] to-[#56b5a4] text-white flex items-center justify-between">
            <div className="flex items-center gap-2 font-extrabold text-sm">
              <Bot className="w-4 h-4" /> AIRA Assistant
            </div>
            <button type="button" onClick={() => setAiraOpen(false)} className="p-1.5 rounded-xl bg-white/15">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex-1 p-4 overflow-y-auto space-y-2.5">
            {airaMessages.map((msg, idx) => (
              <div
                key={idx}
                className={`p-3 rounded-2xl text-xs leading-relaxed max-w-[85%] ${
                  msg.role === 'user'
                    ? 'ml-auto bg-[#635bff] text-white'
                    : 'bg-[#f5f3fc] text-[#1e1b33] border border-[#e7e2f8]'
                }`}
              >
                {msg.text}
              </div>
            ))}
          </div>
          <form onSubmit={handleSendAira} className="p-3 border-t border-[#ece8f7] flex gap-2">
            <input
              type="text"
              value={airaInput}
              onChange={(e) => setAiraInput(e.target.value)}
              placeholder="Ask AIRA about OUSL, finance, IT class..."
              className="flex-1 px-3.5 py-2 text-xs rounded-2xl border border-[#e4e0f4] bg-[#faf9fe]"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-2xl bg-[#635bff] text-white text-xs font-bold inline-flex items-center gap-1"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}

      <ProfileVaultModal
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        profile={profile}
        setProfile={setProfile}
        tmsUsername={sessionUser?.username}
        googleUser={googleUser}
        showToast={showToast}
      />
    </div>
  );
}
