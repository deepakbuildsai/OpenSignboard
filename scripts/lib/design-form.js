// The page where the owner uploads files and answers the design questions. It runs only on this computer.
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { ABOUT, ACCEPT, ACCEPT_LOGO, answersDoc, cleanAnswers, coloursOf, designFrom, FILES, fileType, findLogo, isImage, listFiles, newFileName, QUESTIONS, readAnswers } from './brand.js';
import { esc, example, EXAMPLE_CSS } from './design.js';

const MAX_FILE = 25e6;
const MAX_FILES = 40;

function read(request, limit) {
  return new Promise((resolve, reject) => {
    const parts = [];
    let size = 0;
    request.on('data', (part) => {
      size += part.length;
      if (size > limit) { reject(Object.assign(new Error('This file is larger than 25 MB.'), { status: 413 })); request.resume(); } else parts.push(part);
    });
    request.on('end', () => resolve(Buffer.concat(parts)));
    request.on('error', reject);
  });
}

/** Colours of the logo. A file that cannot be read as a picture simply has none. */
async function logoColours() {
  const logo = findLogo(listFiles());
  return logo ? coloursOf(path.join(FILES, logo)).catch(() => []) : [];
}

/**
 * Starts the page. `done` resolves with { choice, answers, design }: "use" (the owner confirmed the design),
 * "ai" (the AI helper should design with it), or "skip" (keep the design as it is).
 */
