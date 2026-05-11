/** Conversion and traffic analysis page */
'use client';

import dynamic from 'next/dynamic';
import DataWrapper from '@/components/dashboard/DataWrapper';
import { useAnalytics } from '@/lib/hooks/useAnalytics';
import { SkeletonChart } from '@/components/dashboard/SkeletonLoader';
import { Apple, Smartphone } from 'lucide-react';
import type { AnalyticsData } from '@/types/analytics';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';

const ConversionFunnel = dynamic(() => import('@/components/dashboard/charts/ConversionFunnel'), { ssr: false, loading: () => <SkeletonChart /> });
const TrafficSources = dynamic(() => import('@/components/dashboard/charts/TrafficSources'), { ssr: false, loading: () => <SkeletonChart /> });

export default function ConversionPage() {
  const { data, loading, error } = useAnalytics();

  return (
    <DataWrapper loading={loading} error={error} data={data}>
      {(analytics: AnalyticsData) => {
        const { conversion } = analytics;

        const trendData = conversion.conversionTrend.map((d) => ({
          ...d,
          date: new Date(d.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        }));

        return (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-display">Dönüşüm ve Trafik</h1>
              <p className="text-sm text-gray-500 mt-1">Mağaza dönüşüm oranları ve trafik kaynakları</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <ConversionFunnel
                storeViews={conversion.storeViews}
                productPageViews={conversion.productPageViews}
                downloads={conversion.downloads}
              />
              {conversion.trafficSources.length > 0 ? (
                <TrafficSources data={conversion.trafficSources} />
              ) : (
                <div className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-800 flex items-center justify-center">
                  <p className="text-sm text-gray-400">Trafik kaynağı verisi App Store Analytics API gerektirir</p>
                </div>
              )}
            </div>

            {trendData.length > 0 && (
              <div className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-800">
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">Dönüşüm Oranı Trendi</h3>
                <ResponsiveContainer width="100%" height={320}>
                  <LineChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#9CA3AF' }} tickLine={false} axisLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} tickLine={false} axisLine={false} tickFormatter={(v) => `${v}%`} />
                    <Tooltip formatter={(value) => [`${value}%`, '']} contentStyle={{ borderRadius: 12, border: '1px solid #E5E7EB' }} />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Line type="monotone" dataKey="conversionRate" name="Dönüşüm Oranı" stroke="#FF6B2C" strokeWidth={2.5} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {(['ios', 'android'] as const).map((platform) => {
                const p = conversion.byPlatform[platform];
                return (
                  <div key={platform} className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-800">
                    <div className="flex items-center gap-2 mb-4">
                      {platform === 'ios' ? <Apple size={18} className="text-[#3A86FF]" /> : <Smartphone size={18} className="text-[#00C9A7]" />}
                      <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                        {platform === 'ios' ? 'iOS' : 'Android'} Dönüşüm
                      </h3>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Mağaza Görüntülenme</p>
                        <p className="text-lg font-bold text-gray-900 dark:text-white font-display">{p.storeViews.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 mb-1">İndirmeler</p>
                        <p className="text-lg font-bold text-gray-900 dark:text-white font-display">{p.downloads.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Dönüşüm Oranı</p>
                        <p className="text-lg font-bold font-display" style={{ color: platform === 'ios' ? '#3A86FF' : '#00C9A7' }}>
                          {p.conversionRate}%
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {conversion.byCountry.length > 0 && (
              <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
                <div className="px-5 py-4 border-b border-gray-200 dark:border-gray-800">
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Ülke Bazlı Dönüşüm</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-100 dark:border-gray-800">
                        <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase">Ülke</th>
                        <th className="text-right px-5 py-3 text-xs font-medium text-gray-500 uppercase">Mağaza Görüntülenme</th>
                        <th className="text-right px-5 py-3 text-xs font-medium text-gray-500 uppercase">İndirmeler</th>
                        <th className="text-right px-5 py-3 text-xs font-medium text-gray-500 uppercase">Dönüşüm Oranı</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                      {conversion.byCountry.map((c) => (
                        <tr key={c.countryCode} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                          <td className="px-5 py-3 font-medium text-gray-700 dark:text-gray-300">{c.country}</td>
                          <td className="px-5 py-3 text-right text-gray-600 dark:text-gray-400">{c.storeViews.toLocaleString()}</td>
                          <td className="px-5 py-3 text-right text-gray-600 dark:text-gray-400">{c.downloads.toLocaleString()}</td>
                          <td className="px-5 py-3 text-right font-semibold text-[#FF6B2C]">{c.conversionRate}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        );
      }}
    </DataWrapper>
  );
}
