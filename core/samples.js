import fs from 'node:fs/promises';
import path from 'node:path';
import samples from '../content/samples.js';
import { clearCache } from './cache.js';
import { getType } from './content-types.js';
import { getDb } from './db.js';
import { listEntries, saveEntry } from './entries.js';
import { saveImage } from './images.js';

/**
 * Adds the entries from content/samples.js. In that file an image is written as
 * { file: 'kerala.svg', alt: '…' } and a relation as the title of the entry it points to.
 */
async function load() {
  const pictures = new Map();
  const picture = async ({ file, alt }) => {
    if (!pictures.has(file)) {
      const source = await fs.readFile(path.join(/* turbopackIgnore: true */ process.cwd(), 'content', 'samples', path.basename(file)));
      pictures.set(file, await saveImage(source, { allowSvg: true }));
    }
    return { ...pictures.get(file), alt };
  };
  for (const [typeName, entries] of Object.entries(samples)) {
    const type = getType(typeName);
    if (!type) throw new Error(`content/samples.js: there is no content type called "${typeName}".`);
    const mine = (await listEntries(typeName, { drafts: true })).filter((entry) => !entry.sample);
    for (const entry of entries) {
      if (mine.some((own) => own.slug === entry.slug || own[type.titleField] === entry[type.titleField])) continue; // the owner has made this one their own
      const input = { ...entry, status: 'published' };
      for (const field of type.fields) {
        const value = entry[field.name];
        if (!value) continue;
        if (field.type === 'image') input[field.name] = await picture(value);
        if (field.type === 'images') input[field.name] = await Promise.all(value.map(picture));
        if (field.type === 'relation') {
          const target = (await listEntries(field.to, { drafts: true })).find((e) => e[getType(field.to).titleField] === value);
          input[field.name] = target?.id ?? null;
        }
      }
      const { errors } = await saveEntry(type, input, { sample: true });
      if (errors) throw new Error(`content/samples.js: ${typeName} "${entry[type.titleField]}": ${Object.values(errors).join(' ')}`);
    }
  }
}

export function loadSamples({ replace = false } = {}) {
  globalThis.__osbSamples ??= (replace ? removeSamples().then(load) : load()).finally(() => { globalThis.__osbSamples = undefined; });
  return globalThis.__osbSamples;
}

export async function removeSamples() {
  const { changes } = await (await getDb()).run('DELETE FROM entries WHERE sample = 1');
  clearCache();
  return changes;
}

export async function countSamples() {
  const rows = await (await getDb()).all("SELECT type, COUNT(*) AS total FROM entries WHERE sample = 1 AND status = 'published' GROUP BY type");
  // Leftovers of another example (npm run example) belong to kinds of content that no longer exist, so nobody sees them.
  return rows.filter((row) => getType(row.type)).reduce((sum, row) => sum + Number(row.total), 0);
}

const samplesKey = () => JSON.stringify(Object.entries(samples).map(([typeName, entries]) => [typeName, entries.map((entry) => entry[getType(typeName)?.titleField])]));
/** True when the database still holds examples that are no longer in content/samples.js, for example after `npm run example`. */
async function hasOldSamples() {
  const rows = await (await getDb()).all('SELECT type, data FROM entries WHERE sample = 1');
  return rows.some((row) => {
    const field = getType(row.type)?.titleField;
    return !field || !samples[row.type]?.some((entry) => entry[field] === JSON.parse(row.data)[field]);
  });
}

/**
 * A fresh copy on your own computer shows the example site at once, without any setup. When content/samples.js
 * changes, the examples are replaced. An example that the owner has edited is theirs, so it stays.
 */
export async function loadSamplesOnFirstDevRun() {
  if (process.env.NODE_ENV === 'production') return;
  const key = samplesKey();
  if (globalThis.__osbFirstRun === key) return;
  if (globalThis.__osbSamples) { await globalThis.__osbSamples; return; } // another request is loading them
  const [entry] = await (await getDb()).all('SELECT id FROM entries LIMIT 1');
  if (!entry) await loadSamples();
  else if (await hasOldSamples()) await loadSamples({ replace: true });
  globalThis.__osbFirstRun = key;
}
