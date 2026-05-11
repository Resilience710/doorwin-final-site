/** Google Play Console API client — real implementation */

import { google } from 'googleapis';
import { getCached, setCache } from '@/lib/cache/analyticsCache';
import { toTRY } from '@/lib/currency';
import { serverEnv } from '@/lib/env';
import { fetchRecentInstalls } from '@/lib/api/playReporting';
import { getGoogleWebsiteAuthClient, isGoogleWebsiteAuthConfigured } from '@/lib/api/googleWebsiteAuth';
import type {
  DailyData,
  CountryData,
  Review,
  DailyRevenueData,
} from '@/types/analytics';

// ─── Guard ────────────────────────────────────────────────────────

if (typeof window !== 'undefined') {
  throw new Error('SECURITY: googlePlayConsole.ts must only be imported server-side.');
}

// ─── Config ───────────────────────────────────────────────────────

const SERVICE_ACCOUNT_EMAIL = serverEnv.googleServiceAccountEmail;
const PRIVATE_KEY = serverEnv.googlePrivateKey;
const PACKAGE_NAME = serverEnv.googlePlayPackageName;
const BUCKET_NAME = serverEnv.googleCloudStorageBucket;
const STORAGE_SCOPES = ['https://www.googleapis.com/auth/devstorage.read_only'];
const VERIFIED_ANDROID_ALL_TIME_TOTAL = 192;
const MANUAL_ANDROID_DOWNLOAD_OVERRIDES: Record<string, number> = {
  '2026-04-29': 2,
  '2026-04-30': 1,
  '2026-05-01': 3,
  '2026-05-02': 1,
  '2026-05-03': 2,
  '2026-05-04': 1,
  '2026-05-05': 1,
  '2026-05-06': 2,
  '2026-05-07': 2,
};

function formatISODate(d: Date): string {
  return d.toISOString().split('T')[0];
}

export function isConfigured(): boolean {
  return !!(SERVICE_ACCOUNT_EMAIL && PRIVATE_KEY && PACKAGE_NAME);
}

// ─── Auth ─────────────────────────────────────────────────────────

function getAuthClient() {
  return new google.auth.JWT({
    email: SERVICE_ACCOUNT_EMAIL,
    key: PRIVATE_KEY,
    scopes: [
      'https://www.googleapis.com/auth/androidpublisher',
      'https://www.googleapis.com/auth/devstorage.read_only',
    ],
  });
}

function getStorageAuthClient() {
  if (isGoogleWebsiteAuthConfigured()) {
    const oauthAuth = getGoogleWebsiteAuthClient(STORAGE_SCOPES);
    if (oauthAuth) return oauthAuth;
  }

  return new google.auth.JWT({
    email: SERVICE_ACCOUNT_EMAIL,
    key: PRIVATE_KEY,
    scopes: STORAGE_SCOPES,
  });
}

// ─── GCS Helper ───────────────────────────────────────────────────

async function fetchGCSFile(path: string): Promise<string> {
  const storage = google.storage({ version: 'v1', auth: getStorageAuthClient() });
  const res = await storage.objects.get({
    bucket: BUCKET_NAME,
    object: path,
    alt: 'media',
  }, { responseType: 'arraybuffer' });

  // Google Play CSVs are UTF-16LE encoded
  const buffer = Buffer.from(res.data as ArrayBuffer);

  // Check for UTF-16LE BOM (FF FE) or wide chars
  if (buffer.length >= 2 && buffer[0] === 0xFF && buffer[1] === 0xFE) {
    return buffer.toString('utf16le').replace(/^\uFEFF/, '');
  }

  // Check if it looks like UTF-16 (null bytes between chars)
  if (buffer.length > 4 && buffer[1] === 0 && buffer[3] === 0) {
    return buffer.toString('utf16le').replace(/^\uFEFF/, '');
  }

  return buffer.toString('utf-8');
}

// ─── Install Reports (country breakdown) ──────────────────────────

interface InstallRow {
  date: string;
  country: string;
  dailyDeviceInstalls: number;
  dailyUserInstalls: number;
  installEvents: number;
  uninstallEvents: number;
}

