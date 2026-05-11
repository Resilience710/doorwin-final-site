/**
 * Google Analytics 4 Data API client
 *
 * Site trafiği verilerini çekmek için (pageviews, users, sessions, kaynaklar, cihazlar).
 * Kimlik doğrulama iki şekilde çalışır:
 * 1. Servis hesabı
 * 2. OAuth 2.0 refresh token (kendi Google hesabınız)
 */

import { google } from 'googleapis';
import { getCached, setCache } from '@/lib/cache/analyticsCache';
import { serverEnv } from '@/lib/env';
import { getGoogleWebsiteAuthClient, isGoogleWebsiteAuthConfigured } from '@/lib/api/googleWebsiteAuth';

if (typeof window !== 'undefined') {
  throw new Error('googleAnalytics.ts sadece server-side kullanılmalı');
}

const PROPERTY_ID = serverEnv.ga4PropertyId;
const GA4_SCOPES = ['https://www.googleapis.com/auth/analytics.readonly'];

export function isConfigured(): boolean {
  return !!(PROPERTY_ID && isGoogleWebsiteAuthConfigured());
}

function getClient() {
  const auth = getGoogleWebsiteAuthClient(GA4_SCOPES);
  if (!auth) {
    throw new Error('Google Analytics auth yapılandırılmamış');
  }

  return google.analyticsdata({ version: 'v1beta', auth });
}

// ─── Types ────────────────────────────────────────────────────────

export interface SiteAnalyticsData {
  totals: {
    users: number;
    newUsers: number;
    sessions: number;
    pageviews: number;
    avgSessionDuration: number; // saniye
    bounceRate: number; // yüzde (0-1)
  };
  daily: Array<{
    date: string;
    users: number;
    sessions: number;
    pageviews: number;
  }>;
  topPages: Array<{ path: string; views: number; avgDuration: number }>;
  topCountries: Array<{ country: string; users: number; percentage: number }>;
  topSources: Array<{ source: string; users: number; percentage: number }>;
  devices: Array<{ device: string; users: number; percentage: number }>;
}

// ─── Helpers ──────────────────────────────────────────────────────

function formatDate(d: Date): string {
  return d.toISOString().split('T')[0];
}

interface AnalyticsRow {
  dimensionValues?: Array<{ value?: string | null }>;
  metricValues?: Array<{ value?: string | null }>;
}

interface AnalyticsResponse {
  rows?: AnalyticsRow[];
}

async function runReport(
  property: string,
  requestBody: Record<string, unknown>,
): Promise<AnalyticsResponse> {
  const analytics = getClient();
  const res = await analytics.properties.runReport({
    property,
    requestBody,
  });

  return (res.data ?? {}) as AnalyticsResponse;
}

// ─── Ana fonksiyon ────────────────────────────────────────────────

