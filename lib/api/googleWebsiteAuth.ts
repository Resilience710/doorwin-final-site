import fs from 'node:fs';
import path from 'node:path';
import { google } from 'googleapis';
import { getGoogleOauthTokenPath, serverEnv } from '@/lib/env';

const SERVICE_ACCOUNT_EMAIL = serverEnv.googleServiceAccountEmail;
const PRIVATE_KEY = serverEnv.googlePrivateKey;

const OAUTH_CLIENT_ID = serverEnv.googleOauthClientId;
const OAUTH_CLIENT_SECRET = serverEnv.googleOauthClientSecret;
const OAUTH_REFRESH_TOKEN = serverEnv.googleOauthRefreshToken;
const OAUTH_TOKEN_PATH = getGoogleOauthTokenPath();

export type GoogleWebsiteAuthMode = 'oauth' | 'service-account' | 'none';

function readRefreshTokenFromFile(): string {
  if (!OAUTH_TOKEN_PATH || !fs.existsSync(OAUTH_TOKEN_PATH)) return '';

  try {
    const raw = fs.readFileSync(OAUTH_TOKEN_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as { refresh_token?: unknown };
    return typeof parsed.refresh_token === 'string' ? parsed.refresh_token : '';
  } catch (error) {
    console.warn(
      '[Google Auth] OAuth token file okunamadı:',
      error instanceof Error ? error.message : error,
    );
    return '';
  }
}

function getRefreshToken(): string {
  return OAUTH_REFRESH_TOKEN || readRefreshTokenFromFile();
}

export function getGoogleWebsiteAuthMode(): GoogleWebsiteAuthMode {
  if (OAUTH_CLIENT_ID && OAUTH_CLIENT_SECRET && getRefreshToken()) return 'oauth';
  if (SERVICE_ACCOUNT_EMAIL && PRIVATE_KEY) return 'service-account';
  return 'none';
}

export function isGoogleWebsiteAuthConfigured(): boolean {
  return getGoogleWebsiteAuthMode() !== 'none';
}

export function getGoogleWebsiteAuthHint(): string {
  const mode = getGoogleWebsiteAuthMode();
  if (mode === 'oauth') return 'OAuth 2.0';
  if (mode === 'service-account') return 'service account';
  return 'none';
}

export function getGoogleWebsiteAuthClient(scopes: string[]) {
  const mode = getGoogleWebsiteAuthMode();

  if (mode === 'oauth') {
    const auth = new google.auth.OAuth2(OAUTH_CLIENT_ID, OAUTH_CLIENT_SECRET);
    auth.setCredentials({ refresh_token: getRefreshToken() });
    return auth;
  }

  if (mode === 'service-account') {
    return new google.auth.JWT({
      email: SERVICE_ACCOUNT_EMAIL,
      key: PRIVATE_KEY,
      scopes,
    });
  }

  return null;
}
