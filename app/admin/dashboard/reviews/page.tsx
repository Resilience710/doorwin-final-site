/** Reviews and ratings analysis page */
'use client';

import dynamic from 'next/dynamic';
import DataWrapper from '@/components/dashboard/DataWrapper';
import ReviewList from '@/components/dashboard/tables/ReviewList';
import ExportButton from '@/components/dashboard/ExportButton';
import { exportToCSV, exportToExcel, formatReviewsForExport } from '@/lib/export/exportData';
import { useAnalytics } from '@/lib/hooks/useAnalytics';
import { SkeletonChart } from '@/components/dashboard/SkeletonLoader';
import { Star, MessageSquare, TrendingUp } from 'lucide-react';
import type { AnalyticsData } from '@/types/analytics';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';

const RatingDistribution = dynamic(() => import('@/components/dashboard/charts/RatingDistribution'), { ssr: false, loading: () => <SkeletonChart /> });

export default function ReviewsPage() {
  const { data, loading, error } = useAnalytics();

  return (
    <DataWrapper loading={loading} error={error} data={data}>
      {(analytics: AnalyticsData) => {
        const { reviews } = analytics;

        const ratingTrendData = reviews.ratingTrend.map((d) => ({
          ...d,
          date: new Date(d.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        }));

        const positiveCount = (reviews.ratingDistribution[4] ?? 0) + (reviews.ratingDistribution[5] ?? 0);
        const positiveRate = reviews.totalReviews > 0 ? ((positiveCount / reviews.totalReviews) * 100).toFixed(0) : '0';

        const kpis = [
          { label: 'Ortalama Puan', value: reviews.averageRating.toFixed(1), suffix: '/ 5', icon: <Star size={18} />, color: '#FBBF24' },
          { label: 'Toplam Yorum', value: reviews.totalReviews.toLocaleString(), icon: <MessageSquare size={18} />, color: '#3A86FF' },
          { label: 'Olumlu Oran', value: `${positiveRate}%`, icon: <TrendingUp size={18} />, color: '#10B981' },
        ];

        return (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-display">Yorumlar ve Puanlar</h1>
                <p className="text-sm text-gray-500 mt-1">Kullanıcı geri bildirimleri ve puan trendleri</p>
              </div>
              <ExportButton
                onExportCSV={() => exportToCSV(formatReviewsForExport(reviews.recentReviews), 'doorwin-yorumlar')}
                onExportExcel={() => exportToExcel([{ name: 'Yorumlar', data: formatReviewsForExport(reviews.recentReviews) }], 'doorwin-yorumlar')}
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
                  <div className="flex items-baseline gap-1">
                    <p className="text-2xl font-bold text-gray-900 dark:text-white font-display">{kpi.value}</p>
                    {'suffix' in kpi && kpi.suffix && <span className="text-sm text-gray-400">{kpi.suffix}</span>}
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-800">
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">Puan Trendi</h3>
                {ratingTrendData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={280}>
                    <LineChart data={ratingTrendData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                      <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#9CA3AF' }} tickLine={false} axisLine={false} />
                      <YAxis domain={[1, 5]} tick={{ fontSize: 11, fill: '#9CA3AF' }} tickLine={false} axisLine={false} />
                      <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E5E7EB' }} />
                      <Line type="monotone" dataKey="averageRating" name="Avg Rating" stroke="#FBBF24" strokeWidth={2.5} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-[280px] flex items-center justify-center text-sm text-gray-400">Puan trend verisi bulunamadı</div>
                )}
              </div>
              <RatingDistribution distribution={reviews.ratingDistribution} total={reviews.totalReviews} />
            </div>

            <ReviewList reviews={reviews.recentReviews} />
          </div>
        );
      }}
    </DataWrapper>
  );
}
