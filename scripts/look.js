// Takes pictures of a website on a computer screen and a phone, and lists its fonts, colours and sections.
// AI helpers use it to study a reference and to look at their own work:
//   npm run look -- https://example.com
//   npm run look -- http://localhost:3000/services
//   npm run look -- look/designs.html       a preview made by npm run design
// The pictures are saved in look/. It uses the Chrome, Edge or Chromium on this computer.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';
import { stop } from './lib/tools.js';

const SCREENS = [{ name: 'computer', width: 1360, height: 850, mobile: false }, { name: 'phone', width: 390, height: 844, mobile: true }];
const MAX_HEIGHT = 7000;

function findBrowser() {
  const { env } = process;
  const places = {
    win32: [env.ProgramFiles, env['ProgramFiles(x86)'], env.LOCALAPPDATA].filter(Boolean).flatMap((folder) => ['Google/Chrome/Application/chrome.exe', 'Microsoft/Edge/Application/msedge.exe'].map((file) => path.join(folder, file))),
    darwin: ['Google Chrome', 'Microsoft Edge', 'Chromium', 'Brave Browser'].map((name) => `/Applications/${name}.app/Contents/MacOS/${name}`),
    linux: ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge', 'brave-browser'].flatMap((name) => ['/usr/bin', '/usr/local/bin', '/snap/bin'].map((folder) => `${folder}/${name}`)),
  };
  return [env.CHROME_PATH, ...(places[process.platform] || [])].find((file) => file && fs.existsSync(file));
}

