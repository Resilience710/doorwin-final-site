/** Growth analysis page */
'use client';

import dynamic from 'next/dynamic';
import DataWrapper from '@/components/dashboard/DataWrapper';
import { useAnalytics } from '@/lib/hooks/useAnalytics';
import { SkeletonChart } from '@/components/dashboard/SkeletonLoader';
import { TrendingUp, Target, Calendar, Award } from 'lucide-react';
import type { AnalyticsData } from '@/types/analytics';
import {
  ResponsiveContainer,
  LineChart,
  AreaChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
} from 'recharts';

const GrowthTrend = dynamic(() => import('@/components/dashboard/charts/GrowthTrend'), { ssr: false, loading: () => <SkeletonChart /> });

export default function GrowthPage() {
  const { data, loading, error } = useAnalytics();

  return (
    <DataWrapper loading={loading} error={error} data={data}>
      {(analytics: AnalyticsData) => {
        const { growth } = analytics;

        const weeklyData = growth.weeklyGrowthTrend.map((d) => ({
          ...d,
          week: new Date(d.week).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        }));

        const monthlyData = growth.monthlyGrowthTrend.map((d) => ({
          ...d,
          month: new Date(d.month + '-01').toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
        }));

        const projectionData = [
          ...growth.cumulativeDownloads.slice(-30).map((d) => ({
            date: new Date(d.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
            actual: d.total,
            projected: null as number | null,
            lower: null as number | null,
            upper: null as number | null,
          })),
          ...growth.projection.filter((_, i) => i % 3 === 0).map((d) => ({
            date: new Date(d.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
            actual: null as number | null,
            projected: d.projected,
            lower: d.lower,
            upper: d.upper,
          })),
        ];

        const capPct = (v: number) => {
          if (!Number.isFinite(v)) return 0;
          return Math.max(-99, Math.min(999, v));
        };
        const wow = capPct(growth.weekOverWeek);
        const mom = capPct(growth.monthOverMonth);

        const kpis = [
          { label: 'Haftalık Değişim', value: `${wow > 0 ? '+' : ''}${wow.toFixed(1)}%`, icon: <Calendar size={18} />, color: wow >= 0 ? '#10B981' : '#EF4444' },
          { label: 'Aylık Değişim', value: `${mom > 0 ? '+' : ''}${mom.toFixed(1)}%`, icon: <TrendingUp size={18} />, color: mom >= 0 ? '#10B981' : '#EF4444' },
          { label: 'Son Hedef', value: growth.milestones.filter((m) => m.achieved).pop()?.label ?? 'N/A', icon: <Award size={18} />, color: '#FBBF24' },
          { label: 'Sonraki Hedef', value: growth.milestones.find((m) => !m.achieved)?.label ?? 'N/A', icon: <Target size={18} />, color: '#3A86FF' },
        ];

        return (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-display">Büyüme</h1>
              <p className="text-sm text-gray-500 mt-1">Büyüme trendleri, hedefler ve projeksiyonlar</p>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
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

            <GrowthTrend data={growth.cumulativeDownloads} milestones={growth.milestones} />

            {weeklyData.length > 0 && monthlyData.length > 0 && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-800">
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">Haftalık Büyüme</h3>
                  <ResponsiveContainer width="100%" height={280}>
                    <LineChart data={weeklyData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                      <XAxis dataKey="week" tick={{ fontSize: 10, fill: '#9CA3AF' }} tickLine={false} axisLine={false} />
                      <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} tickLine={false} axisLine={false} tickFormatter={(v) => `${v}%`} />
                      <Tooltip formatter={(value) => [`${value}%`, '']} contentStyle={{ borderRadius: 12, border: '1px solid #E5E7EB' }} />
                      <ReferenceLine y={0} stroke="#E5E7EB" />
                      <Line type="monotone" dataKey="growthRate" name="Haftalık Büyüme" stroke="#3A86FF" strokeWidth={2} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                <div className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-800">
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">Aylık Büyüme</h3>
                  <ResponsiveContainer width="100%" height={280}>
                    <LineChart data={monthlyData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                      <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#9CA3AF' }} tickLine={false} axisLine={false} />
                      <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} tickLine={false} axisLine={false} tickFormatter={(v) => `${v}%`} />
                      <Tooltip formatter={(value) => [`${value}%`, '']} contentStyle={{ borderRadius: 12, border: '1px solid #E5E7EB' }} />
                      <ReferenceLine y={0} stroke="#E5E7EB" />
                      <Line type="monotone" dataKey="growthRate" name="Aylık Büyüme" stroke="#00C9A7" strokeWidth={2} dot={{ r: 3, fill: '#00C9A7' }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {projectionData.length > 0 && (
              <div className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-800">
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">Büyüme Projeksiyonu (90 gün)</h3>
                <ResponsiveContainer width="100%" height={320}>
                  <AreaChart data={projectionData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                    <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#9CA3AF' }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
                    <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} tickLine={false} axisLine={false} tickFormatter={(v) => v >= 1000 ? `${(v / 1000).toFixed(0)}K` : v} />
                    <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E5E7EB' }} />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Area type="monotone" dataKey="upper" name="Üst Sınır" stroke="none" fill="#FF6B2C" fillOpacity={0.05} />
                    <Area type="monotone" dataKey="lower" name="Alt Sınır" stroke="none" fill="#FF6B2C" fillOpacity={0.05} />
                    <Line type="monotone" dataKey="actual" name="Gerçek" stroke="#FF6B2C" strokeWidth={2.5} dot={false} />
                    <Line type="monotone" dataKey="projected" name="Projeksiyon" stroke="#FF6B2C" strokeWidth={2} strokeDasharray="6 3" dot={false} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}

            <div className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-800">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">Hedefler</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
                {growth.milestones.map((m) => (
                  <div
                    key={m.value}
                    className={`rounded-xl p-3 text-center border transition-all ${
                      m.achieved
                        ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800'
                        : 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 opacity-60'
                    }`}
                  >
                    <div className={`text-lg font-bold font-display ${m.achieved ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-400'}`}>
                      {m.label}
                    </div>
                    <div className="text-[10px] text-gray-500 mt-1">
                      {m.achieved && m.date ? new Date(m.date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : 'Yaklaşan'}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      }}
    </DataWrapper>
  );
}
