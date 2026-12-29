// Example content, so a new site is never empty. The owner replaces or removes it in the admin.
// Services and prices here are invented.
export default {
  prices: [
    { title: 'Haircut and styling', group: 'Hair', order: 1, featured: true, price: 500, duration: '45 minutes', image: { file: 'haircut.svg', alt: 'Scissors and an orange comb' }, summary: 'Wash, cut and blow-dry, with a short talk about what suits you.' },
    { title: 'Haircut for men', group: 'Hair', order: 2, price: 300, duration: '30 minutes', summary: 'Wash, cut and finish. Beard trim on request.' },
    { title: 'Haircut for children', group: 'Hair', order: 3, price: 250, duration: '30 minutes', summary: 'Up to 10 years, without hurry.' },
    { title: 'Oil massage for the head', group: 'Hair', order: 4, price: 400, duration: '30 minutes', summary: 'Warm oil, with a wash afterwards if you like.' },
    { title: 'Colour for the roots', group: 'Colour', order: 5, featured: true, price: 1200, duration: '90 minutes', image: { file: 'colour.svg', alt: 'Bottles of hair colour and a mixing bowl' }, summary: 'Up to two centimetres, with care after colouring. Please come for a skin test two days before.' },
    { title: 'Highlights', group: 'Colour', order: 6, price: 2500, duration: '3 hours', summary: 'Fine or strong, as you like. We show you colours in daylight first.' },
    { title: 'Facial for every skin', group: 'Skin', order: 7, featured: true, price: 900, duration: '60 minutes', image: { file: 'skincare.svg', alt: 'Cream, towels and a white flower' }, summary: 'Cleaning, mask and massage, chosen for your skin that day.' },
    { title: 'Threading for eyebrows', group: 'Skin', order: 8, price: 80, duration: '10 minutes', summary: 'Quick and exact.' },
    { title: 'Manicure', group: 'Hands and feet', order: 9, price: 450, duration: '40 minutes', summary: 'Shape, care and polish.' },
    { title: 'Pedicure', group: 'Hands and feet', order: 10, price: 600, duration: '50 minutes', summary: 'Foot bath, care and polish.' },
    { title: 'Party make-up', group: 'Make-up', order: 11, price: 2000, duration: '75 minutes', summary: 'For evenings and photos, with simple hair styling.' },
  ],
  packages: [
    { title: 'Bridal make-up and hair', order: 1, featured: true, price: 15000, duration: '4 hours on the day', place: 'In our salon or at your place', bookAhead: '2 months', image: { file: 'bridal.svg', alt: 'Bride with a red veil in a golden frame of flowers' }, gallery: [],
      summary: 'A trial before the wedding, and calm hands on the day itself. We plan the hours with you backwards from the ceremony.',
      body: 'This is an example text. A bride should look like herself on her best day. That is why we begin with a trial, in daylight and with your jewellery.\n\nWe write down every product and step, so that the day itself brings no surprises.',
      steps: [{ title: 'First talk', text: 'Bring photos of your dress and of looks that you like, or do not like.' }, { title: 'Trial', text: 'Two to four weeks before. You wear it for a whole evening and tell us how it felt.' }, { title: 'The day', text: 'We come with everything we need and stay until the photos are taken.' }],
      included: ['Trial with make-up and hair', 'Make-up and hair on the day', 'Help with veil and jewellery'], excluded: ['Travel outside the city', 'Make-up for guests, which we offer separately'] },
    { title: 'Care day before a celebration', order: 2, featured: true, price: 3200, duration: '4 hours', place: 'In our salon', bookAhead: '1 week', image: { file: 'skincare.svg', alt: 'Cream, folded towels and a flower' }, gallery: [],
      summary: 'Facial, hands, feet and hair care in one afternoon, best two or three days before the event.',
      body: 'This is an example text. Skin needs a little time to settle after a facial, so do not book this for the last day.\n\nYou can come alone, or with up to three friends. Tell us in advance, and we keep the room for you.',
      steps: [], included: ['Facial', 'Manicure and pedicure', 'Hair mask and blow-dry', 'Tea and something small to eat'], excluded: ['Make-up'] },
  ],
  blog: [
    { title: 'How to keep hair colour fresh for longer', author: '', image: { file: 'colour.svg', alt: 'Bottles of hair colour' }, summary: 'Water and sun take the colour out. Small habits make a difference of two to three weeks.',
      body: 'Every colour fades. How fast depends mostly on the first days.\n\n## The first three days\n\nDo not wash your hair. The colour needs time to settle.\n\n## After that\n\n- Wash with lukewarm water, not hot\n- Use a shampoo for coloured hair\n- Two or three washes a week are enough\n\n## In the sun and in the pool\n\nWear a scarf at noon. Before swimming, wet your hair with fresh water, so it takes in less chlorine.\n\n## When to come back\n\nFor roots, four to six weeks are normal. You will find the prices in our [price list](/prices).' },
    { title: 'Your wedding: when to book what', author: '', image: { file: 'bridal.svg', alt: 'Bride with a red veil' }, summary: 'A simple calendar from two months before to the evening before, so nothing is left for the last day.',
      body: 'Many brides start too late with skin and too early with everything else. This order has worked well.\n\n## Two months before\n\nBook make-up and hair. Popular dates are taken first.\n\n## One month before\n\nTrial, and the last change of hair colour.\n\n## One week before\n\nHaircut, only the ends.\n\n## Two or three days before\n\nFacial, hands and feet. Our [care day](/packages/care-day-before-a-celebration) was made for this.\n\n## The evening before\n\nNo new products. Drink water, eat well and sleep. See what is included in our [bridal package](/packages/bridal-make-up-and-hair).' },
  ],
  testimonials: [
    { person: 'Sample client', about: 'Haircut', quote: 'This is an example. Replace it with the real words of a client, and ask for their permission first.' },
    { person: 'Sample client', about: 'Wedding in December', quote: 'Short and specific quotes work best: what they wished for, and how it turned out.' },
  ],
  faqs: [
    { question: 'Can I come without an appointment?', order: 1, answer: 'This is an example answer. Say on which days it usually works, and when it does not.' },
    { question: 'Why do I need a skin test before colouring?', order: 2, answer: 'Some people react to hair colour, even after years without problems. A small test two days before shows it in time.' },
    { question: 'What if I have to cancel?', order: 3, answer: 'This is an example answer. Write until when it is free, and what happens after that.' },
    { question: 'Which products do you use?', order: 4, answer: 'This is an example answer. Name the brands, and say if you have products without perfume.' },
  ],
  pages: [
    { title: 'About us', slug: 'about', seoTitle: 'Our salon and the people who work here', image: { file: 'chairs.svg', alt: 'Salon with three mirrors and colourful chairs' }, summary: 'A small salon with three chairs, good light and no hurry.',
      body: 'This is an example text. Tell your own story here: who opened the salon, and who takes care of the clients today.\n\n## How we work\n\nWe talk first and cut second. If a wish does not suit your hair, we say so and show you something close to it.\n\n## Clean tools\n\nWrite how you clean combs, scissors and brushes. Many clients want to know and do not dare to ask.' },
    { title: 'Gift vouchers', enquiryForm: true, summary: 'For birthdays, for Mother’s Day or to say thank you: choose an amount or a treatment.',
      body: 'This is an example page. Owners can add pages like this in the admin, without any code.\n\n## How it works\n\nTell us the amount or the treatment and the name. You collect the voucher at the salon or get it by message.\n\n## Good to know\n\nWrite how long the voucher can be used, and if the rest of the amount stays on it.\n\nIdeas are in our [price list](/prices) and under [packages](/packages).' },
  ],
};
