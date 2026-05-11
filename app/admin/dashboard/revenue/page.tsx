/** Revenue analysis page */
'use client';

import dynamic from 'next/dynamic';
import DataWrapper from '@/components/dashboard/DataWrapper';
import RevenueTable from '@/components/dashboard/tables/RevenueTable';
import ExportButton from '@/components/dashboard/ExportButton';
import { exportToCSV, exportToExcel, formatRevenueForExport } from '@/lib/export/exportData';
import { useAnalytics } from '@/lib/hooks/useAnalytics';
import { SkeletonChart } from '@/components/dashboard/SkeletonLoader';
import { DollarSign, TrendingUp, Users } from 'lucide-react';
import type { AnalyticsData } from '@/types/analytics';

const RevenueLineChart = dynamic(
  () => import('@/components/dashboard/charts/RevenueChart').then((m) => ({ default: m.RevenueLineChart })),
  { ssr: false, loading: () => <SkeletonChart /> }
);
const MonthlyRevenueBarChart = dynamic(
  () => import('@/components/dashboard/charts/RevenueChart').then((m) => ({ default: m.MonthlyRevenueBarChart })),
  { ssr: false, loading: () => <SkeletonChart /> }
);
const RevenueSourceChart = dynamic(
  () => import('@/components/dashboard/charts/RevenueChart').then((m) => ({ default: m.RevenueSourceChart })),
  { ssr: false, loading: () => <SkeletonChart /> }
);
const CountryMap = dynamic(() => import('@/components/dashboard/charts/CountryMap'), { ssr: false, loading: () => <SkeletonChart /> });

export default function RevenuePage() {
  const { data, loading, error } = useAnalytics();

  return (
    <DataWrapper loading={loading} error={error} data={data}>
      {(analytics: AnalyticsData) => {
        const { revenue } = analytics;

        // Defensive cap — beklenmeyen büyük değerlerden kaçın
        const growthRate = Number.isFinite(revenue.monthlyGrowthRate)
          ? Math.max(-99, Math.min(999, revenue.monthlyGrowthRate))
          : 0;

        const kpis = [
          { label: 'Toplam Gelir', value: `₺${revenue.totalRevenue.toLocaleString()}`, icon: <DollarSign size={18} />, color: '#FF6B2C' },
          { label: 'ARPU', value: `₺${revenue.arpu}`, icon: <Users size={18} />, color: '#3A86FF' },
          { label: 'Aylık Büyüme', value: `${growthRate > 0 ? '+' : ''}${growthRate.toFixed(1)}%`, icon: <TrendingUp size={18} />, color: '#00C9A7' },
        ];

        const mapData = revenue.byCountry.map((c) => ({
          ...c,
          downloads: Math.round(c.revenue),
        }));

        return (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-display">Gelir</h1>
                <p className="text-sm text-gray-500 mt-1">Gelir dağılımı ve trendler</p>
              </div>
              <ExportButton
                onExportCSV={() => exportToCSV(formatRevenueForExport(revenue.daily), 'doorwin-gelir')}
                onExportExcel={() => exportToExcel([{ name: 'Gelir', data: formatRevenueForExport(revenue.daily) }], 'doorwin-gelir')}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {kpis.map((kpi) => (
                <div key={kpi.label} className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-800">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${kpi.color}15`, color: kpi.color }}>
                      {kpi.icon}
                    </div>
                    <span className="text-xs text-gray-500 font-medium">{kpi.label}</span>
                  </div>
                  <p className="text-xl font-bold text-gray-900 dark:text-white font-display">{kpi.value}</p>
                </div>
              ))}
            </div>

            <RevenueLineChart data={revenue.daily.slice(-30)} />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <MonthlyRevenueBarChart data={revenue.monthly} />
              <RevenueSourceChart data={revenue.bySource} />
            </div>

            <CountryMap data={mapData} title="Ülke Bazlı Gelir" valueLabel="Gelir" valuePrefix="₺" />
            <RevenueTable data={revenue.byCountry} />
          </div>
        );
      }}
    </DataWrapper>
  );
}
