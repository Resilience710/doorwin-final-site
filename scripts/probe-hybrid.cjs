// Verify the hybrid revenue strategy by exercising the sales-report parser
// directly on the bytes returned from GCS. This mirrors fetchEstimatedSalesForMonth
// in lib/api/googlePlayConsole.ts.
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

const BUCKET_NAME = getEnvValue('GOOGLE_CLOUD_STORAGE_BUCKET');
const PRIVATE_KEY = getEnvValue('GOOGLE_PRIVATE_KEY');
const SERVICE_ACCOUNT_EMAIL = getEnvValue('GOOGLE_SERVICE_ACCOUNT_EMAIL');

const { google } = require(path.join(process.cwd(), 'node_modules/googleapis'));
const AdmZip = require(path.join(process.cwd(), 'node_modules/adm-zip'));

const auth = new google.auth.JWT({
  email: SERVICE_ACCOUNT_EMAIL,
  key: PRIVATE_KEY,
  scopes: ['https://www.googleapis.com/auth/devstorage.read_only'],
});

const TO_TRY = { TRY: 1, USD: 45, EUR: 49, GBP: 57 };
function toTRY(amount, currency) { return amount * (TO_TRY[currency] ?? 38.5); }

function parseCSVLine(line) {
  const result = []; let cur = ''; let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i+1] === '"') { cur += '"'; i++; continue; }
      inQuotes = !inQuotes; continue;
    }
    if (ch === ',' && !inQuotes) { result.push(cur); cur = ''; continue; }
    cur += ch;
  }
  result.push(cur);
  return result;
}

const COMMISSION = 0.15;

async function fetchSalesEstimateForMonth(ym) {
  const objPath = `sales/salesreport_${ym}.zip`;
  const storage = google.storage({ version: 'v1', auth });
  const res = await storage.objects.get(
    { bucket: BUCKET_NAME, object: objPath, alt: 'media' },
    { responseType: 'arraybuffer' }
  );
  const zip = new AdmZip(Buffer.from(res.data));
  const byDate = new Map();
  for (const entry of zip.getEntries()) {
    if (!entry.entryName.toLowerCase().endsWith('.csv')) continue;
    const text = entry.getData().toString('utf-8');
    const lines = text.trim().split('\n').filter(l => l.trim());
    if (lines.length < 2) continue;

    const headers = parseCSVLine(lines[0]).map(h => h.trim());
    const dateIdx = headers.findIndex(h => h === 'Order Charged Date');
    const statusIdx = headers.findIndex(h => h === 'Financial Status');
    const priceIdx = headers.findIndex(h => h === 'Item Price');
    const currencyIdx = headers.findIndex(h => h === 'Currency of Sale');

    for (const line of lines.slice(1)) {
      const cols = parseCSVLine(line).map(c => c.trim());
      const status = statusIdx >= 0 ? cols[statusIdx] : 'Charged';
      if (status && status !== 'Charged') continue;
      const dateStr = cols[dateIdx] ?? '';
      const itemPrice = parseFloat(cols[priceIdx] ?? '0') || 0;
      const currency = cols[currencyIdx] ?? 'TRY';
      if (!dateStr || itemPrice <= 0) continue;
      const proceeds = itemPrice * (1 - COMMISSION);
      const proceedsTRY = toTRY(proceeds, currency);
      byDate.set(dateStr, (byDate.get(dateStr) ?? 0) + proceedsTRY);
    }
  }
  return byDate;
}

async function main() {
  console.log('=== May 2026 Estimated Sales (NEW HYBRID PATH) ===');
  const may = await fetchSalesEstimateForMonth('202605');
  console.log('Days with revenue:', may.size);
  for (const [d, v] of [...may.entries()].sort()) {
    console.log(' ', d, '→ ₺', v.toFixed(2), '(estimated)');
  }
  const total = [...may.values()].reduce((s, v) => s + v, 0);
  console.log('  May 2026 estimated total: ₺', total.toFixed(2));

  console.log('\n=== Comparison with old behavior (no May data at all) ===');
  console.log('Before this change: May 2026 revenue would show as ₺0 across all days.');
  console.log('Now: ' + may.size + ' days populated from estimated sales report.');
}

main().catch(e => { console.error('FATAL:', e.message); process.exit(1); });
