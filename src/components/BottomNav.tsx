import { Home, PieChart, Plus, Target, TrendingUp } from 'lucide-react';
import { ReactNode } from 'react';

export default function BottomNav({ currentScreen, setCurrentScreen }: { currentScreen: string, setCurrentScreen: (s: string) => void }) {
  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md px-6 py-3 z-50 transition-colors duration-200">
      <div className="flex justify-between items-center">
        <NavItem icon={<Home size={24} />} label="Home" isActive={currentScreen === 'home'} onClick={() => setCurrentScreen('home')} />
        <NavItem icon={<PieChart size={24} />} label="Reports" isActive={currentScreen === 'reports'} onClick={() => setCurrentScreen('reports')} />
        
        <button 
          onClick={() => setCurrentScreen('add')}
          className="relative -top-6 bg-primary text-slate-900 size-14 rounded-full flex items-center justify-center shadow-lg shadow-primary/30 active:scale-95 transition-transform"
        >
          <Plus size={32} strokeWidth={3} />
        </button>

        <NavItem icon={<TrendingUp size={24} />} label="Invest" isActive={currentScreen === 'investments'} onClick={() => setCurrentScreen('investments')} />
        <NavItem icon={<Target size={24} />} label="Savings" isActive={currentScreen === 'savings'} onClick={() => setCurrentScreen('savings')} />
      </div>
    </nav>
  );
}

function NavItem({ icon, label, isActive, onClick }: { icon: ReactNode, label: string, isActive: boolean, onClick: () => void }) {
  return (
    <button onClick={onClick} className={`flex flex-col items-center gap-1 transition-colors ${isActive ? 'text-primary' : 'text-slate-400 hover:text-primary'}`}>
      {icon}
      <span className="text-[10px] font-medium">{label}</span>
    </button>
  );
}
