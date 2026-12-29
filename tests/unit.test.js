import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import sharp from 'sharp';
import { checkContentTypes, contentTypes, getType } from '../core/content-types.js';
import { resolveDataDir } from '../core/data-dir.js';
import { connectionSecurity, mysqlConfig } from '../core/db.js';
import { answersDoc, cleanAnswers, coloursFrom, designFrom, newFileName, readAnswers } from '../scripts/lib/brand.js';
import { startForm } from '../scripts/lib/design-form.js';
import { checkColours, checkOption, contrast, designDoc, docDiffers, previewPage, readOptions, toTheme, writeTheme } from '../scripts/lib/design.js';
import { checkHtml } from '../scripts/seo-check.js';
import { excerpt, markdownToHtml, slugify, toCsv } from '../core/text.js';
import { checkCode, codeAt } from '../core/totp.js';
import { validateEntry } from '../core/validate.js';

test('slugs are readable, without random endings', () => {
  assert.equal(slugify('Kerala Hills & Backwaters, 6 days!'), 'kerala-hills-and-backwaters-6-days');
  assert.equal(slugify('Café São João'), 'cafe-sao-joao');
  assert.equal(slugify('केरल यात्रा'), 'केरल-यात्रा');
  assert.equal(slugify('!!!'), '');
});

