import React, { useState, useEffect, useMemo } from 'react';
import { Calendar as CalendarIcon, TrendingUp, TrendingDown, X, Check } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { useData, Transaction } from '../context/DataContext';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

export default function Reports() {
  const [tab, setTab] = useState('expenses');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [startDate, setStartDate] = useState<Date | null>(new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [endDate, setEndDate] = useState<Date | null>(new Date());
  
  const { transactions } = useData();

  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => setToastMessage(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toastMessage]);

  const showToast = (msg: string) => setToastMessage(msg);

  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      const txDate = new Date(t.date);
      if (startDate && txDate < startDate) return false;
      if (endDate) {
        const endOfDay = new Date(endDate);
        endOfDay.setHours(23, 59, 59, 999);
        if (txDate > endOfDay) return false;
      }
      return true;
    });
  }, [transactions, startDate, endDate]);

  const getFilterLabel = () => {
    if (!startDate && !endDate) return 'All Time';
    const startStr = startDate ? startDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : '';
    const endStr = endDate ? endDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : '';
    return `${startStr} - ${endStr}`;
  };

  return (
    <div className="w-full max-w-md mx-auto md:max-w-2xl lg:max-w-4xl flex flex-col min-h-screen bg-background-light dark:bg-slate-900 relative">
      {toastMessage && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-6 py-3 rounded-full shadow-lg z-[100] text-sm font-medium animate-in fade-in slide-in-from-top-4">
          {toastMessage}
        </div>
      )}
      <header className="flex items-center p-4 justify-between sticky top-0 z-10 bg-background-light dark:bg-slate-900 border-b border-primary/10 dark:border-slate-800">
        <div className="w-10"></div>
        <div className="flex flex-col items-center flex-1">
          <h2 className="text-lg font-bold leading-tight tracking-tight text-center dark:text-white">Monthly Reports</h2>
          <span className="text-xs text-primary font-bold uppercase tracking-wider">{getFilterLabel()}</span>
        </div>
        <div className="flex w-10 items-center justify-end">
          <button onClick={() => setIsCalendarOpen(true)} className="flex size-10 items-center justify-center rounded-full hover:bg-primary/10 text-slate-900 dark:text-white transition-colors">
            <CalendarIcon size={20} />
          </button>
        </div>
      </header>

      <nav className="flex border-b border-primary/10 dark:border-slate-800 px-4 justify-between bg-background-light dark:bg-slate-900">
        <button onClick={() => setTab('overview')} className={`flex flex-col items-center justify-center pb-3 pt-4 flex-1 ${tab === 'overview' ? 'border-b-[3px] border-primary text-slate-900 dark:text-white' : 'border-b-[3px] border-transparent text-slate-500 dark:text-slate-400'}`}>
          <p className="text-sm font-bold">Overview</p>
        </button>
        <button onClick={() => setTab('expenses')} className={`flex flex-col items-center justify-center pb-3 pt-4 flex-1 ${tab === 'expenses' ? 'border-b-[3px] border-primary text-slate-900 dark:text-white' : 'border-b-[3px] border-transparent text-slate-500 dark:text-slate-400'}`}>
          <p className="text-sm font-bold">Expenses</p>
        </button>
        <button onClick={() => setTab('income')} className={`flex flex-col items-center justify-center pb-3 pt-4 flex-1 ${tab === 'income' ? 'border-b-[3px] border-primary text-slate-900 dark:text-white' : 'border-b-[3px] border-transparent text-slate-500 dark:text-slate-400'}`}>
          <p className="text-sm font-bold">Income</p>
        </button>
      </nav>

      <main className="flex-1 w-full pb-24 px-4 space-y-6">
        {tab === 'expenses' && <ExpensesTab transactions={filteredTransactions} filterLabel={getFilterLabel()} />}
        {tab === 'income' && <IncomeTab transactions={filteredTransactions} />}
        {tab === 'overview' && <OverviewTab transactions={filteredTransactions} />}
      </main>

      {/* Calendar Filter Modal */}
      {isCalendarOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm animate-in fade-in" onClick={() => setIsCalendarOpen(false)}>
          <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 w-full max-w-md shadow-xl animate-in zoom-in-95" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold dark:text-white">Filter by Date</h3>
              <button onClick={() => setIsCalendarOpen(false)} className="p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 dark:text-400">
                <X size={20} />
              </button>
            </div>
            <div className="flex flex-col gap-4">
              <DatePicker
                selected={startDate}
                onChange={(dates) => {
                  const [start, end] = dates as [Date, Date];
                  setStartDate(start);
                  setEndDate(end);
                }}
                startDate={startDate}
                endDate={endDate}
                selectsRange
                inline
                className="w-full"
              />
              <button 
                onClick={() => setIsCalendarOpen(false)}
                className="w-full bg-primary text-white font-bold py-3 rounded-xl hover:bg-primary/90 transition-colors"
              >
                Apply Filter
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function OverviewTab({ transactions }: { transactions: Transaction[] }) {
  const { currency } = useSettings();

  const totalIncome = transactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
  const netSavings = totalIncome - totalExpense;

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-300 space-y-6">
      <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200/60 dark:border-slate-700 shadow-sm text-center">
        <h3 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Net Savings</h3>
        <p className={`text-4xl font-bold ${netSavings >= 0 ? 'text-primary' : 'text-red-500'}`}>
          {netSavings >= 0 ? '+' : '-'}{currency.symbol}{Math.abs(netSavings).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </p>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200/60 dark:border-slate-700 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <div className="bg-primary/20 text-primary p-1.5 rounded-lg">
              <TrendingUp size={16} />
            </div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Income</span>
          </div>
          <p className="text-xl font-bold dark:text-white">{currency.symbol}{totalIncome.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
        </div>
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200/60 dark:border-slate-700 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <div className="bg-red-100 dark:bg-red-500/20 text-red-500 p-1.5 rounded-lg">
              <TrendingDown size={16} />
            </div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Expenses</span>
          </div>
          <p className="text-xl font-bold text-red-500">{currency.symbol}{totalExpense.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
        </div>
      </div>
    </div>
  );
}

function ExpensesTab({ transactions, filterLabel }: { transactions: Transaction[], filterLabel: string }) {
  const { currency } = useSettings();

  const expenses = transactions.filter(t => t.type === 'expense');
  const totalExpense = expenses.reduce((acc, t) => acc + t.amount, 0);
  const totalIncome = transactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
  const netSavings = totalIncome - totalExpense;
  const savingsRate = totalIncome > 0 ? Math.round((netSavings / totalIncome) * 100) : 0;

  // Group by category
  const categoryTotals = expenses.reduce((acc, t) => {
    acc[t.category] = (acc[t.category] || 0) + t.amount;
    return acc;
  }, {} as Record<string, number>);

  const sortedCategories = Object.entries(categoryTotals)
    .sort(([, a], [, b]) => (b as number) - (a as number))
    .slice(0, 4);

  const pieData = sortedCategories.map(([name, value]) => ({ name, value }));
  const COLORS = ['#2563eb', '#3b82f6', '#f59e0b', '#ef4444'];
  const tailwindColors = ['bg-blue-600', 'bg-blue-500', 'bg-amber-500', 'bg-red-500'];

  // Trend data (group by week or day depending on filter, but let's just do a simple mock trend for now or group by date)
  const trendData = useMemo(() => {
    const grouped = expenses.reduce((acc, t) => {
      const date = new Date(t.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      acc[date] = (acc[date] || 0) + t.amount;
      return acc;
    }, {} as Record<string, number>);
    
    return Object.entries(grouped)
      .sort((a, b) => new Date(a[0]).getTime() - new Date(b[0]).getTime())
      .map(([date, amount]) => ({ date, amount }));
  }, [expenses]);

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-300 space-y-6">
      <div className="text-center py-6">
        <h3 className="text-4xl font-bold leading-tight tracking-tight text-red-500">{currency.symbol}{totalExpense.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h3>
        <p className="text-primary font-medium text-sm mt-1">Total Spending ({filterLabel})</p>
      </div>

      <section>
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200/60 dark:border-slate-700 shadow-sm">
          <div className="flex justify-between items-end mb-6">
            <h4 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Spending Breakdown</h4>
            <span className="text-xs text-primary font-bold">{filterLabel}</span>
          </div>
          <div className="flex items-center justify-between gap-6">
            <div className="relative w-32 h-32 flex items-center justify-center">
              {pieData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={60}
                      paddingAngle={2}
                      dataKey="value"
                      stroke="none"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="w-full h-full rounded-full border-4 border-slate-100 dark:border-slate-700 flex items-center justify-center">
                  <span className="text-xs text-slate-400">No Data</span>
                </div>
              )}
              {pieData.length > 0 && (
                <div className="absolute flex flex-col items-center pointer-events-none">
                  <span className="text-xs text-slate-400">Top</span>
                  <span className="text-sm font-bold truncate max-w-[60px] text-center dark:text-white">{pieData[0].name}</span>
                </div>
              )}
            </div>
            <div className="flex-1 space-y-3">
              {sortedCategories.map(([cat, amount], i) => (
                <BreakdownItem key={cat} color={tailwindColors[i % tailwindColors.length]} label={cat} value={`${Math.round(((amount as number) / (totalExpense || 1)) * 100)}%`} />
              ))}
              {sortedCategories.length === 0 && (
                <p className="text-sm text-slate-500 dark:text-slate-400">No expenses yet.</p>
              )}
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200/60 dark:border-slate-700 shadow-sm">
          <h4 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-6">Spending Trend</h4>
          <div className="h-40 w-full">
            {trendData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                  <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} tickFormatter={(val) => `${currency.symbol}${val}`} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', backgroundColor: 'var(--tw-colors-slate-800)', color: 'white' }}
                    formatter={(value: number) => [`${currency.symbol}${value.toLocaleString()}`, 'Spent']}
                    labelStyle={{ color: '#94a3b8', marginBottom: '4px' }}
                  />
                  <Line type="monotone" dataKey="amount" stroke="#2563eb" strokeWidth={3} dot={{ r: 4, fill: '#2563eb', strokeWidth: 0 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="w-full h-full flex items-center justify-center text-slate-400 text-sm">
                No trend data available
              </div>
            )}
          </div>
        </div>
      </section>

      <section>
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200/60 dark:border-slate-700 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <div className="bg-primary/20 text-primary p-1.5 rounded-lg">
                <TrendingUp size={16} />
              </div>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Income</span>
            </div>
            <p className="text-xl font-bold dark:text-white">{currency.symbol}{totalIncome.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
          </div>
          <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200/60 dark:border-slate-700 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <div className="bg-red-100 dark:bg-red-500/20 text-red-500 p-1.5 rounded-lg">
                <TrendingDown size={16} />
              </div>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Expenses</span>
            </div>
            <p className="text-xl font-bold text-red-500">{currency.symbol}{totalExpense.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
          </div>
        </div>
        <div className="mt-4 bg-primary/10 p-6 rounded-2xl border border-primary/20">
          <div className="flex justify-between items-center">
            <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">Net Savings</span>
            <span className={`text-lg font-bold ${netSavings >= 0 ? 'text-primary' : 'text-red-500'}`}>
              {netSavings >= 0 ? '+' : '-'}{currency.symbol}{Math.abs(netSavings).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>
          <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full mt-4 overflow-hidden">
            <div className="bg-primary h-full rounded-full" style={{ width: `${Math.max(0, savingsRate)}%` }}></div>
          </div>
          <div className="flex justify-between items-center mt-2">
            <p className="text-[10px] text-slate-500 dark:text-slate-400">You saved {Math.max(0, savingsRate)}% of your income ({filterLabel}).</p>
          </div>
        </div>
      </section>
    </div>
  );
}

function IncomeTab({ transactions }: { transactions: Transaction[] }) {
  const { currency } = useSettings();

  const incomes = transactions.filter(t => t.type === 'income');
  const totalIncome = incomes.reduce((acc, t) => acc + t.amount, 0);
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
  const netSavings = totalIncome - totalExpense;

  // Group by category
  const categoryTotals = incomes.reduce((acc, t) => {
    acc[t.category] = (acc[t.category] || 0) + t.amount;
    return acc;
  }, {} as Record<string, number>);

  const sortedCategories = Object.entries(categoryTotals)
    .sort(([, a], [, b]) => (b as number) - (a as number))
    .slice(0, 3);

  const pieData = sortedCategories.map(([name, value]) => ({ name, value }));
  const COLORS = ['#2563eb', '#60a5fa', '#bfdbfe'];
  const tailwindColors = ['bg-blue-600', 'bg-blue-400', 'bg-blue-200'];

  // Trend data
  const trendData = useMemo(() => {
    const grouped = incomes.reduce((acc, t) => {
      const date = new Date(t.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      acc[date] = (acc[date] || 0) + t.amount;
      return acc;
    }, {} as Record<string, number>);
    
    return Object.entries(grouped)
      .sort((a, b) => new Date(a[0]).getTime() - new Date(b[0]).getTime())
      .map(([date, amount]) => ({ date, amount }));
  }, [incomes]);

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div className="flex flex-col items-center py-8">
        <h1 className="text-slate-900 dark:text-white tracking-light text-[40px] font-bold leading-tight">{currency.symbol}{totalIncome.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h1>
        <p className="text-primary font-medium text-sm leading-normal pt-1">Total Income</p>
      </div>

      <div className="grid grid-cols-2 gap-4 px-4 mb-8">
        <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <p className="text-slate-500 dark:text-slate-400 text-xs font-medium uppercase tracking-wider mb-1">Total Gross</p>
          <p className="text-lg font-bold dark:text-white">{currency.symbol}{totalIncome.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
          <div className="flex items-center gap-1 mt-2 text-primary text-xs">
            <TrendingUp size={14} />
            <span>12% vs last month</span>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <p className="text-slate-500 dark:text-slate-400 text-xs font-medium uppercase tracking-wider mb-1">Net Savings</p>
          <p className={`text-lg font-bold ${netSavings >= 0 ? 'text-slate-900 dark:text-white' : 'text-red-500'}`}>
            {netSavings >= 0 ? '' : '-'}{currency.symbol}{Math.abs(netSavings).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
          <div className="flex items-center gap-1 mt-2 text-primary text-xs">
            <TrendingUp size={14} />
            <span>5% vs last month</span>
          </div>
        </div>
      </div>

      <div className="px-4 mb-8">
        <h2 className="text-slate-900 dark:text-white text-[22px] font-bold leading-tight tracking-[-0.015em] mb-4">Income Breakdown</h2>
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col items-center">
          <div className="relative size-48 mb-6">
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={2}
                    dataKey="value"
                    stroke="none"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="w-full h-full rounded-full border-[16px] border-slate-100 dark:border-slate-700 flex items-center justify-center"></div>
            )}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-2xl font-bold dark:text-white">{sortedCategories.length} Sources</span>
              <span className="text-slate-500 dark:text-slate-400 text-xs">This Period</span>
            </div>
          </div>
          <div className="w-full space-y-3">
            {sortedCategories.map(([cat, amount], i) => (
              <BreakdownItem key={cat} color={tailwindColors[i % tailwindColors.length]} label={cat} value={`${currency.symbol}${(amount as number).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`} />
            ))}
            {sortedCategories.length === 0 && (
              <p className="text-sm text-center text-slate-500 dark:text-slate-400">No income yet.</p>
            )}
          </div>
        </div>
      </div>

      <div className="px-4 mb-8">
        <h2 className="text-slate-900 dark:text-white text-[22px] font-bold leading-tight tracking-[-0.015em] mb-4">Income Trend</h2>
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <div className="h-48 w-full">
            {trendData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={trendData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                  <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} tickFormatter={(val) => `${currency.symbol}${val}`} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', backgroundColor: 'var(--tw-colors-slate-800)', color: 'white' }}
                    formatter={(value: number) => [`${currency.symbol}${value.toLocaleString()}`, 'Income']}
                    cursor={{ fill: 'var(--tw-colors-slate-700)' }}
                  />
                  <Bar dataKey="amount" fill="#2563eb" radius={[4, 4, 0, 0]} maxBarSize={40} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="w-full h-full flex items-center justify-center text-slate-400 text-sm">
                No trend data available
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

const BreakdownItem: React.FC<{ color: string, label: string, value: string }> = ({ color, label, value }) => {
  return (
    <div className="flex items-center justify-between text-sm">
      <div className="flex items-center gap-2">
        <span className={`w-3 h-3 rounded-full ${color}`}></span>
        <span className="dark:text-slate-300">{label}</span>
      </div>
      <span className="font-semibold dark:text-white">{value}</span>
    </div>
  );
}
