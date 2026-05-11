/**
 * App Store Connect API client
 *
 * SECURITY: All API keys are server-side only (no NEXT_PUBLIC_ prefix).
 *           Keys are NEVER sent to the browser or included in client bundles.
 *
 * KEY ROTATION: Supports primary + secondary key sets.
 *   1. Set new key as APPSTORE_NEXT_KEY_ID / APPSTORE_NEXT_PRIVATE_KEY
 *   2. Hit /api/admin/dashboard/test-key to verify the new key works
 *   3. Move new values to APPSTORE_KEY_ID / APPSTORE_PRIVATE_KEY
 *   4. Remove APPSTORE_NEXT_* values
 *   5. Revoke old key in App Store Connect
 */

import jwt from 'jsonwebtoken';
import { getCached, setCache, invalidateCache } from '@/lib/cache/analyticsCache';
import { toTRY } from '@/lib/currency';
import { serverEnv } from '@/lib/env';
import type {
  DailyData,
  CountryData,
  Review,
  DailyRevenueData,
  CountryRevenueData,
} from '@/types/analytics';

// ─── Guard: prevent accidental client-side import ─────────────────

if (typeof window !== 'undefined') {
  throw new Error(
    'SECURITY: appStoreConnect.ts must only be imported server-side. ' +
    'Never import this file from a client component.'
  );
}

// ─── Key Configuration ────────────────────────────────────────────

interface KeySet {
  issuerId: string;
  keyId: string;
  privateKey: string;
}

/**
 * Normalizes a private key value that may come from an env var.
 * Supports 3 formats:
 *   1. Raw PEM with real newlines (as read from .p8 file)
 *   2. Escaped PEM with \n sequences (common when pasting into Vercel env)
 *   3. Base64-encoded PEM (safest for Vercel/Docker env vars)
 */
function normalizePrivateKey(raw: string): string {
  if (!raw) return '';
  let key = raw.trim();
  // Strip surrounding quotes if any
  if ((key.startsWith('"') && key.endsWith('"')) || (key.startsWith("'") && key.endsWith("'"))) {
    key = key.slice(1, -1);
  }
  // If it looks like base64 (no PEM header), decode it
  if (!key.includes('BEGIN') && /^[A-Za-z0-9+/=\s]+$/.test(key) && key.length > 100) {
    try {
      key = Buffer.from(key, 'base64').toString('utf-8');
    } catch {
      // keep as-is
    }
  }
  // Replace escaped newlines with real ones and normalize Windows line endings.
  key = key.replace(/\\n/g, '\n').replace(/\r\n/g, '\n').replace(/\r/g, '\n');

  // Some deploy panels/importers preserve leading spaces or blank lines around
  // PEM blocks; trim each line so ES256 parsing is resilient across platforms.
  const normalizedLines = key
    .split('\n')
    .map((line) => line.trim())
    .filter((line, index, arr) => line.length > 0 || (index > 0 && index < arr.length - 1));

  return normalizedLines.join('\n').trim();
}

function loadKeySet(): KeySet {
  const issuerId = serverEnv.appStoreIssuerId;
  const keyId = serverEnv.appStoreKeyId;
  const privateKey = normalizePrivateKey(serverEnv.appStorePrivateKey);

  return { issuerId, keyId, privateKey };
}

function loadNextKeySet(): KeySet | null {
  const keyId = serverEnv.appStoreNextKeyId;
  const privateKey = serverEnv.appStoreNextPrivateKey;

  if (!keyId || !privateKey) return null;

  return {
    issuerId: serverEnv.appStoreIssuerId,
    keyId: keyId.trim(),
    privateKey: normalizePrivateKey(privateKey),
  };
}

const APP_ID = serverEnv.appStoreAppId;
const VENDOR_NUMBER = serverEnv.appStoreVendorNumber;
const BASE_URL = 'https://api.appstoreconnect.apple.com';

