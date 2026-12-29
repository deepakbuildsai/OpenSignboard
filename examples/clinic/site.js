export default {
  label: 'Clinic or doctor',
  text: 'Treatments, doctors with consulting hours, appointments by message',
  order: 6,
  types: ['treatments', 'doctors'],
  schemaType: 'MedicalClinic',
  business: { name: 'Your Clinic', description: 'Doctors who listen, explain in plain words and take care of the whole family.' },
  nav: [
    { label: 'Treatments', path: '/treatments' }, { label: 'Doctors', path: '/doctors' }, { label: 'Health notes', path: '/blog' }, { label: 'About', path: '/about' }, { label: 'Contact', path: '/contact' },
  ],
  enquiry: {
    fields: [
      { name: 'day', label: 'Which day suits you?', short: 'Day', placeholder: 'For example, Tuesday morning' },
      { name: 'doctor', label: 'Which doctor? (optional)', short: 'Doctor', placeholder: 'Or: any doctor' },
    ],
    messageLabel: 'Anything we should know? (please no medical details)',
  },
  words: {
    what: 'family clinic',
    button: { label: 'See our treatments', path: '/treatments' },
    ask: 'Ask for an appointment',
    enquiry: { title: 'Ask for an appointment', text: 'Your appointment is fixed when we have called you back. In an emergency, do not wait for us: call an ambulance or go to the nearest hospital.' },
    whatsapp: 'Hello, I would like to ask for an appointment.',
    quotes: 'What patients say about our service',
    blog: { title: 'Health notes', intro: 'General information from our doctors. It does not replace an examination.', home: 'Good to know before your visit' },
    privacy: 'They are read by our clinic team only, and we use them to arrange your appointment.',
  },
};
