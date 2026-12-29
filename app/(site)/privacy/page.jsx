import { Breadcrumbs, business, pageMetadata } from '../../../core/site.jsx';
import { words } from '../../../site/items.jsx';

export async function generateMetadata() {
  const biz = await business();
  return pageMetadata({ title: 'Privacy', path: '/privacy', description: `What ${biz.name} does with the details you send through this website, how long we keep them and how to have them deleted.` });
}

// Describes what this kit does by default. The owner should check it against local law and their own practice.
export default async function Privacy() {
  const biz = await business();
  return (
    <>
      <Breadcrumbs trail={[{ name: 'Privacy', path: '/privacy' }]} />
      <header className="page-head"><h1>Privacy</h1></header>
      <div className="section prose">
        <h2>What we collect</h2>
        <p>When you send an enquiry we store your name, phone number, email address if you give it, your message, your answers in the form and the page you wrote from. We use this to answer you and to do what you ask for.</p>
        <h2>Who sees it</h2>
        <p>Only {biz.name} and the companies that host our website and email. {words.privacy} We do not sell your details.</p>
        <h2>Cookies and statistics</h2>
        <p>This website sets no advertising cookies.{biz.analyticsId ? ' Google Analytics counts visits only if you agree when asked.' : ' It does not use visitor statistics.'}</p>
        <h2>Deleting your details</h2>
        <p>Ask us at any time to see, correct or delete what we hold about you{biz.email ? <>: <a href={`mailto:${biz.email}`}>{biz.email}</a></> : ''}.</p>
      </div>
    </>
  );
}
