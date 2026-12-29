export default {
  label: 'Shop or boutique',
  text: 'Products with prices and sizes. Customers ask, call or visit',
  order: 8,
  types: ['products'],
  schemaType: 'Store',
  business: { name: 'Your Shop', description: 'Clothes, bags and things for the home, chosen by us and shown to you in person.' },
  nav: [
    { label: 'Products', path: '/products' }, { label: 'Stories', path: '/blog' }, { label: 'Questions', path: '/faq' }, { label: 'About', path: '/about' }, { label: 'Contact', path: '/contact' },
  ],
  enquiry: {
    fields: [
      { name: 'product', label: 'Which product?', short: 'Product', placeholder: 'For example, cotton kurta in blue' },
      { name: 'size', label: 'Size or quantity', short: 'Size or quantity', placeholder: 'For example, size L, two pieces' },
    ],
    messageLabel: 'Your question',
  },
  words: {
    what: 'clothes, bags and home',
    button: { label: 'See our products', path: '/products' },
    ask: 'Ask if it is here',
    enquiry: { title: 'Ask before you come', text: 'Tell us what you are looking for. We check if it is here, send you a photo and keep it for you.' },
    whatsapp: 'Hello, I have a question about a product.',
    quotes: 'From our customers',
    blog: { title: 'Stories', intro: 'Where our things come from, how to care for them, and what is new in the shop.', home: 'Stories from the shop' },
    privacy: 'If we send you something, we share your address with the delivery company.',
  },
};
