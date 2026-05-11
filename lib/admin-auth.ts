import { NextRequest, NextResponse } from "next/server";
import { getSupabase, isSupabaseConfigured } from "./supabase";

/**
 * Admin authentication via Supabase Auth.
 *
 * Flow:
 *   1. Admin logs in with email + password → POST /api/admin/auth
 *   2. Supabase returns an access_token (JWT)
 *   3. Frontend stores token, sends in `Authorization: Bearer <token>` header
 *   4. requireAuth() verifies token via supabase.auth.getUser()
 *
 * Creating admin users:
 *   - First admin: Supabase Dashboard → Authentication → Users → Add user
 *   - Subsequent admins: POST /api/admin/users (must be authenticated)
 */

/**
 * Extract and verify admin session from request.
 * Returns user info if valid, null otherwise.
 */
export async function authenticateAdmin(
  request: NextRequest
): Promise<{ id: string; email: string } | null> {
  if (!isSupabaseConfigured()) return null;

  // Get token from Authorization header or cookie
  let token: string | null = null;
  const authHeader = request.headers.get("authorization");
  if (authHeader?.startsWith("Bearer ")) {
    token = authHeader.slice(7);
  } else {
    token = request.cookies.get("admin_token")?.value || null;
  }

  if (!token) return null;

  try {
    const supabase = getSupabase();
    const { data, error } = await supabase.auth.getUser(token);

    if (error || !data.user) return null;

    return {
      id: data.user.id,
      email: data.user.email || "",
    };
  } catch {
    return null;
  }
}

/**
 * Return 401 if not authenticated, null if authenticated.
 * Usage in API routes:
 *   const authError = await requireAuth(request);
 *   if (authError) return authError;
 */
export async function requireAuth(
  request: NextRequest
): Promise<NextResponse | null> {
  const user = await authenticateAdmin(request);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return null;
}

// ── Simple in-memory rate limiter ──

const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

export function rateLimit(
  ip: string,
  maxRequests = 10,
  windowSeconds = 60
): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);

  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + windowSeconds * 1000 });
    return true;
  }

  if (entry.count >= maxRequests) {
    return false;
  }

  entry.count++;
  return true;
}

export function rateLimitResponse(): NextResponse {
  return NextResponse.json(
    { error: "Too many requests. Try again later." },
    { status: 429 }
  );
}
