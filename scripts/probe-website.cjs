// Diagnose GA4 + Search Console + Play Reporting access in one shot.
// Run: node scripts/probe-website.cjs
const fs = require('fs');
const path = require('path');

const env = fs.readFileSync('.env.local', 'utf-8');
function getEnvValue(name) {
  const reQuoted = new RegExp('(?:^|\\n)' + name + '="([\\s\\S]*?)"');
  const m1 = env.match(reQuoted);
  if (m1) return m1[1].replace(/\\n/g, '\n');
  const reBare = new RegExp('(?:^|\\n)' + name + '=(.*)');
  const m2 = env.match(reBare);
  return m2 ? m2[1].trim() : '';
}

const SERVICE_ACCOUNT_EMAIL = getEnvValue('GOOGLE_SERVICE_ACCOUNT_EMAIL');
const PRIVATE_KEY = getEnvValue('GOOGLE_PRIVATE_KEY');
const GA4_PROPERTY_ID = getEnvValue('GA4_PROPERTY_ID');
const GSC_SITE_URL = getEnvValue('GSC_SITE_URL');
const PACKAGE_NAME = getEnvValue('GOOGLE_PLAY_PACKAGE_NAME');
const OAUTH_CLIENT_ID = getEnvValue('GOOGLE_OAUTH_CLIENT_ID');
const OAUTH_CLIENT_SECRET = getEnvValue('GOOGLE_OAUTH_CLIENT_SECRET');
const OAUTH_REFRESH_TOKEN = getEnvValue('GOOGLE_OAUTH_REFRESH_TOKEN');

console.log('--- env ---');
console.log('SERVICE_ACCOUNT_EMAIL:', SERVICE_ACCOUNT_EMAIL || '(EMPTY)');
console.log('GA4_PROPERTY_ID:      ', GA4_PROPERTY_ID || '(EMPTY)');
console.log('GSC_SITE_URL:         ', GSC_SITE_URL || '(EMPTY)');
console.log('PACKAGE_NAME:         ', PACKAGE_NAME || '(EMPTY)');
console.log('PRIVATE_KEY:          ', PRIVATE_KEY ? `loaded (${PRIVATE_KEY.length} chars)` : '(EMPTY)');
console.log('OAUTH_CLIENT_ID:      ', OAUTH_CLIENT_ID || '(EMPTY)');
console.log('OAUTH_REFRESH_TOKEN:  ', OAUTH_REFRESH_TOKEN ? `loaded (${OAUTH_REFRESH_TOKEN.length} chars)` : '(EMPTY)');

const { google } = require(path.join(process.cwd(), 'node_modules/googleapis'));

function getWebsiteAuth(scopes) {
  if (OAUTH_CLIENT_ID && OAUTH_CLIENT_SECRET && OAUTH_REFRESH_TOKEN) {
    const auth = new google.auth.OAuth2(OAUTH_CLIENT_ID, OAUTH_CLIENT_SECRET);
    auth.setCredentials({ refresh_token: OAUTH_REFRESH_TOKEN });
    return { auth, mode: 'oauth' };
  }

  if (SERVICE_ACCOUNT_EMAIL && PRIVATE_KEY) {
    return {
      auth: new google.auth.JWT({
        email: SERVICE_ACCOUNT_EMAIL,
        key: PRIVATE_KEY,
        scopes,
      }),
      mode: 'service-account',
    };
  }

  return { auth: null, mode: 'none' };
}

function diagnose(httpStatus, errBody, ctx) {
  console.log(`  HTTP ${httpStatus}`);
  if (httpStatus === 200) {
    console.log('  ✅ API açık + erişim var');
    return;
  }

  // Google hata response'unda yapı:
  //   error.details[].reason === "SERVICE_DISABLED"  → API Cloud Console'da kapalı
  //   error.message: "...does not have permission..." → API açık ama erişim yok
  let parsed = null;
  try { parsed = JSON.parse(errBody); } catch { /* HTML 404 etc. */ }

  const reason = parsed?.error?.details?.[0]?.reason;
  const msg = (parsed?.error?.message || errBody || '').toLowerCase();
  const isServiceDisabled =
    reason === 'SERVICE_DISABLED' ||
    msg.includes('has not been used in project') ||
    msg.includes('it is disabled');
  const isPermissionDenied =
    !isServiceDisabled && (
      msg.includes('permission') ||
      msg.includes('does not have access') ||
      msg.includes('insufficient') ||
      msg.includes('not authorized') ||
      msg.includes('forbidden')
    );

  if (httpStatus === 404 && !parsed) {
    // HTML 404 = API endpoint hiç tanınmamış (Play Reporting API kapalı tipik)
    console.log(`  ❌ API DEVRE DIŞI`);
    console.log(`     → Cloud Console'dan etkinleştir: ${ctx.enableUrl}`);
  } else if (isServiceDisabled) {
    console.log(`  ❌ ADIM 1 EKSİK: API Cloud Console'da kapalı`);
    console.log(`     → Etkinleştir: ${ctx.enableUrl}`);
    console.log(`     (Servis hesabı erişim durumu, API açıldıktan sonra anlaşılır.)`);
  } else if (isPermissionDenied) {
    console.log(`  ❌ ADIM 2 EKSİK: API açık ama servis hesabı erişimi yok`);
    console.log(`     → ${ctx.permissionWhere}`);
    console.log(`     → Hesabı ekle: ${SERVICE_ACCOUNT_EMAIL} (rol: ${ctx.role})`);
  } else if (httpStatus === 400) {
    console.log(`  ⚠️  BAD REQUEST — env değeri yanlış olabilir (${ctx.envHint}).`);
  } else {
    console.log(`  ⚠️  Beklenmedik durum.`);
  }

  if (parsed?.error?.message) {
    console.log('  Google mesajı:', parsed.error.message.slice(0, 250));
  } else if (errBody) {
    console.log('  Body:', errBody.slice(0, 250));
  }
}

