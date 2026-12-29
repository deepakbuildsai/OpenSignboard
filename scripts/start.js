// The menu behind the double-click files. It installs what is missing, starts the website on this computer
// and offers the next steps, so nobody has to remember commands.
import { spawn, spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import readline from 'node:readline/promises';
import { openBrowser, WINDOWS } from './lib/tools.js';

process.chdir(path.resolve(import.meta.dirname, '..'));
const lines = readline.createInterface({ input: process.stdin, output: process.stdout });
let finished = false;
const closed = new Promise((resolve) => { lines.once('close', () => { finished = true; resolve('q'); }); });
/** Without a keyboard, for example in automatic tests, every question gets "q", which means no and quit. */
const ask = async (question) => {
  if (finished) return 'q';
  try { return (await Promise.race([lines.question(question), closed])).trim(); } catch { return 'q'; }
};
const yes = async (question) => /^(y|yes)?$/i.test(await ask(`${question} [Y/n] `));
const run = (command, args, options = {}) => spawnSync(command, args, { stdio: 'inherit', ...options }).status === 0;
/** Runs a program that asks its own questions. The menu must not listen to the keyboard meanwhile. */
const runAsking = (command, args, options) => { lines.pause(); const ok = run(command, args, options); lines.resume(); return ok; };
const node = (...args) => runAsking(process.execPath, args);
const has = (command) => spawnSync(WINDOWS ? 'where' : 'which', [command], { stdio: 'ignore' }).status === 0;

function installParts() {
  const wanted = crypto.createHash('sha256').update(fs.readFileSync('package-lock.json')).digest('hex');
  const marker = path.join('node_modules', '.opensignboard');
  if (fs.existsSync(marker) && fs.readFileSync(marker, 'utf8') === wanted) return;
  console.log('Installing the parts of the website. This needs internet and can take a few minutes.');
  // npm is a .cmd file on Windows, which only starts through a shell. The arguments are fixed text.
  if (!run('npm ci --no-audit --no-fund', [], { shell: true })) {
    console.error('\n✗ The installation failed. Check your internet connection, close other programs that use this folder, and start again.');
    process.exit(1);
  }
  fs.writeFileSync(marker, wanted);
}

/** A local history lets the owner and the AI helper undo changes. Nothing is uploaded. */
async function offerHistory() {
  if (fs.existsSync('.git') || fs.existsSync(path.join('.tools', 'no-history'))) return;
  console.log('\nA history of your changes lets you say "undo that" to your AI helper. It uses the free program Git and stays on this computer.');
  if (!(await yes('Keep a history?'))) { fs.mkdirSync('.tools', { recursive: true }); fs.writeFileSync(path.join('.tools', 'no-history'), ''); return; }
  if (!has('git')) {
    if (WINDOWS && has('winget')) runAsking('winget', ['install', '--id', 'Git.Git', '-e', '--source', 'winget']);
    else if (process.platform === 'darwin') runAsking('xcode-select', ['--install']);
    else console.log(WINDOWS ? 'Install Git from https://git-scm.com/downloads/win' : 'Install Git with your software centre, or for example: sudo apt install git');
    console.log('When Git is installed, close this window and start again. The website works without it, too.');
    return;
  }
  const as = ['-c', 'user.name=OpenSignboard', '-c', 'user.email=history@localhost', '-c', 'commit.gpgsign=false'];
  const quiet = { stdio: 'ignore' };
  const ok = run('git', ['init', '-b', 'main'], quiet) && run('git', ['add', '-A'], quiet) && run('git', [...as, 'commit', '-m', 'Start'], quiet);
  console.log(ok ? '✓ History is on.' : 'The history could not be started. The website works without it.');
}

let site = null;
function startWebsite() {
  return new Promise((resolve) => {
    fs.mkdirSync('.tools', { recursive: true });
    let text = '';
    site = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'dev'], { stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, NO_COLOR: '1', FORCE_COLOR: '0' } });
    const log = fs.createWriteStream(path.join('.tools', 'website.log'));
    const read = (chunk) => {
      log.write(chunk);
      if (text.length < 20_000) text += chunk;
      const url = text.match(/Local:\s+(http:\/\/localhost:\d+)/)?.[1];
      if (url) resolve(url);
    };
    site.stdout.on('data', read);
    site.stderr.on('data', read);
    site.once('exit', () => {
      site = null;
      // Next.js names the address when this folder is running already, for example in another window.
      const other = text.match(/http:\/\/localhost:\d+/)?.[0];
      if (!other) console.error(`\n✗ The website did not start:\n${text.split('\n').slice(-15).join('\n')}`);
      resolve(other || '');
    });
  });
}
function stopWebsite() {
  if (!site) return;
  if (WINDOWS) spawnSync('taskkill', ['/pid', String(site.pid), '/t', '/f'], { stdio: 'ignore' });
  else site.kill();
}
process.once('exit', stopWebsite);
for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.once(signal, () => process.exit(0));

