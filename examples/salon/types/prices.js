export default {
  name: 'prices',
  singular: 'Price',
  plural: 'Price list',
  path: '/prices',
  single: true, // all on one page
  icon: 'tag',
  sort: 'order',
  intro: 'Prices start from here. For long or thick hair we tell you the exact price before we begin.',
  // How the list looks on the website, see site/items.jsx.
  show: {
    look: 'prices',
    groupBy: 'group',
    tags: ['duration'],
    home: { title: 'What clients book most' },
    all: 'The whole price list',
    googleTitle: 'Price list for hair, skin and make-up',
    googleText: 'All prices of our salon: haircuts, colour, skin care, hands and feet, and make-up, with the time each one takes.',
  },
  fields: [
    { name: 'title', label: 'Name', type: 'text', required: true, maxLength: 80 },
    { name: 'group', label: 'Group', type: 'select', required: true, options: ['Hair', 'Colour', 'Skin', 'Hands and feet', 'Make-up'] },
    { name: 'summary', label: 'What it includes', type: 'textarea', maxLength: 180 },
    { name: 'price', label: 'Price', type: 'number', money: true, from: true, help: 'Numbers only. It is shown as "From".' },
    { name: 'duration', label: 'Time', type: 'text', maxLength: 40 },
    { name: 'image', label: 'Picture', type: 'image' },
    { name: 'featured', label: 'Show on the home page', type: 'boolean' },
    { name: 'order', label: 'Position in the list', type: 'number', help: 'Lower numbers come first.' },
  ],
};
