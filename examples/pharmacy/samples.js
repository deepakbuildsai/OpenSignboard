// Example content, so a new site is never empty. The owner replaces or removes it in the admin.
// Services and prices here are invented. Health texts are general: a pharmacist should read them before they go online.
export default {
  services: [
    { title: 'Home delivery of medicines', order: 1, featured: true, price: null, priceNote: '', duration: 'Same day before 5 pm', area: 'Within 5 kilometres', image: { file: 'delivery.svg', alt: 'Person on a scooter with a white box from the pharmacy' }, gallery: [],
      summary: 'Call us, and we bring your order to your door. For medicines on prescription we need to see the prescription.',
      body: 'This is an example. Check the rules for delivery in your state and adjust the text.\n\nHome delivery helps when you are ill, when you care for someone, or when the way to us is difficult. The pharmacist checks every order before it leaves the shop and calls you if something is unclear.',
      steps: [{ title: 'Call us', text: 'Tell us what you need and where you live.' }, { title: 'Show the prescription', text: 'Our delivery person looks at the original when needed.' }, { title: 'We deliver', text: 'With a bill, in a closed bag.' }],
      included: ['Check by the pharmacist', 'Bill with batch and expiry date'], bring: ['The original prescription at the door'] },
    { title: 'Reminder for regular medicines', order: 2, featured: true, price: null, duration: 'Every month', area: 'By phone or message', image: { file: 'counter.svg', alt: 'Pharmacist behind the counter in front of full shelves' }, gallery: [],
      summary: 'For medicines you take every day: we remind you before they run out and keep them ready.',
      body: 'People who take several medicines know the moment when one box is empty on a Sunday. We write down when you need the next one and message you a few days before.\n\nYour doctor decides what you take and how much. If something has changed, tell us and we update the list.',
      steps: [{ title: 'We make a list', text: 'Together at the counter, from your prescription.' }, { title: 'We message you', text: 'Five days before a box runs out.' }, { title: 'You collect it', text: 'Or we bring it with home delivery.' }],
      included: ['Written list of your medicines', 'Reminder by phone or message'], bring: ['Current prescription', 'Boxes you have at home'] },
    { title: 'Blood pressure check', order: 3, featured: true, price: 30, priceNote: 'One measurement', duration: '10 minutes', area: 'At the counter', image: { file: 'pressure.svg', alt: 'Blood pressure monitor with a blue cuff' }, gallery: [],
      summary: 'Sit down for five minutes, then we measure and write the value down for you and your doctor.',
      body: 'One value alone says little. That is why we write down the date and time, so your doctor can see how it develops.\n\nPlease rest for five minutes before, and do not drink coffee or smoke in the half hour before you come. We do not make a diagnosis. If a value worries us, we tell you to see a doctor.',
      steps: [], included: ['Measurement', 'Card with your values'], bring: ['Your card from last time'] },
  ],
  ranges: [
    { title: 'Medicines on prescription', group: 'Medicines', order: 1, featured: true, image: { file: 'counter.svg', alt: 'Shelves full of medicine bottles behind a pharmacist' }, summary: 'We keep what doctors here prescribe most, and order the rest. Please bring the original prescription.' },
    { title: 'First aid', group: 'Medicines', order: 2, featured: true, image: { file: 'firstaid.svg', alt: 'White first-aid box with a green cross' }, summary: 'Bandages, plasters and disinfectant, and help with filling a box for home, car or office.' },
    { title: 'Mother and baby', group: 'Care', order: 3, featured: true, image: { file: 'baby.svg', alt: 'Baby bottles, cream and a ball' }, summary: 'Diapers, creams and feeding bottles. Ask us if something for very small babies is suitable.' },
    { title: 'Skin and body care', group: 'Care', order: 4, summary: 'Sun protection, creams for dry skin and mild soap, also without perfume.' },
    { title: 'Monitors for home', group: 'Devices', order: 5, image: { file: 'pressure.svg', alt: 'Blood pressure monitor' }, summary: 'For blood pressure, blood sugar and temperature. We show you how to use them.' },
    { title: 'Help with walking', group: 'Devices', order: 6, summary: 'Sticks, walkers and supports in several sizes. Wheelchairs can be ordered.' },
  ],
  blog: [
    { title: 'How to store medicines at home', author: '', image: { file: 'firstaid.svg', alt: 'First-aid box on a table' }, summary: 'The bathroom is the worst place. Simple rules for heat, light, children and old boxes.',
      body: 'Medicines are sensitive. Stored badly, they can lose their effect before the date on the box.\n\n## Dry, dark and cool\n\nA closed cupboard in the bedroom is usually better than the bathroom or the kitchen. Some medicines need the fridge. It is written on the box.\n\n## Away from children\n\nHigh up and locked, also the ones in your handbag.\n\n## Keep the box and the leaflet\n\nThey show the name, the strength and the date. Loose strips are easily mixed up.\n\n## Once a year, sort them\n\nTake out what is past its date, and ask at the pharmacy how to get rid of it. Do not flush it down the toilet.\n\nYou can bring your boxes to us, and we look through them together with our [reminder service](/services/reminder-for-regular-medicines).' },
    { title: 'What to ask when you get a new medicine', author: '', image: { file: 'counter.svg', alt: 'Pharmacist at the counter' }, summary: 'Five questions for your doctor or pharmacist. Write the answers on the box.',
      body: 'It is easy to forget half of what was said. These questions help.\n\n- What is it for?\n- How much, how often, and for how long?\n- Before or after food?\n- Does it go together with what I already take?\n- What should I do if I forget one?\n\n## Tell us everything you take\n\nAlso vitamins, herbal products and things from another shop. Some do not go well together.\n\n## Do not stop on your own\n\nIf you do not feel well with a medicine, call your doctor or ask us. This text is general information and does not replace their advice.' },
  ],
  testimonials: [
    { person: 'Sample customer', about: 'Home delivery', quote: 'This is an example. Replace it with the real words of a customer, and ask for their permission first.' },
    { person: 'Sample customer', about: 'At the counter', quote: 'Short quotes about service work best. Do not publish anything about a person’s illness.' },
  ],
  faqs: [
    { question: 'Do I need a prescription?', order: 1, answer: 'For many medicines, yes. Please bring the original. We cannot make exceptions, because it is about your safety and the law.' },
    { question: 'Can you order something that is not here?', order: 2, answer: 'This is an example answer. Say how long an order usually takes, and if people have to pay before.' },
    { question: 'Are you open at night or on Sunday?', order: 3, answer: 'This is an example answer. Write your hours, and which pharmacy or hospital is open when you are closed.' },
    { question: 'Can I return a medicine?', order: 4, answer: 'This is an example answer. Write your rules for returns, and why some medicines cannot be taken back.' },
  ],
  pages: [
    { title: 'About us', slug: 'about', seoTitle: 'Our pharmacy and the people at the counter', image: { file: 'counter.svg', alt: 'Pharmacist behind a white counter with a green cross' }, summary: 'A local pharmacy where you can ask, and get an answer you understand.',
      body: 'This is an example text. Tell your own story here: since when you are in this place, and who works with you.\n\n## Who is at the counter\n\nWrite the name and registration number of the pharmacist, and your licence number, if the rules where you live ask for it.\n\n## How we work\n\nWe check every prescription. If something is not clear, we call the doctor first. If a cheaper product with the same ingredient is possible, we tell you.' },
    { title: 'Supply for clinics and care homes', enquiryForm: true, summary: 'Regular orders for clinics, schools and care homes: one contact person and one monthly bill.',
      body: 'This is an example page. Owners can add pages like this in the admin, without any code.\n\n## How it works\n\nYou send us a list, and we tell you what we can supply and when. After that we deliver on fixed days.\n\n## What we need\n\n- Name and registration of your clinic or home\n- A contact person\n- Your usual quantities each month\n\nLook at [what we stock](/products) for a first idea.' },
  ],
};
