import crypto from 'node:crypto';
import { promisify } from 'node:util';
import { getDb } from './db.js';
import { checkCode, newSecret } from './totp.js';

const scrypt = promisify(crypto.scrypt);
const COST = { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };
export const COOKIE = 'osb_session';
const SESSION_DAYS = 14;
export const MIN_PASSWORD = 12;
/** Owners can do everything. Editors manage content and enquiries, but not settings, people or backups. */
export const ROLES = ['owner', 'editor'];

const sha256 = (text) => crypto.createHash('sha256').update(String(text)).digest('hex');
const sameText = (a, b) => crypto.timingSafeEqual(Buffer.from(sha256(a)), Buffer.from(sha256(b)));

export async function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const key = await scrypt(password, salt, 32, COST);
  return `scrypt$${salt.toString('base64')}$${key.toString('base64')}`;
}

async function checkPassword(password, stored) {
  const [, salt, key] = stored.split('$');
  const actual = await scrypt(password, Buffer.from(salt, 'base64'), 32, COST);
  return crypto.timingSafeEqual(actual, Buffer.from(key, 'base64'));
}
const DUMMY = `scrypt$${Buffer.alloc(16).toString('base64')}$${Buffer.alloc(32).toString('base64')}`;

export async function hasOwner() {
  if (globalThis.__osbHasOwner) return true;
  const [row] = await (await getDb()).all('SELECT id FROM users LIMIT 1');
  if (row) globalThis.__osbHasOwner = true;
  return Boolean(row);
}

const insertUser = async (db, email, hash, role) => (await db.run(
  'INSERT INTO users (email, password, role, created_at) VALUES (?, ?, ?, ?)', [email, hash, role, new Date().toISOString()],
)).insertId;

export async function createOwner(email, password) {
  const hash = await hashPassword(password);
  return (await getDb()).tx(async (tx) => {
    if ((await tx.all('SELECT id FROM users LIMIT 1')).length) return null;
    return insertUser(tx, email, hash, 'owner');
  });
}

/** Returns null when the email already has an account. */
export async function addUser(email, password, role) {
  const hash = await hashPassword(password);
  return (await getDb()).tx(async (tx) => {
    if ((await tx.all('SELECT id FROM users WHERE email = ?', [email])).length) return null;
    return insertUser(tx, email, hash, role);
  });
}

export async function listUsers() {
  const rows = await (await getDb()).all('SELECT id, email, role, totp_secret, created_at FROM users ORDER BY id');
  return rows.map((row) => ({ id: Number(row.id), email: row.email, role: row.role, twoStep: Boolean(row.totp_secret), createdAt: row.created_at }));
}

export async function removeUser(id) {
  const db = await getDb();
  await db.run('DELETE FROM sessions WHERE user_id = ?', [id]);
  return (await db.run('DELETE FROM users WHERE id = ?', [id])).changes > 0;
}

/** Checks email and password only. */
export async function verifyLogin(email, password) {
  const [user] = await (await getDb()).all('SELECT * FROM users WHERE email = ?', [email]);
  const ok = await checkPassword(password, user?.password || DUMMY); // same work when the email is unknown
  return user && ok ? { id: Number(user.id), email: user.email, twoStep: Boolean(user.totp_secret) } : null;
}

/** Accepts a code from the app, or one of the recovery codes. Each works once. */
export async function verifySecondStep(userId, code) {
  const text = String(code || '').replace(/[\s-]/g, '').toLowerCase();
  return (await getDb()).tx(async (tx) => {
    const [user] = await tx.all('SELECT totp_secret, totp_step, recovery_codes FROM users WHERE id = ?', [userId]);
    if (/^\d{6}$/.test(text)) {
      const step = checkCode(user.totp_secret, text, Number(user.totp_step));
      if (step) await tx.run('UPDATE users SET totp_step = ? WHERE id = ?', [step, userId]);
      return step > 0;
    }
    const codes = JSON.parse(user.recovery_codes || '[]');
    const left = codes.filter((hash) => hash !== sha256(text));
    if (left.length === codes.length) return false;
    await tx.run('UPDATE users SET recovery_codes = ? WHERE id = ?', [JSON.stringify(left), userId]);
    return true;
  });
}

