/**
 * Notification preference storage (per-user).
 *
 * GET    → Load settings for the authenticated admin user
 * PUT    → Save full settings object
 *
 * Settings are stored in Supabase (`admin_notification_settings` table).
 */

import { NextRequest, NextResponse } from "next/server";
import { authenticateAdmin, requireAuth } from "@/lib/admin-auth";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const authError = await requireAuth(request);
  if (authError) return authError;

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ success: true, settings: null });
  }

  const user = await authenticateAdmin(request);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = getSupabase();
  const { data } = await supabase
    .from("admin_notification_settings")
    .select("settings, email_enabled, email_address")
    .eq("user_id", user.id)
    .maybeSingle();

  return NextResponse.json({
    success: true,
    settings: data?.settings ?? null,
    email_enabled: data?.email_enabled ?? false,
    email_address: data?.email_address ?? user.email,
  });
}

export async function PUT(request: NextRequest) {
  const authError = await requireAuth(request);
  if (authError) return authError;

  const user = await authenticateAdmin(request);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { settings, email_enabled, email_address } = body;

  if (!Array.isArray(settings)) {
    return NextResponse.json(
      { error: "settings must be an array" },
      { status: 400 }
    );
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      success: false,
      error: "Supabase not configured",
    }, { status: 500 });
  }

  const supabase = getSupabase();
  const { error } = await supabase.from("admin_notification_settings").upsert(
    {
      user_id: user.id,
      settings,
      email_enabled: !!email_enabled,
      email_address: email_address || user.email,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id" }
  );

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
