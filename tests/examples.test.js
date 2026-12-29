// Reads every example website in examples/ without building it. The full test run is `npm run test:examples`.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { pathToFileURL } from 'node:url';
import { checkContentTypes, entryPath, hasPages } from '../core/content-types.js';
import { slugify } from '../core/text.js';
import config from '../site.config.js';
import { sitePages } from '../site/pages.js';
import { changesSince, indexCode, readExamples, toCode, useExample } from '../scripts/lib/examples.js';

const examples = await readExamples();
const load = async (file) => (await import(pathToFileURL(path.resolve(file)))).default;
const copyKit = () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'osb-example-'));
  for (const name of ['content', 'examples', 'site.config.js', 'package.json']) fs.cpSync(name, path.join(root, name), { recursive: true });
  return root;
};

test('the website starts neutral, and content/ matches its example', () => {
  assert.equal(config.example, 'general');
  assert.deepEqual(changesSince(examples[0], config), []);
  assert.ok(examples.length >= 10);
});

for (const example of examples) {
  test(`example "${example.id}" is complete, and its links and pictures exist`, async () => {
    const root = copyKit();
    try {
      useExample(example, { config, from: examples[0], root });
      const types = checkContentTypes(await load(path.join(root, 'content', 'index.js')));
      const site = await load(path.join(root, 'site.config.js'));
      const samples = await load(path.join(root, 'content', 'samples.js'));
      assert.equal(site.example, example.id);
      assert.deepEqual(site.theme, config.theme, 'the design stays');
      assert.deepEqual(changesSince(example, site, root), []);

      const addresses = new Set([...sitePages, ...types.map((type) => type.path).filter(Boolean)]);
      const titles = {};
      for (const [name, entries] of Object.entries(samples)) {
        const type = types.find((one) => one.name === name);
        assert.ok(type, `samples.js names "${name}", which does not exist`);
        titles[name] = entries.map((entry) => entry[type.fields[0].name]);
        for (const entry of entries) if (hasPages(type)) addresses.add(entryPath(type, entry.slug || slugify(entry[type.fields[0].name])));
      }
      const used = new Set();
      for (const [name, entries] of Object.entries(samples)) {
        const type = types.find((one) => one.name === name);
        for (const entry of entries) {
          const where = `${name} "${entry[type.fields[0].name]}"`;
          const known = [...type.fields.map((field) => field.name), 'slug', 'seoTitle', 'seoDescription'];
          for (const key of Object.keys(entry)) assert.ok(known.includes(key), `${where}: unknown field "${key}"`);
          for (const field of type.fields) {
            const value = entry[field.name];
            if (field.required) assert.ok(value, `${where}: "${field.name}" is missing`);
            if (field.maxLength && value) assert.ok(value.length <= field.maxLength, `${where}: "${field.name}" is too long`);
            if (field.type === 'select' && value) assert.ok(field.options.includes(value), `${where}: "${value}" is not a choice`);
            if (field.type === 'relation' && value) assert.ok(titles[field.to]?.includes(value), `${where}: there is no "${value}"`);
            for (const picture of [value].flat().filter((one) => one?.file)) {
              assert.ok(picture.alt, `${where}: picture without a description`);
              assert.ok(fs.existsSync(path.join(root, 'content', 'samples', picture.file)), `${where}: ${picture.file} is missing`);
              used.add(picture.file);
            }
          }
          for (const [, link] of JSON.stringify(entry).matchAll(/\]\((\/[^)]*)\)/g)) assert.ok(addresses.has(link), `${where}: ${link} does not exist`);
        }
      }
      for (const link of [...site.nav, site.words.button]) assert.ok(addresses.has(link.path), `the menu names ${link.path}, which does not exist`);
      assert.deepEqual(fs.readdirSync(path.join(root, 'content', 'samples')).filter((file) => !used.has(file)), [], 'every picture is used');
      assert.deepEqual(Object.keys(example.site.words).sort(), Object.keys(examples[0].site.words).sort());
    } finally { fs.rmSync(root, { recursive: true, force: true }); }
  });
}

test('own details and old files survive a change of the example', async () => {
  const root = copyKit();
  try {
    const own = { ...config, business: { ...config.business, name: "Asha's Kitchen", city: 'Pune' } };
    const file = path.join(root, 'site.config.js');
    fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace(/ {4}name: '.*',/, "    name: 'Asha\\'s Kitchen',").replace("city: ''", "city: 'Pune'"));
    fs.writeFileSync(path.join(root, 'content', 'offers.js'), 'export default {};');
    assert.deepEqual(changesSince(examples[0], own, root), ['content/offers.js']);
    const restaurant = examples.find(({ id }) => id === 'restaurant');
    const keepIn = path.join(root, 'old');
    useExample(restaurant, { config: own, from: examples[0], root, keepIn });
    const site = await load(file);
    assert.deepEqual([site.business.name, site.business.city, site.schemaType], ["Asha's Kitchen", 'Pune', 'Restaurant']);
    assert.ok(fs.existsSync(path.join(keepIn, 'content', 'offers.js')) && !fs.existsSync(path.join(root, 'content', 'offers.js')));
    assert.match(indexCode(restaurant), /\[pages, dishes, blog, testimonials, faqs\]/);
    assert.equal(toCode("it's $&"), "'it\\'s $&'");
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});
