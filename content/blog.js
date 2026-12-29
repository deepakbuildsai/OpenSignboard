export default {
  name: 'blog',
  singular: 'Article',
  plural: 'Articles',
  path: '/blog',
  sort: 'newest',
  fields: [
    { name: 'title', label: 'Title', type: 'text', required: true, maxLength: 110 },
    { name: 'summary', label: 'Short summary', type: 'textarea', required: true, maxLength: 220, help: 'One or two sentences. Shown on cards and in Google.' },
    { name: 'author', label: 'Written by', type: 'text', maxLength: 80 },
    { name: 'image', label: 'Main picture', type: 'image' },
    { name: 'body', label: 'Text', type: 'markdown', required: true },
  ],
  jsonLd: (post, { url, description, business, image }) => ({
    '@type': 'BlogPosting', headline: post.title, description, mainEntityOfPage: url, image,
    datePublished: post.publishedAt || undefined, dateModified: post.updatedAt,
    author: post.author ? { '@type': 'Person', name: post.author } : business, publisher: business,
  }),
};