export { newSecret };

/** Turns two-step login on after one correct code. Returns recovery codes, which are shown only once. */
export async function enableTwoStep(userId, secret, code) {
  if (!/^[A-Z2-7]{32}$/.test(secret)) return null;
  const step = checkCode(secret, String(code || '').replace(/\s/g, ''));
  if (!step) return null;
  const codes = Array.from({ length: 8 }, () => crypto.randomBytes(5).toString('hex'));
  await (await getDb()).run('UPDATE users SET totp_secret = ?, totp_step = ?, recovery_codes = ? WHERE id = ?', [secret, step, JSON.stringify(codes.map(sha256)), userId]);
  return codes.map((text) => `${text.slice(0, 5)}-${text.slice(5)}`);
}

export async function disableTwoStep(userId) {
  await (await getDb()).run('UPDATE users SET totp_secret = NULL, recovery_codes = NULL WHERE id = ?', [userId]);
}

export async function changePassword(userId, password) {
  const db = await getDb();
  await db.run('UPDATE users SET password = ? WHERE id = ?', [await hashPassword(password), userId]);
  await db.run('DELETE FROM sessions WHERE user_id = ?', [userId]); // signs out every device
}

/** For a lost password or phone. Whoever can add RESET_CODE on the hosting account controls the site anyway. */
export async function resetLogin(email, password) {
  const [user] = await (await getDb()).all('SELECT id FROM users WHERE email = ?', [email]);
  if (!user) return null;
  await changePassword(Number(user.id), password);
  await disableTwoStep(Number(user.id));
  return Number(user.id);
}

export async function createSession(userId) {
  const token = crypto.randomBytes(32).toString('base64url');
  const db = await getDb();
  await db.run('DELETE FROM sessions WHERE expires_at < ?', [new Date().toISOString()]);
  await db.run('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)', [
    sha256(token), userId, new Date(Date.now() + SESSION_DAYS * 864e5).toISOString(),
  ]);
  return token;
}

export async function userFromToken(token) {
  if (!token) return null;
  const [row] = await (await getDb()).all(
    'SELECT users.id, users.email, users.role, users.totp_secret FROM sessions JOIN users ON users.id = sessions.user_id WHERE token_hash = ? AND expires_at > ?',
    [sha256(token), new Date().toISOString()],
  );
  return row ? { id: Number(row.id), email: row.email, role: row.role, twoStep: Boolean(row.totp_secret) } : null;
}

export async function endSession(token) {
  if (token) await (await getDb()).run('DELETE FROM sessions WHERE token_hash = ?', [sha256(token)]);
}

export function sessionCookie(token, secure) {
  const life = token ? SESSION_DAYS * 86400 : 0;
  return `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${life}${secure ? '; Secure' : ''}`;
}

/** The setup code stops a stranger from claiming a new site before its owner does. */
export function setupCodeProblem(code) {
  const expected = process.env.SETUP_CODE;
  if (!expected) return process.env.NODE_ENV === 'production' ? 'Add a SETUP_CODE environment variable on your hosting first, then restart the app.' : null;
  return sameText(code || '', expected) ? null : 'The setup code is not correct.';
}

export const RESET_CODE_LENGTH = 12;
export function resetCodeProblem(code) {
  const expected = process.env.RESET_CODE || '';
  if (expected.length < RESET_CODE_LENGTH) return `Add a RESET_CODE of ${RESET_CODE_LENGTH} or more characters on your hosting first, then restart the app.`;
  return sameText(code || '', expected) ? null : 'The reset code is not correct.';
}
