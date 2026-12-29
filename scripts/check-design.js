// Finds the mistakes AI agents make most often on public pages, before visitors or Google see them.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import config from '../site.config.js';
import { checkColours } from './lib/design.js';

const files = (folder) => (fs.existsSync(folder) ? fs.readdirSync(folder, { recursive: true, withFileTypes: true }) : [])
  .filter((item) => item.isFile()).map((item) => path.join(item.parentPath, item.name).replaceAll('\\', '/'));

/** Rules for one file. Returns plain messages. */
export function checkFile(file, code) {
  const problems = [];
  const isLayout = file === 'app/(site)/layout.jsx'; // part of the kit: visitor statistics and the setup redirect
  const isPage = /^app\/\(site\)\/.*page\.jsx?$/.test(file);
  if (/\.jsx?$/.test(file)) {
    for (const [, from] of code.matchAll(/(?:from|import)\s*\(?\s*['"]([^'"]*\bcore\/[^'"]*)['"]/g)) {
      if (!from.endsWith('core/site.jsx') && !(isLayout && /core\/(auth\.js|components\/Analytics\.jsx)$/.test(from))) problems.push(`imports ${from}. Public pages may only use core/site.jsx`);
    }
    if (/<img[\s>]/.test(code)) problems.push('uses <img>. Use <Picture>, so pictures stay small and do not make the page jump');
    if (/dangerouslySetInnerHTML/.test(code)) problems.push('uses dangerouslySetInnerHTML, which can let harmful code in. Use <Markdown> or <JsonLd>');
    if (/<(script|iframe)[^>]*\ssrc=["'{`]+\s*https?:/i.test(code) && !/<iframe[^>]*google\.com\/maps/i.test(code)) problems.push('loads a script or frame from another website. Ask the owner first: it can slow the site down and share visitor data');
    if (/process\.env/.test(code) && !isLayout) problems.push('reads process.env. Secrets must never reach a public page');
    if (isPage && /^\s*['"]use client['"]/.test(code)) problems.push('is a client page, so Google sees it empty. Move only the interactive part into its own file');
    if (isPage && !/export\s+(const|async function|function)\s+generateMetadata|export\s*{[^}]*generateMetadata/.test(code)) problems.push('has no generateMetadata, so Google gets no title. Use pageMetadata or entryMetadata');
  }
  if (/\.css$/.test(file) && /@import\s+(url\()?["']?https?:|url\(\s*["']?https?:/i.test(code)) problems.push('loads a font or picture from another website. Put the file in site/fonts or use a picture from the admin');
  return problems.map((problem) => `${file}  ${problem}`);
}

export const checkDesign = () => [...checkColours(config.theme).map((problem) => `site.config.js  ${problem}`), ...['app/(site)', 'site'].flatMap(files).filter((file) => /\.(jsx?|css)$/.test(file)).flatMap((file) => checkFile(file, fs.readFileSync(file, 'utf8')))];

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const problems = checkDesign();
  problems.forEach((problem) => console.log(`  ✗ ${problem}`));
  console.log(problems.length ? `${problems.length} to fix.` : 'The pages follow the rules.');
  process.exitCode = problems.length ? 1 : 0;
}
