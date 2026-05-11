/** Rating distribution horizontal bar chart */
'use client';

import { Star } from 'lucide-react';

interface RatingDistributionProps {
  distribution: Record<number, number>;
  total: number;
}

export default function RatingDistribution({ distribution, total }: RatingDistributionProps) {
  const stars = [5, 4, 3, 2, 1];
  const colors: Record<number, string> = {
    5: '#10B981',
    4: '#34D399',
    3: '#FBBF24',
    2: '#F97316',
    1: '#EF4444',
  };

  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-800">
      <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">Puan Dağılımı</h3>
      <div className="space-y-3">
        {stars.map((star) => {
          const count = distribution[star] ?? 0;
          const pct = total > 0 ? (count / total) * 100 : 0;
          return (
            <div key={star} className="flex items-center gap-3">
              <div className="flex items-center gap-1 w-12 shrink-0">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{star}</span>
                <Star size={14} fill={colors[star]} stroke={colors[star]} />
              </div>
              <div className="flex-1 h-3 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{ width: `${pct}%`, backgroundColor: colors[star] }}
                />
              </div>
              <span className="text-xs text-gray-500 w-16 text-right">
                {count} ({pct.toFixed(0)}%)
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
