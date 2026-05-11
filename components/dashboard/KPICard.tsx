/** Single KPI metric card with sparkline and comparison */
'use client';

import { useEffect, useState } from 'react';
import { TrendingUp, TrendingDown, Minus, Apple, Smartphone, Layers } from 'lucide-react';
import SparklineChart from './SparklineChart';
import type { KPICardData } from '@/types/analytics';

interface KPICardProps {
  data: KPICardData;
}

function PlatformIcon({ platform }: { platform?: string }) {
  switch (platform) {
    case 'ios': return <Apple size={16} className="text-gray-400" />;
    case 'android': return <Smartphone size={16} className="text-gray-400" />;
    case 'combined': return <Layers size={16} className="text-gray-400" />;
    default: return null;
  }
}

export default function KPICard({ data }: KPICardProps) {
  const [displayValue, setDisplayValue] = useState('0');
  const isPositive = data.change > 0;
  const isNeutral = data.change === 0;

  // Count-up animation
  useEffect(() => {
    const target = typeof data.value === 'number' ? data.value : 0;
    if (target === 0 || typeof data.value === 'string') {
      setDisplayValue(data.formattedValue);
      return;
    }

    const duration = 800;
    const steps = 30;
    const stepDuration = duration / steps;
    let current = 0;
    let step = 0;

    const timer = setInterval(() => {
      step++;
      const progress = step / steps;
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      current = Math.round(target * eased);

      if (data.prefix) {
        setDisplayValue(`${data.prefix}${current.toLocaleString()}`);
      } else {
        setDisplayValue(current.toLocaleString());
      }

      if (step >= steps) {
        clearInterval(timer);
        setDisplayValue(data.formattedValue);
      }
    }, stepDuration);

    return () => clearInterval(timer);
  }, [data.value, data.formattedValue, data.prefix]);

  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-800 hover:border-[#FF6B2C]/30 hover:shadow-lg transition-all duration-300 group">
      {/* Header */}
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
          {data.title}
        </span>
        <PlatformIcon platform={data.platform} />
      </div>

      {/* Value */}
      <div className="flex items-baseline gap-1.5 mb-1">
        <span className="text-2xl font-bold text-gray-900 dark:text-white font-display">
          {displayValue}
        </span>
        {data.suffix && (
          <span className="text-sm text-gray-400 font-medium">{data.suffix}</span>
        )}
      </div>

      {/* Change */}
      <div className="flex items-center gap-1 mb-3">
        {isNeutral ? (
          <Minus size={14} className="text-gray-400" />
        ) : isPositive ? (
          <TrendingUp size={14} className="text-emerald-500" />
        ) : (
          <TrendingDown size={14} className="text-red-500" />
        )}
        <span className={`text-xs font-semibold ${
          isNeutral ? 'text-gray-400' : isPositive ? 'text-emerald-500' : 'text-red-500'
        }`}>
          {isNeutral ? '—' : `${isPositive ? '+' : ''}${data.change}%`}
        </span>
        <span className="text-xs text-gray-400">{data.changeLabel}</span>
      </div>

      {/* Sparkline */}
      {data.sparklineData.length > 0 && (
        <SparklineChart
          data={data.sparklineData}
          color={isNeutral ? '#9CA3AF' : isPositive ? '#10B981' : '#EF4444'}
        />
      )}
    </div>
  );
}
