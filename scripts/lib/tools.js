// Small helpers shared by the scripts.
import { spawn, spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline/promises';
import { parseEnv } from 'node:util';

export const SETTINGS = path.join('launch', 'hosting-settings.env');
export const WINDOWS = process.platform === 'win32';

export function stop(text) {
  console.error(`\n✗ ${text}\n`);
  process.exit(1);
}

/** Asks one question. Without a terminal (AI agents, CI) nothing is asked and the fallback is used. */
export async function ask(question, fallback = '') {
  if (!process.stdin.isTTY) return fallback;
  const line = readline.createInterface({ input: process.stdin, output: process.stdout });
  try { return (await line.question(question)).trim() || fallback; } finally { line.close(); }
}
export const confirm = async (question) => /^y(es)?$/i.test(await ask(`${question} [y/N] `));

export const cleanDomain = (text) => String(text || '').trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '');
export const isDomain = (text) => /^([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/.test(text);

export const readSettings = () => (fs.existsSync(SETTINGS) ? parseEnv(fs.readFileSync(SETTINGS, 'utf8')) : {});

/** Writes the settings the hosting needs. Codes and the data folder are kept once they exist. */
export function writeSettings(old, { domain = '', name = '', mailbox = '' }) {
  const id = (name || domain.replace(/^www\./, '').split('.')[0] || `website-${crypto.randomBytes(2).toString('hex')}`)
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const smtpUser = mailbox || old.SMTP_USER || '';
  const lines = [
    '# Import this file as environment variables on your hosting. Do not share it or put it on GitHub.',
    domain ? `SITE_URL=https://${domain}` : '# Temporary address: the website is hidden from Google until you add SITE_URL=https://www.your-domain.com',
    // Never changed after the first time: a new folder would look like all pictures are gone.
    `DATA_DIR=${old.DATA_DIR || `~/${id}-data`}`,
    `SETUP_CODE=${old.SETUP_CODE || crypto.randomBytes(9).toString('base64url')}`,
  ];
  if (smtpUser) {
    lines.push(`SMTP_HOST=${old.SMTP_HOST || 'smtp.hostinger.com'}`, `SMTP_PORT=${old.SMTP_PORT || '465'}`, `SMTP_USER=${smtpUser}`);
    lines.push('# Type the password of this mailbox in the hosting panel, not here:', 'SMTP_PASSWORD=');
  }
  fs.mkdirSync('launch', { recursive: true });
  fs.writeFileSync(SETTINGS, `${lines.join('\n')}\n`, { mode: 0o600 });
  return readSettings();
}

/** Design rules, build, and a real test run of this website. Stops when something is wrong. */
export function checkWebsite() {
  const env = { ...process.env };
  delete env.TEST_DATABASE_URL;
  const result = spawnSync(process.execPath, ['scripts/check.js'], { stdio: 'inherit', env });
  if (result.status !== 0) stop('The check found a problem. Copy the text above into your AI helper and ask it to fix it. Nothing was changed on your hosting.');
}

export function openBrowser(url) {
  if (process.env.CI || process.env.OSB_NO_BROWSER) return;
  const [command, args] = WINDOWS ? ['rundll32', ['url.dll,FileProtocolHandler', url]] : process.platform === 'darwin' ? ['open', [url]] : ['xdg-open', [url]];
  const child = spawn(command, args, { stdio: 'ignore', detached: true });
  child.on('error', () => {}); // the address is always printed as well
  child.unref();
}
