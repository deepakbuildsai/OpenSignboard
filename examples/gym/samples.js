// Example content, so a new site is never empty. The owner replaces or removes it in the admin.
// Classes, prices, times and people here are invented.
export default {
  trainers: [
    { title: 'Sample trainer for strength', order: 1, teaches: 'Weights and cycling', languages: 'English, Hindi', image: { file: 'trainer-one.svg', alt: 'Drawing of a trainer with short hair in an orange shirt' }, summary: 'Example text. Write which certificate this person has, and how they help someone on the first day.' },
    { title: 'Sample trainer for yoga', order: 2, teaches: 'Yoga and mobility', languages: 'English, Kannada', image: { file: 'trainer-two.svg', alt: 'Drawing of a trainer with long hair in a blue shirt' }, summary: 'Example text. A real photo and two honest sentences are better than a long list of titles.' },
  ],
  classes: [
    { title: 'Morning yoga', order: 1, featured: true, days: 'Monday, Wednesday, Friday', time: '6.30 am', duration: 60, level: 'For everyone', seats: 14, trainer: 'Sample trainer for yoga', image: { file: 'yoga.svg', alt: 'Person sitting on a yoga mat in front of the rising sun' },
      summary: 'Slow, clear movements and calm breathing before the day begins. You do not have to be flexible.',
      body: 'This is an example text. We begin lying down, move through simple positions and end with five quiet minutes.\n\nEvery position has an easier version. Tell the trainer before the class if something hurts, or if you are pregnant.',
      bring: ['Comfortable clothes', 'A towel', 'An empty stomach: eat two hours before or afterwards'] },
    { title: 'Strength for beginners', order: 2, featured: true, days: 'Tuesday, Thursday', time: '7 pm', duration: 50, level: 'For beginners', seats: 8, trainer: 'Sample trainer for strength', image: { file: 'weights.svg', alt: 'Barbell and small weights on a yellow background' },
      summary: 'Learn the five most important exercises safely, in a group of eight, with light weights.',
      body: 'This is an example text. Most people are not afraid of the weights but of doing something wrong in front of others. Here everyone is new.\n\nAfter eight weeks you can train alone, with a plan that you understand.\n\nIf you have a heart condition or an old injury, please ask your doctor first.',
      bring: ['Flat, clean shoes', 'Water', 'A towel'] },
    { title: 'Indoor cycling', order: 3, featured: true, days: 'Monday, Saturday', time: '6 pm, Saturday 8 am', duration: 45, level: 'For everyone', seats: 12, trainer: 'Sample trainer for strength', image: { file: 'cycle.svg', alt: 'Yellow indoor bike on a green background' },
      summary: 'Forty-five minutes with music. You set the resistance yourself, so everyone can ride together.',
      body: 'This is an example text. We ride hills and flat parts, with short breaks. It is kind to the knees and good for the heart.\n\nCome ten minutes earlier the first time. We adjust the saddle, because this makes the biggest difference.',
      bring: ['Water, more than you think', 'A towel'] },
  ],
  memberships: [
    { title: 'Trial visit', order: 1, featured: true, price: 0, period: 'Once', summary: 'Look around, try one class or the gym, and ask everything.' },
    { title: 'Single visit', order: 2, price: 250, period: 'One day', summary: 'Gym and one class of your choice.' },
    { title: 'One month', order: 3, featured: true, price: 1800, period: '30 days', summary: 'Gym and all classes. It ends by itself.' },
    { title: 'Three months', order: 4, featured: true, price: 4800, period: '90 days', summary: 'Gym, all classes and one talk with a trainer each month.' },
    { title: 'Students', order: 5, price: 1300, period: '30 days', summary: 'Like the monthly plan, on weekdays until 5 pm. Please bring your student card.' },
  ],
  blog: [
    { title: 'Your first week in the gym', author: '', image: { file: 'hall.svg', alt: 'Gym hall with benches and weights' }, summary: 'Three short visits are enough. This plan helps you to come back in the second week.',
      body: 'Most people do too much in the first week and cannot walk in the second. Do less.\n\n## First visit\n\nLook around, walk for ten minutes and let us show you three exercises.\n\n## Second visit, two days later\n\nThe same three exercises with light weights, two rounds. You should feel that you could do more.\n\n## Third visit\n\nAdd one class. A group makes it easier to come again.\n\n## What is normal\n\nTired muscles for one or two days. Pain in a joint is not normal: stop, and tell a trainer.\n\nOur class [strength for beginners](/classes/strength-for-beginners) starts exactly here.' },
    { title: 'Training when you have only 20 minutes', author: '', image: { file: 'weights.svg', alt: 'Weights on a dark floor' }, summary: 'Short and regular is better than long and never. An example for busy weeks.',
      body: 'Nobody needs two hours. If you come twice a week for 20 minutes, a lot will change in three months.\n\n## The plan\n\n- 3 minutes warm-up\n- 5 minutes squats\n- 5 minutes push-ups, against a wall if you like\n- 5 minutes rowing\n- 2 minutes stretching\n\nRest as little as you can, but keep the movements clean.\n\n## Make it easy\n\nPack your bag in the evening. Choose two fixed days. Tell someone about it.\n\nSee our [prices](/membership) for a single visit or a month.' },
  ],
  testimonials: [
    { person: 'Sample member', about: 'Morning yoga', quote: 'This is an example. Replace it with the real words of a member, and ask for their permission first.' },
    { person: 'Sample member', about: 'Strength for beginners', quote: 'Quotes about the people and the mood work best. Do not promise that everyone gets the same result.' },
  ],
  faqs: [
    { question: 'I have not done any sport for years. Can I come?', order: 1, answer: 'Yes. Start with a trial visit and tell us about old injuries. If you have a health problem, please ask your doctor first.' },
    { question: 'Does the membership end by itself?', order: 2, answer: 'This is an example answer. Write clearly how a membership ends. People value this more than a discount.' },
    { question: 'Can I pause when I am ill or travelling?', order: 3, answer: 'This is an example answer. Say from how many days, and what you need from the member.' },
    { question: 'Are there showers and lockers?', order: 4, answer: 'This is an example answer. Say what is there, and if members need their own lock.' },
  ],
  pages: [
    { title: 'About us', slug: 'about', seoTitle: 'Our studio and how we train', image: { file: 'hall.svg', alt: 'Gym hall with three windows, a bench and weights' }, summary: 'A studio where people know each other’s names.',
      body: 'This is an example text. Tell your own story here: who opened the studio, and for whom.\n\n## How we train\n\nFirst the movement, then the weight. Our trainers walk through the room and correct you, also when you have not booked anything.\n\n## What we do not do\n\nWe do not promise that you lose ten kilos in a month, and we do not sell powders.' },
    { title: 'Personal training', enquiryForm: true, summary: 'One trainer, one plan and your own pace: for a start, after a break or with a clear goal.',
      body: 'This is an example page. Owners can add pages like this in the admin, without any code.\n\n## How it starts\n\nWe talk for half an hour: what you want, what your week looks like, what has not worked before.\n\n## After that\n\n- A written plan for eight weeks\n- One or two hours together each week\n- A short check every four weeks\n\n## Before you begin\n\nIf you take medicines or have pain, please speak to your doctor first. You can also start with a [class](/classes).' },
  ],
};
