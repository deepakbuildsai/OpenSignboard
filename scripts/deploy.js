// Puts the website online at Hostinger, or updates it:
//   npm run deploy
// The first time it creates a new website with a free temporary address, the settings and the MySQL database.
// After that it only replaces the program files. Content, pictures, settings and database stay.
// Options: --site <address>   update an OpenSignboard website that you put online by hand
//          --domain <domain>  first time only: use your own domain at once
//          --order <number>   which hosting plan, if you have several
//          --message "<text>" what changed, shown in Hostinger's history
//          --dry-run          show the plan, change nothing
//          --yes              do not ask. Only for AI agents, after the user has agreed to this website
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import { parseArgs } from 'node:util';
import * as host from './lib/hostinger.js';
import { ask, checkWebsite, cleanDomain, confirm, isDomain, openBrowser, readSettings, stop, writeSettings } from './lib/tools.js';

const { values: flags } = parseArgs({ options: {
  site: { type: 'string' }, domain: { type: 'string' }, order: { type: 'string' }, message: { type: 'string' },
  'dry-run': { type: 'boolean' }, yes: { type: 'boolean' }, 'skip-checks': { type: 'boolean' },
} });
const REMEMBERED = path.join('launch', 'website.json'); // which website belongs to this folder
const remember = (domain) => { fs.mkdirSync('launch', { recursive: true }); fs.writeFileSync(REMEMBERED, `${JSON.stringify({ domain }, null, 2)}\n`); };
const remembered = () => { try { return JSON.parse(fs.readFileSync(REMEMBERED, 'utf8')).domain; } catch { return ''; } };
const WAIT = Number(process.env.OSB_WAIT_MS || 5000);
const agreed = async (question) => flags.yes || (await confirm(question));

const BASE = (domain) => process.env.OSB_TEST_ORIGIN || `https://${domain}`;
async function health(domain) {
  try {
    const answer = await (await fetch(`${BASE(domain)}/api/health`, { signal: AbortSignal.timeout(15_000), redirect: 'manual' })).json();
    return answer?.checks && 'database' in answer.checks && 'storage' in answer.checks ? answer : null;
  } catch { return null; }
}
async function until(domain, ready, tries) {
  let last = null;
  for (let i = 0; i < tries; i++) {
    last = await health(domain);
    if (last && ready(last)) return last;
    await wait(WAIT);
  }
  return last;
}

async function choosePlan() {
  if (flags.order) return flags.order;
  const plans = host.orders();
  if (!plans.length) stop('Your Hostinger account has no active web hosting plan. Buy one at https://www.hostinger.com/web-apps-hosting, then run this again.');
  if (plans.length === 1) return plans[0].id;
  const names = plans.map((plan, i) => `  ${i + 1}. ${(plan.plan?.name || 'plan').replaceAll('_', ' ')} (number ${plan.id})`).join('\n');
  if (!process.stdin.isTTY) stop(`There are several hosting plans. Ask the user which one, then add --order <number>:\n${names}`);
  const choice = plans[Number(await ask(`\nYou have several hosting plans:\n${names}\nWhich one? `)) - 1];
  return choice ? choice.id : stop('No plan was chosen. Nothing was changed.');
}

console.log('\nOpenSignboard: put the website online\n');
const own = cleanDomain(flags.domain);
if (flags.domain && !isDomain(own)) stop(`"${flags.domain}" is not a web address.`);
const linked = cleanDomain(flags.site) || remembered();
if (own && linked) stop(`This folder already belongs to ${linked}. To use your own domain, follow "From the temporary address to your own domain" in docs/HOSTINGER.md.`);

await host.installCli();
if (!host.signedIn()) {
  if (flags['dry-run']) { console.log('Plan: sign in to Hostinger in the browser first. Then a new website is created, or the one of this folder is updated.'); process.exit(0); }
  console.log('Hostinger must know that it is you. Your browser opens: sign in and allow access.\nThis computer stays signed in, so you can update the website later.');
  if (!(await agreed('Open the browser now?'))) stop('Nothing was changed.');
  if (!host.signIn()) stop('The sign-in did not work. Nothing was changed.');
}

