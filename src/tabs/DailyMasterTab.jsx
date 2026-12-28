import React, { useState } from 'react';
import { CheckSquare, CalendarDays, Flame, Plus } from 'lucide-react';
import { DAYS, FULL_DAYS, MONTHS_SHORT, DAY_THEME } from '../constants/tmsData';

export default function DailyMasterTab({
  dailyHabits = [],
  weeklyTodo = {},
  everydayHabits = [],
  monthlyTasks = [],
  annuallyTasks = [],
  onToggleDailyHabitCheck,
  onToggleWeeklyTodo,
  onAddWeeklyTodo,
  onToggleEverydayCheck,
  onToggleMonthlyCheck,
  onToggleAnnualTask,
}) {
  const [section, setSection] = useState('weekly'); // 'weekly' | 'habits' | 'monthly' | 'annual'
  const [newTodoText, setNewTodoText] = useState('');
  const [newTodoDay, setNewTodoDay] = useState('Monday');

  const handleAddTodo = (e) => {
    e.preventDefault();
    if (!newTodoText.trim() || typeof onAddWeeklyTodo !== 'function') return;
    onAddWeeklyTodo(newTodoDay, newTodoText.trim());
    setNewTodoText('');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-[#e3f1ff] text-[#225d9a] flex items-center justify-center">
            <CheckSquare className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-[#1e1b33]">Daily & Master Planner</h2>
            <p className="text-xs text-[#6f6b8a]">Weekly to-dos, habit streaks, monthly audits & annual roadmap</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 bg-[#f5f3fc] p-1 rounded-2xl border border-[#e7e2f8]">
          {[
            { id: 'weekly', label: 'Weekly To-Do' },
            { id: 'habits', label: 'Habit Matrix' },
            { id: 'monthly', label: 'Monthly' },
            { id: 'annual', label: 'Annual' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSection(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                section === tab.id ? 'bg-[#635bff] text-white' : 'text-[#5e5c78] hover:bg-white/70'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {section === 'weekly' && (
        <>
          {typeof onAddWeeklyTodo === 'function' && (
            <form onSubmit={handleAddTodo} className="flex flex-wrap gap-2">
              <select
                value={newTodoDay}
                onChange={(e) => setNewTodoDay(e.target.value)}
                className="px-3 py-2 rounded-xl border border-[#e4e0f4] bg-white text-xs font-bold"
              >
                {FULL_DAYS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
              <input
                type="text"
                value={newTodoText}
                onChange={(e) => setNewTodoText(e.target.value)}
                placeholder="Add weekly task..."
                className="flex-1 min-w-[180px] px-3.5 py-2 rounded-xl border border-[#e4e0f4] bg-white text-xs"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#635bff] text-white text-xs font-bold inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
            {FULL_DAYS.map((day) => {
              const theme = DAY_THEME[day] || DAY_THEME.Monday;
              const items = weeklyTodo?.[day] || [];
              return (
                <div key={day} className={`rounded-3xl border ${theme.border} ${theme.lightBg} overflow-hidden flex flex-col`}>
                  <div className={`${theme.headerBg} text-white px-4 py-2.5 text-xs font-extrabold flex items-center justify-between`}>
                    <span>{day}</span>
                    <span className="bg-white/20 px-2 py-0.5 rounded-full text-[10px]">{items.length}</span>
                  </div>
                  <div className="p-3 space-y-2 flex-1">
                    {items.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onToggleWeeklyTodo?.(day, item.id)}
                        className="w-full text-left bg-white/90 hover:bg-white rounded-2xl p-2.5 border border-black/5 flex items-start gap-2 text-xs transition"
                      >
                        <input type="checkbox" checked={Boolean(item.done)} readOnly className="mt-0.5 accent-[#635bff]" />
                        <span className={item.done ? 'line-through text-[#8a86a4]' : 'text-[#1e1b33] font-medium'}>
                          {item.text}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {section === 'habits' && (
        <div className="space-y-4">
          {[
            { title: 'Core Daily Habits', items: dailyHabits, onToggle: onToggleDailyHabitCheck },
            { title: 'Everyday Checkpoints', items: everydayHabits, onToggle: onToggleEverydayCheck },
          ].map((group) => (
            <div key={group.title} className="rounded-3xl border border-[#e7e2f8] bg-white p-4 overflow-x-auto">
              <h3 className="text-sm font-extrabold text-[#1e1b33] mb-3 flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-[#f29f38]" /> {group.title}
              </h3>
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="text-[#6f6b8a] border-b border-[#f1eff8]">
                    <th className="text-left py-2 pr-3">Habit</th>
                    {DAYS.map((d) => (
                      <th key={d} className="py-2 px-2 text-center">{d}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {(group.items || []).map((h) => (
                    <tr key={h.id} className="border-b border-[#f7f6fc]">
                      <td className="py-2.5 pr-3 font-semibold text-[#1e1b33]">{h.title}</td>
                      {DAYS.map((d, idx) => (
                        <td key={d} className="py-2.5 px-2 text-center">
                          <button
                            type="button"
                            onClick={() => group.onToggle?.(h.id, idx)}
                            className={`w-6 h-6 rounded-lg text-[11px] font-bold transition ${
                              h.checks?.[idx]
                                ? 'bg-[#2bb686] text-white'
                                : 'bg-[#f4f2fc] text-[#8a86a4] hover:bg-[#e8e3fa]'
                            }`}
                          >
                            {h.checks?.[idx] ? '✓' : '·'}
                          </button>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      )}

      {section === 'monthly' && (
        <div className="rounded-3xl border border-[#e7e2f8] bg-white p-4 overflow-x-auto">
          <h3 className="text-sm font-extrabold text-[#1e1b33] mb-3 flex items-center gap-1.5">
            <CalendarDays className="w-4 h-4 text-[#635bff]" /> Monthly Review Matrix
          </h3>
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="text-[#6f6b8a] border-b border-[#f1eff8]">
                <th className="text-left py-2 pr-3">Milestone</th>
                {MONTHS_SHORT.map((m, i) => (
                  <th key={`${m}-${i}`} className="py-2 px-1.5 text-center">{m}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(monthlyTasks || []).map((task) => (
                <tr key={task.id} className="border-b border-[#f7f6fc]">
                  <td className="py-2.5 pr-3 font-semibold text-[#1e1b33]">{task.title}</td>
                  {MONTHS_SHORT.map((m, idx) => (
                    <td key={`${task.id}-${idx}`} className="py-2.5 px-1.5 text-center">
                      <button
                        type="button"
                        onClick={() => onToggleMonthlyCheck?.(task.id, idx)}
                        className={`w-6 h-6 rounded-lg text-[11px] font-bold ${
                          task.checks?.[idx]
                            ? 'bg-[#635bff] text-white'
                            : 'bg-[#f4f2fc] text-[#8a86a4]'
                        }`}
                      >
                        {task.checks?.[idx] ? '✓' : '·'}
                      </button>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {section === 'annual' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {(annuallyTasks || []).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onToggleAnnualTask?.(item.id)}
              className={`p-3.5 rounded-2xl border text-left flex items-center gap-3 transition ${
                item.done
                  ? 'bg-[#ebfaf4] border-[#bcead7] text-[#176b51]'
                  : 'bg-white border-[#e7e2f8] text-[#1e1b33]'
              }`}
            >
              <span className="w-7 h-7 rounded-xl bg-[#ece8ff] text-[#4f40c7] font-extrabold text-xs flex items-center justify-center shrink-0">
                {item.month}
              </span>
              <span className={`text-xs font-semibold ${item.done ? 'line-through opacity-80' : ''}`}>
                {item.title}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
