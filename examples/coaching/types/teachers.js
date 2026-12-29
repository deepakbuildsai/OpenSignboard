export default {
  name: 'teachers',
  singular: 'Teacher',
  plural: 'Teachers',
  path: '/teachers',
  single: true, // all on one page
  icon: 'person',
  sort: 'order',
  intro: 'The people you will learn with. You can meet them in a trial lesson.',
  show: {
    look: 'people',
    card: ['subject', 'languages'],
    home: { title: 'Who teaches you', limit: 4 },
    googleTitle: 'Our teachers and their subjects',
    googleText: 'Meet the teachers: what they teach, in which languages, and how they explain difficult topics.',
  },
  fields: [
    { name: 'title', label: 'Name', type: 'text', required: true, maxLength: 80 },
    { name: 'summary', label: 'About this person', type: 'textarea', maxLength: 300, help: 'Real training and experience only.' },
    { name: 'subject', label: 'Teaches', type: 'text', maxLength: 80 },
    { name: 'languages', label: 'Languages', type: 'text', maxLength: 80 },
    { name: 'image', label: 'Portrait', type: 'image' },
    { name: 'order', label: 'Position in the list', type: 'number', help: 'Lower numbers come first.' },
  ],
};
