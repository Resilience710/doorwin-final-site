import { publicEnv } from "@/lib/env";

/**
 * Analytics configuration.
 * Set these env vars in .env.local or Vercel dashboard:
 *   NEXT_PUBLIC_GA4_ID=G-XXXXXXXXXX
 *   NEXT_PUBLIC_CLARITY_ID=xxxxxxxxxx
 */
export const GA4_ID = publicEnv.ga4Id;
export const CLARITY_ID = publicEnv.clarityId;

// ── GA4 helpers ──

type GTagEvent = {
  action: string;
  category?: string;
  label?: string;
  value?: number;
  [key: string]: string | number | undefined;
};

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
    clarity?: (...args: unknown[]) => void;
  }
}

export function trackEvent({ action, category, label, value, ...rest }: GTagEvent) {
  if (typeof window === "undefined" || !window.gtag) return;
  window.gtag("event", action, {
    event_category: category,
    event_label: label,
    value,
    ...rest,
  });
}

// ── Predefined events ──

export function trackCTAClick(ctaName: string, destination?: string) {
  trackEvent({
    action: "cta_click",
    category: "engagement",
    label: ctaName,
    destination: destination || "",
  });
}

export function trackDownloadClick(platform: "ios" | "android", source: string) {
  trackEvent({
    action: "download_click",
    category: "conversion",
    label: `${platform}_${source}`,
    platform,
    source,
  });
}

export function trackNewsletterSignup(source: string) {
  trackEvent({
    action: "newsletter_signup",
    category: "conversion",
    label: source,
  });
}

export function trackExitIntent(action: "shown" | "dismissed" | "converted") {
  trackEvent({
    action: "exit_intent",
    category: "engagement",
    label: action,
  });
}
