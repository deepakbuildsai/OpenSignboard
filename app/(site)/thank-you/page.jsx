import { business, pageMetadata, telLink, whatsappLink } from '../../../core/site.jsx';
import { words } from '../../../site/items.jsx';

export const generateMetadata = () => pageMetadata({ title: 'Thank you', path: '/thank-you', description: 'We have received your enquiry.', noindex: true });

export default async function ThankYou() {
  const [biz, whatsapp] = await Promise.all([business(), whatsappLink('Hello, I just sent an enquiry on your website.')]);
  return (
    <header className="page-head">
      <h1>We have your message</h1>
      <p>We will call or write to you soon.{biz.phone && <> If it is urgent, call <a href={telLink(biz.phone)}>{biz.phone}</a>.</>}</p>
      <p>{whatsapp && <a className="button" href={whatsapp}>Continue on WhatsApp</a>} <a href={words.button.path}>{words.button.label}</a></p>
    </header>
  );
}