export async function fetchSiteAnalytics(days = 30): Promise<SiteAnalyticsData | null> {
  if (!isConfigured()) return null;

  const cacheKey = `ga4_${days}`;
  const cached = getCached<SiteAnalyticsData>(cacheKey);
  if (cached) return cached;

  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const property = `properties/${PROPERTY_ID}`;
  const dateRange = { startDate: formatDate(startDate), endDate: formatDate(endDate) };

  try {
    const [totals, daily, pages, countries, sources, devices] = await Promise.all([
      // 1) Toplamlar
      runReport(property, {
        dateRanges: [dateRange],
        metrics: [
          { name: 'totalUsers' }, { name: 'newUsers' }, { name: 'sessions' },
          { name: 'screenPageViews' }, { name: 'averageSessionDuration' }, { name: 'bounceRate' },
        ],
      }),
      // 2) Günlük trend
      runReport(property, {
        dateRanges: [dateRange],
        dimensions: [{ name: 'date' }],
        metrics: [{ name: 'totalUsers' }, { name: 'sessions' }, { name: 'screenPageViews' }],
        orderBys: [{ dimension: { dimensionName: 'date' } }],
      }),
      // 3) En çok ziyaret edilen sayfalar
      runReport(property, {
        dateRanges: [dateRange],
        dimensions: [{ name: 'pagePath' }],
        metrics: [{ name: 'screenPageViews' }, { name: 'averageSessionDuration' }],
        orderBys: [{ metric: { metricName: 'screenPageViews' }, desc: true }],
        limit: 15,
      }),
      // 4) Ülkeler
      runReport(property, {
        dateRanges: [dateRange],
        dimensions: [{ name: 'country' }],
        metrics: [{ name: 'totalUsers' }],
        orderBys: [{ metric: { metricName: 'totalUsers' }, desc: true }],
        limit: 15,
      }),
      // 5) Trafik kaynakları
      runReport(property, {
        dateRanges: [dateRange],
        dimensions: [{ name: 'sessionSource' }],
        metrics: [{ name: 'totalUsers' }],
        orderBys: [{ metric: { metricName: 'totalUsers' }, desc: true }],
        limit: 10,
      }),
      // 6) Cihazlar
      runReport(property, {
        dateRanges: [dateRange],
        dimensions: [{ name: 'deviceCategory' }],
        metrics: [{ name: 'totalUsers' }],
      }),
    ]);

    const t = totals.rows?.[0]?.metricValues ?? [];
    const getMetric = (idx: number) => parseFloat(t[idx]?.value ?? '0') || 0;

    const countryRows = countries.rows ?? [];
    const countryTotal = countryRows.reduce((s, r) => s + (parseInt(r.metricValues?.[0]?.value ?? '0') || 0), 0);

    const sourceRows = sources.rows ?? [];
    const sourceTotal = sourceRows.reduce((s, r) => s + (parseInt(r.metricValues?.[0]?.value ?? '0') || 0), 0);

    const deviceRows = devices.rows ?? [];
    const deviceTotal = deviceRows.reduce((s, r) => s + (parseInt(r.metricValues?.[0]?.value ?? '0') || 0), 0);

    const result: SiteAnalyticsData = {
      totals: {
        users: getMetric(0),
        newUsers: getMetric(1),
        sessions: getMetric(2),
        pageviews: getMetric(3),
        avgSessionDuration: getMetric(4),
        bounceRate: getMetric(5),
      },
      daily: (daily.rows ?? []).map((row) => {
        const rawDate = row.dimensionValues?.[0]?.value ?? ''; // "20260415"
        const isoDate = rawDate.length === 8
          ? `${rawDate.slice(0, 4)}-${rawDate.slice(4, 6)}-${rawDate.slice(6, 8)}`
          : rawDate;
        return {
          date: isoDate,
          users: parseInt(row.metricValues?.[0]?.value ?? '0') || 0,
          sessions: parseInt(row.metricValues?.[1]?.value ?? '0') || 0,
          pageviews: parseInt(row.metricValues?.[2]?.value ?? '0') || 0,
        };
      }),
      topPages: (pages.rows ?? []).map((row) => ({
        path: row.dimensionValues?.[0]?.value ?? '/',
        views: parseInt(row.metricValues?.[0]?.value ?? '0') || 0,
        avgDuration: parseFloat(row.metricValues?.[1]?.value ?? '0') || 0,
      })),
      topCountries: countryRows.map((row) => {
        const users = parseInt(row.metricValues?.[0]?.value ?? '0') || 0;
        return {
          country: row.dimensionValues?.[0]?.value ?? '',
          users,
          percentage: countryTotal > 0 ? parseFloat(((users / countryTotal) * 100).toFixed(1)) : 0,
        };
      }),
      topSources: sourceRows.map((row) => {
        const users = parseInt(row.metricValues?.[0]?.value ?? '0') || 0;
        return {
          source: row.dimensionValues?.[0]?.value ?? '(direct)',
          users,
          percentage: sourceTotal > 0 ? parseFloat(((users / sourceTotal) * 100).toFixed(1)) : 0,
        };
      }),
      devices: deviceRows.map((row) => {
        const users = parseInt(row.metricValues?.[0]?.value ?? '0') || 0;
        return {
          device: row.dimensionValues?.[0]?.value ?? 'unknown',
          users,
          percentage: deviceTotal > 0 ? parseFloat(((users / deviceTotal) * 100).toFixed(1)) : 0,
        };
      }),
    };

    setCache(cacheKey, result, 900); // 15 dakika
    return result;
  } catch (err) {
    console.error('[GA4] fetchSiteAnalytics failed:', err instanceof Error ? err.message : err);
    return null;
  }
}
