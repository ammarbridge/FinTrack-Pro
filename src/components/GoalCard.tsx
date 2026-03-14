import React from 'react';
import { Target, Edit2, Trash2 } from 'lucide-react';
import { SavingsGoal } from '../context/DataContext';

interface GoalCardProps {
  goal: SavingsGoal;
  onEdit: (goal: SavingsGoal) => void;
  onDelete: (id: string) => void;
  currencySymbol: string;
}

export const GoalCard: React.FC<GoalCardProps> = ({ goal, onEdit, onDelete, currencySymbol }) => {
  const progress = Math.min(100, Math.round((goal.saved / goal.target) * 100));

  return (
    <div className="bg-white dark:bg-slate-900 p-4 rounded-xl shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 rounded-lg text-primary">
            <Target size={20} />
          </div>
          <div>
            <h4 className="text-slate-900 dark:text-white font-bold">{goal.title}</h4>
            <p className="text-slate-500 dark:text-slate-400 text-xs">{goal.desc}</p>
          </div>
        </div>
        <div className="flex gap-1">
          <button onClick={() => onEdit(goal)} className="p-1.5 text-slate-400 hover:text-primary transition-colors">
            <Edit2 size={16} />
          </button>
          <button onClick={() => onDelete(goal.id)} className="p-1.5 text-slate-400 hover:text-red-500 transition-colors">
            <Trash2 size={16} />
          </button>
        </div>
      </div>
      
      <div>
        <div className="flex justify-between text-xs mb-1">
          <span className="text-slate-600 dark:text-slate-300 font-medium">
            {currencySymbol}{goal.saved.toLocaleString()} / {currencySymbol}{goal.target.toLocaleString()}
          </span>
          <span className="text-primary font-bold">{progress}%</span>
        </div>
        <div className="w-full bg-primary/10 rounded-full h-2">
          <div className="bg-primary h-2 rounded-full" style={{ width: `${progress}%` }}></div>
        </div>
      </div>
    </div>
  );
};
