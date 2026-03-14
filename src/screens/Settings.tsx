import { PieChart, Banknote, Bell, Download, Shield, LogOut, ChevronRight, X, ArrowLeft, Moon } from 'lucide-react';
import { ReactNode, useState, useEffect } from 'react';
import { useSettings, Theme } from '../context/SettingsContext';
import { useData } from '../context/DataContext';
import { auth } from '../firebase';
import { signOut, updatePassword, reauthenticateWithCredential, EmailAuthProvider } from 'firebase/auth';

const CURRENCIES = [
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'ETB', symbol: 'ETB', name: 'Ethiopian Birr' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
];

export default function Settings({ setCurrentScreen }: { setCurrentScreen: (s: string) => void }) {
  const { currency, setCurrency, notifications, setNotifications, budgetLimit, setBudgetLimit, theme, setTheme } = useSettings();
  const { transactions, user } = useData();
  const [activeModal, setActiveModal] = useState<'currency' | 'budget' | 'security' | 'logout' | 'theme' | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [tempBudget, setTempBudget] = useState(budgetLimit.toString());
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');

  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => setToastMessage(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toastMessage]);

  const handleExport = () => {
    if (transactions.length === 0) {
      setToastMessage('No data to export.');
      return;
    }

    const headers = ['Date', 'Title', 'Category', 'Type', 'Amount', 'Note'];
    const csvContent = [
      headers.join(','),
      ...transactions.map(t => 
        `"${new Date(t.date).toLocaleDateString()}","${t.title}","${t.category}","${t.type}",${t.amount},"${t.note || ''}"`
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `transactions_export_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    setToastMessage('Data exported successfully as CSV.');
  };
  
  const handleSaveBudget = () => {
    const val = parseFloat(tempBudget);
    if (!isNaN(val)) {
      setBudgetLimit(val);
      setActiveModal(null);
      setToastMessage('Budget limit updated.');
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setActiveModal(null);
      window.location.reload();
    } catch (err) {
      console.error('Logout error:', err);
      setToastMessage('Failed to log out.');
    }
  };

  const handleChangePin = async () => {
    if (newPin !== confirmPin) {
      setToastMessage('New PINs do not match.');
      return;
    }
    if (newPin.length !== 4) {
      setToastMessage('PIN must be 4 digits.');
      return;
    }

    try {
      const user = auth.currentUser;
      if (!user || !user.email) return;

      const credential = EmailAuthProvider.credential(user.email, `PIN_${currentPin}_SECURE`);
      await reauthenticateWithCredential(user, credential);
      await updatePassword(user, `PIN_${newPin}_SECURE`);
      
      setToastMessage('PIN updated successfully.');
      setActiveModal(null);
      setCurrentPin('');
      setNewPin('');
      setConfirmPin('');
    } catch (err) {
      console.error('Change PIN error:', err);
      setToastMessage('Failed to change PIN. Check current PIN.');
    }
  };

  return (
    <div className="w-full max-w-md mx-auto md:max-w-2xl lg:max-w-4xl flex flex-col min-h-screen bg-white dark:bg-slate-900 transition-colors duration-200">
      {toastMessage && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-6 py-3 rounded-full shadow-lg z-[100] text-sm font-medium animate-in fade-in slide-in-from-top-4">
          {toastMessage}
        </div>
      )}

      <header className="flex items-center p-4 pb-2 justify-between sticky top-0 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md z-10">
        <button onClick={() => setCurrentScreen('home')} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
          <ArrowLeft size={24} className="text-slate-900 dark:text-white" />
        </button>
        <h2 className="text-slate-900 dark:text-white text-lg font-bold leading-tight tracking-tight flex-1 text-center">Settings</h2>
        <div className="w-10"></div>
      </header>

      <main className="flex-1 pb-24">
        <section className="px-4 py-4">
          <div 
            onClick={() => setCurrentScreen('profile')}
            className="flex items-center gap-4 mb-6 p-4 rounded-xl bg-primary/10 border border-primary/20 cursor-pointer hover:bg-primary/20 transition-colors group"
          >
            <div className="size-14 rounded-full overflow-hidden border-2 border-primary shrink-0">
              <img alt="User avatar" className="w-full h-full object-cover" src={user.avatar} />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-lg truncate dark:text-white">{user.name}</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 truncate">{user.email}</p>
            </div>
            <ChevronRight className="text-primary group-hover:translate-x-1 transition-transform" size={20} />
          </div>

          <SectionTitle title="Financial Preferences" />
          <div className="space-y-1">
            <SettingsItem icon={<PieChart />} title="Budget Limits" desc={`Current limit: ${currency.symbol}${budgetLimit}`} onClick={() => setActiveModal('budget')} />
            <SettingsItem icon={<Banknote />} title="Currency Preferences" desc={`${currency.code} (${currency.symbol})`} onClick={() => setActiveModal('currency')} />
          </div>

          <SectionTitle title="Application" />
          <div className="space-y-1">
            <SettingsItem icon={<Moon />} title="Theme" desc={`Current: ${theme.charAt(0).toUpperCase() + theme.slice(1)}`} onClick={() => setActiveModal('theme')} />
            <div onClick={() => setNotifications(!notifications)} className="flex items-center gap-4 bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 p-4 rounded-xl transition-colors cursor-pointer group">
              <div className="text-primary flex items-center justify-center rounded-lg bg-primary/10 shrink-0 size-10">
                <Bell size={20} />
              </div>
              <div className="flex flex-col flex-1">
                <p className="text-base font-semibold leading-none mb-1 dark:text-white">Notification Settings</p>
                <p className="text-slate-500 dark:text-slate-400 text-xs">Alerts, weekly summaries & tips</p>
              </div>
              <div className="relative inline-flex items-center cursor-pointer">
                <div className={`w-10 h-5 rounded-full transition-colors ${notifications ? 'bg-primary' : 'bg-slate-300 dark:bg-slate-600'}`}></div>
                <div className={`absolute w-3 h-3 bg-white rounded-full transition-all ${notifications ? 'left-6' : 'left-1'}`}></div>
              </div>
            </div>
            <SettingsItem icon={<Download />} title="Export Data" desc="CSV, PDF, or JSON exports" onClick={handleExport} />
          </div>

          <SectionTitle title="Security & Privacy" />
          <div className="space-y-1">
            <SettingsItem icon={<Shield />} title="Account Security" desc="2FA, Biometrics & Passwords" onClick={() => setActiveModal('security')} />
            <div onClick={() => setActiveModal('logout')} className="flex items-center gap-4 bg-slate-50 dark:bg-slate-800/50 hover:bg-red-50 dark:hover:bg-red-500/10 p-4 rounded-xl transition-colors cursor-pointer group">
              <div className="text-red-500 flex items-center justify-center rounded-lg bg-red-500/10 shrink-0 size-10">
                <LogOut size={20} />
              </div>
              <div className="flex flex-col flex-1">
                <p className="text-base font-semibold leading-none mb-1 text-red-500">Log Out</p>
                <p className="text-slate-500 dark:text-slate-400 text-xs">Sign out of all devices</p>
              </div>
            </div>
          </div>

          <div className="mt-8 text-center">
            <p className="text-slate-400 text-xs">Version 2.4.1 (Build 882)</p>
          </div>
        </section>
      </main>

      {/* Modals */}
      {activeModal === 'currency' && (
        <Modal title="Select Currency" onClose={() => setActiveModal(null)}>
          <div className="space-y-2">
            {CURRENCIES.map(c => (
              <button 
                key={c.code}
                onClick={() => { setCurrency(c); setActiveModal(null); setToastMessage('Currency updated.'); }}
                className={`w-full flex items-center justify-between p-3 rounded-xl border ${currency.code === c.code ? 'border-primary bg-primary/10' : 'border-slate-100 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
              >
                <span className="font-medium dark:text-white">{c.name}</span>
                <span className="text-slate-500 dark:text-slate-400">{c.code} ({c.symbol})</span>
              </button>
            ))}
          </div>
        </Modal>
      )}

      {activeModal === 'theme' && (
        <Modal title="Select Theme" onClose={() => setActiveModal(null)}>
          <div className="space-y-2">
            {(['light', 'dark', 'system'] as Theme[]).map(t => (
              <button 
                key={t}
                onClick={() => { setTheme(t); setActiveModal(null); setToastMessage('Theme updated.'); }}
                className={`w-full flex items-center justify-between p-3 rounded-xl border ${theme === t ? 'border-primary bg-primary/10' : 'border-slate-100 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
              >
                <span className="font-medium capitalize dark:text-white">{t}</span>
              </button>
            ))}
          </div>
        </Modal>
      )}

      {activeModal === 'budget' && (
        <Modal title="Set Budget Limit" onClose={() => setActiveModal(null)}>
          <div className="space-y-4">
            <p className="text-sm text-slate-500 dark:text-slate-400">Enter your monthly spending limit.</p>
            <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2">
              <span className="text-slate-500 dark:text-slate-400 mr-2">{currency.symbol}</span>
              <input 
                type="number" 
                value={tempBudget} 
                onChange={e => setTempBudget(e.target.value)}
                className="flex-1 outline-none bg-transparent dark:text-white"
              />
            </div>
            <button onClick={handleSaveBudget} className="w-full bg-primary text-slate-900 py-3 rounded-xl font-bold">Save Limit</button>
          </div>
        </Modal>
      )}

      {activeModal === 'security' && (
        <Modal title="Account Security" onClose={() => setActiveModal(null)}>
          <div className="space-y-4">
            <p className="text-sm text-slate-500 dark:text-slate-400">Change your 4-digit PIN.</p>
            <input 
              type="password" 
              placeholder="Current PIN" 
              value={currentPin} 
              onChange={e => setCurrentPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
              className="w-full border border-slate-200 dark:border-slate-700 bg-transparent dark:text-white rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-primary/50"
            />
            <input 
              type="password" 
              placeholder="New PIN" 
              value={newPin} 
              onChange={e => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
              className="w-full border border-slate-200 dark:border-slate-700 bg-transparent dark:text-white rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-primary/50"
            />
            <input 
              type="password" 
              placeholder="Confirm New PIN" 
              value={confirmPin} 
              onChange={e => setConfirmPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
              className="w-full border border-slate-200 dark:border-slate-700 bg-transparent dark:text-white rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-primary/50"
            />
            <button onClick={handleChangePin} className="w-full bg-primary text-slate-900 py-3 rounded-xl font-bold">Update PIN</button>
          </div>
        </Modal>
      )}

      {activeModal === 'logout' && (
        <Modal title="Log Out" onClose={() => setActiveModal(null)}>
          <div className="space-y-4">
            <p className="text-sm text-slate-500 dark:text-slate-400">Are you sure you want to log out of all devices?</p>
            <button onClick={handleLogout} className="w-full bg-red-500 text-white py-3 rounded-xl font-bold">Yes, Log Out</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

function SectionTitle({ title }: { title: string }) {
  return <h3 className="text-slate-500 dark:text-slate-400 text-xs font-bold uppercase tracking-widest px-1 pb-3 pt-6">{title}</h3>;
}

function SettingsItem({ icon, title, desc, onClick }: { icon: ReactNode, title: string, desc: string, onClick?: () => void }) {
  return (
    <div onClick={onClick} className="flex items-center gap-4 bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 p-4 rounded-xl transition-colors cursor-pointer group">
      <div className="text-primary flex items-center justify-center rounded-lg bg-primary/10 shrink-0 size-10">
        {icon}
      </div>
      <div className="flex flex-col flex-1">
        <p className="text-base font-semibold leading-none mb-1 dark:text-white">{title}</p>
        <p className="text-slate-500 dark:text-slate-400 text-xs">{desc}</p>
      </div>
      <ChevronRight className="text-slate-400 group-hover:translate-x-1 transition-transform" size={20} />
    </div>
  );
}

function Modal({ title, children, onClose }: { title: string, children: ReactNode, onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 animate-in fade-in">
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 w-full max-w-sm shadow-xl animate-in zoom-in-95 duration-200">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold dark:text-white">{title}</h3>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400">
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
