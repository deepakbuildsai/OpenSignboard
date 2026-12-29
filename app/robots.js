import { siteUrl } from '../core/site.jsx';

export const dynamic = 'force-dynamic';
export default async function robots() {
  // Admin pages are kept out of Google with a noindex header, which Google can only see if it may open them.
  return { rules: { userAgent: '*', allow: '/', disallow: '/api/' }, sitemap: `${await siteUrl()}/sitemap.xml` };
}
