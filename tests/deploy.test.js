// Runs the deploy command against a stand-in for Hostinger, in a temporary folder.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { checkFile } from '../scripts/check-design.js';

const project = process.cwd();
/** A new project folder, an account, and a website that answers like the real one. */
async function start(t, extra = {}) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'osb-deploy-'));
  for (const item of ['scripts', 'core', 'tests', 'package.json']) fs.cpSync(path.join(project, item), path.join(folder, item), { recursive: true });
  fs.symlinkSync(path.join(project, 'node_modules'), path.join(folder, 'node_modules'), 'junction');
  fs.copyFileSync(path.join(project, '.gitignore'), path.join(folder, '.gitignore'));
  const file = path.join(folder, 'state.json');
  const write = (state) => fs.writeFileSync(file, JSON.stringify(state));
  const read = () => JSON.parse(fs.readFileSync(file, 'utf8'));
  write({ signedIn: true, orders: [{ id: 1, plan: { name: 'hostinger_business' } }], env: {}, calls: [], created: 0, uploads: 0, website: true, setupDone: false, ...extra });
  const server = http.createServer((request, response) => {
    const state = read();
    if (!state.website || request.url !== '/api/health') { response.writeHead(404).end('<html>another website</html>'); return; }
    const kind = state.env.DATABASE_URL ? 'mysql' : 'sqlite';
    response.end(JSON.stringify({ ok: Boolean(state.env.DATA_DIR), checks: { database: true, storage: Boolean(state.env.DATA_DIR) }, databaseKind: kind, setupDone: state.setupDone, testAddress: true }));
  });
  await new Promise((resolve) => { server.listen(0, '127.0.0.1', resolve); });
  t.after(() => { server.close(); fs.rmSync(folder, { recursive: true, force: true }); });
  const deploy = (...args) => new Promise((resolve) => {
    const child = spawn(process.execPath, ['scripts/deploy.js', '--skip-checks', ...args], {
      cwd: folder, stdio: ['ignore', 'pipe', 'pipe'],
      env: { ...process.env, FAKE_STATE: file, OSB_HOSTINGER_CLI: path.join(project, 'tests', 'fake-hostinger.mjs'), OSB_TEST_ORIGIN: `http://127.0.0.1:${server.address().port}`, OSB_WAIT_MS: '10', OSB_NO_BROWSER: '1' },
    });
    let text = '';
    child.stdout.on('data', (chunk) => { text += chunk; });
    child.stderr.on('data', (chunk) => { text += chunk; });
    child.once('exit', (code) => resolve({ code, text }));
  });
  return { folder, read, write, deploy };
}

test('the first deploy creates one website with settings and a database, the next one only updates it', async (t) => {
  const { folder, read, write, deploy } = await start(t);
  const first = await deploy('--yes');
  assert.equal(first.code, 0, first.text);
  const state = read();
  assert.equal(state.created, 1);
  assert.match(state.env.DATA_DIR, /^~\/website-[0-9a-f]{4}-data$/);
  assert.ok(state.env.DATABASE_URL);
  assert.match(first.text, new RegExp(`https://new-site\\.hostingersite\\.com/setup#code=${state.env.SETUP_CODE}`));
  assert.ok(!state.calls.some((call) => call.includes(state.env.SETUP_CODE)), 'the code must not be visible in the list of running programs');
  if (process.platform !== 'win32') assert.equal(fs.statSync(path.join(folder, 'launch', 'hosting-settings.env')).mode & 0o777, 0o600);

  write({ ...state, setupDone: true, calls: [] });
  const second = await deploy('--yes');
  assert.match(second.text, /Updated: https:\/\/new-site/);
  const after = read();
  assert.deepEqual([after.created, after.uploads], [1, 2]);
  assert.deepEqual(after.env, state.env);
  assert.ok(!after.calls.some((call) => /replace-environment|setup-website/.test(call)));
});

test('nothing happens without a yes, and no other website is ever replaced', async (t) => {
  const { read, deploy } = await start(t, { website: false });
  assert.equal((await deploy()).code, 1);
  const other = await deploy('--site', 'my-other-business.com', '--yes');
  assert.match(other.text, /not a running OpenSignboard website/);
  assert.equal((await deploy('--dry-run')).code, 0);
  assert.deepEqual([read().created, read().uploads], [0, 0]);
});

test('the browser is only opened for the sign-in after a yes', async (t) => {
  const { read, deploy } = await start(t, { signedIn: false });
  assert.equal((await deploy()).code, 1);
  assert.deepEqual(read().calls, ['auth status']);
  assert.equal((await deploy('--yes')).code, 0);
  assert.equal(read().surprise, undefined);
});

test('a failed build continues with the same website, and several plans need a choice', async (t) => {
  const { read, deploy } = await start(t, { failBuild: true, orders: [{ id: 1, plan: { name: 'a' } }, { id: 2, plan: { name: 'b' } }] });
  assert.match((await deploy('--yes')).text, /--order <number>/);
  assert.match((await deploy('--yes', '--order', '2')).text, /build failed/);
  const again = await deploy('--yes');
  assert.equal(again.code, 0, again.text);
  assert.equal(read().created, 1);
  assert.ok(read().env.DATABASE_URL);
});

test('a changed .gitignore stops the upload of private files', async (t) => {
  const { folder, read, deploy } = await start(t);
  fs.rmSync(path.join(folder, '.gitignore'));
  assert.match((await deploy('--yes')).text, /\.gitignore is missing/);
  assert.equal(read().uploads, 0);
});

test('the design check finds typical mistakes of AI agents', () => {
  const page = (code) => checkFile('app/(site)/menu/page.jsx', code).join('\n');
  assert.equal(page("import { list, pageMetadata } from '../../../core/site.jsx';\nexport const generateMetadata = () => pageMetadata({});\nexport default () => null;"), '');
  const bad = page("'use client';\nimport { getDb } from '../../../core/db.js';\nexport default () => <><img src='x' /><script src=\"https://cdn.example/x.js\" /><p dangerouslySetInnerHTML={{}} />{process.env.DB_PASSWORD}</>;");
  for (const word of ['core/db.js', '<img>', 'another website', 'dangerouslySetInnerHTML', 'process.env', 'client page', 'generateMetadata']) assert.ok(bad.includes(word), word);
  assert.match(checkFile('site/fonts.css', "@import url('https://fonts.googleapis.com/css2');").join(), /another website/);
});
