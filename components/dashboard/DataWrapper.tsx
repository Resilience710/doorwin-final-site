/** Loading/error wrapper for data-driven dashboard pages */
'use client';

import { SkeletonKPIGrid, SkeletonChart } from './SkeletonLoader';
import { AlertTriangle } from 'lucide-react';

interface DataWrapperProps<T> {
  loading: boolean;
  error: string | null;
  data: T | null;
  children: (data: T) => React.ReactNode;
}

export default function DataWrapper<T>({ loading, error, data, children }: DataWrapperProps<T>) {
  if (loading) {
    return (
      <div className="space-y-6">
        <SkeletonKPIGrid />
        <SkeletonChart />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-16 h-16 rounded-2xl bg-red-50 dark:bg-red-900/20 flex items-center justify-center mb-4">
          <AlertTriangle size={28} className="text-red-500" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">Veri yüklenemedi</h3>
        <p className="text-sm text-gray-500 max-w-md mb-4">{error}</p>
        <p className="text-xs text-gray-400 max-w-md">
          API anahtarlarınızın <code className="bg-gray-100 dark:bg-gray-800 px-1 rounded">.env.local</code> dosyasında yapılandırıldığından emin olun. Detaylar için sunucu konsolunu kontrol edin.
        </p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">Veri yok</h3>
        <p className="text-sm text-gray-500">Analitik verisi bulunamadı. En az bir API yapılandırılmış olmalı.</p>
      </div>
    );
  }

  return <>{children(data)}</>;
}