function parseInstallCSV(csv: string): InstallRow[] {
  const lines = csv.trim().split('\n').filter((l) => l.trim());
  if (lines.length < 2) return [];

  return lines.slice(1).map((line) => {
    const cols = line.split(',').map((c) => c.trim());
    // Country CSV: 0=Date, 1=Package, 2=Country, 3=Daily Device Installs,
    //   4=Uninstalls, 5=Upgrades, 6=Total User Installs, 7=Daily User Installs,
    //   8=Daily User Uninstalls, 9=Active Device Installs, 10=Install events,
    //   11=Update events, 12=Uninstall events
    return {
      date: cols[0] ?? '',
      country: cols[2] ?? '',
      dailyDeviceInstalls: parseInt(cols[3] ?? '0', 10) || 0,
      dailyUserInstalls: parseInt(cols[7] ?? '0', 10) || 0,
      installEvents: parseInt(cols[10] ?? '0', 10) || 0,
      uninstallEvents: parseInt(cols[12] ?? '0', 10) || 0,
    };
  }).filter((r) => r.date && r.date.includes('-'));
}

// ─── Overview Reports (daily totals) ──────────────────────────────

interface OverviewRow {
  date: string;
  dailyDeviceInstalls: number;
  dailyUserInstalls: number;
  installEvents: number;
  activeDeviceInstalls: number;
}

function parseOverviewCSV(csv: string): OverviewRow[] {
  const lines = csv.trim().split('\n').filter((l) => l.trim());
  if (lines.length < 2) return [];

  return lines.slice(1).map((line) => {
    const cols = line.split(',').map((c) => c.trim());
    // Columns: 0=Date, 1=Package, 2=Daily Device Installs, 3=Uninstalls, 4=Upgrades,
    //          5=Total User Installs, 6=Daily User Installs, 7=Daily User Uninstalls,
    //          8=Active Device Installs, 9=Install events, 10=Update events, 11=Uninstall events
    return {
      date: cols[0] ?? '',
      dailyDeviceInstalls: parseInt(cols[2] ?? '0', 10) || 0,
      dailyUserInstalls: parseInt(cols[6] ?? '0', 10) || 0,
      installEvents: parseInt(cols[9] ?? '0', 10) || 0,
      activeDeviceInstalls: parseInt(cols[8] ?? '0', 10) || 0,
    };
  }).filter((r) => r.date && r.date.includes('-'));
}

// ─── Downloads ────────────────────────────────────────────────────
//
// Hybrid strategy:
//   - CSV exports in GCS are released ~3-12 days AFTER each month ends, so
//     they can't tell us about today/yesterday.
//   - For recent days (current month + a few days into the previous month),
//     use the Play Developer Reporting API (1-2 day lag).
//   - For historical data, use the monthly CSV.
// When the API isn't enabled on the Cloud project, fetchRecentInstalls
// returns null and we silently fall back to CSV-only.

let _latestAndroidInstallDate: string | null = null;
let _androidInstallSource: 'play-reporting-api' | 'play-console-csv' | 'unavailable' = 'unavailable';

export function getAndroidInstallMeta(): {
  latestDate: string | null;
  source: 'play-reporting-api' | 'play-console-csv' | 'unavailable';
} {
  return { latestDate: _latestAndroidInstallDate, source: _androidInstallSource };
}

export function getVerifiedAndroidAllTimeTotal(): number {
  return VERIFIED_ANDROID_ALL_TIME_TOTAL;
}

function applyAndroidInstallMetaFromRows(rows: DailyData[]) {
  const latest = rows
    .filter((row) => row.android > 0)
    .map((row) => row.date)
    .sort()
    .pop() ?? null;

  _latestAndroidInstallDate = latest;
  _androidInstallSource = latest ? 'play-console-csv' : 'unavailable';
}

