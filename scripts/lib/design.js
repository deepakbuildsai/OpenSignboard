// The design of a website as data: checks it, shows it, and writes it into the project. Used by scripts/design.js.
import fs from 'node:fs';
import path from 'node:path';

export const FOLDER = path.join('brand', 'designs');
/** What each colour is for. The names are the ones in `theme` (site.config.js). */
export const ROLES = {
  board: ['Highlight', 'Signs, main facts, small marks. With dark text on it'],
  ink: ['Text', 'Text, the footer and dark buttons'],
  paper: ['Background', 'The page behind everything'],
  wash: ['Quiet background', 'Every second section, to separate it'],
  accent: ['Action', 'Links, buttons and the enquiry section. With light text on it'],
};
/** Text and background that meet on every website of this kit, including the admin. */
const PAIRS = [['ink', 'paper'], ['ink', 'wash'], ['ink', 'board'], ['accent', 'paper'], ['accent', 'wash'], ['paper', 'accent']];
/** Fonts that computers and phones already have. Others need a file in site/fonts. */
const SYSTEM_FONTS = { Georgia: "Georgia, 'Noto Serif', serif", 'system-ui': 'system-ui, sans-serif' };
const HEX = /^#[0-9a-f]{6}$/i;

const light = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
/** How well two colours can be told apart, from 1 (not at all) to 21 (black on white). Text needs 4.5. */
export function contrast(a, b) {
  const [x, y] = [light(a), light(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

/** Problems with the colours, in plain words. Colours that are not written as #rrggbb are left alone. */
export function checkColours(colours) {
  return PAIRS.filter(([a, b]) => HEX.test(colours[a]) && HEX.test(colours[b]) && contrast(colours[a], colours[b]) < 4.5)
    .map(([a, b]) => `"${a}" (${colours[a]}) on "${b}" (${colours[b]}) is hard to read: contrast ${contrast(colours[a], colours[b]).toFixed(1)}, needed 4.5`);
}

export const fontNames = (css = fs.readFileSync('site/fonts.css', 'utf8')) => [...new Set([...css.matchAll(/font-family:\s*'([^']+)'/g)].map(([, name]) => name))];

export function checkOption(design, fonts = fontNames()) {
  const problems = [];
  for (const key of ['name', 'for', 'mood', 'voice', 'pictures', 'layout']) if (typeof design[key] !== 'string' || !design[key].trim()) problems.push(`"${key}" is missing`);
  const colours = design.colours || {};
  for (const role of Object.keys(ROLES)) if (!HEX.test(colours[role] || '')) problems.push(`colour "${role}" must look like #0b5a50`);
  for (const key of ['heading', 'body']) if (!fonts.includes(design[key]) && !SYSTEM_FONTS[design[key]]) problems.push(`font "${design[key]}" is not here. Use ${[...fonts, ...Object.keys(SYSTEM_FONTS)].join(', ')}, or add its file to site/fonts and site/fonts.css`);
  if (!Number.isInteger(design.corner) || design.corner < 0 || design.corner > 24) problems.push('"corner" must be a whole number from 0 (square) to 24 (very round)');
  if (HEX.test(colours.board) && HEX.test(colours.accent) && contrast(colours.board, colours.accent) < 2) problems.push(`"board" (${colours.board}) and "accent" (${colours.accent}) look too similar next to each other: contrast ${contrast(colours.board, colours.accent).toFixed(1)}, needed 2`);
  return [...problems, ...checkColours(colours)];
}

export function readOptions(folder = FOLDER) {
  const names = fs.existsSync(folder) ? fs.readdirSync(folder).filter((name) => /^[a-z0-9-]+\.json$/.test(name)) : [];
  return names.map((name) => {
    const id = name.slice(0, -5);
    try {
      const design = JSON.parse(fs.readFileSync(path.join(folder, name), 'utf8'));
      return { ...design, id, problems: checkOption(design) };
    } catch (error) { return { id, name: id, problems: [`cannot be read: ${error.message}`] }; }
  }).sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || a.id.localeCompare(b.id)); // designs made for this business have no order and come first
}

const stack = (font) => SYSTEM_FONTS[font] || `'${font}', 'Noto Sans', system-ui, sans-serif`;
/** The values for `theme` in site.config.js. Each one becomes a CSS variable with the same name. */
export const toTheme = (design) => ({
  ...Object.fromEntries(Object.keys(ROLES).map((role) => [role, design.colours[role].toLowerCase()])),
  heading: stack(design.heading), 'heading-weight': design.heading === 'Yatra One' ? '400' : '700', // Yatra One has only one weight
  body: stack(design.body), corner: `${design.corner}px`,
});

/** Replaces `theme` in the text of site.config.js and leaves everything else as it is. */
export function writeTheme(code, theme) {
  const found = [...code.matchAll(/^ {2}theme: \{[^{}]*\},?$/gm)];
  if (found.length !== 1) throw new Error('"theme" was not found in site.config.js, so nothing was changed.');
  const value = (text) => (text.includes("'") ? `"${text}"` : `'${text}'`);
  const lines = Object.entries(theme).map(([name, text]) => `    ${/^\w+$/.test(name) ? name : `'${name}'`}: ${value(text)},`);
  return code.replace(found[0][0], () => `  theme: {\n${lines.join('\n')}\n  },`);
}

/** Text that people or an AI wrote, on one line, so it cannot add headings or tables of its own. */
const line = (text) => String(text).replace(/\s+/g, ' ').replaceAll('|', '/').trim();
const cornerText = (n) => (n === 0 ? 'Square corners' : n <= 5 ? 'Slightly rounded corners' : n <= 12 ? 'Rounded corners' : 'Very round corners');

/** The design document. People read it, and AI helpers follow it. */
export function designDoc(design, { status, date }) {
  const c = design.colours;
  const row = (role) => `| ${ROLES[role][0]} | \`${role}\` | ${c[role].toLowerCase()} | ${ROLES[role][1]} |`;
  return `# Design of this website

- **Design:** ${line(design.name)} (\`brand/designs/${design.id}.json\`)
- **Status:** ${status === 'confirmed' ? `confirmed by the owner on ${date}` : 'default. The owner has not chosen a design yet'}
- **Feeling:** ${line(design.mood)}

AI helpers: follow this file for every page. If a wish of the owner does not fit, say so and ask before you change the design.

## Colours

| Use | Name in \`theme\` | Colour | Where |
|---|---|---|---|
${Object.keys(ROLES).map(row).join('\n')}

Use the names (\`var(--accent)\`), never the codes, so a later change reaches every page. Do not add other colours. Text needs a contrast of at least 4.5:1.

## Type and shape

- **Headings:** ${design.heading}. **Text:** ${design.body}. No third font.
- **Corners:** ${cornerText(design.corner)}, ${design.corner}px, the same everywhere (\`var(--corner)\`).

## Layout

${line(design.layout)}

## Pictures

${line(design.pictures)} Only pictures the owner has the rights to.

## Words

${line(design.voice)} Never invent reviews, prices or numbers.

${design.avoid || design.more ? `## Wishes of the owner\n\n${[design.avoid && `- Not wanted: ${line(design.avoid)}`, design.more && `- Also: ${line(design.more)}`].filter(Boolean).join('\n')}\n\n` : ''}## Change the design

Run \`npm run design\` to change your answers and files, or tell your AI helper what you would like. This file is written new when a design is confirmed. The answers of the owner are in \`brand/about.md\`.
`;
}

/** Colours in DESIGN.md that differ from site.config.js, for example after somebody changed only one of them. */
export function docDiffers(doc, theme) {
  return Object.keys(ROLES).filter((role) => {
    const told = doc.match(new RegExp(`\`${role}\` \\| (#[0-9a-f]{6})`, 'i'))?.[1];
    return told && theme[role] && told.toLowerCase() !== theme[role].toLowerCase();
  });
}

export const esc = (text) => String(text ?? '').replace(/[&<>"]/g, (sign) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[sign]));

/** A small website in one design. `brand` has the owner's name, sentence, logo and photos (addresses of pictures). */
export function example(design, { name, text, logo, photos = [] }) {
  const vars = Object.entries(toTheme(design)).map(([key, value]) => `--${key}:${value}`).join(';');
  const photo = (i) => (photos[i] ? `<img src="${esc(photos[i])}" alt="">` : '<i></i>');
  return `<div class="site" style="${esc(vars)}">
<div class="bar">${logo ? `<img src="${esc(logo)}" alt="">` : `<strong>${esc(name)}</strong>`}<span>Services</span><span>About</span><span>Contact</span></div>
<div class="hero"${photos[0] ? ` style="background-image:url(&quot;${esc(photos[0])}&quot;)"` : ''}><div class="sign"><h3>${esc(text || name)}</h3><p><span class="btn">See our services</span></p></div></div>
<div class="part"><h4>What we offer</h4><div class="cards"><div>${photo(1)}<b>First service</b><p>One or two lines that say what the customer gets.</p><u>Read more</u></div><div>${photo(2)}<b>Second service</b><p>Short words, a clear price and the next step.</p><u>Read more</u></div></div></div>
<div class="part wash"><h4>Questions people ask</h4><p>How soon can you help me? Most answers fit in two lines like these.</p></div>
<div class="ask"><h4>Send us a message</h4><span class="box">Your name</span><span class="btn light">Send enquiry</span></div>
<div class="foot"><b>${esc(name)}</b><span>Phone, email and opening hours</span></div>
</div>
<ul class="colours">${Object.keys(ROLES).map((role) => `<li><i style="background:${esc(design.colours[role])}"></i><b>${ROLES[role][0]}</b><span>${esc(design.colours[role])}</span></li>`).join('')}</ul>
<p class="facts">Headings: ${esc(design.heading)}. Text: ${esc(design.body)}. ${cornerText(design.corner)}.</p>`;
}

export const EXAMPLE_CSS = `*{box-sizing:border-box}
.site{background:var(--paper);color:var(--ink);font-family:var(--body);overflow:hidden;border-radius:6px;box-shadow:0 2px 14px #181c2026}
.site h3,.site h4,.bar strong{font-family:var(--heading);font-weight:var(--heading-weight);line-height:1.15;margin:0;text-wrap:balance;overflow-wrap:anywhere}.site p{margin:0}
.bar{display:flex;flex-wrap:wrap;gap:.2rem 1rem;align-items:center;padding:.8rem 1.2rem;font-size:.9rem}.bar strong{font-size:1.15rem;margin-right:auto}.bar img{height:2.2rem;max-width:9rem;object-fit:contain;object-position:left;margin-right:auto}
.hero{background:var(--accent) center/cover;padding:2rem 1.2rem}.sign{background:var(--board);color:var(--ink);border-radius:var(--corner);padding:1.4rem;text-align:center}.sign h3{font-size:1.55rem;margin-bottom:1rem}
.btn{display:inline-block;background:var(--ink);color:var(--paper);font-weight:700;border-radius:var(--corner);padding:.5rem 1.1rem}.btn.light{background:var(--board);color:var(--ink)}
.part{padding:1.5rem 1.2rem}.wash{background:var(--wash)}.site h4{font-size:1.3rem;margin-bottom:.7rem}.cards{display:grid;grid-template-columns:1fr 1fr;gap:1.1rem;font-size:.93rem;line-height:1.4}.cards :is(i,img){display:block;width:100%;height:6rem;object-fit:cover;border-radius:var(--corner);background:linear-gradient(var(--wash) 55%,var(--accent) 55%);margin-bottom:.5rem}.cards b{display:block}.cards u{color:var(--accent)}
.ask{background:var(--accent);color:var(--paper);padding:1.5rem 1.2rem}.box{display:block;background:var(--paper);color:var(--ink);border-radius:var(--corner);padding:.5rem .8rem;margin-bottom:.8rem}.foot{background:var(--ink);color:var(--paper);padding:1rem 1.2rem;display:flex;flex-wrap:wrap;gap:.2rem 1rem;font-size:.93rem}
.colours{list-style:none;display:grid;grid-template-columns:repeat(5,1fr);gap:.5rem;padding:0;margin:1rem 0 .6rem;font-size:.8rem;line-height:1.3}.colours i{display:block;height:2.4rem;border-radius:5px;border:1px solid #181c2033;margin-bottom:.3rem}.colours b,.colours span{display:block}.facts{margin:0;font-size:.95rem;color:#4b545c}`;

/** The designs an AI helper made for this owner, side by side. It needs no internet and no running website. */
export function previewPage(options, brand, { current, fontCss = '' } = {}) {
  const card = (design, i) => `<article id="${design.id}">
<header><h2>${i + 1}. ${esc(design.name)}</h2>${design.id === current ? '<span class="now">Now on your website</span>' : ''}<p>${esc(design.mood)}</p><p>${esc(design.layout)}</p></header>
${example(design, brand)}
</article>`;
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Designs for ${esc(brand.name)}</title>
<style>${fontCss}
${EXAMPLE_CSS}
body{margin:0;padding:2.5rem clamp(1rem,4vw,3.5rem) 4rem;background:#e4e7ea;color:#181c20;font:400 17px/1.5 Mukta,system-ui,sans-serif}
h1{font-size:2rem;line-height:1.2;margin:0 0 .4rem}.intro{max-width:44rem;margin:0 0 2.2rem}main{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(26rem,100%),1fr));gap:3rem 2.2rem;align-items:start}
article>header{min-height:8rem}h2{display:inline;font-size:1.4rem;margin:0 .6rem 0 0}article>header p{margin:.25rem 0 0}.now{background:#181c20;color:#fff;border-radius:1rem;padding:.1rem .7rem;font-size:.9rem;white-space:nowrap}
</style></head><body><h1>Designs for ${esc(brand.name)}</h1><p class="intro">Made from your answers and files. The same small example shows each one, so you can compare them. Nothing has changed yet: tell your AI helper which one you like, or what should be different.</p>
<main>${options.map(card).join('\n')}</main></body></html>
`;
}
