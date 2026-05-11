import { serverEnv } from "@/lib/env";

/**
 * Transactional email sender via Resend.
 *
 * Uses Resend's REST API directly (no SDK dependency) to keep bundle small.
 *
 * Required env:
 *   RESEND_API_KEY=re_xxxxxxxxxxxxxxxxx
 *   NOTIFICATION_EMAIL_FROM=analytics@doorwin.app   (optional)
 *
 * Get a key: https://resend.com/api-keys
 */

const RESEND_API = "https://api.resend.com/emails";

export type EmailResult =
  | { success: true; id: string }
  | { success: false; error: string; skipped?: boolean };

export async function sendNotificationEmail(
  to: string | string[],
  subject: string,
  html: string
): Promise<EmailResult> {
  const apiKey = serverEnv.resendApiKey;
  if (!apiKey) {
    return {
      success: false,
      error: "RESEND_API_KEY not set",
      skipped: true,
    };
  }

  const from = serverEnv.notificationEmailFrom;

  try {
    const res = await fetch(RESEND_API, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from, to, subject, html }),
    });

    if (!res.ok) {
      const errBody = await res.text();
      return { success: false, error: `Resend ${res.status}: ${errBody}` };
    }

    const data = (await res.json()) as { id?: string };
    return { success: true, id: data.id ?? "unknown" };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown email error",
    };
  }
}

/**
 * Minimal branded HTML wrapper for notification emails.
 */
export function wrapEmailHtml(title: string, body: string): string {
  return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>${title}</title></head>
<body style="margin:0;padding:0;font-family:-apple-system,BlinkMacSystemFont,sans-serif;background:#f5f5f5;">
  <div style="max-width:560px;margin:32px auto;background:#fff;border-radius:12px;overflow:hidden;border:1px solid #e5e7eb;">
    <div style="padding:24px 32px;background:linear-gradient(135deg,#FF6B2C,#3A86FF);color:#fff;">
      <div style="font-size:20px;font-weight:700;letter-spacing:-0.5px;">Doorwin</div>
    </div>
    <div style="padding:32px;color:#1f2937;line-height:1.6;">
      <h1 style="font-size:20px;margin:0 0 16px;">${title}</h1>
      <div>${body}</div>
    </div>
    <div style="padding:16px 32px;background:#f9fafb;font-size:12px;color:#9ca3af;border-top:1px solid #e5e7eb;">
      Bu e-posta Doorwin analiz paneli tarafından otomatik gönderildi.
    </div>
  </div>
</body>
</html>`;
}
