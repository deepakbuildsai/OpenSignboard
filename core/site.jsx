// Everything a page needs. Pages in app/(site) and components in site/ should import from here,
// not from the other core files.
import { cache } from 'react';
import { cookies, headers } from 'next/headers';
import { notFound, permanentRedirect } from 'next/navigation';
import config from '../site.config.js';
import { COOKIE, userFromToken } from './auth.js';
import { autoBackupSoon } from './backup.js';
import { contentTypes, entryPath, getType, hasPages, listTypes } from './content-types.js';
import { findBySlug, findRedirect, isLive, listEntries, withRelations } from './entries.js';
import { ogImage } from './media.js';
import { loadSamplesOnFirstDevRun } from './samples.js';
import { entryDescription, entryTitle } from './seo-check.js';
import { getBusiness, onTestAddress } from './settings.js';
import { excerpt, markdownToHtml } from './text.js';

export { config, excerpt, onTestAddress };
export { default as Picture } from './components/Picture.jsx';
export { default as EnquiryForm } from './components/EnquiryForm.jsx';

export const business = cache(getBusiness);

export const siteUrl = cache(async () => {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/+$/, '');
  const h = await headers();
  const host = h.get('x-forwarded-host') || h.get('host');
  return `${h.get('x-forwarded-proto')?.split(',')[0] || 'http'}://${host}`;
});

export const currentUser = cache(async () => userFromToken((await cookies()).get(COOKIE)?.value));
export const signedIn = async () => Boolean(await currentUser());

/** Published entries of one type, with relations filled in. */
export const list = cache(async (typeName) => {
  if (!getType(typeName)) throw new Error(`There is no content type called "${typeName}".`);
  await loadSamplesOnFirstDevRun();
  autoBackupSoon();
  return withRelations(await listEntries(typeName));
});

/** One entry for its own page. Handles drafts, renamed pages and missing pages. */
export const entry = cache(async (typeName, slug) => {
  await loadSamplesOnFirstDevRun();
  const found = await findBySlug(typeName, decodeURIComponent(slug));
  if (found && (isLive(found) || await signedIn())) return (await withRelations([found]))[0];
  return missing(entryPath(getType(typeName), decodeURIComponent(slug)));
});

/** The text the owner wrote for a fixed page in Admin > Pages, or null. See app/(site)/about/page.jsx. */
export const ownText = async (slug) => (getType('pages') ? (await list('pages')).find((page) => page.slug === slug) || null : null);

/** The main menu: `nav` from site.config.js plus the pages the owner added to it. */
export const menu = cache(async () => {
  const pages = getType('pages') ? await list('pages') : [];
  const fixed = new Set(config.nav.map((item) => item.path));
  return [...config.nav, ...pages.filter((page) => page.inMenu && !fixed.has(page.url)).map((page) => ({ label: page.menuLabel || page.title, path: page.url }))];
});

/** Splits a long list into pages. Read the number from `?page=`. */
export function paginate(items, page, size = 24) {
  const total = Math.max(1, Math.ceil(items.length / size));
  const current = Math.min(total, Math.max(1, Math.floor(Number(page)) || 1));
  return { items: items.slice((current - 1) * size, current * size), current, total };
}
/** Adds ?page=2 to an address. Page 1 has no number, so there is only one address for it. */
export const pagePath = (path, page) => (Number(page) > 1 ? `${path}?page=${Math.floor(Number(page))}` : path);

export function Pagination({ path, current, total }) {
  if (total < 2) return null;
  return (
    <nav className="pagination" aria-label="Pages">
      {current > 1 && <a href={pagePath(path, current - 1)} rel="prev">Previous</a>}
      <span>Page {current} of {total}</span>
      {current < total && <a href={pagePath(path, current + 1)} rel="next">Next</a>}
    </nav>
  );
}

/** Sends visitors of an old address to the new one, or shows the "not found" page. */
export async function missing(path) {
  const to = await findRedirect(path);
  if (to) permanentRedirect(encodeURI(to));
  notFound();
}

