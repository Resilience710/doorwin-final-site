const fs = require('fs');
const http = require('http');
const path = require('path');
const { spawn } = require('child_process');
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

if (!clientId || !clientSecret) {
  console.error('GOOGLE_OAUTH_CLIENT_ID ve GOOGLE_OAUTH_CLIENT_SECRET önce .env.local içine eklenmeli.');
  process.exit(1);
}

const tokenDir = path.join(process.cwd(), 'secrets');
const tokenPath = process.env.GOOGLE_OAUTH_TOKEN_PATH || getEnvValue('GOOGLE_OAUTH_TOKEN_PATH') || path.join(tokenDir, 'google-oauth-token.json');
const configuredRedirectUri = process.env.GOOGLE_OAUTH_REDIRECT_URI || getEnvValue('GOOGLE_OAUTH_REDIRECT_URI');
const scopes = [
  'https://www.googleapis.com/auth/analytics.readonly',
  'https://www.googleapis.com/auth/webmasters.readonly',
  'https://www.googleapis.com/auth/webmasters',
  'https://www.googleapis.com/auth/playdeveloperreporting',
  'https://www.googleapis.com/auth/devstorage.read_only',
];

function openBrowser(url) {
  if (process.platform === 'win32') {
    const escapedUrl = url.replace(/'/g, "''");
    spawn(
      'powershell',
      ['-NoProfile', '-Command', `Start-Process '${escapedUrl}'`],
      { detached: true, stdio: 'ignore' }
    ).unref();
    return;
  }

  console.log(url);
}

async function main() {
  const server = http.createServer();
  let redirectUri = configuredRedirectUri;

  server.on('request', async (req, res) => {
    try {
      const url = new URL(req.url, 'http://127.0.0.1');
      const code = url.searchParams.get('code');
      const error = url.searchParams.get('error');

      if (error) {
        res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end(`Google yetki ekranı hata döndürdü: ${error}`);
        console.error(`Google yetki ekranı hata döndürdü: ${error}`);
        server.close();
        process.exit(1);
      }

      if (!code) {
        res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Authorization code bulunamadı.');
        return;
      }

      const auth = new google.auth.OAuth2(clientId, clientSecret, redirectUri);
      const { tokens } = await auth.getToken(code);

      fs.mkdirSync(path.dirname(tokenPath), { recursive: true });
      fs.writeFileSync(tokenPath, JSON.stringify(tokens, null, 2), 'utf-8');

      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Yetkilendirme tamamlandı. Terminale geri dönebilirsiniz.');

      console.log(`OAuth token dosyası yazıldı: ${tokenPath}`);
      if (tokens.refresh_token) {
        console.log(`GOOGLE_OAUTH_REFRESH_TOKEN=${tokens.refresh_token}`);
      } else {
        console.log('Refresh token dönmedi. Aynı hesapla daha önce izin verdiyseniz OAuth izinlerini sıfırlayıp tekrar deneyin.');
      }

      server.close();
    } catch (error) {
      console.error('OAuth token alınamadı:', error instanceof Error ? error.message : error);
      server.close();
      process.exit(1);
    }
  });

  const startAuthFlow = () => {
    const auth = new google.auth.OAuth2(clientId, clientSecret, redirectUri);
    const authUrl = auth.generateAuthUrl({
      access_type: 'offline',
      prompt: 'consent',
      scope: scopes,
    });

    console.log('Tarayıcı açılıyor. Google hesabınızla giriş yapıp izin verin.');
    if (configuredRedirectUri) {
      console.log(`Cloud Console OAuth Client içine şu redirect URI tanımlı olmalı: ${redirectUri}`);
    } else {
      console.log('Desktop app client kullanıyorsanız ek redirect URI tanımlamanız gerekmez.');
    }
    console.log(`Token dosyası: ${tokenPath}`);
    console.log(`Authorization URL:\n${authUrl}\n`);
    openBrowser(authUrl);
  };

  if (configuredRedirectUri) {
    const parsedRedirect = new URL(configuredRedirectUri);
    const port = Number(parsedRedirect.port || (parsedRedirect.protocol === 'https:' ? 443 : 80));
    const host = parsedRedirect.hostname;
    redirectUri = configuredRedirectUri;

    server.listen(port, host, startAuthFlow);
    return;
  }

  server.listen(0, '127.0.0.1', () => {
    const address = server.address();
    if (!address || typeof address === 'string') {
      console.error('Local callback port açılamadı.');
      process.exit(1);
    }

    redirectUri = `http://127.0.0.1:${address.port}/oauth2callback`;
    startAuthFlow();
  });
}

main().catch((error) => {
  console.error('OAuth akışı başlatılamadı:', error instanceof Error ? error.message : error);
  process.exit(1);
});
