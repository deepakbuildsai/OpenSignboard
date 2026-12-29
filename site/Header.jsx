import { business, menu, telLink } from '../core/site.jsx';

const links = (items) => items.map((item) => <a key={item.path} href={item.path}>{item.label}</a>);

export default async function Header() {
  const [biz, items] = await Promise.all([business(), menu()]);
  return (
    <header className="site-header">
      <a className="brand" href="/">{biz.name}</a>
      <nav className="nav-wide" aria-label="Main">{links(items)}</nav>
      {biz.phone && <a className="header-phone" href={telLink(biz.phone)}>{biz.phone}</a>}
      <details className="nav-small">
        <summary>Menu</summary>
        <nav aria-label="Main, small screen">{links(items)}</nav>
      </details>
    </header>
  );
}
