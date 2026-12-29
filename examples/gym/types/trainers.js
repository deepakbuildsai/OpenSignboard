export default {
  name: 'trainers',
  singular: 'Trainer',
  plural: 'Trainers',
  path: '/trainers',
  single: true, // all on one page
  icon: 'person',
  sort: 'order',
  intro: 'They show you every exercise and correct you before it hurts.',
  show: {
    look: 'people',
    card: ['teaches', 'languages'],
    home: { title: 'Who trains with you', limit: 4 },
    googleTitle: 'Our trainers',
    googleText: 'Meet the trainers of our studio: what they teach, their training, and how they work with beginners.',
  },
  fields: [
    { name: 'title', label: 'Name', type: 'text', required: true, maxLength: 80 },
    { name: 'summary', label: 'About this person', type: 'textarea', maxLength: 300, help: 'Real training and certificates only.' },
    { name: 'teaches', label: 'Teaches', type: 'text', maxLength: 80 },
    { name: 'languages', label: 'Languages', type: 'text', maxLength: 80 },
    { name: 'image', label: 'Portrait', type: 'image' },
    { name: 'order', label: 'Position in the list', type: 'number', help: 'Lower numbers come first.' },
  ],
};
