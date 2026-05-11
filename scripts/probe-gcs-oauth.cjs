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

const clientId = getEnvValue('GOOGLE_OAUTH_CLIENT_ID');
const clientSecret = getEnvValue('GOOGLE_OAUTH_CLIENT_SECRET');
const refreshToken = getEnvValue('GOOGLE_OAUTH_REFRESH_TOKEN');
const bucket = getEnvValue('GOOGLE_CLOUD_STORAGE_BUCKET');
const packageName = getEnvValue('GOOGLE_PLAY_PACKAGE_NAME');

if (!clientId || !clientSecret || !refreshToken) {
  console.error('OAuth bilgileri eksik.');
  process.exit(1);
}

if (!bucket || !packageName) {
  console.error('GOOGLE_CLOUD_STORAGE_BUCKET veya GOOGLE_PLAY_PACKAGE_NAME eksik.');
  process.exit(1);
}

const auth = new google.auth.OAuth2(clientId, clientSecret);
auth.setCredentials({ refresh_token: refreshToken });

async function testObject(object) {
  const storage = google.storage({ version: 'v1', auth });
  try {
    const res = await storage.objects.get(
      { bucket, object, alt: 'media' },
      { responseType: 'arraybuffer' }
    );
    const byteLength = Buffer.from(res.data).length;
    console.log(`OK  ${object} (${byteLength} bytes)`);
  } catch (error) {
    const status = error?.response?.status;
    const message = error?.message || String(error);
    console.log(`ERR ${object} -> ${status ?? 'unknown'} ${message}`);
  }
}

async function main() {
  console.log(`Bucket: ${bucket}`);
  console.log('Auth mode: oauth');
  console.log('Required scope: https://www.googleapis.com/auth/devstorage.read_only');

  await testObject(`stats/installs/installs_${packageName}_202604_overview.csv`);
  await testObject('sales/salesreport_202605.zip');
  await testObject('earnings/earnings_202605_95512824-1.zip');
}

main().catch((error) => {
  console.error('FATAL:', error instanceof Error ? error.message : error);
  process.exit(1);
});
