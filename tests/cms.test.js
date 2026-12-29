// Team accounts, two-step login, scheduling, versions, pictures, automatic copies and owner pages.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test, { after, before } from 'node:test';
import sharp from 'sharp';
import { codeAt } from '../core/totp.js';
import { checkSite } from '../scripts/seo-check.js';
import { OWNER, SETUP_CODE, startSite, testDatabase } from './helpers.js';

const { env, drop } = await testDatabase('cms');
const RESET_CODE = 'a-long-reset-code';
let site;
before(async () => {
  site = await startSite({ env: { ...env, RESET_CODE } });
  assert.equal((await site.request('POST', '/api/setup', { name: 'Test Travels', ...OWNER, code: SETUP_CODE, samples: true })).status, 200);
});
after(async () => { await site.stop(); await drop(); fs.rmSync(site.dataDir, { recursive: true, force: true }); });

const json = async (method, url, body) => { const response = await site.request(method, url, body); return { status: response.status, ...(await response.json()) }; };
const publicStatus = async (url) => (await fetch(site.base + url, { redirect: 'manual' })).status;
const PAGE = { title: 'Visa help', summary: 'We fill in the forms with you and check every paper before you go to the office.', body: 'Text one', status: 'published' };
const nowStep = () => Math.floor(Date.now() / 30_000);

