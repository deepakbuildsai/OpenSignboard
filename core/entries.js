import { sitePages } from '../site/pages.js';
import { cached, clearCache } from './cache.js';
import { contentTypes, entryPath, getType, hasPages, TAKEN_PATHS } from './content-types.js';
import { getDb } from './db.js';
import { slugify } from './text.js';
import { validateEntry } from './validate.js';

const KEEP_VERSIONS = 20;
const now = () => new Date().toISOString();

function fromRow(row) {
  const type = getType(row.type);
  return {
    ...JSON.parse(row.data),
    id: Number(row.id), type: row.type, slug: row.slug, status: row.status, sample: Boolean(row.sample),
    url: type ? entryPath(type, row.slug) : null,
    createdAt: row.created_at, updatedAt: row.updated_at, publishedAt: row.published_at,
  };
}

/** Visible to visitors: published, and the planned time has come. */
export const isLive = (entry, time = now()) => entry.status === 'published' && entry.publishedAt <= time;

const sorters = {
  newest: (a, b) => String(b.publishedAt || b.createdAt).localeCompare(String(a.publishedAt || a.createdAt)) || b.id - a.id,
  title: (titleField) => (a, b) => String(a[titleField]).localeCompare(String(b[titleField])),
  order: (a, b) => (a.order ?? 1e9) - (b.order ?? 1e9) || a.id - b.id,
};

const loadType = (typeName) => cached(`entries:${typeName}`, async () => {
  const type = getType(typeName);
  const rows = await (await getDb()).all('SELECT * FROM entries WHERE type = ? ORDER BY id', [typeName]);
  const sort = type?.sort === 'title' ? sorters.title(type.titleField) : sorters[type?.sort || 'newest'];
  return rows.map(fromRow).sort(sort);
});

/** Always a new array, so callers may sort or change it. */
export async function listEntries(typeName, { drafts = false } = {}) {
  const time = now(); // once, not for every entry
  return (await loadType(typeName)).filter((entry) => drafts || isLive(entry, time));
}

export async function listAll() {
  return (await Promise.all(contentTypes.map((type) => listEntries(type.name, { drafts: true })))).flat();
}

export const findBySlug = async (typeName, slug) => (await loadType(typeName)).find((entry) => entry.slug === slug) || null;

export async function findById(typeName, id) {
  const [row] = await (await getDb()).all('SELECT * FROM entries WHERE type = ? AND id = ?', [typeName, id]);
  return row ? fromRow(row) : null;
}

/** Swaps relation ids for the entries they point to. Missing or hidden ones become null. */
export async function withRelations(entries, options) {
  if (!entries.length) return entries;
  const type = getType(entries[0].type);
  const relations = type?.fields.filter((field) => field.type === 'relation') || [];
  if (!relations.length) return entries;
  const related = Object.fromEntries(await Promise.all(relations.map(async (field) => (
    [field.name, new Map((await listEntries(field.to, options)).map((entry) => [entry.id, entry]))]
  ))));
  return entries.map((entry) => ({
    ...entry,
    ...Object.fromEntries(relations.map((field) => [field.name, related[field.name].get(entry[field.name]) || null])),
  }));
}

/** Pages directly under the domain must not hide a page of the app, unless the type says it may replace it. */
function isTaken(type, slug) {
  if (type.path !== '/') return false;
  const path = `/${slug}`;
  if (type.replaces?.includes(path)) return false;
  return [...TAKEN_PATHS, ...sitePages, ...contentTypes.map((other) => other.path)].includes(path);
}

async function freeSlug(db, type, wanted, ownId) {
  const base = slugify(wanted) || 'page';
  for (let n = 1; ; n++) {
    const slug = n === 1 ? base : `${base}-${n}`;
    if (isTaken(type, slug)) continue;
    const [row] = await db.all('SELECT id FROM entries WHERE type = ? AND slug = ?', [type.name, slug]);
    if (!row || Number(row.id) === ownId) return slug;
  }
}

async function moveAddress(db, from, to) {
  await db.run('DELETE FROM redirects WHERE from_path = ?', [to]); // the new address is a real page now
  await db.run('UPDATE redirects SET to_path = ? WHERE to_path = ?', [to, from]); // no redirect chains
  await db.run('REPLACE INTO redirects (from_path, to_path) VALUES (?, ?)', [from, to]);
}

