import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export class ConfigError extends Error {}

const isInside = (child, parent) => {
  const rel = path.relative(parent, child);
  return rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel));
};

// Hosts replace these folders on every deploy, so anything stored in them is lost.
const REPLACED_ON_DEPLOY = ['hbuilds', 'public_html'];

/** Works out where uploads (and the SQLite file) live. Refuses places a redeploy would wipe. */
export function resolveDataDir({ value, production, appDir, home }) {
  if (!value) {
    if (production) {
      throw new ConfigError('DATA_DIR is not set. Set it to a folder outside the app, for example ~/my-business-data.');
    }
    return path.join(appDir, 'data');
  }
  const dir = value.startsWith('~/') ? path.join(home, value.slice(2)) : value;
  if (!production) return path.resolve(appDir, dir);
  if (!path.isAbsolute(dir)) {
    throw new ConfigError('DATA_DIR must be a full path or start with ~/, for example ~/my-business-data.');
  }
  const segments = path.normalize(dir).split(path.sep);
  if (isInside(path.normalize(dir), appDir) || REPLACED_ON_DEPLOY.some((name) => segments.includes(name))) {
    throw new ConfigError(`DATA_DIR (${dir}) is inside a folder that is replaced on every deploy. Your images would be deleted. Use a folder outside the app, for example ~/my-business-data.`);
  }
  return dir;
}

export function dataDir() {
  const dir = resolveDataDir({
    value: process.env.DATA_DIR,
    production: process.env.NODE_ENV === 'production',
    appDir: /* turbopackIgnore: true */ process.cwd(),
    home: os.homedir(),
  });
  fs.mkdirSync(/* turbopackIgnore: true */ path.join(dir, 'media'), { recursive: true });
  return dir;
}

export const mediaPath = (file) => path.join(/* turbopackIgnore: true */ dataDir(), 'media', file);
