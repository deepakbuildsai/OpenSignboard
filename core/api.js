import { getType } from './content-types.js';
import { ConfigError, dataDir } from './data-dir.js';
import { getDb } from './db.js';
import * as auth from './auth.js';
import { Readable } from 'node:stream';
import { renderSVG } from 'uqr';
import { BackupError, backupStream, openAutoBackup, restore } from './backup.js';
import { deleteEnquiry, enquiriesCsv, saveEnquiry, setEnquiryStatus, validateEnquiry } from './enquiries.js';
import { deleteEntry, restoreVersion, saveEntry } from './entries.js';
import { deleteImage, ImageError, listImages, MAX_UPLOAD_MB, saveImage } from './images.js';
import { mailConfigured, sendToOwner } from './mail.js';
import { allow, forget } from './rate-limit.js';
import { countSamples, loadSamples, removeSamples } from './samples.js';
import { getBusiness, onTestAddress, validateSettings, writeSetting } from './settings.js';
import { setupLink } from './totp.js';

class HttpError extends Error {
  constructor(status, message, fields) { super(message); this.status = status; this.fields = fields; }
}
const json = (data, init) => Response.json(data, init);
const ok = (data = {}) => json({ ok: true, ...data });
const ip = (request) => (request.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'local';
const isHttps = (request) => (request.headers.get('x-forwarded-proto') || new URL(request.url).protocol).startsWith('https');

/** Blocks requests sent by other websites using the visitor's login (CSRF). */
function requireSameSite(request) {
  const site = request.headers.get('sec-fetch-site');
  if (site) {
    if (site !== 'same-origin') throw new HttpError(403, 'This request came from another website.');
    return;
  }
  const origin = request.headers.get('origin');
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host');
  if (!origin || origin === 'null' || new URL(origin).host !== host) throw new HttpError(403, 'This request came from another website.');
}

async function readLimited(request, maxBytes) {
  const tooBig = () => new HttpError(413, `This is too large. The limit is ${Math.round(maxBytes / 1e6)} MB.`);
  if (Number(request.headers.get('content-length')) > maxBytes) throw tooBig();
  const chunks = [];
  let size = 0;
  for await (const chunk of request.body || []) {
    size += chunk.length;
    if (size > maxBytes) throw tooBig();
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

async function readJson(request) {
  let data;
  try { data = JSON.parse((await readLimited(request, 1e6)).toString('utf8')); } catch (error) {
    if (error instanceof HttpError) throw error;
  }
  if (!data || typeof data !== 'object') throw new HttpError(400, 'The request was not understood.');
  return data;
}

const EMAIL = /^[^\s@,<>"]+@[^\s@,<>"]+\.[^\s@,<>"]+$/;
function checkAccount(input) {
  const fields = {};
  const email = String(input.email || '').trim().toLowerCase();
  if (!EMAIL.test(email) || email.length > 190) fields.email = 'Enter a full email address.';
  if (String(input.password || '').length < auth.MIN_PASSWORD) fields.password = `Use at least ${auth.MIN_PASSWORD} characters.`;
  if (Object.keys(fields).length) throw new HttpError(422, 'Please check the highlighted fields.', fields);
  return { email, password: String(input.password).slice(0, 500) };
}

const idFrom = (text) => {
  const id = Number(text);
  if (!Number.isInteger(id) || id < 1) throw new HttpError(404, 'Not found.');
  return id;
};
const typeFrom = (name) => getType(name) || (() => { throw new HttpError(404, 'Not found.'); })();

async function signIn(request, userId, extra = {}) {
  return json({ ok: true, ...extra }, { headers: { 'Set-Cookie': auth.sessionCookie(await auth.createSession(userId), isHttps(request)) } });
}

const publicRoutes = {
  async 'GET health'() {
    const checks = { database: false, storage: false };
    let details = {};
    try { dataDir(); checks.storage = true; } catch (error) { console.error('[health]', error.message); details.storageProblem = error instanceof ConfigError ? error.message : 'The data folder cannot be used.'; }
    try {
      const db = await getDb();
      details = { ...details, databaseKind: db.kind, setupDone: await auth.hasOwner(), sampleItems: await countSamples(), emailConfigured: mailConfigured(), testAddress: onTestAddress() };
      checks.database = true;
    } catch (error) { console.error('[health]', error.message); }
    const healthy = checks.database && checks.storage;
    return json({ ok: healthy, checks, ...details }, { status: healthy ? 200 : 503 });
  },

  async 'POST setup'(request) {
    requireSameSite(request);
    if (await auth.hasOwner()) throw new HttpError(409, 'This site is already set up. Sign in instead.');
    if (!allow(`setup:${ip(request)}`, 10, 15)) throw new HttpError(429, 'Too many tries. Wait 15 minutes.');
    const input = await readJson(request);
    const problem = auth.setupCodeProblem(input.code);
    if (problem) throw new HttpError(403, problem, { code: problem });
    const { values, errors } = validateSettings({ name: input.name, phone: input.phone, whatsapp: input.phone, email: input.email });
    const email = String(input.email || '').trim().toLowerCase();
    if (!email) errors.email = 'Enter your email address.';
    if (String(input.password || '').length < auth.MIN_PASSWORD) errors.password = `Use at least ${auth.MIN_PASSWORD} characters.`;
    if (Object.keys(errors).length) throw new HttpError(422, 'Please check the highlighted fields.', errors);
    const userId = await auth.createOwner(email, String(input.password));
    if (!userId) throw new HttpError(409, 'This site is already set up. Sign in instead.');
    for (const [name, value] of Object.entries(values)) await writeSetting(name, value);
    // A picture problem here must not leave the owner locked out, so report it and carry on.
    let samplesFailed = false;
    try {
      if (!input.samples) await removeSamples();
      else if (!(await countSamples())) await loadSamples();
    } catch (error) { samplesFailed = true; console.error('[setup] Sample content:', error.message); }
    return signIn(request, userId, { samplesFailed });
  },

  async 'POST login'(request) {
    requireSameSite(request);
    const { email, password, code } = await readJson(request);
    const key = `login:${ip(request)}`;
    if (!allow(key, 10, 15) || !allow('login:all', 200, 15)) throw new HttpError(429, 'Too many tries. Wait 15 minutes, then try again.');
    const user = await auth.verifyLogin(String(email || '').trim().toLowerCase(), String(password || '').slice(0, 500));
    if (!user) throw new HttpError(401, 'The email or password is not correct.');
    if (user.twoStep) {
      if (!code) return json({ error: 'Enter the code from your authenticator app.', needsCode: true }, { status: 401 });
      if (!allow(`code:${user.id}`, 10, 15)) throw new HttpError(429, 'Too many tries. Wait 15 minutes, then try again.');
      if (!(await auth.verifySecondStep(user.id, code))) return json({ error: 'This code is not correct. Wait for the next one and try again.', needsCode: true }, { status: 401 });
      forget(`code:${user.id}`);
    }
    forget(key);
    return signIn(request, user.id);
  },

  async 'POST reset-login'(request) {
    requireSameSite(request);
    if (!allow(`reset:${ip(request)}`, 5, 15) || !allow('reset:all', 30, 15)) throw new HttpError(429, 'Too many tries. Wait 15 minutes, then try again.');
    const input = await readJson(request);
    const problem = auth.resetCodeProblem(input.code);
    if (problem) throw new HttpError(403, problem, { code: problem });
    const { email, password } = checkAccount(input);
    const userId = await auth.resetLogin(email, password);
    if (!userId) throw new HttpError(422, 'There is no account with this email.', { email: 'There is no account with this email.' });
    return signIn(request, userId);
  },

  async 'POST logout'(request) {
    requireSameSite(request);
    await auth.endSession(tokenFrom(request));
    return json({ ok: true }, { headers: { 'Set-Cookie': auth.sessionCookie('', isHttps(request)) } });
  },

  /** Works with and without JavaScript: a plain form post is answered with a redirect. */
  async 'POST enquiries'(request) {
    requireSameSite(request);
    const isForm = (request.headers.get('content-type') || '').startsWith('application/x-www-form-urlencoded');
    const input = isForm ? Object.fromEntries(new URLSearchParams((await readLimited(request, 1e5)).toString('utf8'))) : await readJson(request);
    const done = () => (isForm ? new Response(null, { status: 303, headers: { Location: '/thank-you' } }) : ok());
    if (input.website) return done(); // hidden field that only bots fill in
    if (!allow(`enquiry:${ip(request)}`, 6, 60)) throw new HttpError(429, 'You have sent several messages already. Please call us instead.');
    const { data, errors } = validateEnquiry(input);
    if (Object.keys(errors).length) {
      if (isForm) return new Response(null, { status: 303, headers: { Location: '/contact?error=1#enquiry' } });
      throw new HttpError(422, 'Please check the highlighted fields.', errors);
    }
    await saveEnquiry(data);
    return done();
  },
};

async function save(request, type, id, user) {
  return saved(await saveEntry(type, await readJson(request), { id, by: user.email }));
}
function saved({ entry, errors }) {
  if (errors) throw new HttpError(errors._ ? 404 : 422, errors._ || 'Please check the highlighted fields.', errors);
  return ok({ entry });
}

// Routes an editor may use. Everything else in adminRoutes is for owners, so a new route is safe by default.
const EDITOR_ROUTES = new Set([
  'POST entries/:type', 'PUT entries/:type/:id', 'DELETE entries/:type/:id', 'POST entries/:type/:id/versions/:version',
  'GET images', 'POST images', 'PATCH enquiries/:id', 'POST password', 'GET two-step', 'POST two-step', 'DELETE two-step',
]);

// Every route here needs a login. The check is in handleApi, so a new route cannot forget it.
const adminRoutes = {
  'POST entries/:type': (request, { type }, user) => save(request, typeFrom(type), null, user),
  'PUT entries/:type/:id': (request, { type, id }, user) => save(request, typeFrom(type), idFrom(id), user),
  'POST entries/:type/:id/versions/:version': async (_, { type, id, version }, user) => saved(await restoreVersion(typeFrom(type), idFrom(id), idFrom(version), user.email)),
  async 'DELETE entries/:type/:id'(request, { type, id }) {
    if (!(await deleteEntry(typeFrom(type).name, idFrom(id)))) throw new HttpError(404, 'This item no longer exists.');
    return ok();
  },
  async 'POST images'(request) {
    return ok({ image: await saveImage(await readLimited(request, MAX_UPLOAD_MB * 1e6)) });
  },
  async 'GET images'() { return ok({ images: await listImages() }); },
  async 'DELETE images/:id'(_, { id }) {
    if (!(await deleteImage(id))) throw new HttpError(404, 'This picture no longer exists.');
    return ok();
  },
  async 'PUT settings'(request) {
    const { values, errors } = validateSettings(await readJson(request));
    if (Object.keys(errors).length) throw new HttpError(422, 'Please check the highlighted fields.', errors);
    for (const [name, value] of Object.entries(values)) await writeSetting(name, value);
    return ok();
  },
  async 'PATCH enquiries/:id'(request, { id }) {
    const { status } = await readJson(request);
    if (!['new', 'done'].includes(status)) throw new HttpError(422, 'Unknown status.');
    await setEnquiryStatus(idFrom(id), status);
    return ok();
  },
  async 'DELETE enquiries/:id'(request, { id }) { await deleteEnquiry(idFrom(id)); return ok(); },
  async 'GET enquiries.csv'() {
    return new Response(await enquiriesCsv(), { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="enquiries.csv"' } });
  },
  async 'GET backup'() {
    const stream = await backupStream();
    await writeSetting('lastBackup', new Date().toISOString());
    return new Response(stream, { headers: { 'Content-Type': 'application/zip', 'Content-Disposition': `attachment; filename="site-backup-${new Date().toISOString().slice(0, 10)}.zip"` } });
  },
  async 'POST restore'(request) {
    if (!request.body) throw new HttpError(400, 'Choose a backup file.');
    return ok(await restore(request.body));
  },
  async 'GET backups/:name'(_, { name }) {
    const file = await openAutoBackup(name);
    if (!file) throw new HttpError(404, 'This copy no longer exists.');
    return new Response(Readable.toWeb(file), { headers: { 'Content-Type': 'application/zip', 'Content-Disposition': `attachment; filename="${name}"` } });
  },
  async 'POST backups/:name/restore'(_, { name }) {
    const file = await openAutoBackup(name);
    if (!file) throw new HttpError(404, 'This copy no longer exists.');
    return ok(await restore(file));
  },
  async 'POST users'(request) {
    const input = await readJson(request);
    const { email, password } = checkAccount(input);
    if (!auth.ROLES.includes(input.role)) throw new HttpError(422, 'Choose what this person may do.', { role: 'Choose what this person may do.' });
    if (!(await auth.addUser(email, password, input.role))) throw new HttpError(422, 'This email already has an account.', { email: 'This email already has an account.' });
    return ok();
  },
  async 'DELETE users/:id'(_, { id }, user) {
    // Nobody can remove their own account, so at least one owner always remains.
    if (idFrom(id) === user.id) throw new HttpError(422, 'You cannot remove your own account.');
    if (!(await auth.removeUser(idFrom(id)))) throw new HttpError(404, 'This account no longer exists.');
    return ok();
  },
  async 'GET two-step'(_, __, user) {
    const secret = auth.newSecret();
    return ok({ secret, qr: renderSVG(setupLink(secret, user.email, (await getBusiness()).name)) });
  },
  async 'POST two-step'(request, _, user) {
    if (!allow(`code:${user.id}`, 10, 15)) throw new HttpError(429, 'Too many tries. Wait 15 minutes, then try again.');
    const { secret, code, password } = await readJson(request);
    if (!(await auth.verifyLogin(user.email, String(password || '')))) throw new HttpError(422, 'The password is not correct.');
    const codes = await auth.enableTwoStep(user.id, String(secret || ''), code);
    if (!codes) throw new HttpError(422, 'This code is not correct. Wait for the next one and try again.');
    return ok({ codes });
  },
  async 'DELETE two-step'(request, _, user) {
    if (!allow(`password:${user.id}`, 10, 15)) throw new HttpError(429, 'Too many tries. Wait 15 minutes.');
    const { password } = await readJson(request);
    if (!(await auth.verifyLogin(user.email, String(password || '')))) throw new HttpError(422, 'The password is not correct.');
    await auth.disableTwoStep(user.id);
    return ok();
  },
  async 'POST password'(request, _, user) {
    const { current, password } = await readJson(request);
    if (!allow(`password:${user.id}`, 10, 15)) throw new HttpError(429, 'Too many tries. Wait 15 minutes.');
    if (!(await auth.verifyLogin(user.email, String(current || '')))) throw new HttpError(422, 'The current password is not correct.', { current: 'The current password is not correct.' });
    if (String(password || '').length < auth.MIN_PASSWORD) throw new HttpError(422, 'Please check the highlighted fields.', { password: `Use at least ${auth.MIN_PASSWORD} characters.` });
    await auth.changePassword(user.id, String(password));
    return signIn(request, user.id);
  },
  async 'POST samples'() {
    if (await countSamples()) throw new HttpError(409, 'The examples are on the website already.');
    try { await loadSamples({ replace: true }); } catch (error) {
      console.error('[samples]', error);
      await removeSamples(); // not half of them
      throw new HttpError(500, `The examples could not be added: ${error.code === 'ENOENT' ? 'their pictures are missing on the server' : 'see the log on your hosting'}. Your own content was not changed.`);
    }
    return ok();
  },
  async 'DELETE samples'() { return ok({ removed: await removeSamples() }); },
  async 'POST test-email'() {
    try {
      return ok({ to: await sendToOwner({ subject: 'Test email from your website', text: 'Email alerts work. New enquiries will arrive here.' }) });
    } catch (error) { throw new HttpError(422, error.message); }
  },
};

const tokenFrom = (request) => (request.headers.get('cookie') || '').match(new RegExp(`(?:^|;\\s*)${auth.COOKIE}=([\\w-]+)`))?.[1];

function findRoute(routes, method, segments) {
  for (const [key, handler] of Object.entries(routes)) {
    const [routeMethod, pattern] = key.split(' ');
    const parts = pattern.split('/');
    if (routeMethod !== method || parts.length !== segments.length) continue;
    if (parts.every((part, i) => part.startsWith(':') || part === segments[i])) {
      return { key, handler, params: Object.fromEntries(parts.flatMap((part, i) => (part.startsWith(':') ? [[part.slice(1), segments[i]]] : []))) };
    }
  }
  return null;
}

export async function handleApi(request, segments) {
  let response;
  try {
    if (segments[0] === 'admin') {
      const user = await auth.userFromToken(tokenFrom(request));
      if (!user) throw new HttpError(401, 'Please sign in again.');
      const route = findRoute(adminRoutes, request.method, segments.slice(1));
      if (!route) throw new HttpError(404, 'Not found.');
      if (user.role !== 'owner' && !EDITOR_ROUTES.has(route.key)) throw new HttpError(403, 'Only an owner of this website can do this.');
      if (request.method !== 'GET') requireSameSite(request);
      response = await route.handler(request, route.params, user);
    } else {
      const route = findRoute(publicRoutes, request.method, segments);
      if (!route) throw new HttpError(404, 'Not found.');
      response = await route.handler(request, route.params);
    }
  } catch (error) {
    const known = error instanceof HttpError || error instanceof ImageError || error instanceof BackupError;
    if (!known) console.error('[api]', request.method, segments.join('/'), error);
    response = json(
      { error: known ? error.message : 'Something went wrong. Please try again.', fields: error.fields },
      { status: error.status || (known ? 422 : 500) },
    );
  }
  response.headers.set('Cache-Control', 'no-store');
  response.headers.set('X-Robots-Tag', 'noindex');
  return response;
}
