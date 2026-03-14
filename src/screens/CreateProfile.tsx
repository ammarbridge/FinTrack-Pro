import React, { useState } from 'react';
import { ArrowLeft, UserCheck } from 'lucide-react';
import { useData } from '../context/DataContext';
import { doc, updateDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';

export default function CreateProfile({ onComplete, fullName, setFullName }: { onComplete: () => void, fullName: string, setFullName: (name: string) => void }) {
  const handleContinue = () => {
    if (!fullName.trim()) return;
    onComplete();
  };

  return (
    <div className="w-full max-w-md mx-auto md:max-w-2xl lg:max-w-4xl min-h-screen flex flex-col p-3 bg-background-light dark:bg-background-dark justify-between transition-colors duration-200">
      <div>
        <nav className="flex items-center pb-1">
          <button className="flex items-center justify-center p-1.5 rounded-full hover:bg-primary/10 dark:hover:bg-primary/20 transition-colors text-slate-900 dark:text-white">
            <ArrowLeft size={18} />
          </button>
        </nav>
        
        <header className="mb-4">
          <h1 className="text-2xl font-bold tracking-tight mb-1 text-slate-900 dark:text-white">What's your name?</h1>
          <p className="text-slate-600 dark:text-slate-400 text-xs leading-relaxed">
            This is how you'll appear in the app.
          </p>
        </header>

        <div className="space-y-3">
          <div className="flex flex-col gap-0.5">
            <label className="text-[10px] font-semibold text-slate-700 dark:text-slate-300 ml-1" htmlFor="full-name">
              Full Name
            </label>
            <input 
              className="block w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white h-11 px-3 text-sm focus:ring-2 focus:ring-primary focus:border-primary transition-all placeholder:text-slate-400 dark:placeholder:text-slate-500" 
              id="full-name" 
              name="full-name" 
              placeholder="Enter your full name" 
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>
        </div>
      </div>

      <footer className="pt-2 pb-2">
        <button 
          onClick={handleContinue}
          disabled={!fullName.trim()}
          className="w-full bg-primary hover:bg-primary/90 text-slate-900 font-bold text-sm h-11 rounded-xl transition-all shadow-lg shadow-primary/20 active:scale-[0.98] disabled:opacity-50"
        >
          Continue
        </button>
        <p className="text-center text-[9px] text-slate-500 dark:text-slate-400 mt-1.5 px-4">
          By continuing, you agree to our <a className="underline" href="#">Terms of Service</a> and <a className="underline" href="#">Privacy Policy</a>.
        </p>
      </footer>
    </div>
  );
}
