export default {
  label: 'Coaching or tuition',
  text: 'Courses with timings and fees, and teachers',
  order: 4,
  types: ['courses', 'teachers'],
  schemaType: 'EducationalOrganization',
  business: { name: 'Your Coaching Centre', description: 'Small classes, patient teachers and a clear plan from the first lesson to the exam.' },
  nav: [
    { label: 'Courses', path: '/courses' }, { label: 'Teachers', path: '/teachers' }, { label: 'Study tips', path: '/blog' }, { label: 'About', path: '/about' }, { label: 'Contact', path: '/contact' },
  ],
  enquiry: {
    fields: [
      { name: 'class', label: 'Which class or exam?', short: 'Class or exam', placeholder: 'For example, class 10 maths' },
      { name: 'time', label: 'Which times are possible?', short: 'Times', placeholder: 'For example, weekdays after 4 pm' },
    ],
    messageLabel: 'What is difficult at the moment?',
  },
  words: {
    what: 'coaching and tuition in small classes',
    button: { label: 'See our courses', path: '/courses' },
    ask: 'Book a trial lesson',
    enquiry: { title: 'Ask for a trial lesson', text: 'Tell us the class and what is difficult. We call you back, answer your questions and suggest a day.' },
    whatsapp: 'Hello, I have a question about your courses.',
    quotes: 'From students and parents',
    blog: { title: 'Study tips', intro: 'Simple methods for learning, revision and exam days, written by our teachers.', home: 'Study tips from our teachers' },
    privacy: 'We use them to plan lessons and do not pass them on. For children, please let a parent write to us.',
  },
};
