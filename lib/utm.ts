const UTM_PARAMS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
] as const;

const UTM_STORAGE_KEY = "doorwin_utm";

export type UTMData = Partial<Record<(typeof UTM_PARAMS)[number], string>>;

/**
 * Capture UTM parameters from current URL and store in sessionStorage.
 * Call this once on page load (client-side only).
 */
export function captureUTM(): UTMData {
  if (typeof window === "undefined") return {};

  const params = new URLSearchParams(window.location.search);
  const utm: UTMData = {};
  let hasUTM = false;

  for (const key of UTM_PARAMS) {
    const val = params.get(key);
    if (val) {
      utm[key] = val;
      hasUTM = true;
    }
  }

  if (hasUTM) {
    sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(utm));
  }

  return getUTM();
}

/**
 * Retrieve stored UTM parameters.
 */
export function getUTM(): UTMData {
  if (typeof window === "undefined") return {};
  try {
    const stored = sessionStorage.getItem(UTM_STORAGE_KEY);
    return stored ? JSON.parse(stored) : {};
  } catch {
    return {};
  }
}

/**
 * Append stored UTM parameters to a URL string.
 */
export function appendUTM(url: string): string {
  const utm = getUTM();
  const entries = Object.entries(utm).filter(([, v]) => v);
  if (entries.length === 0) return url;

  const separator = url.includes("?") ? "&" : "?";
  const query = entries.map(([k, v]) => `${k}=${encodeURIComponent(v!)}`).join("&");
  return `${url}${separator}${query}`;
}
