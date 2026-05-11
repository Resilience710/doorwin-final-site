import { NextRequest, NextResponse } from "next/server";
import { authenticateAdmin, requireAuth } from "@/lib/admin-auth";
import { getAnalyticsFromSupabase } from "@/lib/sync/syncWorker";
import { buildNotifications } from "@/lib/api/unifiedAnalytics";
import { publicEnv } from "@/lib/env";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";
import { sendNotificationEmail, wrapEmailHtml } from "@/lib/notifications/emailNotifier";
import type { AnalyticsData, Notification } from "@/types/analytics";

export const dynamic = "force-dynamic";

type SettingsRow = {
  settings: { type: string; enabled: boolean }[] | null;
  email_enabled: boolean;
  email_address: string | null;
};

export async function GET(request: NextRequest) {
  const authError = await requireAuth(request);
  if (authError) return authError;

  try {
    const data = (await getAnalyticsFromSupabase()) as AnalyticsData;
    let notifications = buildNotifications(data);

    // Filter by user's notification preferences if stored
    const user = await authenticateAdmin(request);
    if (user && isSupabaseConfigured()) {
      const supabase = getSupabase();
      const { data: prefs } = await supabase
        .from("admin_notification_settings")
        .select("settings, email_enabled, email_address")
        .eq("user_id", user.id)
        .maybeSingle<SettingsRow>();

      if (prefs?.settings) {
        const disabledTypes = new Set(
          prefs.settings.filter((s) => !s.enabled).map((s) => s.type)
        );
        notifications = notifications.filter((n) => !disabledTypes.has(n.type));
      }

      // Send email for critical unread notifications if enabled
      if (prefs?.email_enabled && prefs.email_address) {
        const CRITICAL_TYPES = new Set(["BAD_REVIEW", "RATING_DROP", "ANOMALY"]);
        const critical = notifications.filter(
          (n) => CRITICAL_TYPES.has(n.type) && !n.isRead
        );
        if (critical.length > 0) {
          // Fire-and-forget — don't block response on email
          void sendCriticalEmail(prefs.email_address, critical);
        }
      }
    }

    return NextResponse.json({ success: true, data: notifications });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  const authError = await requireAuth(request);
  if (authError) return authError;

  try {
    const body = await request.json();
    return NextResponse.json({ success: true, data: body });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to update";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

async function sendCriticalEmail(to: string, notifications: Notification[]) {
  const items = notifications
    .slice(0, 10)
    .map(
      (n) =>
        `<li style="margin-bottom:12px"><strong>${n.title}</strong><br><span style="color:#6b7280;font-size:14px">${n.message}</span></li>`
    )
    .join("");

  const html = wrapEmailHtml(
    `${notifications.length} kritik bildirim`,
    `<p>Dashboard'unuzda dikkat edilmesi gereken yeni bildirimler var:</p><ul style="padding-left:20px">${items}</ul><p style="margin-top:20px"><a href="${publicEnv.siteUrl}/admin" style="display:inline-block;padding:10px 20px;background:#FF6B2C;color:#fff;text-decoration:none;border-radius:8px">Dashboard'u Aç</a></p>`
  );

  await sendNotificationEmail(to, `Doorwin: ${notifications.length} kritik bildirim`, html);
}