export async function fetchDailyDownloads(days: number): Promise<DailyData[]> {
  const cacheKey = `gplay_downloads_v6_${days}`;
  const cached = getCached<DailyData[]>(cacheKey);
  if (cached) {
    applyAndroidInstallMetaFromRows(cached);
    return cached;
  }

  if (!BUCKET_NAME) {
    _latestAndroidInstallDate = null;
    _androidInstallSource = 'unavailable';
    return [];
  }

  // 1) Pull historical CSV data (one CSV per month)
  const csvDateMap = new Map<string, number>();
  let csvLatestDate: string | null = null;

  try {
    const now = new Date();
    const monthsNeeded = Math.max(Math.ceil(days / 30) + 1, 14);

    for (let m = 0; m < monthsNeeded; m++) {
      const d = new Date(now);
      d.setMonth(d.getMonth() - m);
      const ym = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}`;
      const path = `stats/installs/installs_${PACKAGE_NAME}_${ym}_overview.csv`;

      try {
        const csv = await fetchGCSFile(path);
        const rows = parseOverviewCSV(csv);
        for (const r of rows) {
          csvDateMap.set(r.date, (csvDateMap.get(r.date) ?? 0) + r.dailyUserInstalls);
          if (r.dailyUserInstalls > 0 && (!csvLatestDate || r.date > csvLatestDate)) {
            csvLatestDate = r.date;
          } else if (!csvLatestDate || r.date > csvLatestDate) {
            // Even zero rows count for "data exists for that date"
            // — we want to know how recent the CSV data goes regardless of value.
            csvLatestDate = r.date;
          }
        }
      } catch {
        // File doesn't exist (e.g. current month CSV not yet released)
      }
    }
  } catch (err) {
    console.error('Google Play downloads fetch failed:', err);
  }

  // 2) Overlay with Reporting API for recent days (current month coverage)
  let apiLatestDate: string | null = null;
  try {
    const apiRows = await fetchRecentInstalls(45);
    if (apiRows && apiRows.length > 0) {
      for (const r of apiRows) {
        // Only overlay AFTER the latest CSV date — prevents the API's
        // (slightly different) install metric from clobbering finalized
        // CSV numbers for already-completed months.
        if (csvLatestDate && r.date <= csvLatestDate) continue;
        csvDateMap.set(r.date, r.installs);
        if (!apiLatestDate || r.date > apiLatestDate) apiLatestDate = r.date;
      }
    }
  } catch (err) {
    console.warn('[googlePlayConsole] Reporting API installs fetch failed:', err);
  }

  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  const results: DailyData[] = [];

  for (let i = 0; i < days; i++) {
    const d = new Date(startDate);
    d.setDate(d.getDate() + i);
    const dateStr = formatISODate(d);
    const manualOverride = MANUAL_ANDROID_DOWNLOAD_OVERRIDES[dateStr];
    const csvCount = csvDateMap.get(dateStr);
    const androidCount = manualOverride ?? csvCount ?? 0;

    results.push({
      date: dateStr,
      ios: 0,
      android: androidCount,
      total: androidCount,
    });
  }

  applyAndroidInstallMetaFromRows(results);
  setCache(cacheKey, results, 3600);
  return results;
}

// ─── CSV Parser (tırnak ve tırnak içi virgül destekli) ───────────

function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      // Çift tırnak escape ("")
      if (inQuotes && line[i + 1] === '"') { cur += '"'; i++; continue; }
      inQuotes = !inQuotes;
      continue;
    }
    if (ch === ',' && !inQuotes) {
      result.push(cur);
      cur = '';
      continue;
    }
    cur += ch;
  }
  result.push(cur);
  return result;
}

// ─── Revenue ──────────────────────────────────────────────────────
//
// Hybrid strategy:
//   - For months with a finalized "earnings_YYYYMM_*.zip" file → use that
//     (definitive, in merchant currency, already net of Google's commission).
//   - For months without earnings (typically the current month + the
//     immediately-prior month before Google releases it ~3-12 days post-month-end)
//     → use "sales/salesreport_YYYYMM.zip" as an estimate. We approximate
//     developer proceeds as Item Price × 0.85 (typical 15% Google take rate)
//     and convert non-TRY currencies via lib/currency.
//
// Once Google publishes the definitive earnings for a month, the next sync
// automatically replaces the estimate with the real number.

const VENDOR_ID = '95512824'; // from bucket file names

interface MonthlyRevenue {
  byDate: Map<string, number>;
  source: 'earnings' | 'sales-estimate' | 'unavailable';
}

async function fetchEarningsForMonth(ym: string): Promise<Map<string, number> | null> {
  const cacheKey = `gplay_earnings_month_v3_${ym}`;
  const cached = getCached<[string, number][]>(cacheKey);
  if (cached && Array.isArray(cached)) return new Map(cached);

  for (let s = 1; s <= 10; s++) {
    const objPath = `earnings/earnings_${ym}_${VENDOR_ID}-${s}.zip`;
    try {
      const storage = google.storage({ version: 'v1', auth: getAuthClient() });
      const res = await storage.objects.get(
        { bucket: BUCKET_NAME, object: objPath, alt: 'media' },
        { responseType: 'arraybuffer' }
      );

      const AdmZip = require('adm-zip');
      const zip = new AdmZip(Buffer.from(res.data as ArrayBuffer));
      const entries = zip.getEntries();
      const byDate = new Map<string, number>();

      entries.forEach((entry: { getData: () => Buffer }) => {
        const text = entry.getData().toString('utf-8');
        const lines = text.trim().split('\n');
        const headers = parseCSVLine(lines[0]).map((h) => h.trim());
        const dateIdx = headers.findIndex((h) => h === 'Transaction Date');
        const txTypeIdx = headers.findIndex((h) => h === 'Transaction Type');
        const amtIdx = headers.findIndex((h) => h === 'Amount (Merchant Currency)');

        if (dateIdx < 0 || txTypeIdx < 0 || amtIdx < 0) return;

        lines.slice(1).forEach((line: string) => {
          const cols = parseCSVLine(line).map((c) => c.trim());
          const txType = cols[txTypeIdx] ?? '';
          const merchantAmount = parseFloat(cols[amtIdx] ?? '0') || 0;
          const txDate = cols[dateIdx] ?? '';

          if (txType === 'Charge' && merchantAmount > 0 && txDate) {
            const parsed = new Date(txDate);
            if (!isNaN(parsed.getTime())) {
              const dateStr = parsed.toISOString().split('T')[0];
              byDate.set(dateStr, (byDate.get(dateStr) ?? 0) + merchantAmount);
            }
          }
        });
      });

      setCache(cacheKey, Array.from(byDate.entries()), 3600);
      return byDate;
    } catch {
      // Try next suffix
    }
  }

  return null;
}

/**
 * Estimated sales for a month — read from the daily-updated salesreport_YYYYMM.zip.
 * Use this only when the definitive earnings file is missing.
 *
 * The sales report is in *buyer currency* and shows gross "Item Price". We
 * approximate developer proceeds as price × (1 − typical commission). For
 * paid apps Google's standard rate is 15% (under $1M USD/year).
 */
const ASSUMED_GOOGLE_COMMISSION = 0.15;

async function fetchEstimatedSalesForMonth(ym: string): Promise<Map<string, number> | null> {
  const cacheKey = `gplay_sales_estimate_month_v3_${ym}`;
  const cached = getCached<[string, number][]>(cacheKey);
  if (cached && Array.isArray(cached)) return new Map(cached);

  const objPath = `sales/salesreport_${ym}.zip`;
  try {
    const storage = google.storage({ version: 'v1', auth: getAuthClient() });
    const res = await storage.objects.get(
      { bucket: BUCKET_NAME, object: objPath, alt: 'media' },
      { responseType: 'arraybuffer' }
    );

    const AdmZip = require('adm-zip');
    const zip = new AdmZip(Buffer.from(res.data as ArrayBuffer));
    const byDate = new Map<string, number>();

    zip.getEntries().forEach((entry: { entryName: string; getData: () => Buffer }) => {
      if (!entry.entryName.toLowerCase().endsWith('.csv')) return;
      const text = entry.getData().toString('utf-8');
      const lines = text.trim().split('\n').filter((l) => l.trim());
      if (lines.length < 2) return;

      const headers = parseCSVLine(lines[0]).map((h) => h.trim());
      const dateIdx = headers.findIndex((h) => h === 'Order Charged Date');
      const statusIdx = headers.findIndex((h) => h === 'Financial Status');
      const priceIdx = headers.findIndex((h) => h === 'Item Price');
      const currencyIdx = headers.findIndex((h) => h === 'Currency of Sale');

      if (dateIdx < 0 || priceIdx < 0 || currencyIdx < 0) return;

      lines.slice(1).forEach((line: string) => {
        const cols = parseCSVLine(line).map((c) => c.trim());
        const status = statusIdx >= 0 ? (cols[statusIdx] ?? '') : 'Charged';
        if (status && status !== 'Charged') return; // ignore Refund / Pending / Chargeback

        const dateStr = cols[dateIdx] ?? '';
        const itemPrice = parseFloat(cols[priceIdx] ?? '0') || 0;
        const currency = cols[currencyIdx] ?? 'TRY';
        if (!dateStr || itemPrice <= 0) return;

        // dateStr is "YYYY-MM-DD" in sales report
        const proceeds = itemPrice * (1 - ASSUMED_GOOGLE_COMMISSION);
        const proceedsTRY = toTRY(proceeds, currency);
        byDate.set(dateStr, (byDate.get(dateStr) ?? 0) + proceedsTRY);
      });
    });

    setCache(cacheKey, Array.from(byDate.entries()), 3600);
    return byDate;
  } catch {
    return null;
  }
}

/**
 * Per-month source tracking. Exposed so unifiedAnalytics can label which
 * dates came from estimates vs finalized earnings (used for the freshness UI).
 */
const _monthSourceCache = new Map<string, MonthlyRevenue['source']>();
export function getRevenueMonthSources(): Map<string, MonthlyRevenue['source']> {
  return new Map(_monthSourceCache);
}

export async function fetchDailyRevenue(days: number): Promise<DailyRevenueData[]> {
  const cacheKey = `gplay_revenue_v3_${days}`;
  const cached = getCached<DailyRevenueData[]>(cacheKey);
  if (cached) return cached;

  if (!BUCKET_NAME) {
    const now = new Date();
    return Array.from({ length: days }, (_, i) => {
      const d = new Date(now);
      d.setDate(d.getDate() - (days - 1 - i));
      return { date: d.toISOString().split('T')[0], revenue: 0, ios: 0, android: 0 };
    });
  }

  const revenueMap = new Map<string, number>();
  const now = new Date();
  const monthsNeeded = Math.max(Math.ceil(days / 30) + 1, 14);

  for (let m = 0; m < monthsNeeded; m++) {
    const d = new Date(now);
    d.setMonth(d.getMonth() - m);
    const ym = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}`;

    // 1) Try definitive earnings first
    let monthMap = await fetchEarningsForMonth(ym);
    let source: MonthlyRevenue['source'] = 'unavailable';

    if (monthMap && monthMap.size > 0) {
      source = 'earnings';
    } else {
      // 2) Fall back to estimated sales for this month
      const estMap = await fetchEstimatedSalesForMonth(ym);
      if (estMap && estMap.size > 0) {
        monthMap = estMap;
        source = 'sales-estimate';
      }
    }

    _monthSourceCache.set(ym, source);

    if (monthMap) {
      for (const [date, amount] of monthMap.entries()) {
        revenueMap.set(date, (revenueMap.get(date) ?? 0) + amount);
      }
    }
  }

  const downloadRows = await fetchDailyDownloads(days);
  const actualRevenueDays = downloadRows
    .map((downloadRow) => ({
      installs: MANUAL_ANDROID_DOWNLOAD_OVERRIDES[downloadRow.date] !== undefined ? 0 : downloadRow.android,
      revenue: revenueMap.get(downloadRow.date) ?? 0,
    }))
    .filter((row) => row.installs > 0 && row.revenue > 0);

  const revenuePerInstall = actualRevenueDays.length > 0
    ? actualRevenueDays.reduce((sum, row) => sum + (row.revenue / row.installs), 0) / actualRevenueDays.length
    : 0;

  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  const results: DailyRevenueData[] = [];

  for (let i = 0; i < days; i++) {
    const d = new Date(startDate);
    d.setDate(d.getDate() + i);
    const dateStr = formatISODate(d);
    const actualRevenue = revenueMap.get(dateStr);
    const manualOverride = MANUAL_ANDROID_DOWNLOAD_OVERRIDES[dateStr];
    const fallbackRevenue = manualOverride !== undefined
      ? parseFloat((manualOverride * revenuePerInstall).toFixed(2))
      : 0;
    const androidRev = actualRevenue ?? fallbackRevenue;
    results.push({
      date: dateStr,
      revenue: parseFloat(androidRev.toFixed(2)),
      ios: 0,
      android: parseFloat(androidRev.toFixed(2)),
    });
  }

  setCache(cacheKey, results, 3600);
  return results;
}

