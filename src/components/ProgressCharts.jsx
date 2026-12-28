import React from 'react';
import { WORK_CATEGORIES, WORK_CATEGORY_STYLES } from '../constants/tmsData';

export const ProgressDonutChart = ({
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
          <circle cx={size / 2} cy={size / 2} r={radius} fill="transparent" stroke={trackColor} strokeWidth={strokeWidth} />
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

export const WorkBreakdownDonut = ({ workTasks }) => {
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
            <circle cx={size / 2} cy={size / 2} r={radius} fill="transparent" stroke="#e2e8f0" strokeWidth={strokeWidth} />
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