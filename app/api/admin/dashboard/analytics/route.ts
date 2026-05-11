import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/admin-auth";
import { getAnalyticsFromSupabase } from "@/lib/sync/syncWorker";
import { buildKPICards, buildNotifications } from "@/lib/api/unifiedAnalytics";
import type { AnalyticsData } from "@/types/analytics";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const authError = await requireAuth(request);
  if (authError) return authError;

  try {
    const data = (await getAnalyticsFromSupabase()) as AnalyticsData;
    const kpiCards = buildKPICards(data);
    const notifications = buildNotifications(data);

    return NextResponse.json({
      success: true,
      data: { ...data, kpiCards, notifications },
      lastUpdated: new Date().toISOString(),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
