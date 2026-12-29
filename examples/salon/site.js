export default {
  label: 'Salon or beauty parlour',
  text: 'Price list in groups, packages, appointments by message',
  order: 7,
  types: ['packages', 'prices'],
  schemaType: 'BeautySalon',
  business: { name: 'Your Salon', description: 'Hair, skin and beauty care by people who first listen to what you want.' },
  nav: [
    { label: 'Price list', path: '/prices' }, { label: 'Packages', path: '/packages' }, { label: 'Beauty tips', path: '/blog' }, { label: 'About', path: '/about' }, { label: 'Contact', path: '/contact' },
  ],
  enquiry: {
    fields: [
      { name: 'service', label: 'What would you like?', short: 'Service', placeholder: 'For example, haircut and colour' },
      { name: 'day', label: 'Which day and time?', short: 'Day and time', placeholder: 'For example, Friday after 5 pm' },
    ],
    messageLabel: 'Allergies or special wishes?',
  },
  words: {
    what: 'hair and beauty salon',
    button: { label: 'See the price list', path: '/prices' },
    ask: 'Ask for an appointment',
    enquiry: { title: 'Ask for an appointment', text: 'Tell us what you would like and when. Your time is booked when we have confirmed it by phone or message.' },
    whatsapp: 'Hello, I would like to ask for an appointment.',
    quotes: 'From our clients',
    blog: { title: 'Beauty tips', intro: 'What our stylists tell clients every day: care, colour and preparation for a big day.', home: 'Tips from our stylists' },
    privacy: 'We use them for your appointment and do not pass them on.',
  },
};
