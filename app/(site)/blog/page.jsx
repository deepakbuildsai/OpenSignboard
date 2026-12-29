import { Breadcrumbs, list, pageMetadata, pagePath, paginate, Pagination } from '../../../core/site.jsx';
import { PostRow, words } from '../../../site/items.jsx';

export async function generateMetadata({ searchParams }) {
  const posts = await list('blog');
  return pageMetadata({
    title: words.blog.title, path: pagePath('/blog', (await searchParams).page), image: posts[0]?.image,
    description: words.blog.intro,
  });
}

export default async function Blog({ searchParams }) {
  const { items: posts, current, total } = paginate(await list('blog'), (await searchParams).page);
  return (
    <>
      <Breadcrumbs trail={[{ name: words.blog.title, path: '/blog' }]} />
      <header className="page-head"><h1>{words.blog.title}</h1><p>{words.blog.intro}</p></header>
      <section className="section"><div className="post-list">{posts.length ? posts.map((post) => <PostRow key={post.id} post={post} />) : <p>The first article is being written.</p>}</div><Pagination path="/blog" current={current} total={total} /></section>
    </>
  );
}
