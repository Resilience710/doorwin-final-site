/** Revenue trend line/area chart */
'use client';

import {
  ResponsiveContainer,
  ComposedChart,
  AreaChart,
  Area,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import type { DailyRevenueData, MonthlyRevenueData, RevenueSourceData } from '@/types/analytics';

interface RevenueLineChartProps {
  data: DailyRevenueData[];
}

export function RevenueLineChart({ data }: RevenueLineChartProps) {
  const chartData = data.map((d) => ({
    ...d,
    date: new Date(d.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
  }));

  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-800">
      <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">Günlük Gelir</h3>
      <ResponsiveContainer width="100%" height={320}>
        <AreaChart data={chartData}>
          <defs>
            <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#FF6B2C" stopOpacity={0.2} />
              <stop offset="95%" stopColor="#FF6B2C" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
          <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#9CA3AF' }} tickLine={false} axisLine={false} />
          <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} tickLine={false} axisLine={false} tickFormatter={(v) => `₺${v}`} />
          <Tooltip formatter={(value) => [`₺${Number(value).toFixed(2)}`, '']} contentStyle={{ borderRadius: 12, border: '1px solid #E5E7EB' }} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Area type="monotone" dataKey="revenue" name="Gelir" stroke="#FF6B2C" strokeWidth={2} fill="url(#revGrad)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

interface MonthlyRevenueBarChartProps {
  data: MonthlyRevenueData[];
}

export function MonthlyRevenueBarChart({ data }: MonthlyRevenueBarChartProps) {
  const chartData = data.map((d) => ({
    ...d,
    label: new Date(d.month + '-01').toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
  }));

  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-800">
      <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">Aylık Gelir</h3>
      <ResponsiveContainer width="100%" height={320}>
        <ComposedChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
          <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#9CA3AF' }} tickLine={false} axisLine={false} />
          <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} tickLine={false} axisLine={false} tickFormatter={(v) => `₺${(v / 1000).toFixed(0)}k`} />
          <Tooltip formatter={(value) => [`₺${Number(value).toLocaleString()}`, '']} contentStyle={{ borderRadius: 12, border: '1px solid #E5E7EB' }} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Bar dataKey="ios" name="iOS" stackId="a" fill="#3A86FF" radius={[0, 0, 0, 0]} />
          <Bar dataKey="android" name="Android" stackId="a" fill="#00C9A7" radius={[4, 4, 0, 0]} />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

interface RevenueSourceChartProps {
  data: RevenueSourceData[];
}

export function RevenueSourceChart({ data }: RevenueSourceChartProps) {
  const COLORS = ['#FF6B2C', '#3A86FF', '#00C9A7'];

  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-800">
      <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">Gelir Kaynakları</h3>
      <div className="space-y-3">
        {data.map((item, i) => (
          <div key={item.source}>
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm text-gray-700 dark:text-gray-300">{item.source}</span>
              <span className="text-sm font-semibold text-gray-900 dark:text-white">₺{item.revenue.toLocaleString()} ({item.percentage}%)</span>
            </div>
            <div className="w-full h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{ width: `${item.percentage}%`, backgroundColor: COLORS[i % COLORS.length] }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
