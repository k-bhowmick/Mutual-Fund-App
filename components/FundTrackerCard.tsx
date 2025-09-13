import React from 'react';
import type { TrackedFund } from '../types';
import { NavChart } from './NavChart';
import { TargetIcon, BellIcon, CheckCircleIcon, TrashIcon, ArrowsPointingOutIcon, ExclamationCircleIcon, LoadingIcon } from './icons';

interface FundTrackerCardProps {
  fund: TrackedFund;
  onRemove: (docId: string) => void;
  onSetTargetNav: (docId: string, target: number | undefined) => void;
  onViewHistory: (fund: TrackedFund) => void;
}

const StatusIndicator: React.FC<{ status: TrackedFund['status'] }> = ({ status }) => {
  const baseClasses = "flex items-center text-xs font-medium px-2.5 py-0.5 rounded-full";
  
  switch (status) {
    case 'HIT':
      return <span className={`${baseClasses} bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300`}><CheckCircleIcon className="w-3 h-3 mr-1"/> Target Reached</span>;
    case 'TRACKING':
      return <span className={`${baseClasses} bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300`}><BellIcon className="w-3 h-3 mr-1"/> Tracking</span>;
    default:
      return <span className={`${baseClasses} bg-slate-100 text-slate-800 dark:bg-slate-700 dark:text-slate-300`}>Idle</span>;
  }
};

export const FundTrackerCard: React.FC<FundTrackerCardProps> = ({ fund, onRemove, onSetTargetNav, onViewHistory }) => {
  const handleTargetChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value === '') {
      onSetTargetNav(fund.docId, undefined);
    } else {
      const numValue = parseFloat(value);
      if (!isNaN(numValue)) {
        onSetTargetNav(fund.docId, numValue);
      }
    }
  };

  const isLoaded = fund.loadingStatus === 'loaded';
  const isLoading = fund.loadingStatus === 'loading';
  const isError = fund.loadingStatus === 'error';

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg overflow-hidden transition-all hover:shadow-xl hover:-translate-y-1 flex flex-col">
      <div className="p-6">
        <div className="flex justify-between items-start">
          <div className="w-5/6">
            <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">SCHEME CODE: {fund.code}</p>
            <h3 className={`text-lg font-bold text-slate-800 dark:text-slate-100 ${isLoading ? 'h-6 bg-slate-200 dark:bg-slate-700 rounded animate-pulse w-3/4' : ''}`}>
              {fund.name}
            </h3>
          </div>
          <button onClick={() => onRemove(fund.docId)} className="text-slate-400 hover:text-red-500 dark:hover:text-red-400 transition-colors flex-shrink-0 ml-2" aria-label={`Remove ${fund.name}`}>
            <TrashIcon className="w-5 h-5" />
          </button>
        </div>

        {isError && (
             <div className="mt-4 text-center py-4 px-2 bg-red-50 dark:bg-red-900/20 rounded-lg">
                <ExclamationCircleIcon className="w-8 h-8 mx-auto text-red-400 dark:text-red-500" />
                <p className="mt-2 text-sm font-semibold text-red-700 dark:text-red-400">Could not load fund data</p>
                <p className="text-xs text-red-600 dark:text-red-500">The fund may be delisted or there was a network issue.</p>
            </div>
        )}

        { (isLoaded || isLoading) && (
          <>
            <div className="mt-4 flex justify-between items-baseline">
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">Current NAV</p>
                {isLoading ? (
                    <div className="h-9 w-32 mt-1 bg-slate-200 dark:bg-slate-700 rounded animate-pulse"></div>
                ) : (
                    <p className="text-3xl font-bold text-slate-900 dark:text-white">
                    ₹{fund.currentNav.toFixed(2)}
                    </p>
                )}
              </div>
              {isLoaded && <StatusIndicator status={fund.targetNav !== undefined ? fund.status : 'IDLE'}/>}
            </div>

            <div className="mt-6">
              <label htmlFor={`target-nav-${fund.code}`} className="flex items-center text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                <TargetIcon className="w-4 h-4 mr-2 text-slate-500"/>
                Target NAV (Buy below)
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">₹</div>
                <input
                  type="number"
                  id={`target-nav-${fund.code}`}
                  value={fund.targetNav ?? ''}
                  onChange={handleTargetChange}
                  placeholder="Set a target..."
                  className="pl-7 pr-4 py-2 w-full bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition disabled:opacity-50"
                  aria-label={`Set target NAV for ${fund.name}`}
                  disabled={!isLoaded}
                />
              </div>
            </div>
          </>
        )}
      </div>
      <button 
        onClick={() => isLoaded && onViewHistory(fund)}
        className="mt-auto h-24 bg-slate-50 dark:bg-slate-800/50 p-2 group relative focus:outline-none focus:ring-2 focus:ring-inset focus:ring-indigo-500 rounded-b-xl disabled:cursor-not-allowed"
        aria-label={`View history for ${fund.name}`}
        disabled={!isLoaded}
      >
        {isLoaded ? <NavChart data={fund.history} isMini={true} /> : 
            <div className="h-full w-full flex items-center justify-center">
                {isLoading && <LoadingIcon className="h-6 w-6 text-slate-400 animate-spin" />}
                {isError && <ExclamationCircleIcon className="h-6 w-6 text-red-400" />}
            </div>
        }
        {isLoaded && <div className="absolute inset-0 bg-slate-900/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <ArrowsPointingOutIcon className="w-6 h-6 text-white" />
        </div>}
      </button>
    </div>
  );
};