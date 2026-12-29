import { Breadcrumbs, entry, entryMetadata, EntryJsonLd, formatDate, list, Markdown, Picture } from '../../../../core/site.jsx';
import { PostRow, words } from '../../../../site/items.jsx';
import { EnquirySection, OwnerBar } from '../../../../site/sections.jsx';

export const generateMetadata = async ({ params }) => entryMetadata('blog', (await params).slug);

export default async function Post({ params }) {
  const post = await entry('blog', (await params).slug);
  const others = (await list('blog')).filter((item) => item.id !== post.id).slice(0, 2);
  const date = post.publishedAt || post.createdAt;
  return (
    <>
      <OwnerBar entry={post} />
      <EntryJsonLd entry={post} />
      <Breadcrumbs trail={[{ name: words.blog.title, path: '/blog' }, { name: post.title, path: post.url }]} />
      <article>
        <header className="page-head">
          <h1>{post.title}</h1>
          <p>{post.summary}</p>
          <p className="quiet">{post.author && `${post.author}, `}<time dateTime={date}>{formatDate(date)}</time></p>
        </header>
        <Picture image={post.image} className="wide-picture" priority />
        <div className="section"><Markdown text={post.body} /></div>
      </article>
      {others.length > 0 && <section className="section"><h2>Read next</h2><div className="post-list">{others.map((item) => <PostRow key={item.id} post={item} />)}</div></section>}
      <EnquirySection page={post.url} />
    </>
  );
}
