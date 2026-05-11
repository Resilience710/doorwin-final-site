/** Dashboard overview page — KPI cards + summary charts */
'use client';

import dynamic from 'next/dynamic';
import KPIGrid from '@/components/dashboard/KPIGrid';
import DataWrapper from '@/components/dashboard/DataWrapper';
import ExportButton from '@/components/dashboard/ExportButton';
import { exportToCSV, exportToExcel, formatDownloadsForExport, formatRevenueForExport, formatReviewsForExport } from '@/lib/export/exportData';
import { useAnalytics } from '@/lib/hooks/useAnalytics';
import { SkeletonChart } from '@/components/dashboard/SkeletonLoader';
import type { AnalyticsData } from '@/types/analytics';

const DownloadChart = dynamic(() => import('@/components/dashboard/charts/DownloadChart'), { ssr: false, loading: () => <SkeletonChart /> });
const PlatformComparison = dynamic(() => import('@/components/dashboard/charts/PlatformComparison'), { ssr: false, loading: () => <SkeletonChart /> });
const GrowthTrend = dynamic(() => import('@/components/dashboard/charts/GrowthTrend'), { ssr: false, loading: () => <SkeletonChart /> });
const RatingDistribution = dynamic(() => import('@/components/dashboard/charts/RatingDistribution'), { ssr: false, loading: () => <SkeletonChart /> });

export default function DashboardOverview() {
  const { data, kpiCards, loading, error } = useAnalytics();

  return (
    <DataWrapper loading={loading} error={error} data={data}>
      {(analytics: AnalyticsData) => (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-display">Genel Bakış</h1>
              <p className="text-sm text-gray-500 mt-1">Temel metrikler ve performans özeti</p>
            </div>
            <ExportButton
              onExportCSV={() => exportToCSV(formatDownloadsForExport(analytics.downloads.daily), 'doorwin-toplam')}
              onExportExcel={() => exportToExcel([
                { name: 'İndirmeler', data: formatDownloadsForExport(analytics.downloads.daily) },
                { name: 'Gelir', data: formatRevenueForExport(analytics.revenue.daily) },
                { name: 'Yorumlar', data: formatReviewsForExport(analytics.reviews.recentReviews) },
              ], 'doorwin-toplam')}
            />
          </div>

          <KPIGrid cards={kpiCards} />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <DownloadChart data={analytics.downloads.daily.slice(-30)} />
            </div>
            <PlatformComparison data={analytics.downloads.byPlatform} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <GrowthTrend data={analytics.growth.cumulativeDownloads} milestones={analytics.growth.milestones} />
            <RatingDistribution distribution={analytics.reviews.ratingDistribution} total={analytics.reviews.totalReviews} />
          </div>
        </div>
      )}
    </DataWrapper>
  );
}
