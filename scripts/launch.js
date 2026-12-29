// Prepares the files for uploading by hand, at Hostinger or another host:
//   npm run launch
// For Hostinger, npm run deploy does the whole job.
// It checks the project, asks a few questions, and writes two files into the launch/ folder:
//   website.zip             upload this (or connect your GitHub repository instead)
//   hosting-settings.env    import this as environment variables. Keep it private.
// Run it again after changes to make a new ZIP. Your answers and codes are kept.
// For AI agents: npm run launch -- --domain www.example.com --name example [--mailbox hello@example.com]
// No domain yet: npm run launch -- --temporary. Later, run it again with --domain.
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { zipSync } from 'fflate';
import { ask, checkWebsite, cleanDomain, isDomain, readSettings, SETTINGS, stop, writeSettings } from './lib/tools.js';

const OUT = 'launch';
const ZIP = path.join(OUT, 'website.zip');
const MAX_MB = 50; // Hostinger's limit for an uploaded ZIP
// Only at the top of the project. A folder with the same name deeper inside belongs to the code.
const SKIP_TOP = new Set(['node_modules', '.next', '.git', 'data', OUT, 'tests', '.github', '.tools', '.hostinger', 'look']);

const { values: flags } = parseArgs({ options: { domain: { type: 'string' }, name: { type: 'string' }, mailbox: { type: 'string' }, temporary: { type: 'boolean' }, 'skip-checks': { type: 'boolean' } } });

function collect(folder = '.', files = {}) {
  for (const item of fs.readdirSync(folder, { withFileTypes: true })) {
    const file = path.posix.join(folder, item.name);
    if (folder === '.' && SKIP_TOP.has(item.name)) continue;
    if (/^\.env($|\.)/.test(item.name) && item.name !== '.env.example') continue; // passwords stay here
    if (/\.(zip|log|pem|key|db|db-wal|db-shm)$/.test(item.name) || item.name === '.DS_Store') continue;
    if (item.isDirectory()) collect(file, files);
    else if (item.isFile()) files[file] = fs.readFileSync(file);
  }
  return files;
}

const isMailbox = (text) => /^[^\s@"'#]+@[^\s@"'#]+\.[a-z]{2,}$/i.test(text);

async function questions(old) {
  const oldDomain = cleanDomain(old.SITE_URL);
  const answers = { domain: cleanDomain(flags.domain || ''), name: flags.name || '', mailbox: flags.mailbox || '' };
  if (flags.temporary && answers.domain) stop('Use --domain or --temporary, not both.');
  if (flags.temporary && oldDomain) stop(`This website already has the address ${oldDomain}.`);
  if (!answers.domain && !flags.temporary && process.stdin.isTTY) {
    do answers.domain = cleanDomain(await ask(`Website address${oldDomain ? ` [${oldDomain}]` : ', for example www.example.com (Enter if you will use a temporary one)'}: `) || oldDomain);
    while (answers.domain && !isDomain(answers.domain));
    answers.temporary = !answers.domain;
    if (!old.SMTP_USER) answers.mailbox = await ask('Mailbox that sends you new enquiries, for example hello@example.com (Enter to skip): ');
  }
  answers.domain ||= oldDomain;
  answers.temporary = !answers.domain && Boolean(flags.temporary || answers.temporary || old.DATA_DIR);
  if (!answers.temporary && !isDomain(answers.domain)) stop('A website address is needed, for example: npm run launch -- --domain www.example.com\n  No domain yet? npm run launch -- --temporary');
  if (answers.mailbox && !isMailbox(answers.mailbox)) stop(`"${answers.mailbox}" is not an email address.`);
  return answers;
}

console.log('\nOpenSignboard launch\n');
const first = !fs.existsSync(SETTINGS);
const old = readSettings();
const answers = await questions(old);

if (!flags['skip-checks']) checkWebsite();

fs.mkdirSync(OUT, { recursive: true });
const zip = zipSync(collect(), { level: 9 });
if (zip.length > MAX_MB * 1024 * 1024) stop(`The website is ${Math.round(zip.length / 1048576)} MB, but the limit for uploads is ${MAX_MB} MB. Remove large files such as videos from the project folder.`);
fs.writeFileSync(ZIP, zip);
const { SETUP_CODE } = writeSettings(old, answers);
const address = answers.domain || 'YOUR-TEMPORARY-ADDRESS';
const newDomain = !first && !old.SITE_URL && answers.domain;

console.log(`
✓ ${ZIP} (${(zip.length / 1048576).toFixed(1)} MB)
✓ ${SETTINGS}
`);
console.log(first ? `Next, on Hostinger (details: docs/HOSTINGER.md):

  1. hPanel > Websites > Add website > I need a new site > Web app.
     ${answers.domain ? `Choose ${answers.domain}.` : 'Click "Continue with temporary domain".'}
  2. Upload your files: ${ZIP}. Settings: Next.js, Node.js 22, build command "npm run build", output folder ".next".
  3. Environment variables > Import .env: ${SETTINGS}${answers.mailbox ? '\n     Then type the mailbox password as SMTP_PASSWORD.' : ''}
  4. Press Deploy and wait until it is finished.
  5. Websites > Manage site > Databases > Hostinger MySQL > Create > Add to app.
     Then restart the app: the menu next to Redeploy > Restart. Do this before the next step.
  6. Open https://${address}/api/health and check that it says "databaseKind":"mysql".
     Then open https://${address}/setup
     Your setup code: ${SETUP_CODE}

  Check the result:  npm run doctor -- https://${address}

A deploy replaces the files of the website you choose. Do not choose one you want to keep.
` : `To update the website:

  1. Admin > Backup > Download a backup.
  2. Upload ${ZIP} to the same website on your hosting and deploy.${newDomain ? `
  3. Connect ${newDomain} in hPanel, set SITE_URL to https://${newDomain} and restart the app.
     Leave DATA_DIR as it is: your pictures are in that folder.` : ''}
  ${newDomain ? 4 : 3}. npm run doctor -- https://${address}

Your content, pictures and settings stay.
`);
