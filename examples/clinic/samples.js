// Example content, so a new site is never empty. The owner replaces or removes it in the admin.
// Doctors, fees and hours here are invented. A doctor should read all health texts before they go online.
export default {
  doctors: [
    { title: 'Dr Sample One', order: 1, seoTitle: 'Dr Sample One, general physician', speciality: 'General medicine', hours: 'Monday to Friday, 9 am to 1 pm', languages: 'English, Hindi', registration: 'Add council and number', image: { file: 'doctor-one.svg', alt: 'Drawing of a doctor with long hair and a stethoscope' },
      summary: 'Example of a doctor’s page. Write what this doctor treats and how they work with patients.',
      body: 'This is an example text. Patients want to know who they will meet. A few honest sentences are enough.\n\n## Training\n\nWrite degrees, places and years. Only what is true and can be shown.\n\n## Good to know\n\nFor example: takes time for older patients, or explains test results by phone in the evening.' },
    { title: 'Dr Sample Two', order: 2, seoTitle: 'Dr Sample Two, doctor for children', speciality: 'Children', hours: 'Tuesday and Thursday, 4 to 8 pm', languages: 'English, Marathi', registration: 'Add council and number', image: { file: 'doctor-two.svg', alt: 'Drawing of a doctor with short hair and a stethoscope' },
      summary: 'Example of a second doctor. A real, friendly photo helps children and parents before the first visit.',
      body: 'This is an example text. For a children’s doctor, say how a first visit goes and what helps a child who is afraid.\n\n## Training\n\nWrite degrees, places and years.\n\n## Good to know\n\nFor example: toys in the waiting room, and a separate entrance for children with a rash or fever.' },
  ],
  treatments: [
    { title: 'General consultation', order: 1, featured: true, duration: '20 minutes', price: 400, priceNote: 'Consultation, second visit within 7 days', doctor: 'Dr Sample One', image: { file: 'checkup.svg', alt: 'Doctor and patient talking at a desk' },
      summary: 'Fever, pain, tiredness or a question that worries you: the first step for almost everything.',
      body: 'This is an example text. A good consultation starts with listening. Tell us when it began, what makes it better or worse, and which medicines you take.\n\nYou leave with a clear plan: what we think it is, what to do now, and when to come back. If a specialist is needed, we write down for them what we have found.',
      steps: [{ title: 'You tell us', text: 'There are no unimportant questions.' }, { title: 'We examine you', text: 'And explain what we are doing.' }, { title: 'We decide together', text: 'You get the plan in writing.' }],
      bring: ['Earlier reports', 'A list of your medicines'] },
    { title: 'Health check for adults', order: 2, featured: true, duration: '45 minutes', price: 1200, priceNote: 'Examination and talk, laboratory extra', doctor: 'Dr Sample One', image: { file: 'lab.svg', alt: 'Microscope and test tubes on a table' },
      summary: 'Blood pressure, weight, heart and lungs, and the blood tests that make sense at your age.',
      body: 'This is an example text. More tests are not always better. We first ask about your family, work and habits, and then choose what is useful for you.\n\nCome in the morning if blood is taken, and ask us before if you should eat breakfast or not.',
      steps: [{ title: 'Questions', text: 'About your health, family and daily life.' }, { title: 'Examination and tests', text: 'Only those that can change what we do.' }, { title: 'Second talk', text: 'We explain every result in plain words.' }],
      bring: ['Reports of the last two years', 'Your glasses'] },
    { title: 'Children’s consultation', order: 3, featured: true, duration: '30 minutes', price: 500, priceNote: 'Consultation', doctor: 'Dr Sample Two', image: { file: 'child.svg', alt: 'Doctor and child with a teddy bear and balloons' },
      summary: 'For babies, children and teenagers: when they are ill, and for regular check-ups as they grow.',
      body: 'This is an example text. Children feel it when parents are tense. Tell your child in simple words what will happen, and bring a favourite toy.\n\nPlease call first if your child has a rash and fever, so that we can bring you in through the side door.\n\nA very sleepy child, trouble with breathing or a seizure is an emergency. Go to a hospital at once.',
      steps: [], bring: ['Vaccination card', 'A toy or book'] },
  ],
  blog: [
    { title: 'How to prepare for a doctor’s visit', author: '', image: { file: 'checkup.svg', alt: 'Doctor and patient at a desk' }, summary: 'Three notes on a piece of paper make the visit better. This is what helps your doctor most.',
      body: 'A visit is short. With a little preparation you get more out of it.\n\n## Write down three things\n\n- What bothers you most, and since when\n- What you have already tried\n- The question you want answered\n\n## Bring your medicines\n\nOr take a photo of the boxes. Do not forget drops, creams and herbal products.\n\n## Say it early\n\nMany people mention the real worry when they are already at the door. Please start with it.\n\n## Ask again\n\nIf you did not understand something, that is our fault, not yours. Ask until it is clear. When you are ready, [ask for an appointment](/contact).' },
    { title: 'When a cold needs a doctor, and when it does not', author: '', image: { file: 'reception.svg', alt: 'Reception desk of a clinic' }, summary: 'Most colds go away on their own. These signs tell you that it is better to come.',
      body: 'This is general information and does not replace an examination.\n\n## Usually no doctor needed\n\nA runny nose, a light cough and a sore throat often last one to two weeks. Rest, drink enough and stay at home if you can.\n\n## Come to us if\n\n- the fever is high or lasts more than three days\n- you feel better and then clearly worse again\n- you are pregnant, old, or have a heart or lung disease\n- a baby is ill\n\n## Go to a hospital at once if\n\nsomeone has trouble breathing, strong chest pain, is confused or cannot be woken.\n\nNot sure? Call us. It is better to ask once too often. You can also book a [general consultation](/treatments/general-consultation).' },
  ],
  testimonials: [
    { person: 'Sample patient', about: 'Service at the reception', quote: 'This is an example. In many places doctors may not advertise with praise from patients, so check the rules first.' },
    { person: 'Sample patient', about: 'Waiting time', quote: 'If you may use quotes, choose ones about service and never about an illness. Always ask for written permission.' },
  ],
  faqs: [
    { question: 'Do I need an appointment?', order: 1, answer: 'This is an example answer. Say when people can come without one, and how long they usually wait.' },
    { question: 'What do I do in an emergency?', order: 2, answer: 'Do not wait for an answer from us. Call an ambulance or go to the nearest hospital with an emergency department.' },
    { question: 'How do I get my test results?', order: 3, answer: 'This is an example answer. Write how long results take, and if you give them by phone or only at a visit.' },
    { question: 'Which insurance do you accept?', order: 4, answer: 'This is an example answer. List the insurers, or explain how patients get a bill that they can hand in.' },
  ],
  pages: [
    { title: 'About us', slug: 'about', seoTitle: 'Our clinic and how we work', image: { file: 'reception.svg', alt: 'Bright reception of a clinic with chairs and plants' }, summary: 'A small clinic where you see the same doctor again.',
      body: 'This is an example text. Tell your own story here: since when the clinic exists, and what is important to you.\n\n## How we work\n\nWe take time, explain what we see and only suggest what is needed.\n\n## Getting here\n\nWrite about parking, the lift and the entrance for wheelchairs. For many patients this is the most useful part of the page.' },
    { title: 'Health checks for companies', enquiryForm: true, summary: 'Check-ups for teams, here or at your office, with results that stay private for each person.',
      body: 'This is an example page. Owners can add pages like this in the admin, without any code.\n\n## How it works\n\nWe agree on the tests and the days. Every employee gets their own time and their own report.\n\n## Private stays private\n\nThe company learns how many people came. It does not learn any results.\n\n## What we need from you\n\n- The number of people\n- A quiet room, if we come to you\n- One contact person\n\nThe content is similar to our [health check for adults](/treatments/health-check-for-adults).' },
  ],
};