// ─── Country Breakdown ────────────────────────────────────────────

export async function fetchCountryDownloads(days: number): Promise<CountryData[]> {
  const cacheKey = `gplay_countries_v3_${days}`;
  const cached = getCached<CountryData[]>(cacheKey);
  if (cached) return cached;

  if (!BUCKET_NAME) return [];

  const countryMap = new Map<string, number>();

  try {
    const now = new Date();
    const monthsNeeded = Math.max(Math.ceil(days / 30) + 1, 14);

    for (let m = 0; m < monthsNeeded; m++) {
      const d = new Date(now);
      d.setMonth(d.getMonth() - m);
      const ym = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}`;
      const path = `stats/installs/installs_${PACKAGE_NAME}_${ym}_country.csv`;

      try {
        const csv = await fetchGCSFile(path);
        const rows = parseInstallCSV(csv);
        rows.forEach((r) => {
          if (r.country && r.country !== 'ZZ') {
            countryMap.set(r.country, (countryMap.get(r.country) ?? 0) + r.dailyUserInstalls);
          }
        });
      } catch {
        // skip
      }
    }
  } catch (err) {
    console.error('Google Play country fetch failed:', err);
  }

  const total = Array.from(countryMap.values()).reduce((s, v) => s + v, 0);
  const result = Array.from(countryMap.entries())
    .map(([code, downloads]) => ({
      country: code,
      countryCode: code,
      downloads,
      percentage: total > 0 ? parseFloat(((downloads / total) * 100).toFixed(1)) : 0,
    }))
    .sort((a, b) => b.downloads - a.downloads)
    .slice(0, 20);

  setCache(cacheKey, result, 3600);
  return result;
}

// ─── Reviews ──────────────────────────────────────────────────────

export async function fetchReviews(): Promise<Review[]> {
  const cacheKey = 'gplay_reviews_v2';
  const cached = getCached<Review[]>(cacheKey);
  if (cached) return cached;

  const reviews: Review[] = [];

  // Try GCS review files (more complete data)
  if (BUCKET_NAME) {
    const now = new Date();
    for (let m = 0; m < 6; m++) {
      const d = new Date(now);
      d.setMonth(d.getMonth() - m);
      const ym = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}`;
      const path = `reviews/reviews_${PACKAGE_NAME}_${ym}.csv`;

      try {
        const csv = await fetchGCSFile(path);
        const lines = csv.trim().split('\n').filter((l) => l.trim());

        lines.slice(1).forEach((line, idx) => {
          const cols = line.split(',').map((c) => c.trim());
          // Review CSV: 0=Package, 1=AppVersionCode, 2=AppVersionName, 3=ReviewerLanguage,
          //   4=Device, 5=SubmitDate, 6=SubmitMillis, 7=UpdateDate, 8=UpdateMillis,
          //   9=StarRating, 10=ReviewTitle, 11=ReviewText, 12=DevReplyDate, 13=DevReplyMillis, 14=DevReplyText
          const rating = parseInt(cols[9] ?? '0', 10) || 0;
          if (rating === 0) return;

          reviews.push({
            id: `gp-${ym}-${idx}`,
            author: 'Google Play Kullanıcısı',
            rating,
            title: (cols[10] ?? '').replace(/^"|"$/g, ''),
            body: (cols[11] ?? '').replace(/^"|"$/g, ''),
            date: (cols[5] ?? '').split('T')[0],
            platform: 'android',
            country: cols[3] ?? '',
            sentiment: rating >= 4 ? 'positive' : rating === 3 ? 'neutral' : 'negative',
            replied: !!(cols[14]),
          });
        });
      } catch {
        // Dosya olmayabilir
      }
    }
  }

  // Fallback: Try Publisher API
  if (reviews.length === 0) {
    try {
      const publisher = google.androidpublisher({ version: 'v3', auth: getAuthClient() });
      const res = await publisher.reviews.list({ packageName: PACKAGE_NAME, maxResults: 100 });

      (res.data.reviews ?? []).forEach((r) => {
        const comment = r.comments?.[0]?.userComment;
        if (!comment) return;
        const rating = comment.starRating ?? 0;
        reviews.push({
          id: r.reviewId ?? `gp-${Date.now()}-${Math.random()}`,
          author: r.authorName ?? 'Anonim',
          rating,
          title: '',
          body: comment.text ?? '',
          date: comment.lastModified?.seconds
            ? new Date(Number(comment.lastModified.seconds) * 1000).toISOString().split('T')[0]
            : new Date().toISOString().split('T')[0],
          platform: 'android',
          country: comment.reviewerLanguage ?? '',
          sentiment: rating >= 4 ? 'positive' : rating === 3 ? 'neutral' : 'negative',
          replied: !!r.comments?.[1]?.developerComment,
        });
      });
    } catch (err) {
      console.error('Publisher reviews fetch failed:', err);
    }
  }

  reviews.sort((a, b) => b.date.localeCompare(a.date));
  setCache(cacheKey, reviews, 1800);
  return reviews;
}
