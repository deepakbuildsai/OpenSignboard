// One small database layer over MySQL (production) and SQLite (no setup, for local work).
// SQL used with it must run on both: `?` placeholders, REPLACE INTO, no JSON functions.
import path from 'node:path';
import { ConfigError, dataDir } from './data-dir.js';

const migrations = [
  // Never edit a released migration. Add a new function at the end instead.
  ({ autoId }) => [
    `CREATE TABLE IF NOT EXISTS entries (
      id ${autoId}, type VARCHAR(50) NOT NULL, slug VARCHAR(160) NOT NULL, status VARCHAR(10) NOT NULL,
      sample INTEGER NOT NULL DEFAULT 0, data LONGTEXT NOT NULL, created_at VARCHAR(24) NOT NULL,
      updated_at VARCHAR(24) NOT NULL, published_at VARCHAR(24), UNIQUE (type, slug))`,
    'CREATE TABLE IF NOT EXISTS settings (name VARCHAR(100) NOT NULL PRIMARY KEY, value LONGTEXT NOT NULL)',
    'CREATE TABLE IF NOT EXISTS redirects (from_path VARCHAR(255) NOT NULL PRIMARY KEY, to_path VARCHAR(255) NOT NULL)',
    `CREATE TABLE IF NOT EXISTS enquiries (
      id ${autoId}, name VARCHAR(120) NOT NULL, phone VARCHAR(40) NOT NULL, email VARCHAR(254) NOT NULL,
      message TEXT NOT NULL, extra TEXT NOT NULL, page VARCHAR(255) NOT NULL, status VARCHAR(10) NOT NULL,
      emailed INTEGER NOT NULL DEFAULT 0, created_at VARCHAR(24) NOT NULL)`,
    `CREATE TABLE IF NOT EXISTS users (
      id ${autoId}, email VARCHAR(191) NOT NULL UNIQUE, password VARCHAR(255) NOT NULL, created_at VARCHAR(24) NOT NULL)`,
    `CREATE TABLE IF NOT EXISTS sessions (
      token_hash VARCHAR(64) NOT NULL PRIMARY KEY, user_id INTEGER NOT NULL, expires_at VARCHAR(24) NOT NULL)`,
  ],
  // 0.2: team accounts, two-step login, version history and the picture library
  ({ autoId }) => [
    "ALTER TABLE users ADD COLUMN role VARCHAR(10) NOT NULL DEFAULT 'owner'",
    'ALTER TABLE users ADD COLUMN totp_secret VARCHAR(64)',
    'ALTER TABLE users ADD COLUMN totp_step INTEGER NOT NULL DEFAULT 0',
    'ALTER TABLE users ADD COLUMN recovery_codes TEXT',
    `CREATE TABLE IF NOT EXISTS revisions (
      id ${autoId}, entry_id INTEGER NOT NULL, data LONGTEXT NOT NULL, replaced_by VARCHAR(191) NOT NULL, created_at VARCHAR(24) NOT NULL)`,
    'CREATE INDEX revisions_entry ON revisions (entry_id)',
    `CREATE TABLE IF NOT EXISTS media (
      id VARCHAR(20) NOT NULL PRIMARY KEY, width INTEGER NOT NULL, height INTEGER NOT NULL, widths VARCHAR(100) NOT NULL,
      alt VARCHAR(200) NOT NULL, created_at VARCHAR(24) NOT NULL)`,
  ],
];

export function mysqlConfig(env = process.env) {
  if (env.DB_HOST && env.DB_NAME) {
    return { host: env.DB_HOST, port: Number(env.DB_PORT || 3306), user: env.DB_USER, password: env.DB_PASSWORD, database: env.DB_NAME };
  }
  if (!env.DATABASE_URL) return null;
  const url = new URL(env.DATABASE_URL);
  if (!['mysql:', 'mariadb:'].includes(url.protocol)) {
    throw new ConfigError('DATABASE_URL must start with mysql://. Other databases are not supported.');
  }
  return {
    host: url.hostname, port: Number(url.port || 3306), user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password), database: decodeURIComponent(url.pathname.slice(1)),
  };
}

