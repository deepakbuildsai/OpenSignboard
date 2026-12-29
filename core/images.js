import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import sharp from 'sharp';
import { mediaPath } from './data-dir.js';
import { getDb } from './db.js';

const WIDTHS = [480, 960, 1600];
export const MAX_UPLOAD_MB = 15;
export const MEDIA_FILE = /^[a-z0-9]{20}-(\d{2,4}\.webp|og\.jpg)$/;

// Shared hosting has little memory and few processes, so work on one picture at a time.
sharp.cache(false);
sharp.concurrency(1);

export class ImageError extends Error {}

/**
 * Turns an upload into small WebP files plus a 1200x630 JPG for social sharing.
 * Everything is re-encoded, which drops hidden data such as GPS location and anything that is not a picture.
 */
export async function saveImage(buffer, { alt = '', allowSvg = false } = {}) {
  let meta;
  try {
    meta = await sharp(buffer, { limitInputPixels: 80_000_000 }).metadata();
  } catch {
    throw new ImageError('This file is not a picture we can read. Use a JPG, PNG or WebP file.');
  }
  const allowed = ['jpeg', 'png', 'webp', 'avif', 'heif', ...(allowSvg ? ['svg'] : [])];
  if (!allowed.includes(meta.format)) throw new ImageError('Use a JPG, PNG or WebP picture.');
  const id = crypto.randomBytes(10).toString('hex');
  try {
    const open = () => sharp(buffer, { limitInputPixels: 80_000_000 }).rotate();
    const { width, height } = meta.autoOrient || meta;
    const largest = Math.min(width, WIDTHS.at(-1));
    const widths = [...new Set([...WIDTHS.filter((w) => w < largest), largest])];
    for (const w of widths) {
      await open().resize({ width: w }).webp({ quality: 78 }).toFile(mediaPath(`${id}-${w}.webp`));
    }
    await open().flatten({ background: '#ffffff' }).resize(1200, 630, { fit: 'cover' }).jpeg({ quality: 80, mozjpeg: true }).toFile(mediaPath(`${id}-og.jpg`));
    const image = { id, width: largest, height: Math.round((height * largest) / width), widths, alt };
    await (await getDb()).run('INSERT INTO media (id, width, height, widths, alt, created_at) VALUES (?, ?, ?, ?, ?, ?)', [id, image.width, image.height, JSON.stringify(widths), alt, new Date().toISOString()]);
    return image;
  } catch (error) {
    console.error('[images]', error.message);
    throw new ImageError('This picture could not be processed. Try saving it as JPG and upload it again.');
  }
}

/** Every uploaded picture, newest first, with the number of places that use it (earlier versions count too). */
export async function listImages() {
  const db = await getDb();
  const rows = await db.all('SELECT * FROM media ORDER BY created_at DESC, id');
  const texts = [...await db.all('SELECT id AS entry, data FROM entries'), ...await db.all('SELECT entry_id AS entry, data FROM revisions')];
  const uses = new Map();
  const alts = new Map(); // the description is written after the upload, so it is found where the picture is used
  for (const { entry, data } of texts) {
    for (const [, id, alt] of data.matchAll(/"id":"([a-z0-9]{20})"[^{}]*?"alt":("(?:[^"\\]|\\.)*")/g)) {
      uses.set(id, (uses.get(id) || new Set()).add(Number(entry)));
      if (alt !== '""' && !alts.has(id)) alts.set(id, JSON.parse(alt));
    }
  }
  return rows.map((row) => ({ id: row.id, width: row.width, height: row.height, widths: JSON.parse(row.widths), alt: row.alt || alts.get(row.id) || '', createdAt: row.created_at, uses: uses.get(row.id)?.size || 0 }));
}

/** Deletes one picture, only if nothing uses it. */
export async function deleteImage(id) {
  const image = (await listImages()).find((item) => item.id === id);
  if (!image) return false;
  if (image.uses) throw new ImageError('This picture is used on the website or in an earlier version of a page.');
  await (await getDb()).run('DELETE FROM media WHERE id = ?', [id]);
  for (const file of [...image.widths.map((width) => `${id}-${width}.webp`), `${id}-og.jpg`]) await fs.rm(mediaPath(file), { force: true });
  return true;
}

export async function readMedia(file) {
  if (!MEDIA_FILE.test(file)) return null;
  try {
    return await fs.readFile(mediaPath(file));
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
}
