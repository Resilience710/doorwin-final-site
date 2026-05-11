/** iOS vs Android platform comparison chart */
'use client';

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { Apple, Smartphone } from 'lucide-react';
import type { PlatformData } from '@/types/analytics';

interface PlatformComparisonProps {
  data: PlatformData;
  label?: string;
}

const COLORS = ['#3A86FF', '#00C9A7'];

export default function PlatformComparison({ data, label = 'Platform Bazlı İndirme' }: PlatformComparisonProps) {
  const total = data.ios + data.android;
  const chartData = [
    { name: 'iOS', value: data.ios, pct: total > 0 ? ((data.ios / total) * 100).toFixed(1) : '0' },
    { name: 'Android', value: data.android, pct: total > 0 ? ((data.android / total) * 100).toFixed(1) : '0' },
  ];

  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-800">
      <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">{label}</h3>
      <div className="flex items-center gap-6">
        <ResponsiveContainer width={180} height={180}>
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={50}
              outerRadius={80}
              paddingAngle={4}
              dataKey="value"
            >
              {chartData.map((_, i) => (
                <Cell key={i} fill={COLORS[i]} />
              ))}
            </Pie>
            <Tooltip formatter={(value) => Number(value).toLocaleString()} contentStyle={{ borderRadius: 12, border: '1px solid #E5E7EB' }} />
          </PieChart>
        </ResponsiveContainer>
        <div className="flex-1 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#3A86FF]/10 flex items-center justify-center">
              <Apple size={20} className="text-[#3A86FF]" />
            </div>
            <div>
              <p className="text-lg font-bold text-gray-900 dark:text-white font-display">{data.ios.toLocaleString()}</p>
              <p className="text-xs text-gray-500">iOS ({chartData[0].pct}%)</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#00C9A7]/10 flex items-center justify-center">
              <Smartphone size={20} className="text-[#00C9A7]" />
            </div>
            <div>
              <p className="text-lg font-bold text-gray-900 dark:text-white font-display">{data.android.toLocaleString()}</p>
              <p className="text-xs text-gray-500">Android ({chartData[1].pct}%)</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
