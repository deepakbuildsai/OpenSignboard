// The example websites in examples/, one folder for each kind of business:
//   site.js      name, business type, menu, enquiry questions and words for site.config.js
//   types/       its own kinds of content, copied to content/
//   samples.js   its example entries, copied to content/samples.js
//   pictures/    copied to content/samples/
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export const FOLDER = 'examples';
/** Kinds of content that every website keeps. The first goes at the start of the list, the others at the end. */
const SHARED = ['pages', 'blog', 'testimonials', 'faqs'];
/** The parts of site.config.js that belong to an example. The rest, such as colours and currency, stays. */
const PARTS = ['example', 'schemaType', 'business', 'nav', 'enquiry', 'words'];

const files = (folder) => (fs.existsSync(folder) ? fs.readdirSync(folder).filter((name) => !name.startsWith('.')).sort() : []);
const same = (a, b) => fs.existsSync(a) && fs.existsSync(b) && fs.readFileSync(a).equals(fs.readFileSync(b));
const load = async (file) => (await import(pathToFileURL(path.resolve(file)))).default;

export const exampleIds = (root = '.') => files(path.join(root, FOLDER)).filter((id) => fs.existsSync(path.join(root, FOLDER, id, 'site.js')));

/** All examples, the neutral one first. */
export async function readExamples(root = '.') {
  const all = await Promise.all(exampleIds(root).map(async (id) => ({ id, folder: path.join(root, FOLDER, id), site: await load(path.join(root, FOLDER, id, 'site.js')) })));
  return all.sort((a, b) => (a.site.order ?? 99) - (b.site.order ?? 99) || a.id.localeCompare(b.id));
}

const quote = (text) => `'${text.replaceAll('\\', '\\\\').replaceAll("'", "\\'").replaceAll('\n', '\\n')}'`;
/** Writes a value the way a person would write it in site.config.js. */
export function toCode(value, indent = 2) {
  if (typeof value === 'string') return quote(value);
  if (value === null || typeof value !== 'object') return String(value);
  const key = (name) => (/^[a-z_$][\w$]*$/i.test(name) ? name : quote(name));
  const parts = Array.isArray(value) ? value.map((item) => toCode(item, indent + 2)) : Object.entries(value).map(([name, item]) => `${key(name)}: ${toCode(item, indent + 2)}`);
  const [open, close] = Array.isArray(value) ? ['[', ']'] : ['{ ', ' }'];
  const line = open + parts.join(', ') + close;
  if (!line.includes('\n') && line.length + indent < 110 && indent > 2) return line;
  const space = ' '.repeat(indent);
  return `${open.trim()}\n${parts.map((part) => `${space}  ${part},\n`).join('')}${space}${close.trim()}`;
}

const partOf = (name) => new RegExp(`^  ${name}: (?:\\{\\n[\\s\\S]*?^  \\}|\\[\\n[\\s\\S]*?^  \\]|[^\\n{[][^\\n]*?),$`, 'm');

/** site.config.js with the parts of the example put in. Throws when the file has an unknown form. */
export function writeConfig(code, example, business) {
  const values = { ...example.site, example: example.id, business };
  return PARTS.reduce((text, name) => {
    if (!partOf(name).test(text)) throw new Error(`The part "${name}" was not found in site.config.js.`);
    return text.replace(partOf(name), () => `  ${name}: ${toCode(values[name])},`);
  }, code);
}

/** The starting details for site.config.js. Details that the user has typed there stay. */
export function mergeBusiness(current, from, to) {
  return Object.fromEntries(Object.entries(current).map(([name, value]) => [name, value && value !== from?.[name] ? value : to[name] ?? '']));
}

const typeNames = (example) => files(path.join(example.folder, 'types')).map((name) => name.replace(/\.js$/, ''));
const variable = (name) => name.replace(/-(\w)/g, (_, letter) => letter.toUpperCase());

export function indexCode(example) {
  const own = example.site.types || typeNames(example);
  const names = [SHARED[0], ...own, ...SHARED.slice(1)];
  return `// The kinds of content on this website. Each one gets its own admin screen, page addresses,
// sitemap entries and SEO checks. To add a kind: create a file like ${own[0]}.js and list it here.
${[...names].sort().map((name) => `import ${variable(name)} from './${name}.js';\n`).join('')}
export default [${names.map(variable).join(', ')}];
`;
}

/** Files in content/ and parts of site.config.js that no longer match the example they came from. */
export function changesSince(example, config, root = '.') {
  const at = (...parts) => path.join(root, 'content', ...parts);
  const changed = [];
  if (!same(at('samples.js'), path.join(example.folder, 'samples.js'))) changed.push('content/samples.js');
  if (fs.readFileSync(at('index.js'), 'utf8') !== indexCode(example)) changed.push('content/index.js');
  for (const name of typeNames(example)) if (!same(at(`${name}.js`), path.join(example.folder, 'types', `${name}.js`))) changed.push(`content/${name}.js`);
  const known = new Set([...SHARED, ...typeNames(example), 'index', 'samples'].map((name) => `${name}.js`));
  for (const name of files(at())) if (name.endsWith('.js') && !known.has(name)) changed.push(`content/${name}`);
  const pictures = files(path.join(example.folder, 'pictures'));
  for (const name of files(at('samples'))) if (!pictures.includes(name) || !same(at('samples', name), path.join(example.folder, 'pictures', name))) changed.push(`content/samples/${name}`);
  for (const name of ['schemaType', 'nav', 'enquiry', 'words']) if (JSON.stringify(config[name]) !== JSON.stringify(example.site[name])) changed.push(`"${name}" in site.config.js`);
  return changed;
}

/** Puts an example into content/ and site.config.js. The old files are kept in the folder `keepIn`. */
export function useExample(example, { config, from, root = '.', keepIn }) {
  const at = (...parts) => path.join(root, 'content', ...parts);
  const configFile = path.join(root, 'site.config.js');
  const code = writeConfig(fs.readFileSync(configFile, 'utf8'), example, mergeBusiness(config.business, from?.site.business, example.site.business));
  if (keepIn) {
    fs.mkdirSync(keepIn, { recursive: true });
    fs.cpSync(at(), path.join(keepIn, 'content'), { recursive: true });
    fs.copyFileSync(configFile, path.join(keepIn, 'site.config.js'));
  }
  for (const name of files(at())) if (name.endsWith('.js') && !SHARED.includes(name.slice(0, -3))) fs.rmSync(at(name));
  fs.rmSync(at('samples'), { recursive: true, force: true });
  fs.cpSync(path.join(example.folder, 'types'), at(), { recursive: true });
  fs.cpSync(path.join(example.folder, 'pictures'), at('samples'), { recursive: true });
  fs.copyFileSync(path.join(example.folder, 'samples.js'), at('samples.js'));
  fs.writeFileSync(at('index.js'), indexCode(example));
  fs.writeFileSync(configFile, code);
}
