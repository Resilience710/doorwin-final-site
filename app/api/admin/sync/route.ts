import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/admin-auth";
import { runFullSync, getSyncHistory, getSyncStatus } from "@/lib/sync/syncWorker";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";
import { flushCache } from "@/lib/cache/analyticsCache";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * POST /api/admin/sync           — Trigger a full data sync
 * POST /api/admin/sync?force=1   — Purge snapshots + cache, then resync
 * GET  /api/admin/sync           — Get status + history
 */
export async function POST(request: NextRequest) {
  const authError = await requireAuth(request);
  if (authError) return authError;

  const { searchParams } = new URL(request.url);
  const force = searchParams.get("force") === "1";

  // Force mode: wipe old snapshots and cache so stale data cannot leak through
  if (force) {
    flushCache();
    if (isSupabaseConfigured()) {
      const supabase = getSupabase();
      await supabase.from("analytics_snapshots").delete().neq("id", 0);
    }
  }

  const result = await runFullSync();
  return NextResponse.json(result, {
    status: result.status === "completed" ? 200 : 500,
  });
}

export async function GET(request: NextRequest) {
  const authError = await requireAuth(request);
  if (authError) return authError;

  const [status, history] = await Promise.all([
    getSyncStatus(),
    getSyncHistory(10),
  ]);

  return NextResponse.json({ status, history });
}