// ─── Auth ─────────────────────────────────────────────────────────

function generateToken(keySet?: KeySet): string {
  const keys = keySet ?? loadKeySet();

  const missing: string[] = [];
  if (!keys.issuerId) missing.push('APPSTORE_ISSUER_ID');
  if (!keys.keyId) missing.push('APPSTORE_KEY_ID');
  if (!keys.privateKey) missing.push('APPSTORE_PRIVATE_KEY');
  if (missing.length > 0) {
    throw new Error(`App Store Connect missing env vars: ${missing.join(', ')}`);
  }

  // Format validation — PEM header is required
  if (!keys.privateKey.includes('BEGIN PRIVATE KEY') && !keys.privateKey.includes('BEGIN EC PRIVATE KEY')) {
    throw new Error(
      `APPSTORE_PRIVATE_KEY is not a valid PEM. ` +
      `Length=${keys.privateKey.length}, starts with: "${keys.privateKey.substring(0, 30)}". ` +
      `Expected: -----BEGIN PRIVATE KEY----- ... -----END PRIVATE KEY-----`
    );
  }

  const now = Math.floor(Date.now() / 1000);
  const payload = {
    iss: keys.issuerId,
    iat: now,
    exp: now + 20 * 60,
    aud: 'appstoreconnect-v1',
  };

  try {
    return jwt.sign(payload, keys.privateKey, {
      algorithm: 'ES256',
      header: { alg: 'ES256', kid: keys.keyId, typ: 'JWT' },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    throw new Error(
      `JWT sign failed: ${msg}. ` +
      `Key length=${keys.privateKey.length}, lines=${keys.privateKey.split('\n').length}. ` +
      `Check that APPSTORE_PRIVATE_KEY contains the full .p8 file content with proper newlines.`
    );
  }
}

function buildHeaders(keySet?: KeySet): Record<string, string> {
  return {
    Authorization: `Bearer ${generateToken(keySet)}`,
    Accept: 'application/json',
  };
}

export function isConfigured(): boolean {
  const keys = loadKeySet();
  return !!(keys.issuerId && keys.keyId && keys.privateKey && APP_ID);
}

/**
 * Returns which key set is currently active and whether a next key is staged.
 * Safe to expose — only returns key IDs, never private keys.
 */
export function getKeyStatus(): {
  active: { keyId: string; issuerId: string } | null;
  staged: { keyId: string } | null;
  appId: string;
  configured: boolean;
} {
  const current = loadKeySet();
  const next = loadNextKeySet();
  return {
    active: current.keyId ? { keyId: current.keyId, issuerId: current.issuerId } : null,
    staged: next ? { keyId: next.keyId } : null,
    appId: APP_ID,
    configured: isConfigured(),
  };
}

/**
 * Tests a key set by making a lightweight API call.
 * Used during key rotation to verify the new key before switching.
 */
export async function testKeySet(keySet?: KeySet): Promise<{ success: boolean; error?: string }> {
  const keys = keySet ?? loadKeySet();
  try {
    const res = await fetch(`${BASE_URL}/v1/apps/${APP_ID}`, {
      headers: buildHeaders(keys),
    });
    if (res.ok) return { success: true };
    const body = await res.text();
    return { success: false, error: `HTTP ${res.status}: ${body.slice(0, 200)}` };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Unknown error' };
  }
}

/**
 * Tests the staged next key set (APPSTORE_NEXT_KEY_ID / APPSTORE_NEXT_PRIVATE_KEY).
 */
export async function testNextKey(): Promise<{ success: boolean; error?: string }> {
  const next = loadNextKeySet();
  if (!next) return { success: false, error: 'No APPSTORE_NEXT_KEY_ID configured' };
  return testKeySet(next);
}

// ─── Helpers ──────────────────────────────────────────────────────

async function apiFetch<T>(url: string, cacheKey?: string, ttl = 900): Promise<T> {
  if (cacheKey) {
    const cached = getCached<T>(cacheKey);
    if (cached) return cached;
  }

  const res = await fetch(url, { headers: buildHeaders() });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`App Store Connect API ${res.status}: ${body}`);
  }

  const json = await res.json();
  if (cacheKey) setCache(cacheKey, json, ttl);
  return json;
}

