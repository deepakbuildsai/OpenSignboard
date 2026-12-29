// Checks that this website is ready for visitors, whatever kind of business it is for:
//   npm run check
// It reads the design rules, builds the site, starts a private copy with an empty database,
// and uses it like an owner and a visitor. Your own content is not touched.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import sharp from 'sharp';
import types from '../content/index.js';
import config from '../site.config.js';
import { OWNER, SETUP_CODE, startSite } from '../tests/helpers.js';
import { checkDesign } from './check-design.js';
import { docDiffers } from './lib/design.js';
import { checkSite } from './seo-check.js';

const step = async (label, work) => {
  process.stdout.write(`… ${label}`);
  try {
    await work();
    process.stdout.write(`\r✓ ${label}\n`);
  } catch (error) {
    process.stdout.write(`\r✗ ${label}\n\n${error.report || error.stack}\n`);
    process.exitCode = 1;
    throw error;
  }
};
const report = (problems) => { if (problems.length) throw Object.assign(new Error(), { report: problems.map((p) => `  ${p}`).join('\n') }); };

let site;
try {
  await step('The pages follow the design rules', () => report(checkDesign()));
  if (fs.existsSync('DESIGN.md') && docDiffers(fs.readFileSync('DESIGN.md', 'utf8'), config.theme).length) console.log('  Note: the colours in site.config.js differ from DESIGN.md. Choose a design with npm run design, or correct DESIGN.md, so that AI helpers follow the right one.');
  await step('The website can be built', () => {
    const { status, stdout, stderr } = spawnSync(process.execPath, ['node_modules/next/dist/bin/next', 'build'], { encoding: 'utf8' });
    if (status !== 0) report(`${stdout}\n${stderr}`.split('\n').slice(-60));
  });
  await step('It starts, and setup needs the right code', async () => {
    site = await startSite();
    const setup = { name: 'Check', phone: '+91 98765 43210', ...OWNER, samples: true };
    assert.equal((await site.request('POST', '/api/setup', { ...setup, code: 'wrong' })).status, 403);
    const done = await site.request('POST', '/api/setup', { ...setup, code: SETUP_CODE });
    const answer = await done.text();
    assert.equal(done.status, 200, answer);
    if (JSON.parse(answer).samplesFailed) report(['The example content in content/samples.js could not be loaded:', ...site.log().split('\n').filter((line) => line.includes('[setup]')).slice(-3)]);
  });
  await step('Every public page works and passes the SEO check', async () => {
    const { pages, problems } = await checkSite(site.base);
    const reasons = [...new Set([...site.log().matchAll(/^.*Error: .*$/gm)].map(([line]) => line.trim().slice(0, 300)))].slice(0, 5);
    report(problems.length && reasons.length ? [...problems, '', 'Reason given by the website:', ...reasons] : problems);
    for (const [path, page] of Object.entries(pages)) if (page.words < 20) report([`${path}  is almost empty in the HTML. Load its content on the server`]);
  });
  await step('Every admin screen opens', async () => {
    for (const path of ['', '/enquiries', '/pictures', '/seo', '/settings', '/people', '/backup', '/account', ...types.flatMap((type) => [`/content/${type.name}`, `/content/${type.name}/new`])]) {
      assert.equal((await site.request('GET', `/admin${path}`)).status, 200, `/admin${path} does not open`);
    }
  });
  await step('Pictures and enquiries are saved', async () => {
    const photo = await sharp({ create: { width: 900, height: 600, channels: 3, background: '#c63' } }).jpeg().toBuffer();
    const { image } = await (await site.request('POST', '/api/admin/images', photo)).json();
    assert.equal((await site.request('GET', `/media/${image.id}-900.webp`)).status, 200);
    const sent = await site.request('POST', '/api/enquiries', { name: 'Asha', phone: '+91 98765 43210', message: 'Hello', page: '/' });
    assert.equal(sent.status, 200, await sent.text());
    assert.match(await (await site.request('GET', '/admin/enquiries')).text(), /Asha/);
  });
  await step('Visitors cannot open the admin or private files', async () => {
    site.forgetCookie();
    for (const path of ['/api/admin/images', '/api/admin/backup', '/api/admin/enquiries.csv']) assert.equal((await site.request('GET', path)).status, 401, path);
    assert.doesNotMatch(await (await site.request('GET', '/admin/enquiries')).text(), /Asha/);
    for (const path of ['/.env', '/package.json', '/data/site.db', '/launch/hosting-settings.env']) assert.notEqual((await site.request('GET', path)).status, 200, path);
  });
  console.log('\nReady for visitors.');
} catch { /* already reported */ } finally {
  if (site) { await site.stop(); fs.rmSync(site.dataDir, { recursive: true, force: true }); }
}
