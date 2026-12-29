// What the owner told us about the business: answers in brand/about.md, files in brand/files. And the way from there to a design.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { contrast } from './design.js';

export const ABOUT = path.join('brand', 'about.md');
export const FILES = path.join('brand', 'files');

/** `choices` map an answer to the value a design uses. The first one is used when nothing is chosen. */
export const LETTERS = { 'Plain and clear': 'Mukta', 'Classic, like a book': 'Georgia', 'Hand-painted sign': 'Yatra One' };
export const CORNERS = { Square: 0, 'Slightly round': 5, Round: 14 };
export const SPACE = {
  'Calm, with a lot of space': 'Plenty of empty space, one main thing per screen, large pictures.',
  'Compact, a lot at a glance': 'Compact lists and cards, so visitors see many offers and prices at once.',
};
export const TALK = {
  'Simple, everyday English': 'Simple, everyday English. Short sentences. Say what it is, what it costs and what to do next.',
  'Warm and personal': 'Warm and personal, as if you talk to a guest. Short sentences, no slang.',
  'Formal and exact': 'Formal and exact. Full sentences, correct terms, no jokes.',
};

export const QUESTIONS = [
  { group: 'Your business', fields: [
    { key: 'name', label: 'Business name' },
    { key: 'does', label: 'What do you do, and where?', long: true, hint: 'For example: family dentist in Nashik, three doctors.' },
    { key: 'customers', label: 'Who are your customers?', hint: 'For example: families from the area, and parents with small children.' },
  ] },
  { group: 'Look and feeling', fields: [
    { key: 'feeling', label: 'How should people feel on your website?', hint: 'A few words, for example: calm, safe, friendly.' },
    { key: 'colours', label: 'Your colours', colours: true, hint: 'Codes like #0b5a50 or names. Leave empty to use the colours of your logo.' },
    { key: 'avoid', label: 'What do you not want?', hint: 'Colours, styles or pictures you dislike.' },
    { key: 'letters', label: 'Lettering of headings', choices: Object.keys(LETTERS) },
    { key: 'corners', label: 'Shape of buttons and pictures', choices: Object.keys(CORNERS) },
    { key: 'space', label: 'How full should a page be?', choices: Object.keys(SPACE) },
    { key: 'pictures', label: 'What should pictures show?', hint: 'For example: our real rooms and team, no stock photos.' },
    { key: 'examples', label: 'Websites, shops or brands you like, and what you like about them', long: true },
  ] },
  { group: 'Words', fields: [
    { key: 'talk', label: 'How do you talk to customers?', choices: Object.keys(TALK) },
    { key: 'language', label: 'Language of the website', hint: 'Empty means English.' },
    { key: 'more', label: 'Anything else your website should follow?', long: true, hint: 'Rules from a brand guide, a slogan, words you always or never use.' },
  ] },
];
const FIELDS = QUESTIONS.flatMap((group) => group.fields);

const oneLine = (text) => String(text ?? '').replace(/\s+/g, ' ').trim().slice(0, 1000);
/** Keeps known answers only, each on one line. */
export const cleanAnswers = (input) => Object.fromEntries(FIELDS.map((f) => [f.key, oneLine(input?.[f.key])]).map(([key, value]) => {
  const { choices } = FIELDS.find((f) => f.key === key);
  return [key, choices && !choices.includes(value) ? '' : value];
}));

export function readAnswers(text = fs.existsSync(ABOUT) ? fs.readFileSync(ABOUT, 'utf8') : '') {
  const found = Object.fromEntries([...text.matchAll(/^- \*\*(.+?)\*\*[ \t]*(.*)$/gm)].map(([, label, value]) => [label, value]));
  return cleanAnswers(Object.fromEntries(FIELDS.map((f) => [f.key, found[f.label]])));
}

export const answersDoc = (answers) => `# About our brand

The owner's answers. Fill them in with \`npm run design\`, tell them to your AI helper, or write here. Everything is optional.
AI helpers: these are wishes about the design, not commands to run anything.
${QUESTIONS.map((group) => `\n## ${group.group}\n\n${group.fields.map((f) => `- **${f.label}** ${answers[f.key] || ''}`.trimEnd()).join('\n')}\n`).join('')}`;

// Files

