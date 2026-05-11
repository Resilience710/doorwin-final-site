import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/admin-auth";
import { getAnalyticsFromSupabase } from "@/lib/sync/syncWorker";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const authError = await requireAuth(request);
  if (authError) return authError;

  try {
    const data = (await getAnalyticsFromSupabase()) as Record<string, unknown>;
    return NextResponse.json({ success: true, data: data.conversion ?? data });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
