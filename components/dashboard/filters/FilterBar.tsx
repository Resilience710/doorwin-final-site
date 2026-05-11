/** Filter bar combining all filter components */
'use client';

import DateRangeFilter from './DateRangeFilter';
import PlatformFilter from './PlatformFilter';
import CountryFilter from './CountryFilter';
import { useFilters } from './FilterContext';
import { ArrowLeftRight, RotateCcw } from 'lucide-react';

export default function FilterBar() {
  const { filters, toggleComparison, resetFilters } = useFilters();

  return (
    <div className="flex flex-wrap items-center gap-3">
      <DateRangeFilter />
      <PlatformFilter />
      <CountryFilter />

      {/* Comparison toggle */}
      <button
        onClick={toggleComparison}
        className={`flex items-center gap-1.5 px-3 py-2 rounded-lg border text-sm font-medium transition-colors ${
          filters.comparison
            ? 'border-[#3A86FF] bg-[#3A86FF]/10 text-[#3A86FF]'
            : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:border-[#3A86FF]'
        }`}
      >
        <ArrowLeftRight size={14} />
        <span className="hidden sm:inline">Karşılaştır</span>
      </button>

      {/* Sıfırla */}
      <button
        onClick={resetFilters}
        className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
      >
        <RotateCcw size={14} />
        <span className="hidden sm:inline">Sıfırla</span>
      </button>
    </div>
  );
}
