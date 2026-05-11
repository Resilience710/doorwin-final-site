const truthyValues = new Set(["1", "true", "yes", "on"]);

function readEnv(key: string, fallback = ""): string {
  return process.env[key] ?? fallback;
}

function readBooleanEnv(key: string, fallback = false): boolean {
  const value = readEnv(key).trim().toLowerCase();
  if (!value) return fallback;
  return truthyValues.has(value);
}

function normalizeBaseUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return "https://doorwin.app";
  return trimmed.replace(/\/+$/, "");
}

function normalizePrivateKey(value: string): string {
  return value.replace(/\\n/g, "\n").trim();
}

export const publicEnv = {
  siteUrl: normalizeBaseUrl(readEnv("NEXT_PUBLIC_SITE_URL", "https://doorwin.app")),
  ga4Id: readEnv("NEXT_PUBLIC_GA4_ID"),
  clarityId: readEnv("NEXT_PUBLIC_CLARITY_ID"),
  resendConfigured: readBooleanEnv("NEXT_PUBLIC_RESEND_CONFIGURED"),
  supabaseUrl: readEnv("NEXT_PUBLIC_SUPABASE_URL"),
  supabaseAnonKey: readEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY"),
} as const;

export const serverEnv = {
  cronSecret: readEnv("CRON_SECRET"),
  ga4PropertyId: readEnv("GA4_PROPERTY_ID"),
  gscSiteUrl: readEnv("GSC_SITE_URL"),
  supabaseServiceRoleKey: readEnv("SUPABASE_SERVICE_ROLE_KEY"),
  resendApiKey: readEnv("RESEND_API_KEY"),
  notificationEmailFrom: readEnv(
    "NOTIFICATION_EMAIL_FROM",
    "Doorwin <analytics@doorwin.app>"
  ),
  googleOauthClientId: readEnv("GOOGLE_OAUTH_CLIENT_ID"),
  googleOauthClientSecret: readEnv("GOOGLE_OAUTH_CLIENT_SECRET"),
  googleOauthRefreshToken: readEnv("GOOGLE_OAUTH_REFRESH_TOKEN"),
  googleServiceAccountEmail: readEnv("GOOGLE_SERVICE_ACCOUNT_EMAIL"),
  googlePrivateKey: normalizePrivateKey(readEnv("GOOGLE_PRIVATE_KEY")),
  googlePlayPackageName: readEnv("GOOGLE_PLAY_PACKAGE_NAME"),
  googleCloudStorageBucket: readEnv("GOOGLE_CLOUD_STORAGE_BUCKET"),
  appStoreIssuerId: readEnv("APPSTORE_ISSUER_ID").trim(),
  appStoreKeyId: readEnv("APPSTORE_KEY_ID").trim(),
  appStorePrivateKey: normalizePrivateKey(readEnv("APPSTORE_PRIVATE_KEY")),
  appStoreNextKeyId: readEnv("APPSTORE_NEXT_KEY_ID").trim(),
  appStoreNextPrivateKey: normalizePrivateKey(readEnv("APPSTORE_NEXT_PRIVATE_KEY")),
  appStoreAppId: readEnv("APPSTORE_APP_ID").trim(),
  appStoreVendorNumber: readEnv("APPSTORE_VENDOR_NUMBER").trim(),
} as const;

export function getGoogleOauthTokenPath(): string {
  return (
    readEnv("GOOGLE_OAUTH_TOKEN_PATH") ||
    `${process.cwd()}/secrets/google-oauth-token.json`
  );
}
