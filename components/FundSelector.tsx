
import React, { useState, useMemo, useRef, useEffect } from 'react';
import type { FundInfo } from '../types';
import { PlusIcon } from './icons';

interface FundSelectorProps {
  allFunds: FundInfo[];
  onAddFund: (fund: FundInfo) => void;
  isAdding: boolean;
}

export const FundSelector: React.FC<FundSelectorProps> = ({ allFunds, onAddFund, isAdding }) => {
  const [query, setQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  const filteredFunds = useMemo(() => {
    if (!query) return [];
    const lowerCaseQuery = query.toLowerCase();
    // Filter funds and limit results to keep the UI responsive
    return allFunds
      .filter(fund => fund.schemeName.toLowerCase().includes(lowerCaseQuery))
      .slice(0, 10);
  }, [query, allFunds]);
  
  const handleAdd = (fund: FundInfo) => {
    onAddFund(fund);
    setQuery('');
    setIsFocused(false);
  };

  // Effect to handle clicking outside the search dropdown to close it
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setIsFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-md">
      <div className="relative" ref={searchContainerRef}>
        <input
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          onFocus={() => setIsFocused(true)}
          placeholder="Search for a fund to track (e.g., 'Axis Bluechip')"
          className="flex-grow bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 text-slate-900 dark:text-slate-200 text-sm rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block w-full p-2.5"
          aria-label="Search for a mutual fund"
        />
        {isFocused && query && (
          <div className="absolute z-20 mt-2 w-full bg-white dark:bg-slate-700 rounded-md shadow-lg max-h-60 overflow-auto border dark:border-slate-600">
            {filteredFunds.length > 0 ? (
              <ul>
                {filteredFunds.map(fund => (
                  <li key={fund.schemeCode}>
                    <button
                      onClick={() => handleAdd(fund)}
                      disabled={isAdding}
                      className="w-full text-left px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-600 disabled:opacity-50 flex justify-between items-center"
                    >
                      <span className="truncate">{fund.schemeName}</span>
                      <PlusIcon className="w-4 h-4 text-indigo-500 flex-shrink-0 ml-2" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-4 py-3 text-sm text-slate-500">No funds found matching your search.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
