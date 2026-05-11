/**
 * Google Search Console API client
 *
 * Organik arama trafiği verilerini çekmek için:
 * - Arama sorguları (queries) — hangi kelimelerle bulunuyor
 * - Sayfalar — hangi sayfalar arama sonuçlarında çıkıyor
 * - Ülkeler, cihazlar
 * - Tıklama, gösterim, CTR, sıralama pozisyonu
 *
 * Gerekli yapılandırma:
 * 1. search.google.com/search-console → Ayarlar → Kullanıcılar ve İzinler
 * 2. Servis hesabını ekle: doorwin-analytics@doorwinapi.iam.gserviceaccount.com
 * 3. Yetki: "Tam" (Full) veya "Kısıtlanmış" (Restricted)
 * 4. Site URL'sini .env.local'a ekle (ör: https://doorwin.app/ veya sc-domain:doorwin.app)
 */

import { google } from 'googleapis';
import { getCached, setCache } from '@/lib/cache/analyticsCache';
import { serverEnv } from '@/lib/env';
import { getGoogleWebsiteAuthClient, isGoogleWebsiteAuthConfigured } from '@/lib/api/googleWebsiteAuth';

if (typeof window !== 'undefined') {
  throw new Error('googleSearchConsole.ts sadece server-side kullanılmalı');
}

const SITE_URL = serverEnv.gscSiteUrl;
const GSC_SCOPES = [
  'https://www.googleapis.com/auth/webmasters.readonly',
  'https://www.googleapis.com/auth/webmasters',
];

export function isConfigured(): boolean {
  return !!(SITE_URL && isGoogleWebsiteAuthConfigured());
}

function getAuthClient() {
  const auth = getGoogleWebsiteAuthClient(GSC_SCOPES);
  if (!auth) {
    throw new Error('Search Console auth yapılandırılmamış');
  }
  return auth;
}

// ─── Types ────────────────────────────────────────────────────────

export interface SearchConsoleData {
  totals: {
    clicks: number;
    impressions: number;
    ctr: number; // 0-1
    position: number; // ortalama pozisyon
  };
  daily: Array<{
    date: string;
    clicks: number;
    impressions: number;
    ctr: number;
    position: number;
  }>;
  topQueries: Array<{
    query: string;
    clicks: number;
    impressions: number;
    ctr: number;
    position: number;
  }>;
  topPages: Array<{
    page: string;
    clicks: number;
    impressions: number;
    ctr: number;
    position: number;
  }>;
  topCountries: Array<{
    country: string;
    clicks: number;
    impressions: number;
  }>;
  devices: Array<{
    device: string;
    clicks: number;
    impressions: number;
  }>;
}

// ─── Helpers ──────────────────────────────────────────────────────

function formatDate(d: Date): string {
  return d.toISOString().split('T')[0];
}

interface SCRow {
  keys?: string[];
  clicks?: number;
  impressions?: number;
  ctr?: number;
  position?: number;
}

async function queryGSC(dimensions: string[], startDate: string, endDate: string, rowLimit = 25): Promise<SCRow[]> {
  const webmasters = google.webmasters({ version: 'v3', auth: getAuthClient() });

  const res = await webmasters.searchanalytics.query({
    siteUrl: SITE_URL,
    requestBody: {
      startDate,
      endDate,
      dimensions,
      rowLimit,
    },
  });

  return (res.data.rows ?? []) as SCRow[];
}

// ─── Ana fonksiyon ────────────────────────────────────────────────

export async function fetchSearchConsoleData(days = 30): Promise<SearchConsoleData | null> {
  if (!isConfigured()) return null;

  const cacheKey = `gsc_${days}`;
  const cached = getCached<SearchConsoleData>(cacheKey);
  if (cached) return cached;

  // GSC 2-3 gün gecikmeli, bu yüzden bugünden 3 gün öncesini endDate yap
  const endDate = new Date();
  endDate.setDate(endDate.getDate() - 3);
  const startDate = new Date(endDate);
  startDate.setDate(startDate.getDate() - days);

  const startStr = formatDate(startDate);
  const endStr = formatDate(endDate);

  try {
    const [totalsRows, dailyRows, queryRows, pageRows, countryRows, deviceRows] = await Promise.all([
      queryGSC([], startStr, endStr, 1),
      queryGSC(['date'], startStr, endStr, 1000),
      queryGSC(['query'], startStr, endStr, 30),
      queryGSC(['page'], startStr, endStr, 30),
      queryGSC(['country'], startStr, endStr, 15),
      queryGSC(['device'], startStr, endStr, 5),
    ]);

    const totalsRow = totalsRows[0] ?? {};
    const result: SearchConsoleData = {
      totals: {
        clicks: totalsRow.clicks ?? 0,
        impressions: totalsRow.impressions ?? 0,
        ctr: totalsRow.ctr ?? 0,
        position: totalsRow.position ?? 0,
      },
      daily: dailyRows.map((row) => ({
        date: row.keys?.[0] ?? '',
        clicks: row.clicks ?? 0,
        impressions: row.impressions ?? 0,
        ctr: row.ctr ?? 0,
        position: row.position ?? 0,
      })),
      topQueries: queryRows.map((row) => ({
        query: row.keys?.[0] ?? '',
        clicks: row.clicks ?? 0,
        impressions: row.impressions ?? 0,
        ctr: row.ctr ?? 0,
        position: row.position ?? 0,
      })),
      topPages: pageRows.map((row) => ({
        page: row.keys?.[0] ?? '',
        clicks: row.clicks ?? 0,
        impressions: row.impressions ?? 0,
        ctr: row.ctr ?? 0,
        position: row.position ?? 0,
      })),
      topCountries: countryRows.map((row) => ({
        country: row.keys?.[0] ?? '',
        clicks: row.clicks ?? 0,
        impressions: row.impressions ?? 0,
      })),
      devices: deviceRows.map((row) => ({
        device: row.keys?.[0] ?? 'unknown',
        clicks: row.clicks ?? 0,
        impressions: row.impressions ?? 0,
      })),
    };

    setCache(cacheKey, result, 1800); // 30 dakika
    return result;
  } catch (err) {
    console.error('[GSC] fetchSearchConsoleData failed:', err instanceof Error ? err.message : err);
    return null;
  }
}
