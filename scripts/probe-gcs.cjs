// One-off probe script for diagnosing Play Console GCS data freshness.
// Run with: node scripts/probe-gcs.cjs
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
const PACKAGE_NAME = getEnvValue('GOOGLE_PLAY_PACKAGE_NAME');
const BUCKET_NAME = getEnvValue('GOOGLE_CLOUD_STORAGE_BUCKET');

console.log('Config:', {
  SERVICE_ACCOUNT_EMAIL,
  PACKAGE_NAME,
  BUCKET_NAME,
  KEY_LEN: PRIVATE_KEY.length,
  KEY_LINES: PRIVATE_KEY.split('\n').length,
});

const { google } = require(path.join(process.cwd(), 'node_modules/googleapis'));

const auth = new google.auth.JWT({
  email: SERVICE_ACCOUNT_EMAIL,
  key: PRIVATE_KEY,
  scopes: [
    'https://www.googleapis.com/auth/androidpublisher',
    'https://www.googleapis.com/auth/devstorage.read_only',
  ],
});

async function main() {
  const storage = google.storage({ version: 'v1', auth });

  console.log('\n=== stats/installs/ (2026) ===');
  const installsList = await storage.objects.list({
    bucket: BUCKET_NAME,
    prefix: 'stats/installs/installs_' + PACKAGE_NAME + '_2026',
    maxResults: 80,
  });
  for (const item of (installsList.data.items || [])) {
    console.log(' ', item.name, ' size:', item.size, ' updated:', item.updated);
  }

  console.log('\n=== sales/ (2026) ===');
  const salesList = await storage.objects.list({
    bucket: BUCKET_NAME,
    prefix: 'sales/salesreport_2026',
    maxResults: 80,
  });
  for (const item of (salesList.data.items || [])) {
    console.log(' ', item.name, ' size:', item.size, ' updated:', item.updated);
  }

  console.log('\n=== earnings/ (2026) ===');
  const earningsList = await storage.objects.list({
    bucket: BUCKET_NAME,
    prefix: 'earnings/earnings_2026',
    maxResults: 80,
  });
  for (const item of (earningsList.data.items || [])) {
    console.log(' ', item.name, ' size:', item.size, ' updated:', item.updated);
  }

  console.log('\n=== May 2026 installs_overview.csv content ===');
  const objPath = 'stats/installs/installs_' + PACKAGE_NAME + '_202605_overview.csv';
  try {
    const res = await storage.objects.get(
      { bucket: BUCKET_NAME, object: objPath, alt: 'media' },
      { responseType: 'arraybuffer' }
    );
    const buffer = Buffer.from(res.data);
    let text;
    if (buffer.length >= 2 && buffer[0] === 0xFF && buffer[1] === 0xFE) {
      text = buffer.toString('utf16le').replace(/^﻿/, '');
    } else if (buffer.length > 4 && buffer[1] === 0 && buffer[3] === 0) {
      text = buffer.toString('utf16le').replace(/^﻿/, '');
    } else {
      text = buffer.toString('utf-8');
    }
    console.log('Bytes:', buffer.length, ' Lines:', text.split('\n').length);
    console.log('--- Full content ---');
    console.log(text);
  } catch (e) {
    console.log('FAILED:', e.message);
  }
}

main().catch((e) => { console.error('FATAL:', e.message); process.exit(1); });
