/** Platform filter toggle (All / iOS / Android) */
'use client';

import { useFilters } from './FilterContext';
import type { Platform } from '@/types/analytics';

const options: { label: string; value: 'all' | Platform }[] = [
  { label: 'Tümü', value: 'all' },
  { label: 'iOS', value: 'ios' },
  { label: 'Android', value: 'android' },
];

export default function PlatformFilter() {
  const { filters, setPlatform } = useFilters();

  return (
    <div className="flex rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
      {options.map((opt) => (
        <button
          key={opt.value}
          onClick={() => setPlatform(opt.value)}
          className={`px-3 py-2 text-sm font-medium transition-colors ${
            filters.platform === opt.value
              ? 'bg-[#FF6B2C] text-white'
              : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
          } ${opt.value !== 'all' ? 'border-l border-gray-200 dark:border-gray-700' : ''}`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