/** Title, description, canonical link and social preview for a page. Every page must export this. */
export async function pageMetadata({ title, description, path, image, type = 'website', noindex = false, absoluteTitle = false }) {
  const [base, biz] = await Promise.all([siteUrl(), business()]);
  const fullTitle = absoluteTitle || title.includes(biz.name) || title.length + biz.name.length > 57 ? title : `${title} | ${biz.name}`;
  const url = `${base}${encodeURI(path)}`;
  const picture = image ? { url: `${base}${ogImage(image)}`, width: 1200, height: 630, alt: image.alt || title } : null;
  return {
    title: fullTitle,
    description,
    alternates: { canonical: url },
    robots: noindex || onTestAddress() ? { index: false } : undefined,
    openGraph: { title, description, url, siteName: biz.name, type, locale: config.locale.replace('-', '_'), images: picture ? [picture] : undefined },
    twitter: { card: picture ? 'summary_large_image' : 'summary' },
  };
}

export async function entryMetadata(typeName, slug) {
  const found = await entry(typeName, slug);
  return pageMetadata({
    title: entryTitle(found), description: entryDescription(found), path: found.url, image: found.image,
    type: typeName === 'blog' ? 'article' : 'website', noindex: !isLive(found),
  });
}

/** Adds structured data for search engines. `<` is escaped so text cannot close the script tag. */
export function JsonLd({ data }) {
  const html = JSON.stringify({ '@context': 'https://schema.org', ...data }).replace(/</g, '\\u003c');
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: html }} />;
}

export async function BusinessJsonLd({ image }) {
  const [base, biz] = await Promise.all([siteUrl(), business()]);
  const address = { streetAddress: biz.street, addressLocality: biz.city, addressRegion: biz.region, postalCode: biz.postalCode };
  const hasAddress = Object.values(address).some(Boolean);
  return (
    <JsonLd data={{
      '@type': config.schemaType, '@id': `${base}/#business`, name: biz.name, url: base,
      description: biz.description || undefined, telephone: biz.phone || undefined, email: biz.email || undefined,
      image: image ? `${base}${ogImage(image)}` : undefined,
      address: hasAddress ? { '@type': 'PostalAddress', ...Object.fromEntries(Object.entries(address).filter(([, v]) => v)), addressCountry: config.country } : undefined,
      sameAs: [biz.instagram, biz.facebook, biz.youtube, biz.googleBusiness].filter(Boolean),
    }} />
  );
}

/** Structured data for one entry, from the `jsonLd` function in its content type. */
export async function EntryJsonLd({ entry: item }) {
  const make = getType(item.type).jsonLd;
  if (!make) return null;
  const [base, biz] = await Promise.all([siteUrl(), business()]);
  return <JsonLd data={make(item, {
    url: `${base}${encodeURI(item.url)}`, description: entryDescription(item), business: { '@type': config.schemaType, '@id': `${base}/#business`, name: biz.name },
    image: item.image ? `${base}${ogImage(item.image)}` : undefined, currency: config.currency,
  })} />;
}

/** Visible breadcrumbs plus their structured data. trail: [{ name, path }] without Home. */
export async function Breadcrumbs({ trail }) {
  const base = await siteUrl();
  const items = [{ name: 'Home', path: '/' }, ...trail];
  return (
    <>
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <ol>
          {items.map((item, i) => (
            <li key={item.path}>{i < items.length - 1 ? <a href={item.path}>{item.name}</a> : <span aria-current="page">{item.name}</span>}</li>
          ))}
        </ol>
      </nav>
      <JsonLd data={{ '@type': 'BreadcrumbList', itemListElement: items.map((item, i) => ({ '@type': 'ListItem', position: i + 1, name: item.name, item: `${base}${encodeURI(item.path)}` })) }} />
    </>
  );
}

export function Markdown({ text, className = 'prose' }) {
  return text ? <div className={className} dangerouslySetInnerHTML={{ __html: markdownToHtml(text) }} /> : null;
}

export const money = (amount) => new Intl.NumberFormat(config.locale, { style: 'currency', currency: config.currency, maximumFractionDigits: 0 }).format(amount);
export const formatDate = (iso) => new Intl.DateTimeFormat(config.locale, { dateStyle: 'long', timeZone: config.timeZone }).format(new Date(iso));

export async function whatsappLink(message) {
  const digits = (await business()).whatsapp.replace(/\D/g, '');
  return digits ? `https://wa.me/${digits}?text=${encodeURIComponent(message)}` : null;
}
export const telLink = (phone) => `tel:${phone.replace(/[^\d+]/g, '')}`;

export { contentTypes, getType, hasPages, isLive, listTypes };
