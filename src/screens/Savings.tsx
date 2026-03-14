import { MoreVertical, PlusCircle, TrendingUp, X, Check, Trash2, Edit2, ArrowRight, ArrowDownRight, ArrowUpRight, Target, History, Upload } from 'lucide-react';
import React, { useState, useEffect } from 'react';
import { useSettings } from '../context/SettingsContext';
import { useData } from '../context/DataContext';

export default function Savings() {
  const { currency } = useSettings();
  const { savingsGoals, addSavingsGoal, deleteSavingsGoal, updateSavingsGoal, savingsHistory, addSavingsHistory, balance, addTransaction } = useData();
  const [isAddingGoal, setIsAddingGoal] = useState(false);
  const [isEditingGoal, setIsEditingGoal] = useState(false);
  const [newGoal, setNewGoal] = useState({ title: '', target: '', desc: '', imgUrl: '' });
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  
  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(null);
  const [isMoreOptionsOpen, setIsMoreOptionsOpen] = useState(false);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [addFundsAmount, setAddFundsAmount] = useState('');
  const [sortOrder, setSortOrder] = useState<'progress_desc' | 'progress_asc' | 'target_desc' | 'target_asc'>('progress_desc');

  const totalSaved = savingsGoals.reduce((sum, goal) => sum + goal.saved, 0);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const selectedGoal = savingsGoals.find(g => g.id === selectedGoalId);

  useEffect(() => {
    if (isEditingGoal && selectedGoal) {
      setNewGoal({
        title: selectedGoal.title,
        target: selectedGoal.target.toString(),
        desc: selectedGoal.desc,
        imgUrl: selectedGoal.imgUrl
      });
    } else if (!isAddingGoal && !isEditingGoal) {
      setNewGoal({ title: '', target: '', desc: '', imgUrl: '' });
    }
  }, [isEditingGoal, isAddingGoal, selectedGoal]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 800;
          const MAX_HEIGHT = 800;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width;
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height;
              height = MAX_HEIGHT;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);
          
          // Compress to JPEG with 0.7 quality
          const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
          setNewGoal({ ...newGoal, imgUrl: dataUrl });
        };
        img.src = reader.result as string;
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveGoal = () => {
    const targetAmount = parseFloat(newGoal.target);
    if (!newGoal.title || isNaN(targetAmount) || targetAmount <= 0) {
      showToast('Please enter a valid title and target amount');
      return;
    }

    if (isEditingGoal && selectedGoalId) {
      updateSavingsGoal(selectedGoalId, {
        title: newGoal.title,
        target: targetAmount,
        desc: newGoal.desc || 'Savings goal',
        imgUrl: newGoal.imgUrl || 'https://images.unsplash.com/photo-1553729459-efe14ef6055d?auto=format&fit=crop&q=80&w=800'
      });
      setIsEditingGoal(false);
      showToast('Goal updated successfully');
    } else {
      addSavingsGoal({
        title: newGoal.title,
        target: targetAmount,
        saved: 0,
        desc: newGoal.desc || 'New savings goal',
        status: 'Just started',
        imgUrl: newGoal.imgUrl || 'https://images.unsplash.com/photo-1553729459-efe14ef6055d?auto=format&fit=crop&q=80&w=800'
      });
      setIsAddingGoal(false);
      showToast('Goal created successfully');
    }

    setNewGoal({ title: '', target: '', desc: '', imgUrl: '' });
  };

  const handleDeleteGoal = (id: string) => {
    deleteSavingsGoal(id);
    setSelectedGoalId(null);
    showToast('Goal deleted');
  };

  const handleAddFundsToGoal = (id: string) => {
    const amount = parseFloat(addFundsAmount);
    if (isNaN(amount) || amount <= 0) {
      showToast('Please enter a valid amount');
      return;
    }
    if (amount > balance) {
      showToast('Insufficient balance');
      return;
    }
    const goal = savingsGoals.find(g => g.id === id);
    if (goal) {
      updateSavingsGoal(id, { saved: goal.saved + amount });
      addTransaction({
        title: `Saved for ${goal.title}`,
        amount: amount,
        type: 'expense',
        category: 'Savings',
        date: new Date().toISOString(),
        note: `Contribution to ${goal.title}`
      });
      addSavingsHistory({
        goalId: goal.id,
        goalTitle: goal.title,
        amount: amount,
        date: new Date().toISOString()
      });
      setAddFundsAmount('');
      showToast(`Added ${currency.symbol}${amount} to ${goal.title}`);
    }
  };

  const handleClearCompleted = () => {
    const completedGoals = savingsGoals.filter(g => g.saved >= g.target);
    if (completedGoals.length === 0) {
      showToast('No completed goals to clear');
    } else {
      completedGoals.forEach(g => deleteSavingsGoal(g.id));
      showToast(`Cleared ${completedGoals.length} completed goal(s)`);
    }
    setIsMoreOptionsOpen(false);
  };

  const sortedGoals = [...savingsGoals].sort((a, b) => {
    const progressA = a.saved / a.target;
    const progressB = b.saved / b.target;
    
    switch (sortOrder) {
      case 'progress_desc': return progressB - progressA;
      case 'progress_asc': return progressA - progressB;
      case 'target_desc': return b.target - a.target;
      case 'target_asc': return a.target - b.target;
      default: return 0;
    }
  });

  return (
    <div className="w-full max-w-md mx-auto md:max-w-2xl lg:max-w-4xl flex flex-col min-h-screen bg-background-light dark:bg-background-dark relative transition-colors duration-200">
      {toastMessage && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 px-6 py-3 rounded-full shadow-lg z-[100] text-sm font-medium animate-in fade-in slide-in-from-top-4">
          {toastMessage}
        </div>
      )}
      <header className="flex items-center p-4 pb-2 justify-between sticky top-0 z-10 bg-background-light dark:bg-background-dark border-b border-slate-200 dark:border-slate-800 transition-colors duration-200">
        <div className="w-12"></div>
        <h2 className="text-slate-900 dark:text-white text-lg font-bold leading-tight tracking-tight flex-1 text-center">Savings Goals</h2>
        <div className="flex w-12 items-center justify-end">
          <button onClick={() => setIsMoreOptionsOpen(true)} className="flex size-12 cursor-pointer items-center justify-center rounded-lg bg-transparent text-slate-900 dark:text-white">
            <MoreVertical size={24} />
          </button>
        </div>
      </header>

      <main className="flex-1 pb-24">
        <section className="p-4">
          <div className="rounded-xl bg-slate-900 dark:bg-slate-800 p-6 text-white shadow-lg transition-colors duration-200">
            <p className="text-sm font-medium opacity-80 uppercase tracking-wider">Total Saved</p>
            <h1 className="text-4xl font-bold mt-1">{currency.symbol}{totalSaved.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h1>
            <div className="mt-4 flex items-center gap-2 text-primary">
              <TrendingUp size={16} />
              <span className="text-sm font-medium">+12% from last month</span>
            </div>
          </div>
        </section>

        <div className="flex items-center justify-between px-4 pb-3 pt-5">
          <h2 className="text-slate-900 dark:text-white text-[22px] font-bold leading-tight tracking-tight">Active Goals</h2>
          <button onClick={() => setIsAddingGoal(true)} className="flex items-center gap-2 text-primary font-semibold text-sm">
            <PlusCircle size={18} />
            Add New Goal
          </button>
        </div>

        {sortedGoals.map(goal => (
          <GoalItem 
            key={goal.id}
            title={goal.title}
            progress={Math.min(100, Math.round((goal.saved / goal.target) * 100))}
            desc={goal.desc}
            saved={`${currency.symbol}${goal.saved.toLocaleString()}`}
            target={`${currency.symbol}${goal.target.toLocaleString()}`}
            status={goal.status}
            imgUrl={goal.imgUrl}
            onViewDetails={() => setSelectedGoalId(goal.id)}
          />
        ))}

        <div className="px-4 py-8 text-center">
          <button onClick={handleClearCompleted} className="text-slate-400 dark:text-slate-500 text-sm font-medium hover:text-primary dark:hover:text-primary transition-colors">
            Clear Completed Goals
          </button>
        </div>
      </main>

      {/* Add/Edit Goal Modal */}
      {(isAddingGoal || isEditingGoal) && (
        <div className="fixed inset-0 z-[110] flex items-end justify-center bg-black/50 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-t-3xl p-6 animate-in slide-in-from-bottom-full border-t border-slate-200 dark:border-slate-800">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">{isEditingGoal ? 'Edit Goal' : 'Add New Goal'}</h3>
              <button onClick={() => { setIsAddingGoal(false); setIsEditingGoal(false); }} className="p-2 bg-slate-100 dark:bg-slate-800 rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
                <X size={20} />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">Goal Title</label>
                <input 
                  type="text" 
                  value={newGoal.title}
                  onChange={e => setNewGoal({...newGoal, title: e.target.value})}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-primary/50 transition-colors"
                  placeholder="e.g. New Laptop"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">Target Amount ({currency.symbol})</label>
                <input 
                  type="number" 
                  value={newGoal.target}
                  onChange={e => setNewGoal({...newGoal, target: e.target.value})}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-primary/50 transition-colors"
                  placeholder="2000"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">Description (Optional)</label>
                <input 
                  type="text" 
                  value={newGoal.desc}
                  onChange={e => setNewGoal({...newGoal, desc: e.target.value})}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-primary/50 transition-colors"
                  placeholder="MacBook Pro M3"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">Goal Image (Optional)</label>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    value={newGoal.imgUrl}
                    onChange={e => setNewGoal({...newGoal, imgUrl: e.target.value})}
                    className="flex-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-primary/50 transition-colors"
                    placeholder="Image URL"
                  />
                  <label className="flex items-center justify-center bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-4 rounded-xl cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors border border-slate-200 dark:border-slate-700" title="Upload Image">
                    <Upload size={20} />
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                  </label>
                </div>
                {newGoal.imgUrl && newGoal.imgUrl.startsWith('data:image') && (
                  <div className="mt-2 text-xs text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1">
                    <Check size={14} /> Image uploaded successfully
                  </div>
                )}
              </div>
            </div>

            <button 
              onClick={handleSaveGoal}
              className="w-full mt-6 bg-primary text-slate-900 h-14 rounded-2xl font-bold text-lg shadow-lg shadow-primary/20 flex items-center justify-center gap-2 hover:brightness-95 transition-all"
            >
              <Check size={20} />
              {isEditingGoal ? 'Save Changes' : 'Create Goal'}
            </button>
          </div>
        </div>
      )}

      {/* Goal Details Modal */}
      {selectedGoal && !isEditingGoal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-t-3xl overflow-hidden animate-in slide-in-from-bottom-full max-h-[90vh] flex flex-col border-t border-slate-200 dark:border-slate-800">
            <div className="relative h-48 w-full bg-cover bg-center" style={{ backgroundImage: `url("${selectedGoal.imgUrl}")` }}>
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
              <button onClick={() => setSelectedGoalId(null)} className="absolute top-4 right-4 p-2 bg-black/20 backdrop-blur-md rounded-full text-white hover:bg-black/40 transition-colors">
                <X size={20} />
              </button>
              <div className="absolute bottom-4 left-4 right-4">
                <h3 className="text-2xl font-bold text-white">{selectedGoal.title}</h3>
                <p className="text-white/80 text-sm">{selectedGoal.desc}</p>
              </div>
            </div>
            
            <div className="p-6 overflow-y-auto flex-1">
              <div className="flex justify-between items-end mb-2">
                <div>
                  <p className="text-slate-500 dark:text-slate-400 text-xs font-bold uppercase tracking-wider">Saved</p>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white">{currency.symbol}{selectedGoal.saved.toLocaleString()}</p>
                </div>
                <div className="text-right">
                  <p className="text-slate-500 dark:text-slate-400 text-xs font-bold uppercase tracking-wider">Target</p>
                  <p className="text-lg font-semibold text-slate-700 dark:text-slate-300">{currency.symbol}{selectedGoal.target.toLocaleString()}</p>
                </div>
              </div>
              
              <div className="h-3 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden mb-6">
                <div className="h-full bg-primary rounded-full" style={{ width: `${Math.min(100, Math.round((selectedGoal.saved / selectedGoal.target) * 100))}%` }}></div>
              </div>

              <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-100 dark:border-slate-800 mb-6 transition-colors">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-3">Add Funds</h4>
                <div className="flex gap-2">
                  <div className="flex-1 flex items-center border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 bg-white dark:bg-slate-900 transition-colors">
                    <span className="text-slate-500 dark:text-slate-400 mr-2">{currency.symbol}</span>
                    <input 
                      type="number" 
                      value={addFundsAmount}
                      onChange={e => setAddFundsAmount(e.target.value)}
                      className="flex-1 outline-none bg-transparent font-medium text-slate-900 dark:text-white"
                      placeholder="Amount"
                    />
                  </div>
                  <button onClick={() => handleAddFundsToGoal(selectedGoal.id)} className="bg-primary text-slate-900 px-4 rounded-xl font-bold flex items-center justify-center hover:brightness-95 transition-all">
                    Add
                  </button>
                </div>
              </div>

              <div className="flex gap-3 mt-auto">
                <button onClick={() => setIsEditingGoal(true)} className="flex-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
                  <Edit2 size={18} />
                  Edit
                </button>
                <button onClick={() => handleDeleteGoal(selectedGoal.id)} className="flex-1 bg-red-50 dark:bg-red-900/20 text-red-500 dark:text-red-400 py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors">
                  <Trash2 size={18} />
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* More Options Bottom Sheet */}
      {isMoreOptionsOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm animate-in fade-in" onClick={() => setIsMoreOptionsOpen(false)}>
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-t-3xl p-6 animate-in slide-in-from-bottom-full border-t border-slate-200 dark:border-slate-800" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">Options</h3>
              <button onClick={() => setIsMoreOptionsOpen(false)} className="p-2 bg-slate-100 dark:bg-slate-800 rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
                <X size={20} />
              </button>
            </div>
            <div className="space-y-2">
              <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl mb-4 transition-colors">
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">Sort By</p>
                <div className="grid grid-cols-2 gap-2">
                  <button onClick={() => { setSortOrder('progress_desc'); setIsMoreOptionsOpen(false); }} className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${sortOrder === 'progress_desc' ? 'bg-primary text-slate-900' : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'}`}>
                    <ArrowDownRight size={16} /> Progress
                  </button>
                  <button onClick={() => { setSortOrder('progress_asc'); setIsMoreOptionsOpen(false); }} className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${sortOrder === 'progress_asc' ? 'bg-primary text-slate-900' : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'}`}>
                    <ArrowUpRight size={16} /> Progress
                  </button>
                  <button onClick={() => { setSortOrder('target_desc'); setIsMoreOptionsOpen(false); }} className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${sortOrder === 'target_desc' ? 'bg-primary text-slate-900' : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'}`}>
                    <ArrowDownRight size={16} /> Target
                  </button>
                  <button onClick={() => { setSortOrder('target_asc'); setIsMoreOptionsOpen(false); }} className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${sortOrder === 'target_asc' ? 'bg-primary text-slate-900' : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'}`}>
                    <ArrowUpRight size={16} /> Target
                  </button>
                </div>
              </div>
              <button onClick={() => { setIsMoreOptionsOpen(false); setIsHistoryModalOpen(true); }} className="w-full flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors group mb-2">
                <span className="font-semibold text-slate-700 dark:text-slate-300">View History</span>
                <History size={18} className="text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-400" />
              </button>
              <button onClick={handleClearCompleted} className="w-full flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-colors group">
                <span className="font-semibold text-red-500 dark:text-red-400">Clear Completed Goals</span>
                <Trash2 size={18} className="text-red-400 dark:text-red-500 group-hover:text-red-500 dark:group-hover:text-red-400" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* History Modal */}
      {isHistoryModalOpen && (
        <div className="fixed inset-0 z-[120] flex items-end justify-center bg-black/50 backdrop-blur-sm animate-in fade-in" onClick={() => setIsHistoryModalOpen(false)}>
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-t-3xl p-6 animate-in slide-in-from-bottom-full max-h-[80vh] flex flex-col border-t border-slate-200 dark:border-slate-800" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">Savings History</h3>
              <button onClick={() => setIsHistoryModalOpen(false)} className="p-2 bg-slate-100 dark:bg-slate-800 rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
                <X size={20} />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto space-y-3 pb-4">
              {savingsHistory.length === 0 ? (
                <div className="text-center py-10 text-slate-500 dark:text-slate-400">
                  <History size={48} className="mx-auto mb-4 opacity-20" />
                  <p>No savings history yet.</p>
                  <p className="text-sm mt-1">Add funds to a goal to see it here.</p>
                </div>
              ) : (
                savingsHistory.map(item => (
                  <div key={item.id} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800 transition-colors">
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white">{item.goalTitle}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{new Date(item.date).toLocaleDateString()} at {new Date(item.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-emerald-600 dark:text-emerald-400">+{currency.symbol}{item.amount.toLocaleString()}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const GoalItem: React.FC<{ title: string, progress: number, desc: string, saved: string, target: string, status: string, imgUrl: string, onViewDetails: () => void }> = ({ title, progress, desc, saved, target, status, imgUrl, onViewDetails }) => {
  return (
    <div className="p-4 pt-2">
      <div className="flex flex-col rounded-xl overflow-hidden shadow-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 transition-colors duration-200">
        <div className="w-full bg-center bg-no-repeat aspect-[21/9] bg-cover" style={{ backgroundImage: `url("${imgUrl}")` }}></div>
        <div className="flex flex-col p-4">
          <div className="flex justify-between items-start mb-1">
            <h3 className="text-slate-900 dark:text-white text-lg font-bold">{title}</h3>
            <span className="bg-primary/20 text-primary px-2 py-0.5 rounded text-xs font-bold uppercase">{progress}%</span>
          </div>
          <p className="text-slate-500 dark:text-slate-400 text-sm mb-4">{desc}</p>
          <div className="flex flex-col gap-2">
            <div className="flex justify-between text-sm">
              <span className="font-medium text-slate-700 dark:text-slate-300">{saved} saved</span>
              <span className="text-slate-400 dark:text-slate-500">of {target}</span>
            </div>
            <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div className="h-full bg-primary rounded-full" style={{ width: `${progress}%` }}></div>
            </div>
            <div className="flex justify-between items-center mt-2">
              <p className="text-primary text-xs font-bold">{progress}% Complete</p>
              <button onClick={onViewDetails} className="flex items-center justify-center rounded-lg h-8 px-4 bg-primary text-slate-900 text-xs font-bold transition-transform active:scale-95 hover:brightness-95">
                View Details
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
