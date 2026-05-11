const fs = require('fs');
const path = require('path');
const { google } = require('googleapis');

const envPath = path.join(process.cwd(), '.env.local');
const env = fs.existsSync(envPath) ? fs.readFileSync(envPath, 'utf-8') : '';

function getEnvValue(name) {
  const reQuoted = new RegExp('(?:^|\\n)' + name + '="([\\s\\S]*?)"');
  const m1 = env.match(reQuoted);
  if (m1) return m1[1].replace(/\\n/g, '\n');
  const reBare = new RegExp('(?:^|\\n)' + name + '=(.*)');
  const m2 = env.match(reBare);
  return m2 ? m2[1].trim() : '';
}

const clientId = process.env.GOOGLE_OAUTH_CLIENT_ID || getEnvValue('GOOGLE_OAUTH_CLIENT_ID');
const clientSecret = process.env.GOOGLE_OAUTH_CLIENT_SECRET || getEnvValue('GOOGLE_OAUTH_CLIENT_SECRET');
const tokenPath = process.env.GOOGLE_OAUTH_TOKEN_PATH || getEnvValue('GOOGLE_OAUTH_TOKEN_PATH') || path.join(process.cwd(), 'secrets', 'google-oauth-token.json');

if (!clientId || !clientSecret) {
  console.error('GOOGLE_OAUTH_CLIENT_ID ve GOOGLE_OAUTH_CLIENT_SECRET önce .env.local içine eklenmeli.');
  process.exit(1);
}

const input = process.argv[2];
if (!input) {
  console.error('Kullanim: npm run google:oauth:exchange -- "http://127.0.0.1:PORT/oauth2callback?code=..."');
  process.exit(1);
}

async function main() {
  const callbackUrl = new URL(input);
  const code = callbackUrl.searchParams.get('code');
  const error = callbackUrl.searchParams.get('error');

  if (error) {
    console.error(`Google yetki ekrani hata dondurdu: ${error}`);
    process.exit(1);
  }

  if (!code) {
    console.error('Callback URL icinde code parametresi yok.');
    process.exit(1);
  }

  const redirectUri = `${callbackUrl.origin}${callbackUrl.pathname}`;
  const auth = new google.auth.OAuth2(clientId, clientSecret, redirectUri);
  const { tokens } = await auth.getToken(code);

  fs.mkdirSync(path.dirname(tokenPath), { recursive: true });
  fs.writeFileSync(tokenPath, JSON.stringify(tokens, null, 2), 'utf-8');

  console.log(`OAuth token dosyasi yazildi: ${tokenPath}`);
  if (tokens.refresh_token) {
    console.log(`GOOGLE_OAUTH_REFRESH_TOKEN=${tokens.refresh_token}`);
  } else {
    console.log('Refresh token donmedi. Gerekirse izinleri sifirlayip tekrar consent verin.');
  }
}

main().catch((error) => {
  console.error('Authorization code exchange basarisiz:', error instanceof Error ? error.message : error);
  process.exit(1);
});