test('owner pages live directly under the domain and can join the menu', async () => {
  const { entry } = await json('POST', '/api/admin/entries/pages', { ...PAGE, inMenu: true });
  assert.equal(entry.url, '/visa-help');
  assert.equal(await publicStatus('/visa-help'), 200);
  assert.match(await (await fetch(`${site.base}/services`)).text(), /<a href="\/visa-help">Visa help<\/a>/);
  // A page may not hide a part of the app, but "about" may replace the built-in text.
  assert.equal((await json('POST', '/api/admin/entries/pages', { ...PAGE, title: 'Admin' })).entry.slug, 'admin-2');
  assert.equal((await json('POST', '/api/admin/entries/pages', { ...PAGE, title: 'Services' })).entry.slug, 'services-2');
  const about = (await (await site.request('GET', '/admin/content/pages')).text()).match(/content\/pages\/(\d+)"[^>]*>About us</)[1];
  assert.equal((await json('PUT', `/api/admin/entries/pages/${about}`, { ...PAGE, title: 'Our story', slug: 'about', summary: 'Started in 2009 with one jeep, and still run by the same two people from Pune.' })).entry.url, '/about');
  assert.match(await (await fetch(`${site.base}/about`)).text(), /<h1>Our story<\/h1>/);
  assert.equal(await publicStatus('/no-such-page'), 404);
});

test('a planned page stays hidden until its time', async () => {
  const soon = new Date(Date.now() + 2500).toISOString();
  const { entry } = await json('POST', '/api/admin/entries/blog', { ...PAGE, title: 'Winter sale', publishAt: soon });
  assert.equal(await publicStatus(entry.url), 404);
  assert.doesNotMatch(await (await fetch(`${site.base}/sitemap.xml`)).text(), /winter-sale/);
  assert.match(await (await site.request('GET', entry.url)).text(), /Planned: visitors cannot see/);
  await new Promise((resolve) => { setTimeout(resolve, 2700); });
  assert.equal(await publicStatus(entry.url), 200);
  const later = new Date(Date.now() + 864e5).toISOString();
  await json('PUT', `/api/admin/entries/blog/${entry.id}`, { ...entry, publishAt: later });
  assert.equal(await publicStatus(entry.url), 404);
  await json('PUT', `/api/admin/entries/blog/${entry.id}`, { ...entry, publishAt: '' });
  assert.equal(await publicStatus(entry.url), 200);
});

test('an earlier version can be put back', async () => {
  const { entry } = await json('POST', '/api/admin/entries/pages', { ...PAGE, title: 'Versions' });
  await json('PUT', `/api/admin/entries/pages/${entry.id}`, { ...entry, body: 'Text two' });
  const html = await (await site.request('GET', `/admin/content/pages/${entry.id}`)).text();
  const version = html.match(new RegExp(`entries/pages/${entry.id}/versions/(\\d+)`))[1];
  assert.equal((await json('POST', `/api/admin/entries/pages/${entry.id}/versions/${version}`, {})).entry.body, 'Text one');
  assert.match(await (await fetch(`${site.base}/versions`)).text(), /Text one/);
  assert.equal((await json('POST', `/api/admin/entries/pages/${entry.id + 1000}/versions/${version}`, {})).status, 404);
});

test('unused pictures can be deleted, used ones cannot', async () => {
  const photo = await sharp({ create: { width: 700, height: 500, channels: 3, background: '#a33' } }).png().toBuffer();
  const { image } = await json('POST', '/api/admin/images', photo);
  const { entry } = await json('POST', '/api/admin/entries/pages', { ...PAGE, title: 'With picture', image: { ...image, alt: 'A "red" {wall}' } });
  const { images } = await json('GET', '/api/admin/images');
  assert.equal(images.find((item) => item.id === image.id).alt, 'A "red" {wall}');
  assert.equal((await json('DELETE', `/api/admin/images/${image.id}`)).status, 422);
  await site.request('DELETE', `/api/admin/entries/pages/${entry.id}`);
  assert.equal((await json('DELETE', `/api/admin/images/${image.id}`)).status, 200);
  assert.equal(fs.readdirSync(`${site.dataDir}/media`).filter((name) => name.startsWith(image.id)).length, 0);
});

test('a copy is made automatically and can be restored', async () => {
  let names = [];
  for (let i = 0; i < 40 && !names.length; i++) {
    names = fs.existsSync(`${site.dataDir}/backups`) ? fs.readdirSync(`${site.dataDir}/backups`).filter((name) => name.endsWith('.zip')) : [];
    await new Promise((resolve) => { setTimeout(resolve, 100); });
  }
  assert.match(names[0], /^auto-\d{4}-\d{2}-\d{2}\.zip$/);
  assert.equal(fs.statSync(`${site.dataDir}/backups/${names[0]}`).mode & 0o077, 0, 'only the website may read it');
  const file = Buffer.from(await (await site.request('GET', `/api/admin/backups/${names[0]}`)).arrayBuffer());
  assert.equal(file.toString('latin1', 0, 2), 'PK');
  const before = await (await site.request('GET', '/api/admin/backup')).arrayBuffer();
  assert.equal((await json('POST', `/api/admin/backups/${names[0]}/restore`, {})).status, 200);
  assert.equal((await json('POST', '/api/admin/restore', Buffer.from(before))).status, 200);
  assert.equal(await publicStatus('/visa-help'), 200);
  assert.equal((await site.request('GET', '/api/admin/backups/..%2Fsite.db')).status, 404);
});

test('an editor can work on content, but not on settings, people or backups', async () => {
  const editor = { email: 'editor@example.com', password: 'first password 1' };
  assert.equal((await json('POST', '/api/admin/users', { ...editor, role: 'king' })).status, 422);
  assert.equal((await json('POST', '/api/admin/users', { ...editor, role: 'editor' })).status, 200);
  assert.equal((await json('POST', '/api/admin/users', { ...editor, role: 'editor' })).status, 422);
  const owner = site.takeCookie();
  assert.equal((await json('POST', '/api/login', editor)).status, 200);
  assert.equal((await json('POST', '/api/admin/entries/pages', { ...PAGE, title: 'By the editor' })).status, 200);
  for (const [method, url] of [['PUT', 'settings'], ['POST', 'users'], ['DELETE', 'users/1'], ['GET', 'backup'], ['POST', 'restore'], ['GET', 'backups/auto-2026-01-01.zip'], ['GET', 'enquiries.csv'], ['DELETE', 'enquiries/1'], ['DELETE', 'samples'], ['POST', 'test-email'], ['DELETE', `images/${'a'.repeat(20)}`]]) {
    assert.equal((await site.request(method, `/api/admin/${url}`, method === 'GET' ? undefined : {})).status, 403, `${method} ${url}`);
  }
  for (const page of ['settings', 'people', 'backup']) assert.equal((await site.request('GET', `/admin/${page}`)).status, 404, page);
  const editorCookie = site.takeCookie(owner);
  const list = await (await site.request('GET', '/admin/people')).text();
  const id = list.match(/admin\/users\/(\d+)/)[1];
  assert.equal((await json('DELETE', `/api/admin/users/${id}`)).status, 200);
  site.takeCookie(editorCookie);
  assert.equal((await site.request('POST', '/api/admin/entries/pages', PAGE)).status, 401, 'a removed person is signed out at once');
  site.takeCookie(owner);
  assert.equal((await json('DELETE', '/api/admin/users/1')).status, 422, 'owners cannot remove themselves');
});

test('two-step login needs a fresh code, and recovery codes work once', async () => {
  const { secret, qr } = await json('GET', '/api/admin/two-step');
  assert.match(qr, /^<svg/);
  const wrong = codeAt(secret, nowStep()) === '000000' ? '111111' : '000000';
  assert.equal((await json('POST', '/api/admin/two-step', { secret, code: wrong, password: OWNER.password })).status, 422);
  assert.equal((await json('POST', '/api/admin/two-step', { secret, code: codeAt(secret, nowStep()), password: 'not my password' })).status, 422);
  const used = codeAt(secret, nowStep());
  const { codes } = await json('POST', '/api/admin/two-step', { secret, code: used, password: OWNER.password });
  assert.equal(codes.length, 8);
  await site.request('POST', '/api/logout');
  const first = await json('POST', '/api/login', OWNER);
  assert.deepEqual([first.status, first.needsCode], [401, true]);
  assert.equal((await json('POST', '/api/login', { ...OWNER, code: used })).status, 401, 'a code cannot be used twice');
  assert.equal((await json('POST', '/api/login', { ...OWNER, password: 'wrong password 1', code: codes[0] })).needsCode, undefined);
  assert.equal((await json('POST', '/api/login', { ...OWNER, code: codes[0] })).status, 200);
  await site.request('POST', '/api/logout');
  assert.equal((await json('POST', '/api/login', { ...OWNER, code: codes[0] })).status, 401);
  assert.equal((await json('POST', '/api/login', { ...OWNER, code: codeAt(secret, nowStep() + 1) })).status, 200);
});

test('a lost login can be reset with a code from the hosting settings only', async () => {
  await site.request('POST', '/api/logout');
  const password = 'my new password 2';
  assert.equal((await json('POST', '/api/reset-login', { email: OWNER.email, password, code: 'guess' })).status, 403);
  assert.equal((await json('POST', '/api/reset-login', { email: OWNER.email, password, code: RESET_CODE })).status, 200);
  await site.request('POST', '/api/logout');
  assert.equal((await json('POST', '/api/login', { email: OWNER.email, password })).status, 200, 'two-step login is off after a reset');
});

test('long lists are split into pages, and the site still passes the SEO check', async () => {
  await Promise.all(Array.from({ length: 30 }, (_, i) => json('POST', '/api/admin/entries/blog', { ...PAGE, title: `Note number ${i}`, summary: `${PAGE.summary} Part ${i}.` })));
  const first = await (await fetch(`${site.base}/blog`)).text();
  assert.match(first, /Page <!-- -->1<!-- --> of <!-- -->2|Page 1 of 2/);
  assert.match(await (await fetch(`${site.base}/blog?page=2`)).text(), /rel="canonical" href="https:\/\/www\.example\.com\/blog\?page=2"/);
  for (const title of ['admin-2', 'services-2', 'versions', 'by-the-editor', 'visa-help']) {
    const html = await (await site.request('GET', '/admin/content/pages')).text();
    const id = html.match(new RegExp(`content/pages/(\\d+)"[^>]*>${{ 'admin-2': 'Admin', 'services-2': 'Services', versions: 'Versions', 'by-the-editor': 'By the editor', 'visa-help': 'Visa help' }[title]}<`))[1];
    if (title !== 'visa-help') await site.request('DELETE', `/api/admin/entries/pages/${id}`);
  }
  const { problems } = await checkSite(site.base);
  assert.deepEqual(problems.filter((problem) => !/winter-sale/.test(problem)), []);
});

test('examples can be removed and added again, with their pictures', async () => {
  assert.equal((await json('DELETE', '/api/admin/samples')).status, 200);
  assert.equal((await json('GET', '/api/health')).sampleItems, 0);
  const added = await json('POST', '/api/admin/samples', {});
  assert.equal(added.status, 200, added.error);
  assert.ok((await json('GET', '/api/health')).sampleItems >= 13);
  const picture = (await (await site.request('GET', '/services')).text()).match(/\/media\/[a-z0-9]{20}-\d+\.webp/)[0];
  assert.equal((await site.request('GET', picture)).status, 200);
  assert.equal(await publicStatus('/about-2'), 404, 'the About page of the owner stays the only one');
  assert.equal((await json('POST', '/api/admin/samples', {})).status, 409);
});
