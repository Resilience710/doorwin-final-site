/** Searchable multi-select country filter */
'use client';

import { useState, useRef, useEffect } from 'react';
import { Globe, ChevronDown, X, Check } from 'lucide-react';
import { useFilters } from './FilterContext';

const ALL_COUNTRIES = [
  { code: 'US', name: 'United States' },
  { code: 'TR', name: 'Turkey' },
  { code: 'DE', name: 'Germany' },
  { code: 'GB', name: 'United Kingdom' },
  { code: 'FR', name: 'France' },
  { code: 'CA', name: 'Canada' },
  { code: 'BR', name: 'Brazil' },
  { code: 'JP', name: 'Japan' },
  { code: 'KR', name: 'South Korea' },
  { code: 'IN', name: 'India' },
  { code: 'AU', name: 'Australia' },
  { code: 'NL', name: 'Netherlands' },
  { code: 'ES', name: 'Spain' },
  { code: 'IT', name: 'Italy' },
  { code: 'MX', name: 'Mexico' },
  { code: 'PL', name: 'Poland' },
  { code: 'SE', name: 'Sweden' },
  { code: 'SA', name: 'Saudi Arabia' },
  { code: 'AE', name: 'United Arab Emirates' },
  { code: 'ID', name: 'Indonesia' },
];

const TOP_10 = ALL_COUNTRIES.slice(0, 10).map((c) => c.code);

export default function CountryFilter() {
  const { filters, setCountries } = useFilters();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const ref = useRef<HTMLDivElement>(null);

  const filtered = ALL_COUNTRIES.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) || c.code.toLowerCase().includes(search.toLowerCase())
  );

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const toggle = (code: string) => {
    const next = filters.countries.includes(code)
      ? filters.countries.filter((c) => c !== code)
      : [...filters.countries, code];
    setCountries(next);
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm text-gray-700 dark:text-gray-300 hover:border-[#FF6B2C] transition-colors"
      >
        <Globe size={16} className="text-gray-400" />
        <span>{filters.countries.length === 0 ? 'Tüm Ülkeler' : `${filters.countries.length} seçili`}</span>
        <ChevronDown size={14} className="text-gray-400" />
      </button>

      {open && (
        <div className="absolute top-full left-0 mt-2 w-64 bg-white dark:bg-gray-900 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 z-50 overflow-hidden">
          <div className="p-2">
            <input
              type="text"
              placeholder="Ülke ara..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm text-gray-700 dark:text-gray-300 placeholder-gray-400"
            />
          </div>

          <div className="px-2 pb-1 flex gap-1">
            <button
              onClick={() => setCountries(TOP_10)}
              className="text-xs px-2 py-1 rounded bg-[#FF6B2C]/10 text-[#FF6B2C] hover:bg-[#FF6B2C]/20 font-medium"
            >
              Top 10
            </button>
            <button
              onClick={() => setCountries([])}
              className="text-xs px-2 py-1 rounded bg-gray-100 dark:bg-gray-800 text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-700 font-medium"
            >
              Temizle
            </button>
          </div>

          <div className="max-h-52 overflow-y-auto p-1">
            {filtered.map((c) => {
              const isSelected = filters.countries.includes(c.code);
              return (
                <button
                  key={c.code}
                  onClick={() => toggle(c.code)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${
                    isSelected ? 'bg-[#FF6B2C]/10 text-[#FF6B2C]' : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                  }`}
                >
                  <span>{c.name}</span>
                  {isSelected && <Check size={14} />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