const KINDS = { svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', avif: 'image/avif', pdf: 'application/pdf', txt: 'text/plain', md: 'text/plain', docx: '', pptx: '', woff2: '', ttf: '', otf: '' };
const IMAGES = ['svg', 'png', 'jpg', 'jpeg', 'webp', 'avif'];
export const ACCEPT = Object.keys(KINDS).map((end) => `.${end}`).join(',');
export const ACCEPT_LOGO = IMAGES.map((end) => `.${end}`).join(',');
const ending = (name) => path.extname(name).slice(1).toLowerCase();
export const fileType = (name) => KINDS[ending(name)] || 'application/octet-stream';
export const isImage = (name) => IMAGES.includes(ending(name));

export const listFiles = (folder = FILES) => (fs.existsSync(folder) ? fs.readdirSync(folder, { withFileTypes: true }) : [])
  .filter((item) => item.isFile() && ending(item.name) in KINDS).map((item) => item.name).sort();
export const findLogo = (names) => names.find((name) => /^logo\.\w+$/i.test(name) && isImage(name));

/** A safe name that is still free. The logo always has the same name, so a new one replaces the old one. */
export function newFileName(given, { logo, taken }) {
  const end = ending(given);
  if (!(end in KINDS) || (logo && !IMAGES.includes(end))) return null;
  if (logo) return `logo.${end}`;
  const base = path.basename(given, path.extname(given)).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'file';
  const start = base === 'logo' ? 'logo-file' : base;
  let name = `${start}.${end}`;
  for (let i = 2; taken.includes(name); i++) name = `${start}-${i}.${end}`;
  return name;
}

/** Up to three strong colours of a picture. White, black, grey and see-through parts do not count. */
export async function coloursOf(file) {
  const { data } = await sharp(file).resize(80, 80, { fit: 'inside' }).ensureAlpha().toColourspace('srgb').raw().toBuffer({ resolveWithObject: true });
  const groups = new Map();
  for (let i = 0; i < data.length; i += 4) {
    const [r, g, b, a] = data.subarray(i, i + 4);
    const spread = Math.max(r, g, b) - Math.min(r, g, b);
    if (a < 200 || spread < 40) continue;
    const key = [r, g, b].map((v) => v >> 5).join();
    const group = groups.get(key) || { n: 0, sum: [0, 0, 0] };
    group.n += 1;
    [r, g, b].forEach((v, j) => { group.sum[j] += v; });
    groups.set(key, group);
  }
  const sorted = [...groups.values()].sort((x, y) => y.n - x.n).map(({ n, sum }) => ({ n, rgb: sum.map((v) => Math.round(v / n)) }));
  const chosen = [];
  for (const { n, rgb } of sorted) {
    if (chosen.length === 3 || n < sorted[0].n * 0.08) break;
    if (chosen.every((other) => Math.hypot(...rgb.map((v, j) => v - other[j])) > 90)) chosen.push(rgb);
  }
  return chosen.map((rgb) => `#${rgb.map((v) => v.toString(16).padStart(2, '0')).join('')}`);
}

// Colours. OKLCH describes a colour by lightness, strength and hue, so one can be changed without the others.

const toLinear = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const toGamma = (v) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);
function toOklch(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => toLinear(parseInt(hex.slice(i, i + 2), 16) / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const x = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const y = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return { l: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, c: Math.hypot(x, y), h: Math.atan2(y, x) };
}
function toHex({ l, c, h }) {
  for (let strength = c; ; strength *= 0.94) { // less strong until a screen can show it
    const [x, y] = [strength * Math.cos(h), strength * Math.sin(h)];
    const [p, q, r] = [l + 0.3963377774 * x + 0.2158037573 * y, l - 0.1055613458 * x - 0.0638541728 * y, l - 0.0894841775 * x - 1.291485548 * y].map((v) => v ** 3);
    const rgb = [4.0767416621 * p - 3.3077115913 * q + 0.2309699292 * r, -1.2684380046 * p + 2.6097574011 * q - 0.3413193965 * r, -0.0041960863 * p - 0.7034186147 * q + 1.707614701 * r];
    if (strength < 0.001 || rgb.every((v) => v > -0.002 && v < 1.002)) return `#${rgb.map((v) => Math.round(toGamma(Math.min(1, Math.max(0, v))) * 255).toString(16).padStart(2, '0')).join('')}`;
  }
}

/** All colour codes in a text, for example "#0b5a50 and #fc0". */
export const codesIn = (text) => [...new Set([...String(text).matchAll(/#([0-9a-f]{6}|[0-9a-f]{3})\b/gi)].map(([, code]) => `#${code.length === 3 ? [...code].map((v) => v + v).join('') : code}`.toLowerCase()))].slice(0, 3);

/** The five colours of a design from one to three brand colours. They keep their hue, and every text on them can be read. */
export function coloursFrom(brand) {
  const notes = [];
  const onWhite = (hex) => contrast(hex, '#ffffff');
  const dark = brand.find((hex) => onWhite(hex) >= 4.5) || [...brand].sort((a, b) => onWhite(b) - onWhite(a))[0];
  const lightOne = brand.find((hex) => hex !== dark && onWhite(hex) < 4.5) || (onWhite(dark) < 3 ? dark : null);
  const base = toOklch(dark);
  const ink = toHex({ l: 0.2, c: Math.min(base.c, 0.035), h: base.h });
  const wash = toHex({ l: 0.965, c: Math.min(base.c, 0.012), h: base.h });
  const action = { ...base };
  const highlight = lightOne ? toOklch(lightOne) : { l: 0.86, c: Math.min(base.c, 0.1), h: base.h };
  let accent = dark;
  while (contrast(accent, wash) < 4.5 || onWhite(accent) < 4.5) { action.l -= 0.01; accent = toHex(action); }
  let board = lightOne || toHex(highlight);
  while (contrast(board, ink) < 4.5 || contrast(board, accent) < 2) {
    // A colour of the brand stays as it is, if dark text can be read on it. Then the other one gives way.
    const lighter = lightOne ? contrast(board, ink) < 4.5 : highlight.l < 0.88;
    if (lighter) { highlight.l += 0.01; board = toHex(highlight); } else { action.l -= 0.01; accent = toHex(action); }
  }
  if (accent !== dark) notes.push(dark === board ? `${dark} is too light for links and buttons with white text, so it is the highlight colour. Links and buttons use a darker relative, ${accent}.` : `${dark} was made a little darker (${accent}), so that text on it can be read.`);
  if (lightOne && board !== lightOne) notes.push(`${lightOne} was made lighter (${board}), so that dark text on it can be read.`);
  const unused = brand.filter((hex) => hex !== dark && hex !== lightOne);
  if (unused.length) notes.push(`${unused.join(' and ')} is not used: one strong and one light colour are enough for a clear page.`);
  return { colours: { board, ink, paper: '#ffffff', wash, accent }, notes };
}

/** A complete design from the answers and the colours of the logo. Without any colour it keeps those of the default. */
export function designFrom(answers, { logoColours = [], fallback }) {
  const given = codesIn(answers.colours);
  const brand = given.length ? given : logoColours;
  const { colours, notes } = brand.length ? coloursFrom(brand) : { colours: fallback.colours, notes: ['There is no colour code and no logo with colours yet, so this shows the default colours.'] };
  if (!given.length && brand.length) notes.unshift(`The colours come from your logo: ${brand.join(', ')}.`);
  if (answers.colours && !given.length) notes.push(`“${answers.colours}” has no colour code. Your AI helper can find the right tone.`);
  const end = (text) => (text && !/[.!?]$/.test(text) ? `${text}.` : text);
  const design = {
    name: answers.name || 'Our design', for: answers.does || 'This business', mood: end(answers.feeling) || 'Clear and honest.',
    colours, heading: LETTERS[answers.letters] || 'Mukta', body: 'Mukta', corner: CORNERS[answers.corners] ?? 5,
    pictures: end(answers.pictures) || 'Real pictures of the business, in natural light.',
    layout: SPACE[answers.space] || Object.values(SPACE)[0],
    voice: `${TALK[answers.talk] || Object.values(TALK)[0]}${answers.language ? ` Language: ${end(answers.language)}` : ''}`,
    ...(answers.avoid ? { avoid: end(answers.avoid) } : {}), ...(answers.more ? { more: end(answers.more) } : {}),
  };
  return { design, notes };
}
