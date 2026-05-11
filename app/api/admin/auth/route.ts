import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { rateLimit, rateLimitResponse } from "@/lib/admin-auth";
import { publicEnv, serverEnv } from "@/lib/env";

/**
 * Admin login via Supabase Auth.
 *
 * Body: { email: string, password: string }
 * Returns: { success: true, token: <access_token>, user: { id, email } }
 *
 * Rate limit: 5 attempts per minute per IP.
 */
export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for") || "unknown";
  if (!rateLimit(ip, 5, 60)) return rateLimitResponse();

  const SUPABASE_URL = publicEnv.supabaseUrl;
  const SUPABASE_ANON_KEY =
    publicEnv.supabaseAnonKey ||
    serverEnv.supabaseServiceRoleKey ||
    "";

  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    return NextResponse.json(
      { error: "Supabase not configured" },
      { status: 500 }
    );
  }

  try {
    const body = await request.json();
    const { email, password, username } = body;

    // Support legacy `username` field for backwards compat — treat as email
    const loginEmail = email || username;

    if (!loginEmail || !password) {
      return NextResponse.json(
        { error: "Email and password required" },
        { status: 400 }
      );
    }

    // Use anon client for password sign-in
    const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: { persistSession: false },
    });

    const { data, error } = await supabase.auth.signInWithPassword({
      email: loginEmail,
      password,
    });

    if (error || !data.session) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    const response = NextResponse.json({
      success: true,
      token: data.session.access_token,
      user: { id: data.user.id, email: data.user.email },
    });

    response.cookies.set("admin_token", data.session.access_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: data.session.expires_in,
      path: "/",
    });

    return response;
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
