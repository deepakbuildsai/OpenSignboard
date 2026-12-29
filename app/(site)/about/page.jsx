import { Breadcrumbs, business, entryMetadata, Markdown, ownText, pageMetadata, Picture } from '../../../core/site.jsx';
import { ContactBoard, EnquirySection, OwnerBar, Testimonials } from '../../../site/sections.jsx';

export async function generateMetadata() {
  if (await ownText('about')) return entryMetadata('pages', 'about');
  const biz = await business();
  return pageMetadata({ title: `About ${biz.name}`, path: '/about', description: `Who we are, how we work and what you can expect from ${biz.name}, from your first question to the end.` });
}

// The owner writes this page in Admin > Pages. Until then, the example text below is shown.
export default async function About() {
  const [biz, own] = await Promise.all([business(), ownText('about')]);
  if (own) {
    return (
      <>
        <OwnerBar entry={own} />
        <Breadcrumbs trail={[{ name: 'About', path: '/about' }]} />
        <header className="page-head"><h1>{own.title}</h1>{own.summary && <p>{own.summary}</p>}</header>
        <Picture image={own.image} className="wide-picture" priority />
        <div className="section with-side"><Markdown text={own.body} /><ContactBoard /></div>
        <Testimonials />
        <EnquirySection page="/about" />
      </>
    );
  }
  return (
    <>
      <Breadcrumbs trail={[{ name: 'About', path: '/about' }]} />
      <header className="page-head"><h1>About {biz.name}</h1><p>{biz.description}</p></header>
      <div className="section with-side">
        <div className="prose">
          <h2>How it works</h2>
          <p>You tell us what you need, by phone, by message or in person. We answer with a clear suggestion, and you decide without pressure.</p>
          <h2>Talk to a person</h2>
          <p>A question is welcome at any time. If we are not the right place for what you need, we will tell you.</p>
        </div>
        <ContactBoard />
      </div>
      <Testimonials />
      <EnquirySection page="/about" />
    </>
  );
}
