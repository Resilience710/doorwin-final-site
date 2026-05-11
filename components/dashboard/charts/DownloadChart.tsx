/** Download trend line/bar chart */
'use client';

import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import type { DailyData } from '@/types/analytics';

interface DownloadChartProps {
  data: DailyData[];
  mode?: 'line' | 'stacked';
}

export default function DownloadChart({ data, mode = 'line' }: DownloadChartProps) {
  const chartData = data.map((d) => ({
    ...d,
    date: new Date(d.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
  }));

  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-800">
      <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">İndirme Trendi</h3>
      <ResponsiveContainer width="100%" height={320}>
        <ComposedChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
          <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#9CA3AF' }} tickLine={false} axisLine={false} />
          <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} tickLine={false} axisLine={false} />
          <Tooltip
            contentStyle={{ borderRadius: 12, border: '1px solid #E5E7EB', boxShadow: '0 4px 6px -1px rgba(0,0,0,.1)' }}
            labelStyle={{ fontWeight: 600, marginBottom: 4 }}
          />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          {mode === 'stacked' ? (
            <>
              <Bar dataKey="ios" name="iOS" stackId="a" fill="#3A86FF" radius={[0, 0, 0, 0]} />
              <Bar dataKey="android" name="Android" stackId="a" fill="#00C9A7" radius={[4, 4, 0, 0]} />
            </>
          ) : (
            <>
              <Line type="monotone" dataKey="total" name="Toplam" stroke="#FF6B2C" strokeWidth={2.5} dot={false} />
              <Line type="monotone" dataKey="ios" name="iOS" stroke="#3A86FF" strokeWidth={1.5} dot={false} strokeDasharray="5 5" />
              <Line type="monotone" dataKey="android" name="Android" stroke="#00C9A7" strokeWidth={1.5} dot={false} strokeDasharray="5 5" />
            </>
          )}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
