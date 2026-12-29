export default {
  name: 'faqs',
  singular: 'Question',
  plural: 'Questions and answers',
  sort: 'order',
  fields: [
    { name: 'question', label: 'Question', type: 'text', required: true },
    { name: 'answer', label: 'Answer', type: 'markdown', required: true },
    { name: 'order', label: 'Position in the list', type: 'number', help: 'Lower numbers come first.' },
  ],
};
