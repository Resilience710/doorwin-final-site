// Inspect actual contents: April installs + May estimated sales zip + Reporting API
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

const { google } = require(path.join(process.cwd(), 'node_modules/googleapis'));
const AdmZip = require(path.join(process.cwd(), 'node_modules/adm-zip'));

const auth = new google.auth.JWT({
  email: SERVICE_ACCOUNT_EMAIL,
  key: PRIVATE_KEY,
  scopes: [
    'https://www.googleapis.com/auth/androidpublisher',
    'https://www.googleapis.com/auth/devstorage.read_only',
    'https://www.googleapis.com/auth/playdeveloperreporting',
  ],
});

async function gcsFetch(objPath) {
  const storage = google.storage({ version: 'v1', auth });
  const res = await storage.objects.get(
    { bucket: BUCKET_NAME, object: objPath, alt: 'media' },
    { responseType: 'arraybuffer' }
  );
  return Buffer.from(res.data);
}

function decodeCSV(buffer) {
  if (buffer.length >= 2 && buffer[0] === 0xFF && buffer[1] === 0xFE) {
    return buffer.toString('utf16le').replace(/^﻿/, '');
  } else if (buffer.length > 4 && buffer[1] === 0 && buffer[3] === 0) {
    return buffer.toString('utf16le').replace(/^﻿/, '');
  }
  return buffer.toString('utf-8');
}

async function main() {
  console.log('=== April 2026 installs_overview.csv ===');
  try {
    const buf = await gcsFetch('stats/installs/installs_' + PACKAGE_NAME + '_202604_overview.csv');
    const text = decodeCSV(buf);
    console.log(text);
  } catch (e) { console.log('FAILED:', e.message); }

  console.log('\n=== May 2026 salesreport_202605.zip ===');
  try {
    const buf = await gcsFetch('sales/salesreport_202605.zip');
    const zip = new AdmZip(buf);
    for (const entry of zip.getEntries()) {
      console.log('Entry:', entry.entryName, ' size:', entry.header.size);
      const content = entry.getData().toString('utf-8');
      console.log('--- content ---');
      console.log(content);
      console.log('--- end ---');
    }
  } catch (e) { console.log('FAILED:', e.message); }

  console.log('\n=== May 2026 earnings_202605 (expected absent) ===');
  try {
    for (let s = 1; s <= 3; s++) {
      try {
        const buf = await gcsFetch('earnings/earnings_202605_95512824-' + s + '.zip');
        console.log('FOUND -' + s, 'bytes:', buf.length);
      } catch (e) {
        console.log('Suffix -' + s + ': not found');
      }
    }
  } catch (e) { console.log('FAILED:', e.message); }

  console.log('\n=== Play Developer Reporting API: apps:search ===');
  try {
    const tokenInfo = await auth.getAccessToken();
    const token = tokenInfo.token || tokenInfo;
    const res = await fetch(
      'https://playdeveloperreporting.googleapis.com/v1beta1/apps:search',
      { headers: { Authorization: 'Bearer ' + token } }
    );
    const text = await res.text();
    console.log('HTTP', res.status);
    console.log(text);
  } catch (e) { console.log('FAILED:', e.message); }
  console.log('Note: installsMetricSet endpoint is not part of the current Play Developer Reporting API.');
}

main().catch((e) => { console.error('FATAL:', e.message); process.exit(1); });
