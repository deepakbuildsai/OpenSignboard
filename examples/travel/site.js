export default {
  label: 'Travel agency',
  text: 'Tours with day-by-day plans, and destinations',
  order: 2,
  types: ['tours', 'destinations'],
  schemaType: 'TravelAgency',
  business: { name: 'Your Travel Company', description: 'Small-group and private tours across India, planned by people who have been there.' },
  nav: [
    { label: 'Tours', path: '/tours' }, { label: 'Destinations', path: '/destinations' }, { label: 'Travel notes', path: '/blog' }, { label: 'About', path: '/about' }, { label: 'Contact', path: '/contact' },
  ],
  enquiry: {
    fields: [
      { name: 'month', label: 'When do you want to travel?', short: 'Travel month', placeholder: 'For example, first week of March' },
      { name: 'people', label: 'How many people?', short: 'People', placeholder: 'For example, 2 adults and 1 child' },
    ],
    messageLabel: 'Anything else we should know?',
  },
  words: {
    what: 'small-group and private tours',
    button: { label: 'See our tours', path: '/tours' },
    ask: 'Plan my trip',
    enquiry: { title: 'Tell us your rough plan', text: 'Dates and numbers can be approximate. We reply with a route and a price, and you decide from there.' },
    whatsapp: 'Hello, I would like to plan a trip.',
    quotes: 'From people who travelled with us',
    blog: { title: 'Travel notes', intro: 'Practical answers to what travellers ask us before a trip: seasons, packing, roads and costs.', home: 'Before you travel' },
    privacy: 'If you book, we share what is needed with hotels, drivers and guides on your route.',
  },
};