const PROMPT = 'I am not a programmer. Help me build my website, step by step.';
async function aiHelper() {
  const own = [path.join(os.homedir(), '.local', 'bin', WINDOWS ? 'claude.exe' : 'claude')].find((file) => fs.existsSync(file));
  const claude = has('claude') ? 'claude' : own;
  const found = [claude && ['Claude Code', claude], has('codex') && ['Codex', 'codex']].filter(Boolean);
  if (found.length) {
    const [name, command] = found.length === 1 ? found[0] : found[(await ask('1. Claude Code   2. Codex   Which one? ')) === '2' ? 1 : 0];
    console.log(`\nOpening ${name}. Describe your business in your own words. To come back here, leave ${name} with /exit.\n`);
    runAsking(command, [PROMPT], { shell: WINDOWS && command === 'codex' });
    return;
  }
  console.log(`
The easiest way is an app with a window:
  1. Install the Claude app: https://claude.com/download (a paid plan is needed for Code)
  2. Open the Code tab, choose Local, then "Open folder", and select:
     ${process.cwd()}
  3. Write: ${PROMPT}

Other AI programs that can edit a folder, such as Codex or Cursor, work too. They find the rules in AGENTS.md.`);
  if (await yes('\nOr install Claude Code for this window now, with the official installer from claude.ai?')) {
    const ok = WINDOWS ? runAsking('powershell', ['-NoProfile', '-Command', 'irm https://claude.ai/install.ps1 | iex']) : runAsking('bash', ['-c', 'set -o pipefail; curl -fsSL https://claude.ai/install.sh | bash']);
    console.log(ok ? '✓ Installed. Choose this step again to open it.' : 'The installation did not finish. Use the app instead.');
  } else openBrowser('https://claude.com/download');
}

console.log('\nOpenSignboard\n');
installParts();
const firstTime = !fs.existsSync('data');
await offerHistory();
console.log('\nStarting your website…');
const url = await startWebsite();
if (!url) process.exit(1);
console.log(`✓ Your website runs on this computer: ${url}`);
if (firstTime) console.log('  It shows an example business. Choose one that is closer to yours with step 7, or let your AI helper change it (step 3).');
openBrowser(url);

for (;;) {
  const online = fs.existsSync(path.join('launch', 'website.json'));
  const choice = await ask(`
  1. Open my website
  2. Open the admin, to change texts, prices and pictures
  3. Design it with AI
  4. Check it for problems
  5. ${online ? 'Update my website on the internet' : 'Put it on the internet (Hostinger)'}
  6. Upload my brand and design my website (optional)
  7. Start from an example: restaurant, shop, clinic, coaching…
  8. Quit

What would you like to do? `);
  if (choice === '1') openBrowser(url);
  else if (choice === '2') openBrowser(`${url}/admin`);
  else if (choice === '3') await aiHelper();
  else if (choice === '4') node('scripts/check.js');
  else if (choice === '5') node('scripts/deploy.js');
  else if (choice === '6') node('scripts/design.js');
  else if (choice === '7') node('scripts/example.js');
  else if (choice === '8' || /^q/i.test(choice)) break;
}
lines.close();
process.exit(0);
