import React, { useEffect } from 'react';
import type { TrackedFund } from '../types';
import { NavChart } from './NavChart';
import { XMarkIcon } from './icons';

interface HistoryModalProps {
  fund: TrackedFund | null;
  onClose: () => void;
}

export const HistoryModal: React.FC<HistoryModalProps> = ({ fund, onClose }) => {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  if (!fund) {
    return null;
  }

  return (
    <div 
        className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-40 flex items-center justify-center p-4"
        aria-labelledby="modal-title"
        role="dialog"
        aria-modal="true"
        onClick={onClose}
    >
      <div 
        className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-4xl h-full max-h-[70vh] flex flex-col"
        onClick={e => e.stopPropagation()} // Prevent modal from closing when clicking inside
      >
        <div className="flex justify-between items-center p-4 md:p-6 border-b border-slate-200 dark:border-slate-700">
          <div className="w-11/12">
            <h2 id="modal-title" className="text-lg md:text-xl font-bold text-slate-800 dark:text-slate-100 truncate">
                NAV History: {fund.name}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">Scheme Code: {fund.code}</p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
            aria-label="Close history modal"
          >
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>
        <div className="flex-grow p-4 md:p-6">
            <NavChart data={fund.history} />
        </div>
      </div>
    </div>
  );
};