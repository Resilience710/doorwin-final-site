/** Traffic sources pie chart */
'use client';

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import type { TrafficSource } from '@/types/analytics';

interface TrafficSourcesProps {
  data: TrafficSource[];
}

const COLORS = ['#FF6B2C', '#3A86FF', '#00C9A7', '#FBBF24', '#A78BFA'];

export default function TrafficSources({ data }: TrafficSourcesProps) {
  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-800">
      <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">Trafik Kaynakları</h3>
      <div className="flex flex-col lg:flex-row items-center gap-4">
        <ResponsiveContainer width={200} height={200}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              outerRadius={90}
              innerRadius={40}
              paddingAngle={2}
              dataKey="count"
              nameKey="source"
            >
              {data.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value) => String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
              contentStyle={{ borderRadius: 12, border: '1px solid #E5E7EB' }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="flex-1 space-y-2 w-full">
          {data.map((item, i) => (
            <div key={item.source} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                <span className="text-sm text-gray-700 dark:text-gray-300">{item.source}</span>
              </div>
              <span className="text-sm font-semibold text-gray-900 dark:text-white">{item.percentage}%</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
