import { NextRequest, NextResponse } from "next/server";
import { serverEnv } from "@/lib/env";
import { runFullSync } from "@/lib/sync/syncWorker";

/**
 * Vercel Cron endpoint — runs every hour.
 *
 * To set up:
 * 1. Add to vercel.json:
 *    { "crons": [{ "path": "/api/cron/sync", "schedule": "0 * * * *" }] }
 *
 * 2. Set CRON_SECRET in Vercel Environment Variables
 *    (Vercel automatically sends this as Authorization header)
 */

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(request: NextRequest) {
  // Verify cron secret (Vercel sends it automatically)
  const authHeader = request.headers.get("authorization");
  const cronSecret = serverEnv.cronSecret;

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const result = await runFullSync();

  return NextResponse.json(result, {
    status: result.status === "completed" ? 200 : 500,
  });
}
