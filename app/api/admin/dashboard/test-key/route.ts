/**
 * Key rotation test endpoint
 *
 * GET  /api/admin/dashboard/test-key         — Shows current key status (AUTH REQUIRED)
 * POST /api/admin/dashboard/test-key         — Tests current active key
 * POST /api/admin/dashboard/test-key?next=1  — Tests staged next key
 *
 * SECURITY: Never exposes private keys. Only returns key IDs and test results.
 * All methods require admin authentication.
 */

import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/admin-auth";
import { getKeyStatus, testKeySet, testNextKey } from "@/lib/api/appStoreConnect";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const authError = await requireAuth(request);
  if (authError) return authError;

  const status = getKeyStatus();

  // Only expose minimal configuration flag — no key IDs or issuer IDs
  return NextResponse.json({
    success: true,
    data: {
      configured: status.configured,
      hasActiveKey: !!status.active,
      hasStagedKey: !!status.staged,
      hasAppId: !!status.appId,
    },
  });
}

export async function POST(request: NextRequest) {
  const authError = await requireAuth(request);
  if (authError) return authError;

  const { searchParams } = new URL(request.url);
  const testNext = searchParams.get("next") === "1";

  if (testNext) {
    const result = await testNextKey();
    return NextResponse.json({
      success: result.success,
      target: "next-key",
      message: result.success
        ? "Staged key is valid. You can now promote it to the active key."
        : `Staged key test failed: ${result.error}`,
    });
  }

  const result = await testKeySet();
  return NextResponse.json({
    success: result.success,
    target: "active-key",
    message: result.success
      ? "Active key is working correctly."
      : `Active key test failed: ${result.error}`,
  });
}
