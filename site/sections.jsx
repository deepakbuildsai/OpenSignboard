import { EnquiryForm, getType, isLive, list, Markdown, signedIn, telLink, business, whatsappLink } from '../core/site.jsx';
import { words } from './items.jsx';

export async function EnquirySection({ page, title = words.enquiry.title, message }) {
  const [biz, whatsapp] = await Promise.all([business(), whatsappLink(message || words.whatsapp)]);
  return (
    <section className="enquiry" id="enquiry">
      <div>
        <h2>{title}</h2>
        <p>{words.enquiry.text}</p>
        <p className="contact-lines">
          {biz.phone && <a href={telLink(biz.phone)}>Call {biz.phone}</a>}
          {whatsapp && <a href={whatsapp}>Message us on WhatsApp</a>}
        </p>
      </div>
      <EnquiryForm page={page} message={message} />
    </section>
  );
}

/** A yellow board with the contact details, for the side of a text page. Empty details are left out. */
export async function ContactBoard() {
  const biz = await business();
  const address = [biz.street, biz.city, biz.region, biz.postalCode].filter(Boolean).join(', ');
  const facts = [
    ['Phone', biz.phone && <a href={telLink(biz.phone)}>{biz.phone}</a>], ['Email', biz.email && <a href={`mailto:${biz.email}`}>{biz.email}</a>],
    ['Address', address], ['Hours', biz.hours],
  ].filter(([, value]) => value);
  return (
    <aside className="fact-board below">
      <h2>Talk to us</h2>
      {facts.length > 0 && <dl>{facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>}
      <a className="button" href="#enquiry">{words.ask}</a>
    </aside>
  );
}

export async function Testimonials() {
  if (!getType('testimonials')) return null;
  const quotes = (await list('testimonials')).slice(0, 3);
  if (!quotes.length) return null;
  return (
    <section className="section">
      <h2>{words.quotes}</h2>
      <div className="quotes">
        {quotes.map((item) => (
          <figure key={item.id}>
            <blockquote>{item.quote}</blockquote>
            <figcaption><strong>{item.person}</strong>{item.about && <span>{item.about}</span>}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

export function Questions({ items }) {
  return (
    <div className="questions">
      {items.map((item) => (
        <details key={item.id}>
          <summary>{item.question}</summary>
          <Markdown text={item.answer} />
        </details>
      ))}
    </div>
  );
}

/** Reminds a signed-in owner that a page is a draft, and links to its editor. */
export async function OwnerBar({ entry }) {
  if (!(await signedIn())) return null;
  return (
    <p className="owner-bar">
      {entry.status === 'draft' ? 'Draft: only you can see this page.' : isLive(entry) ? 'You are signed in.' : 'Planned: visitors cannot see this page yet.'} <a href={`/admin/content/${entry.type}/${entry.id}`}>Edit this page</a>
    </p>
  );
}
