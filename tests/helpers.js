import { spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';

/**
 * Tests use SQLite, unless TEST_DATABASE_URL names a MySQL server. Then each test file gets its own
 * new database, which is deleted afterwards. The account needs the right to create databases.
 */
export async function testDatabase(name) {
  if (!process.env.TEST_DATABASE_URL) return { env: {}, drop: async () => {} };
  const { default: mysql } = await import('mysql2/promise');
  const url = new URL(process.env.TEST_DATABASE_URL);
  const database = `osb_test_${name}_${process.pid}`;
  const server = new URL(url);
  server.pathname = '/';
  const run = async (sql) => {
    const connection = await mysql.createConnection({ uri: server.href, allowPublicKeyRetrieval: true });
    await connection.query(sql);
    await connection.end();
  };
  await run(`CREATE DATABASE ${database} CHARACTER SET utf8mb4`);
  url.pathname = `/${database}`;
  return { env: { DATABASE_URL: url.href }, drop: () => run(`DROP DATABASE ${database}`) };
}

export const OWNER = { email: 'owner@example.com', password: 'correct horse battery' };
export const SETUP_CODE = 'test-setup-code';

const freePort = () => new Promise((resolve) => {
  const server = net.createServer().listen(0, '127.0.0.1', () => { const { port } = server.address(); server.close(() => resolve(port)); });
});

/** Starts the built website the way hosting does, with its own empty data folder. */
export async function startSite({ dataDir, env = {} } = {}) {
  const port = await freePort();
  const base = `http://127.0.0.1:${port}`;
  dataDir ??= fs.mkdtempSync(path.join(os.tmpdir(), 'osb-test-'));
  // With OSB_STANDALONE (also needed for the build) the tests use the compact form that some hosts run.
  const compact = path.resolve('.next', 'standalone');
  if (process.env.OSB_STANDALONE) fs.cpSync(path.join('.next', 'static'), path.join(compact, '.next', 'static'), { recursive: true });
  const [args, cwd] = process.env.OSB_STANDALONE ? [['server.js'], compact] : [['node_modules/next/dist/bin/next', 'start', '-p', String(port), '-H', '127.0.0.1'], process.cwd()];
  const child = spawn(process.execPath, args, {
    cwd,
    env: { ...process.env, PORT: String(port), HOSTNAME: '127.0.0.1', NODE_ENV: 'production', DATA_DIR: dataDir, SETUP_CODE, SITE_URL: 'https://www.example.com', ...env },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let log = '';
  child.stdout.on('data', (chunk) => { log += chunk; });
  child.stderr.on('data', (chunk) => { log += chunk; });
  const stop = () => new Promise((resolve) => { if (child.exitCode !== null) resolve(); else { child.once('exit', resolve); child.kill(); } });
  for (let i = 0; ; i++) {
    if (child.exitCode !== null || i > 150) { await stop(); throw new Error(`The site did not start:\n${log}`); }
    if (await fetch(`${base}/api/health`).then(() => true, () => false)) break;
    await new Promise((resolve) => { setTimeout(resolve, 200); });
  }
  let cookie = '';
  /** Sends a request as the same browser. Options: body (JSON or Buffer), headers. */
  const request = async (method, url, body, headers = {}) => {
    const raw = body instanceof Uint8Array || typeof body === 'string';
    const response = await fetch(base + url, {
      method, redirect: 'manual', body: body === undefined ? undefined : raw ? body : JSON.stringify(body),
      headers: { 'sec-fetch-site': 'same-origin', ...(raw || body === undefined ? {} : { 'Content-Type': 'application/json' }), ...(cookie ? { cookie } : {}), ...headers },
    });
    const set = response.headers.get('set-cookie');
    if (set) cookie = set.split(';')[0];
    return response;
  };
  return { base, dataDir, request, stop, log: () => log, forgetCookie: () => { cookie = ''; },
    /** Returns the current login and switches to another one. */
    takeCookie: (next = '') => { const old = cookie; cookie = next; return old; } };
}
