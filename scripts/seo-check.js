// Opens every page of a running website the way Google does and reports SEO problems in the real HTML.
//   npm run seo-check                          checks http://localhost:3000
//   npm run seo-check -- https://example.com   checks the live site
import { pathToFileURL } from 'node:url';

const decode = (text) => text.replace(/&(amp|lt|gt|quot|#x27|#39);/g, (_, e) => ({ amp: '&', lt: '<', gt: '>', quot: '"', '#x27': "'", '#39': "'" }[e]));
const attribute = (tag, name) => { const m = tag.match(new RegExp(`\\s${name}="([^"]*)"`, 'i')); return m ? decode(m[1]) : null; };
const tags = (html, name) => html.match(new RegExp(`<${name}\\b[^>]*>`, 'gi')) || [];
const textOf = (html) => decode(html.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();

export function checkHtml(html) {
  const problems = [];
  const head = html.slice(0, html.indexOf('</head>'));
  const meta = (key) => { const tag = tags(head, 'meta').find((t) => attribute(t, 'name') === key || attribute(t, 'property') === key); return tag ? attribute(tag, 'content') : null; };
  const title = decode(head.match(/<title>([^<]*)<\/title>/)?.[1] || '');
  const canonicalTag = tags(head, 'link').find((t) => attribute(t, 'rel') === 'canonical');
  const canonical = canonicalTag && attribute(canonicalTag, 'href');
  if (!title) problems.push('no <title> in <head>');
  if (!meta('description')) problems.push('no meta description');
  if (!canonical) problems.push('no canonical link');
  if (!meta('og:title')) problems.push('no social preview (og:title)');
  if (!attribute(tags(html, 'html')[0] || '', 'lang')) problems.push('no lang on <html>');
  const h1 = tags(html, 'h1').length;
  if (h1 !== 1) problems.push(`${h1} <h1> headings, should be exactly 1`);
  for (const img of tags(html, 'img')) {
    if (attribute(img, 'alt') === null) problems.push(`picture without alt: ${attribute(img, 'src')}`);
    if (!attribute(img, 'width') || !attribute(img, 'height')) problems.push(`picture without width and height (the page jumps while loading): ${attribute(img, 'src')}`);
  }
  const files = [...tags(html, 'link').filter((t) => attribute(t, 'rel') === 'stylesheet').map((t) => attribute(t, 'href')), ...tags(html, 'script').map((t) => attribute(t, 'src'))].filter((file) => file?.startsWith('/') && !file.startsWith('//'));
  const jsonLd = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap(([, json]) => {
    try { return [JSON.parse(json)]; } catch { problems.push('structured data is not valid JSON'); return []; }
  });
  const links = tags(html, 'a').map((a) => attribute(a, 'href')).filter((href) => href?.startsWith('/') && !href.startsWith('//'));
  return { title, description: meta('description'), canonical, noindex: /noindex/.test(meta('robots') || ''), jsonLd, links, files, words: textOf(html).split(' ').length, problems };
}

/** `testAddress`: the whole site is hidden from Google on purpose, so that is not a problem. */
export async function checkSite(base, { testAddress = false } = {}) {
  base = base.replace(/\/+$/, '');
  const report = { pages: {}, problems: [] };
  const problem = (path, message) => report.problems.push(`${path}  ${message}`);
  const get = (path) => fetch(base + path, { redirect: 'manual' });
  const sitemap = await (await get('/sitemap.xml')).text();
  const listed = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => new URL(decode(url)).pathname);
  if (!listed.length) problem('/sitemap.xml', 'lists no pages');
  if (!testAddress) { // Hostinger puts its own robots.txt, which blocks Google, on temporary addresses
    const robots = await (await get('/robots.txt')).text();
    if (!/^Sitemap: /m.test(robots)) problem('/robots.txt', 'does not name the sitemap');
    if (/^Disallow: \/$/m.test(robots)) problem('/robots.txt', 'blocks the whole website');
  }

  const queue = [...new Set(['/', ...listed])];
  const foundOn = {};
  const visit = async (path) => {
    const response = await get(path);
    if (response.status !== 200) {
      const to = response.headers.get('location');
      problem(path, `answers ${response.status}${to ? `, forwards to ${to}` : ''}${foundOn[path] ? ` (linked from ${foundOn[path]})` : ''}`);
      return;
    }
    if (!(response.headers.get('content-type') || '').includes('text/html')) return;
    const page = checkHtml(await response.text());
    report.pages[path] = page;
    page.problems.forEach((message) => problem(path, message));
    if (page.canonical && new URL(page.canonical).pathname !== path) problem(path, `canonical points to ${page.canonical}`);
    if (page.noindex && listed.includes(path) && !testAddress) problem(path, 'is in the sitemap but hidden from Google (noindex)');
    if (!page.noindex && !listed.includes(path)) problem(path, 'is not in the sitemap. Add it to site/pages.js');
    for (const link of page.links) {
      const target = new URL(link, base).pathname;
      if (/^\/(admin|api|media|setup|_next)(\/|$)/.test(target) || queue.includes(target)) continue;
      foundOn[target] = path;
      queue.push(target);
    }
  };
  for (let next = 0; next < queue.length;) {
    const batch = queue.slice(next, next + 4);
    next += batch.length;
    await Promise.all(batch.map(visit));
  }
  // Without its styles a page still answers "200", but visitors see plain text.
  const files = [...new Set(Object.values(report.pages).flatMap((page) => page.files))];
  while (files.length) {
    await Promise.all(files.splice(0, 6).map(async (file) => {
      const response = await get(file);
      const kind = response.headers.get('content-type') || '';
      if (response.status !== 200 || !/css|javascript/.test(kind)) problem(file, `a style or script file does not load (${response.status}, ${kind})`);
      await response.arrayBuffer();
    }));
  }
  for (const key of ['title', 'description']) {
    const seen = {};
    for (const [path, page] of Object.entries(report.pages)) {
      if (page.noindex || !page[key]) continue;
      if (seen[page[key]]) problem(path, `same ${key} as ${seen[page[key]]}`);
      else seen[page[key]] = path;
    }
  }
  return report;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const base = process.argv[2] || 'http://localhost:3000';
  try {
    const { pages, problems } = await checkSite(base);
    console.log(`Checked ${Object.keys(pages).length} pages on ${base}`);
    problems.forEach((message) => console.log(`  ✗ ${message}`));
    console.log(problems.length ? `${problems.length} to fix.` : 'No problems found.');
    process.exitCode = problems.length ? 1 : 0;
  } catch (error) {
    console.error(`Could not open ${base}. Is the website running? (${error.cause?.code || error.message})`);
    process.exitCode = 1;
  }
}
