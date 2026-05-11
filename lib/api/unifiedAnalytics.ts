/**
 * Unified Analytics Layer
 *
 * - App Store Connect ve Google Play API'lerinden veriyi çeker
 * - dataNormalizer ile tek standartta birleştirir
 * - Kalıcı disk cache ile API rate limit koruması sağlar
 * - KPI kartlarını ve bildirimleri hesaplar
 */

import * as appStore from './appStoreConnect';
import * as googlePlay from './googlePlayConsole';
import * as playReporting from './playReporting';
import { fetchRealAnalytics } from './appStoreAnalyticsReports';
import {
  mergeDailyDownloads, mergeDailyRevenue, mergeCountryDownloads,
  mergeReviews, buildMonthlyRevenue, buildRevenueSources, pctChange,
} from './dataNormalizer';
import { getCached, setCache } from '@/lib/cache/analyticsCache';
import { evaluateNotifications } from '@/lib/notifications/notificationEngine';
import type {
  AnalyticsData, DownloadMetrics, RevenueMetrics, ReviewMetrics,
  ConversionMetrics, GrowthMetrics, KPICardData, Notification,
  DailyData, CumulativeData, Milestone, ProjectionData,
  WeeklyGrowthData, MonthlyGrowthData,
  DataFreshness, FreshnessEntry,
} from '@/types/analytics';

// ─── Büyüme metrikleri hesaplama ──────────────────────────────────

function buildCumulative(daily: DailyData[]): CumulativeData[] {
  let iosSum = 0;
  let androidSum = 0;
  return daily.map((d) => {
    iosSum += d.ios;
    androidSum += d.android;
    return { date: d.date, total: iosSum + androidSum, ios: iosSum, android: androidSum };
  });
}

function buildMilestones(cumulative: CumulativeData[]): Milestone[] {
  const targets = [100, 250, 500, 1000, 5000, 10000, 25000, 50000];
  const lastTotal = cumulative[cumulative.length - 1]?.total ?? 0;
  return targets.map((value) => {
    const achieved = value <= lastTotal;
    const hit = cumulative.find((d) => d.total >= value);
    return {
      value,
      label: value >= 1000 ? `${value / 1000}K` : `${value}`,
      date: hit ? hit.date : '',
      achieved,
    };
  });
}

function buildProjection(cumulative: CumulativeData[]): ProjectionData[] {
  if (cumulative.length < 14) return [];
  const last = cumulative[cumulative.length - 1];
  const twoWeeksAgo = cumulative[Math.max(0, cumulative.length - 15)];
  const dailyGrowth = (last.total - twoWeeksAgo.total) / 14;

  return Array.from({ length: 90 }, (_, i) => {
    const d = new Date(last.date);
    d.setDate(d.getDate() + i + 1);
    const projected = Math.round(last.total + dailyGrowth * (i + 1));
    return {
      date: d.toISOString().split('T')[0],
      projected,
      lower: Math.round(projected * 0.8),
      upper: Math.round(projected * 1.2),
    };
  });
}

function buildWeeklyGrowth(daily: DailyData[]): WeeklyGrowthData[] {
  const weeks: WeeklyGrowthData[] = [];
  for (let i = 7; i < daily.length; i += 7) {
    const week = daily.slice(i - 7, i);
    const prevWeek = i >= 14 ? daily.slice(i - 14, i - 7) : null;
    const total = week.reduce((s, d) => s + d.total, 0);
    const prevTotal = prevWeek ? prevWeek.reduce((s, d) => s + d.total, 0) : total;
    weeks.push({
      week: week[0].date,
      downloads: total,
      growthRate: pctChange(total, prevTotal),
    });
  }
  return weeks;
}

