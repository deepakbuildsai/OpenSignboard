export default {
  label: 'Gym or yoga studio',
  text: 'Classes with times, trainers and membership prices',
  order: 9,
  types: ['classes', 'memberships', 'trainers'],
  schemaType: 'ExerciseGym',
  business: { name: 'Your Fitness Studio', description: 'Strength, yoga and good company, for beginners and for people who start again.' },
  nav: [
    { label: 'Classes', path: '/classes' }, { label: 'Prices', path: '/membership' }, { label: 'Trainers', path: '/trainers' }, { label: 'Training tips', path: '/blog' }, { label: 'About', path: '/about' }, { label: 'Contact', path: '/contact' },
  ],
  enquiry: {
    fields: [
      { name: 'goal', label: 'What would you like to do?', short: 'Goal', placeholder: 'For example, yoga for a stiff back' },
      { name: 'time', label: 'When could you come?', short: 'Time', placeholder: 'For example, mornings before 8' },
    ],
    messageLabel: 'Anything else we should know?',
  },
  words: {
    what: 'gym and yoga studio',
    button: { label: 'See our classes', path: '/classes' },
    ask: 'Book a trial visit',
    enquiry: { title: 'Come for a trial visit', text: 'Tell us what you would like to try. We suggest a time, show you around and answer your questions.' },
    whatsapp: 'Hello, I would like to come for a trial visit.',
    quotes: 'From our members',
    blog: { title: 'Training tips', intro: 'Short advice for beginners and people with little time, from our trainers.', home: 'Tips from our trainers' },
    privacy: 'We use them for your visit and do not pass them on.',
  },
};
