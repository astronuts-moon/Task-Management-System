import React, { useMemo, useState } from 'react';
import {
  Users,
  BookOpen,
  FileCheck2,
  CalendarCheck2,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import { calculateOuslEligibility } from '../constants/tmsData';

const STAT_TILES = [
  {
    key: 'students',
    label: 'IT Students',
    tint: 'from-[#ede9fe] via-[#f5f3ff] to-[#ffffff]',
    iconBg: 'bg-[#6b5ce7] shadow-[0_8px_18px_-4px_rgba(107,92,231,0.55)]',
    accent: 'text-[#15803d]',
    tab: 'it-lab',
    Icon: Users,
  },
  {
    key: 'courses',
    label: 'OUSL Modules',
    tint: 'from-[#dff2ff] via-[#eef8ff] to-[#ffffff]',
    iconBg: 'bg-[#3b82f6] shadow-[0_8px_18px_-4px_rgba(59,130,246,0.5)]',
    accent: 'text-[#0369a1]',
    tab: 'ousl',
    Icon: BookOpen,
  },
  {
    key: 'finance',
    label: 'Finance Tasks',
    tint: 'from-[#ffe9dc] via-[#fff4ed] to-[#ffffff]',
    iconBg: 'bg-[#f97316] shadow-[0_8px_18px_-4px_rgba(249,115,22,0.48)]',
    accent: 'text-[#c2410c]',
    tab: 'finance-work',
    Icon: FileCheck2,
  },
  {
    key: 'attendance',
    label: 'Avg Eligibility',
    tint: 'from-[#dcfce7] via-[#effdf4] to-[#ffffff]',
    iconBg: 'bg-[#10b981] shadow-[0_8px_18px_-4px_rgba(16,185,129,0.5)]',
    accent: 'text-[#047857]',
    tab: 'ousl',
    Icon: CalendarCheck2,
  },
];

export default function IosDashboardOverview({
  subjects = [],
  workTasks = [],
  itStudents = [],
  itTasks = [],
  weeklyTodo = {},
  onNavigateTab,
}) {
  const [calMonth, setCalMonth] = useState(() => new Date(2026, 11, 1)); // Dec 2026

  const metrics = useMemo(() => {
    const eligibleCount = subjects.filter(
      (s) => calculateOuslEligibility(s).isOverallEligible
    ).length;
    const avgStrength = subjects.length
      ? Math.round(
          subjects.reduce((acc, s) => acc + calculateOuslEligibility(s).strengthPct, 0) /
            subjects.length
        )
      : 0;
    const doneWork = workTasks.filter((t) => t.status === 'Completed').length;

    return {
      studentCount: itStudents.length,
      subjectCount: subjects.length,
      workCount: workTasks.length,
      doneWork,
      eligibleCount,
      avgStrength,
    };
  }, [subjects, workTasks, itStudents]);

  const calendarCells = useMemo(() => {
    const year = calMonth.getFullYear();
    const month = calMonth.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < firstDay; i += 1) cells.push(null);
    for (let d = 1; d <= daysInMonth; d += 1) cells.push(d);
    return cells;
  }, [calMonth]);

  const todayList = useMemo(() => {
    const dayName = new Date().toLocaleDateString('en-US', { weekday: 'long' });
    return (weeklyTodo?.[dayName] || []).slice(0, 4);
  }, [weeklyTodo]);

  const statValues = {
    students: { main: metrics.studentCount, delta: '+2 active batches' },
    courses: { main: metrics.subjectCount, delta: `${metrics.eligibleCount} eligible` },
    finance: { main: metrics.workCount, delta: `${metrics.doneWork} completed` },
    attendance: { main: `${metrics.avgStrength}%`, delta: 'CA & lab index' },
  };

  const monthTitle = calMonth.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
      {/* Left 4 Pastel 3D Stat Tiles */}
      <div className="xl:col-span-3 grid grid-cols-2 xl:grid-cols-1 gap-4">
        {STAT_TILES.map(({ key, label, tint, iconBg, accent, tab, Icon }) => {
          const v = statValues[key];
          return (
            <button
              key={key}
              type="button"
              onClick={() => onNavigateTab?.(tab)}
              className={`ios-3d-card ios-press text-left p-4 bg-gradient-to-br ${tint} relative overflow-hidden`}
            >
              <div className={`w-10 h-10 rounded-2xl ${iconBg} text-white flex items-center justify-center`}>
                <Icon className="w-5 h-5" />
              </div>
              <p className="text-xs font-semibold text-[#5b627a] mt-3">{label}</p>
              <p className="text-3xl font-black tracking-tight text-[#171923] mt-0.5">{v.main}</p>
              <p className={`text-[11px] font-bold mt-1 ${accent}`}>{v.delta}</p>
            </button>
          );
        })}
      </div>

      {/* Center Curved Performance + Today's Queue + Assignments */}
      <div className="xl:col-span-6 space-y-5">
        <div className="ios-3d-card p-5">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div>
              <h3 className="text-base font-extrabold text-[#171923]">Academic & Recovery Momentum</h3>
              <p className="text-xs text-[#646b82]">Smooth iOS curve across OUSL eligibility & CRM closure</p>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#ede9fe] text-[#5b48d6]">
              {metrics.avgStrength}% Avg
            </span>
          </div>

          <svg viewBox="0 0 600 190" className="w-full h-44 overflow-visible">
            <defs>
              <linearGradient id="iosOrangeFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fb923c" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#fb923c" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="iosBlueFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6366f1" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M 10 135 C 110 110, 160 60, 260 82 C 360 105, 440 30, 590 58 L 590 180 L 10 180 Z"
              fill="url(#iosOrangeFill)"
            />
            <path
              d="M 10 135 C 110 110, 160 60, 260 82 C 360 105, 440 30, 590 58"
              fill="none"
              stroke="#f97316"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <path
              d="M 10 160 C 120 142, 220 118, 330 128 C 430 138, 500 96, 590 112 L 590 180 L 10 180 Z"
              fill="url(#iosBlueFill)"
            />
            <path
              d="M 10 160 C 120 142, 220 118, 330 128 C 430 138, 500 96, 590 112"
              fill="none"
              stroke="#6366f1"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="ios-3d-card p-5">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-extrabold text-[#171923]">Today&apos;s Focus</h4>
              <button
                type="button"
                onClick={() => onNavigateTab?.('todos')}
                className="text-xs font-bold text-[#6b5ce7]"
              >
                View All
              </button>
            </div>
            <div className="space-y-2.5">
              {todayList.length ? (
                todayList.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-2.5 rounded-2xl bg-white/70 border border-white"
                  >
                    <span className={`text-xs font-semibold ${item.done ? 'line-through text-slate-400' : 'text-[#171923]'}`}>
                      {item.text}
                    </span>
                    <span className="w-2.5 h-2.5 rounded-full bg-[#6b5ce7] shrink-0 ml-2" />
                  </div>
                ))
              ) : (
                <p className="text-xs text-[#646b82]">No weekly items queued for today.</p>
              )}
            </div>
          </div>

          <div className="ios-3d-card p-5">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-extrabold text-[#171923]">IT Worksheets</h4>
              <button
                type="button"
                onClick={() => onNavigateTab?.('it-lab')}
                className="text-xs font-bold text-[#6b5ce7]"
              >
                View All
              </button>
            </div>
            <div className="space-y-3">
              {itTasks.slice(0, 4).map((t) => {
                const pct = t.status === 'Completed' ? 100 : t.status === 'In Progress' ? 60 : 25;
                return (
                  <div key={t.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#171923] truncate pr-2">{t.title}</span>
                      <span className="text-[11px] font-semibold text-[#646b82] shrink-0">{t.status}</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-200/70 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#6b5ce7] to-[#10b981]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Right Calendar + Finance Queue + Spotlight */}
      <div className="xl:col-span-3 space-y-5">
        <div className="ios-3d-card p-5">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-extrabold text-[#171923]">{monthTitle}</h4>
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => setCalMonth((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1))}
                className="p-1.5 rounded-xl bg-white/80 hover:bg-white"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setCalMonth((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1))}
                className="p-1.5 rounded-xl bg-white/80 hover:bg-white"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold text-[#646b82] mb-1.5">
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
              <span key={d}>{d}</span>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-xs">
            {calendarCells.map((day, idx) => (
              <div
                key={idx}
                className={`h-7 rounded-xl flex items-center justify-center font-semibold ${
                  day === 28
                    ? 'bg-[#6b5ce7] text-white shadow-[0_6px_14px_-4px_rgba(107,92,231,0.7)]'
                    : day
                    ? 'text-[#171923] hover:bg-white/70'
                    : ''
                }`}
              >
                {day || ''}
              </div>
            ))}
          </div>
        </div>

        <div className="ios-3d-card p-5 bg-gradient-to-br from-[#27234a] via-[#342d68] to-[#1f2937] text-white">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-300">
            <Sparkles className="w-3.5 h-3.5" /> Financial Fact & AIRA
          </div>
          <p className="text-sm font-bold mt-2 leading-snug">
            Track gold loans, leasing, seettu & OUSL deadlines in one iOS workspace.
          </p>
          <button
            type="button"
            onClick={() => onNavigateTab?.('financial-fact')}
            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-white/15 hover:bg-white/25 text-xs font-bold transition"
          >
            Open Ledger <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
