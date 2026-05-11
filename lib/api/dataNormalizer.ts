/**
 * Veri Normalizasyon Katmanı
 *
 * iOS (App Store Connect) ve Android (Google Play) verilerini
 * tek bir standartta birleştirir.
 *
 * Sorunlar ve çözümler:
 * - Apple "Proceeds" (komisyon sonrası), Google "Amount (Merchant Currency)" → ikisi de net gelir, direkt toplanır
 * - Apple farklı para birimlerinde rapor verir → TRY'ye çevrilir
 * - Google zaten TRY cinsinden rapor verir → direkt alınır
 * - Apple günlük rapor verir, Google aylık CSV verir → günlük bazda birleştirilir
 * - İndirme tanımları farklı: Apple "Units" + ProductType, Google "Install Events" → normalize edilir
 */

import type {
  DailyData,
  DailyRevenueData,
  CountryData,
  Review,
  MonthlyRevenueData,
} from '@/types/analytics';

// ─── İndirme Birleştirme ──────────────────────────────────────────

export function mergeDailyDownloads(ios: DailyData[], android: DailyData[]): DailyData[] {
  const map = new Map<string, DailyData>();

  // iOS verileri
  ios.forEach((d) => {
    map.set(d.date, { date: d.date, ios: d.ios, android: 0, total: d.ios });
  });

  // Android verileri ekle
  android.forEach((d) => {
    const existing = map.get(d.date);
    if (existing) {
      existing.android = d.android;
      existing.total = existing.ios + d.android;
    } else {
      map.set(d.date, { date: d.date, ios: 0, android: d.android, total: d.android });
    }
  });

  return Array.from(map.values()).sort((a, b) => a.date.localeCompare(b.date));
}

// ─── Gelir Birleştirme ────────────────────────────────────────────
// Apple: developerProceeds * units → TRY'ye çevrilmiş
// Google: Amount (Merchant Currency) → zaten TRY
// İkisi de komisyon sonrası net gelir

export function mergeDailyRevenue(ios: DailyRevenueData[], android: DailyRevenueData[]): DailyRevenueData[] {
  const map = new Map<string, DailyRevenueData>();

  ios.forEach((d) => {
    map.set(d.date, { date: d.date, ios: d.ios, android: 0, revenue: d.ios });
  });

  android.forEach((d) => {
    const existing = map.get(d.date);
    if (existing) {
      existing.android = d.android;
      existing.revenue = parseFloat((existing.ios + d.android).toFixed(2));
    } else {
      map.set(d.date, { date: d.date, ios: 0, android: d.android, revenue: d.android });
    }
  });

  return Array.from(map.values()).sort((a, b) => a.date.localeCompare(b.date));
}

// ─── Aylık Gelir Hesaplama ────────────────────────────────────────

export function buildMonthlyRevenue(daily: DailyRevenueData[]): MonthlyRevenueData[] {
  const map = new Map<string, { ios: number; android: number }>();

  daily.forEach((d) => {
    const month = d.date.slice(0, 7); // "YYYY-MM"
    const existing = map.get(month) ?? { ios: 0, android: 0 };
    existing.ios += d.ios;
    existing.android += d.android;
    map.set(month, existing);
  });

  return Array.from(map.entries())
    .map(([month, v]) => ({
      month,
      revenue: parseFloat((v.ios + v.android).toFixed(2)),
      ios: parseFloat(v.ios.toFixed(2)),
      android: parseFloat(v.android.toFixed(2)),
    }))
    .sort((a, b) => a.month.localeCompare(b.month));
}

// ─── Ülke Birleştirme ─────────────────────────────────────────────

export function mergeCountryDownloads(ios: CountryData[], android: CountryData[]): CountryData[] {
  const map = new Map<string, CountryData>();

  [...ios, ...android].forEach((c) => {
    const existing = map.get(c.countryCode);
    if (existing) {
      existing.downloads += c.downloads;
    } else {
      map.set(c.countryCode, { ...c });
    }
  });

  const total = Array.from(map.values()).reduce((s, c) => s + c.downloads, 0);

  return Array.from(map.values())
    .map((c) => ({
      ...c,
      percentage: total > 0 ? parseFloat(((c.downloads / total) * 100).toFixed(1)) : 0,
    }))
    .sort((a, b) => b.downloads - a.downloads)
    .slice(0, 20);
}

// ─── Yorum Birleştirme ────────────────────────────────────────────

export function mergeReviews(ios: Review[], android: Review[]): Review[] {
  return [...ios, ...android].sort((a, b) => b.date.localeCompare(a.date));
}

// ─── Gelir Kaynağı Hesaplama ──────────────────────────────────────
// Her iki platform da ücretli uygulama satışı

export function buildRevenueSources(iosTotal: number, androidTotal: number) {
  const total = iosTotal + androidTotal;
  const sources = [];

  if (iosTotal > 0) {
    sources.push({
      source: 'App Store (iOS)',
      revenue: parseFloat(iosTotal.toFixed(2)),
      percentage: total > 0 ? parseFloat(((iosTotal / total) * 100).toFixed(1)) : 0,
    });
  }

  if (androidTotal > 0) {
    sources.push({
      source: 'Google Play (Android)',
      revenue: parseFloat(androidTotal.toFixed(2)),
      percentage: total > 0 ? parseFloat(((androidTotal / total) * 100).toFixed(1)) : 0,
    });
  }

  if (sources.length === 0) {
    sources.push({ source: 'Ücretli Uygulama İndirme', revenue: 0, percentage: 100 });
  }

  return sources;
}

// ─── Yardımcı Fonksiyonlar ────────────────────────────────────────

/**
 * Percent change with edge-case handling.
 *
 * - Returns 0 when previous <= 0 (can't divide by zero)
 * - Caps at ±999% so a ₺1 → ₺57,000 jump doesn't show "+5,700,000%"
 *   (that's not meaningful — just indicates previous period was empty)
 * - Rounds to 1 decimal
 */
export function pctChange(current: number, previous: number): number {
  if (!Number.isFinite(current) || !Number.isFinite(previous)) return 0;
  if (previous <= 0) return 0;
  // Önceki dönem 1 birimden azsa karşılaştırma anlamsız
  if (previous < 1) return 0;
  const change = ((current - previous) / previous) * 100;
  if (!Number.isFinite(change)) return 0;
  if (change > 999) return 999;
  if (change < -99) return -99;
  return parseFloat(change.toFixed(1));
}
