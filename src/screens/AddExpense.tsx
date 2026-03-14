import React, { useState, ReactNode, useRef } from 'react';
import { X, Check, Utensils, Car, ShoppingBag, Home, Stethoscope, Ticket, Zap, Grid, Calendar, FileText, Camera, Delete, Briefcase, Gift, DollarSign, RefreshCw, MoreHorizontal, TrendingUp, Image as ImageIcon, ChevronDown } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { useData } from '../context/DataContext';
import { motion, AnimatePresence } from 'motion/react';

export default function AddExpense({ onClose }: { onClose: () => void }) {
  const { currency } = useSettings();
  const { addTransaction } = useData();
  const [type, setType] = useState<'expense' | 'income'>('expense');
  const [amount, setAmount] = useState('0');
  const [category, setCategory] = useState('Food');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [showKeypad, setShowKeypad] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleKeypad = (val: string) => {
    if (val === 'back') {
      setAmount(prev => prev.length > 1 ? prev.slice(0, -1) : '0');
    } else if (val === '.') {
      if (!amount.includes('.')) setAmount(prev => prev + val);
    } else {
      setAmount(prev => prev === '0' ? val : prev + val);
    }
  };

  const handleSave = async () => {
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      setToastMessage('Please enter a valid amount');
      setTimeout(() => setToastMessage(null), 3000);
      return;
    }

    let receiptBase64 = '';
    if (receiptFile) {
      receiptBase64 = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.readAsDataURL(receiptFile);
      });
    }

    addTransaction({
      title: note || category,
      amount: numAmount,
      type: type,
      category,
      date: new Date(date).toISOString(),
      note,
      receipt: receiptBase64 || undefined
    });
    
    onClose();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setReceiptFile(e.target.files[0]);
    }
  };

  const expenseCategories = [
    { icon: <Utensils />, label: 'Food' },
    { icon: <Car />, label: 'Transport' },
    { icon: <ShoppingBag />, label: 'Shopping' },
    { icon: <Home />, label: 'Rent' },
    { icon: <Stethoscope />, label: 'Health' },
    { icon: <Ticket />, label: 'Leisure' },
    { icon: <Zap />, label: 'Utilities' },
    { icon: <Grid />, label: 'More' }
  ];

  const incomeCategories = [
    { icon: <Briefcase />, label: 'Salary' },
    { icon: <DollarSign />, label: 'Freelance' },
    { icon: <Gift />, label: 'Gifts' },
    { icon: <TrendingUp />, label: 'Dividends' },
    { icon: <RefreshCw />, label: 'Refunds' },
    { icon: <MoreHorizontal />, label: 'Other' }
  ];

  const currentCategories = type === 'expense' ? expenseCategories : incomeCategories;

  // Ensure category is valid when switching types
  if (type === 'income' && !incomeCategories.find(c => c.label === category)) {
    setCategory('Salary');
  } else if (type === 'expense' && !expenseCategories.find(c => c.label === category)) {
    setCategory('Food');
  }

  return (
    <div className="w-full max-w-md mx-auto md:max-w-2xl lg:max-w-4xl min-h-screen bg-slate-50 dark:bg-slate-900 flex flex-col relative font-sans transition-colors duration-200">
      {toastMessage && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-6 py-3 rounded-full shadow-2xl z-[100] text-sm font-medium animate-in fade-in slide-in-from-top-4">
          {toastMessage}
        </div>
      )}
      
      {/* Header */}
      <div className="flex items-center justify-between p-4 sticky top-0 bg-slate-50/80 dark:bg-slate-900/80 backdrop-blur-md z-10">
        <button onClick={onClose} className="flex items-center justify-center size-10 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors">
          <X size={24} className="text-slate-600 dark:text-slate-400" />
        </button>
        <div className="flex bg-slate-200/50 dark:bg-slate-800/50 p-1 rounded-2xl backdrop-blur-sm">
          <button 
            onClick={() => setType('expense')}
            className={`px-6 py-2 text-xs font-bold rounded-xl transition-all duration-300 ${type === 'expense' ? 'bg-white dark:bg-slate-700 text-red-500 shadow-md scale-105' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'}`}
          >
            EXPENSE
          </button>
          <button 
            onClick={() => setType('income')}
            className={`px-6 py-2 text-xs font-bold rounded-xl transition-all duration-300 ${type === 'income' ? 'bg-white dark:bg-slate-700 text-emerald-500 shadow-md scale-105' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'}`}
          >
            INCOME
          </button>
        </div>
        <button onClick={handleSave} className="flex items-center justify-center size-10 rounded-full bg-emerald-500 text-white shadow-lg shadow-emerald-200 dark:shadow-none hover:scale-110 active:scale-95 transition-all">
          <Check size={24} />
        </button>
      </div>

      <main className="flex-1 overflow-y-auto pb-32">
        {/* Amount Display */}
        <div 
          onClick={() => setShowKeypad(true)}
          className="flex flex-col items-center py-12 px-4 cursor-pointer group"
        >
          <span className="text-slate-400 font-bold text-[10px] uppercase tracking-[0.2em] mb-2 group-hover:text-primary transition-colors">Tap to Enter Amount</span>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-light text-slate-400">{currency.code}</span>
            <h1 className={`text-7xl font-black tracking-tighter transition-all duration-500 ${type === 'income' ? 'text-emerald-500' : 'text-red-500'} ${showKeypad ? 'scale-110' : ''}`}>
              {amount}
            </h1>
          </div>
          <div className="mt-6 flex gap-2">
            {['10', '50', '100'].map(val => (
              <button 
                key={val}
                onClick={(e) => { e.stopPropagation(); setAmount(prev => (parseFloat(prev) + parseInt(val)).toString()); }}
                className="px-4 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full text-xs font-bold text-slate-600 dark:text-slate-300 hover:border-primary dark:hover:border-primary hover:text-primary dark:hover:text-primary transition-all active:scale-90"
              >
                +{val}
              </button>
            ))}
            <button 
              onClick={(e) => { e.stopPropagation(); setAmount('0'); }}
              className="px-4 py-1.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full text-xs font-bold text-slate-400 dark:text-slate-500 hover:text-red-500 dark:hover:text-red-400 transition-all"
            >
              Clear
            </button>
          </div>
        </div>

        {/* Categories Grid */}
        <section className="px-6 mb-10">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Select Category</h3>
            <span className="text-[10px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-md">{category}</span>
          </div>
          <div className="grid grid-cols-4 gap-4">
            {currentCategories.map((cat) => (
              <CategoryItem 
                key={cat.label}
                icon={cat.icon} 
                label={cat.label} 
                active={category === cat.label} 
                onClick={() => setCategory(cat.label)} 
              />
            ))}
          </div>
        </section>

        {/* Details Cards */}
        <section className="px-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm flex flex-col gap-1 relative overflow-hidden">
              <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Date</span>
              <div className="flex items-center gap-2">
                <Calendar size={14} className="text-primary" />
                <input 
                  type="date" 
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="text-xs font-bold text-slate-900 dark:text-white bg-transparent outline-none border-none p-0 focus:ring-0 w-full"
                />
              </div>
            </div>
            <div 
              onClick={() => fileInputRef.current?.click()}
              className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col gap-1 ${receiptFile ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-100 dark:border-emerald-500/20 shadow-sm' : 'bg-white dark:bg-slate-800 border-slate-100 dark:border-slate-700 shadow-sm hover:border-primary/30 dark:hover:border-primary/30'}`}
            >
              <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Receipt</span>
              <div className="flex items-center gap-2">
                {receiptFile ? (
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="size-6 rounded bg-emerald-100 dark:bg-emerald-500/20 flex items-center justify-center overflow-hidden shrink-0">
                      <img src={URL.createObjectURL(receiptFile)} alt="Receipt preview" className="w-full h-full object-cover" />
                    </div>
                    <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400 truncate">Attached</span>
                  </div>
                ) : (
                  <>
                    <Camera size={14} className="text-slate-400" />
                    <span className="text-xs font-bold text-slate-400">Add Photo</span>
                  </>
                )}
              </div>
            </div>
          </div>
          
          <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm">
            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-2">Note</span>
            <div className="flex items-center gap-3">
              <FileText size={18} className="text-slate-300 dark:text-slate-500" />
              <input 
                className="flex-1 bg-transparent border-none p-0 focus:ring-0 text-sm font-bold text-slate-900 dark:text-white placeholder:text-slate-200 dark:placeholder:text-slate-600 outline-none" 
                placeholder="What was this for?" 
                type="text" 
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>
          </div>
        </section>

        <div className="mt-8 px-6">
          <button 
            onClick={handleSave} 
            className={`w-full h-16 rounded-2xl font-black text-sm uppercase tracking-[0.2em] shadow-2xl transition-all active:scale-95 flex items-center justify-center gap-3 ${type === 'income' ? 'bg-emerald-500 text-white shadow-emerald-200 dark:shadow-none' : 'bg-red-500 text-white shadow-red-200 dark:shadow-none'}`}
          >
            Save Transaction
          </button>
        </div>
      </main>

      {/* Keypad Pop-up */}
      <AnimatePresence>
        {showKeypad && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowKeypad(false)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] z-[100]"
            />
            <motion.section 
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed bottom-0 left-0 right-0 z-[101] px-6 pb-8 pt-4 bg-white dark:bg-slate-900 rounded-t-[40px] shadow-2xl border-t border-slate-100 dark:border-slate-800"
            >
              <div className="flex justify-center mb-4">
                <div className="w-12 h-1 bg-slate-200 dark:bg-slate-700 rounded-full" />
              </div>
              <div className="flex justify-between items-center mb-6 px-2">
                <div className="flex flex-col">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Amount</span>
                  <div className="flex items-baseline gap-1">
                    <span className="text-sm font-bold text-slate-400">{currency.code}</span>
                    <span className={`text-2xl font-black ${type === 'income' ? 'text-emerald-500' : 'text-red-500'}`}>{amount}</span>
                  </div>
                </div>
                <button 
                  onClick={() => setShowKeypad(false)}
                  className={`px-6 py-2 rounded-xl font-bold text-xs uppercase tracking-widest shadow-lg ${type === 'income' ? 'bg-emerald-500 text-white shadow-emerald-200 dark:shadow-none' : 'bg-red-500 text-white shadow-red-200 dark:shadow-none'}`}
                >
                  Done
                </button>
              </div>
              <div className="grid grid-cols-3 gap-1">
                {['1','2','3','4','5','6','7','8','9','.','0'].map(key => (
                  <button 
                    key={key} 
                    onClick={() => handleKeypad(key)} 
                    className="h-16 flex items-center justify-center text-xl font-black text-slate-900 dark:text-white rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800 active:bg-primary/10 active:scale-95 transition-all"
                  >
                    {key}
                  </button>
                ))}
                <button 
                  onClick={() => handleKeypad('back')} 
                  className="h-16 flex items-center justify-center rounded-2xl hover:bg-red-50 dark:hover:bg-red-500/10 active:scale-95 transition-all group"
                >
                  <Delete size={24} className="text-slate-300 dark:text-slate-600 group-hover:text-red-500 transition-colors" />
                </button>
              </div>
            </motion.section>
          </>
        )}
      </AnimatePresence>

      <input 
        type="file" 
        accept="image/*" 
        className="hidden" 
        ref={fileInputRef}
        onChange={handleFileChange}
      />
    </div>
  );
}

const CategoryItem: React.FC<{ icon: ReactNode, label: string, active?: boolean, onClick?: () => void }> = ({ icon, label, active = false, onClick }) => {
  return (
    <div onClick={onClick} className="flex flex-col items-center gap-2 group cursor-pointer">
      <div className={`size-14 rounded-2xl flex items-center justify-center transition-all duration-300 ${active ? 'bg-primary text-slate-900 shadow-lg shadow-primary/30 scale-110' : 'bg-white dark:bg-slate-800 text-slate-400 border border-slate-100 dark:border-slate-700 hover:border-primary/30 dark:hover:border-primary/30 hover:text-primary dark:hover:text-primary shadow-sm'}`}>
        {React.cloneElement(icon as React.ReactElement, { size: 20 })}
      </div>
      <span className={`text-[10px] uppercase tracking-tighter ${active ? 'font-black text-slate-900 dark:text-white' : 'font-bold text-slate-400'}`}>{label}</span>
    </div>
  );
}