async function keepVersion(db, old, by) {
  await db.run('INSERT INTO revisions (entry_id, data, replaced_by, created_at) VALUES (?, ?, ?, ?)', [old.id, old.data, by, now()]);
  const versions = await db.all('SELECT id FROM revisions WHERE entry_id = ? ORDER BY id DESC', [old.id]);
  for (const { id } of versions.slice(KEEP_VERSIONS)) await db.run('DELETE FROM revisions WHERE id = ?', [id]);
}

/** When the page goes live. A chosen time wins; without one, a live page keeps its date and others start now. */
function publishTime(status, input, old) {
  const chosen = input.publishAt && !Number.isNaN(Date.parse(input.publishAt)) ? new Date(input.publishAt).toISOString() : null;
  if (status !== 'published') return old?.published_at && old.published_at <= now() ? old.published_at : null;
  if (chosen) return chosen;
  return old?.published_at && old.published_at <= now() ? old.published_at : now();
}

/** Creates (no id) or updates an entry. Returns { entry } or { errors }. */
export async function saveEntry(type, input, { id = null, sample = false, by = '' } = {}) {
  const { data, errors } = validateEntry(type, input);
  if (Object.keys(errors).length) return { errors };
  const status = input.status === 'published' ? 'published' : 'draft';
  const db = await getDb();
  const savedId = await db.tx(async (tx) => {
    const [old] = id ? await tx.all('SELECT * FROM entries WHERE type = ? AND id = ?', [type.name, id]) : [];
    if (id && !old) return null;
    const slug = await freeSlug(tx, type, input.slug || (old ? old.slug : data[type.titleField]), id);
    const time = now();
    const publishedAt = publishTime(status, input, old);
    const json = JSON.stringify(data);
    if (!old) {
      const result = await tx.run(
        'INSERT INTO entries (type, slug, status, sample, data, created_at, updated_at, published_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [type.name, slug, status, sample ? 1 : 0, json, time, time, publishedAt],
      );
      if (hasPages(type)) await tx.run('DELETE FROM redirects WHERE from_path = ?', [entryPath(type, slug)]);
      return result.insertId;
    }
    if (old.data !== json) await keepVersion(tx, old, by);
    await tx.run(
      'UPDATE entries SET slug = ?, status = ?, sample = 0, data = ?, updated_at = ?, published_at = ? WHERE id = ?',
      [slug, status, json, time, publishedAt, id],
    );
    // Only pages that were public can have visitors or Google links to keep working.
    if (hasPages(type) && old.slug !== slug && old.published_at && old.published_at <= time) await moveAddress(tx, entryPath(type, old.slug), entryPath(type, slug));
    return id;
  }).finally(clearCache);
  if (!savedId) return { errors: { _: 'This item no longer exists.' } };
  return { entry: await findById(type.name, savedId) };
}

export async function listVersions(entryId) {
  const rows = await (await getDb()).all('SELECT id, replaced_by, created_at FROM revisions WHERE entry_id = ? ORDER BY id DESC', [entryId]);
  return rows.map((row) => ({ id: Number(row.id), by: row.replaced_by, at: row.created_at }));
}

/** Puts back the text of an earlier version. The current one is kept as a version too. */
export async function restoreVersion(type, id, versionId, by) {
  const [version] = await (await getDb()).all('SELECT data FROM revisions WHERE id = ? AND entry_id = ?', [versionId, id]);
  const entry = await findById(type.name, id);
  if (!version || !entry) return { errors: { _: 'This version no longer exists.' } };
  return saveEntry(type, { ...JSON.parse(version.data), slug: entry.slug, status: entry.status, publishAt: entry.publishedAt }, { id, by });
}

export async function deleteEntry(typeName, id) {
  const db = await getDb();
  try {
    const { changes } = await db.run('DELETE FROM entries WHERE type = ? AND id = ?', [typeName, id]);
    if (changes) await db.run('DELETE FROM revisions WHERE entry_id = ?', [id]);
    return changes > 0;
  } finally { clearCache(); }
}

export async function findRedirect(fromPath) {
  const db = await getDb();
  const [row] = await db.all('SELECT to_path FROM redirects WHERE from_path = ?', [fromPath]);
  return row?.to_path || null;
}