export async function startForm({ fallback, business, fontCss = '' }) {
  const secret = crypto.randomBytes(16).toString('hex'); // other websites in the same browser cannot guess the address
  let finish;
  const done = new Promise((resolve) => { finish = resolve; });
  let origin;

  async function preview(input) {
    const answers = cleanAnswers(input);
    const found = await logoColours();
    const { design, notes } = designFrom(answers, { logoColours: found, fallback });
    const files = listFiles();
    const logo = findLogo(files);
    const address = (name) => `file/${encodeURIComponent(name)}?v=${fs.statSync(path.join(FILES, name)).mtimeMs}`;
    const photos = files.filter((name) => isImage(name) && name !== logo && !name.endsWith('.svg')).map(address);
    const name = answers.name || business.name;
    return { answers, design, state: { files, logo, logoColours: found, notes, html: example(design, { name, text: answers.does, logo: logo && address(logo), photos }), images: Object.fromEntries(files.filter(isImage).map((item) => [item, address(item)])) } };
  }

  const routes = {
    async 'POST preview'(request) { return (await preview(JSON.parse(await read(request, 1e5)))).state; },
    async 'POST file'(request, url) {
      const files = listFiles();
      const logo = url.searchParams.get('kind') === 'logo';
      const name = newFileName(url.searchParams.get('name') || '', { logo, taken: files });
      if (!name) throw Object.assign(new Error(logo ? 'The logo must be a picture: SVG, PNG, JPG, WebP or AVIF.' : 'This kind of file cannot be used. Use pictures, PDF, Word, PowerPoint, text or font files.'), { status: 422 });
      if (files.length >= MAX_FILES) throw Object.assign(new Error(`${MAX_FILES} files are enough. Remove some first.`), { status: 422 });
      const data = await read(request, MAX_FILE);
      if (!data.length) throw Object.assign(new Error('This file is empty.'), { status: 422 });
      const old = logo && findLogo(files);
      fs.writeFileSync(path.join(FILES, name), data);
      if (old && old !== name) fs.rmSync(path.join(FILES, old));
      return { name };
    },
    async 'POST remove'(request) {
      const { name } = JSON.parse(await read(request, 1e4));
      if (listFiles().includes(name)) fs.rmSync(path.join(FILES, name)); // only names from the list, never a path
      return {};
    },
    async 'POST finish'(request) {
      const { choice, answers: input } = JSON.parse(await read(request, 1e5));
      if (!['use', 'ai', 'skip'].includes(choice)) throw Object.assign(new Error('Unknown choice.'), { status: 422 });
      const { answers, design } = await preview(input);
      if (choice !== 'skip') fs.writeFileSync(ABOUT, answersDoc(answers));
      return { after: () => finish({ choice, answers, design }) };
    },
  };

  const server = http.createServer(async (request, response) => {
    const send = (status, body, type = 'application/json', headers = {}) => { response.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', ...headers }); response.end(body); };
    try {
      const url = new URL(request.url, origin);
      const [, key, action = '', file] = url.pathname.split('/');
      const foreign = request.headers.host !== new URL(origin).host || (request.method !== 'GET' && request.headers.origin !== origin);
      if (foreign || key !== secret) { send(404, '{}'); return; }
      if (request.method === 'GET' && action === '') {
        const nonce = crypto.randomBytes(12).toString('hex');
        send(200, formPage({ nonce, fontCss, answers: { ...readAnswers(), ...(readAnswers().name ? {} : { name: '' }) }, example: business.name }), 'text/html; charset=utf-8', { 'Content-Security-Policy': `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'unsafe-inline'; font-src data:; img-src 'self' data:; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'` });
        return;
      }
      if (request.method === 'GET' && action === 'file') {
        const name = decodeURIComponent(file || '');
        if (!listFiles().includes(name) || !isImage(name)) { send(404, '{}'); return; }
        send(200, fs.readFileSync(path.join(FILES, name)), fileType(name), { 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; sandbox" });
        return;
      }
      const route = Object.hasOwn(routes, `${request.method} ${action}`) && routes[`${request.method} ${action}`];
      if (!route) { send(404, '{}'); return; }
      const { after, ...result } = await route(request, url);
      if (after) response.once('finish', after);
      send(200, JSON.stringify(result));
    } catch (error) {
      send(error.status || 500, JSON.stringify({ error: error.status ? error.message : 'That did not work. Please try again.' }));
    }
  });
  await new Promise((resolve, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolve); });
  origin = `http://127.0.0.1:${server.address().port}`;
  return { url: `${origin}/${secret}/`, done, close: () => { server.close(); server.closeAllConnections(); } };
}

function field(f, answers, name) {
  const value = esc(answers[f.key]);
  const hint = f.hint ? `<small id="${f.key}-hint">${esc(f.hint)}</small>` : '';
  const about = f.hint ? ` aria-describedby="${f.key}-hint"` : '';
  if (f.choices) {
    const sample = f.key === 'letters' ? (i) => `<b class="letters-${i}">${name}</b>` : f.key === 'corners' ? (i) => `<b class="corner-${i}"></b>` : () => '';
    return `<fieldset class="field"><legend>${esc(f.label)}</legend><div class="choices">${f.choices.map((choice, i) => `<label>${sample(i)}<span><input type="radio" name="${f.key}" value="${esc(choice)}"${(answers[f.key] || f.choices[f.key === 'corners' ? 1 : 0]) === choice ? ' checked' : ''}>${esc(choice)}</span></label>`).join('')}</div></fieldset>`;
  }
  const input = f.long ? `<textarea id="${f.key}" name="${f.key}" rows="3" maxlength="1000"${about}>${value}</textarea>` : `<input id="${f.key}" name="${f.key}" value="${value}" maxlength="300"${about}>`;
  const colours = f.colours ? '<div class="found" id="found" hidden></div><label class="picker">Add a colour <input type="color" id="picker" value="#0b5a50"></label>' : '';
  return `<div class="field"><label for="${f.key}">${esc(f.label)}</label>${hint}${input}${colours}</div>`;
}

function formPage({ nonce, fontCss, answers, example: name }) {
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Your design</title><link rel="icon" href="data:,">
<style>${fontCss}
${EXAMPLE_CSS}
html{font:400 16px/1.5 Mukta,system-ui,sans-serif;color:#161d22;background:#f3f6f6;scroll-padding:1rem 0 7rem}body{margin:0}
h1{font-size:2rem;line-height:1.2;margin:0}h2{font-size:1.3rem;margin:0}.top{padding:2.2rem clamp(1rem,4vw,3rem) 1.4rem}.top p{margin:.4rem 0 0;max-width:46rem;color:#4b565e}
.page{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,30rem);gap:2.5rem;padding:0 clamp(1rem,4vw,3rem) 3rem;max-width:88rem;align-items:start}
form{display:grid;gap:1.5rem}.group{background:#fff;border:1px solid #d9e0e2;border-radius:10px;padding:1.4rem;display:grid;gap:1.3rem}
.field{border:0;margin:0;padding:0;min-width:0}.field>label,legend{font-weight:700;padding:0;display:block}small{display:block;color:#56616a;font-size:.9rem}
input:not([type]),textarea{display:block;width:100%;margin-top:.35rem;font:inherit;color:inherit;border:1px solid #87929b;border-radius:7px;padding:.5rem .75rem;background:#fff}
.choices{display:grid;grid-template-columns:repeat(auto-fit,minmax(11rem,1fr));gap:.6rem;margin-top:.45rem}.choices label{display:grid;align-content:space-between;gap:.5rem;border:1px solid #87929b;border-radius:8px;padding:.7rem .8rem;cursor:pointer}.choices label:has(:checked){border-color:#0b5a50;box-shadow:inset 0 0 0 1px #0b5a50;background:#edf5f3}.choices span{display:flex;gap:.5rem;align-items:start}.choices input{accent-color:#0b5a50;margin:.3rem 0 0}
.choices b{font-size:1.25rem;line-height:1.25;overflow-wrap:anywhere}.letters-1{font-family:Georgia,'Noto Serif',serif}.letters-2{font-family:'Yatra One';font-weight:400}.corner-0,.corner-1,.corner-2{display:block;width:5rem;height:2.2rem;background:#0b5a50}.corner-1{border-radius:5px}.corner-2{border-radius:14px}
.drops{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.6fr);gap:1rem}.drop{position:relative;display:grid;align-content:center;justify-items:center;text-align:center;gap:.2rem;min-height:9.5rem;padding:1rem;border:2px dashed #87929b;border-radius:10px;cursor:pointer}.drop:hover,.drop.over{border-color:#0b5a50;background:#edf5f3}.drop:focus-within{outline:3px solid #5f978f;outline-offset:2px}.drop input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer}.drop img{max-width:80%;max-height:4.5rem;object-fit:contain}
.files{list-style:none;margin:0;padding:0;display:grid;gap:.5rem}.files:empty{display:none}.files li{display:flex;align-items:center;gap:.8rem}.files img,.files i{flex:none;width:3.2rem;height:2.2rem;object-fit:cover;border-radius:5px;background:#e6eceb;font:700 .75rem/2.2rem Mukta,sans-serif;text-align:center}.files span{flex:1;overflow-wrap:anywhere}
button{font:700 1rem/1.2 Mukta,system-ui,sans-serif;color:#161d22;background:#fff;border:1px solid #87929b;border-radius:7px;min-height:2.6rem;padding:.4rem 1rem;cursor:pointer}button:hover{background:#edf5f3}button:disabled{opacity:.5}.primary{background:#0b5a50;border-color:#0b5a50;color:#fff}.primary:hover{background:#07413a}.plain{border:0;background:none;min-height:2rem;padding:.2rem .5rem;color:#a3231a}
.found{display:flex;flex-wrap:wrap;gap:.5rem;align-items:center;margin-top:.6rem}.found[hidden]{display:none}.found button{display:inline-flex;align-items:center;gap:.5rem;min-height:2.1rem;padding:.2rem .7rem;font-weight:400}.found i{width:1.1rem;height:1.1rem;border-radius:3px;border:1px solid #0003}.picker{display:inline-flex;align-items:center;gap:.6rem;margin-top:.6rem}.picker input{width:3rem;height:2.1rem;padding:0;border:1px solid #87929b;border-radius:6px;background:#fff}
aside{position:sticky;top:1rem;display:grid;gap:.8rem;max-height:calc(100vh - 6.5rem);overflow-y:auto;padding:3px}.notes{margin:0;padding:0 0 0 1.1rem;color:#4b565e;font-size:.95rem}
.end{position:sticky;bottom:0;display:flex;flex-wrap:wrap;gap:.7rem;align-items:center;justify-content:flex-end;padding:.9rem clamp(1rem,4vw,3rem);background:#fff;border-top:1px solid #d9e0e2}.end p{margin:0 auto 0 0;font-weight:700}.bad{color:#a3231a}
dialog{border:0;border-radius:10px;padding:1.6rem;max-width:29rem;box-shadow:0 20px 60px #080d1059}dialog::backdrop{background:#080d1080}dialog p{color:#4b565e}dialog div{display:flex;justify-content:flex-end;gap:.6rem}
:focus-visible{outline:3px solid #5f978f;outline-offset:2px}.thanks{max-width:40rem;margin:18vh auto;padding:0 1.2rem}
@media (max-width:960px){.page{grid-template-columns:minmax(0,1fr)}aside{position:static;max-height:none}}.files img{object-fit:contain}.end p{min-width:0}@media (min-width:961px){.end{flex-wrap:nowrap}.end button{flex:none}}@media (max-width:560px){.end{position:static}.drops{grid-template-columns:1fr}.end p:not(:empty){flex-basis:100%}.end button{flex:1 1 auto}}
</style></head><body>
<header class="top"><h1>Your design</h1><p>Upload what you have, answer what you like, and watch your design take shape. Everything is optional. Already have a brand guide? Upload it and skip the questions. Files stay on this computer; your AI helper can read them.</p></header>
<div class="page"><form id="form" autocomplete="off">
<section class="group"><h2>Your files</h2>
<div class="drops"><label class="drop" id="logo-drop"><span id="logo-view"></span><strong id="logo-text">Your logo</strong><small>SVG, PNG or JPG</small><input type="file" id="logo" accept="${ACCEPT_LOGO}"></label>
<label class="drop"><strong>Photos, brand guide, menu, brochure, screenshots</strong><small>Drop files here, or click to choose. Pictures, PDF, Word, PowerPoint, text and font files, up to 25 MB each.</small><input type="file" id="files" multiple accept="${ACCEPT}"></label></div>
<ul class="files" id="list"></ul></section>
${QUESTIONS.map((group) => `<section class="group"><h2>${esc(group.group)}</h2>${group.fields.map((f) => field(f, answers, esc(answers.name || name))).join('')}</section>`).join('\n')}
</form><aside aria-label="Preview"><h2>Your design so far</h2><div id="preview"></div><ul class="notes" id="notes"></ul></aside></div>
<div class="end"><p id="message" role="status"></p><button type="button" data-choice="skip">Keep the design I have</button><button type="button" data-choice="ai">Let my AI helper design with this</button><button type="button" class="primary" data-choice="use">Use this design</button></div>
<dialog id="sure"><h2>Use this design for your website?</h2><p>Colours, lettering and shapes change on every page and in the admin. Your texts and pictures stay. It is only on this computer until you publish it.</p><div><button type="button" id="no">Go back</button><button type="button" id="yes" class="primary">Yes, use it</button></div></dialog>
<script nonce="${nonce}">
const $ = (id) => document.getElementById(id);
const answers = () => Object.fromEntries([...new FormData($('form'))].filter(([, value]) => typeof value === 'string'));
const say = (text, bad) => { $('message').textContent = text; $('message').className = bad ? 'bad' : ''; };
async function call(path, body) {
  let response;
  try { response = await fetch(path, { method: 'POST', body: body instanceof Blob ? body : JSON.stringify(body) }); } catch { throw new Error('The page lost its connection. Run "npm run design" again. Your files are kept.'); }
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || 'That did not work. Please try again.');
  return result;
}
const make = (tag, props = {}, ...children) => { const element = Object.assign(document.createElement(tag), props); element.append(...children); return element; };
let turn = 0;
async function refresh() {
  const mine = ++turn;
  try {
    const state = await call('preview', answers());
    if (mine !== turn) return;
    $('preview').innerHTML = state.html; // made and escaped by the server on this computer
    $('notes').replaceChildren(...state.notes.map((text) => make('li', { textContent: text })));
    $('logo-view').replaceChildren(...(state.logo ? [make('img', { src: state.images[state.logo], alt: 'Your logo' })] : []));
    $('logo-text').textContent = state.logo ? 'Change logo' : 'Your logo';
    $('list').replaceChildren(...state.files.map((name) => make('li', {}, state.images[name] ? make('img', { src: state.images[name], alt: '' }) : make('i', { textContent: name.split('.').pop().toUpperCase() }), make('span', { textContent: name }), make('button', { type: 'button', className: 'plain', textContent: 'Remove', onclick: () => remove(name), ariaLabel: 'Remove ' + name }))));
    $('found').hidden = !state.logoColours.length;
    $('found').replaceChildren('In your logo:', ...state.logoColours.map((hex) => { const dot = make('i'); dot.style.background = hex; return make('button', { type: 'button', onclick: () => add(hex) }, dot, hex); }));
  } catch (error) { say(error.message, true); }
}
function add(hex) { const box = $('colours'); if (!box.value.toLowerCase().includes(hex)) box.value = (box.value.trim() ? box.value.trim() + ', ' : '') + hex; refresh(); }
async function remove(name) { if (!confirm('Remove ' + name + '? The original on your computer stays.')) return; try { await call('remove', { name }); say(''); } catch (error) { say(error.message, true); } refresh(); }
async function upload(input, kind) {
  const files = [...input.files]; input.value = '';
  const problems = [];
  for (const [i, file] of files.entries()) {
    say('Adding ' + (i + 1) + ' of ' + files.length + '…');
    if (file.size > ${MAX_FILE}) { problems.push(file.name + ': This file is larger than 25 MB.'); continue; }
    try { await call('file?kind=' + kind + '&name=' + encodeURIComponent(file.name), file); } catch (error) { problems.push(file.name + ': ' + error.message); }
  }
  say(problems.join(' ') || (files.length === 1 ? 'File added.' : files.length + ' files added.'), problems.length > 0);
  refresh();
}
$('logo').onchange = () => upload($('logo'), 'logo');
$('files').onchange = () => upload($('files'), 'other');
for (const drop of document.querySelectorAll('.drop')) { drop.ondragover = () => drop.classList.add('over'); drop.ondragleave = drop.ondrop = () => drop.classList.remove('over'); }
$('picker').onchange = (event) => add(event.target.value);
let timer;
$('form').oninput = (event) => { if (event.target.type === 'file' || event.target.type === 'color') return; clearTimeout(timer); timer = setTimeout(refresh, 300); };
$('form').onsubmit = (event) => event.preventDefault();
async function finish(choice) {
  try { await call('finish', { choice, answers: answers() }); } catch (error) { $('sure').close(); say(error.message, true); return; }
  const text = { use: ['Your design is on your website', 'It is described in DESIGN.md, and every AI helper follows it. Look at your website, then publish it when you like it. The top of your website shows your business name. To show your logo there, ask your AI helper.'], ai: ['Your answers and files are saved', 'Go back to your AI helper and write: "Design my website with my brand files." It shows you designs and asks before it changes anything.'], skip: ['Nothing was changed', 'Files you added stay in brand/files. You can come back at any time.'] }[choice];
  document.body.replaceChildren(make('main', { className: 'thanks' }, make('h1', { textContent: text[0] }), make('p', { textContent: text[1] }), make('p', { textContent: 'You can close this page.' })));
}
for (const button of document.querySelectorAll('[data-choice]')) button.onclick = () => (button.dataset.choice === 'use' ? $('sure').showModal() : finish(button.dataset.choice));
$('no').onclick = () => $('sure').close();
$('yes').onclick = () => finish('use');
refresh();
</script></body></html>`;
}
