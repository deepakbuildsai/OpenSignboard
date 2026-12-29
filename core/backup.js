import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { zipSync, Unzip, UnzipInflate, Zip, ZipDeflate, ZipPassThrough } from 'fflate';
import { clearCache } from './cache.js';
import { dataDir, mediaPath } from './data-dir.js';
import { getDb } from './db.js';
import { MEDIA_FILE } from './images.js';

// Logins are left out on purpose, so a leaked backup cannot be used to sign in.
const TABLES = {
  entries: ['id', 'type', 'slug', 'status', 'sample', 'data', 'created_at', 'updated_at', 'published_at'],
  settings: ['name', 'value'],
  redirects: ['from_path', 'to_path'],
  media: ['id', 'width', 'height', 'widths', 'alt', 'created_at'],
  enquiries: ['id', 'name', 'phone', 'email', 'message', 'extra', 'page', 'status', 'emailed', 'created_at'],
};
export class BackupError extends Error {}

async function readTables() {
  const db = await getDb();
  const tables = {};
  for (const [table, columns] of Object.entries(TABLES)) tables[table] = await db.all(`SELECT ${columns.join(', ')} FROM ${table}`);
  return JSON.stringify({ format: 1, createdAt: new Date().toISOString(), tables });
}

/** Streams a ZIP with data.json and every picture, one file at a time to keep memory low. */
export async function backupStream() {
  const json = await readTables();
  const mediaDir = path.join(/* turbopackIgnore: true */ dataDir(), 'media');
  const files = (await fsp.readdir(mediaDir)).filter((name) => MEDIA_FILE.test(name));
  let controller;
  const zip = new Zip((error, chunk, final) => {
    if (error) return controller.error(error);
    controller.enqueue(chunk);
    if (final) controller.close();
  });
  let next = -1;
  return new ReadableStream({
    start(c) { controller = c; },
    async pull() {
      next += 1;
      if (next === 0) {
        const entry = new ZipDeflate('data.json');
        zip.add(entry);
        entry.push(Buffer.from(json), true);
      } else if (next <= files.length) {
        const entry = new ZipPassThrough(`media/${files[next - 1]}`);
        zip.add(entry);
        entry.push(await fsp.readFile(mediaPath(files[next - 1])), true);
      } else if (next === files.length + 1) {
        zip.end();
      }
    },
  });
}

const isCell = (value) => value === null || typeof value === 'string' || Number.isFinite(value);

function checkData(json) {
  let data;
  try { data = JSON.parse(json); } catch { throw new BackupError('The backup file is damaged.'); }
  if (data?.format !== 1 || !data.tables) throw new BackupError('This is not a backup made by this site kit.');
  for (const [table, columns] of Object.entries(TABLES)) {
    if (table === 'media') data.tables.media ??= []; // backups from version 0.1 have no picture list
    if (!Array.isArray(data.tables[table])) throw new BackupError(`The backup has no ${table}.`);
    for (const row of data.tables[table]) {
      if (!columns.every((column) => isCell(row?.[column]))) throw new BackupError(`The backup has a damaged row in ${table}.`);
    }
  }
  try {
    for (const row of data.tables.entries) JSON.parse(row.data);
    for (const row of data.tables.settings) JSON.parse(row.value);
    for (const row of data.tables.enquiries) JSON.parse(row.extra);
  } catch { throw new BackupError('The backup has damaged content.'); }
  return data.tables;
}

/** Replaces content, settings and enquiries with the backup. Pictures are added, never deleted. */
export async function restore(body) {
  const work = await fsp.mkdtemp(path.join(/* turbopackIgnore: true */ dataDir(), 'restore-'));
  try {
    const parts = [];
    const pictures = [];
    let failure = null;
    const unzip = new Unzip((file) => {
      const isData = file.name === 'data.json';
      const media = file.name.match(/^media\/([^/]+)$/)?.[1];
      if (!isData && !(media && MEDIA_FILE.test(media))) return; // ignore anything unexpected
      const fd = isData ? null : fs.openSync(path.join(work, media), 'w');
      file.ondata = (error, chunk, final) => {
        if (error) failure ??= error;
        else if (isData) parts.push(Buffer.from(chunk));
        else fs.writeSync(fd, chunk);
        if (fd !== null && (final || error)) { fs.closeSync(fd); pictures.push(media); }
      };
      file.start();
    });
    unzip.register(UnzipInflate);
    try {
      for await (const chunk of body) unzip.push(new Uint8Array(chunk));
      unzip.push(new Uint8Array(0), true);
    } catch (error) { failure ??= error; }
    if (failure || !parts.length) throw new BackupError('This file is not a complete backup ZIP.');
    const tables = checkData(Buffer.concat(parts).toString('utf8'));
    for (const name of pictures) await fsp.rename(path.join(work, name), mediaPath(name));
    const db = await getDb();
    await db.tx(async (tx) => {
      for (const [table, columns] of Object.entries(TABLES)) {
        await tx.run(`DELETE FROM ${table}`);
        const sql = `INSERT INTO ${table} (${columns.join(', ')}) VALUES (${columns.map(() => '?').join(', ')})`;
        for (const row of tables[table]) await tx.run(sql, columns.map((column) => row[column]));
      }
    });
    clearCache();
    return { entries: tables.entries.length, pictures: new Set(pictures.map((name) => name.slice(0, 20))).size };
  } finally {
    await fsp.rm(work, { recursive: true, force: true });
  }
}

// ---- Automatic copies: one small file a day with texts, settings and enquiries. Pictures are not
// included, because they are never changed or deleted by an update. They protect against mistakes,
// not against losing the hosting account, so the owner still needs to download backups.
const KEEP_DAYS = 14;
const AUTO_FILE = /^auto-\d{4}-\d{2}-\d{2}\.zip$/;
const autoDir = () => path.join(/* turbopackIgnore: true */ dataDir(), 'backups');

export async function listAutoBackups() {
  const files = await fsp.readdir(autoDir()).catch(() => []);
  return files.filter((name) => AUTO_FILE.test(name)).sort().reverse();
}

export async function autoBackup() {
  const name = `auto-${new Date().toISOString().slice(0, 10)}.zip`;
  const existing = await listAutoBackups();
  if (existing.includes(name)) return;
  await fsp.mkdir(autoDir(), { recursive: true });
  const target = path.join(autoDir(), name);
  const temporary = `${target}.${process.pid}.tmp`;
  await fsp.writeFile(temporary, zipSync({ 'data.json': Buffer.from(await readTables()) }), { mode: 0o600 });
  await fsp.rename(temporary, target);
  for (const old of [name, ...existing].slice(KEEP_DAYS)) await fsp.rm(path.join(autoDir(), old), { force: true });
}

/** Called on visits, because cheap hosting has no scheduler we can rely on. Looks at most once an hour. */
export function autoBackupSoon() {
  if ((globalThis.__osbNextBackupCheck || 0) > Date.now()) return;
  globalThis.__osbNextBackupCheck = Date.now() + 3_600_000;
  autoBackup().catch((error) => console.error('[backup] Automatic copy failed:', error.message));
}

export async function openAutoBackup(name) {
  if (!AUTO_FILE.test(name) || !(await listAutoBackups()).includes(name)) return null;
  return fs.createReadStream(path.join(autoDir(), name));
}
