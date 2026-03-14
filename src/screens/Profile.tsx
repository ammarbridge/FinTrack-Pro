import React, { useState, useRef } from 'react';
import { ArrowLeft, Camera, Check, Mail, User as UserIcon, Calendar, Info, Loader2, LogOut } from 'lucide-react';
import { useData } from '../context/DataContext';
import { auth } from '../firebase';
import { signOut } from 'firebase/auth';

export default function Profile({ setCurrentScreen }: { setCurrentScreen: (s: string) => void }) {
  const { user, updateUser } = useData();
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [bio, setBio] = useState(user.bio);
  const [avatar, setAvatar] = useState(user.avatar);
  const [isEditing, setIsEditing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSave = () => {
    updateUser({ name, email, bio, avatar });
    setIsEditing(false);
    showToast('Profile updated successfully!');
  };

  const handleLogout = async () => {
    try {
      console.log('Attempting logout...');
      await signOut(auth);
      console.log('Logout successful');
      window.location.reload();
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        showToast('Image size must be less than 2MB');
        return;
      }

      setIsUploading(true);
      const reader = new FileReader();
      reader.onloadend = async () => {
        const newAvatar = reader.result as string;
        setAvatar(newAvatar);
        
        // Save immediately
        await updateUser({ avatar: newAvatar });
        
        setIsUploading(false);
        showToast('Photo updated!');
      };
      reader.readAsDataURL(file);
    }
  };

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  return (
    <div className="w-full max-w-md mx-auto md:max-w-2xl lg:max-w-4xl flex flex-col min-h-screen bg-white dark:bg-slate-900 relative transition-colors duration-200">
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        accept="image/*" 
        className="hidden" 
      />
      
      {toast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-6 py-3 rounded-full shadow-lg z-[100] text-sm font-medium animate-in fade-in slide-in-from-top-4">
          {toast}
        </div>
      )}

      <header className="flex items-center p-4 pb-2 justify-between sticky top-0 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md z-10">
        <button onClick={() => setCurrentScreen('settings')} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
          <ArrowLeft size={24} className="text-slate-900 dark:text-white" />
        </button>
        <h2 className="text-slate-900 dark:text-white text-lg font-bold leading-tight tracking-tight flex-1 text-center">User Profile</h2>
        <button 
          onClick={() => isEditing ? handleSave() : setIsEditing(true)} 
          className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-primary/10 text-primary transition-colors"
        >
          {isEditing ? <Check size={24} /> : <span className="text-sm font-bold">Edit</span>}
        </button>
      </header>

      <main className="flex-1 p-4 pb-24 space-y-8">
        {/* Avatar Section */}
        <div className="flex flex-col items-center">
          <div className="relative group">
            <div className="size-32 rounded-full overflow-hidden border-4 border-primary/20 shadow-xl relative">
              <img src={avatar} alt="Profile" className={`w-full h-full object-cover transition-opacity ${isUploading ? 'opacity-50' : 'opacity-100'}`} />
              {isUploading && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <Loader2 size={32} className="text-primary animate-spin" />
                </div>
              )}
            </div>
            {isEditing && (
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="absolute bottom-0 right-0 bg-primary text-slate-900 p-2 rounded-full shadow-lg border-2 border-white hover:scale-110 transition-transform"
              >
                <Camera size={20} />
              </button>
            )}
          </div>
          <h3 className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">{name}</h3>
          <p className="text-slate-500 dark:text-slate-400 text-sm">Member since {new Date(user.memberSince).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</p>
        </div>

        {/* Form Section */}
        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
            <div className={`flex items-center gap-3 p-4 rounded-2xl border transition-all ${isEditing ? 'border-primary bg-white dark:bg-slate-900 ring-4 ring-primary/5' : 'border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50'}`}>
              <UserIcon size={20} className={isEditing ? 'text-primary' : 'text-slate-400'} />
              <input 
                type="text" 
                value={name} 
                onChange={(e) => setName(e.target.value)}
                disabled={!isEditing}
                className="flex-1 bg-transparent outline-none text-slate-900 dark:text-white font-medium disabled:text-slate-600 dark:disabled:text-slate-400"
                placeholder="Your Name"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
            <div className={`flex items-center gap-3 p-4 rounded-2xl border transition-all ${isEditing ? 'border-primary bg-white dark:bg-slate-900 ring-4 ring-primary/5' : 'border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50'}`}>
              <Mail size={20} className={isEditing ? 'text-primary' : 'text-slate-400'} />
              <input 
                type="email" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)}
                disabled={!isEditing}
                className="flex-1 bg-transparent outline-none text-slate-900 dark:text-white font-medium disabled:text-slate-600 dark:disabled:text-slate-400"
                placeholder="your@email.com"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Bio</label>
            <div className={`flex items-start gap-3 p-4 rounded-2xl border transition-all ${isEditing ? 'border-primary bg-white dark:bg-slate-900 ring-4 ring-primary/5' : 'border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50'}`}>
              <Info size={20} className={`mt-1 ${isEditing ? 'text-primary' : 'text-slate-400'}`} />
              <textarea 
                value={bio} 
                onChange={(e) => setBio(e.target.value)}
                disabled={!isEditing}
                rows={3}
                className="flex-1 bg-transparent outline-none text-slate-900 dark:text-white font-medium disabled:text-slate-600 dark:disabled:text-slate-400 resize-none"
                placeholder="Tell us about yourself..."
              />
            </div>
          </div>
        </div>

        {/* Stats Section */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 mb-1">
              <Calendar size={16} />
              <span className="text-xs font-bold uppercase tracking-wider">Joined</span>
            </div>
            <p className="text-slate-900 dark:text-white font-bold">{new Date(user.memberSince).toLocaleDateString()}</p>
          </div>
          <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 mb-1">
              <Check size={16} className="text-emerald-500" />
              <span className="text-xs font-bold uppercase tracking-wider">Status</span>
            </div>
            <p className="text-slate-900 dark:text-white font-bold">Verified</p>
          </div>
        </div>

        {/* Logout Button */}
        <button 
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 p-4 rounded-2xl border border-red-100 dark:border-red-500/20 text-red-600 dark:text-red-500 font-bold hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors mt-4"
        >
          <LogOut size={20} />
          <span>Log Out</span>
        </button>
      </main>
    </div>
  );
}
