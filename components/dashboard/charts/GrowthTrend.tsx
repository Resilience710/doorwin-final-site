/** Cumulative growth trend chart with milestones */
'use client';

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import type { CumulativeData, Milestone } from '@/types/analytics';

interface GrowthTrendProps {
  data: CumulativeData[];
  milestones: Milestone[];
}

export default function GrowthTrend({ data, milestones }: GrowthTrendProps) {
  const chartData = data.filter((_, i) => i % 3 === 0).map((d) => ({
    ...d,
    label: new Date(d.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
  }));

  const achievedMilestones = milestones.filter((m) => m.achieved);

  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-800">
      <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">Kümülatif Büyüme</h3>
      <ResponsiveContainer width="100%" height={360}>
        <AreaChart data={chartData}>
          <defs>
            <linearGradient id="growthGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#FF6B2C" stopOpacity={0.15} />
              <stop offset="95%" stopColor="#FF6B2C" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
          <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#9CA3AF' }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
          <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} tickLine={false} axisLine={false} tickFormatter={(v) => v >= 1000 ? `${(v / 1000).toFixed(0)}K` : v} />
          <Tooltip
            formatter={(value) => [Number(value).toLocaleString(), 'İndirmeler']}
            contentStyle={{ borderRadius: 12, border: '1px solid #E5E7EB' }}
          />
          {achievedMilestones.map((m) => (
            <ReferenceLine
              key={m.value}
              y={m.value}
              stroke="#3A86FF"
              strokeDasharray="4 4"
              strokeOpacity={0.5}
              label={{ value: m.label, position: 'right', fill: '#3A86FF', fontSize: 10 }}
            />
          ))}
          <Area type="monotone" dataKey="total" stroke="#FF6B2C" strokeWidth={2.5} fill="url(#growthGrad)" dot={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
