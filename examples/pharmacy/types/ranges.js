export default {
  name: 'ranges',
  singular: 'Product range',
  plural: 'What we stock',
  path: '/products',
  single: true, // all on one page
  icon: 'care',
  sort: 'order',
  intro: 'Call before you come if you need something special. We tell you if it is here.',
  show: {
    look: 'cards',
    groupBy: 'group',
    card: ['brands'],
    home: { title: 'What you find here', limit: 3 },
    all: 'Everything we stock',
    googleTitle: 'Medicines and health products we stock',
    googleText: 'What you find in our pharmacy: medicines on prescription, first aid, baby care, skin care and devices for home.',
  },
  fields: [
    { name: 'title', label: 'Name', type: 'text', required: true, maxLength: 80, help: 'A range such as "Baby care", not a single medicine. Many countries limit advertising for medicines.' },
    { name: 'group', label: 'Group', type: 'select', required: true, options: ['Medicines', 'Care', 'Devices'] },
    { name: 'summary', label: 'What belongs to it', type: 'textarea', maxLength: 220 },
    { name: 'brands', label: 'Brands', type: 'text', maxLength: 120, help: 'Only brands you really keep.' },
    { name: 'image', label: 'Picture', type: 'image' },
    { name: 'featured', label: 'Show on the home page', type: 'boolean' },
    { name: 'order', label: 'Position in the list', type: 'number', help: 'Lower numbers come first.' },
  ],
};
