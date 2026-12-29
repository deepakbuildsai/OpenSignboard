// Starts the website from an example that fits the business:
//   npm run example                     shows the list and asks
//   npm run example -- restaurant       uses one
//   npm run example -- restaurant --replace   also when content/ or the menu was changed. The old files are kept
// It changes content/, the menu, the enquiry questions and the words. The design, and everything in the admin
// that the owner wrote or edited, stays.
import path from 'node:path';
import { parseArgs } from 'node:util';
import config from '../site.config.js';
import { changesSince, readExamples, useExample } from './lib/examples.js';
import { ask, stop } from './lib/tools.js';

const { values: flags, positionals } = parseArgs({ options: { replace: { type: 'boolean' } }, allowPositionals: true });
const examples = await readExamples();
const list = () => examples.map(({ id, site }, i) => `  ${String(i + 1).padStart(2)}. ${site.label.padEnd(24)} ${id === config.example ? '(now) ' : ''}${site.text}`).join('\n');

let wanted = positionals[0];
if (!wanted) {
  console.log(`\nExample websites\n\n${list()}\n`);
  if (!process.stdin.isTTY) { console.log('Use one with: npm run example -- restaurant'); process.exit(0); }
  wanted = await ask('Which one is closest to your business? Type a number, or press Enter to change nothing: ');
  if (!wanted) { console.log('Nothing was changed.'); process.exit(0); }
}
const example = examples.find(({ id }, i) => id === wanted.toLowerCase() || String(i + 1) === wanted);
if (!example) stop(`There is no example "${wanted}". Choose one of these:\n${list()}`);

const from = examples.find(({ id }) => id === config.example);
const changed = from ? changesSince(from, config) : ['content/'];
if (changed.length && !flags.replace) {
  console.log(`\nThis website was already changed:\n${changed.slice(0, 8).map((name) => `  ${name}`).join('\n')}${changed.length > 8 ? `\n  and ${changed.length - 8} more` : ''}\n`);
  if (!process.stdin.isTTY) stop(`Nothing was changed. To replace these with the example, and keep a copy of them: npm run example -- ${example.id} --replace`);
  if (!/^y(es)?$/i.test(await ask('Replace them with the example? A copy is kept. [y/N] '))) { console.log('Nothing was changed.'); process.exit(0); }
}
const keepIn = changed.length ? path.join('.tools', `before-${new Date().toISOString().slice(0, 19).replaceAll(':', '-')}`) : undefined;
useExample(example, { config, from, keepIn });
console.log(`
✓ Your website starts from "${example.site.label}" now.${keepIn ? `\n  The old files are in ${keepIn}.` : ''}
  The names, prices and texts are invented examples. Replace them with your own in the admin, or let your AI helper do it.
  Your design has not changed. Content that you wrote or edited in the admin is still saved, but kinds of content that this
  example does not have are not shown.`);
process.exit(0);
