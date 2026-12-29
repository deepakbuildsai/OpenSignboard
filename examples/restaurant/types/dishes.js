export default {
  name: 'dishes',
  singular: 'Dish',
  plural: 'Menu',
  path: '/menu',
  // All dishes are shown on one page. A page for every single dish would be too thin for Google.
  single: true,
  icon: 'dish',
  sort: 'order',
  intro: 'Everything is cooked when you order it. Please tell us about allergies.',
  // How the menu looks on the website, see site/items.jsx.
  show: {
    look: 'prices',
    groupBy: 'section',
    tags: ['diet', 'spice'],
    home: { title: 'What our guests order most' },
    all: 'The whole menu',
    none: 'The new menu is being written. Call us, and we will tell you what we are cooking today.',
    googleTitle: 'Menu with prices',
    googleText: 'Our menu with prices: starters, main dishes, rice, breads and desserts, with vegetarian dishes marked.',
  },
  fields: [
    { name: 'title', label: 'Name of the dish', type: 'text', required: true, maxLength: 80 },
    { name: 'section', label: 'Part of the menu', type: 'select', required: true, options: ['Starters', 'Main dishes', 'Rice and breads', 'Desserts', 'Drinks'] },
    { name: 'summary', label: 'What is in it', type: 'textarea', maxLength: 180, help: 'One sentence, with the ingredients people ask about.' },
    { name: 'price', label: 'Price', type: 'number', money: true, help: 'Numbers only.' },
    { name: 'diet', label: 'Kind', type: 'select', options: ['Vegetarian', 'Vegan', 'With egg', 'With meat', 'With fish'] },
    { name: 'spice', label: 'How hot', type: 'select', options: ['Mild', 'Medium hot', 'Hot'] },
    { name: 'image', label: 'Picture', type: 'image' },
    { name: 'featured', label: 'Show on the home page', type: 'boolean' },
    { name: 'order', label: 'Position in the list', type: 'number', help: 'Lower numbers come first.' },
  ],
};