// A deploy erases the files of a website, so only a website that is already OpenSignboard, or that this folder created, is accepted.
if (linked && linked !== remembered() && !(await health(linked))) stop(`${linked} is not a running OpenSignboard website, and an update would erase it. Nothing was changed.\n  For a new website, run: npm run deploy`);
const message = (flags.message || (linked ? 'Update the website' : 'First version')).slice(0, 200);
const order = linked ? null : await choosePlan();

if (flags['dry-run']) {
  console.log(linked ? `Plan: update the program files of ${linked}. Content, pictures and settings stay.` : `Plan: create a new website ${own ? `for ${own}` : 'with a free temporary address'}, its settings and a MySQL database. Existing websites are not touched.`);
  if (linked) {
    const plan = host.upload({ domain: linked, message, dryRun: true });
    console.log(plan.error ? `✗ ${plan.error}` : `${plan.files} files. Left out: ${(plan.skippedFiles || []).join(', ') || 'nothing private found'}`);
  }
  process.exit(0);
}

if (!(await agreed(linked ? `Update https://${linked} now? Content and pictures stay.` : `Create a new website ${own ? `for ${own}` : 'with a free temporary address'}? It uses one website place of your plan. Your other websites are not touched.`))) stop('Nothing was changed.');
const ignored = fs.existsSync('.gitignore') ? fs.readFileSync('.gitignore', 'utf8') : '';
if (!['/data/', '/launch/', '.env'].every((line) => ignored.split(/\r?\n/).includes(line))) stop('The file .gitignore is missing or was changed. It keeps your local data and codes out of the upload, so nothing was uploaded.');
if (!flags['skip-checks']) checkWebsite();

console.log('\nUploading. Hostinger then builds the website, which takes a few minutes.');
const result = host.upload(linked ? { domain: linked, message } : { create: true, domain: own, order, message });
const domain = result.domain || linked;
if (domain) remember(domain); // also after a failed build, so the next try uses the same website
if (result.error) stop(`${result.error}\n  ${domain ? `The website ${domain} exists, but it is not ready. ` : ''}Copy the text above into your AI helper. After the fix, run npm run deploy again.`);

// The next steps look at what is there already, so running this again after a problem is safe.
let names = host.settingNames(domain);
if (!names.includes('DATA_DIR')) {
  if (names.length) stop(`${domain} has other settings already (${names.join(', ')}). To keep them, import launch/hosting-settings.env by hand: docs/HOSTINGER.md, step 2.`);
  console.log('Adding the settings.');
  // Written to launch/ first, so a second try uses the same folder and code.
  host.saveSettings(domain, writeSettings(readSettings(), { domain: own || cleanDomain(readSettings().SITE_URL) }));
  names = host.settingNames(domain);
}
if (!names.includes('DATABASE_URL') && !names.includes('DB_NAME')) {
  console.log('Creating the database.');
  host.createDatabase(domain);
}

console.log('Waiting for the website to start.');
const ready = (state) => state.ok && state.databaseKind === 'mysql';
let state = await until(domain, ready, 12);
if (!state || !ready(state)) {
  host.restart(domain);
  state = await until(domain, ready, 24);
}
if (!state) stop(`https://${domain} does not answer yet. A new address can need some minutes. Open it later, or run: npm run doctor -- https://${domain}`);
if (!state.ok) stop(`The website runs, but something is missing: ${state.storageProblem || 'the database does not answer'}. Copy this into your AI helper.`);
if (state.databaseKind !== 'mysql') stop('The website runs, but it does not use the MySQL database yet. Do not add content. In hPanel, open the website and choose Restart, then run npm run deploy again.');

if (state.setupDone) {
  console.log(`\n✓ Updated: https://${domain}\n`);
  spawnSync(process.execPath, ['scripts/doctor.js', BASE(domain)], { stdio: 'inherit' });
} else {
  // The code stands after "#", which browsers do not send over the internet.
  const setup = `https://${domain}/setup#code=${encodeURIComponent(readSettings().SETUP_CODE || '')}`;
  console.log(`\n✓ Your website is online: https://${domain}\n\n  Last step: choose your password. Open this now:\n  ${setup}\n\n  ${own ? '' : 'It has a temporary address and is hidden from Google. Your own domain: docs/HOSTINGER.md\n  '}Later changes to the design: run npm run deploy again.\n`);
  openBrowser(setup);
}
