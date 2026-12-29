import { getType, listTypes } from './content-types.js';
import { isLive } from './entries.js';
import { excerpt, plainText } from './text.js';

const LINK = /\]\((\/[^)\s]*)\)/g;
const words = (text) => (plainText(text).match(/[\p{L}\p{N}]+/gu) || []).length;

export const entryTitle = (entry) => entry.seoTitle || entry[getType(entry.type).titleField];
export const entryDescription = (entry) => entry.seoDescription || excerpt(entry.summary || entry.body || '', 155);

/** Reviews published entries. Each problem says what is wrong and how to fix it. */
export function checkEntries(entries, { sitePaths = [] } = {}) {
  const pages = entries.filter((entry) => entry.url && isLive(entry));
  const known = new Set([...sitePaths, ...listTypes.map((t) => t.path), ...pages.map((entry) => entry.url)]);
  const titles = Map.groupBy ? Map.groupBy(pages, (e) => entryTitle(e).toLowerCase()) : new Map();
  return pages.map((entry) => {
    const type = getType(entry.type);
    const problems = [];
    const add = (level, message) => problems.push({ level, message });
    const title = entryTitle(entry);
    const description = entryDescription(entry);
    if (title.length > 60) add('tip', `The title is ${title.length} characters. Google usually cuts it after about 60.`);
    if (title.length < 15) add('tip', 'The title is very short. Add the place or service people search for.');
    if ((titles.get(title.toLowerCase())?.length || 0) > 1) add('fix', 'Another page has the same title. Give each page its own.');
    if (description.length < 50) add('fix', 'Google has no useful description. Fill in the summary or "Description in Google".');
    for (const field of type.fields) {
      const pictures = field.type === 'image' ? [entry[field.name]] : field.type === 'images' ? entry[field.name] || [] : [];
      if (field.type === 'image' && !entry[field.name]) add('tip', `Add a ${field.label.toLowerCase()}. It is also used when the page is shared.`);
      if (pictures.some((p) => p && !p.alt)) add('fix', `Describe the picture in "${field.label}". Google and screen readers use the description.`);
      if (field.type === 'markdown') {
        for (const [, link] of String(entry[field.name] || '').matchAll(LINK)) {
          const path = link.split(/[?#]/)[0].replace(/(.)\/$/, '$1');
          if (!known.has(path)) add('fix', `The link to ${path} does not lead to a page.`);
        }
      }
    }
    const text = type.fields.flatMap((field) => {
      const value = entry[field.name];
      if (['text', 'textarea', 'markdown'].includes(field.type)) return [value];
      if (field.type === 'list') return value || [];
      if (field.type === 'items') return (value || []).flatMap((item) => Object.values(item));
      return [];
    }).join('\n');
    if (words(text) < 120) add('tip', `Only ${words(text)} words on this page. Answer the questions customers ask you on the phone.`);
    return { id: entry.id, type: entry.type, title: entry[type.titleField], url: entry.url, problems };
  });
}
