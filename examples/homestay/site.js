export default {
  label: 'Hotel or homestay',
  text: 'Rooms with prices, and places nearby',
  order: 10,
  types: ['rooms', 'places'],
  schemaType: 'BedAndBreakfast',
  business: { name: 'Your Homestay', description: 'Quiet rooms in a family house, home-cooked food and hosts who know every path around it.' },
  nav: [
    { label: 'Rooms', path: '/rooms' }, { label: 'Nearby', path: '/nearby' }, { label: 'Notes', path: '/blog' }, { label: 'About', path: '/about' }, { label: 'Contact', path: '/contact' },
  ],
  enquiry: {
    fields: [
      { name: 'dates', label: 'From when to when?', short: 'Dates', placeholder: 'For example, 12 to 15 January' },
      { name: 'guests', label: 'How many guests?', short: 'Guests', placeholder: 'For example, 2 adults and 1 child' },
    ],
    messageLabel: 'Anything else we should know?',
  },
  words: {
    what: 'rooms in a family house',
    button: { label: 'See our rooms', path: '/rooms' },
    ask: 'Ask for a room',
    enquiry: { title: 'Ask for a room', text: 'Tell us your dates and how many you are. We answer with a free room and the price. It is booked when we have both said yes.' },
    whatsapp: 'Hello, I would like to ask for a room.',
    quotes: 'From our guests',
    blog: { title: 'Notes for guests', intro: 'How to get here, what to pack and what the seasons are really like.', home: 'Before you come' },
    privacy: 'We use them for your stay. The law may ask us to keep a copy of your identity card when you arrive.',
  },
};
