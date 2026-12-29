import { business, hasPages, list, listTypes, menu, telLink, whatsappLink } from '../core/site.jsx';
import { titleOf, words } from './items.jsx';

// The kind of content that gets its own column: the one with `footer: true`, or the first one with pages.
const column = listTypes.find((type) => type.show?.footer) || listTypes.find((type) => type.show && hasPages(type));

export default async function Footer() {
  const [biz, items, entries, whatsapp] = await Promise.all([business(), menu(), column ? list(column.name) : [], whatsappLink(words.whatsapp)]);
  const address = [biz.street, biz.city, [biz.region, biz.postalCode].filter(Boolean).join(' ')].filter(Boolean);
  const social = [['Instagram', biz.instagram], ['Facebook', biz.facebook], ['YouTube', biz.youtube], ['Google reviews', biz.googleBusiness]].filter(([, url]) => url);
  return (
    <>
      <footer className="site-footer">
        <div>
          <p className="brand">{biz.name}</p>
          <p>{biz.description}</p>
        </div>
        <div>
          <h2>Contact</h2>
          {biz.phone && <a href={telLink(biz.phone)}>{biz.phone}</a>}
          {whatsapp && <a href={whatsapp}>WhatsApp</a>}
          {biz.email && <a href={`mailto:${biz.email}`}>{biz.email}</a>}
          {address.length > 0 && <address>{address.join(', ')}</address>}
          {biz.hours && <p>{biz.hours}</p>}
          <a href="/contact">Send an enquiry</a>
        </div>
        {entries.length > 0 && (
          <div>
            <h2>{column.plural}</h2>
            {entries.slice(0, 8).map((item) => <a key={item.id} href={item.url}>{titleOf(item)}</a>)}
          </div>
        )}
        <div>
          <h2>More</h2>
          {items.filter((item) => item.path !== '/contact').map((item) => <a key={item.path} href={item.path}>{item.label}</a>)}
          {!items.some((item) => item.path === '/faq') && <a href="/faq">Questions</a>}
          <a href="/privacy">Privacy</a>
          {social.map(([label, url]) => <a key={label} href={url} rel="noopener">{label}</a>)}
        </div>
      </footer>
      {(biz.phone || whatsapp) && (
        <div className="call-bar">
          {biz.phone && <a href={telLink(biz.phone)}>Call</a>}
          {whatsapp && <a href={whatsapp}>WhatsApp</a>}
        </div>
      )}
    </>
  );
}
