export default {
  name: 'memberships',
  singular: 'Price',
  plural: 'Membership and prices',
  path: '/membership',
  single: true, // all on one page
  icon: 'tag',
  sort: 'order',
  intro: 'Try first, then decide. No joining fee.',
  show: {
    look: 'prices',
    tags: ['period'],
    home: { title: 'What it costs' },
    all: 'All prices',
    googleTitle: 'Membership prices',
    googleText: 'What our gym and classes cost: single visit, monthly membership and longer plans, and what each price includes.',
  },
  fields: [
    { name: 'title', label: 'Name', type: 'text', required: true, maxLength: 80 },
    { name: 'summary', label: 'What it includes', type: 'textarea', maxLength: 200 },
    { name: 'price', label: 'Price', type: 'number', money: true, help: 'Numbers only.' },
    { name: 'period', label: 'For how long', type: 'text', maxLength: 60 },
    { name: 'featured', label: 'Show on the home page', type: 'boolean' },
    { name: 'order', label: 'Position in the list', type: 'number', help: 'Lower numbers come first.' },
  ],
};
