import React, { useState, useMemo, useEffect } from 'react';
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  Plus,
  Trash2,
  Bell,
  Coins,
  Car,
  Landmark,
  Users,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  BarChart3,
  Save,
  Lightbulb,
} from 'lucide-react';

const SUB_TABS = [
  { id: 'overview', label: 'Overview & Monthly', icon: BarChart3 },
  { id: 'gold', label: 'Gold Loan', icon: Coins },
  { id: 'leasing', label: 'Leasing', icon: Car },
  { id: 'loans', label: 'Loans', icon: Landmark },
  { id: 'seettu', label: 'Seettu', icon: Users },
];

const getDaysDiff = (dateStr) => {
  if (!dateStr) return 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(dateStr);
  target.setHours(0, 0, 0, 0);
  return Math.round((target - today) / (1000 * 60 * 60 * 24));
};

const getDaysElapsed = (startStr) => {
  if (!startStr) return 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const start = new Date(startStr);
  start.setHours(0, 0, 0, 0);
  return Math.max(0, Math.round((today - start) / (1000 * 60 * 60 * 24)));
};

const fmtLKR = (n) =>
  `Rs. ${Number(n || 0).toLocaleString('en-LK', { maximumFractionDigits: 2 })}`;

const currentMonthKey = () => new Date().toISOString().slice(0, 7); // YYYY-MM

