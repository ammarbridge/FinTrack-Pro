import { Chat } from '../components/Chat';
import { GoalCard } from '../components/GoalCard';
import { GoalModal } from '../components/GoalModal';
import { InvestmentRiskModal } from '../components/InvestmentRiskModal';
import { Bell, TrendingUp, TrendingDown, Target, ShoppingBag, Banknote, ArrowRight, Utensils, Car, Home, Stethoscope, Ticket, Zap, Grid, X, Check, ArrowRightLeft, Briefcase, Bitcoin, LineChart, Info, Settings as SettingsIcon, Sparkles, Trash2 as Delete, Receipt } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { useData } from '../context/DataContext';
import { useState, useEffect } from 'react';
import { BarChart, Bar, PieChart, Pie, Cell, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';

export default function Dashboard({ setCurrentScreen }: { setCurrentScreen: (s: string) => void }) {
  const { currency } = useSettings();
  const { balance, transactions, savingsGoals, addTransaction, deleteTransaction, addSavingsGoal, deleteSavingsGoal, updateSavingsGoal, assets, pastSuggestions, user } = useData();
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [showAllActivity, setShowAllActivity] = useState(false);
  const [activeModal, setActiveModal] = useState<'addFunds' | 'send' | 'portfolio' | 'stocks' | 'bonds' | 'crypto' | 'notifications' | 'confirmDelete' | 'goal' | null>(null);
  const [txToDelete, setTxToDelete] = useState<string | null>(null);
  const [viewingReceipt, setViewingReceipt] = useState<string | null>(null);
  const [amountInput, setAmountInput] = useState('');
  const [editingGoal, setEditingGoal] = useState<any>(null);
  const [riskModal, setRiskModal] = useState<{ isOpen: boolean; title: string; content: string }>({ isOpen: false, title: '', content: '' });

  const investmentOptions = [
    { title: 'Stocks', desc: 'High risk, high potential return.', risk: 'Stocks are ownership shares in a company. They are subject to market volatility and can lose value.' },
    { title: 'Bonds', desc: 'Lower risk, fixed income.', risk: 'Bonds are loans to governments or companies. They are generally safer but offer lower returns.' },
    { title: 'Crypto', desc: 'Very high risk, extreme volatility.', risk: 'Cryptocurrencies are digital assets. They are highly volatile and speculative, with significant risk of loss.' }
  ];

  const totalSavings = savingsGoals.reduce((sum, goal) => sum + goal.saved, 0);
  const totalInvestments = assets.reduce((sum, asset) => sum + (asset.shares * asset.currentPrice), 0);
  const totalInvestmentCost = assets.reduce((sum, asset) => sum + (asset.shares * asset.avgPrice), 0);
  const investmentReturn = totalInvestments - totalInvestmentCost;
  const isPositiveReturn = investmentReturn >= 0;

  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => setToastMessage(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toastMessage]);

  const showToast = (msg: string) => setToastMessage(msg);

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Food': return <Utensils size={20} />;
      case 'Transport': return <Car size={20} />;
      case 'Shopping': return <ShoppingBag size={20} />;
      case 'Rent': return <Home size={20} />;
      case 'Health': return <Stethoscope size={20} />;
      case 'Leisure': return <Ticket size={20} />;
      case 'Utilities': return <Zap size={20} />;
      case 'Transfer': return <ArrowRightLeft size={20} />;
      case 'Income':
      case 'Salary':
      case 'Freelance':
      case 'Gifts':
      case 'Dividends':
      case 'Refunds':
        return <Banknote size={20} />;
      default: return <Grid size={20} />;
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return `Today, ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    } else if (date.toDateString() === yesterday.toDateString()) {
      return `Yesterday, ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    } else {
      return date.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
    }
  };

  const handleAddFunds = () => {
    const val = parseFloat(amountInput);
    if (!isNaN(val) && val > 0) {
      addTransaction({
        title: 'Added Funds',
        amount: val,
        type: 'income',
        category: 'Income',
        date: new Date().toISOString(),
        note: 'Added from external source'
      });
      setActiveModal(null);
      setAmountInput('');
      showToast(`Successfully added ${currency.symbol}${val}`);
    } else {
      showToast('Please enter a valid amount');
    }
  };

  const handleSendFunds = () => {
    const val = parseFloat(amountInput);
    if (!isNaN(val) && val > 0) {
      if (val > balance) {
        showToast('Insufficient funds');
        return;
      }
      addTransaction({
        title: 'Sent Funds',
        amount: val,
        type: 'expense',
        category: 'Transfer',
        date: new Date().toISOString(),
        note: 'Sent to external account'
      });
      setActiveModal(null);
      setAmountInput('');
      showToast(`Successfully sent ${currency.symbol}${val}`);
    } else {
      showToast('Please enter a valid amount');
    }
  };

  const handleDeleteTx = () => {
    if (txToDelete) {
      deleteTransaction(txToDelete);
      setTxToDelete(null);
      setActiveModal(null);
      showToast('Transaction removed');
    }
  };

  const handleSaveGoal = (goalData: any) => {
    if (editingGoal) {
      updateSavingsGoal(editingGoal.id, goalData);
    } else {
      addSavingsGoal(goalData);
    }
    setEditingGoal(null);
    setActiveModal(null);
  };

  const handleDeleteGoal = (id: string) => {
    deleteSavingsGoal(id);
    showToast('Goal deleted');
  };

  return (
    <div className="w-full max-w-md mx-auto md:max-w-2xl lg:max-w-4xl">
      {toastMessage && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 bg-slate-900 text-white px-6 py-3 rounded-full shadow-lg z-[100] text-sm font-medium animate-in fade-in slide-in-from-top-4">
          {toastMessage}
        </div>
      )}
      {/* Header */}
      <div className="flex items-center p-4 pb-2 justify-between border-b border-primary/10 dark:border-slate-800">
        <div onClick={() => setCurrentScreen('profile')} className="flex size-12 shrink-0 items-center cursor-pointer">
          <div className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-10 border-2 border-primary" style={{ backgroundImage: `url("${user.avatar}")` }}></div>
        </div>
        <div onClick={() => setCurrentScreen('profile')} className="flex-1 px-3 cursor-pointer">
          <p className="text-xs text-slate-500 dark:text-slate-400">Welcome back,</p>
          <h2 className="text-slate-900 dark:text-white text-lg font-bold leading-tight tracking-tight">{user.name}</h2>
        </div>
        <div className="flex w-20 items-center justify-end gap-2">
          <button onClick={() => setActiveModal('notifications')} className="flex items-center justify-center rounded-lg h-10 w-10 bg-primary/10 text-slate-900 dark:text-white">
            <Bell size={20} />
          </button>
          <button onClick={() => setCurrentScreen('settings')} className="flex items-center justify-center rounded-lg h-10 w-10 bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white">
            <SettingsIcon size={20} />
          </button>
        </div>
      </div>

      <main className="p-4 space-y-6">
        {/* Account Overview Card */}
        <div className="group relative overflow-hidden rounded-xl bg-slate-900 p-6 shadow-xl">
          <div className="absolute top-0 right-0 -mt-4 -mr-4 h-32 w-32 rounded-full bg-primary/20 blur-3xl"></div>
          <div className="relative z-10">
            <p className="text-primary text-sm font-medium uppercase tracking-wider">Total Balance</p>
            <h1 className="text-white text-3xl font-bold mt-1">{currency.symbol}{balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h1>
            <div className="flex items-center mt-4 gap-2 text-primary">
              <TrendingUp size={16} />
              <span className="text-xs font-medium">+2.4% from last month</span>
            </div>
          </div>
          <div className="mt-6 flex gap-3 relative z-10">
            <button onClick={() => { setActiveModal('addFunds'); setAmountInput(''); }} className="flex-1 bg-primary text-slate-900 font-bold py-2 rounded-lg text-sm">Add Funds</button>
            <button onClick={() => { setActiveModal('send'); setAmountInput(''); }} className="flex-1 bg-white/10 text-white font-bold py-2 rounded-lg text-sm border border-white/20">Send</button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Investment Summary */}
          <div className="flex flex-col rounded-xl bg-white dark:bg-slate-900 p-4 shadow-sm border border-slate-100 dark:border-slate-800">
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Investments</p>
                <p className="text-slate-900 dark:text-white text-xl font-bold">{currency.symbol}{totalInvestments.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
              </div>
              <div className={`p-2 rounded-lg ${isPositiveReturn ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-500' : 'bg-red-50 dark:bg-red-500/10 text-red-500'}`}>
                {isPositiveReturn ? <TrendingUp size={20} /> : <TrendingDown size={20} />}
              </div>
            </div>
            {/* Sparkline Placeholder */}
            <div className="h-16 w-full flex items-end gap-1 mb-4">
              {[50, 60, 40, 70, 80, 100, 75].map((h, i) => (
                <div key={i} className={`flex-1 rounded-t-sm ${i === 5 ? 'bg-primary' : 'bg-primary/30'}`} style={{ height: `${h}%` }}></div>
              ))}
            </div>
            <div className="flex justify-between items-center">
              <span className="text-[10px] text-slate-400 uppercase font-bold tracking-tighter">
                {isPositiveReturn ? '+' : ''}{currency.symbol}{Math.abs(investmentReturn).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
              <button onClick={() => setCurrentScreen('investments')} className="text-primary text-xs font-bold flex items-center gap-1">
                Portfolio <ArrowRight size={12} />
              </button>
            </div>
          </div>

          {/* Savings Goals Graph */}
          {savingsGoals.length > 0 && (
            <div className="flex flex-col rounded-xl bg-white dark:bg-slate-900 p-4 shadow-sm border border-slate-100 dark:border-slate-800">
              <h3 className="text-slate-900 dark:text-white text-lg font-bold mb-4">Savings Goals</h3>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={savingsGoals.map(g => ({ name: g.title, saved: g.saved, target: g.target }))} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 10 }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 10 }} />
                    <Tooltip 
                      cursor={{fill: 'rgba(241, 245, 249, 0.5)'}} 
                      contentStyle={{ borderRadius: '12px', border: 'none', backgroundColor: '#0f172a', color: '#f8fafc', fontSize: '12px' }} 
                    />
                    <Bar dataKey="saved" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={32} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>

        {/* AI Insights Card */}
        <section>
          <div onClick={() => setCurrentScreen('suggestions')} className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl p-5 text-white shadow-lg relative overflow-hidden cursor-pointer active:scale-[0.98] transition-transform">
            <div className="absolute top-0 right-0 -mt-4 -mr-4 h-24 w-24 rounded-full bg-white/10 blur-xl"></div>
            <div className="flex items-start justify-between relative z-10">
              <div className="flex items-start gap-3 flex-1">
                <div className="bg-white/20 p-2 rounded-lg shrink-0">
                  <Sparkles size={24} className="text-white" />
                </div>
                <div className="pr-4">
                  <h3 className="font-bold text-lg leading-tight mb-1">Smart Insights</h3>
                  <p className="text-indigo-100 text-xs leading-relaxed line-clamp-2">
                    {pastSuggestions.length > 0 
                      ? pastSuggestions[0].text 
                      : "Tap to see personalized AI financial suggestions based on your spending."}
                  </p>
                </div>
              </div>
              <ArrowRight size={20} className="text-white/80 shrink-0 mt-1" />
            </div>
          </div>
        </section>

        {/* Investment Options */}
        <section>
          <h3 className="text-slate-900 dark:text-white text-lg font-bold mb-4">Investment Options</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {investmentOptions.map((opt, i) => (
              <div key={i} className="bg-white dark:bg-slate-900 p-4 rounded-xl shadow-sm border border-slate-100 dark:border-slate-800">
                <h4 className="font-bold text-slate-900 dark:text-white mb-1">{opt.title}</h4>
                <p className="text-slate-500 dark:text-slate-400 text-xs mb-4">{opt.desc}</p>
                <button onClick={() => setRiskModal({ isOpen: true, title: opt.title, content: opt.risk })} className="text-primary text-xs font-bold">Learn More</button>
              </div>
            ))}
          </div>
        </section>

        {/* Recent Activity */}
        <section>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-slate-900 dark:text-white text-lg font-bold">Recent Activity</h3>
            <button onClick={() => setShowAllActivity(true)} className="text-primary text-sm font-medium">See All</button>
          </div>
          <div className="space-y-3">
            {transactions.slice(0, 5).map(tx => (
              <div key={tx.id} className="flex items-center justify-between p-3 bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <div className={`size-10 flex items-center justify-center rounded-full ${tx.type === 'income' ? 'bg-primary/10 text-primary' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'}`}>
                    {getCategoryIcon(tx.category)}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <p className="text-slate-900 dark:text-white text-sm font-bold">{tx.title}</p>
                      {tx.receipt && (
                        <button 
                          onClick={() => setViewingReceipt(tx.receipt!)}
                          className="text-primary hover:text-primary-dark transition-colors"
                        >
                          <Receipt size={14} />
                        </button>
                      )}
                    </div>
                    <p className="text-slate-500 dark:text-slate-400 text-xs">{formatTime(tx.date)}</p>
                  </div>
                </div>
                <p className={`font-bold ${tx.type === 'income' ? 'text-emerald-500' : 'text-red-500'}`}>
                  {tx.type === 'income' ? '+' : '-'}{currency.symbol}{tx.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
              </div>
            ))}
            {transactions.length === 0 && (
              <p className="text-center text-slate-500 dark:text-slate-400 text-sm py-4">No recent activity.</p>
            )}
          </div>
        </section>

        <InvestmentRiskModal 
          isOpen={riskModal.isOpen} 
          onClose={() => setRiskModal({ ...riskModal, isOpen: false })} 
          title={riskModal.title} 
          content={riskModal.content} 
        />

        {/* Financial Goals */}
        <section>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-slate-900 dark:text-white text-lg font-bold">Financial Goals</h3>
            <button onClick={() => { setEditingGoal(null); setActiveModal('goal'); }} className="text-primary text-sm font-bold">Add Goal</button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {savingsGoals.map(goal => (
              <GoalCard 
                key={goal.id} 
                goal={goal} 
                onEdit={(g) => { setEditingGoal(g); setActiveModal('goal'); }} 
                onDelete={handleDeleteGoal} 
                currencySymbol={currency.symbol}
              />
            ))}
          </div>
        </section>

        {/* Investment Options */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white dark:bg-slate-900 p-4 rounded-xl shadow-sm border border-slate-100 dark:border-slate-800">
            <h3 className="text-slate-900 dark:text-white text-lg font-bold mb-4">Income vs Expenses</h3>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={[
                  { name: 'Income', value: transactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0) },
                  { name: 'Expenses', value: transactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0) }
                ]}>
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8' }} />
                  <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ borderRadius: '8px', border: 'none', backgroundColor: '#1e293b', color: '#fff' }} />
                  <Bar dataKey="value" fill="#2563eb" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="bg-white dark:bg-slate-900 p-4 rounded-xl shadow-sm border border-slate-100 dark:border-slate-800">
            <h3 className="text-slate-900 dark:text-white text-lg font-bold mb-4">Expense Breakdown</h3>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={Object.entries(transactions.filter(t => t.type === 'expense').reduce((acc, t) => {
                      acc[t.category] = (acc[t.category] || 0) + t.amount;
                      return acc;
                    }, {} as Record<string, number>)).map(([name, value]) => ({ name, value }))}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={60}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {['#2563eb', '#3b82f6', '#f59e0b', '#ef4444', '#10b981'].map((color, index) => (
                      <Cell key={`cell-${index}`} fill={color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', backgroundColor: '#1e293b', color: '#fff' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        <section>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-slate-900 dark:text-white text-lg font-bold">Investment Options</h3>
          </div>
          <div className="flex overflow-x-auto gap-4 pb-4 snap-x hide-scrollbar">
            {/* Stocks Card */}
            <div className="min-w-[240px] snap-start flex flex-col rounded-xl bg-white dark:bg-slate-900 p-5 shadow-sm border border-slate-100 dark:border-slate-800">
              <div className="flex justify-between items-start mb-3">
                <div className="p-2 bg-blue-50 dark:bg-blue-500/10 text-blue-500 rounded-lg">
                  <LineChart size={24} />
                </div>
                <div className="flex items-center gap-1 text-emerald-500 bg-emerald-50 dark:bg-emerald-500/10 px-2 py-1 rounded-md text-xs font-bold">
                  <TrendingUp size={14} />
                  <span>+2.4%</span>
                </div>
              </div>
              <h4 className="text-slate-900 dark:text-white font-bold text-lg mb-1">Stocks</h4>
              <p className="text-slate-500 dark:text-slate-400 text-sm mb-4 line-clamp-2">Invest in individual companies and build your wealth over time.</p>
              <button onClick={() => setCurrentScreen('investments')} className="mt-auto w-full bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white py-2 rounded-lg font-semibold text-sm hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
                Learn More
              </button>
            </div>

            {/* Bonds Card */}
            <div className="min-w-[240px] snap-start flex flex-col rounded-xl bg-white dark:bg-slate-900 p-5 shadow-sm border border-slate-100 dark:border-slate-800">
              <div className="flex justify-between items-start mb-3">
                <div className="p-2 bg-purple-50 dark:bg-purple-500/10 text-purple-500 rounded-lg">
                  <Briefcase size={24} />
                </div>
                <div className="flex items-center gap-1 text-emerald-500 bg-emerald-50 dark:bg-emerald-500/10 px-2 py-1 rounded-md text-xs font-bold">
                  <TrendingUp size={14} />
                  <span>+0.8%</span>
                </div>
              </div>
              <h4 className="text-slate-900 dark:text-white font-bold text-lg mb-1">Bonds</h4>
              <p className="text-slate-500 dark:text-slate-400 text-sm mb-4 line-clamp-2">Stable, fixed-income investments for a balanced portfolio.</p>
              <button onClick={() => setCurrentScreen('investments')} className="mt-auto w-full bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white py-2 rounded-lg font-semibold text-sm hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
                Learn More
              </button>
            </div>

            {/* Crypto Card */}
            <div className="min-w-[240px] snap-start flex flex-col rounded-xl bg-white dark:bg-slate-900 p-5 shadow-sm border border-slate-100 dark:border-slate-800">
              <div className="flex justify-between items-start mb-3">
                <div className="p-2 bg-orange-50 dark:bg-orange-500/10 text-orange-500 rounded-lg">
                  <Bitcoin size={24} />
                </div>
                <div className="flex items-center gap-1 text-red-500 bg-red-50 dark:bg-red-500/10 px-2 py-1 rounded-md text-xs font-bold">
                  <TrendingDown size={14} />
                  <span>-1.2%</span>
                </div>
              </div>
              <h4 className="text-slate-900 dark:text-white font-bold text-lg mb-1">Crypto</h4>
              <p className="text-slate-500 dark:text-slate-400 text-sm mb-4 line-clamp-2">High-risk, high-reward digital assets for the modern investor.</p>
              <button onClick={() => setCurrentScreen('investments')} className="mt-auto w-full bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white py-2 rounded-lg font-semibold text-sm hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
                Learn More
              </button>
            </div>
          </div>
        </section>

        {/* Chat Section */}
        <section>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-slate-900 dark:text-white text-lg font-bold">Community Chat</h3>
          </div>
          <div className="h-64">
            <Chat />
          </div>
        </section>
      </main>

      {/* All Activity Modal */}
      {showAllActivity && (
        <div className="fixed inset-0 z-50 flex flex-col bg-background-light dark:bg-background-dark animate-in slide-in-from-bottom-full">
          <div className="flex items-center justify-between p-4 sticky top-0 bg-background-light dark:bg-background-dark z-10 border-b border-slate-200 dark:border-slate-800">
            <button onClick={() => setShowAllActivity(false)} className="flex items-center justify-center size-10 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors">
              <X size={24} />
            </button>
            <h2 className="text-lg font-bold leading-tight">All Activity</h2>
            <div className="w-10"></div>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {transactions.map(tx => (
              <div key={tx.id} className="group flex items-center justify-between p-3 bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <div className={`size-10 flex items-center justify-center rounded-full ${tx.type === 'income' ? 'bg-primary/10 text-primary' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'}`}>
                    {getCategoryIcon(tx.category)}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <p className="text-slate-900 dark:text-white text-sm font-bold">{tx.title}</p>
                      {tx.receipt && (
                        <button 
                          onClick={() => setViewingReceipt(tx.receipt!)}
                          className="text-primary hover:text-primary-dark transition-colors"
                        >
                          <Receipt size={14} />
                        </button>
                      )}
                    </div>
                    <p className="text-slate-500 dark:text-slate-400 text-xs">{formatTime(tx.date)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <p className={`font-bold ${tx.type === 'income' ? 'text-emerald-500' : 'text-red-500'}`}>
                    {tx.type === 'income' ? '+' : '-'}{currency.symbol}{tx.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </p>
                  <button 
                    onClick={() => { setTxToDelete(tx.id); setActiveModal('confirmDelete'); }}
                    className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Delete size={18} />
                  </button>
                </div>
              </div>
            ))}
            {transactions.length === 0 && (
              <p className="text-center text-slate-500 dark:text-slate-400 text-sm py-4">No activity found.</p>
            )}
          </div>
        </div>
      )}

      {/* Action Modals */}
      {activeModal === 'goal' && (
        <GoalModal 
          isOpen={true} 
          onClose={() => { setActiveModal(null); setEditingGoal(null); }} 
          onSave={handleSaveGoal} 
          goal={editingGoal} 
        />
      )}
      {(activeModal === 'addFunds' || activeModal === 'send') && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 w-full max-w-sm shadow-xl animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">{activeModal === 'addFunds' ? 'Add Funds' : 'Send Money'}</h3>
              <button onClick={() => setActiveModal(null)} className="p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400">
                <X size={20} />
              </button>
            </div>
            <div className="space-y-4">
              <p className="text-sm text-slate-500 dark:text-slate-400">Enter the amount to {activeModal === 'addFunds' ? 'add to' : 'send from'} your balance.</p>
              <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2">
                <span className="text-slate-500 dark:text-slate-400 mr-2">{currency.symbol}</span>
                <input 
                  type="number" 
                  value={amountInput} 
                  onChange={e => setAmountInput(e.target.value)}
                  className="flex-1 outline-none bg-transparent text-lg font-bold text-slate-900 dark:text-white"
                  placeholder="0.00"
                />
              </div>
              <button 
                onClick={activeModal === 'addFunds' ? handleAddFunds : handleSendFunds} 
                className="w-full bg-primary text-slate-900 py-3 rounded-xl font-bold flex items-center justify-center gap-2"
              >
                <Check size={20} />
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Notifications Modal */}
      {activeModal === 'notifications' && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/50 backdrop-blur-sm animate-in fade-in" onClick={() => setActiveModal(null)}>
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-t-3xl p-6 animate-in slide-in-from-bottom-full max-h-[80vh] flex flex-col" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">Notifications</h3>
              <button onClick={() => setActiveModal(null)} className="p-2 bg-slate-100 dark:bg-slate-800 rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700">
                <X size={20} />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto space-y-3 pb-4">
              <div className="text-center py-10 text-slate-500 dark:text-slate-400">
                <Bell size={48} className="mx-auto mb-4 opacity-20" />
                <p>You're all caught up!</p>
                <p className="text-sm mt-1">No new notifications at this time.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Receipt Viewer Modal */}
      {viewingReceipt && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-900/80 backdrop-blur-md p-4 animate-in fade-in">
          <div className="relative bg-white dark:bg-slate-900 rounded-2xl overflow-hidden max-w-sm w-full shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between p-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-slate-900 dark:text-white">Receipt Attachment</h3>
              <button onClick={() => setViewingReceipt(null)} className="p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400">
                <X size={20} />
              </button>
            </div>
            <div className="p-4 bg-slate-50 dark:bg-slate-800/50 flex items-center justify-center min-h-[300px]">
              <img src={viewingReceipt} alt="Receipt" className="max-w-full max-h-[60vh] object-contain rounded-lg shadow-sm" />
            </div>
            <div className="p-4 border-t border-slate-100 dark:border-slate-800">
              <button onClick={() => setViewingReceipt(null)} className="w-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 py-3 rounded-xl font-bold">Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Delete Modal */}
      {activeModal === 'confirmDelete' && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 w-full max-w-sm shadow-xl animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Remove Transaction</h3>
              <button onClick={() => setActiveModal(null)} className="p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400">
                <X size={20} />
              </button>
            </div>
            <div className="space-y-4">
              <p className="text-sm text-slate-500 dark:text-slate-400">Are you sure you want to remove this transaction? This will also adjust your balance.</p>
              <div className="flex gap-3">
                <button onClick={() => setActiveModal(null)} className="flex-1 bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white py-3 rounded-xl font-bold">Cancel</button>
                <button onClick={handleDeleteTx} className="flex-1 bg-red-500 text-white py-3 rounded-xl font-bold">Remove</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
