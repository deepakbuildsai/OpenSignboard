import '../../site/fonts.css';
import '../../site/site.css';
import { redirect } from 'next/navigation';
import { hasOwner } from '../../core/auth.js';
import Analytics from '../../core/components/Analytics.jsx';
import { business, config, siteUrl } from '../../core/site.jsx';
import Footer from '../../site/Footer.jsx';
import Header from '../../site/Header.jsx';

// Pages read the database on every visit, so edits in the admin show at once.
export const dynamic = 'force-dynamic';

export async function generateMetadata() {
  const biz = await business();
  return { metadataBase: new URL(await siteUrl()), verification: biz.searchConsole ? { google: biz.searchConsole } : undefined };
}
export const viewport = { themeColor: config.theme.board };

export default async function SiteLayout({ children }) {
  if (process.env.NODE_ENV === 'production' && !(await hasOwner())) redirect('/setup');
  const biz = await business();
  const colours = Object.fromEntries(Object.entries(config.theme).map(([name, value]) => [`--${name}`, value]));
  return (
    <html lang={config.locale} style={colours}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        {biz.analyticsId && <Analytics id={biz.analyticsId} />}
      </body>
    </html>
  );
}
