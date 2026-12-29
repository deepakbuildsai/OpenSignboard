// No "path", so testimonials are shown inside other pages and have no page of their own.
export default {
  name: 'testimonials',
  singular: 'Testimonial',
  plural: 'Testimonials',
  sort: 'newest',
  fields: [
    { name: 'person', label: 'Customer name', type: 'text', required: true, maxLength: 80 },
    { name: 'about', label: 'What it was about', type: 'text', maxLength: 90, help: 'For example the service and the month.' },
    { name: 'quote', label: 'What they said', type: 'textarea', required: true, maxLength: 500, help: 'Use real words from a real customer, with their permission.' },
  ],
};
