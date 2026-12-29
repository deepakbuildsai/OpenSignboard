export default {
  label: 'Pharmacy or medical store',
  text: 'Services, product ranges and home delivery',
  order: 5,
  types: ['services', 'ranges'],
  schemaType: 'Pharmacy',
  business: { name: 'Your Pharmacy', description: 'Your local pharmacy: medicines, health products and a pharmacist who takes time for your questions.' },
  nav: [
    { label: 'Services', path: '/services' }, { label: 'What we stock', path: '/products' }, { label: 'Health notes', path: '/blog' }, { label: 'About', path: '/about' }, { label: 'Contact', path: '/contact' },
  ],
  enquiry: {
    fields: [
      { name: 'topic', label: 'What is it about?', short: 'Topic', placeholder: 'For example, home delivery' },
      { name: 'time', label: 'When can we call you?', short: 'Time to call', placeholder: 'For example, today after 6 pm' },
    ],
    messageLabel: 'Your question (please do not send medical details here)',
  },
  words: {
    what: 'pharmacy and medical store',
    button: { label: 'See our services', path: '/services' },
    ask: 'Ask the pharmacist',
    enquiry: { title: 'Ask the pharmacist', text: 'Leave your number and we call you back. In an emergency, do not wait for us: call an ambulance or go to the nearest hospital.' },
    whatsapp: 'Hello, I have a question for the pharmacy.',
    quotes: 'From our customers',
    blog: { title: 'Health notes', intro: 'General information about medicines and everyday health. It does not replace a visit to your doctor.', home: 'Good to know' },
    privacy: 'Questions about health are read by our pharmacy team only.',
  },
};
