/**
 * App Store Connect Analytics Reports — real data source
 *
 * Apple's async CSV report pipeline:
 *   1. POST /v1/analyticsReportRequests  → request ID
 *   2. GET  /v1/analyticsReportRequests/{id}/reports  → poll for READY
 *   3. GET  /v1/analyticsReports/{reportId}/instances → instance ID
 *   4. GET  /v1/analyticsReports/{reportId}/instances/{instanceId}/segments → CSV download URLs
 *   5. Download + parse CSV
 *
 * Reports are cached 24h (they only regenerate daily).
 * SECURITY: Server-side only.
 */

import jwt from "jsonwebtoken";
import { getCached, setCache } from "@/lib/cache/analyticsCache";
import { serverEnv } from "@/lib/env";

if (typeof window !== "undefined") {
  throw new Error("appStoreAnalyticsReports.ts is server-only");
}

const BASE_URL = "https://api.appstoreconnect.apple.com";
const APP_ID = serverEnv.appStoreAppId;

function loadKey() {
  return {
    issuerId: serverEnv.appStoreIssuerId,
    keyId: serverEnv.appStoreKeyId,
    privateKey: serverEnv.appStorePrivateKey,
  };
}

function isConfigured() {
  const { issuerId, keyId, privateKey } = loadKey();
  return !!(issuerId && keyId && privateKey && APP_ID);
}

function buildJWT(): string {
  const { issuerId, keyId, privateKey } = loadKey();
  return jwt.sign(
    {
      iss: issuerId,
      exp: Math.floor(Date.now() / 1000) + 1200,
      aud: "appstoreconnect-v1",
    },
    privateKey,
    { algorithm: "ES256", header: { alg: "ES256", kid: keyId, typ: "JWT" } }
  );
}

async function apiFetch(path: string): Promise<Response> {
  return fetch(`${BASE_URL}${path}`, {
    headers: { Authorization: `Bearer ${buildJWT()}` },
  });
}

// ─── CSV parser ─────────────────────────────────────────────

function parseCSV(text: string): Record<string, string>[] {
  const lines = text.trim().split(/\r?\n/);
  if (lines.length < 2) return [];
  const headers = lines[0].split("\t").map((h) => h.trim());
  return lines.slice(1).map((line) => {
    const values = line.split("\t");
    const obj: Record<string, string> = {};
    headers.forEach((h, i) => (obj[h] = (values[i] ?? "").trim()));
    return obj;
  });
}

// ─── Public API ─────────────────────────────────────────────

export type RealAnalyticsData = {
  storeViews: number;
  productPageViews: number;
  downloads: number;
  conversionRate: number;
  trafficSources: { source: string; count: number; percentage: number }[];
  dailyTrend: {
    date: string;
    storeViews: number;
    productPageViews: number;
    downloads: number;
    conversionRate: number;
  }[];
  _source: "apple-real" | "apple-empty";
};

/**
 * Fetch real analytics from App Store Connect.
 * Returns empty result if no report is ready yet (Apple generates daily).
 */
