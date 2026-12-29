// Talks to Hostinger through its official command line tool (https://github.com/hostinger/api-cli, MIT).
// It is downloaded into .tools/, compared with a known checksum, and never used without a sign-in by the user.
import { spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { WINDOWS } from './tools.js';

const VERSION = '11.2.0';
const CHECKSUMS = {
  'darwin-amd64': 'bd46b133831ccfb1aef81a987ea932bda0fe3a87249f8d40f78c7d7e220c7cf7',
  'darwin-arm64': 'b4889c3acde0d7867cf265e1e858a314743fd63f5bac63d115c05ea63cc81707',
  'linux-amd64': 'f0c7f341e8e98ae258aa742b404b37e12b2ad48a67c604b4216ddffc37c0049e',
  'linux-arm64': '984f6e2ffa9c993bea702c9828f72236aae1ac32f743bc29a042bae42edc5273',
  'windows-amd64': '2b1dded1a782b1d5337b18b1f29d5ac03d8da495d18c0d5f5c375e193a4e5686',
  'windows-arm64': '4be1b179780619a03683bcc5f54ed9b29c72d83b3bdc375a441643adf4119214',
};
const FOLDER = path.resolve('.tools', `hostinger-${VERSION}`);
const PROGRAM = process.env.OSB_HOSTINGER_CLI || path.join(FOLDER, WINDOWS ? 'hostinger.exe' : 'hostinger');

export async function installCli() {
  if (fs.existsSync(PROGRAM)) return;
  const system = `${{ win32: 'windows' }[process.platform] || process.platform}-${{ x64: 'amd64' }[process.arch] || process.arch}`;
  if (!CHECKSUMS[system]) throw new Error(`Hostinger's tool is not available for this computer (${system}). Use docs/HOSTINGER.md instead.`);
  const name = `hostinger-${VERSION}-${system}.tar.gz`;
  const response = await fetch(`https://github.com/hostinger/api-cli/releases/download/v${VERSION}/${name}`);
  if (!response.ok) throw new Error(`Hostinger's tool could not be downloaded (${response.status}). Check your internet and try again.`);
  const file = Buffer.from(await response.arrayBuffer());
  if (crypto.createHash('sha256').update(file).digest('hex') !== CHECKSUMS[system]) throw new Error('The downloaded Hostinger tool is not the expected file, so it was not used.');
  fs.mkdirSync(FOLDER, { recursive: true });
  fs.writeFileSync(path.join(FOLDER, name), file);
  // Windows has its own tar. A tar from Git Bash would read "C:" as the name of another computer.
  const tar = WINDOWS ? path.join(process.env.SystemRoot, 'System32', 'tar.exe') : 'tar';
  const { status } = spawnSync(tar, ['-xzf', name, path.basename(PROGRAM)], { cwd: FOLDER, stdio: 'inherit' });
  fs.rmSync(path.join(FOLDER, name));
  if (status !== 0) throw new Error('The Hostinger tool could not be unpacked.');
}

/** Runs one command. Its progress is shown to the user; its JSON answer is returned. */
export function hostinger(args, { input, quiet = false, allowError = false } = {}) {
  const command = PROGRAM.endsWith('.mjs') ? [process.execPath, PROGRAM] : [PROGRAM];
  const result = spawnSync(command[0], [...command.slice(1), ...args, '--no-input', '--format', 'json'], {
    encoding: 'utf8', input, maxBuffer: 64e6, stdio: [input === undefined ? 'ignore' : 'pipe', 'pipe', quiet ? 'pipe' : 'inherit'],
  });
  if (result.error) throw result.error;
  let data = null;
  try { data = JSON.parse(result.stdout); } catch { /* some commands answer with text */ }
  if (result.status !== 0 && !allowError) throw new Error(data?.error || data?.message || result.stderr?.trim() || `Hostinger answered with an error (${args.slice(0, 3).join(' ')}).`);
  return { ok: result.status === 0, data, text: result.stdout };
}

// Other commands open the browser by themselves when nobody is signed in, so always ask this first.
export const signedIn = () => !/not signed in|expired \(/.test(hostinger(['auth', 'status'], { quiet: true }).text) || Boolean(process.env.HOSTINGER_API_TOKEN);
export function signIn() {
  const command = PROGRAM.endsWith('.mjs') ? [process.execPath, PROGRAM] : [PROGRAM];
  return spawnSync(command[0], [...command.slice(1), 'auth', 'login'], { stdio: 'inherit' }).status === 0;
}

const rows = (data) => (Array.isArray(data) ? data : data?.data || []);
export const orders = () => rows(hostinger(['hosting', 'orders', 'list', '--all', '--statuses', 'active']).data);
export const settingNames = (domain) => rows(hostinger(['hosting', 'nodejs', 'list-environment-variables', domain]).data).map((item) => item.key || item.name || item);
export const saveSettings = (domain, values) => hostinger(['hosting', 'nodejs', 'replace-environment-variables', domain, '--env-vars', '-', '--yes'],
  { input: JSON.stringify(Object.entries(values).filter(([, value]) => value).map(([key, value]) => ({ key, value }))) });
export const createDatabase = (domain) => hostinger(['hosting', 'databases', 'setup-website', domain, '--yes']);
export const restart = (domain) => hostinger(['hosting', 'nodejs', 'restart-application', domain, '--yes'], { allowError: true });
export function upload({ domain, create, order, message, dryRun }) {
  const args = ['up', '.', '--source', 'upload', '--type', 'nodejs', '--app-type', 'next', '--build-script', 'build', '--output-directory', '.next', '--package-manager', 'npm', '--node-version', '22', '--message', message, '--yes'];
  if (create) args.push('--create');
  if (domain) args.push('--domain', domain);
  if (order) args.push('--order-id', String(order));
  if (dryRun) args.push('--dry-run');
  return hostinger(args, { allowError: true }).data || { error: 'Hostinger gave no answer. Look at the text above.' };
}