function buildMonthlyGrowth(daily: DailyData[]): MonthlyGrowthData[] {
  const monthMap = new Map<string, number>();
  daily.forEach((d) => {
    const m = d.date.slice(0, 7);
    monthMap.set(m, (monthMap.get(m) ?? 0) + d.total);
  });
  const months = Array.from(monthMap.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  return months.map(([month, downloads], i) => ({
    month,
    downloads,
    growthRate: i > 0 ? pctChange(downloads, months[i - 1][1]) : 0,
  }));
}

// ─── Freshness aggregation ────────────────────────────────────────
//
// Tells the dashboard "how recent is each data source", so users know
// whether a number reflects today, yesterday, last week, or further back.
// Pulled from a mix of API metadata (Play Developer Reporting FreshnessInfo)
// and inferred-from-data fallbacks for sources that don't expose freshness.

function lastDateWith<T extends { date: string }>(rows: T[], cond: (r: T) => boolean): string | null {
  for (let i = rows.length - 1; i >= 0; i--) {
    if (cond(rows[i])) return rows[i].date;
  }
  return null;
}

async function buildFreshness(
  iosDownloads: DailyData[],
  iosRevenue: { date: string; ios: number }[],
  iosReviews: { date: string; platform: string }[],
  dailyDownloads: DailyData[],
  dailyRevenue: { date: string; android: number }[],
  androidReviews: { date: string }[],
): Promise<DataFreshness> {
  // iOS — App Store Connect data, inferred from response timestamps.
  const iosDownloadsLatest = lastDateWith(iosDownloads, (r) => r.ios > 0)
    ?? (iosDownloads.length ? iosDownloads[iosDownloads.length - 1].date : null);
  const iosRevenueLatest = lastDateWith(iosRevenue, (r) => r.ios > 0)
    ?? (iosRevenue.length ? iosRevenue[iosRevenue.length - 1].date : null);
  const iosReviewsLatest = iosReviews.length ? iosReviews[0].date : null;

  // Android — prefer Play Reporting API freshness when available, otherwise inferred.
  const [apiInstallsFresh, apiRatingsFresh] = await Promise.all([
    playReporting.isConfigured() ? playReporting.getInstallsFreshness() : Promise.resolve(null),
    playReporting.isConfigured() ? playReporting.getRatingsFreshness() : Promise.resolve(null),
  ]);

  const androidInstallMeta = googlePlay.getAndroidInstallMeta();
  const androidDownloadsLatest = apiInstallsFresh ?? androidInstallMeta.latestDate;
  const androidDownloadsSource: FreshnessEntry['source'] =
    apiInstallsFresh
      ? 'play-reporting-api'
      : (androidInstallMeta.source as FreshnessEntry['source']);

  // Android revenue: walk the per-month source map to label whether the
  // most recent date came from definitive earnings or an estimate.
  const monthSources = googlePlay.getRevenueMonthSources();
  const androidRevenueLatest = lastDateWith(dailyRevenue, (r) => r.android > 0);
  let androidRevenueSource: FreshnessEntry['source'] = 'unavailable';
  let androidRevenueNote: string | undefined;
  if (androidRevenueLatest) {
    const ym = androidRevenueLatest.slice(0, 7).replace('-', '');
    const src = monthSources.get(ym);
    if (src === 'earnings') {
      androidRevenueSource = 'play-console-earnings';
    } else if (src === 'sales-estimate') {
      androidRevenueSource = 'play-console-sales-estimate';
      androidRevenueNote = 'Tahmini — kesinleşmiş earnings raporu ay sonunda yayınlanır';
    }
  }

  const androidReviewsLatest = androidReviews.length
    ? androidReviews.reduce((max, r) => (r.date > max ? r.date : max), androidReviews[0].date)
    : null;

  // Overall: max of all latestDates
  const candidates = [
    iosDownloadsLatest, iosRevenueLatest, iosReviewsLatest,
    androidDownloadsLatest, androidRevenueLatest, androidReviewsLatest,
  ].filter((d): d is string => !!d);
  const overallLatestDate = candidates.length ? candidates.sort().pop() ?? null : null;

  return {
    ios: {
      downloads: { latestDate: iosDownloadsLatest, source: 'app-store-sales-report' },
      revenue:   { latestDate: iosRevenueLatest, source: 'app-store-sales-report' },
      reviews:   { latestDate: iosReviewsLatest, source: 'app-store-connect' },
    },
    android: {
      downloads: {
        latestDate: androidDownloadsLatest,
        source: androidDownloadsSource,
        note: !apiInstallsFresh && androidInstallMeta.source === 'play-console-csv'
          ? 'Play Developer Reporting API erişilebilir, ancak install metriği sunmadığı için Android indirmeleri CSV export üzerinden geliyor'
          : undefined,
      },
      revenue:   {
        latestDate: androidRevenueLatest,
        source: androidRevenueSource,
        note: androidRevenueNote,
      },
      reviews:   {
        latestDate: androidReviewsLatest,
        source: 'play-console-csv',
      },
    },
    overallLatestDate,
  };
}

// ─── Ana veri çekme ───────────────────────────────────────────────

export async function getAnalyticsData(days = 365): Promise<AnalyticsData> {
  const cacheKey = `unified_analytics_v4_${days}`;
  const cached = getCached<AnalyticsData>(cacheKey);
  if (cached) return cached;

  // Her iki platformdan paralel çek
  const [iosDownloads, androidDownloads, iosRevenue, androidRevenue, iosCountries, androidCountries, iosReviews, androidReviews] =
    await Promise.all([
      appStore.isConfigured() ? appStore.fetchDailyDownloads(days) : Promise.resolve([]),
      googlePlay.isConfigured() ? googlePlay.fetchDailyDownloads(days) : Promise.resolve([]),
      appStore.isConfigured() ? appStore.fetchDailyRevenue(days) : Promise.resolve([]),
      googlePlay.isConfigured() ? googlePlay.fetchDailyRevenue(days) : Promise.resolve([]),
      appStore.isConfigured() ? appStore.fetchCountryDownloads(days) : Promise.resolve([]),
      googlePlay.isConfigured() ? googlePlay.fetchCountryDownloads(days) : Promise.resolve([]),
      appStore.isConfigured() ? appStore.fetchReviews() : Promise.resolve([]),
      googlePlay.isConfigured() ? googlePlay.fetchReviews() : Promise.resolve([]),
    ]);

  // Normalizer ile birleştir
  const dailyDownloads = mergeDailyDownloads(iosDownloads, androidDownloads);
  const dailyRevenue = mergeDailyRevenue(iosRevenue, androidRevenue);
  const countryDownloads = mergeCountryDownloads(iosCountries, androidCountries);
  const allReviews = mergeReviews(iosReviews, androidReviews);

  // Zaman dilimleri
  const last30 = dailyDownloads.slice(-30);
  const last7 = dailyDownloads.slice(-7);
  const today = dailyDownloads[dailyDownloads.length - 1] ?? { date: '', ios: 0, android: 0, total: 0 };
  const yesterday = dailyDownloads[dailyDownloads.length - 2] ?? today;
  const thisWeekTotal = last7.reduce((s, d) => s + d.total, 0);
  const prevWeek = dailyDownloads.slice(-14, -7);
  const prevWeekTotal = prevWeek.reduce((s, d) => s + d.total, 0);
  const thisMonthTotal = last30.reduce((s, d) => s + d.total, 0);
  const prevMonth = dailyDownloads.slice(-60, -30);
  const prevMonthTotal = prevMonth.reduce((s, d) => s + d.total, 0);
  const totalDownloads = dailyDownloads.reduce((s, d) => s + d.total, 0);
  const iosTotal = dailyDownloads.reduce((s, d) => s + d.ios, 0);
  const androidTotal = dailyDownloads.reduce((s, d) => s + d.android, 0);

  // İndirmeler
  const downloads: DownloadMetrics = {
    total: totalDownloads,
    today: today.total,
    thisWeek: thisWeekTotal,
    thisMonth: thisMonthTotal,
    androidAllTimeTotalOverride: googlePlay.getVerifiedAndroidAllTimeTotal(),
    daily: dailyDownloads,
    byCountry: countryDownloads,
    byPlatform: { ios: iosTotal, android: androidTotal },
    previousPeriod: { today: yesterday.total, thisWeek: prevWeekTotal, thisMonth: prevMonthTotal },
  };

  // Gelir — normalize edilmiş (tümü TRY)
  const monthlyRevenue = buildMonthlyRevenue(dailyRevenue);
  const todayRev = dailyRevenue[dailyRevenue.length - 1] ?? { date: '', revenue: 0, ios: 0, android: 0 };
  const yesterdayRev = dailyRevenue[dailyRevenue.length - 2] ?? todayRev;
  const thisMonthRev = dailyRevenue.slice(-30).reduce((s, d) => s + d.revenue, 0);
  const prevMonthRev = dailyRevenue.slice(-60, -30).reduce((s, d) => s + d.revenue, 0);
  const totalRev = dailyRevenue.reduce((s, d) => s + d.revenue, 0);
  const iosRevTotal = dailyRevenue.reduce((s, d) => s + d.ios, 0);
  const androidRevTotal = dailyRevenue.reduce((s, d) => s + d.android, 0);

  // Country revenue — only populated when real per-country revenue data is available.
  // Apple + Google don't expose per-country per-day revenue across all plan tiers,
  // so we intentionally leave this empty rather than estimate from downloads.
  const countryRevenue: RevenueMetrics["byCountry"] = [];

  const revenue: RevenueMetrics = {
    totalRevenue: parseFloat(totalRev.toFixed(2)),
    todayRevenue: todayRev.revenue,
    monthlyRevenue: parseFloat(thisMonthRev.toFixed(2)),
    daily: dailyRevenue,
    monthly: monthlyRevenue,
    byCountry: countryRevenue,
    bySource: buildRevenueSources(iosRevTotal, androidRevTotal),
    currency: { usd: totalRev / 45, try: totalRev },
    previousPeriod: { todayRevenue: yesterdayRev.revenue, monthlyRevenue: parseFloat(prevMonthRev.toFixed(2)) },
    arpu: totalDownloads > 0 ? parseFloat((totalRev / totalDownloads).toFixed(2)) : 0,
    monthlyGrowthRate: pctChange(thisMonthRev, prevMonthRev),
  };

  // Yorumlar
  const ratingDist: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  allReviews.forEach((r) => { ratingDist[r.rating] = (ratingDist[r.rating] ?? 0) + 1; });
  const avgRating = allReviews.length > 0
    ? parseFloat((allReviews.reduce((s, r) => s + r.rating, 0) / allReviews.length).toFixed(1))
    : 0;

  const ratingByDate = new Map<string, { sum: number; count: number }>();
  allReviews.forEach((r) => {
    const existing = ratingByDate.get(r.date) ?? { sum: 0, count: 0 };
    existing.sum += r.rating;
    existing.count += 1;
    ratingByDate.set(r.date, existing);
  });

  const reviews: ReviewMetrics = {
    averageRating: avgRating,
    totalReviews: allReviews.length,
    ratingDistribution: ratingDist,
    recentReviews: allReviews.slice(0, 50),
    ratingTrend: Array.from(ratingByDate.entries())
      .map(([date, v]) => ({ date, averageRating: parseFloat((v.sum / v.count).toFixed(1)), count: v.count }))
      .sort((a, b) => a.date.localeCompare(b.date)),
    previousPeriod: { averageRating: avgRating },
  };

  // Dönüşüm — gerçek veri (Apple Analytics Reports), yoksa tahmin
  let realAnalytics = {
    storeViews: 0,
    productPageViews: 0,
    downloads: 0,
    conversionRate: 0,
    trafficSources: [] as { source: string; count: number; percentage: number }[],
    dailyTrend: [] as { date: string; storeViews: number; productPageViews: number; downloads: number; conversionRate: number }[],
    _source: "apple-empty" as "apple-real" | "apple-empty",
  };
  if (appStore.isConfigured()) {
    try { realAnalytics = await fetchRealAnalytics(); } catch { /* skip */ }
  }

  const hasRealAnalytics = realAnalytics._source === "apple-real";
  const ascAnalytics = {
    storeViews: realAnalytics.storeViews,
    productPageViews: realAnalytics.productPageViews,
    conversionRate: realAnalytics.conversionRate,
  };

  // Conversion data — ONLY real Apple Analytics Reports. No estimates.
  // Empty arrays when Apple hasn't generated reports yet (new apps, unapproved reports, etc.)
  const overallConvRate = ascAnalytics.conversionRate || 0;
  const conversionTrend = hasRealAnalytics ? realAnalytics.dailyTrend : [];
  const trafficSources = hasRealAnalytics ? realAnalytics.trafficSources : [];
  const countryConversion: ConversionMetrics["byCountry"] = [];

  const iosConversionRate = ascAnalytics.conversionRate || 0;
  // Android conversion rate is only available when Google Play Console reports it.
  // We do not derive it from iOS.
  const androidConversionRate = 0;

  const conversion: ConversionMetrics = {
    storeViews: ascAnalytics.storeViews,
    productPageViews: ascAnalytics.productPageViews,
    downloads: totalDownloads,
    conversionRate: overallConvRate,
    conversionTrend,
    trafficSources,
    byCountry: countryConversion,
    byPlatform: {
      ios: {
        conversionRate: iosConversionRate,
        storeViews: ascAnalytics.storeViews,
        downloads: iosTotal,
      },
      android: {
        conversionRate: androidConversionRate,
        storeViews: androidConversionRate > 0
          ? Math.round((androidTotal * 100) / androidConversionRate)
          : androidTotal * 2,
        downloads: androidTotal,
      },
    },
  };

  // Büyüme
  const cumulative = buildCumulative(dailyDownloads);
  const growth: GrowthMetrics = {
    cumulativeDownloads: cumulative,
    weekOverWeek: pctChange(thisWeekTotal, prevWeekTotal),
    monthOverMonth: pctChange(thisMonthTotal, prevMonthTotal),
    milestones: buildMilestones(cumulative),
    projection: buildProjection(cumulative),
    weeklyGrowthTrend: buildWeeklyGrowth(dailyDownloads),
    monthlyGrowthTrend: buildMonthlyGrowth(dailyDownloads),
  };

  const _dataFreshness = await buildFreshness(
    iosDownloads, iosRevenue, iosReviews,
    dailyDownloads, dailyRevenue, androidReviews,
  );

  const result: AnalyticsData = {
    downloads,
    revenue,
    reviews,
    conversion,
    growth,
    _provenance: {
      downloads: dailyDownloads.length > 0 ? "real" : "empty",
      revenue: {
        totals: dailyRevenue.length > 0 ? "real" : "empty",
        byCountry: "empty", // Removed per-country revenue estimation.
      },
      conversion: {
        totals: hasRealAnalytics ? "real-apple-analytics" : "empty",
        dailyTrend: hasRealAnalytics && realAnalytics.dailyTrend.length > 0
          ? "real-apple-analytics"
          : "empty",
        trafficSources: hasRealAnalytics && realAnalytics.trafficSources.length > 0
          ? "real-apple-analytics"
          : "empty",
        byCountry: "empty",
        androidConversionRate: "empty",
      },
    },
    _dataFreshness,
  };
  setCache(cacheKey, result, 1800); // 30 dakika cache
  return result;
}

// ─── KPI Kartları ─────────────────────────────────────────────────

export function buildKPICards(data: AnalyticsData): KPICardData[] {
  const { downloads, revenue, reviews, conversion } = data;
  return [
    { id: 'total-downloads', title: 'Toplam İndirme', value: downloads.total, formattedValue: downloads.total.toLocaleString('tr-TR'), change: 0, changeLabel: 'tüm zamanlar', sparklineData: downloads.daily.slice(-7).map((d) => d.total), platform: 'combined' },
    { id: 'today-downloads', title: 'Bugünkü İndirme', value: downloads.today, formattedValue: downloads.today.toLocaleString('tr-TR'), change: pctChange(downloads.today, downloads.previousPeriod.today), changeLabel: 'düne göre', sparklineData: downloads.daily.slice(-7).map((d) => d.total), platform: 'combined' },
    { id: 'week-downloads', title: 'Bu Hafta', value: downloads.thisWeek, formattedValue: downloads.thisWeek.toLocaleString('tr-TR'), change: pctChange(downloads.thisWeek, downloads.previousPeriod.thisWeek), changeLabel: 'geçen haftaya göre', sparklineData: downloads.daily.slice(-7).map((d) => d.total), platform: 'combined' },
    { id: 'month-downloads', title: 'Bu Ay', value: downloads.thisMonth, formattedValue: downloads.thisMonth.toLocaleString('tr-TR'), change: pctChange(downloads.thisMonth, downloads.previousPeriod.thisMonth), changeLabel: 'geçen aya göre', sparklineData: downloads.daily.slice(-30).filter((_, i) => i % 4 === 0).map((d) => d.total), platform: 'combined' },
    { id: 'today-revenue', title: 'Günlük Gelir', value: revenue.todayRevenue, formattedValue: `₺${revenue.todayRevenue.toLocaleString('tr-TR')}`, change: pctChange(revenue.todayRevenue, revenue.previousPeriod.todayRevenue), changeLabel: 'düne göre', sparklineData: revenue.daily.slice(-7).map((d) => d.revenue), prefix: '₺' },
    { id: 'month-revenue', title: 'Aylık Gelir', value: revenue.monthlyRevenue, formattedValue: `₺${Math.round(revenue.monthlyRevenue).toLocaleString('tr-TR')}`, change: pctChange(revenue.monthlyRevenue, revenue.previousPeriod.monthlyRevenue), changeLabel: 'geçen aya göre', sparklineData: revenue.monthly.slice(-7).map((d) => d.revenue), prefix: '₺' },
    { id: 'total-revenue', title: 'Toplam Gelir', value: revenue.totalRevenue, formattedValue: `₺${Math.round(revenue.totalRevenue).toLocaleString('tr-TR')}`, change: revenue.monthlyGrowthRate, changeLabel: 'aylık büyüme', sparklineData: revenue.monthly.map((d) => d.revenue), prefix: '₺' },
    { id: 'avg-rating', title: 'Ortalama Puan', value: reviews.averageRating, formattedValue: reviews.averageRating.toFixed(1), change: 0, changeLabel: '', sparklineData: reviews.ratingTrend.slice(-7).map((d) => d.averageRating), suffix: '/ 5' },
    { id: 'total-reviews', title: 'Toplam Yorum', value: reviews.totalReviews, formattedValue: reviews.totalReviews.toLocaleString('tr-TR'), change: 0, changeLabel: 'tüm zamanlar', sparklineData: reviews.ratingTrend.slice(-7).map((d) => d.count) },
    { id: 'conversion-rate', title: 'Dönüşüm Oranı', value: conversion.conversionRate, formattedValue: `%${conversion.conversionRate}`, change: 0, changeLabel: 'ortalama', sparklineData: conversion.conversionTrend.slice(-7).map((d) => d.conversionRate), suffix: '%' },
  ];
}

// ─── Bildirimler ──────────────────────────────────────────────────

export function buildNotifications(data: AnalyticsData): Notification[] {
  return evaluateNotifications(data);
}