// ─── Sales Reports ────────────────────────────────────────────────

interface SalesReportRow {
  provider: string;
  providerCountry: string;
  sku: string;
  developer: string;
  title: string;
  version: string;
  productTypeIdentifier: string;
  units: number;
  developerProceeds: number;
  beginDate: string;
  endDate: string;
  customerCurrency: string;
  countryCode: string;
  currencyOfProceeds: string;
  appleIdentifier: string;
  customerPrice: number;
  promoCode: string;
  parentIdentifier: string;
  subscription: string;
  period: string;
  category: string;
  cmb: string;
  device: string;
  supportedPlatforms: string;
}

function parseTSV(tsv: string): SalesReportRow[] {
  const lines = tsv.trim().split('\n');
  if (lines.length < 2) return [];
  const headerLine = lines[0];
  const cols = headerLine.split('\t');
  return lines.slice(1).map((line) => {
    const vals = line.split('\t');
    const row: Record<string, string> = {};
    cols.forEach((col, i) => { row[col.trim()] = vals[i]?.trim() ?? ''; });
    return {
      provider: row['Provider'] ?? '',
      providerCountry: row['Provider Country'] ?? '',
      sku: row['SKU'] ?? '',
      developer: row['Developer'] ?? '',
      title: row['Title'] ?? '',
      version: row['Version'] ?? '',
      productTypeIdentifier: row['Product Type Identifier'] ?? '',
      units: parseInt(row['Units'] ?? '0', 10),
      developerProceeds: parseFloat(row['Developer Proceeds'] ?? '0'),
      beginDate: row['Begin Date'] ?? '',
      endDate: row['End Date'] ?? '',
      customerCurrency: row['Customer Currency'] ?? '',
      countryCode: row['Country Code'] ?? '',
      currencyOfProceeds: row['Currency of Proceeds'] ?? '',
      appleIdentifier: row['Apple Identifier'] ?? '',
      customerPrice: parseFloat(row['Customer Price'] ?? '0'),
      promoCode: row['Promo Code'] ?? '',
      parentIdentifier: row['Parent Identifier'] ?? '',
      subscription: row['Subscription'] ?? '',
      period: row['Period'] ?? '',
      category: row['Category'] ?? '',
      cmb: row['CMB'] ?? '',
      device: row['Device'] ?? '',
      supportedPlatforms: row['Supported Platforms'] ?? '',
    };
  });
}

export async function fetchSalesReport(
  reportDate: string,
  frequency: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY' = 'DAILY'
): Promise<SalesReportRow[]> {
  const cacheKey = `asc_sales_${frequency}_${reportDate}`;
  const cached = getCached<SalesReportRow[]>(cacheKey);
  if (cached) return cached;

  const url = `${BASE_URL}/v1/salesReports?filter[frequency]=${frequency}&filter[reportDate]=${reportDate}&filter[reportSubType]=SUMMARY&filter[reportType]=SALES&filter[vendorNumber]=${VENDOR_NUMBER}`;

  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${generateToken()}`,
      Accept: 'application/a-gzip',
    },
  });

  if (res.status === 404 || res.status === 410) return []; // no data or expired

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Sales report ${res.status}: ${text}`);
  }

  const buffer = await res.arrayBuffer();
  const { gunzipSync } = await import('zlib');
  const decompressed = gunzipSync(Buffer.from(buffer)).toString('utf-8');
  const rows = parseTSV(decompressed);

  setCache(cacheKey, rows, 3600);
  return rows;
}

