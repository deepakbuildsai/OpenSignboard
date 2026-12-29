// Example content, so a new site is never empty. The owner replaces or removes it in the admin.
// Services, prices and times here are invented.
export default {
  services: [
    { title: 'First visit and advice', order: 1, featured: true, price: 500, priceNote: 'Visit and written price', duration: '45 minutes', area: 'At your place or in our shop', image: { file: 'meeting.svg', alt: 'Two people talking at a table with papers and coffee' }, gallery: [],
      summary: 'We look at what you need, answer your questions and give you a written price before any work starts.',
      body: 'This is an example of a service. Describe your own in the words that customers use on the phone.\n\nMost people come to us without knowing exactly what they need. That is fine. We listen first, look at the situation and then explain the choices, with what is good and what is not so good about each one.',
      steps: [{ title: 'You call or write', text: 'Tell us in a few words what it is about and when you have time.' }, { title: 'We meet', text: 'At your place or in our shop, whichever is easier.' }, { title: 'You get a written price', text: 'It says what is included. Take your time to decide.' }],
      included: ['Visit in our area', 'Written price', 'Answers by phone afterwards'], excluded: ['The work itself', 'Travel outside our area'] },
    { title: 'One-time job', order: 2, featured: true, price: 1500, priceNote: 'Two hours of work', duration: 'Half a day', area: 'At your place', image: { file: 'tools.svg', alt: 'Tools on a wall above an orange toolbox' }, gallery: [],
      summary: 'One clear task, done on one day. You know the price before we begin, and we clean up before we leave.',
      body: 'Good for a task that has a clear beginning and end. We agree on the price first. If we find something unexpected, we stop and ask you before we go on.\n\nNot sure if this is right for you? Start with a [first visit](/services/first-visit-and-advice).',
      steps: [{ title: 'Choose a day', text: 'We confirm the time by message the evening before.' }, { title: 'We do the work', text: 'With our own tools. You do not need to prepare anything.' }, { title: 'We check it together', text: 'You pay when everything is as agreed.' }],
      included: ['Two hours of work', 'Our own tools', 'Cleaning up'], excluded: ['Material, which we list with its price'] },
    { title: 'Regular service plan', order: 3, featured: true, price: 900, priceNote: 'One visit each month', duration: 'Every month', area: 'At your place', image: { file: 'plan.svg', alt: 'Wall calendar with marked days next to a plant' }, gallery: [],
      summary: 'We come on a fixed day, so small problems are found early and you do not have to think about it.',
      body: 'Many problems start small. With a fixed plan the same person comes to you, knows what was done last time and writes down what to watch.\n\nYou can stop the plan at the end of any month.',
      steps: [{ title: 'We agree on a list', text: 'You decide what is checked at each visit.' }, { title: 'We come on a fixed day', text: 'You get a message two days before.' }, { title: 'You get a short report', text: 'What we did, and what can wait.' }],
      included: ['One visit each month', 'Short written report', 'A named person to call'], excluded: ['Larger repairs'] },
    { title: 'Pick-up and delivery', order: 4, price: 200, priceNote: 'Within 10 kilometres', duration: 'Same or next day', area: 'In our town', image: { file: 'van.svg', alt: 'White and yellow delivery van on a road' }, gallery: [],
      summary: 'You do not have to carry anything. We collect it, do the work and bring it back to your door.',
      body: 'Tell us your address and a time that suits you. We send you a message when we are on the way.\n\nFor large or heavy things, please send us a photo first, so we bring the right vehicle.',
      steps: [], included: ['Collection and return', 'Message before we arrive'], excluded: ['Distances over 10 kilometres'] },
  ],
  blog: [
    { title: 'Five questions to ask before you accept a price', author: '', image: { file: 'meeting.svg', alt: 'Two people talking at a table' }, summary: 'A low price can become expensive later. These questions show you what is really included.',
      body: 'Ask these questions, whether you choose us or someone else.\n\n## What exactly is included?\n\nAsk for a list. Material, travel and cleaning up are often forgotten.\n\n## What could make it more expensive?\n\nAn honest answer names one or two things, and says that you will be asked first.\n\n## Who does the work?\n\nIt is good to know a name and a phone number.\n\n## When will it be ready?\n\nA date is better than "soon".\n\n## What happens if something is not right?\n\nAsk how long you can come back with a problem, and get the answer in writing.\n\nYou can see how we answer them on our page about the [first visit](/services/first-visit-and-advice).' },
    { title: 'How to prepare for our visit', author: '', image: { file: 'plan.svg', alt: 'Calendar with marked days' }, summary: 'Ten minutes of preparation save time and money. Here is a short list for the day before.',
      body: 'You do not have to tidy up for us. These small things help more.\n\n## The day before\n\n- Write down when the problem appears\n- Take a photo if it comes and goes\n- Look for old papers, bills or model numbers\n\n## On the day\n\nMake sure that we can reach the place and that someone who can decide is at home or can be called.\n\n## Afterwards\n\nWrite the date on your calendar. It helps to know later when something was last done. With a [regular plan](/services/regular-service-plan) we do this for you.' },
  ],
  testimonials: [
    { person: 'Sample customer', about: 'First visit, March', quote: 'This is an example. Replace it with the real words of a customer, and ask for their permission first.' },
    { person: 'Sample customer', about: 'Regular plan', quote: 'Short and specific quotes work best: what the problem was, and how it was solved.' },
  ],
  faqs: [
    { question: 'Where do you work?', order: 1, answer: 'This is an example answer. Name your town and the places around it that you serve.' },
    { question: 'How quickly can you come?', order: 2, answer: 'This is an example answer. Say how long people normally wait, and what you do when it is urgent.' },
    { question: 'How do I pay?', order: 3, answer: 'This is an example answer. Write which payment methods you accept, and when the money is due.' },
    { question: 'What if something is not right afterwards?', order: 4, answer: 'This is an example answer. Write what you repair free of charge, and for how long.' },
  ],
  pages: [
    { title: 'About us', slug: 'about', seoTitle: 'Who we are and how we work', image: { file: 'shopfront.svg', alt: 'Small shop with a striped awning, a green door and plants' }, summary: 'A small local business. You always talk to the people who do the work.',
      body: 'This is an example text. Tell your own story here: who started the business, when, and why.\n\n## How we work\n\nYou tell us what you need. We answer with a clear suggestion and a price, and you decide without pressure.\n\n## What you can expect\n\n- A price in writing before we start\n- One person to call\n- An honest answer when something does not make sense' },
    { title: 'Service for offices and shops', inMenu: false, enquiryForm: true, summary: 'Regular help for small companies: one contact person, fixed days and one bill each month.',
      body: 'This is an example page. Owners can add pages like this in the admin, without any code.\n\n## How it starts\n\nWe visit you once and make a list together. After that you get one price for each month.\n\n## What we need from you\n\n- Your opening hours\n- One contact person who can decide\n- A place to park nearby\n\nHave a look at our [services](/services) for ideas. Any of them can be planned for a company.' },
  ],
};
