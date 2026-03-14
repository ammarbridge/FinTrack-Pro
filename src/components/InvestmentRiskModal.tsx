import React from 'react';
import { X } from 'lucide-react';

interface InvestmentRiskModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  content: string;
}

export const InvestmentRiskModal: React.FC<InvestmentRiskModalProps> = ({ isOpen, onClose, title, content }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 animate-in fade-in">
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 w-full max-w-lg shadow-xl animate-in zoom-in-95 duration-200">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">{title}</h3>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400">
            <X size={20} />
          </button>
        </div>
        <div className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed">
          {content}
        </div>
        <button onClick={onClose} className="w-full mt-6 bg-primary text-slate-900 py-3 rounded-xl font-bold">
          Close
        </button>
      </div>
    </div>
  );
};
