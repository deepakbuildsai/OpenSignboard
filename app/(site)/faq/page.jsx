import { Breadcrumbs, business, JsonLd, list, pageMetadata, excerpt } from '../../../core/site.jsx';
import { EnquirySection, Questions } from '../../../site/sections.jsx';

export const generateMetadata = async () => pageMetadata({
  title: 'Questions and answers', path: '/faq',
  description: `What people ask ${(await business()).name} most often, with clear answers. Your question is not here? Send it to us.`,
});

export default async function Faq() {
  const items = await list('faqs');
  return (
    <>
      {items.length > 0 && <JsonLd data={{ '@type': 'FAQPage', mainEntity: items.map((item) => ({ '@type': 'Question', name: item.question, acceptedAnswer: { '@type': 'Answer', text: excerpt(item.answer, 2000) } })) }} />}
      <Breadcrumbs trail={[{ name: 'Questions', path: '/faq' }]} />
      <header className="page-head"><h1>Questions and answers</h1></header>
      <section className="section"><Questions items={items} /></section>
      <EnquirySection page="/faq" title="Ask us something else" />
    </>
  );
}
