/** Client-side hook — API'den veri çeker, tüm filtreleri uygular, KPI'ları yeniden hesaplar */

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useFilters } from '@/components/dashboard/filters/FilterContext';
import type {
  AnalyticsData, KPICardData, Notification, DailyData,
  DailyRevenueData, DownloadMetrics, RevenueMetrics, ReviewMetrics,
  FilterState, DatePreset, DataFreshness,
} from '@/types/analytics';

interface UseAnalyticsResult {
  data: AnalyticsData | null;
  kpiCards: KPICardData[];
  notifications: Notification[];
  loading: boolean;
  error: string | null;
  refresh: () => void;
  freshness: DataFreshness | null;
}

// ─── Tarih aralığı hesaplama ──────────────────────────────────────

function getDateRange(preset: DatePreset, customStart: string | null, customEnd: string | null): { start: string; end: string } {
  const now = new Date();
  const today = now.toISOString().split('T')[0];
  const fmt = (d: Date) => d.toISOString().split('T')[0];

  const daysAgo = (n: number) => { const d = new Date(now); d.setDate(d.getDate() - n); return fmt(d); };
  const monthStart = (m: number) => { const d = new Date(now.getFullYear(), now.getMonth() - m, 1); return fmt(d); };
  const monthEnd = (m: number) => { const d = new Date(now.getFullYear(), now.getMonth() - m + 1, 0); return fmt(d); };

  if (customStart && customEnd) return { start: customStart, end: customEnd };

  switch (preset) {
    case 'today': return { start: today, end: today };
    case 'yesterday': return { start: daysAgo(1), end: daysAgo(1) };
    case 'last7days': return { start: daysAgo(6), end: today };
    case 'last30days': return { start: daysAgo(29), end: today };
    case 'thisMonth': return { start: monthStart(0), end: today };
    case 'lastMonth': return { start: monthStart(1), end: monthEnd(1) };
    case 'last3months': return { start: daysAgo(89), end: today };
    case 'last6months': return { start: daysAgo(179), end: today };
    case 'thisYear': return { start: `${now.getFullYear()}-01-01`, end: today };
    case 'lastYear': return { start: `${now.getFullYear() - 1}-01-01`, end: `${now.getFullYear() - 1}-12-31` };
    case 'allTime': default: return { start: '2000-01-01', end: today };
  }
}

function getPreviousPeriod(start: string, end: string): { start: string; end: string } {
  const s = new Date(start);
  const e = new Date(end);
  const days = Math.round((e.getTime() - s.getTime()) / 86400000) + 1;
  const prevEnd = new Date(s);
  prevEnd.setDate(prevEnd.getDate() - 1);
  const prevStart = new Date(prevEnd);
  prevStart.setDate(prevStart.getDate() - days + 1);
  return { start: prevStart.toISOString().split('T')[0], end: prevEnd.toISOString().split('T')[0] };
}

// ─── Filtre uygulama ──────────────────────────────────────────────

function filterDailyByDate<T extends { date: string }>(data: T[], start: string, end: string): T[] {
  return data.filter((d) => d.date >= start && d.date <= end);
}

function filterByPlatformDaily(daily: DailyData[], platform: 'all' | 'ios' | 'android'): DailyData[] {
  if (platform === 'all') return daily;
  return daily.map((d) => ({
    date: d.date,
    ios: platform === 'ios' ? d.ios : 0,
    android: platform === 'android' ? d.android : 0,
    total: platform === 'ios' ? d.ios : d.android,
  }));
}

function filterRevDaily(daily: DailyRevenueData[], platform: 'all' | 'ios' | 'android'): DailyRevenueData[] {
  if (platform === 'all') return daily;
  return daily.map((d) => ({
    date: d.date,
    ios: platform === 'ios' ? d.ios : 0,
    android: platform === 'android' ? d.android : 0,
    revenue: platform === 'ios' ? d.ios : d.android,
  }));
}

