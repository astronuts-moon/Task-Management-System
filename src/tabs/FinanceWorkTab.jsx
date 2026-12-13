import React, { useState } from 'react';
import { Building2, Plus, Clock, Users, MapPin, Trash2 } from 'lucide-react';
import {
  WORK_CATEGORIES,
  WORK_CATEGORY_STYLES,
  WORK_STATUS_STYLES,
  PRIORITY_STYLES,
} from '../constants/tmsData';
import { ProgressDonutChart, WorkBreakdownDonut } from '../components/ProgressCharts';

export default function FinanceWorkTab({
  workTasks,
  setWorkTasks,
  stats,
  updateWorkStatus,
  deleteWorkTask,
  showToast,
}) {
  const [workFilter, setWorkFilter] = useState('All');
  const [newWorkTitle, setNewWorkTitle] = useState('');
  const [newWorkCategory, setNewWorkCategory] = useState('Call Follow-up');
  const [newWorkClient, setNewWorkClient] = useState('');
  const [newWorkLocation, setNewWorkLocation] = useState('');
  const [newWorkPriority, setNewWorkPriority] = useState('High');
  const [newWorkDue, setNewWorkDue] = useState('');
  const [newWorkNotes, setNewWorkNotes] = useState('');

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

  const filteredWorkTasks =
    workFilter === 'All' ? workTasks : workTasks.filter((w) => w.category === workFilter);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-8 space-y-6">
        <form
          onSubmit={handleAddWorkTask}
          className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm space-y-4"
        >
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-indigo-600" />
              Log Finance Work Activity / Customer Follow-up
            </h2>
            <p className="text-xs text-slate-500">
              Track branch meetings, recovery field visits, customer calls, and system updates
            </p>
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
                placeholder="e.g., Kinniya - 077-1234567"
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
                    workFilter === cat ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <span className="text-xs font-semibold text-slate-500">Showing {filteredWorkTasks.length} records</span>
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
  );
}