export default function FinancialFactTab({
  financeData,
  setFinanceData,
  showToast = () => {},
}) {
  const [activeSub, setActiveSub] = useState('overview');
  const [selectedMonth, setSelectedMonth] = useState(currentMonthKey());

  // Fallback safe structure if financeData is not yet initialized
  const data = useMemo(
    () => ({
      transactions: financeData?.transactions || [], // { id, type: 'income'|'expense', title, amount, date, month }
      goldLoans: financeData?.goldLoans || [],
      leasings: financeData?.leasings || [],
      loans: financeData?.loans || [],
      seettus: financeData?.seettus || [],
      monthlyReports: financeData?.monthlyReports || {}, // { 'YYYY-MM': { income, expense, obligations, net, savedAt } }
    }),
    [financeData]
  );

  const updateData = (updater) => {
    setFinanceData((prev) => {
      const base = {
        transactions: prev?.transactions || [],
        goldLoans: prev?.goldLoans || [],
        leasings: prev?.leasings || [],
        loans: prev?.loans || [],
        seettus: prev?.seettus || [],
        monthlyReports: prev?.monthlyReports || {},
      };
      return typeof updater === 'function' ? updater(base) : { ...base, ...updater };
    });
  };

  // ---------- Form States ----------
  const [txForm, setTxForm] = useState({
    type: 'income',
    title: '',
    amount: '',
    date: new Date().toISOString().slice(0, 10),
  });

  const [goldForm, setGoldForm] = useState({
    articleName: '',
    bankName: '',
    principalAmount: '',
    grantDate: new Date().toISOString().slice(0, 10),
    matureDate: '',
    interestRate: '', // annual %
  });

  const [leaseForm, setLeaseForm] = useState({
    vehicleName: '',
    totalAmount: '',
    monthlyPayment: '',
    startDate: new Date().toISOString().slice(0, 10),
    paidAmount: '0',
  });

  const [loanForm, setLoanForm] = useState({
    name: '',
    loanType: 'bank', // bank | personal
    amount: '',
    repaymentDate: '',
  });

  const [seettuForm, setSeettuForm] = useState({
    name: '',
    amount: '',
    option: 'normal', // normal | auction
    monthlyPayment: '',
    date: '',
  });

  // ---------- Derived Calculations ----------
  const monthTransactions = useMemo(
    () => data.transactions.filter((t) => (t.month || t.date?.slice(0, 7)) === selectedMonth),
    [data.transactions, selectedMonth]
  );

  const totalIncome = useMemo(
    () =>
      monthTransactions
        .filter((t) => t.type === 'income')
        .reduce((sum, t) => sum + Number(t.amount || 0), 0),
    [monthTransactions]
  );

  const totalExpense = useMemo(
    () =>
      monthTransactions
        .filter((t) => t.type === 'expense')
        .reduce((sum, t) => sum + Number(t.amount || 0), 0),
    [monthTransactions]
  );

  const goldCalculations = useMemo(() => {
    return data.goldLoans.map((g) => {
      const daysElapsed = getDaysElapsed(g.grantDate);
      const principal = Number(g.principalAmount || 0);
      const rate = Number(g.interestRate || 0);
      const interestTillToday = (principal * rate * daysElapsed) / (100 * 365);
      const redemptionTotal = principal + interestTillToday;
      const daysToMature = getDaysDiff(g.matureDate);
      return {
        ...g,
        daysElapsed,
        interestTillToday,
        redemptionTotal,
        daysToMature,
        reminderDue: daysToMature >= 0 && daysToMature <= 2,
      };
    });
  }, [data.goldLoans]);

  const leasingMonthlyTotal = useMemo(
    () => data.leasings.reduce((s, l) => s + Number(l.monthlyPayment || 0), 0),
    [data.leasings]
  );

  const seettuMonthlyTotal = useMemo(
    () => data.seettus.reduce((s, st) => s + Number(st.monthlyPayment || 0), 0),
    [data.seettus]
  );

  const totalMonthlyOutgoings = totalExpense + leasingMonthlyTotal + seettuMonthlyTotal;
  const netBalance = totalIncome - totalMonthlyOutgoings;
  const savingsRate = totalIncome > 0 ? Math.round((netBalance / totalIncome) * 100) : 0;

  // ---------- Auto Reminders ----------
  const reminders = useMemo(() => {
    const list = [];
    // Gold Loan: 2 days before maturity
    goldCalculations.forEach((g) => {
      if (g.daysToMature >= 0 && g.daysToMature <= 2) {
        list.push({
          id: `gold-${g.id}`,
          type: 'urgent',
          text: `Gold Loan "${g.articleName}" (${g.bankName}) matures in ${g.daysToMature} day(s)! Redemption: ${fmtLKR(g.redemptionTotal)}`,
        });
      }
    });
    // Leasing: 25th of every month
    const todayDate = new Date().getDate();
    if (data.leasings.length > 0 && todayDate >= 23 && todayDate <= 25) {
      list.push({
        id: 'leasing-25',
        type: 'warning',
        text: `Leasing Payment Reminder: Pay ${fmtLKR(leasingMonthlyTotal)} by the 25th of this month.`,
      });
    }
    return list;
  }, [goldCalculations, data.leasings, leasingMonthlyTotal]);

  // Smart Suggestion Engine
  const suggestion = useMemo(() => {
    if (totalIncome === 0) return 'Start adding your monthly income and expenses to see your financial position.';
    if (netBalance < 0)
      return `Your outgoing (${fmtLKR(totalMonthlyOutgoings)}) exceeds income by ${fmtLKR(Math.abs(netBalance))}. Pause non-essential expenses and prioritize high-interest Gold Loans & Leasing.`;
    if (savingsRate < 15)
      return `Tight margin (${savingsRate}% saved). Try setting aside at least 20% of income and check upcoming Gold Loan maturity dates.`;
    return `Healthy position (${savingsRate}% net surplus: ${fmtLKR(netBalance)}). Consider redeeming nearing Gold Loans early or building an emergency reserve.`;
  }, [totalIncome, netBalance, totalMonthlyOutgoings, savingsRate]);

  // ---------- Handlers ----------
  const handleAddTransaction = (e) => {
    e.preventDefault();
    if (!txForm.title.trim() || !txForm.amount) return;
    const newTx = {
      id: `tx-${Date.now()}`,
      type: txForm.type,
      title: txForm.title.trim(),
      amount: Number(txForm.amount),
      date: txForm.date,
      month: txForm.date.slice(0, 7),
    };
    updateData((d) => ({ ...d, transactions: [newTx, ...d.transactions] }));
    setTxForm((f) => ({ ...f, title: '', amount: '' }));
    showToast(`${newTx.type === 'income' ? 'Income' : 'Expense'} added!`);
  };

  const handleSaveMonthlyReport = () => {
    const report = {
      month: selectedMonth,
      income: totalIncome,
      expense: totalExpense,
      leasingMonthly: leasingMonthlyTotal,
      seettuMonthly: seettuMonthlyTotal,
      totalOutgoing: totalMonthlyOutgoings,
      netBalance,
      savingsRate,
      suggestion,
      savedAt: new Date().toISOString(),
    };
    updateData((d) => ({
      ...d,
      monthlyReports: { ...d.monthlyReports, [selectedMonth]: report },
    }));
    showToast(`Monthly report saved for ${selectedMonth}!`);
  };

  const handleAddGold = (e) => {
    e.preventDefault();
    if (!goldForm.articleName || !goldForm.bankName || !goldForm.grantDate || !goldForm.matureDate) return;
    const item = { id: `gold-${Date.now()}`, ...goldForm };
    updateData((d) => ({ ...d, goldLoans: [item, ...d.goldLoans] }));
    setGoldForm({
      articleName: '',
      bankName: '',
      principalAmount: '',
      grantDate: new Date().toISOString().slice(0, 10),
      matureDate: '',
      interestRate: '',
    });
    showToast('Gold Loan added!');
  };

  const handleAddLeasing = (e) => {
    e.preventDefault();
    if (!leaseForm.vehicleName || !leaseForm.totalAmount || !leaseForm.monthlyPayment) return;
    const item = { id: `lease-${Date.now()}`, ...leaseForm };
    updateData((d) => ({ ...d, leasings: [item, ...d.leasings] }));
    setLeaseForm({
      vehicleName: '',
      totalAmount: '',
      monthlyPayment: '',
      startDate: new Date().toISOString().slice(0, 10),
      paidAmount: '0',
    });
    showToast('Leasing facility added!');
  };

  const handleAddLoan = (e) => {
    e.preventDefault();
    if (!loanForm.name || !loanForm.amount || !loanForm.repaymentDate) return;
    const item = { id: `loan-${Date.now()}`, ...loanForm };
    updateData((d) => ({ ...d, loans: [item, ...d.loans] }));
    setLoanForm({ name: '', loanType: 'bank', amount: '', repaymentDate: '' });
    showToast('Loan added!');
  };

  const handleAddSeettu = (e) => {
    e.preventDefault();
    if (!seettuForm.name || !seettuForm.monthlyPayment || !seettuForm.date) return;
    const item = { id: `seettu-${Date.now()}`, ...seettuForm };
    updateData((d) => ({ ...d, seettus: [item, ...d.seettus] }));
    setSeettuForm({ name: '', amount: '', option: 'normal', monthlyPayment: '', date: '' });
    showToast('Seettu added!');
  };

  // Monthly chart history
  const chartMonths = useMemo(() => {
    const keys = Object.keys(data.monthlyReports).sort();
    if (!keys.includes(selectedMonth)) keys.push(selectedMonth);
    return keys.slice(-6).map((m) => {
      const rep = data.monthlyReports[m];
      if (m === selectedMonth) {
        return { month: m, income: totalIncome, outgoing: totalMonthlyOutgoings, net: netBalance };
      }
      return {
        month: m,
        income: rep?.income || 0,
        outgoing: rep?.totalOutgoing || 0,
        net: rep?.netBalance || 0,
      };
    });
  }, [data.monthlyReports, selectedMonth, totalIncome, totalMonthlyOutgoings, netBalance]);

  const maxChartVal = Math.max(
    1,
    ...chartMonths.flatMap((c) => [c.income, c.outgoing])
  );

  return (
    <div className="space-y-4">
      {/* Header & Month Picker */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-900 to-emerald-800 rounded-2xl p-5 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold flex items-center gap-2">
            <Wallet className="w-5 h-5 text-emerald-300" /> Financial Fact
          </h2>
          <p className="text-xs text-indigo-200 mt-0.5">
            Income, expenses, Gold Loan, Leasing, Loans, Seettu & monthly reports
          </p>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-white/15 border border-white/25 text-xs font-bold text-white outline-none"
          />
          <button
            type="button"
            onClick={handleSaveMonthlyReport}
            className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold flex items-center gap-1.5 transition"
          >
            <Save className="w-3.5 h-3.5" /> Save Month Report
          </button>
        </div>
      </div>

      {/* Auto Reminders */}
      {reminders.length > 0 && (
        <div className="space-y-2">
          {reminders.map((rem) => (
            <div
              key={rem.id}
              className={`p-3 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
                rem.type === 'urgent'
                  ? 'bg-rose-50 border-rose-200 text-rose-800'
                  : 'bg-amber-50 border-amber-200 text-amber-800'
              }`}
            >
              <Bell className="w-4 h-4 shrink-0" />
              <span>{rem.text}</span>
            </div>
          ))}
        </div>
      )}

      {/* Sub Tabs */}
      <div className="flex flex-wrap gap-2">
        {SUB_TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveSub(id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition ${
              activeSub === id
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Icon className="w-3.5 h-3.5" /> {label}
          </button>
        ))}
      </div>

      {/* 1. OVERVIEW & MONTHLY */}
      {activeSub === 'overview' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="p-4 rounded-2xl bg-white border border-slate-200">
              <p className="text-[11px] font-bold text-slate-500">Total Income</p>
              <p className="text-base font-extrabold text-emerald-600 mt-1">{fmtLKR(totalIncome)}</p>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-slate-200">
              <p className="text-[11px] font-bold text-slate-500">Expenses + Fixed</p>
              <p className="text-base font-extrabold text-rose-600 mt-1">{fmtLKR(totalMonthlyOutgoings)}</p>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-slate-200">
              <p className="text-[11px] font-bold text-slate-500">Net Position</p>
              <p className={`text-base font-extrabold mt-1 ${netBalance >= 0 ? 'text-indigo-600' : 'text-rose-600'}`}>
                {fmtLKR(netBalance)}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-slate-200">
              <p className="text-[11px] font-bold text-slate-500">Savings Progress</p>
              <p className="text-base font-extrabold text-slate-800 mt-1">{savingsRate}%</p>
            </div>
          </div>

          {/* Suggestion Card */}
          <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200 flex items-start gap-2.5 text-xs text-indigo-900">
            <Lightbulb className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-extrabold">Financial Suggestion</p>
              <p className="mt-0.5">{suggestion}</p>
            </div>
          </div>

          {/* Add Income / Expense */}
          <form onSubmit={handleAddTransaction} className="p-4 rounded-2xl bg-white border border-slate-200 space-y-3">
            <p className="text-xs font-extrabold text-slate-800">Add Income / Expense ({selectedMonth})</p>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
              <select
                value={txForm.type}
                onChange={(e) => setTxForm((f) => ({ ...f, type: e.target.value }))}
                className="px-3 py-2 text-xs rounded-xl border border-slate-200 font-semibold"
              >
                <option value="income">Income (+)</option>
                <option value="expense">Expense (-)</option>
              </select>
              <input
                type="text"
                placeholder="Description (Salary, Fuel, Food)"
                value={txForm.title}
                onChange={(e) => setTxForm((f) => ({ ...f, title: e.target.value }))}
                className="px-3 py-2 text-xs rounded-xl border border-slate-200"
              />
              <input
                type="number"
                placeholder="Amount (LKR)"
                value={txForm.amount}
                onChange={(e) => setTxForm((f) => ({ ...f, amount: e.target.value }))}
                className="px-3 py-2 text-xs rounded-xl border border-slate-200"
              />
              <div className="flex gap-2">
                <input
                  type="date"
                  value={txForm.date}
                  onChange={(e) => setTxForm((f) => ({ ...f, date: e.target.value }))}
                  className="flex-1 px-2 py-2 text-xs rounded-xl border border-slate-200"
                />
                <button
                  type="submit"
                  className="px-3 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          </form>

          {/* Monthly Progress Chart */}
          <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-3">
            <p className="text-xs font-extrabold text-slate-800">Monthly Progress Chart (Income vs Outgoing)</p>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 items-end h-36 pt-4">
              {chartMonths.map((c) => (
                <div key={c.month} className="flex flex-col items-center gap-1.5 h-full justify-end">
                  <div className="flex items-end gap-1 h-24 w-full justify-center">
                    <div
                      title={`Income: ${fmtLKR(c.income)}`}
                      style={{ height: `${Math.max(4, (c.income / maxChartVal) * 100)}%` }}
                      className="w-3 bg-emerald-500 rounded-t"
                    />
                    <div
                      title={`Outgoing: ${fmtLKR(c.outgoing)}`}
                      style={{ height: `${Math.max(4, (c.outgoing / maxChartVal) * 100)}%` }}
                      className="w-3 bg-rose-500 rounded-t"
                    />
                  </div>
                  <span className="text-[10px] font-bold text-slate-600">{c.month.slice(2)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 2. GOLD LOAN */}
      {activeSub === 'gold' && (
        <div className="space-y-4">
          <form onSubmit={handleAddGold} className="p-4 rounded-2xl bg-white border border-slate-200 space-y-3">
            <p className="text-xs font-extrabold text-slate-800">Add Gold Loan Article (* required)</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input
                type="text"
                placeholder="* Article Name"
                value={goldForm.articleName}
                onChange={(e) => setGoldForm((f) => ({ ...f, articleName: e.target.value }))}
                className="px-3 py-2 text-xs rounded-xl border border-slate-200"
              />
              <input
                type="text"
                placeholder="* Bank Name"
                value={goldForm.bankName}
                onChange={(e) => setGoldForm((f) => ({ ...f, bankName: e.target.value }))}
                className="px-3 py-2 text-xs rounded-xl border border-slate-200"
              />
              <input
                type="number"
                placeholder="* Principal / Loan Amount"
                value={goldForm.principalAmount}
                onChange={(e) => setGoldForm((f) => ({ ...f, principalAmount: e.target.value }))}
                className="px-3 py-2 text-xs rounded-xl border border-slate-200"
              />
              <input
                type="date"
                title="* Grant Date"
                value={goldForm.grantDate}
                onChange={(e) => setGoldForm((f) => ({ ...f, grantDate: e.target.value }))}
                className="px-3 py-2 text-xs rounded-xl border border-slate-200"
              />
              <input
                type="date"
                title="* Mature Date"
                value={goldForm.matureDate}
                onChange={(e) => setGoldForm((f) => ({ ...f, matureDate: e.target.value }))}
                className="px-3 py-2 text-xs rounded-xl border border-slate-200"
              />
              <input
                type="number"
                step="0.1"
                placeholder="* Interest Rate (% per year)"
                value={goldForm.interestRate}
                onChange={(e) => setGoldForm((f) => ({ ...f, interestRate: e.target.value }))}
                className="px-3 py-2 text-xs rounded-xl border border-slate-200"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-amber-600 text-white text-xs font-bold hover:bg-amber-700"
            >
              Add Gold Loan
            </button>
          </form>

          <div className="space-y-2">
            {goldCalculations.map((g) => (
              <div key={g.id} className="p-4 rounded-2xl bg-white border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-slate-800">{g.articleName}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-slate-100 text-slate-600">{g.bankName}</span>
                    {g.reminderDue && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-100 text-rose-700">
                        Matures in {g.daysToMature}d
                      </span>
                    )}
                  </div>
                  <p className="text-slate-500">
                    Grant: {g.grantDate} • Mature: {g.matureDate} • Rate: {g.interestRate}% • Days: {g.daysElapsed}
                  </p>
                  <p className="font-bold text-indigo-700">
                    Interest till today: {fmtLKR(g.interestTillToday)} | Total Redemption: {fmtLKR(g.redemptionTotal)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => updateData((d) => ({ ...d, goldLoans: d.goldLoans.filter((x) => x.id !== g.id) }))}
                  className="p-2 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 self-start"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. LEASING */}
      {activeSub === 'leasing' && (
        <div className="space-y-4">
          <form onSubmit={handleAddLeasing} className="p-4 rounded-2xl bg-white border border-slate-200 space-y-3">
            <p className="text-xs font-extrabold text-slate-800">Add Leasing Facility (* payment every month 25th)</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input
                type="text"
                placeholder="* Vehicle Name"
                value={leaseForm.vehicleName}
                onChange={(e) => setLeaseForm((f) => ({ ...f, vehicleName: e.target.value }))}
                className="px-3 py-2 text-xs rounded-xl border border-slate-200"
              />
              <input
                type="number"
                placeholder="* Total Amount"
                value={leaseForm.totalAmount}
                onChange={(e) => setLeaseForm((f) => ({ ...f, totalAmount: e.target.value }))}
                className="px-3 py-2 text-xs rounded-xl border border-slate-200"
              />
              <input
                type="number"
                placeholder="* Monthly Payment"
                value={leaseForm.monthlyPayment}
                onChange={(e) => setLeaseForm((f) => ({ ...f, monthlyPayment: e.target.value }))}
                className="px-3 py-2 text-xs rounded-xl border border-slate-200"
              />
              <input
                type="date"
                value={leaseForm.startDate}
                onChange={(e) => setLeaseForm((f) => ({ ...f, startDate: e.target.value }))}
                className="px-3 py-2 text-xs rounded-xl border border-slate-200"
              />
              <input
                type="number"
                placeholder="* Paid Amount So Far"
                value={leaseForm.paidAmount}
                onChange={(e) => setLeaseForm((f) => ({ ...f, paidAmount: e.target.value }))}
                className="px-3 py-2 text-xs rounded-xl border border-slate-200"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700"
            >
              Add Facility
            </button>
          </form>

          <div className="space-y-2">
            {data.leasings.map((l) => {
              const total = Number(l.totalAmount || 0);
              const paid = Number(l.paidAmount || 0);
              const balance = Math.max(0, total - paid);
              const monthsLeft = Number(l.monthlyPayment) > 0 ? Math.ceil(balance / Number(l.monthlyPayment)) : 0;
              return (
                <div key={l.id} className="p-4 rounded-2xl bg-white border border-slate-200 flex items-center justify-between gap-3 text-xs">
                  <div className="space-y-1">
                    <p className="font-extrabold text-slate-800">{l.vehicleName}</p>
                    <p className="text-slate-500">
                      Monthly: {fmtLKR(l.monthlyPayment)} (Due: 25th) • Start: {l.startDate}
                    </p>
                    <p className="font-bold text-emerald-700">
                      Paid: {fmtLKR(paid)} | Balance: {fmtLKR(balance)} ({monthsLeft} months left)
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => updateData((d) => ({ ...d, leasings: d.leasings.filter((x) => x.id !== l.id) }))}
                    className="p-2 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. LOANS */}
      {activeSub === 'loans' && (
        <div className="space-y-4">
          <form onSubmit={handleAddLoan} className="p-4 rounded-2xl bg-white border border-slate-200 space-y-3">
            <p className="text-xs font-extrabold text-slate-800">Add Loan (Bank / Personal)</p>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
              <input
                type="text"
                placeholder="* Loan Name"
                value={loanForm.name}
                onChange={(e) => setLoanForm((f) => ({ ...f, name: e.target.value }))}
                className="px-3 py-2 text-xs rounded-xl border border-slate-200"
              />
              <select
                value={loanForm.loanType}
                onChange={(e) => setLoanForm((f) => ({ ...f, loanType: e.target.value }))}
                className="px-3 py-2 text-xs rounded-xl border border-slate-200 font-semibold"
              >
                <option value="bank">Bank</option>
                <option value="personal">Personal</option>
              </select>
              <input
                type="number"
                placeholder="* Amount"
                value={loanForm.amount}
                onChange={(e) => setLoanForm((f) => ({ ...f, amount: e.target.value }))}
                className="px-3 py-2 text-xs rounded-xl border border-slate-200"
              />
              <input
                type="date"
                title="* Repayment Date"
                value={loanForm.repaymentDate}
                onChange={(e) => setLoanForm((f) => ({ ...f, repaymentDate: e.target.value }))}
                className="px-3 py-2 text-xs rounded-xl border border-slate-200"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700"
            >
              Add Loan
            </button>
          </form>

          <div className="space-y-2">
            {data.loans.map((ln) => (
              <div key={ln.id} className="p-3.5 rounded-xl bg-white border border-slate-200 flex items-center justify-between text-xs">
                <div>
                  <span className="font-extrabold text-slate-800">{ln.name}</span>
                  <span className="ml-2 text-[10px] uppercase px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 font-bold">
                    {ln.loanType}
                  </span>
                  <p className="text-slate-500 mt-0.5">
                    {fmtLKR(ln.amount)} • Repayment: {ln.repaymentDate}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => updateData((d) => ({ ...d, loans: d.loans.filter((x) => x.id !== ln.id) }))}
                  className="p-2 rounded-lg bg-rose-50 text-rose-600"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. SEETTU */}
      {activeSub === 'seettu' && (
        <div className="space-y-4">
          <form onSubmit={handleAddSeettu} className="p-4 rounded-2xl bg-white border border-slate-200 space-y-3">
            <p className="text-xs font-extrabold text-slate-800">Add Seettu</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input
                type="text"
                placeholder="* Seettu Name"
                value={seettuForm.name}
                onChange={(e) => setSeettuForm((f) => ({ ...f, name: e.target.value }))}
                className="px-3 py-2 text-xs rounded-xl border border-slate-200"
              />
              <input
                type="number"
                placeholder="Total Amount"
                value={seettuForm.amount}
                onChange={(e) => setSeettuForm((f) => ({ ...f, amount: e.target.value }))}
                className="px-3 py-2 text-xs rounded-xl border border-slate-200"
              />
              <select
                value={seettuForm.option}
                onChange={(e) => setSeettuForm((f) => ({ ...f, option: e.target.value }))}
                className="px-3 py-2 text-xs rounded-xl border border-slate-200 font-semibold"
              >
                <option value="normal">Normal</option>
                <option value="auction">Auction</option>
              </select>
              <input
                type="number"
                placeholder="* Monthly Payment Amount"
                value={seettuForm.monthlyPayment}
                onChange={(e) => setSeettuForm((f) => ({ ...f, monthlyPayment: e.target.value }))}
                className="px-3 py-2 text-xs rounded-xl border border-slate-200"
              />
              <input
                type="date"
                title="* Date"
                value={seettuForm.date}
                onChange={(e) => setSeettuForm((f) => ({ ...f, date: e.target.value }))}
                className="px-3 py-2 text-xs rounded-xl border border-slate-200"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700"
            >
              Add Seettu
            </button>
          </form>

          <div className="space-y-2">
            {data.seettus.map((st) => (
              <div key={st.id} className="p-3.5 rounded-xl bg-white border border-slate-200 flex items-center justify-between text-xs">
                <div>
                  <span className="font-extrabold text-slate-800">{st.name}</span>
                  <span className="ml-2 text-[10px] uppercase px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-bold">
                    {st.option}
                  </span>
                  <p className="text-slate-500 mt-0.5">
                    Total: {fmtLKR(st.amount)} • Monthly: {fmtLKR(st.monthlyPayment)} • Date: {st.date}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => updateData((d) => ({ ...d, seettus: d.seettus.filter((x) => x.id !== st.id) }))}
                  className="p-2 rounded-lg bg-rose-50 text-rose-600"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
