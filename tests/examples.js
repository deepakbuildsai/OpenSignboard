// Builds and checks a real website from every example, each in its own copy:
//   npm run test:examples                 all of them
//   npm run test:examples -- restaurant gym   only these
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { exampleIds } from '../scripts/lib/examples.js';

const AT_ONCE = Math.max(1, Math.min(3, Math.floor(os.availableParallelism() / 3)));
const SKIP = new Set(['node_modules', '.next', '.git', 'data', 'launch', 'look', '.tools', '.hostinger']);
const wanted = process.argv.slice(2);
const queue = wanted.length ? wanted : exampleIds();
const env = { ...process.env, CI: '1' };
delete env.TEST_DATABASE_URL;
let failed = 0;

async function check(id) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), `osb-${id}-`));
  try {
    for (const name of fs.readdirSync('.')) if (!SKIP.has(name) && !/^\.env/.test(name)) fs.cpSync(name, path.join(root, name), { recursive: true, filter: (from) => !from.startsWith(path.join('brand', 'files')) });
    // Hard links cost no space. Another disk needs a real copy.
    if (process.platform === 'win32' || spawnSync('cp', ['-al', 'node_modules', root], { stdio: 'ignore' }).status !== 0) fs.cpSync('node_modules', path.join(root, 'node_modules'), { recursive: true });
    const run = (args) => new Promise((resolve) => {
      let text = '';
      const child = spawn(process.execPath, args, { cwd: root, env });
      child.stdout.on('data', (data) => { text += data; });
      child.stderr.on('data', (data) => { text += data; });
      child.once('exit', (code) => resolve({ ok: code === 0, text }));
    });
    let result = await run(['scripts/example.js', id]);
    if (result.ok) result = await run(['scripts/check.js']);
    console.log(result.ok ? `✓ ${id}` : `✗ ${id}\n${result.text}`);
    if (!result.ok) failed++;
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
}

await Promise.all(Array.from({ length: AT_ONCE }, async () => { while (queue.length) await check(queue.shift()); }));
console.log(failed ? `\n${failed} to fix.` : '\nEvery example is ready for visitors.');
process.exit(failed ? 1 : 0);
