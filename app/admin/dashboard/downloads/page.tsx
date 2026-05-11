/** Downloads analysis page */
'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import DataWrapper from '@/components/dashboard/DataWrapper';
import CountryTable from '@/components/dashboard/tables/CountryTable';
import DownloadTable from '@/components/dashboard/tables/DownloadTable';
import ExportButton from '@/components/dashboard/ExportButton';
import { exportToCSV, exportToExcel, formatDownloadsForExport, formatCountriesForExport } from '@/lib/export/exportData';
import { useAnalytics } from '@/lib/hooks/useAnalytics';
import { SkeletonChart } from '@/components/dashboard/SkeletonLoader';
import type { AnalyticsData } from '@/types/analytics';

const DownloadChart = dynamic(() => import('@/components/dashboard/charts/DownloadChart'), { ssr: false, loading: () => <SkeletonChart /> });
const PlatformComparison = dynamic(() => import('@/components/dashboard/charts/PlatformComparison'), { ssr: false, loading: () => <SkeletonChart /> });
const GrowthTrend = dynamic(() => import('@/components/dashboard/charts/GrowthTrend'), { ssr: false, loading: () => <SkeletonChart /> });
const CountryMap = dynamic(() => import('@/components/dashboard/charts/CountryMap'), { ssr: false, loading: () => <SkeletonChart /> });

type TimeRange = '30' | '60' | '90' | '180' | '365' | 'all';

export default function DownloadsPage() {
  const { data, loading, error } = useAnalytics();
  const [range, setRange] = useState<TimeRange>('30');
  const [chartMode, setChartMode] = useState<'line' | 'stacked'>('line');

  return (
    <DataWrapper loading={loading} error={error} data={data}>
      {(analytics: AnalyticsData) => {
        const days = range === 'all' ? analytics.downloads.daily.length : parseInt(range);
        const filteredDaily = analytics.downloads.daily.slice(-days);

        return (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-display">İndirmeler</h1>
                <p className="text-sm text-gray-500 mt-1">Detaylı indirme analitikleri ve trendler</p>
              </div>
              <div className="flex items-center gap-2">
                <ExportButton
                  onExportCSV={() => exportToCSV(formatDownloadsForExport(filteredDaily), 'doorwin-downloads')}
                  onExportExcel={() => exportToExcel([
                    { name: 'Downloads', data: formatDownloadsForExport(filteredDaily) },
                    { name: 'Countries', data: formatCountriesForExport(analytics.downloads.byCountry) },
                  ], 'doorwin-downloads')}
                />
                <div className="flex rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
                  {([['30', '30D'], ['60', '60D'], ['90', '90D'], ['180', '6M'], ['365', '1Y'], ['all', 'All']] as [TimeRange, string][]).map(([val, label]) => (
                    <button
                      key={val}
                      onClick={() => setRange(val)}
                      className={`px-3 py-1.5 text-xs font-medium transition-colors ${
                        range === val ? 'bg-[#FF6B2C] text-white' : 'bg-white dark:bg-gray-800 text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <div className="flex rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
                  <button onClick={() => setChartMode('line')} className={`px-3 py-1.5 text-xs font-medium ${chartMode === 'line' ? 'bg-[#FF6B2C] text-white' : 'bg-white dark:bg-gray-800 text-gray-500'}`}>Çizgi</button>
                  <button onClick={() => setChartMode('stacked')} className={`px-3 py-1.5 text-xs font-medium ${chartMode === 'stacked' ? 'bg-[#FF6B2C] text-white' : 'bg-white dark:bg-gray-800 text-gray-500'}`}>Yığın</button>
                </div>
              </div>
            </div>

            <DownloadChart data={filteredDaily} mode={chartMode} />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <GrowthTrend data={analytics.growth.cumulativeDownloads} milestones={analytics.growth.milestones} />
              </div>
              <PlatformComparison data={analytics.downloads.byPlatform} />
            </div>

            <CountryMap data={analytics.downloads.byCountry} />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <CountryTable data={analytics.downloads.byCountry} />
              <DownloadTable data={filteredDaily} />
            </div>
          </div>
        );
      }}
    </DataWrapper>
  );
}
