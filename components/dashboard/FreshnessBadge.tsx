/**
 * Freshness badge — shows the user how recent each platform's data is.
 *
 * Compact view: "Apple: 6 May • Android: 7 May" with a hover/click panel
 * that drills into per-source detail (downloads/revenue/reviews) and
 * notes when a number is an estimate vs. finalized.
 */
'use client';

import { useState } from 'react';
import { Apple, Smartphone, Info } from 'lucide-react';
import type { DataFreshness, FreshnessEntry } from '@/types/analytics';

interface FreshnessBadgeProps {
  freshness: DataFreshness | null;
}

function fmtDate(d: string | null): string {
  if (!d) return '—';
  // d is YYYY-MM-DD; render as "7 May"
  const date = new Date(d + 'T00:00:00Z');
  if (isNaN(date.getTime())) return d;
  return date.toLocaleDateString('tr-TR', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  });
}

function daysAgo(d: string | null): number | null {
  if (!d) return null;
  const date = new Date(d + 'T00:00:00Z');
  if (isNaN(date.getTime())) return null;
  const today = new Date();
  const diff = Math.floor((today.getTime() - date.getTime()) / 86_400_000);
  return diff;
}

function staleness(d: string | null): 'fresh' | 'recent' | 'stale' {
  const diff = daysAgo(d);
  if (diff === null) return 'stale';
  if (diff <= 2) return 'fresh';
  if (diff <= 7) return 'recent';
  return 'stale';
}

const SOURCE_LABEL: Record<FreshnessEntry['source'], string> = {
  'play-reporting-api': 'Play Developer Reporting API',
  'play-console-csv': 'Play Console CSV',
  'play-console-earnings': 'Play Console — Earnings (kesinleşmiş)',
  'play-console-sales-estimate': 'Play Console — Estimated Sales (tahmini)',
  'play-publisher-api': 'Play Publisher API',
  'app-store-sales-report': 'App Store Connect — Sales Report',
  'app-store-connect': 'App Store Connect',
  'unavailable': 'Yapılandırılmamış',
};

function statusDot(level: 'fresh' | 'recent' | 'stale'): string {
  if (level === 'fresh') return 'bg-emerald-500';
  if (level === 'recent') return 'bg-amber-500';
  return 'bg-gray-400';
}

export default function FreshnessBadge({ freshness }: FreshnessBadgeProps) {
  const [open, setOpen] = useState(false);

  if (!freshness) return null;

  const iosLatest = freshness.ios.downloads.latestDate ?? freshness.ios.revenue.latestDate;
  const androidLatest = freshness.android.downloads.latestDate ?? freshness.android.revenue.latestDate;

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 text-xs"
        title="Veri kaynaklarının güncellik bilgisi"
      >
        <Apple size={12} className="text-gray-500" />
        <span className="flex items-center gap-1">
          <span className={`w-1.5 h-1.5 rounded-full ${statusDot(staleness(iosLatest))}`} />
          <span className="text-gray-700 dark:text-gray-300">{fmtDate(iosLatest)}</span>
        </span>
        <span className="w-px h-3 bg-gray-300 dark:bg-gray-700" />
        <Smartphone size={12} className="text-gray-500" />
        <span className="flex items-center gap-1">
          <span className={`w-1.5 h-1.5 rounded-full ${statusDot(staleness(androidLatest))}`} />
          <span className="text-gray-700 dark:text-gray-300">{fmtDate(androidLatest)}</span>
        </span>
        <Info size={11} className="text-gray-400 ml-0.5" />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-2 w-[360px] z-20 bg-white dark:bg-gray-900 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-800">
              <h3 className="font-semibold text-sm text-gray-900 dark:text-white">
                Veri Güncelliği
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">
                Her kaynağın en son işlenmiş veri tarihi
              </p>
            </div>

            <PlatformSection
              icon={<Apple size={14} />}
              title="iOS — App Store Connect"
              entries={[
                { label: 'İndirme', entry: freshness.ios.downloads },
                { label: 'Gelir', entry: freshness.ios.revenue },
                { label: 'Yorumlar', entry: freshness.ios.reviews },
              ]}
            />

            <PlatformSection
              icon={<Smartphone size={14} />}
              title="Android — Google Play"
              entries={[
                { label: 'İndirme', entry: freshness.android.downloads },
                { label: 'Gelir', entry: freshness.android.revenue },
                { label: 'Yorumlar', entry: freshness.android.reviews },
              ]}
            />

            <div className="px-4 py-2.5 bg-gray-50 dark:bg-gray-800/50 text-[11px] text-gray-500 border-t border-gray-100 dark:border-gray-800">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> ≤ 2 gün
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 ml-2" /> ≤ 7 gün
                <span className="w-1.5 h-1.5 rounded-full bg-gray-400 ml-2" /> daha eski
              </span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function PlatformSection({
  icon,
  title,
  entries,
}: {
  icon: React.ReactNode;
  title: string;
  entries: { label: string; entry: FreshnessEntry }[];
}) {
  return (
    <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-800 last:border-b-0">
      <div className="flex items-center gap-2 mb-2 text-gray-700 dark:text-gray-300">
        {icon}
        <span className="text-xs font-semibold">{title}</span>
      </div>
      <div className="space-y-1.5">
        {entries.map(({ label, entry }) => {
          const days = daysAgo(entry.latestDate);
          const level = staleness(entry.latestDate);
          return (
            <div key={label} className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className={`w-1.5 h-1.5 rounded-full ${statusDot(level)}`} />
                  <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                    {label}
                  </span>
                </div>
                <p className="text-[11px] text-gray-500 mt-0.5 ml-3">
                  {SOURCE_LABEL[entry.source] ?? entry.source}
                </p>
                {entry.note && (
                  <p className="text-[11px] text-amber-600 dark:text-amber-400 mt-0.5 ml-3 italic">
                    {entry.note}
                  </p>
                )}
              </div>
              <div className="text-right shrink-0">
                <p className="text-xs font-semibold text-gray-900 dark:text-white">
                  {fmtDate(entry.latestDate)}
                </p>
                {days !== null && (
                  <p className="text-[10px] text-gray-400">
                    {days === 0 ? 'bugün' : days === 1 ? 'dün' : `${days} gün önce`}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
