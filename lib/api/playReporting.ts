/**
 * Google Play Developer Reporting API client.
 *
 * Why this exists:
 *   - Verify that the Play Developer Reporting API is reachable with the current auth.
 *   - Surface API metadata for supported metric sets in the future.
 *
 * Setup (one-time, manual):
 *   1. Cloud Console → APIs & Services → enable "Google Play Developer Reporting API"
 *   2. The OAuth user or service account must have Play Console access to the app.
 *
 * If the API is not enabled or unreachable, every function in this module
 * returns null/false without throwing — the dashboard degrades to CSV-only data.
 *
 * SECURITY: Server-side only.
 */

import { google } from "googleapis";
import { getCached, setCache } from "@/lib/cache/analyticsCache";
import { serverEnv } from "@/lib/env";
import { getGoogleWebsiteAuthClient, isGoogleWebsiteAuthConfigured } from "@/lib/api/googleWebsiteAuth";

if (typeof window !== "undefined") {
  throw new Error("SECURITY: playReporting.ts must only be imported server-side.");
}

const PACKAGE_NAME = serverEnv.googlePlayPackageName;
const PLAY_REPORTING_SCOPES = ["https://www.googleapis.com/auth/playdeveloperreporting"];

const BASE_URL = "https://playdeveloperreporting.googleapis.com/v1beta1";

export function isConfigured(): boolean {
  return !!(PACKAGE_NAME && isGoogleWebsiteAuthConfigured());
}

// Cache API reachability for the process lifetime.
let _apiAvailable: boolean | null = null;
let _unsupportedWarned = false;

function getAuthClient() {
  const auth = getGoogleWebsiteAuthClient(PLAY_REPORTING_SCOPES);
  if (!auth) {
    throw new Error("[playReporting] Auth yapılandırılmamış");
  }
  return auth;
}

async function getAccessToken(): Promise<string | null> {
  try {
    const auth = getAuthClient();
    const tokenInfo = await auth.getAccessToken();
    return typeof tokenInfo === "string" ? tokenInfo : tokenInfo.token ?? null;
  } catch (err) {
    console.error("[playReporting] Failed to acquire access token:", err);
    return null;
  }
}

interface ApiCallOptions {
  method?: "GET" | "POST";
  body?: unknown;
}

async function apiCall<T>(path: string, opts: ApiCallOptions = {}): Promise<T | null> {
  if (!isConfigured()) return null;
  if (_apiAvailable === false) return null;

  const token = await getAccessToken();
  if (!token) return null;

  const headers: Record<string, string> = { Authorization: `Bearer ${token}` };
  if (opts.body) headers["Content-Type"] = "application/json";

  const res = await fetch(`${BASE_URL}${path}`, {
    method: opts.method ?? "GET",
    headers,
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });

  if (res.status === 404) {
    if (_apiAvailable === null) {
      console.warn(
        "[playReporting] API path returned 404. Either the API is disabled on this Cloud project " +
          "or the requested metric set/path is not supported by the current API version."
      );
    }
    return null;
  }

  if (res.status === 403) {
    console.warn(
      "[playReporting] 403 Forbidden — service account lacks Play Console access for this app. " +
        "Add it under Play Console → Users and permissions with bulk-report download rights."
    );
    _apiAvailable = false;
    return null;
  }

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    console.error(`[playReporting] HTTP ${res.status}: ${text.slice(0, 300)}`);
    return null;
  }

  _apiAvailable = true;
  return (await res.json()) as T;
}

export async function isApiReachable(): Promise<boolean> {
  if (!isConfigured()) return false;
  if (_apiAvailable !== null) return _apiAvailable;

  const res = await apiCall<Record<string, unknown>>("/apps:search");
  _apiAvailable = res !== null;
  return _apiAvailable;
}

// ─── Unsupported install/ratings helpers ─────────────────────────
//
// The current Play Developer Reporting API exposes Android vitals metric sets
// such as crashRateMetricSet and anrRateMetricSet. It does not expose the
// installsMetricSet / ratingsMetricSet paths used by older experimental code
// in this repo. We keep the functions so callers can safely fall back to CSV.

function warnUnsupportedMetricSets() {
  if (_unsupportedWarned) return;
  _unsupportedWarned = true;
  console.warn(
    "[playReporting] Play Developer Reporting API is reachable, but install/rating metric sets " +
      "are not supported by the current API. Falling back to Play Console CSV for installs/reviews."
  );
}

export async function getInstallsFreshness(): Promise<string | null> {
  await isApiReachable();
  warnUnsupportedMetricSets();
  return null;
}

export async function getRatingsFreshness(): Promise<string | null> {
  await isApiReachable();
  warnUnsupportedMetricSets();
  return null;
}

/**
 * Recent Android installs are not available from the current Reporting API.
 * Callers should fall back to Play Console CSV exports.
 */
export async function fetchRecentInstalls(daysBack: number): Promise<
  Array<{ date: string; installs: number }> | null
> {
  void daysBack;
  await isApiReachable();
  warnUnsupportedMetricSets();
  return null;
}
