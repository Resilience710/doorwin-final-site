// Find out who owns the doorwinapi Google Cloud project.
// Uses the existing service account credentials.
// Run: node scripts/probe-project-owner.cjs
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

// Project ID is whatever's between "@" and ".iam.gserviceaccount.com" in the SA email
const projectMatch = SERVICE_ACCOUNT_EMAIL.match(/@([^.]+)\.iam\.gserviceaccount\.com$/);
const PROJECT_ID = projectMatch ? projectMatch[1] : null;

console.log('Service account:', SERVICE_ACCOUNT_EMAIL);
console.log('Inferred PROJECT_ID:', PROJECT_ID || '(could not parse)');

if (!PROJECT_ID) process.exit(1);

const { google } = require(path.join(process.cwd(), 'node_modules/googleapis'));

async function main() {
  const auth = new google.auth.JWT({
    email: SERVICE_ACCOUNT_EMAIL,
    key: PRIVATE_KEY,
    scopes: ['https://www.googleapis.com/auth/cloud-platform.read-only'],
  });

  let token;
  try {
    const tokenInfo = await auth.getAccessToken();
    token = typeof tokenInfo === 'string' ? tokenInfo : tokenInfo.token;
  } catch (e) {
    console.log('❌ Token alınamadı:', e.message);
    return;
  }

  // 1. Project metadata
  console.log('\n=== Project metadata ===');
  try {
    const res = await fetch(
      `https://cloudresourcemanager.googleapis.com/v1/projects/${PROJECT_ID}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    const text = await res.text();
    if (res.ok) {
      const j = JSON.parse(text);
      console.log('  ✅ Proje var:');
      console.log('    Name (görünen ad):', j.name);
      console.log('    Project ID       :', j.projectId);
      console.log('    Project Number   :', j.projectNumber);
      console.log('    Created          :', j.createTime);
      if (j.parent) console.log('    Parent           :', j.parent.type, j.parent.id);
      console.log('    Lifecycle        :', j.lifecycleState);
    } else {
      console.log('  ❌ HTTP', res.status);
      const parsed = (() => { try { return JSON.parse(text); } catch { return null; } })();
      console.log('  Mesaj:', parsed?.error?.message?.slice(0, 300) ?? text.slice(0, 300));
    }
  } catch (e) {
    console.log('  ❌ FATAL:', e.message);
  }

  // 2. IAM policy — owners listesi
  console.log('\n=== Project IAM policy (owners) ===');
  try {
    const res = await fetch(
      `https://cloudresourcemanager.googleapis.com/v1/projects/${PROJECT_ID}:getIamPolicy`,
      {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      }
    );
    const text = await res.text();
    if (res.ok) {
      const j = JSON.parse(text);
      const ownerBinding = (j.bindings || []).find((b) => b.role === 'roles/owner');
      if (ownerBinding) {
        console.log('  ✅ Owner emailleri:');
        for (const m of ownerBinding.members || []) {
          // Filter out service accounts — we want human owners
          if (m.startsWith('serviceAccount:')) continue;
          console.log('    →', m.replace(/^user:/, ''));
        }
      } else {
        console.log('  ⚠️  Owner role binding bulunamadı.');
      }
      // Also show editors as a fallback
      const editorBinding = (j.bindings || []).find((b) => b.role === 'roles/editor');
      if (editorBinding) {
        const humans = (editorBinding.members || []).filter((m) => !m.startsWith('serviceAccount:'));
        if (humans.length > 0) {
          console.log('  ℹ️  Editor (varsa):', humans.map((m) => m.replace(/^user:/, '')).join(', '));
        }
      }
    } else {
      const parsed = (() => { try { return JSON.parse(text); } catch { return null; } })();
      console.log('  ⚠️  HTTP', res.status, '— servis hesabının IAM okuma izni yok.');
      console.log('     Bu beklenen bir durum (SA genelde Owner değildir).');
      console.log('     Mesaj:', parsed?.error?.message?.slice(0, 250) ?? text.slice(0, 250));
    }
  } catch (e) {
    console.log('  ❌ FATAL:', e.message);
  }
}

main().catch((e) => { console.error('FATAL:', e.message); process.exit(1); });
