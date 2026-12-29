// The basics of your website. The owner can change the business details later in Admin > Settings.
export default {
  // The example this website started from. Change it with `npm run example`.
  example: 'general',

  // Used by Google to understand your business. Examples: TravelAgency, Restaurant, MedicalClinic,
  // EducationalOrganization, BeautySalon, Store. Full list: https://schema.org/LocalBusiness
  schemaType: 'LocalBusiness',
  locale: 'en-IN',
  country: 'IN',
  currency: 'INR',
  timeZone: 'Asia/Kolkata',

  // Starting values, used until the owner saves their own in the admin.
  business: {
    name: 'Your Business Name',
    description: 'Good local service, a clear price before we start, and a person who answers the phone.',
    phone: '',
    whatsapp: '',
    email: '',
    street: '',
    city: '',
    region: '',
    postalCode: '',
    hours: '',
    instagram: '',
    facebook: '',
    youtube: '',
    googleBusiness: '',
  },

  nav: [
    { label: 'Services', path: '/services' },
    { label: 'Advice', path: '/blog' },
    { label: 'Questions', path: '/faq' },
    { label: 'About', path: '/about' },
    { label: 'Contact', path: '/contact' },
  ],

  // Extra questions in the enquiry form. Name and phone are always asked.
  enquiry: {
    fields: [
      {
        name: 'service',
        label: 'What do you need?',
        short: 'Service',
        placeholder: 'For example, a visit at home',
      },
      {
        name: 'time',
        label: 'When would it suit you?',
        short: 'Time',
        placeholder: 'For example, weekdays after 5 pm',
      },
    ],
    messageLabel: 'Anything else we should know?',
  },

  // Texts that depend on the kind of business.
  words: {
    what: 'local services with clear prices',
    button: { label: 'See our services', path: '/services' },
    ask: 'Ask for a price',
    enquiry: {
      title: 'Tell us what you need',
      text: 'A few words are enough. We call or write back, tell you what it costs, and you decide from there.',
    },
    whatsapp: 'Hello, I have a question about your services.',
    quotes: 'From our customers',
    blog: {
      title: 'Good advice',
      intro: 'Short, practical answers to what customers ask us before they decide.',
      home: 'Good to know',
    },
    privacy: 'We share them only when it is needed to do the work you asked for, and we tell you first.',
  },

  // Colours, fonts and corners. Every page uses them. Change them with `npm run design`, which also writes DESIGN.md.
  theme: {
    board: '#ffc400',
    ink: '#17130a',
    paper: '#ffffff',
    wash: '#eef4f2',
    accent: '#0b5a50',
    heading: "'Yatra One', 'Noto Sans', system-ui, sans-serif",
    'heading-weight': '400',
    body: "'Mukta', 'Noto Sans', system-ui, sans-serif",
    corner: '4px',
  },
};