// ─── Batch fetch all daily reports ────────────────────────────────
// Fetches all days in parallel batches of 5 to avoid rate limits,
// then derives downloads, revenue, and country data from the same reports.

async function fetchAllDailyReports(days: number): Promise<Map<string, SalesReportRow[]>> {
  // NOTE: cache stores an array of [date, rows] tuples (not a Map).
  // JSON.stringify on a Map silently produces "{}", which corrupts the disk cache
  // and causes a TypeError on the next call. Always (de)serialize via tuples.
  const cacheKey = `asc_batch_${days}`;
  const cached = getCached<[string, SalesReportRow[]][]>(cacheKey);
  if (cached && Array.isArray(cached) && cached.length > 0) {
    return new Map(cached);
  }

  const endDate = new Date();
  endDate.setDate(endDate.getDate() - 2); // Apple has ~2 day lag

  const dates: { date: Date; dateStr: string }[] = [];
  for (let i = 0; i < days; i++) {
    const d = new Date(endDate);
    d.setDate(d.getDate() - i);
    dates.push({ date: d, dateStr: d.toISOString().split('T')[0] });
  }

  const results = new Map<string, SalesReportRow[]>();
  const BATCH_SIZE = 20; // 4x faster — Apple allows ~50 req/min

  // Apple's daily reports are only available for 365 days. After that, 410 Gone.
  // Once we hit a few consecutive empty days at the tail, stop trying older dates.
  let consecutiveEmpty = 0;
  const MAX_EMPTY_STREAK = 30; // Stop after 30 consecutive no-data days

  for (let b = 0; b < dates.length; b += BATCH_SIZE) {
    const batch = dates.slice(b, b + BATCH_SIZE);
    const batchResults = await Promise.allSettled(
      batch.map((d) => fetchSalesReport(d.dateStr, 'DAILY'))
    );
    let batchHadData = false;
    batch.forEach((d, i) => {
      const result = batchResults[i];
      const isoDate = d.date.toISOString().split('T')[0];
      const value = result.status === 'fulfilled' ? result.value : [];
      results.set(isoDate, value);
      if (value.length > 0) batchHadData = true;
    });

    if (batchHadData) {
      consecutiveEmpty = 0;
    } else {
      consecutiveEmpty += batch.length;
      if (consecutiveEmpty >= MAX_EMPTY_STREAK) {
        break; // App didn't exist before this point
      }
    }
  }

  setCache(cacheKey, Array.from(results.entries()), 1800); // 30 min cache
  return results;
}

// ─── Downloads ────────────────────────────────────────────────────

export async function fetchDailyDownloads(days: number): Promise<DailyData[]> {
  const reports = await fetchAllDailyReports(days);

  return Array.from(reports.entries())
    .map(([date, rows]) => {
      // App Store Connect "First-Time Downloads" metrics only count:
      // 1, 1F, 1T = first-time paid/trial installs
      // Exclude: 3/3F (redownloads by same user), 7/7F (updates)
      const downloads = rows.filter((r) => {
        const pti = r.productTypeIdentifier.trim();
        return pti === '1' || pti === '1F' || pti === '1T';
      });
      const iosTotal = downloads.reduce((sum, r) => sum + r.units, 0);
      return { date, ios: iosTotal, android: 0, total: iosTotal };
    })
    .sort((a, b) => a.date.localeCompare(b.date));
}

// ─── Revenue ──────────────────────────────────────────────────────

export async function fetchDailyRevenue(days: number): Promise<DailyRevenueData[]> {
  const reports = await fetchAllDailyReports(days);

  return Array.from(reports.entries())
    .map(([date, rows]) => {
      // Convert all proceeds to TRY
      const iosRevenue = rows
        .filter((r) => r.developerProceeds > 0)
        .reduce((sum, r) => sum + toTRY(r.developerProceeds * r.units, r.currencyOfProceeds), 0);
      return {
        date,
        revenue: parseFloat(iosRevenue.toFixed(2)),
        ios: parseFloat(iosRevenue.toFixed(2)),
        android: 0,
      };
    })
    .sort((a, b) => a.date.localeCompare(b.date));
}

