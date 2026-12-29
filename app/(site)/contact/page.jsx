import { Breadcrumbs, business, BusinessJsonLd, pageMetadata, telLink } from '../../../core/site.jsx';
import { EnquirySection } from '../../../site/sections.jsx';

export async function generateMetadata() {
  const biz = await business();
  return pageMetadata({ title: `Contact ${biz.name}`, path: '/contact', description: `Call, message or write to ${biz.name}${biz.city ? ` in ${biz.city}` : ''}. Ask a question or tell us what you need, and we will answer you personally.` });
}

export default async function Contact({ searchParams }) {
  const [biz, { error }] = await Promise.all([business(), searchParams]);
  const address = [biz.street, biz.city, biz.region, biz.postalCode].filter(Boolean).join(', ');
  const facts = [
    ['Phone', biz.phone && <a href={telLink(biz.phone)}>{biz.phone}</a>], ['Email', biz.email && <a href={`mailto:${biz.email}`}>{biz.email}</a>],
    ['Address', address && <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${biz.name}, ${address}`)}`}>{address}</a>], ['Hours', biz.hours],
  ].filter(([, value]) => value);
  return (
    <>
      <BusinessJsonLd />
      <Breadcrumbs trail={[{ name: 'Contact', path: '/contact' }]} />
      <header className="page-head"><h1>Contact us</h1><p>Call for a quick answer, or send us a message with the form.</p></header>
      {facts.length > 0 && <div className="section"><dl className="facts large">{facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></div>}
      {error && <p className="section form-error" role="alert">Your message was not sent. Please check your name, phone number and email, then try again.</p>}
      <EnquirySection page="/contact" />
    </>
  );
}
