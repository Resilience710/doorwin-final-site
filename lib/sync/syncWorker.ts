/**
 * Sync Worker — Background data synchronization
 *
 * Pulls data from App Store Connect + Google Play APIs,
 * then writes normalized results to Supabase.
 *
 * This runs on-demand via /api/admin/sync or via Vercel Cron.
 * Dashboard reads from Supabase — never hitting external APIs directly
 * (except on cold start, when lazy bootstrap runs one full sync).
 *
 * Flow:
 *   App Store API ──┐
 *                    ├──► unifiedAnalytics ──► Supabase tables
 *   Google Play API ─┘
 *
 *   Dashboard ◄── Supabase (fast reads, no API latency)
 */

import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";
import { getAnalyticsData } from "@/lib/api/unifiedAnalytics";
import { flushCache, invalidateCache } from "@/lib/cache/analyticsCache";

export type SyncResult = {
  status: "completed" | "failed";
  syncType: string;
  recordsSynced: number;
  durationMs: number;
  error?: string;
};

// Track in-flight sync to prevent duplicate concurrent runs
let inflightSync: Promise<SyncResult> | null = null;

/**
 * Full sync — downloads, revenue, reviews, full snapshot.
 * Deduplicates concurrent calls (only one runs at a time).
 */
export async function runFullSync(days = 365): Promise<SyncResult> {
  if (inflightSync) return inflightSync;

  inflightSync = performSync(days).finally(() => {
    inflightSync = null;
  });
  return inflightSync;
}

async function performSync(days: number): Promise<SyncResult> {
  const startTime = Date.now();

  if (!isSupabaseConfigured()) {
    return {
      status: "failed",
      syncType: "full",
      recordsSynced: 0,
      durationMs: 0,
      error: "Supabase not configured (NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY missing)",
    };
  }

  const supabase = getSupabase();

  // Log sync start
  await supabase
    .from("sync_log")
    .insert({ sync_type: "full", status: "started" })
    .throwOnError();

  try {
    // 1. Pull fresh data from APIs.
    // Sync is expected to bypass intermediate disk/memory caches so the
    // snapshot reflects any manual source fixes immediately.
    flushCache();
    invalidateCache(`unified_analytics_v2_${days}`);
    invalidateCache(`unified_analytics_v3_${days}`);
    invalidateCache(`unified_analytics_v4_${days}`);
    invalidateCache(`unified_analytics_v4_90`);
    invalidateCache(`unified_analytics_v3_90`);
    invalidateCache(`unified_analytics_v2_90`);
    const data = await getAnalyticsData(days);

    let totalRecords = 0;

    // 2. Upsert daily downloads
    if (data.downloads.daily.length > 0) {
      const downloadRows = data.downloads.daily.map((d) => ({
        date: d.date,
        ios: d.ios,
        android: d.android,
        total: d.total,
        synced_at: new Date().toISOString(),
      }));

      const { error: dlErr } = await supabase
        .from("daily_downloads")
        .upsert(downloadRows, { onConflict: "date" });

      if (dlErr) throw new Error(`Downloads sync failed: ${dlErr.message}`);
      totalRecords += downloadRows.length;
    }

    // 3. Upsert daily revenue
    if (data.revenue.daily.length > 0) {
      const revenueRows = data.revenue.daily.map((d) => ({
        date: d.date,
        ios_revenue: d.ios,
        android_revenue: d.android,
        total_revenue: d.revenue,
        currency: "TRY",
        synced_at: new Date().toISOString(),
      }));

      const { error: revErr } = await supabase
        .from("daily_revenue")
        .upsert(revenueRows, { onConflict: "date" });

      if (revErr) throw new Error(`Revenue sync failed: ${revErr.message}`);
      totalRecords += revenueRows.length;
    }

    // 4. Upsert reviews
    if (data.reviews.recentReviews.length > 0) {
      const reviewRows = data.reviews.recentReviews.map((r) => ({
        platform: r.platform || "unknown",
        review_id: r.id || `${r.platform}_${r.date}_${r.rating}`,
        rating: r.rating,
        title: r.title || "",
        body: r.body || "",
        author: r.author || "",
        date: r.date,
        country: r.country || "",
        synced_at: new Date().toISOString(),
      }));

      const { error: revErr } = await supabase
        .from("reviews")
        .upsert(reviewRows, { onConflict: "platform,review_id", ignoreDuplicates: true });

      if (revErr) throw new Error(`Reviews sync failed: ${revErr.message}`);
      totalRecords += reviewRows.length;
    }

    // 5. Store full analytics snapshot (for quick dashboard load)
    // Tag with schema version so we can reject old incompatible snapshots.
    // v4: Android revenue CSV parser fix + full year fetch
    // v5: Hybrid revenue (earnings + sales-estimate) + DataFreshness payload
    // v7: Manual Android download overrides + revenue backfill
    // v8: Freshness metadata derived from final Android daily rows
    // v9: Manual Android overrides always win over zero-value CSV rows
    // v10: Android installs switched from installEvents to Daily User Installs
    // v11: Android all-time verified total override propagated through fresh snapshots
    const snapshotData = {
      ...data,
      _schemaVersion: 11,
      _periodDays: days,
    } as unknown as Record<string, unknown>;

    const { error: snapErr } = await supabase.from("analytics_snapshots").insert({
      snapshot_type: "full",
      data: snapshotData,
      period_days: days,
      synced_at: new Date().toISOString(),
      expires_at: new Date(Date.now() + 60 * 60 * 1000).toISOString(), // 1 hour
    });

    if (snapErr) throw new Error(`Snapshot save failed: ${snapErr.message}`);
    totalRecords += 1;

    const durationMs = Date.now() - startTime;

    // Log success
    await supabase.from("sync_log").insert({
      sync_type: "full",
      status: "completed",
      records_synced: totalRecords,
      duration_ms: durationMs,
      completed_at: new Date().toISOString(),
    });

    return {
      status: "completed",
      syncType: "full",
      recordsSynced: totalRecords,
      durationMs,
    };
  } catch (error) {
    const durationMs = Date.now() - startTime;
    const errorMsg = error instanceof Error ? error.message : "Unknown sync error";

    // Log failure
    await supabase.from("sync_log").insert({
      sync_type: "full",
      status: "failed",
      duration_ms: durationMs,
      error_message: errorMsg,
      completed_at: new Date().toISOString(),
    });

    console.error("[syncWorker] Full sync failed:", errorMsg);

    return {
      status: "failed",
      syncType: "full",
      recordsSynced: 0,
      durationMs,
      error: errorMsg,
    };
  }
}

