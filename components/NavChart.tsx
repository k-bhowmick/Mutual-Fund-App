import React, { useState, useMemo, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import type { NavHistoryPoint } from '../types';

interface NavChartProps {
  data: NavHistoryPoint[];
  isMini?: boolean;
}

// Custom Tooltip Component
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white/90 dark:bg-slate-800/90 p-3 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700 backdrop-blur-sm">
        <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold">{formatDate(label)}</p>
        <p className="text-sm font-bold text-slate-900 dark:text-white mt-1">{`NAV : ₹${payload[0].value.toFixed(2)}`}</p>
      </div>
    );
  }
  return null;
};


const formatDate = (dateString: string) => {
    if (typeof dateString !== 'string' || !dateString.includes('-')) return dateString;
    const parts = dateString.split('-');
    if (parts.length !== 3) return dateString;
    
    const [day, month, year] = parts;
    const dateObj = new Date(Number(year), Number(month) - 1, Number(day));
    if (isNaN(dateObj.getTime())) return dateString;

    return dateObj.toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });
};

const formatYearMonth = (ym: string) => {
    if (typeof ym !== 'string' || !ym.includes('-')) return ym;
    const [year, month] = ym.split('-');
    const date = new Date(Number(year), Number(month) - 1);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
};

export const NavChart: React.FC<NavChartProps> = ({ data, isMini = false }) => {
  const chartData = useMemo(() => [...data].reverse(), [data]);

  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const availableDates = useMemo(() => {
    const yearMonths = new Set<string>();
    chartData.forEach(point => {
        const parts = point.date.split('-');
        if (parts.length === 3) {
            const year = parts[2];
            const month = parts[1];
            yearMonths.add(`${year}-${month}`);
        }
    });
    return Array.from(yearMonths).sort();
  }, [chartData]);
  
  useEffect(() => {
    if (availableDates.length > 0) {
      setStartDate(availableDates[0]);
      setEndDate(availableDates[availableDates.length - 1]);
    }
  }, [availableDates]);
  
  const filteredData = useMemo(() => {
    if (!startDate || !endDate || startDate > endDate) return [];

    return chartData.filter(point => {
        const parts = point.date.split('-');
        if (parts.length !== 3) return false;
        const pointYearMonth = `${parts[2]}-${parts[1]}`;
        return pointYearMonth >= startDate && pointYearMonth <= endDate;
    });
  }, [chartData, startDate, endDate]);

  if (!data || data.length === 0) {
    return <div className="flex items-center justify-center h-full text-sm text-slate-400">No history data</div>;
  }
  
  const yAxisDomain: [number | string, number | string] = ['dataMin - 1', 'dataMax + 1'];

  const handleResetZoom = () => {
    if (availableDates.length > 0) {
        setStartDate(availableDates[0]);
        setEndDate(availableDates[availableDates.length - 1]);
    }
  };
  
  if (isMini) {
     return (
        <ResponsiveContainer width="100%" height="100%">
            <LineChart 
                data={chartData} 
                margin={{ top: 5, right: 10, left: -25, bottom: 0 }}
            >
                <YAxis 
                    domain={yAxisDomain} 
                    hide={true}
                />
                <Tooltip
                    cursor={{ stroke: '#64748b', strokeWidth: 1, strokeDasharray: '3 3' }}
                    content={<CustomTooltip />}
                />
                <Line 
                    type="monotone" 
                    dataKey="nav" 
                    stroke="#4f46e5" 
                    strokeWidth={2} 
                    dot={false}
                    isAnimationActive={true}
                />
            </LineChart>
        </ResponsiveContainer>
     );
  }

  return (
    <div className="w-full h-full flex flex-col">
       {/* Date Range Controls */}
       <div className="flex-shrink-0 flex items-center justify-end space-x-2 md:space-x-4 pb-4 px-1 md:px-8">
            <div className="flex items-center space-x-2">
                <label htmlFor="start-date" className="text-xs font-medium text-slate-500 dark:text-slate-400">From</label>
                <select 
                    id="start-date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 text-slate-900 dark:text-slate-200 text-xs rounded-md focus:ring-indigo-500 focus:border-indigo-500 block w-full p-1.5"
                >
                    {availableDates.map(ym => <option key={`start-${ym}`} value={ym}>{formatYearMonth(ym)}</option>)}
                </select>
            </div>
             <div className="flex items-center space-x-2">
                <label htmlFor="end-date" className="text-xs font-medium text-slate-500 dark:text-slate-400">To</label>
                <select 
                    id="end-date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 text-slate-900 dark:text-slate-200 text-xs rounded-md focus:ring-indigo-500 focus:border-indigo-500 block w-full p-1.5"
                >
                    {availableDates.map(ym => <option key={`end-${ym}`} value={ym}>{formatYearMonth(ym)}</option>)}
                </select>
            </div>
            <button 
                onClick={handleResetZoom}
                className="bg-slate-200 dark:bg-slate-600 text-slate-700 dark:text-slate-200 text-xs font-semibold px-2.5 py-1.5 rounded-md hover:bg-slate-300 dark:hover:bg-slate-500 transition-colors"
                aria-label="Reset chart zoom"
            >
                Reset
            </button>
       </div>

       {/* Chart Container */}
       <div className="flex-grow">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart 
              data={filteredData} 
              margin={{ top: 5, right: 30, left: 0, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:stroke-slate-700" />
              <XAxis 
                  dataKey="date" 
                  tick={{ fontSize: 12, fill: '#64748b' }} 
                  axisLine={false} 
                  tickLine={false}
                  tickFormatter={formatDate}
              />
              <YAxis 
                  domain={yAxisDomain} 
                  tick={{ fontSize: 12, fill: '#64748b' }} 
                  axisLine={false} 
                  tickLine={false}
                  tickFormatter={(value: number) => `₹${value.toFixed(0)}`}
              />
              <Tooltip
                cursor={{ stroke: '#64748b', strokeWidth: 1, strokeDasharray: '3 3' }}
                content={<CustomTooltip />}
              />
              <Line 
                  type="monotone" 
                  dataKey="nav" 
                  stroke="#4f46e5" 
                  strokeWidth={2} 
                  dot={false}
                  isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
       </div>
    </div>
  );
};