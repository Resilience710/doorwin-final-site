/** Dashboard mode context — App (mobil) / Website (web) geçişi */
'use client';

import { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { usePathname } from 'next/navigation';

export type DashboardMode = 'app' | 'website';

interface ContextType {
  mode: DashboardMode;
  setMode: (mode: DashboardMode) => void;
}

const DashboardModeContext = createContext<ContextType | null>(null);

const STORAGE_KEY = 'doorwin_dashboard_mode';

export function DashboardModeProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mode, setModeState] = useState<DashboardMode>('app');

  // URL'den mode'u tespit et
  useEffect(() => {
    if (pathname?.includes('/dashboard/website')) {
      setModeState('website');
    } else if (pathname === '/admin/dashboard' || pathname?.match(/^\/admin\/dashboard\/(downloads|revenue|reviews|growth)/)) {
      // Ana app route'ları
      setModeState('app');
    } else {
      // localStorage'dan oku
      const stored = typeof window !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;
      if (stored === 'app' || stored === 'website') setModeState(stored);
    }
  }, [pathname]);

  const setMode = useCallback((newMode: DashboardMode) => {
    setModeState(newMode);
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, newMode);
    }
  }, []);

  const value = useMemo(() => ({ mode, setMode }), [mode, setMode]);

  return <DashboardModeContext.Provider value={value}>{children}</DashboardModeContext.Provider>;
}

export function useDashboardMode(): ContextType {
  const ctx = useContext(DashboardModeContext);
  if (!ctx) throw new Error('useDashboardMode must be used within DashboardModeProvider');
  return ctx;
}
