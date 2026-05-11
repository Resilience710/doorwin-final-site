import { NextRequest, NextResponse } from "next/server";
import { authenticateAdmin } from "@/lib/admin-auth";

/**
 * GET /api/admin/auth/verify
 * Returns 200 with user info if session is valid, 401 otherwise.
 * Used by dashboard layout to verify cached session on page load.
 */
export async function GET(request: NextRequest) {
  const user = await authenticateAdmin(request);
  if (!user) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
  return NextResponse.json({ authenticated: true, user });
}

/**
 * POST /api/admin/auth/logout
 * Clears the admin_token cookie.
 */
export async function POST() {
  const response = NextResponse.json({ success: true });
  response.cookies.delete("admin_token");
  return response;
}