/** Runs inside the page. It reads what visitors see, never what they type. */
function describe() {
  const count = (map, key, by) => { if (key) map[key] = (map[key] || 0) + by; };
  const top = (map, n) => Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, n).map(([key]) => key);
  const fonts = {}; const text = {}; const backgrounds = {}; const corners = {};
  for (const element of [...document.querySelectorAll('body, body *')].slice(0, 6000)) {
    const box = element.getBoundingClientRect();
    if (!box.width || !box.height) continue;
    const style = getComputedStyle(element);
    const letters = [...element.childNodes].filter((node) => node.nodeType === 3).reduce((sum, node) => sum + node.data.trim().length, 0);
    if (letters) { count(fonts, style.fontFamily.split(',')[0].replace(/["']/g, ''), letters); count(text, style.color, letters); }
    if (!/rgba\(.*, 0\)|transparent/.test(style.backgroundColor)) count(backgrounds, style.backgroundColor, box.width * box.height);
    if (style.borderRadius !== '0px' && box.width > 40) count(corners, style.borderRadius, 1);
  }
  const sizes = {};
  for (const tag of ['h1', 'h2', 'h3', 'p', 'button']) {
    const element = [...document.querySelectorAll(tag)].find((item) => item.offsetParent && item.textContent.trim());
    if (element) { const s = getComputedStyle(element); sizes[tag] = `${s.fontSize} / ${s.lineHeight}, weight ${s.fontWeight}`; }
  }
  return {
    title: document.title,
    fonts: top(fonts, 4), textColours: top(text, 4), backgroundColours: top(backgrounds, 6), corners: top(corners, 3), sizes,
    headings: [...document.querySelectorAll('h1, h2')].filter((item) => item.offsetParent).slice(0, 25).map((item) => `${item.tagName.toLowerCase()}: ${item.textContent.trim().replace(/\s+/g, ' ').slice(0, 80)}`),
    pageHeight: document.documentElement.scrollHeight,
    scrollsSideways: document.documentElement.scrollWidth > window.innerWidth + 1,
  };
}

let address;
const preview = /^look[\\/][\w-]+\.html$/.test(process.argv[2] || '') && fs.existsSync(process.argv[2]);
try { address = preview ? pathToFileURL(path.resolve(process.argv[2])) : new URL(process.argv[2] || 'http://localhost:3000'); } catch { stop('Give a full web address, for example: npm run look -- https://example.com'); }
if (!preview && !/^https?:$/.test(address.protocol)) stop('Only http and https addresses work.');
const browser = findBrowser();
if (!browser) stop('Google Chrome or Microsoft Edge was not found. Install one, or give the AI helper screenshots instead.');

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'osb-look-')); // a new empty profile: your own logins are never used
const chrome = spawn(browser, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', '--mute-audio', 'about:blank'], { stdio: 'ignore' });
const ended = new Promise((resolve) => { chrome.once('exit', resolve); chrome.once('error', resolve); });
let socket;
try {
  const portFile = path.join(profile, 'DevToolsActivePort');
  for (let i = 0; !fs.existsSync(portFile) || fs.readFileSync(portFile, 'utf8').split('\n').length < 2; i++) {
    if (i > 100 || chrome.exitCode !== null) throw new Error('The browser did not start.');
    await wait(150);
  }
  const [port, where] = fs.readFileSync(portFile, 'utf8').split('\n');
  socket = new WebSocket(`ws://127.0.0.1:${port}${where}`);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = () => reject(new Error('No connection to the browser.')); });
  let last = 0;
  const waiting = new Map();
  const events = [];
  socket.onmessage = ({ data }) => {
    const answer = JSON.parse(data);
    if (!answer.id) { events.push(answer); return; }
    const { resolve, reject } = waiting.get(answer.id);
    waiting.delete(answer.id);
    if (answer.error) reject(new Error(answer.error.message)); else resolve(answer.result);
  };
  const send = (method, params = {}, sessionId = undefined) => new Promise((resolve, reject) => { last += 1; waiting.set(last, { resolve, reject }); socket.send(JSON.stringify({ id: last, method, params, sessionId })); });

  fs.mkdirSync('look', { recursive: true });
  const name = (preview ? path.basename(address.pathname, '.html') : `${address.host}${address.pathname}`).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
  for (const screen of SCREENS) {
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    const page = (method, params) => send(method, params, sessionId);
    const run = async (code) => (await page('Runtime.evaluate', { expression: code, awaitPromise: true, returnByValue: true })).result.value;
    await page('Page.enable');
    await page('Emulation.setDeviceMetricsOverride', { width: screen.width, height: screen.height, deviceScaleFactor: 1, mobile: screen.mobile });
    const { errorText } = await page('Page.navigate', { url: address.href });
    if (errorText) throw new Error(`${address.href} could not be opened (${errorText}).`);
    for (let i = 0; i < 250 && !events.some((event) => event.sessionId === sessionId && event.method === 'Page.loadEventFired'); i++) await wait(150);
    const missing = await run("[...document.querySelectorAll('link[rel=stylesheet]')].filter((link) => !link.sheet).map((link) => link.href)");
    if (missing.length) console.log(`\n  ! These style files did not load, so the picture is not what visitors normally see. Try again: ${missing.join(' ')}`);
    // Scroll once from top to bottom, so pictures that load late are there too. 'instant', because a site with smooth scrolling would never reach the bottom.
    await run(`(async () => { for (let y = 0; y < Math.min(document.documentElement.scrollHeight, ${MAX_HEIGHT}); y += 600) { scrollTo({ top: y, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 120)); } scrollTo({ top: 0, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 600)); })()`);
    const facts = await run(`(${describe})()`);
    const { data } = await page('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: screen.width, height: Math.min(facts.pageHeight, MAX_HEIGHT), scale: 1 } });
    const file = path.join('look', `${name}-${screen.name}.png`);
    fs.writeFileSync(file, Buffer.from(data, 'base64'));
    console.log(`\n${screen.name}, ${screen.width} px wide: ${file}`);
    if (facts.scrollsSideways) console.log('  ! The page scrolls sideways at this width.');
    if (!screen.mobile) for (const [key, value] of Object.entries(facts)) if (key !== 'scrollsSideways') console.log(`  ${key}: ${Array.isArray(value) ? value.join(' | ') : typeof value === 'object' ? JSON.stringify(value) : value}`);
    await send('Target.closeTarget', { targetId });
  }
} catch (error) {
  console.error(`\n✗ ${error.message}`);
  process.exitCode = 1;
} finally {
  socket?.close();
  chrome.kill();
  await ended;
  // Parts of the browser can still be writing for a moment.
  for (let i = 0; i < 15 && fs.existsSync(profile); i++) {
    try { fs.rmSync(profile, { recursive: true, force: true }); } catch { await wait(200); }
  }
}
