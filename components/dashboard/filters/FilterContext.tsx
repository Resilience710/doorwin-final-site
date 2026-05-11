/** Global filter state context for dashboard */
'use client';

import { createContext, useContext, useState, useCallback, useMemo } from 'react';
import type { FilterState, DatePreset, Platform } from '@/types/analytics';

interface FilterContextType {
  filters: FilterState;
  setDatePreset: (preset: DatePreset) => void;
  setCustomDateRange: (start: string, end: string) => void;
  setPlatform: (platform: 'all' | Platform) => void;
  setCountries: (countries: string[]) => void;
  toggleComparison: () => void;
  resetFilters: () => void;
}

const defaultFilters: FilterState = {
  dateRange: {
    preset: 'allTime',
    startDate: null,
    endDate: null,
  },
  platform: 'all',
  countries: [],
  comparison: false,
};

const FilterContext = createContext<FilterContextType | null>(null);

export function FilterProvider({ children }: { children: React.ReactNode }) {
  const [filters, setFilters] = useState<FilterState>(defaultFilters);

  const setDatePreset = useCallback((preset: DatePreset) => {
    setFilters((prev) => ({
      ...prev,
      dateRange: { preset, startDate: null, endDate: null },
    }));
  }, []);

  const setCustomDateRange = useCallback((start: string, end: string) => {
    setFilters((prev) => ({
      ...prev,
      dateRange: { preset: 'allTime', startDate: start, endDate: end },
    }));
  }, []);

  const setPlatform = useCallback((platform: 'all' | Platform) => {
    setFilters((prev) => ({ ...prev, platform }));
  }, []);

  const setCountries = useCallback((countries: string[]) => {
    setFilters((prev) => ({ ...prev, countries }));
  }, []);

  const toggleComparison = useCallback(() => {
    setFilters((prev) => ({ ...prev, comparison: !prev.comparison }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(defaultFilters);
  }, []);

  const value = useMemo(
    () => ({ filters, setDatePreset, setCustomDateRange, setPlatform, setCountries, toggleComparison, resetFilters }),
    [filters, setDatePreset, setCustomDateRange, setPlatform, setCountries, toggleComparison, resetFilters]
  );

  return <FilterContext.Provider value={value}>{children}</FilterContext.Provider>;
}

export function useFilters(): FilterContextType {
  const ctx = useContext(FilterContext);
  if (!ctx) throw new Error('useFilters must be used within FilterProvider');
  return ctx;
}