/**
 * Get latest analytics from Supabase. If no fresh snapshot exists,
 * this runs a full sync inline (cold-start bootstrap) so subsequent
 * calls are fast. Stale snapshots trigger a background refresh.
 *
 * Resilience: if the inline sync fails (e.g., upstream API outage,
 * corrupt cache, rate limit), we fall back to:
 *   1) the most recent snapshot in Supabase, even if stale/old-schema
 *   2) a live API fetch
 *   3) an empty AnalyticsData shell — so the route never 500s
 */
export async function getAnalyticsFromSupabase(days = 365) {
  if (!isSupabaseConfigured()) {
    return safeLiveFetch(days);
  }

  const supabase = getSupabase();

  // Try to get the most recent snapshot (any age)
  const { data: snapshot } = await supabase
    .from("analytics_snapshots")
    .select("data, synced_at, expires_at")
    .eq("snapshot_type", "full")
    .order("synced_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const now = Date.now();
  const expiresAt = snapshot?.expires_at ? new Date(snapshot.expires_at).getTime() : 0;
  const isFresh = snapshot && expiresAt > now;
  const snapshotSchema = (snapshot?.data as { _schemaVersion?: number } | null)?._schemaVersion ?? 0;
  const snapshotDays = (snapshot?.data as { _periodDays?: number } | null)?._periodDays ?? 0;
  // Require schema v11+ — earlier snapshots may not carry the verified Android all-time override.
  const isValidSchema = snapshotSchema >= 11 && snapshotDays >= 180;

  if (isFresh && isValidSchema && snapshot?.data) {
    return snapshot.data;
  }

  // Snapshot is stale, empty, or wrong version → run sync
  if (!snapshot?.data || !isValidSchema) {
    // Eski şema snapshot'ları varsa önce temizle (cache'in yenisini yemesi için)
    if (snapshot?.data && !isValidSchema) {
      await supabase.from("analytics_snapshots").delete().neq("id", 0);
    }
    const result = await runFullSync(days);
    if (result.status === "completed") {
      // Re-read the newly created snapshot
      const { data: fresh } = await supabase
        .from("analytics_snapshots")
        .select("data, synced_at, expires_at")
        .eq("snapshot_type", "full")
        .order("synced_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      const freshSchema = (fresh?.data as { _schemaVersion?: number } | null)?._schemaVersion ?? 0;
      const freshDays = (fresh?.data as { _periodDays?: number } | null)?._periodDays ?? 0;
      if (fresh?.data && freshSchema >= 11 && freshDays >= 180) {
        return fresh.data;
      }
    }

    // The sync path did not yield a usable fresh snapshot in this runtime.
    // Before falling all the way back to an invalid snapshot, try a direct
    // live fetch so the dashboard can still reflect current values.
    const liveData = await safeLiveFetch(days);
    if (liveData.downloads.daily.length > 0 || liveData.revenue.daily.length > 0) {
      return liveData;
    }

    // Sync failed (or returned no usable data) — degrade gracefully
    console.error(
      "[syncWorker] Sync did not produce usable data; falling back.",
      result.error ?? "no error message"
    );

    // 1) Try the previous snapshot we saw at the top of this call (if any)
    if (snapshot?.data) return snapshot.data;

    // 2) Try a live API fetch, swallowing any errors
    return safeLiveFetch(days);
  }

  // Stale snapshot → serve it immediately, refresh in background
  void runFullSync(days);
  return snapshot.data;
}

/**
 * Fetch from live APIs without ever throwing.
 * Returns an empty AnalyticsData shell on failure so callers can render
 * an "empty" dashboard instead of crashing with a 500.
 */
async function safeLiveFetch(days: number) {
  try {
    return await getAnalyticsData(days);
  } catch (err) {
    console.error("[syncWorker] Live API fetch failed:", err);
    return buildEmptyAnalyticsData();
  }
}

function buildEmptyAnalyticsData() {
  return {
    downloads: {
      total: 0, today: 0, thisWeek: 0, thisMonth: 0,
      daily: [], byCountry: [], byPlatform: { ios: 0, android: 0 },
      previousPeriod: { today: 0, thisWeek: 0, thisMonth: 0 },
    },
    revenue: {
      totalRevenue: 0, todayRevenue: 0, monthlyRevenue: 0,
      daily: [], monthly: [], byCountry: [],
      bySource: [{ source: "Ücretli Uygulama İndirme", revenue: 0, percentage: 100 }],
      currency: { usd: 0, try: 0 },
      previousPeriod: { todayRevenue: 0, monthlyRevenue: 0 },
      arpu: 0, monthlyGrowthRate: 0,
    },
    reviews: {
      averageRating: 0, totalReviews: 0,
      ratingDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
      recentReviews: [], ratingTrend: [],
      previousPeriod: { averageRating: 0 },
    },
    conversion: {
      storeViews: 0, productPageViews: 0, downloads: 0,
      conversionRate: 0, conversionTrend: [], trafficSources: [], byCountry: [],
      byPlatform: {
        ios: { conversionRate: 0, storeViews: 0, downloads: 0 },
        android: { conversionRate: 0, storeViews: 0, downloads: 0 },
      },
    },
    growth: {
      cumulativeDownloads: [], weekOverWeek: 0, monthOverMonth: 0,
      milestones: [], projection: [], weeklyGrowthTrend: [], monthlyGrowthTrend: [],
    },
  };
}

/**
 * Get sync history from Supabase.
 */
export async function getSyncHistory(limit = 20) {
  if (!isSupabaseConfigured()) return [];

  const supabase = getSupabase();
  const { data } = await supabase
    .from("sync_log")
    .select("*")
    .order("started_at", { ascending: false })
    .limit(limit);

  return data || [];
}

/**
 * Get current sync status — for admin UI badge.
 */
export async function getSyncStatus(): Promise<{
  lastSync: string | null;
  lastStatus: string | null;
  snapshotAge: number | null;
  snapshotFresh: boolean;
  inflight: boolean;
}> {
  if (!isSupabaseConfigured()) {
    return { lastSync: null, lastStatus: null, snapshotAge: null, snapshotFresh: false, inflight: !!inflightSync };
  }

  const supabase = getSupabase();

  const [{ data: lastLog }, { data: lastSnapshot }] = await Promise.all([
    supabase
      .from("sync_log")
      .select("started_at, status")
      .order("started_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("analytics_snapshots")
      .select("synced_at, expires_at")
      .eq("snapshot_type", "full")
      .order("synced_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  const snapshotAge = lastSnapshot?.synced_at
    ? Date.now() - new Date(lastSnapshot.synced_at).getTime()
    : null;

  const snapshotFresh = lastSnapshot?.expires_at
    ? new Date(lastSnapshot.expires_at).getTime() > Date.now()
    : false;

  return {
    lastSync: lastLog?.started_at ?? null,
    lastStatus: lastLog?.status ?? null,
    snapshotAge,
    snapshotFresh,
    inflight: !!inflightSync,
  };
}