/** MySQL 8 may send its public key first. That is only safe when nobody sits between app and database. */
export function connectionSecurity(host, env = process.env) {
  if (['127.0.0.1', 'localhost', '::1'].includes(host)) return { allowPublicKeyRetrieval: true };
  return env.DB_SSL === 'true' ? { ssl: {} } : {};
}

async function openMysql(config) {
  const { default: mysql } = await import('mysql2/promise');
  const pool = mysql.createPool({ ...config, ...connectionSecurity(config.host), connectionLimit: 5, charset: 'utf8mb4' });
  const wrap = (conn) => ({
    all: async (sql, params = []) => (await conn.execute(sql, params))[0],
    run: async (sql, params = []) => {
      const [result] = await conn.execute(sql, params);
      return { insertId: Number(result.insertId), changes: result.affectedRows };
    },
  });
  return {
    ...wrap(pool),
    kind: 'mysql',
    autoId: 'INTEGER NOT NULL AUTO_INCREMENT PRIMARY KEY',
    async tx(fn) {
      const conn = await pool.getConnection();
      try {
        await conn.beginTransaction();
        const result = await fn(wrap(conn));
        await conn.commit();
        return result;
      } catch (error) {
        await conn.rollback();
        throw error;
      } finally {
        conn.release();
      }
    },
  };
}

async function openSqlite() {
  const sqlite = process.getBuiltinModule?.('node:sqlite');
  if (!sqlite) throw new ConfigError('Node.js 22.13 or newer is needed when no MySQL database is configured.');
  const db = new sqlite.DatabaseSync(path.join(/* turbopackIgnore: true */ dataDir(), 'site.db'));
  db.exec('PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000;');
  const direct = {
    all: async (sql, params = []) => db.prepare(sql).all(...params).map((row) => ({ ...row })),
    run: async (sql, params = []) => {
      const result = db.prepare(sql).run(...params);
      return { insertId: Number(result.lastInsertRowid), changes: Number(result.changes) };
    },
  };
  // All requests share one connection, so queries wait while a transaction is open.
  let queue = Promise.resolve();
  const exclusive = (fn) => {
    const result = queue.then(fn);
    queue = result.catch(() => {});
    return result;
  };
  return {
    kind: 'sqlite',
    autoId: 'INTEGER PRIMARY KEY AUTOINCREMENT',
    all: (sql, params) => exclusive(() => direct.all(sql, params)),
    run: (sql, params) => exclusive(() => direct.run(sql, params)),
    tx: (fn) => exclusive(async () => {
      db.exec('BEGIN IMMEDIATE');
      try {
        const result = await fn(direct);
        db.exec('COMMIT');
        return result;
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
    }),
  };
}

async function open() {
  const config = mysqlConfig();
  const db = config ? await openMysql(config) : await openSqlite();
  await db.run('CREATE TABLE IF NOT EXISTS schema_version (version INTEGER NOT NULL PRIMARY KEY)');
  const [{ version }] = await db.all('SELECT COALESCE(MAX(version), 0) AS version FROM schema_version');
  for (let next = Number(version); next < migrations.length; next++) {
    for (const sql of migrations[next](db)) {
      // MySQL cannot undo half a migration, so running one again must skip what is already there.
      await db.run(sql).catch((error) => { if (!/duplicate (column|key) name|index \S+ already exists/i.test(error.message)) throw error; });
    }
    await db.run('REPLACE INTO schema_version (version) VALUES (?)', [next + 1]);
  }
  return db;
}

/** The shared connection. Next.js can load this module more than once, so it is kept on globalThis. */
export function getDb() {
  globalThis.__osbDb ??= open().catch((error) => {
    globalThis.__osbDb = undefined; // try again on the next request
    throw error;
  });
  return globalThis.__osbDb;
}
