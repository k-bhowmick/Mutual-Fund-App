import React from 'react';
import type { FundInfo, TrackedFund } from '../types';
import { FundSelector } from './FundSelector';
import { FundTrackerCard } from './FundTrackerCard';
import { LoadingIcon } from './icons';

interface DashboardProps {
  funds: TrackedFund[];
  allFunds: FundInfo[];
  onAddFund: (fund: FundInfo) => void;
  onRemoveFund: (docId: string) => void;
  onSetTargetNav: (docId: string, target: number | undefined) => void;
  onViewHistory: (fund: TrackedFund) => void;
  isLoading: boolean;
  isFundListLoading: boolean;
  isAddingFund: boolean;
}

export const Dashboard: React.FC<DashboardProps> = ({
  funds,
  allFunds,
  onAddFund,
  onRemoveFund,
  onSetTargetNav,
  onViewHistory,
  isLoading,
  isFundListLoading,
  isAddingFund,
}) => {
  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl md:text-3xl font-bold text-slate-700 dark:text-slate-200">
          My Watchlist
        </h2>
        {isLoading && funds.length > 0 && <div className="flex items-center space-x-2 text-sm text-slate-500 dark:text-slate-400">
            <LoadingIcon className="animate-spin h-5 w-5" />
            <span>Updating NAVs...</span>
        </div>}
      </div>

      {isFundListLoading ? (
         <div className="text-center py-10 bg-white dark:bg-slate-800 p-6 rounded-lg shadow-md">
            <LoadingIcon className="animate-spin h-8 w-8 mx-auto text-indigo-500" />
            <p className="mt-2 text-slate-500 dark:text-slate-400">Loading all funds...</p>
         </div>
      ) : (
        <FundSelector allFunds={allFunds} onAddFund={onAddFund} isAdding={isAddingFund} />
      )}
      
      {isAddingFund && (
        <div className="text-center py-4 text-slate-500 dark:text-slate-400 flex items-center justify-center space-x-2">
            <LoadingIcon className="animate-spin h-5 w-5" />
            <span>Adding fund to your watchlist...</span>
        </div>
      )}

      {funds.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {funds.map(fund => (
            <FundTrackerCard
              key={fund.docId}
              fund={fund}
              onRemove={onRemoveFund}
              onSetTargetNav={onSetTargetNav}
              onViewHistory={onViewHistory}
            />
          ))}
        </div>
      ) : (
        !isAddingFund && !isFundListLoading && <div className="text-center py-16 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-lg">
          <h3 className="text-xl font-semibold text-slate-600 dark:text-slate-400">Your watchlist is empty</h3>
          <p className="mt-2 text-slate-500 dark:text-slate-500">
            Search for a mutual fund above to start tracking.
          </p>
        </div>
      )}
    </div>
  );
};