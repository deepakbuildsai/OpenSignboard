import '../../site/fonts.css';
import '../../core/admin/admin.css';
import config from '../../site.config.js';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Admin', robots: { index: false, follow: false } };

export default function AdminLayout({ children }) {
  return <html lang={config.locale} style={{ '--board': config.theme.board, '--accent': config.theme.accent }}><body>{children}</body></html>;
}
