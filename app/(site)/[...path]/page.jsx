// Shows every kind of content that has a "path": its list, and one page for each entry. The file in content/
// decides how it looks, so a new file works at once. To design one kind differently, create your own
// app/(site)/<path>/page.jsx; it replaces this one. Renamed pages are forwarded, everything else answers 404.
import { Breadcrumbs, contentTypes, entry, entryMetadata, EntryJsonLd, hasPages, list, listTypes, Markdown, missing, pageMetadata, pagePath, paginate, Pagination, Picture } from '../../../core/site.jsx';
import { BoardText, Details, Facts, fill, GroupedItems, Items, titleOf, words } from '../../../site/items.jsx';
import { EnquirySection, OwnerBar } from '../../../site/sections.jsx';

async function find(params) {
  const path = (await params).path.map(decodeURIComponent);
  const type = listTypes.find((item) => item.path === `/${path[0]}`);
  const rootType = contentTypes.find((item) => item.path === '/');
  if (!type && rootType && path.length === 1) return { type: rootType, slug: path[0] };
  if (!type || path.length > 2 || (path[1] && !hasPages(type))) return missing(`/${path.join('/')}`);
  return { type, slug: path[1] };
}

export async function generateMetadata({ params, searchParams }) {
  const { type, slug } = await find(params);
  if (slug) return entryMetadata(type.name, slug);
  const items = await list(type.name);
  return pageMetadata({
    title: type.show?.googleTitle || type.plural, path: pagePath(type.path, (await searchParams).page), image: items.find((item) => item.image)?.image,
    description: type.show?.googleText || type.intro || `All ${type.plural.toLowerCase()}.`,
  });
}

export default async function ContentPage({ params, searchParams }) {
  const { type, slug } = await find(params);
  if (!slug) return <ListPage type={type} page={(await searchParams).page} />;
  const item = await entry(type.name, slug);
  return type.path === '/' ? <OwnerPage item={item} /> : <EntryPage type={type} item={item} />;
}

async function ListPage({ type, page }) {
  // Groups such as "Starters" and "Desserts" belong together, so they are not split into pages early.
  const { items, current, total } = paginate(await list(type.name), page, type.show?.groupBy ? 200 : 24);
  return (
    <>
      <Breadcrumbs trail={[{ name: type.plural, path: type.path }]} />
      <header className="page-head"><h1>{type.plural}</h1>{type.intro && <p>{type.intro}</p>}</header>
      <section className="section">
        {items.length ? <GroupedItems type={type} items={items} /> : <p>{type.show?.none || 'Nothing to see here yet. Ask us, and we will help you directly.'}</p>}
        <Pagination path={type.path} current={current} total={total} />
      </section>
      <EnquirySection page={type.path} />
    </>
  );
}

/** A page the owner wrote in Admin > Pages. */
function OwnerPage({ item }) {
  return (
    <>
      <OwnerBar entry={item} />
      <EntryJsonLd entry={item} />
      <Breadcrumbs trail={[{ name: item.title, path: item.url }]} />
      <header className="page-head"><h1>{item.title}</h1>{item.summary && <p>{item.summary}</p>}</header>
      <Picture image={item.image} className="wide-picture" priority />
      <div className="section"><Markdown text={item.body} /></div>
      {item.enquiryForm && <EnquirySection page={item.url} />}
    </>
  );
}

async function EntryPage({ type, item }) {
  const show = type.show || {};
  const title = titleOf(item);
  // Entries of other kinds that belong to this one, such as the tours to a destination.
  const related = (await Promise.all(listTypes.map(async (other) => {
    const field = other.fields.find((one) => one.type === 'relation' && one.to === type.name);
    return field ? { other, field, items: (await list(other.name)).filter((one) => one[field.name]?.id === item.id) } : null;
  }))).filter((found) => found?.items.length);
  const link = type.fields.find((field) => field.type === 'relation')?.name;
  const rest = show.others ? (await list(type.name)).filter((one) => one.id !== item.id) : [];
  const near = (one) => Boolean(link && item[link] && one[link]?.id === item[link].id);
  const others = [...rest.filter(near), ...rest.filter((one) => !near(one))].slice(0, 3);
  const ask = fill(show.ask, title) || words.ask;
  return (
    <>
      <OwnerBar entry={item} />
      <EntryJsonLd entry={item} />
      <Breadcrumbs trail={[{ name: type.plural, path: type.path }, { name: title, path: item.url }]} />
      {show.look === 'boards' ? (
        <>
          <section className="hero low">
            <Picture image={item.image} sizes="max(100vw, 95vh)" priority />
            <div className="board"><BoardText item={item} heading="h1" /></div>
          </section>
          <div className="section"><p className="lead">{item.summary}</p><Details item={item} /></div>
        </>
      ) : (
        <>
          <header className="page-head"><h1>{title}</h1>{item.summary && <p>{item.summary}</p>}</header>
          <Picture image={item.image} className="wide-picture" priority />
          <div className="section with-side">
            <div><Details item={item} /></div>
            <aside className="fact-board"><Facts item={item} names={show.facts} /><a className="button" href="#enquiry">{ask}</a></aside>
          </div>
        </>
      )}
      {related.map(({ other, field, items }) => <section className="section wash" key={other.name}><h2>{fill(field.back, title) || other.plural}</h2><Items items={items} /></section>)}
      <EnquirySection page={item.url} title={ask} message={fill(show.message, title) || `I have a question about "${title}".`} />
      {others.length > 0 && <section className="section"><h2>{show.others}</h2><Items items={others} /></section>}
    </>
  );
}
