import React, { useState } from 'react';
import { auth, db } from '../firebase';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword 
} from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { Phone, Lock, ArrowRight, Loader2, AlertCircle, ArrowLeft, Key, Eye, EyeOff, ShieldCheck, LockKeyhole } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import CreateProfile from './CreateProfile';

type AuthStep = 'phone' | 'pin' | 'profile';

const countries = [
  { code: '+251', name: 'Ethiopia', flag: '🇪🇹' },
  { code: '+1', name: 'USA', flag: '🇺🇸' },
  { code: '+44', name: 'UK', flag: '🇬🇧' },
  { code: '+254', name: 'Kenya', flag: '🇰🇪' },
  { code: '+234', name: 'Nigeria', flag: '🇳🇬' },
  { code: '+971', name: 'UAE', flag: '🇦🇪' },
  { code: '+966', name: 'Saudi Arabia', flag: '🇸🇦' },
  { code: '+27', name: 'South Africa', flag: '🇿🇦' },
  { code: '+91', name: 'India', flag: '🇮🇳' },
  { code: '+49', name: 'Germany', flag: '🇩🇪' },
  { code: '+33', name: 'France', flag: '🇫🇷' },
];

export default function Auth() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [step, setStep] = useState<AuthStep>('phone');
  const [countryCode, setCountryCode] = useState('+251');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPin, setShowPin] = useState(false);

  const formatPhoneToEmail = (phone: string) => {
    const cleanPhone = phone.replace(/\D/g, '');
    return `${cleanPhone}@app.internal`;
  };

  const formatPinToPassword = (pin: string) => {
    return `PIN_${pin}_SECURE`;
  };

  const handleNextStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (phoneNumber.length < 7) {
      setError('Please enter a valid phone number');
      return;
    }
    setError(null);
    if (isSignUp) {
      setStep('profile');
    } else {
      setStep('pin');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.length !== 4) {
      setError('PIN must be 4 digits');
      return;
    }

    setLoading(true);
    setError(null);

    const fullPhone = countryCode + phoneNumber;
    const email = formatPhoneToEmail(fullPhone);
    const password = formatPinToPassword(pin);

    try {
      if (isSignUp) {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        
        await setDoc(doc(db, 'users', user.uid), {
          uid: user.uid,
          phoneNumber: fullPhone,
          createdAt: new Date().toISOString(),
          currency: 'USD',
          displayName: displayName || 'New User',
          memberSince: new Date().toISOString()
        });
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
    } catch (err: any) {
      console.error('Auth error:', err);
      if (err.code === 'auth/operation-not-allowed') {
        setError('Email/Password provider is not enabled in Firebase Console. Please enable it in the Authentication > Sign-in method tab.');
      } else if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        setError('Invalid phone number or PIN');
      } else if (err.code === 'auth/email-already-in-use') {
        setError('An account with this phone number already exists');
      } else {
        setError(err.message || 'An error occurred during authentication');
      }
    } finally {
      setLoading(false);
    }
  };

  const renderPhoneStep = () => (
    <motion.div 
      key="phone-step"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="w-full"
    >
      <div className="mb-4">
        <div className="bg-primary/20 w-12 h-12 rounded-2xl flex items-center justify-center mb-3">
          <LockKeyhole className="text-primary" size={24} />
        </div>
        <h1 className="text-slate-900 dark:text-white tracking-tight text-2xl font-bold leading-tight mb-1">
          {isSignUp ? 'Create Account' : 'Welcome Back'}
        </h1>
        <p className="text-slate-600 dark:text-slate-400 text-sm">
          {isSignUp 
            ? "Enter your phone number to get started. We'll secure your account with a PIN." 
            : "Please enter your phone number to sign in to your account."}
        </p>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800/30 rounded-2xl flex items-center gap-3 text-red-600 dark:text-red-400 text-sm transition-colors duration-200">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleNextStep} className="space-y-4">
        <div className="flex flex-col gap-2">
          <label className="text-slate-900 dark:text-slate-300 text-xs font-semibold uppercase tracking-wider ml-1">
            Phone Number
          </label>
          <div className="flex gap-2">
            <div className="relative w-28">
              <select
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
                className="w-full h-14 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 pl-3 pr-6 text-base font-medium text-slate-900 dark:text-white appearance-none focus:outline-0 focus:ring-2 focus:ring-primary/50 transition-all"
              >
                {countries.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.flag} {c.code}
                  </option>
                ))}
              </select>
              <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 dark:text-slate-500">
                <ArrowLeft size={14} className="-rotate-90" />
              </div>
            </div>
            <div className="relative flex-1">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500">
                <Phone size={16} />
              </div>
              <input 
                type="tel"
                placeholder="000 000 0000"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, ''))}
                className="w-full rounded-xl text-slate-900 dark:text-white focus:outline-0 focus:ring-2 focus:ring-primary/50 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 h-14 pl-10 pr-4 text-base font-medium tracking-wide transition-all"
                required
              />
            </div>
          </div>
          <p className="text-slate-500 dark:text-slate-400 text-[10px] mt-1">Carrier rates may apply.</p>
        </div>

        <button 
          type="submit"
          className="w-full bg-primary hover:bg-primary/90 text-slate-900 font-bold text-base h-14 rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary/20 active:scale-[0.98]"
        >
          <span>Continue</span>
          <ArrowRight size={18} />
        </button>
      </form>

      <div className="mt-6 text-center">
        <p className="text-slate-600 dark:text-slate-400 text-xs">
          {isSignUp ? 'Already have an account?' : "Don't have an account?"}
          <button 
            onClick={() => setIsSignUp(!isSignUp)}
            className="text-primary font-bold hover:underline ml-1"
          >
            {isSignUp ? 'Sign In' : 'Sign up instead'}
          </button>
        </p>
      </div>
    </motion.div>
  );

  const renderPinStep = () => (
    <motion.div 
      key="pin-step"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="w-full"
    >
      <div className="mb-4 text-center">
        <div className="inline-flex items-center justify-center w-12 h-12 bg-primary/20 rounded-full mb-3">
          <Lock className="text-primary" size={24} />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">
          {isSignUp ? 'Set your PIN' : 'Secure Sign In'}
        </h2>
        <p className="text-slate-600 dark:text-slate-400 max-w-xs mx-auto text-sm">
          {isSignUp 
            ? 'Create a 4-digit PIN to secure your account' 
            : 'Enter your 4-digit PIN to access your account'}
        </p>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800/30 rounded-2xl flex items-center gap-3 text-red-600 dark:text-red-400 text-sm transition-colors duration-200">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex flex-col items-center gap-2">
          <div className="flex gap-3">
            {[0, 1, 2, 3].map((i) => (
              <div 
                key={i}
                className={`w-12 h-14 flex items-center justify-center text-xl font-bold rounded-xl border-2 transition-all ${
                  pin.length > i ? 'border-primary bg-primary/5 text-slate-900 dark:text-white' : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white'
                }`}
              >
                {pin.length > i ? (showPin ? pin[i] : '•') : ''}
              </div>
            ))}
          </div>
          
          <button 
            type="button"
            onClick={() => setShowPin(!showPin)}
            className="text-slate-400 dark:text-slate-500 hover:text-primary dark:hover:text-primary flex items-center gap-2 text-xs font-medium transition-colors"
          >
            {showPin ? <EyeOff size={14} /> : <Eye size={14} />}
            <span>{showPin ? 'Hide' : 'Show'} PIN</span>
          </button>
        </div>

        {/* Numeric Keypad */}
        <div className="grid grid-cols-3 gap-y-2 gap-x-4 text-center max-w-[240px] mx-auto">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => pin.length < 4 && setPin(prev => prev + num)}
              className="p-3 text-xl font-semibold rounded-full text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-800 active:bg-primary/20 transition-colors"
            >
              {num}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setPin('')}
            className="p-3 text-xs font-bold text-slate-400 dark:text-slate-500 hover:text-primary dark:hover:text-primary transition-colors"
          >
            Clear
          </button>
          <button
            type="button"
            onClick={() => pin.length < 4 && setPin(prev => prev + '0')}
            className="p-3 text-xl font-semibold rounded-full text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-800 active:bg-primary/20 transition-colors"
          >
            0
          </button>
          <button
            type="button"
            onClick={() => setPin(prev => prev.slice(0, -1))}
            className="p-3 flex items-center justify-center rounded-full text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-800 active:bg-primary/20 transition-colors"
          >
            <ArrowLeft size={20} />
          </button>
        </div>

        <button 
          type="submit"
          disabled={loading || pin.length !== 4}
          className="w-full bg-primary hover:bg-primary/90 text-slate-900 font-bold text-base h-14 rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary/20 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none"
        >
          {loading ? (
            <Loader2 className="animate-spin" size={20} />
          ) : (
            <>
              <span>{isSignUp ? 'Create Account' : 'Sign In'}</span>
              <ArrowRight size={18} />
            </>
          )}
        </button>
      </form>

      <div className="mt-4 text-center">
        <button 
          onClick={() => {
            setStep('phone');
            setError(null);
            setPin('');
          }}
          className="text-xs font-bold text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 flex items-center justify-center gap-2 mx-auto transition-colors"
        >
          <ArrowLeft size={14} />
          <span>Change Phone Number</span>
        </button>
      </div>
    </motion.div>
  );

  return (
    <div className="w-full max-w-md mx-auto md:max-w-2xl lg:max-w-4xl min-h-screen bg-background-light dark:bg-background-dark flex flex-col items-center p-6 relative overflow-hidden transition-colors duration-200">
      {/* Top Bar */}
      <header className="w-full flex items-center justify-between py-4 mb-8">
        <button 
          onClick={() => step === 'pin' ? setStep('phone') : setIsSignUp(!isSignUp)}
          className="flex items-center justify-center w-10 h-10 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors text-slate-900 dark:text-white"
        >
          <ArrowLeft size={24} />
        </button>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <ShieldCheck className="text-slate-900" size={20} />
          </div>
        </div>
        <div className="w-10"></div>
      </header>

      <main className="w-full flex-1 flex flex-col items-center">
        <AnimatePresence mode="wait">
          {step === 'phone' ? renderPhoneStep() : step === 'pin' ? renderPinStep() : <CreateProfile onComplete={() => setStep('pin')} fullName={displayName} setFullName={setDisplayName} />}
        </AnimatePresence>
      </main>

      {/* Footer Branding */}
      <footer className="w-full mt-auto pb-8">
        <div className="flex justify-center items-center gap-4 opacity-30 grayscale dark:opacity-50">
          <div className="flex items-center gap-1 text-slate-900 dark:text-white">
            <Lock size={12} />
            <span className="text-[10px] font-bold uppercase tracking-tighter">SSL Secure</span>
          </div>
          <div className="flex items-center gap-1 text-slate-900 dark:text-white">
            <ShieldCheck size={12} />
            <span className="text-[10px] font-bold uppercase tracking-tighter">Verified</span>
          </div>
        </div>
      </footer>

      {/* Background Decorative Element */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-primary/20 to-transparent"></div>
    </div>
  );
}