export async function fetchRealAnalytics(): Promise<RealAnalyticsData> {
  if (!isConfigured()) {
    return emptyResult("apple-empty");
  }

  const cacheKey = "asc_analytics_real_v1";
  const cached = getCached<RealAnalyticsData>(cacheKey);
  if (cached) return cached;

  try {
    // Step 1: Find or create a report request
    const listRes = await apiFetch(
      `/v1/analyticsReportRequests?filter[app]=${APP_ID}&filter[accessType]=ONGOING`
    );
    if (!listRes.ok) return emptyResult("apple-empty");

    const listData = (await listRes.json()) as {
      data?: { id: string }[];
    };

    let requestId = listData.data?.[0]?.id;
    if (!requestId) {
      // Create new ongoing report request
      const createRes = await fetch(`${BASE_URL}/v1/analyticsReportRequests`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${buildJWT()}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          data: {
            type: "analyticsReportRequests",
            attributes: { accessType: "ONGOING" },
            relationships: { app: { data: { type: "apps", id: APP_ID } } },
          },
        }),
      });
      if (!createRes.ok) return emptyResult("apple-empty");
      const created = (await createRes.json()) as { data?: { id: string } };
      requestId = created.data?.id;
    }

    if (!requestId) return emptyResult("apple-empty");

    // Step 2: Find App Store Engagement report
    const reportsRes = await apiFetch(
      `/v1/analyticsReportRequests/${requestId}/reports?filter[name]=App%20Store%20Engagement&limit=1`
    );
    if (!reportsRes.ok) return emptyResult("apple-empty");

    const reportsData = (await reportsRes.json()) as {
      data?: { id: string }[];
    };
    const reportId = reportsData.data?.[0]?.id;
    if (!reportId) return emptyResult("apple-empty");

    // Step 3: Get latest instance (daily granularity, last ~90 days)
    const instancesRes = await apiFetch(
      `/v1/analyticsReports/${reportId}/instances?filter[granularity]=DAILY&limit=90&sort=-processingDate`
    );
    if (!instancesRes.ok) return emptyResult("apple-empty");

    const instancesData = (await instancesRes.json()) as {
      data?: { id: string; attributes?: { processingDate?: string } }[];
    };

    const instances = instancesData.data ?? [];
    if (instances.length === 0) return emptyResult("apple-empty");

    // Step 4: For each instance, fetch segment CSV download URL
    let totalStoreViews = 0;
    let totalProductPageViews = 0;
    let totalDownloads = 0;
    const dailyTrend: RealAnalyticsData["dailyTrend"] = [];
    const sourceMap = new Map<string, number>();

    // Only process last 14 days to keep response time reasonable
    for (const inst of instances.slice(0, 14)) {
      const segRes = await apiFetch(
        `/v1/analyticsReports/${reportId}/instances/${inst.id}/segments`
      );
      if (!segRes.ok) continue;

      const segData = (await segRes.json()) as {
        data?: { attributes?: { url?: string } }[];
      };

      for (const seg of segData.data ?? []) {
        const url = seg.attributes?.url;
        if (!url) continue;

        const csvRes = await fetch(url);
        if (!csvRes.ok) continue;
        const csv = await csvRes.text();
        const rows = parseCSV(csv);

        let dayViews = 0;
        let dayPageViews = 0;
        let dayDownloads = 0;

        for (const row of rows) {
          const views = parseInt(row["Impressions"] || row["Counts"] || "0", 10) || 0;
          const pageViews = parseInt(row["Page Views"] || "0", 10) || 0;
          const downloads = parseInt(row["Installations"] || row["Units"] || "0", 10) || 0;
          const source = row["Source Type"] || row["Event"] || "Other";

          dayViews += views;
          dayPageViews += pageViews;
          dayDownloads += downloads;

          sourceMap.set(source, (sourceMap.get(source) || 0) + downloads);
        }

        totalStoreViews += dayViews;
        totalProductPageViews += dayPageViews;
        totalDownloads += dayDownloads;

        const date = inst.attributes?.processingDate ?? new Date().toISOString().split("T")[0];
        dailyTrend.push({
          date,
          storeViews: dayViews,
          productPageViews: dayPageViews,
          downloads: dayDownloads,
          conversionRate: dayViews > 0 ? parseFloat(((dayDownloads / dayViews) * 100).toFixed(2)) : 0,
        });
      }
    }

    const conversionRate =
      totalStoreViews > 0
        ? parseFloat(((totalDownloads / totalStoreViews) * 100).toFixed(2))
        : 0;

    const sourceTotal = Array.from(sourceMap.values()).reduce((s, v) => s + v, 0);
    const trafficSources = Array.from(sourceMap.entries())
      .map(([source, count]) => ({
        source,
        count,
        percentage: sourceTotal > 0 ? parseFloat(((count / sourceTotal) * 100).toFixed(1)) : 0,
      }))
      .sort((a, b) => b.count - a.count);

    const result: RealAnalyticsData = {
      storeViews: totalStoreViews,
      productPageViews: totalProductPageViews,
      downloads: totalDownloads,
      conversionRate,
      trafficSources,
      dailyTrend: dailyTrend.sort((a, b) => a.date.localeCompare(b.date)),
      _source: totalStoreViews > 0 ? "apple-real" : "apple-empty",
    };

    setCache(cacheKey, result, 86400); // 24h cache
    return result;
  } catch {
    return emptyResult("apple-empty");
  }
}

function emptyResult(source: "apple-empty"): RealAnalyticsData {
  return {
    storeViews: 0,
    productPageViews: 0,
    downloads: 0,
    conversionRate: 0,
    trafficSources: [],
    dailyTrend: [],
    _source: source,
  };
}
