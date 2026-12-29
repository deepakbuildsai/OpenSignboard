// Finds setup problems before your visitors do.
//   npm run doctor                          checks this computer and .env
//   npm run doctor -- https://example.com   checks the live site
import fs from 'node:fs';
import os from 'node:os';
import { resolveDataDir } from '../core/data-dir.js';
import { mysqlConfig } from '../core/db.js';
import { checkSite } from './seo-check.js';

let failed = 0;
const pass = (text) => console.log(`  ✓ ${text}`);
const warn = (text) => console.log(`  ! ${text}`);
const fail = (text) => { failed += 1; console.log(`  ✗ ${text}`); };

function checkLocal() {
  const [major, minor] = process.versions.node.split('.').map(Number);
  if (major > 22 || (major === 22 && minor >= 13)) pass(`Node.js ${process.versions.node}`);
  else fail(`Node.js ${process.versions.node} is too old. Install version 22 or newer from https://nodejs.org`);
  if (!fs.existsSync('.env')) {
    pass('No .env file, so local defaults are used. That is fine on your own computer.');
    return;
  }
  process.loadEnvFile('.env');
  const { env } = process;
  try { pass(`Pictures will be stored in ${resolveDataDir({ value: env.DATA_DIR, production: true, appDir: process.cwd(), home: os.homedir() })}`); } catch (error) { fail(error.message); }
  try {
    const db = mysqlConfig();
    if (db) pass(`MySQL database "${db.database}" on ${db.host}`);
    else warn('No MySQL settings, so a SQLite file in DATA_DIR will be used.');
    if (db?.host === 'localhost') warn('On Hostinger use 127.0.0.1 instead of localhost.');
  } catch (error) { fail(error.message); }
  if (/^https:\/\/[^/]+$/.test(env.SITE_URL || '')) pass(`SITE_URL is ${env.SITE_URL}`);
  else fail('SITE_URL must look like https://www.example.com, without a slash at the end.');
  if ((env.SETUP_CODE || '').length >= 8) pass('SETUP_CODE is set'); else fail('SETUP_CODE is missing or shorter than 8 characters.');
  if (env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASSWORD) pass('Email alerts are configured'); else warn('Email alerts are off (SMTP_HOST, SMTP_USER, SMTP_PASSWORD).');
}

async function checkLive(base) {
  const origin = new URL(base).origin;
  if (origin.startsWith('https://')) pass('Uses https'); else warn('Does not use https.');
  const response = await fetch(`${origin}/api/health`);
  const health = await response.json().catch(() => null);
  if (!health) { fail(`${origin}/api/health did not answer correctly (status ${response.status}). Look at the app logs on your hosting.`); return; }
  if (health.checks.database) pass(`Database works (${health.databaseKind})`); else fail('The database does not work. Check the DB_ settings or DATABASE_URL.');
  if (health.checks.storage) pass('Picture storage works'); else fail(health.storageProblem);
  if (!health.checks.database) return;
  if (!health.setupDone) { fail(`Not set up yet. Open ${origin}/setup`); return; }
  pass('Owner account exists');
  if (health.emailConfigured) pass('Email alerts are configured'); else warn('Email alerts are off, so new enquiries only appear in the admin.');
  if (health.sampleItems) warn(`${health.sampleItems} example items are still visible to visitors.`);
  if (health.testAddress) warn('This is a test address, so the site is hidden from Google. Set SITE_URL when you connect your real domain.');
  const { pages, problems } = await checkSite(origin, { testAddress: health.testAddress });
  const canonical = pages['/']?.canonical;
  if (canonical && new URL(canonical).origin !== origin) fail(`SITE_URL points to ${new URL(canonical).origin}, not to this address.`);
  if (problems.length) problems.forEach(fail); else pass(`SEO check passed on ${Object.keys(pages).length} pages`);
}

const target = process.argv[2];
console.log(target ? `Checking ${target}` : 'Checking this computer');
try {
  if (target) await checkLive(target); else checkLocal();
} catch (error) {
  fail(`${error.message}${error.cause ? ` (${error.cause.code || error.cause.message})` : ''}`);
}
console.log(failed ? `${failed} to fix.` : 'Ready.');
process.exitCode = failed ? 1 : 0;
