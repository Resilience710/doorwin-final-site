/** KPI cards grid layout for dashboard overview */
'use client';

import KPICard from './KPICard';
import type { KPICardData } from '@/types/analytics';

interface KPIGridProps {
  cards: KPICardData[];
}

export default function KPIGrid({ cards }: KPIGridProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
      {cards.map((card) => (
        <KPICard key={card.id} data={card} />
      ))}
    </div>
  );
}