// ─── Country Breakdown ────────────────────────────────────────────

export async function fetchCountryDownloads(days: number): Promise<CountryData[]> {
  const reports = await fetchAllDailyReports(days);
  const countryMap = new Map<string, { country: string; downloads: number }>();

  reports.forEach((rows) => {
    rows.forEach((r) => {
      // Only count first-time downloads (exclude updates and redownloads)
      const pti = r.productTypeIdentifier.trim();
      if (pti !== '1' && pti !== '1F' && pti !== '1T') return;
      const existing = countryMap.get(r.countryCode) ?? { country: r.countryCode, downloads: 0 };
      existing.downloads += r.units;
      countryMap.set(r.countryCode, existing);
    });
  });

  const total = Array.from(countryMap.values()).reduce((s, c) => s + c.downloads, 0);
  return Array.from(countryMap.entries())
    .map(([code, data]) => ({
      country: data.country,
      countryCode: code,
      downloads: data.downloads,
      percentage: total > 0 ? parseFloat(((data.downloads / total) * 100).toFixed(1)) : 0,
    }))
    .sort((a, b) => b.downloads - a.downloads)
    .slice(0, 20);
}

// ─── Reviews ──────────────────────────────────────────────────────

interface ASCReviewResponse {
  data: Array<{
    id: string;
    attributes: {
      rating: number;
      title: string;
      body: string;
      reviewerNickname: string;
      createdDate: string;
      territory: string;
    };
  }>;
  links?: { next?: string };
}

export async function fetchReviews(): Promise<Review[]> {
  const cacheKey = 'asc_reviews';
  const cached = getCached<Review[]>(cacheKey);
  if (cached) return cached;

  const reviews: Review[] = [];
  let url: string | null = `${BASE_URL}/v1/apps/${APP_ID}/customerReviews?sort=-createdDate&limit=100`;

  while (url && reviews.length < 200) {
    const currentUrl: string = url;
    const response: ASCReviewResponse = await apiFetch<ASCReviewResponse>(currentUrl);

    response.data.forEach((r) => {
      const rating = r.attributes.rating;
      reviews.push({
        id: r.id,
        author: r.attributes.reviewerNickname || 'Anonymous',
        rating,
        title: r.attributes.title || '',
        body: r.attributes.body || '',
        date: r.attributes.createdDate.split('T')[0],
        platform: 'ios',
        country: r.attributes.territory,
        sentiment: rating >= 4 ? 'positive' : rating === 3 ? 'neutral' : 'negative',
        replied: false,
      });
    });

    url = response.links?.next ?? null;
  }

  setCache(cacheKey, reviews, 1800);
  return reviews;
}

// ─── Analytics Reports (Conversion / Traffic) ─────────────────────

export async function fetchAnalyticsReport(): Promise<{
  storeViews: number;
  productPageViews: number;
  conversionRate: number;
}> {
  const cacheKey = 'asc_analytics';
  const cached = getCached<{ storeViews: number; productPageViews: number; conversionRate: number }>(cacheKey);
  if (cached) return cached;

  try {
    const createRes = await fetch(`${BASE_URL}/v1/analyticsReportRequests`, {
      method: 'POST',
      headers: { ...buildHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify({
        data: {
          type: 'analyticsReportRequests',
          attributes: { accessType: 'ONGOING' },
          relationships: {
            app: { data: { type: 'apps', id: APP_ID } },
          },
        },
      }),
    });

    if (!createRes.ok) {
      return { storeViews: 0, productPageViews: 0, conversionRate: 0 };
    }

    return { storeViews: 0, productPageViews: 0, conversionRate: 0 };
  } catch {
    return { storeViews: 0, productPageViews: 0, conversionRate: 0 };
  }
}
