export default {
  label: 'Any small business',
  text: 'Neutral: services with prices, articles and questions',
  order: 1,
  types: ['services'],
  schemaType: 'LocalBusiness',
  business: { name: 'Your Business Name', description: 'Good local service, a clear price before we start, and a person who answers the phone.' },
  nav: [
    { label: 'Services', path: '/services' }, { label: 'Advice', path: '/blog' }, { label: 'Questions', path: '/faq' }, { label: 'About', path: '/about' }, { label: 'Contact', path: '/contact' },
  ],
  enquiry: {
    fields: [
      { name: 'service', label: 'What do you need?', short: 'Service', placeholder: 'For example, a visit at home' },
      { name: 'time', label: 'When would it suit you?', short: 'Time', placeholder: 'For example, weekdays after 5 pm' },
    ],
    messageLabel: 'Anything else we should know?',
  },
  words: {
    what: 'local services with clear prices',
    button: { label: 'See our services', path: '/services' },
    ask: 'Ask for a price',
    enquiry: { title: 'Tell us what you need', text: 'A few words are enough. We call or write back, tell you what it costs, and you decide from there.' },
    whatsapp: 'Hello, I have a question about your services.',
    quotes: 'From our customers',
    blog: { title: 'Good advice', intro: 'Short, practical answers to what customers ask us before they decide.', home: 'Good to know' },
    privacy: 'We share them only when it is needed to do the work you asked for, and we tell you first.',
  },
};
