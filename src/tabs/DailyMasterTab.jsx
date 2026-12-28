import React, { useState } from 'react';
import {
  Plus,
  Clock,
  CheckSquare,
  Square,
  Trash2,
  CheckCircle2,
  Circle,
} from 'lucide-react';
import { DAYS, FULL_DAYS, MONTHS_SHORT, DAY_THEME } from '../constants/tmsData';
import { ProgressDonutChart } from '../components/ProgressCharts';

export default function DailyMasterTab({
  mode,
  dailyHabits,
  setDailyHabits,
  currentDayIndex,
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
  stats,
  showToast,
}) {
  const [newHabitTitle, setNewHabitTitle] = useState('');
  const [newHabitTime, setNewHabitTime] = useState('');
  const [weeklyNewInputs, setWeeklyNewInputs] = useState({});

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

  if (mode === 'daily') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Daily Activity Routine Tracker</h2>
              <p className="text-xs text-slate-500">Balance full-time finance work & evening OUSL engineering study</p>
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
                          className={`py-3 px-1.5 text-center ${idx === currentDayIndex ? 'bg-emerald-50/40' : ''}`}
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
    );
  }

  return (
    <div className="space-y-8">
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-extrabold tracking-wide text-slate-900 uppercase">
            Master Multi-Horizon To-Do List
          </h2>
          <p className="text-xs text-slate-500">
            Sunday-Saturday Weekly Board + Everyday, Monthly, Quarterly, Semi-Annual & Annual Goals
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
            <span className="text-xs font-extrabold uppercase tracking-wider">Annually (Jan-Dec)</span>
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
  );
}