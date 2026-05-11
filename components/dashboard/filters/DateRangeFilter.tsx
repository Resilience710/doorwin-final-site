/** Date range filter with presets and custom range */
'use client';

import { useState, useRef, useEffect } from 'react';
import { Calendar, ChevronDown } from 'lucide-react';
import { useFilters } from './FilterContext';
import type { DatePreset } from '@/types/analytics';

const presets: { label: string; value: DatePreset }[] = [
  { label: 'Bugün', value: 'today' },
  { label: 'Dün', value: 'yesterday' },
  { label: 'Son 7 gün', value: 'last7days' },
  { label: 'Son 30 gün', value: 'last30days' },
  { label: 'Bu ay', value: 'thisMonth' },
  { label: 'Geçen ay', value: 'lastMonth' },
  { label: 'Son 3 ay', value: 'last3months' },
  { label: 'Son 6 ay', value: 'last6months' },
  { label: 'Bu yıl', value: 'thisYear' },
  { label: 'Geçen yıl', value: 'lastYear' },
  { label: 'Tüm zamanlar', value: 'allTime' },
];

export default function DateRangeFilter() {
  const { filters, setDatePreset, setCustomDateRange } = useFilters();
  const [open, setOpen] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const ref = useRef<HTMLDivElement>(null);

  const activeLabel = presets.find((p) => p.value === filters.dateRange.preset)?.label
    ?? (filters.dateRange.startDate ? `${filters.dateRange.startDate} - ${filters.dateRange.endDate}` : 'Tüm zamanlar');

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleCustomUygula = () => {
    if (startDate && endDate) {
      setCustomDateRange(startDate, endDate);
      setOpen(false);
    }
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm text-gray-700 dark:text-gray-300 hover:border-[#FF6B2C] transition-colors"
      >
        <Calendar size={16} className="text-gray-400" />
        <span>{activeLabel}</span>
        <ChevronDown size={14} className="text-gray-400" />
      </button>

      {open && (
        <div className="absolute top-full left-0 mt-2 w-72 bg-white dark:bg-gray-900 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 z-50 overflow-hidden">
          <div className="p-2 max-h-64 overflow-y-auto">
            {presets.map((p) => (
              <button
                key={p.value}
                onClick={() => { setDatePreset(p.value); setOpen(false); }}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                  filters.dateRange.preset === p.value
                    ? 'bg-[#FF6B2C] text-white'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <div className="border-t border-gray-200 dark:border-gray-700 p-3">
            <p className="text-xs text-gray-500 font-medium mb-2">Özel Aralık</p>
            <div className="flex gap-2 items-center">
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="flex-1 px-2 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-xs text-gray-700 dark:text-gray-300"
              />
              <span className="text-gray-400 text-xs">to</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="flex-1 px-2 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-xs text-gray-700 dark:text-gray-300"
              />
            </div>
            <button
              onClick={handleCustomUygula}
              className="mt-2 w-full py-1.5 rounded-lg bg-[#FF6B2C] text-white text-xs font-medium hover:bg-[#E85A1E] transition-colors"
            >
              Uygula
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
