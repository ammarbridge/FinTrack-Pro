import React, { useState, useEffect } from 'react';
import { X, Check } from 'lucide-react';
import { SavingsGoal } from '../context/DataContext';

interface GoalModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (goal: Omit<SavingsGoal, 'id'>) => void;
  goal?: SavingsGoal;
}

export const GoalModal: React.FC<GoalModalProps> = ({ isOpen, onClose, onSave, goal }) => {
  const [title, setTitle] = useState(goal?.title || '');
  const [target, setTarget] = useState(goal?.target.toString() || '');
  const [saved, setSaved] = useState(goal?.saved.toString() || '');
  const [desc, setDesc] = useState(goal?.desc || '');
  const [imgUrl, setImgUrl] = useState(goal?.imgUrl || 'https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?auto=format&fit=crop&q=80&w=800');

  useEffect(() => {
    if (goal) {
      setTitle(goal.title);
      setTarget(goal.target.toString());
      setSaved(goal.saved.toString());
      setDesc(goal.desc);
      setImgUrl(goal.imgUrl);
    }
  }, [goal]);

  if (!isOpen) return null;

  const handleSubmit = () => {
    onSave({
      title,
      target: parseFloat(target),
      saved: parseFloat(saved),
      desc,
      status: 'In progress',
      imgUrl
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 animate-in fade-in">
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 w-full max-w-sm shadow-xl animate-in zoom-in-95 duration-200">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">{goal ? 'Edit Goal' : 'New Goal'}</h3>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400">
            <X size={20} />
          </button>
        </div>
        <div className="space-y-4">
          <input type="text" value={title} onChange={e => setTitle(e.target.value)} placeholder="Goal Title" className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-lg px-4 py-2 text-sm" />
          <input type="number" value={target} onChange={e => setTarget(e.target.value)} placeholder="Target Amount" className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-lg px-4 py-2 text-sm" />
          <input type="number" value={saved} onChange={e => setSaved(e.target.value)} placeholder="Amount Saved" className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-lg px-4 py-2 text-sm" />
          <textarea value={desc} onChange={e => setDesc(e.target.value)} placeholder="Description" className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-lg px-4 py-2 text-sm" />
          <button onClick={handleSubmit} className="w-full bg-primary text-slate-900 py-3 rounded-xl font-bold flex items-center justify-center gap-2">
            <Check size={20} />
            Save Goal
          </button>
        </div>
      </div>
    </div>
  );
};
