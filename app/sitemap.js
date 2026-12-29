import { contentTypes, hasPages, list, listTypes, siteUrl } from '../core/site.jsx';
import { sitePages } from '../site/pages.js';

export const dynamic = 'force-dynamic';
export default async function sitemap() {
  const base = await siteUrl();
  const types = contentTypes.filter(hasPages);
  const entries = (await Promise.all(types.map((type) => list(type.name)))).flat();
  return [
    ...sitePages.filter((path) => !entries.some((entry) => entry.url === path)).map((path) => ({ url: `${base}${path === '/' ? '' : path}` })),
    ...listTypes.map((type) => ({ url: `${base}${type.path}` })),
    ...entries.map((entry) => ({ url: `${base}${encodeURI(entry.url)}`, lastModified: entry.updatedAt })),
  ];
}
