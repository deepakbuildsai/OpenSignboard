export default {
  label: 'Restaurant or café',
  text: 'Menu in sections with prices, and table bookings by message',
  order: 3,
  types: ['dishes'],
  schemaType: 'Restaurant',
  business: { name: 'Your Restaurant', description: 'Fresh food from our own kitchen, cooked to order and served to share.' },
  nav: [
    { label: 'Menu', path: '/menu' }, { label: 'Parties', path: '/parties-and-catering' }, { label: 'Our kitchen', path: '/blog' }, { label: 'About', path: '/about' }, { label: 'Contact', path: '/contact' },
  ],
  enquiry: {
    fields: [
      { name: 'day', label: 'Which day and time?', short: 'Day and time', placeholder: 'For example, Saturday at 8 pm' },
      { name: 'guests', label: 'How many guests?', short: 'Guests', placeholder: 'For example, 4 adults and 1 child' },
    ],
    messageLabel: 'Allergies or special wishes?',
  },
  words: {
    what: 'restaurant',
    button: { label: 'See the menu', path: '/menu' },
    ask: 'Ask for a table',
    enquiry: { title: 'Ask for a table', text: 'Tell us the day, the time and how many you are. Your table is booked when we have confirmed it by phone or message.' },
    whatsapp: 'Hello, I would like to ask for a table.',
    quotes: 'From our guests',
    blog: { title: 'From our kitchen', intro: 'What is in season, how we cook, and small tips for your own kitchen.', home: 'From our kitchen' },
    privacy: 'We use them for your table or order and do not pass them on.',
  },
};
