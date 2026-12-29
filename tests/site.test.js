// Runs the built site and uses it like an owner and a visitor. Needs `npm run build` first.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test, { after, before } from 'node:test';
import sharp from 'sharp';
import { checkSite } from '../scripts/seo-check.js';
import { OWNER, SETUP_CODE, startSite, testDatabase } from './helpers.js';

const { env, drop } = await testDatabase('site');
let site;
let service;
before(async () => { site = await startSite({ env }); });
after(async () => { await site.stop(); await drop(); fs.rmSync(site.dataDir, { recursive: true, force: true }); });

const SERVICE = { title: 'Garden care, 3 hours', summary: 'We cut, water and tidy up, and take everything away with us when the work is done.', price: 9000, status: 'published' };
const setup = (extra = {}) => ({ name: 'Test Travels', phone: '+91 98765 43210', ...OWNER, code: SETUP_CODE, samples: true, ...extra });

test('a new site sends visitors to setup, and only the code opens it', async () => {
  const home = await site.request('GET', '/');
  assert.equal(home.status, 307);
  assert.equal(home.headers.get('location'), '/setup');
  assert.equal((await site.request('POST', '/api/setup', setup({ code: 'wrong' }))).status, 403);
  assert.equal((await site.request('POST', '/api/setup', setup({ password: 'short' }))).status, 422);
  assert.equal((await site.request('POST', '/api/setup', setup())).status, 200);
  assert.equal((await site.request('POST', '/api/setup', setup())).status, 409);
});

test('every public page passes the SEO check', async () => {
  const { pages, problems } = await checkSite(site.base);
  assert.deepEqual(problems, []);
  assert.ok(Object.keys(pages).length >= 14, `only ${Object.keys(pages).length} pages found`);
  assert.match(pages['/'].canonical, /^https:\/\/www\.example\.com\/?$/);
  const types = pages['/services/first-visit-and-advice'].jsonLd.map((item) => item['@type']);
  assert.ok(types.includes('Service') && types.includes('BreadcrumbList'));
});

test('content is in the HTML before any JavaScript runs', async () => {
  const html = await (await site.request('GET', '/services')).text();
  assert.match(html, /Regular service plan/);
});

test('a published service is live at once, with a clean address', async () => {
  const response = await site.request('POST', '/api/admin/entries/services', SERVICE);
  assert.equal(response.status, 200);
  service = (await response.json()).entry;
  assert.equal(service.url, '/services/garden-care-3-hours');
  assert.equal((await site.request('GET', service.url)).status, 200);
  assert.match(await (await site.request('GET', '/sitemap.xml')).text(), /garden-care-3-hours/);
  const twin = (await (await site.request('POST', '/api/admin/entries/services', SERVICE)).json()).entry;
  assert.equal(twin.slug, 'garden-care-3-hours-2');
  assert.equal((await site.request('DELETE', `/api/admin/entries/services/${twin.id}`)).status, 200);
  assert.equal((await site.request('GET', twin.url)).status, 404);
});

test('a renamed page forwards its old address, without chains', async () => {
  for (const slug of ['garden-help', 'garden-weekend']) {
    assert.equal((await site.request('PUT', `/api/admin/entries/services/${service.id}`, { ...service, slug })).status, 200);
  }
  for (const old of ['/services/garden-care-3-hours', '/services/garden-help']) {
    const response = await site.request('GET', old);
    assert.equal(response.status, 308);
    assert.equal(response.headers.get('location'), '/services/garden-weekend');
  }
});

test('drafts are visible to the owner only', async () => {
  const { entry } = await (await site.request('POST', '/api/admin/entries/services', { ...SERVICE, title: 'Secret plan', status: 'draft' })).json();
  const own = await site.request('GET', entry.url);
  assert.equal(own.status, 200);
  assert.match(await own.text(), /noindex/);
  assert.equal((await fetch(site.base + entry.url)).status, 404);
  assert.doesNotMatch(await (await fetch(`${site.base}/sitemap.xml`)).text(), /secret-plan/);
});

test('invalid content is refused with a message for the field', async () => {
  const response = await site.request('POST', '/api/admin/entries/services', { title: '', price: -5 });
  assert.equal(response.status, 422);
  const { fields } = await response.json();
  assert.ok(fields.title && fields.summary && fields.price);
});