async function main() {
  // ─── 1. GA4 ────────────────────────────────────────────────
  console.log('\n=== GA4 Data API ===');
  if (!GA4_PROPERTY_ID) {
    console.log('  ⚠️  GA4_PROPERTY_ID env boş.');
  } else {
    try {
      const { auth, mode } = getWebsiteAuth(['https://www.googleapis.com/auth/analytics.readonly']);
      if (!auth) {
        console.log('  ⚠️  Website auth eksik. Servis hesabı veya OAuth yapılandırılmalı.');
        return;
      }
      console.log(`  Auth mode: ${mode}`);
      const tokenInfo = await auth.getAccessToken();
      const token = typeof tokenInfo === 'string' ? tokenInfo : tokenInfo.token;

      const res = await fetch(
        `https://analyticsdata.googleapis.com/v1beta/properties/${GA4_PROPERTY_ID}:runReport`,
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            dateRanges: [{ startDate: '7daysAgo', endDate: 'today' }],
            metrics: [{ name: 'totalUsers' }],
          }),
        }
      );
      const text = await res.text();
      diagnose(res.status, text, {
        enableUrl: 'https://console.developers.google.com/apis/api/analyticsdata.googleapis.com/overview?project=632951446055',
        permissionWhere: 'analytics.google.com → ⚙ Admin → Property Access Management → +',
        role: 'Viewer',
        envHint: 'GA4_PROPERTY_ID',
      });
      if (res.status === 200) {
        const j = JSON.parse(text);
        console.log('  Last 7 days totalUsers:', j.rows?.[0]?.metricValues?.[0]?.value ?? '(no rows)');
      }
    } catch (e) {
      console.log('  ❌ FATAL:', e.message);
    }
  }

  // ─── 2. Search Console ─────────────────────────────────────
  console.log('\n=== Search Console API ===');
  if (!GSC_SITE_URL) {
    console.log('  ⚠️  GSC_SITE_URL env boş.');
  } else {
    try {
      const { auth, mode } = getWebsiteAuth([
        'https://www.googleapis.com/auth/webmasters.readonly',
        'https://www.googleapis.com/auth/webmasters',
      ]);
      if (!auth) {
        console.log('  ⚠️  Website auth eksik. Servis hesabı veya OAuth yapılandırılmalı.');
        return;
      }
      console.log(`  Auth mode: ${mode}`);
      const tokenInfo = await auth.getAccessToken();
      const token = typeof tokenInfo === 'string' ? tokenInfo : tokenInfo.token;

      const res = await fetch(
        `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(GSC_SITE_URL)}/searchAnalytics/query`,
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            startDate: '2026-04-01',
            endDate: '2026-05-08',
            rowLimit: 1,
          }),
        }
      );
      const text = await res.text();
      diagnose(res.status, text, {
        enableUrl: 'https://console.developers.google.com/apis/api/searchconsole.googleapis.com/overview?project=632951446055',
        permissionWhere: 'search.google.com/search-console → property seç → ⚙ Settings → Users and permissions → Add user',
        role: 'Restricted (yeterli)',
        envHint: 'GSC_SITE_URL — URL prefix kullanıyorsan sondaki / önemli',
      });
    } catch (e) {
      console.log('  ❌ FATAL:', e.message);
    }
  }

  // ─── 3. Play Developer Reporting API ───────────────────────
  console.log('\n=== Play Developer Reporting API ===');
  if (!PACKAGE_NAME) {
    console.log('  ⚠️  GOOGLE_PLAY_PACKAGE_NAME env boş.');
  } else {
    try {
      const { auth, mode } = getWebsiteAuth(['https://www.googleapis.com/auth/playdeveloperreporting']);
      if (!auth) {
        console.log('  ⚠️  Play Reporting auth eksik. Servis hesabı veya OAuth yapılandırılmalı.');
        return;
      }
      console.log(`  Auth mode: ${mode}`);
      const tokenInfo = await auth.getAccessToken();
      const token = typeof tokenInfo === 'string' ? tokenInfo : tokenInfo.token;

      const res = await fetch(
        'https://playdeveloperreporting.googleapis.com/v1beta1/apps:search',
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const text = await res.text();
      diagnose(res.status, text, {
        enableUrl: 'https://console.developers.google.com/apis/api/playdeveloperreporting.googleapis.com/overview?project=632951446055',
        permissionWhere: 'play.google.com/console → Users and permissions → Invite new users → App permissions → "View app information and download bulk reports"',
        role: 'View app information + bulk reports',
        envHint: 'GOOGLE_PLAY_PACKAGE_NAME',
      });
      if (res.status === 200) {
        console.log('  Not: Bu API güncel dokümanda install metric set sunmuyor; 200 sadece API erişiminin açık olduğunu doğrular.');
      }
    } catch (e) {
      console.log('  ❌ FATAL:', e.message);
    }
  }
}

main().catch((e) => { console.error('FATAL:', e.message); process.exit(1); });