/**
 * Yüzde değişim hesaplama — tüm edge case'lere karşı korunmalı.
 *
 * Kurallar:
 * - previous <= 0 ise anlamlı karşılaştırma yapılamaz → 0
 * - previous < 1 ise (pratikte sıfır) → 0 (9999%+ gibi anlamsız değerlerden kaçınır)
 * - NaN/Infinity durumlarında → 0
 * - ±999 cap uygulanır
 */
function pct(current: number, previous: number): number {
  if (!Number.isFinite(current) || !Number.isFinite(previous)) return 0;
  if (previous <= 0) return 0;
  // Önceki dönem 1 TL'den azsa karşılaştırma anlamsız — patlayan yüzdelerden kaçın
  if (previous < 1) return 0;
  const change = ((current - previous) / previous) * 100;
  if (!Number.isFinite(change)) return 0;
  if (change > 999) return 999;
  if (change < -99) return -99;
  return parseFloat(change.toFixed(1));
}

export function applyAllFilters(raw: AnalyticsData, filters: FilterState): { data: AnalyticsData; kpiCards: KPICardData[] } {
  const { dateRange, platform, countries } = filters;
  const range = getDateRange(dateRange.preset, dateRange.startDate, dateRange.endDate);
  const prevRange = getPreviousPeriod(range.start, range.end);
  const isAllTimeRange = dateRange.preset === 'allTime' && !dateRange.startDate && !dateRange.endDate;
  const canUseAndroidAllTimeOverride = isAllTimeRange && countries.length === 0;

  // 1) Tarih filtresi
  let dailyDl = filterDailyByDate(raw.downloads.daily, range.start, range.end);
  let dailyRev = filterDailyByDate(raw.revenue.daily, range.start, range.end);
  const prevDailyDl = filterDailyByDate(raw.downloads.daily, prevRange.start, prevRange.end);
  const prevDailyRev = filterDailyByDate(raw.revenue.daily, prevRange.start, prevRange.end);

  // 2) Platform filtresi
  dailyDl = filterByPlatformDaily(dailyDl, platform);
  dailyRev = filterRevDaily(dailyRev, platform);
  const prevDlFiltered = filterByPlatformDaily(prevDailyDl, platform);

  // 3) Ülke filtresi
  let filteredCountryDl = raw.downloads.byCountry;
  let filteredCountryRev = raw.revenue.byCountry;
  let filteredReviews = platform === 'all'
    ? raw.reviews.recentReviews
    : raw.reviews.recentReviews.filter((r) => r.platform === platform);
  let filteredConvCountry = raw.conversion.byCountry;

  if (countries.length > 0) {
    filteredCountryDl = filteredCountryDl.filter((c) => countries.includes(c.countryCode));
    filteredCountryRev = filteredCountryRev.filter((c) => countries.includes(c.countryCode));
    filteredReviews = filteredReviews.filter((r) => countries.includes(r.country));
    filteredConvCountry = filteredConvCountry.filter((c) => countries.includes(c.countryCode));
  }

  // Hesaplamalar
  // API'ler 1-3 gün gecikmeli olduğundan, "bugün" yerine en son veri olan gün.
  // Sondan geriye doğru veri olan ilk günü bul.
  const findLastActiveDay = <T extends { date: string }>(arr: T[], key: (d: T) => number): number => {
    for (let i = arr.length - 1; i >= 0; i--) {
      if (key(arr[i]) > 0) return i;
    }
    return arr.length - 1;
  };

  const lastActiveIdx = findLastActiveDay(dailyDl, (d) => d.total);
  const prevDayIdx = Math.max(0, lastActiveIdx - 1);

  const summedTotalDl = dailyDl.reduce((s, d) => s + d.total, 0);
  const todayDl = dailyDl[lastActiveIdx]?.total ?? 0;
  const todayDate = dailyDl[lastActiveIdx]?.date ?? '';
  const yesterdayDl = dailyDl[prevDayIdx]?.total ?? 0;

  // Son 7 ve 30 gün — son aktif günü merkez alarak
  const weekEnd = lastActiveIdx + 1;
  const last7 = dailyDl.slice(Math.max(0, weekEnd - 7), weekEnd);
  const weekDl = last7.reduce((s, d) => s + d.total, 0);
  const monthEnd = lastActiveIdx + 1;
  const last30 = dailyDl.slice(Math.max(0, monthEnd - 30), monthEnd);
  const monthDl = last30.reduce((s, d) => s + d.total, 0);

  const prevTotalDl = prevDlFiltered.reduce((s, d) => s + d.total, 0);
  const prevWeekDl = prevDlFiltered.slice(-7).reduce((s, d) => s + d.total, 0);
  const prevMonthDl = prevDlFiltered.slice(-30).reduce((s, d) => s + d.total, 0);

  const iosTotal = dailyDl.reduce((s, d) => s + d.ios, 0);
  const summedAndroidTotal = dailyDl.reduce((s, d) => s + d.android, 0);
  const androidTotal = canUseAndroidAllTimeOverride && typeof raw.downloads.androidAllTimeTotalOverride === 'number'
    ? raw.downloads.androidAllTimeTotalOverride
    : summedAndroidTotal;
  const totalDl = platform === 'android'
    ? androidTotal
    : platform === 'ios'
      ? iosTotal
      : iosTotal + androidTotal;

  const totalRev = dailyRev.reduce((s, d) => s + d.revenue, 0);
  // En son gelir olan günü bul
  const lastRevIdx = findLastActiveDay(dailyRev, (d) => d.revenue);
  const prevRevIdx = Math.max(0, lastRevIdx - 1);
  const todayRev = dailyRev[lastRevIdx]?.revenue ?? 0;
  const yesterdayRev = dailyRev[prevRevIdx]?.revenue ?? 0;
  const monthRevEnd = lastRevIdx + 1;
  const monthRev = dailyRev.slice(Math.max(0, monthRevEnd - 30), monthRevEnd).reduce((s, d) => s + d.revenue, 0);
  const prevMonthRev = prevDailyRev.slice(-30).reduce((s, d) => s + d.revenue, 0);

  const ratingDist = { ...raw.reviews.ratingDistribution };
  const avgRating = raw.reviews.averageRating;

  // Filtrelenmiş data objesi
  const data: AnalyticsData = {
    downloads: {
      total: totalDl,
      today: todayDl,
      thisWeek: weekDl,
      thisMonth: monthDl,
      androidAllTimeTotalOverride: raw.downloads.androidAllTimeTotalOverride,
      daily: dailyDl,
      byCountry: filteredCountryDl,
      byPlatform: { ios: iosTotal, android: androidTotal },
      previousPeriod: { today: yesterdayDl, thisWeek: prevWeekDl, thisMonth: prevMonthDl },
    },
    revenue: {
      ...raw.revenue,
      totalRevenue: parseFloat(totalRev.toFixed(2)),
      todayRevenue: todayRev,
      monthlyRevenue: parseFloat(monthRev.toFixed(2)),
      daily: dailyRev,
      byCountry: filteredCountryRev,
      previousPeriod: { todayRevenue: yesterdayRev, monthlyRevenue: parseFloat(prevMonthRev.toFixed(2)) },
      arpu: totalDl > 0 ? parseFloat((totalRev / totalDl).toFixed(2)) : 0,
      monthlyGrowthRate: pct(monthRev, prevMonthRev),
    },
    reviews: {
      ...raw.reviews,
      recentReviews: filteredReviews,
      totalReviews: filteredReviews.length,
    },
    conversion: { ...raw.conversion, byCountry: filteredConvCountry },
    growth: raw.growth,
  };

  // KPI kartları yeniden hesapla
  const kpiCards: KPICardData[] = [
    {
      id: 'total-downloads', title: 'Toplam İndirme',
      value: totalDl, formattedValue: totalDl.toLocaleString('tr-TR'),
      change: canUseAndroidAllTimeOverride ? 0 : pct(totalDl, prevTotalDl),
      changeLabel: canUseAndroidAllTimeOverride ? 'tüm zamanlar' : 'önceki döneme göre',
      sparklineData: dailyDl.slice(-7).map((d) => d.total), platform: 'combined',
    },
    {
      id: 'today-downloads', title: 'Son Gün İndirme',
      value: todayDl, formattedValue: todayDl.toLocaleString('tr-TR'),
      change: pct(todayDl, yesterdayDl),
      changeLabel: todayDate ? `(${new Date(todayDate).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })}) önceki güne göre` : 'önceki güne göre',
      sparklineData: dailyDl.slice(-7).map((d) => d.total), platform: 'combined',
    },
    {
      id: 'week-downloads', title: 'Bu Hafta',
      value: weekDl, formattedValue: weekDl.toLocaleString('tr-TR'),
      change: pct(weekDl, prevWeekDl), changeLabel: 'geçen haftaya göre',
      sparklineData: dailyDl.slice(-7).map((d) => d.total), platform: 'combined',
    },
    {
      id: 'month-downloads', title: 'Bu Ay',
      value: monthDl, formattedValue: monthDl.toLocaleString('tr-TR'),
      change: pct(monthDl, prevMonthDl), changeLabel: 'geçen aya göre',
      sparklineData: dailyDl.slice(-30).filter((_, i) => i % 4 === 0).map((d) => d.total), platform: 'combined',
    },
    {
      id: 'today-revenue', title: 'Son Gün Geliri',
      value: todayRev, formattedValue: `₺${todayRev.toLocaleString('tr-TR')}`,
      change: pct(todayRev, yesterdayRev), changeLabel: 'önceki güne göre',
      sparklineData: dailyRev.slice(-7).map((d) => d.revenue), prefix: '₺',
    },
    {
      id: 'month-revenue', title: 'Aylık Gelir',
      value: monthRev, formattedValue: `₺${Math.round(monthRev).toLocaleString('tr-TR')}`,
      change: pct(monthRev, prevMonthRev), changeLabel: 'geçen aya göre',
      sparklineData: dailyRev.slice(-30).filter((_, i) => i % 4 === 0).map((d) => d.revenue), prefix: '₺',
    },
    {
      id: 'total-revenue', title: 'Toplam Gelir',
      value: totalRev, formattedValue: `₺${Math.round(totalRev).toLocaleString('tr-TR')}`,
      change: 0, changeLabel: 'tüm zamanlar',
      sparklineData: dailyRev.slice(-30).filter((_, i) => i % 4 === 0).map((d) => d.revenue), prefix: '₺',
    },
    {
      id: 'avg-rating', title: 'Ortalama Puan',
      value: avgRating, formattedValue: avgRating.toFixed(1),
      change: 0, changeLabel: '',
      sparklineData: raw.reviews.ratingTrend.slice(-7).map((d) => d.averageRating), suffix: '/ 5',
    },
    {
      id: 'total-reviews', title: 'Toplam Yorum',
      value: filteredReviews.length, formattedValue: filteredReviews.length.toLocaleString('tr-TR'),
      change: 0, changeLabel: 'tüm zamanlar',
      sparklineData: raw.reviews.ratingTrend.slice(-7).map((d) => d.count),
    },
    {
      id: 'conversion-rate', title: 'Dönüşüm Oranı',
      value: raw.conversion.conversionRate, formattedValue: `%${raw.conversion.conversionRate}`,
      change: 0, changeLabel: 'ortalama',
      sparklineData: raw.conversion.conversionTrend.slice(-7).map((d) => d.conversionRate), suffix: '%',
    },
  ];

  return { data, kpiCards };
}

// ─── Hook ─────────────────────────────────────────────────────────

export function useAnalytics(): UseAnalyticsResult {
  const [rawData, setRawData] = useState<AnalyticsData | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { filters } = useFilters();

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/dashboard/analytics', {
        credentials: 'include',
        cache: 'no-store',
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (!json.success) throw new Error(json.error ?? 'Bilinmeyen hata');
      setRawData(json.data);
      setNotifications(json.data.notifications ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Veri yüklenemedi');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const { data, kpiCards } = useMemo(() => {
    if (!rawData) return { data: null, kpiCards: [] };
    return applyAllFilters(rawData, filters);
  }, [rawData, filters]);

  // Freshness is global (not affected by date/platform filters), pulled
  // straight from the raw response.
  const freshness = rawData?._dataFreshness ?? null;

  return { data, kpiCards, notifications, loading, error, refresh: fetchData, freshness };
}