test('uploads become small pictures without location data', async () => {
  const photo = await sharp({ create: { width: 2400, height: 1500, channels: 3, background: '#0b5a50' } }).withExif({ IFD3: { GPSLatitudeRef: 'N' } }).jpeg().toBuffer();
  const { image } = await (await site.request('POST', '/api/admin/images', photo)).json();
  assert.deepEqual(image.widths, [480, 960, 1600]);
  const response = await site.request('GET', `/media/${image.id}-960.webp`);
  assert.equal(response.headers.get('content-type'), 'image/webp');
  const meta = await sharp(Buffer.from(await response.arrayBuffer())).metadata();
  assert.equal(meta.width, 960);
  assert.equal(meta.exif, undefined);
  assert.equal((await site.request('POST', '/api/admin/images', Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script/></svg>'))).status, 422);
  assert.equal((await site.request('GET', '/media/..%2Fsite.db')).status, 404);
});

test('enquiries are saved from the form, with and without JavaScript', async () => {
  const good = { name: 'Asha <b>', phone: '98765 43210', time: 'Mornings', message: '=1+1', page: '/services' };
  assert.equal((await site.request('POST', '/api/enquiries', good)).status, 200);
  assert.equal((await site.request('POST', '/api/enquiries', { name: 'A' })).status, 422);
  const form = await site.request('POST', '/api/enquiries', new URLSearchParams({ ...good, name: 'Ravi' }).toString(), { 'Content-Type': 'application/x-www-form-urlencoded' });
  assert.equal(form.status, 303);
  assert.equal(form.headers.get('location'), '/thank-you');
  await site.request('POST', '/api/enquiries', { ...good, name: 'Bot', website: 'spam.example' });
  const page = await (await site.request('GET', '/admin/enquiries')).text();
  assert.match(page, /Asha &lt;b&gt;/);
  assert.match(page, /Ravi/);
  assert.doesNotMatch(page, /Bot/);
  assert.match(await (await site.request('GET', '/api/admin/enquiries.csv')).text(), /"'=1\+1"/);
});

test('strangers and other websites cannot use the admin', async () => {
  for (const [method, url] of [['POST', '/api/admin/entries/services'], ['PUT', '/api/admin/settings'], ['GET', '/api/admin/backup'], ['GET', '/api/admin/enquiries.csv'], ['POST', '/api/admin/restore'], ['DELETE', '/api/admin/samples']]) {
    const response = await fetch(site.base + url, { method, headers: { 'sec-fetch-site': 'same-origin' } });
    assert.equal(response.status, 401, `${method} ${url}`);
  }
  assert.equal((await site.request('PUT', '/api/admin/settings', { name: 'Hacked' }, { 'sec-fetch-site': 'cross-site' })).status, 403);
  const page = await (await fetch(`${site.base}/admin/enquiries`)).text();
  assert.doesNotMatch(page, /Ravi/);
});

test('settings are checked and shown on the site', async () => {
  assert.equal((await site.request('PUT', '/api/admin/settings', { instagram: 'javascript:alert(1)' })).status, 422);
  assert.equal((await site.request('PUT', '/api/admin/settings', { city: 'Pune</script>', street: '12 MG Road' })).status, 200);
  const html = await (await site.request('GET', '/contact')).text();
  assert.match(html, /"addressLocality":"Pune\\u003c\/script>"/);
});

test('content, pictures and login survive a redeploy, and a backup brings everything back', async () => {
  const backup = Buffer.from(await (await site.request('GET', '/api/admin/backup')).arrayBuffer());
  const { dataDir } = site;
  await site.stop();
  site = await startSite({ dataDir, env });
  site.forgetCookie();
  assert.equal((await site.request('POST', '/api/login', { ...OWNER, password: 'wrong password' })).status, 401);
  assert.equal((await site.request('POST', '/api/login', OWNER)).status, 200);
  assert.equal((await site.request('GET', '/services/garden-weekend')).status, 200);

  assert.equal((await site.request('DELETE', `/api/admin/entries/services/${service.id}`)).status, 200);
  assert.equal((await site.request('DELETE', '/api/admin/samples')).status, 200);
  const media = `${dataDir}/media`;
  const before = fs.readdirSync(media).length;
  for (const file of fs.readdirSync(media)) fs.rmSync(`${media}/${file}`);
  assert.equal((await site.request('POST', '/api/admin/restore', Buffer.from('not a zip'))).status, 422);
  assert.equal((await site.request('POST', '/api/admin/restore', backup.subarray(0, backup.length >> 1))).status, 422);
  assert.equal((await site.request('GET', '/services/garden-weekend')).status, 404, 'a damaged backup must change nothing');
  assert.equal((await site.request('POST', '/api/admin/restore', backup)).status, 200);
  assert.equal(fs.readdirSync(media).length, before);
  assert.equal((await site.request('GET', '/services/garden-care-3-hours')).status, 308);
  assert.deepEqual((await checkSite(site.base)).problems, []);
});

test('a temporary address is hidden from Google until the real one is set', async () => {
  const { dataDir } = site;
  await site.stop();
  const headers = { 'x-forwarded-host': 'blue-fox-123.hostingersite.com', 'x-forwarded-proto': 'https' };
  site = await startSite({ dataDir, env: { ...env, SITE_URL: '' } });
  const html = await (await site.request('GET', '/services', undefined, headers)).text();
  assert.match(html, /<meta name="robots" content="noindex"/);
  assert.match(html, /rel="canonical" href="https:\/\/blue-fox-123\.hostingersite\.com\/services"/);
  assert.equal((await (await site.request('GET', '/api/health')).json()).testAddress, true);
  assert.deepEqual((await checkSite(site.base, { testAddress: true })).problems, []);
  await site.stop();
  site = await startSite({ dataDir, env });
  assert.doesNotMatch(await (await site.request('GET', '/services')).text(), /noindex/);
  assert.equal((await site.request('POST', '/api/login', OWNER)).status, 200);
});

test('logging out and changing the password end old sessions', async () => {
  assert.equal((await site.request('POST', '/api/admin/password', { current: OWNER.password, password: 'a brand new password' })).status, 200);
  assert.equal((await site.request('PUT', '/api/admin/settings', {})).status, 200);
  assert.equal((await site.request('POST', '/api/logout')).status, 200);
  assert.equal((await site.request('PUT', '/api/admin/settings', {})).status, 401);
});