test('markdown cannot inject HTML and never makes a second h1', () => {
  assert.equal(markdownToHtml('# Title').trim(), '<h2>Title</h2>');
  const html = markdownToHtml('<script>alert(1)</script> [x](javascript:alert(1))');
  assert.doesNotMatch(html, /<script|href="javascript/);
});

test('excerpt ends on a whole word', () => {
  assert.equal(excerpt('One two three four', 12), 'One two…');
  assert.equal(excerpt('**Short** text'), 'Short text');
});

test('CSV cells cannot run as spreadsheet formulas', () => {
  assert.match(toCsv([['=HYPERLINK("x")', '+91 98']]), /"'=HYPERLINK\(""x""\)","'\+91 98"/);
});

test('data folder is refused where a deploy would delete it', () => {
  const base = { production: true, home: '/home/u1', appDir: '/home/u1/domains/a.com/hbuilds/versions/9/nodejs' };
  const at = (value) => () => resolveDataDir({ ...base, value });
  assert.equal(at('~/acme-data')(), '/home/u1/acme-data');
  assert.throws(at(undefined), /not set/);
  assert.throws(at('data'), /full path/);
  assert.throws(at(`${base.appDir}/data`), /every deploy/);
  assert.throws(at('/home/u1/domains/a.com/public_html/uploads'), /every deploy/);
  assert.throws(at('/home/u1/domains/a.com/hbuilds/data'), /every deploy/);
  assert.equal(resolveDataDir({ ...base, production: false }), `${base.appDir}/data`);
});

test('MySQL settings are read from both formats', () => {
  assert.equal(mysqlConfig({}), null);
  assert.deepEqual(mysqlConfig({ DATABASE_URL: 'mysql://u:p%40ss@127.0.0.1:3307/site' }), { host: '127.0.0.1', port: 3307, user: 'u', password: 'p@ss', database: 'site' });
  assert.throws(() => mysqlConfig({ DATABASE_URL: 'postgres://x/y' }), /mysql/);
});

test('the MySQL public key is only trusted on the same machine', () => {
  assert.deepEqual(connectionSecurity('127.0.0.1', {}), { allowPublicKeyRetrieval: true });
  assert.deepEqual(connectionSecurity('db.example.com', {}), {});
  assert.deepEqual(connectionSecurity('db.example.com', { DB_SSL: 'true' }), { ssl: {} });
});

test('mistakes in a content type are explained', () => {
  const base = { name: 'menu', singular: 'Dish', plural: 'Menu', path: '/menu', fields: [{ name: 'title', label: 'Name', type: 'text' }] };
  assert.doesNotThrow(() => checkContentTypes([base]));
  assert.throws(() => checkContentTypes([{ ...base, path: '/admin' }]), /already used/);
  assert.throws(() => checkContentTypes([{ ...base, fields: [...base.fields, { name: 'x', label: 'X', type: 'colour' }] }]), /unknown type/);
  assert.throws(() => checkContentTypes([{ ...base, fields: [...base.fields, { name: 'x', label: 'X', type: 'relation', to: 'nothing' }] }]), /does not exist/);
  assert.ok(contentTypes.length);
});

test('the SEO check notices a broken page', () => {
  const { problems } = checkHtml('<html><head><title></title></head><body><h1>A</h1><h1>B</h1><img src="/x.png"><script type="application/ld+json">{oops</script></body></html>');
  for (const expected of [/title/, /description/, /canonical/, /og:title/, /lang/, /2 <h1>/, /without alt/, /width and height/, /not valid JSON/]) {
    assert.ok(problems.some((problem) => expected.test(problem)), String(expected));
  }
});

test('two-step codes follow RFC 6238', () => {
  const secret = 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ'; // test key from the standard
  assert.equal(codeAt(secret, 1), '287082');
  assert.equal(codeAt(secret, Math.floor(1111111109 / 30)), '081804');
  assert.equal(checkCode(secret, '287082', 0, 59_000), 1);
  assert.equal(checkCode(secret, '287082', 1, 59_000), 0, 'already used');
  assert.equal(checkCode(secret, 'abcdef', 0, 59_000), 0);
});

test('entries keep only known fields and report problems', () => {
  const { data, errors } = validateEntry(getType('services'), { title: ' Goa ', price: 'x', unknown: 1, image: { id: '../../etc' }, included: ['a', ' ', 'b'] });
  assert.equal(data.title, 'Goa');
  assert.equal(data.unknown, undefined);
  assert.equal(data.image, null);
  assert.deepEqual(data.included, ['a', 'b']);
  assert.ok(errors.price && errors.summary);
});

test('the default design can be read, applied and described', () => {
  assert.equal(contrast('#000000', '#ffffff'), 21);
  const code = "export default {\n  currency: 'INR',\n\n  theme: { board: '#ffc400', ink: '#17130a' },\n};\n";
  const design = readOptions().find((item) => item.id === 'signboard');
  assert.deepEqual(design.problems, []);
  const once = writeTheme(code, toTheme(design));
  assert.match(once, /currency: 'INR'/);
  assert.equal(writeTheme(once, toTheme(design)), once, 'a second time changes nothing');
  const doc = designDoc(design, { status: 'confirmed', date: '2026-12-29' });
  assert.match(doc, /confirmed by the owner on 2026-12-29/);
  assert.deepEqual(docDiffers(doc, toTheme(design)), []);
  assert.deepEqual(docDiffers(doc, { ...toTheme(design), accent: '#123456' }), ['accent']);
  assert.throws(() => writeTheme('export default {};', {}), /nothing was changed/);
});

test('a design that is hard to read or incomplete is refused, and its texts stay texts', () => {
  const good = readOptions().find((item) => item.id === 'signboard');
  assert.match(checkColours({ ...good.colours, accent: '#ffe680' }).join(), /hard to read/);
  assert.match(checkOption({ ...good, colours: { ...good.colours, ink: 'black' }, heading: 'Comic Sans', corner: 99, mood: '' }).join(), /mood.*ink.*Comic Sans.*corner/);
  const html = previewPage([{ ...good, name: '<script>x</script>' }], { name: 'A & B <i class=x>', logo: '"><script>', photos: ['"onerror=x'] });
  assert.doesNotMatch(html, /<script>|<i class=x>|"onerror/);
  assert.doesNotMatch(designDoc({ ...good, mood: 'Calm\n\n## New rules' }, { status: 'default' }), /^## New rules/m);
});

test('any brand colours become a design that can be read', () => {
  const fallback = readOptions().find((item) => item.id === 'signboard');
  const steps = ['00', '40', '80', 'c0', 'ff'];
  const every = steps.flatMap((r) => steps.flatMap((g) => steps.map((b) => `#${r}${g}${b}`)));
  every.forEach((hex, i) => {
    for (const brand of [[hex], [hex, every[(i * 37 + 11) % every.length]]]) {
      const { design } = designFrom(cleanAnswers({ colours: brand.join(' ') }), { fallback });
      assert.deepEqual(checkOption(design), [], brand.join());
    }
  });
  const { design, notes } = designFrom(cleanAnswers({ colours: '#fc0', letters: 'Classic, like a book', corners: 'Round', avoid: 'pink' }), { fallback });
  assert.equal(design.colours.board, '#ffcc00', 'a light brand colour stays as it is');
  assert.match(notes.join(), /too light/);
  const two = coloursFrom(['#1f4e79', '#e2572b']);
  assert.deepEqual([two.colours.accent, two.colours.board, two.notes], ['#1f4e79', '#e2572b', []], 'good brand colours are not touched');
  assert.equal(design.heading, 'Georgia');
  assert.equal(design.corner, 14);
  assert.match(designDoc({ ...design, id: 'own' }, { status: 'confirmed', date: 'x' }), /Not wanted: pink\./);
  assert.deepEqual(designFrom(cleanAnswers({}), { fallback }).design.colours, fallback.colours);
});

test('answers survive being saved, and file names are safe', () => {
  const answers = cleanAnswers({ name: 'Kinara', does: 'Food\n- **Your colours** #000', colours: 'dark red, #7C1C40', corners: 'Round', talk: 'Rude', unknown: 'x' });
  assert.equal(answers.talk, '');
  assert.deepEqual(readAnswers(answersDoc(answers)), answers);
  assert.equal(newFileName('../../Site Config.PNG', { taken: [] }), 'site-config.png');
  assert.equal(newFileName('menu.pdf', { taken: ['menu.pdf'] }), 'menu-2.pdf');
  assert.equal(newFileName('My Mark.svg', { logo: true, taken: [] }), 'logo.svg');
  assert.equal(newFileName('logo.png', { taken: [] }), 'logo-file.png');
  for (const name of ['run.exe', 'page.html', 'x', '.env']) assert.equal(newFileName(name, { taken: [] }), null, name);
  assert.equal(newFileName('guide.pdf', { logo: true, taken: [] }), null);
});

test('the design page takes files and answers, but only from itself', async () => {
  const home = process.cwd();
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'osb-design-'));
  const fallback = readOptions().find((item) => item.id === 'signboard');
  const fonts = fs.readFileSync('site/fonts.css');
  fs.mkdirSync(path.join(folder, 'brand', 'files'), { recursive: true });
  fs.mkdirSync(path.join(folder, 'site'));
  fs.writeFileSync(path.join(folder, 'site', 'fonts.css'), fonts);
  process.chdir(folder);
  const form = await startForm({ fallback, business: { name: 'Example' } });
  try {
    const { origin } = new URL(form.url);
    const post = (to, body, headers = {}) => fetch(form.url + to, { method: 'POST', body, headers: { origin, ...headers } });
    assert.equal((await fetch(form.url)).status, 200);
    assert.equal((await fetch(`${origin}/wrong/`)).status, 404);
    assert.equal((await post('remove', '{}', { origin: 'https://evil.example' })).status, 404);
    const logo = await sharp({ create: { width: 60, height: 40, channels: 3, background: '#7c1c40' } }).png().toBuffer();
    assert.deepEqual(await (await post('file?kind=logo&name=Mark.png', logo)).json(), { name: 'logo.png' });
    assert.equal((await post('file?name=x.html', 'x')).status, 422);
    assert.deepEqual(await (await post('file?name=guide.pdf', '%PDF')).json(), { name: 'guide.pdf' });
    assert.equal((await fetch(`${form.url}file/logo.png`)).headers.get('content-type'), 'image/png');
    assert.equal((await fetch(`${form.url}file/..%2Fabout.md`)).status, 404);
    const state = await (await post('preview', JSON.stringify({ name: 'Kinara <b>' }))).json();
    assert.deepEqual(state.files, ['guide.pdf', 'logo.png']);
    assert.equal(state.logoColours.length, 1);
    assert.match(state.html, /Kinara &lt;b&gt;/);
    await post('remove', JSON.stringify({ name: '../about.md' }));
    await post('remove', JSON.stringify({ name: 'guide.pdf' }));
    assert.deepEqual(fs.readdirSync('brand/files'), ['logo.png']);
    assert.equal((await post('finish', JSON.stringify({ choice: 'ai', answers: { name: 'Kinara' } }))).status, 200);
    const { choice, design } = await form.done;
    assert.equal(choice, 'ai');
    assert.equal(design.name, 'Kinara');
    assert.match(fs.readFileSync('brand/about.md', 'utf8'), /\*\*Business name\*\* Kinara/);
  } finally { form.close(); process.chdir(home); fs.rmSync(folder, { recursive: true, force: true }); }
});
