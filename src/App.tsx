import React, { useState } from 'react';
import BottomNav from './components/BottomNav';
import Dashboard from './screens/Dashboard';
import AddExpense from './screens/AddExpense';
import Reports from './screens/Reports';
import Savings from './screens/Savings';
import Settings from './screens/Settings';
import Investments from './screens/Investments';
import Suggestions from './screens/Suggestions';
import Profile from './screens/Profile';
import Auth from './screens/Auth';
import { SettingsProvider } from './context/SettingsContext';
import { DataProvider, useData } from './context/DataContext';
import { motion, AnimatePresence } from 'motion/react';
import { Loader2 } from 'lucide-react';

export default function App() {
  return (
    <SettingsProvider>
      <DataProvider>
        <AppContent />
      </DataProvider>
    </SettingsProvider>
  );
}

function AppContent() {
  const [currentScreen, setCurrentScreen] = useState('home');
  const { currentUser, authLoading } = useData();

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background-light dark:bg-background-dark flex items-center justify-center">
        <Loader2 className="animate-spin text-primary" size={40} />
      </div>
    );
  }

  if (!currentUser) {
    return <Auth />;
  }

  const renderScreen = () => {
    switch (currentScreen) {
      case 'home': return <Dashboard setCurrentScreen={setCurrentScreen} />;
      case 'reports': return <Reports />;
      case 'add': return <AddExpense onClose={() => setCurrentScreen('home')} />;
      case 'savings': return <Savings />;
      case 'settings': return <Settings setCurrentScreen={setCurrentScreen} />;
      case 'investments': return <Investments />;
      case 'suggestions': return <Suggestions setCurrentScreen={setCurrentScreen} />;
      case 'profile': return <Profile setCurrentScreen={setCurrentScreen} />;
      default: return <Dashboard setCurrentScreen={setCurrentScreen} />;
    }
  };

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark font-display text-slate-900 dark:text-slate-50 pb-20 overflow-x-hidden transition-colors duration-200">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentScreen}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
          className="w-full h-full"
        >
          {renderScreen()}
        </motion.div>
      </AnimatePresence>
      {currentScreen !== 'add' && (
        <BottomNav currentScreen={currentScreen} setCurrentScreen={setCurrentScreen} />
      )}
    </div>
  );
}
