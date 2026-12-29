// Makes the design of the website from the owner's own files and answers.
//   npm run design                      opens the page to upload files and answer questions. Ends when the owner is finished
//   npm run design -- show own-a own-b  compares designs that an AI helper made in brand/designs
//   npm run design -- use own-a         puts a design on the website. Only after the owner said yes
//   npm run design -- list              names all designs and their problems
import fs from 'node:fs';
import path from 'node:path';
import config from '../site.config.js';
import { answersDoc, ABOUT, FILES, findLogo, isImage, listFiles, readAnswers } from './lib/brand.js';
import { checkOption, designDoc, docDiffers, FOLDER, previewPage, readOptions, toTheme, writeTheme } from './lib/design.js';
import { startForm } from './lib/design-form.js';
import { openBrowser, stop } from './lib/tools.js';

const PREVIEW = path.join('look', 'designs.html');
const [command = 'form', ...ids] = process.argv.slice(2);
if (!['form', 'show', 'use', 'list'].includes(command)) stop('Use: npm run design, or npm run design -- show, use or list.');
fs.mkdirSync(FILES, { recursive: true }); // not part of the project, so a fresh copy does not have it
if (!fs.existsSync(ABOUT)) fs.writeFileSync(ABOUT, answersDoc({}));
const all = readOptions();
const pick = (id) => all.find((design) => design.id === id) || stop(`There is no design "${id}". There are: ${all.map((design) => design.id).join(', ')}.`);
const doc = fs.existsSync('DESIGN.md') ? fs.readFileSync('DESIGN.md', 'utf8') : '';
const current = docDiffers(doc, config.theme).length ? '' : doc.match(/`brand\/designs\/([a-z0-9-]+)\.json`/)?.[1];

function use(design) {
  const problems = checkOption(design);
  if (problems.length) stop(`"${design.name}" cannot be used yet:\n  ${problems.join('\n  ')}`);
  const code = writeTheme(fs.readFileSync('site.config.js', 'utf8'), toTheme(design)); // first, because it can refuse
  fs.writeFileSync('site.config.js', code);
  fs.writeFileSync('DESIGN.md', designDoc(design, { status: 'confirmed', date: new Date().toISOString().slice(0, 10) }));
  // The small picture in the browser tab follows, as long as it is still the one of the kit.
  const icon = path.join('app', 'icon.svg');
  if (fs.existsSync(icon)) {
    const colours = { [config.theme.board]: design.colours.board, [config.theme.ink]: design.colours.ink };
    fs.writeFileSync(icon, fs.readFileSync(icon, 'utf8').replace(/#[0-9a-f]{6}/gi, (hex) => colours[hex.toLowerCase()] || hex));
  }
  console.log(`\n✓ The design "${design.name}" is on your website now. It is described in DESIGN.md.\n  It is only on this computer until you update your website on the internet.`);
}

/** The Latin letters of the fonts, inside the page, so it works without a server. */
function fontCss() {
  return [...fs.readFileSync('site/fonts.css', 'utf8').matchAll(/@font-face\s*{[^}]*}/g)].map(([rule]) => rule)
    .filter((rule) => !/U\+900|U\+100-/i.test(rule))
    .map((rule) => rule.replace(/url\('\.\/(fonts\/[^']+)'\)/, (_, file) => `url(data:font/woff2;base64,${fs.readFileSync(path.join('site', file)).toString('base64')})`)).join('\n');
}

if (command === 'list') {
  for (const design of all) console.log(`${design.id}${design.id === current ? '  (now on the website)' : ''}  ${design.name}: ${design.mood || ''}${design.problems.map((problem) => `\n  ✗ ${problem}`).join('')}`);
  if (all.some((design) => design.problems.length)) process.exitCode = 1;
} else if (command === 'use') {
  if (ids.length !== 1) stop('Name one design, for example: npm run design -- use own-a');
  use(pick(ids[0]));
} else if (command === 'show') {
  const wanted = ids.length ? ids.map(pick) : all.filter((design) => design.id.startsWith('own'));
  for (const design of wanted.filter((item) => item.problems.length)) console.log(`✗ "${design.id}" is not shown:\n  ${design.problems.join('\n  ')}`);
  const options = wanted.filter((design) => !design.problems.length);
  if (!options.length) stop('There is no design to show yet. Run npm run design, or let your AI helper make one.');
  const files = listFiles();
  const logo = findLogo(files);
  const address = (name) => `../brand/files/${encodeURIComponent(name)}`;
  const answers = readAnswers();
  fs.mkdirSync('look', { recursive: true });
  fs.writeFileSync(PREVIEW, previewPage(options, {
    name: answers.name || config.business.name, text: answers.does || config.business.description, logo: logo && address(logo),
    photos: files.filter((name) => isImage(name) && name !== logo && !name.endsWith('.svg')).map(address),
  }, { current, fontCss: fontCss() }));
  console.log(`${options.map((design, i) => `  ${i + 1}. ${design.name}: ${design.mood}`).join('\n')}\n\nSee them side by side: ${path.resolve(PREVIEW)}`);
} else {
  const fallback = all.find((design) => design.id === 'signboard') || stop('brand/designs/signboard.json, the default design, is missing.');
  const form = await startForm({ fallback, business: config.business, fontCss: fontCss() });
  console.log(`\nUpload your files and answer the questions here:\n  ${form.url}\n\nThis window waits until you are finished. To stop, press Ctrl+C.`);
  openBrowser(form.url);
  const late = setTimeout(() => { form.close(); console.log('\nNobody finished the page for three hours, so it was closed. Files that were added are kept.'); process.exit(0); }, 3 * 3600e3);
  const { choice, design } = await form.done;
  clearTimeout(late);
  form.close();
  if (choice === 'skip') console.log('\nNothing was changed.');
  else {
    fs.writeFileSync(path.join(FOLDER, 'own.json'), `${JSON.stringify(design, null, 2)}\n`);
    if (choice === 'use') use({ ...design, id: 'own' });
    else console.log(`\n✓ Saved: the answers in ${ABOUT}, ${listFiles().length} files in ${FILES}, and a first design in brand/designs/own.json.\n  Next, the AI helper makes designs from them. The website has not changed.`);
  }
}
