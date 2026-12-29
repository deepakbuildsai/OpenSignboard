import { business, BusinessJsonLd, contentTypes, getType, JsonLd, list, ownText, pageMetadata, Picture, siteUrl } from '../../core/site.jsx';
import { Items, PostRow, words } from '../../site/items.jsx';
import { EnquirySection, Questions, Testimonials } from '../../site/sections.jsx';

const kinds = contentTypes.filter((type) => type.show?.home);
const optional = (name) => (getType(name) ? list(name) : []);

/** The large picture at the top: the main picture of the About page in the admin, or else the first one found. */
async function heroPicture() {
  const about = await ownText('about');
  return about?.image || (await Promise.all(kinds.map((type) => list(type.name)))).flat().find((item) => item.image)?.image;
}

export async function generateMetadata() {
  const [biz, image] = await Promise.all([business(), heroPicture()]);
  return pageMetadata({ title: `${biz.name}: ${words.what}${biz.city ? ` in ${biz.city}` : ''}`, absoluteTitle: true, description: biz.description, path: '/', image });
}

export default async function Home() {
  const [biz, base, hero, posts, faqs] = await Promise.all([business(), siteUrl(), heroPicture(), optional('blog'), optional('faqs')]);
  const sections = await Promise.all(kinds.map(async (type) => {
    const all = await list(type.name);
    const featured = all.filter((item) => item.featured);
    return { type, items: (featured.length ? featured : all).slice(0, type.show.home.limit || 6) };
  }));
  return (
    <>
      <BusinessJsonLd image={hero} />
      <JsonLd data={{ '@type': 'WebSite', name: biz.name, url: base }} />
      <section className="hero">
        <Picture image={hero} alt="" sizes="max(100vw, 125vh)" priority />
        <div className="board hero-board">
          <h1>{biz.description || biz.name}</h1>
          <p><a className="button" href={words.button.path}>{words.button.label}</a> <a href="#enquiry">{words.ask}</a></p>
        </div>
      </section>
      {sections.filter(({ items }) => items.length).map(({ type, items }, i) => (
        <section className={i % 2 ? 'section wash' : 'section'} key={type.name}>
          <h2>{type.show.home.title}</h2>
          <Items items={items} />
          <p><a className="more" href={type.path}>{type.show.all || `All ${type.plural.toLowerCase()}`}</a></p>
        </section>
      ))}
      <Testimonials />
      {posts.length > 0 && (
        <section className="section">
          <h2>{words.blog.home}</h2>
          <div className="post-list">{posts.slice(0, 3).map((post) => <PostRow key={post.id} post={post} />)}</div>
        </section>
      )}
      {faqs.length > 0 && (
        <section className="section">
          <h2>Questions people ask first</h2>
          <Questions items={faqs.slice(0, 5)} />
        </section>
      )}
      <EnquirySection page="/" />
    </>
  );
}
