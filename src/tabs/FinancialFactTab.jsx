import React, { useMemo, useState } from 'react';
import { Landmark, Plus, Trash2, TrendingUp, TrendingDown, Wallet } from 'lucide-react';

const CATEGORIES = ['Income', 'Expense', 'Gold Loan', 'Leasing', 'Loan', 'Seettu'];

const CATEGORY_BADGES = {
  Income: 'bg-[#dff5ec] text-[#176b51] border-[#b7e7d3]',
  Expense: 'bg-[#ffe5ea] text-[#9e2a45] border-[#ffc4d0]',
  'Gold Loan': 'bg-[#fff0d8] text-[#945a0a] border-[#f8d7a1]',
  Leasing: 'bg-[#ece8ff] text-[#4f40c7] border-[#d6cfff]',
  Loan: 'bg-[#e3f1ff] text-[#225d9a] border-[#c4e1ff]',
  Seettu: 'bg-[#f1eaff] text-[#5e38b8] border-[#dccaff]',
};

export default function FinancialFactTab({
  records = [],
  onAddRecord,
  onDeleteRecord,
  currency = 'LKR',
}) {
  const [filterCategory, setFilterCategory] = useState('All');
  const [category, setCategory] = useState('Gold Loan');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');

  const visibleRecords = useMemo(() => {
    if (filterCategory === 'All') return records;
    return records.filter((r) => r.category === filterCategory);
  }, [records, filterCategory]);

  const totals = useMemo(() => {
    const income = records
      .filter((r) => r.category === 'Income')
      .reduce((sum, r) => sum + (Number(r.amount) || 0), 0);
    const outflow = records
      .filter((r) => r.category !== 'Income')
      .reduce((sum, r) => sum + (Number(r.amount) || 0), 0);
    return { income, outflow, net: income - outflow };
  }, [records]);

  const formatMoney = (val) =>
    `${currency} ${Number(val || 0).toLocaleString('en-LK', { maximumFractionDigits: 0 })}`;

  const handleSubmit = (e) => {
    e.preventDefault();
    const numericAmount = Number(amount);
    if (!title.trim() || Number.isNaN(numericAmount) || numericAmount <= 0) return;

    const item = {
      id: `ff-${Date.now()}`,
      category,
      title: title.trim(),
      amount: numericAmount,
      note: note.trim(),
      date: new Date().toISOString().slice(0, 10),
    };

    onAddRecord?.(item);
    setTitle('');
    setAmount('');
    setNote('');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-[#ece8ff] text-[#4f40c7] flex items-center justify-center">
            <Landmark className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-[#1e1b33]">Financial Fact Ledger</h2>
            <p className="text-xs text-[#6f6b8a]">Income, expenses, gold loans, leasing, loans & seettu</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {['All', ...CATEGORIES].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilterCategory(cat)}
              className={`px-3 py-1.5 rounded-2xl text-xs font-bold border transition ${
                filterCategory === cat
                  ? 'bg-[#635bff] text-white border-[#635bff]'
                  : 'bg-white text-[#5e5c78] border-[#e7e2f8] hover:bg-[#f7f5fd]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="rounded-3xl border border-[#bcead7] bg-gradient-to-br from-white to-[#effaf5] p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#6f6b8a] flex items-center gap-1.5">
            <TrendingUp className="w-3.5 h-3.5 text-[#2bb686]" /> Total Income
          </p>
          <p className="text-xl font-extrabold text-[#176b51] mt-1">{formatMoney(totals.income)}</p>
        </div>

        <div className="rounded-3xl border border-[#ffc9d4] bg-gradient-to-br from-white to-[#fff5f7] p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#6f6b8a] flex items-center gap-1.5">
            <TrendingDown className="w-3.5 h-3.5 text-[#e04868]" /> Commitments & Outflow
          </p>
          <p className="text-xl font-extrabold text-[#9e2a45] mt-1">{formatMoney(totals.outflow)}</p>
        </div>

        <div className="rounded-3xl border border-[#e7e2f8] bg-gradient-to-br from-white to-[#f5f2ff] p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#6f6b8a] flex items-center gap-1.5">
            <Wallet className="w-3.5 h-3.5 text-[#635bff]" /> Net Position
          </p>
          <p className="text-xl font-extrabold text-[#1e1b33] mt-1">{formatMoney(totals.net)}</p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-3xl bg-[#faf9fe] border border-[#e7e2f8] p-4 grid grid-cols-1 sm:grid-cols-5 gap-2.5"
      >
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="px-3 py-2 rounded-xl border border-[#e4e0f4] bg-white text-xs font-bold text-[#1e1b33]"
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Title (e.g., Gold ticket #104 / Seettu #3)"
          className="sm:col-span-2 px-3 py-2 rounded-xl border border-[#e4e0f4] bg-white text-xs"
        />
        <input
          type="number"
          min="1"
          step="any"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder={`Amount (${currency})`}
          className="px-3 py-2 rounded-xl border border-[#e4e0f4] bg-white text-xs font-semibold"
        />
        <button
          type="submit"
          className="px-4 py-2 rounded-xl bg-[#635bff] hover:bg-[#5249f0] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
        >
          <Plus className="w-3.5 h-3.5" /> Add Entry
        </button>
        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Optional remark, due date, or reference note..."
          className="sm:col-span-5 px-3 py-2 rounded-xl border border-[#e4e0f4] bg-white text-xs"
        />
      </form>

      <div className="space-y-2.5">
        {visibleRecords.length === 0 ? (
          <div className="text-center py-8 text-xs text-[#8a86a4] border border-dashed border-[#dfd9f2] rounded-3xl bg-white">
            No financial entries in "{filterCategory}" yet.
          </div>
        ) : (
          visibleRecords.map((rec) => (
            <div
              key={rec.id}
              className="rounded-2xl border border-[#ebe7f5] bg-white p-4 flex flex-wrap items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span
                    className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                      CATEGORY_BADGES[rec.category] || CATEGORY_BADGES.Loan
                    }`}
                  >
                    {rec.category}
                  </span>
                  <span className="text-[11px] text-[#8a86a4]">{rec.date || 'Today'}</span>
                </div>
                <p className="text-sm font-extrabold text-[#1e1b33] mt-1">{rec.title}</p>
                {rec.note && <p className="text-xs text-[#6f6b8a] mt-0.5">{rec.note}</p>}
              </div>

              <div className="flex items-center gap-3">
                <span className="text-sm font-extrabold text-[#1e1b33]">{formatMoney(rec.amount)}</span>
                {typeof onDeleteRecord === 'function' && (
                  <button
                    type="button"
                    onClick={() => onDeleteRecord(rec.id)}
                    className="p-2 rounded-xl bg-[#fff0f3] hover:bg-[#ffe1e7] text-[#c43452] transition"
                    title="Delete entry"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
