import React, { useMemo, useState } from 'react';
import { Briefcase, PhoneCall, MapPin, Plus, CheckCircle2 } from 'lucide-react';
import {
  WORK_CATEGORIES,
  WORK_CATEGORY_STYLES,
  WORK_STATUS_STYLES,
  PRIORITY_STYLES,
} from '../constants/tmsData';

const STATUS_OPTIONS = ['Pending', 'In Progress', 'Completed', 'Rescheduled'];

export default function FinanceWorkTab({
  workTasks = [],
  onUpdateWorkTask,
  onAddWorkTask,
}) {
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(WORK_CATEGORIES[0]);
  const [clientOrRef, setClientOrRef] = useState('');
  const [priority, setPriority] = useState('High');

  const visibleTasks = useMemo(() => {
    if (categoryFilter === 'All') return workTasks;
    return workTasks.filter((t) => t.category === categoryFilter);
  }, [workTasks, categoryFilter]);

  const handleAdd = (e) => {
    e.preventDefault();
    if (!title.trim() || typeof onAddWorkTask !== 'function') return;
    onAddWorkTask({
      id: `wk-${Date.now()}`,
      title: title.trim(),
      category,
      clientOrRef: clientOrRef.trim() || 'Branch Follow-up',
      locationOrContact: 'Muttur Branch',
      priority,
      dueDate: 'Today 5:00 PM',
      status: 'Pending',
      notes: '',
    });
    setTitle('');
    setClientOrRef('');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-[#dff5ec] text-[#176b51] flex items-center justify-center">
            <Briefcase className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-[#1e1b33]">Finance Recovery & Branch CRM</h2>
            <p className="text-xs text-[#6f6b8a]">Visits, promise-to-pay calls, meetings, and ERP updates</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {['All', ...WORK_CATEGORIES].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-2xl text-xs font-bold border transition ${
                categoryFilter === cat
                  ? 'bg-[#635bff] text-white border-[#635bff]'
                  : 'bg-white text-[#5e5c78] border-[#e7e2f8] hover:bg-[#f7f5fd]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleAdd} className="rounded-3xl bg-[#faf9fe] border border-[#e7e2f8] p-4 grid grid-cols-1 sm:grid-cols-5 gap-2.5">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Task or recovery follow-up..."
          className="sm:col-span-2 px-3 py-2 rounded-xl border border-[#e4e0f4] bg-white text-xs"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="px-3 py-2 rounded-xl border border-[#e4e0f4] bg-white text-xs font-semibold"
        >
          {WORK_CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <input
          type="text"
          value={clientOrRef}
          onChange={(e) => setClientOrRef(e.target.value)}
          placeholder="Client / Loan #ID"
          className="px-3 py-2 rounded-xl border border-[#e4e0f4] bg-white text-xs"
        />
        <div className="flex gap-2">
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="px-2.5 py-2 rounded-xl border border-[#e4e0f4] bg-white text-xs font-semibold"
          >
            <option value="Urgent">Urgent</option>
            <option value="High">High</option>
            <option value="Normal">Normal</option>
          </select>
          <button
            type="submit"
            className="flex-1 px-3 py-2 rounded-xl bg-[#2bb686] hover:bg-[#239c72] text-white text-xs font-bold inline-flex items-center justify-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" /> Add
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {visibleTasks.map((task) => {
          const catStyle = WORK_CATEGORY_STYLES[task.category] || WORK_CATEGORY_STYLES['Work Meeting'];
          return (
            <div key={task.id} className="rounded-3xl border border-[#ebe7f5] bg-white p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${catStyle.badge}`}>
                    {task.category}
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.Normal}`}>
                    {task.priority}
                  </span>
                </div>
                <select
                  value={task.status}
                  onChange={(e) => onUpdateWorkTask?.(task.id, { ...task, status: e.target.value })}
                  className={`text-[11px] font-bold px-2.5 py-1 rounded-xl border ${WORK_STATUS_STYLES[task.status] || WORK_STATUS_STYLES.Pending}`}
                >
                  {STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>

              <div>
                <h3 className="text-sm font-extrabold text-[#1e1b33]">{task.title}</h3>
                <p className="text-xs text-[#6f6b8a] mt-0.5 flex items-center gap-1.5">
                  <PhoneCall className="w-3.5 h-3.5 text-[#635bff]" /> {task.clientOrRef}
                </p>
                {task.locationOrContact && (
                  <p className="text-[11px] text-[#8a86a4] mt-0.5 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#2bb686]" /> {task.locationOrContact}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between text-[11px] text-[#6f6b8a] pt-2 border-t border-[#f3f1fa]">
                <span>{task.dueDate}</span>
                {task.status === 'Completed' && (
                  <span className="inline-flex items-center gap-1 text-[#176b51] font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Closed
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
