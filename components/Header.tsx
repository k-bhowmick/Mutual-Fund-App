import React from 'react';
import { ChartBarIcon, ClockIcon, ArrowPathIcon, LoadingIcon } from './icons';

interface HeaderProps {
  userEmail: string | null;
  onLogout: () => void;
  refreshInterval: number;
  onIntervalChange: (interval: number) => void;
  onManualRefresh: () => void;
  isRefreshing: boolean;
}

export const Header: React.FC<HeaderProps> = ({ userEmail, onLogout, refreshInterval, onIntervalChange, onManualRefresh, isRefreshing }) => {
  return (
    <header className="bg-white dark:bg-slate-800/50 shadow-sm sticky top-0 z-10 backdrop-blur-sm">
      <div className="container mx-auto px-4 md:px-8 py-4 flex justify-between items-center">
        <div className="flex items-center space-x-3">
          <ChartBarIcon className="h-8 w-8 text-indigo-500" />
          <h1 className="text-xl md:text-2xl font-bold text-slate-800 dark:text-white">
            NAV Tracker
          </h1>
        </div>
        <div className="flex items-center space-x-2 md:space-x-4">
            <div className="flex items-center space-x-2">
                <ClockIcon className="h-5 w-5 text-slate-500 dark:text-slate-400" />
                 <select
                    value={refreshInterval}
                    onChange={(e) => onIntervalChange(Number(e.target.value))}
                    className="bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 text-slate-900 dark:text-slate-200 text-xs rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block w-full p-1.5"
                    aria-label="Set NAV refresh interval"
                    >
                    <option value={30000}>Refresh every 30s</option>
                    <option value={60000}>Refresh every 1m</option>
                    <option value={300000}>Refresh every 5m</option>
                    <option value={900000}>Refresh every 15m</option>
                </select>
            </div>
            <button 
                onClick={onManualRefresh}
                disabled={isRefreshing}
                className="flex items-center space-x-2 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 dark:bg-slate-700 dark:hover:bg-slate-600 text-indigo-600 dark:text-indigo-300 rounded-lg text-xs font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
                {isRefreshing ? <LoadingIcon className="h-4 w-4 animate-spin"/> : <ArrowPathIcon className="h-4 w-4" />}
                <span className="hidden sm:inline">{isRefreshing ? 'Refreshing...' : 'Refresh Now'}</span>
            </button>
            {userEmail && (
              <div className="flex items-center space-x-3 border-l border-slate-200 dark:border-slate-700 pl-3 ml-1">
                <p className="text-xs text-slate-500 dark:text-slate-400 hidden lg:block truncate">{userEmail}</p>
                <button onClick={onLogout} className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">Logout</button>
              </div>
            )}
        </div>
      </div>
    </header>
  );
};