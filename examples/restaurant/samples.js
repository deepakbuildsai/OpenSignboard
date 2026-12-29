// Example content, so a new site is never empty. The owner replaces or removes it in the admin.
// Dishes and prices here are invented.
export default {
  dishes: [
    { title: 'Tandoori skewers', section: 'Starters', order: 1, featured: true, price: 320, diet: 'With meat', spice: 'Medium hot', image: { file: 'starters.svg', alt: 'Grilled skewers on a wooden board with green chutney' }, summary: 'Chicken, peppers and onion from the clay oven, with mint chutney.' },
    { title: 'Paneer tikka', section: 'Starters', order: 2, price: 280, diet: 'Vegetarian', spice: 'Medium hot', summary: 'Fresh cheese in spiced yoghurt, grilled until the edges are dark.' },
    { title: 'Tomato and coriander soup', section: 'Starters', order: 3, price: 140, diet: 'Vegan', spice: 'Mild', summary: 'Roasted tomatoes, garlic and a little cumin.' },
    { title: 'Coastal prawn curry', section: 'Main dishes', order: 4, featured: true, price: 460, diet: 'With fish', spice: 'Hot', image: { file: 'curry.svg', alt: 'Bowl of orange prawn curry with curry leaves' }, summary: 'Prawns in coconut and red chilli, with curry leaves. Best with plain rice.' },
    { title: 'Masala dosa', section: 'Main dishes', order: 5, featured: true, price: 180, diet: 'Vegan', spice: 'Mild', image: { file: 'dosa.svg', alt: 'Golden folded dosa on a plate with three chutneys' }, summary: 'Crisp rice and lentil pancake filled with potato, with sambar and two chutneys.' },
    { title: 'Black dal, cooked overnight', section: 'Main dishes', order: 6, price: 260, diet: 'Vegetarian', spice: 'Mild', summary: 'Black lentils on a low fire for ten hours, with butter and cream.' },
    { title: 'Seasonal vegetable curry', section: 'Main dishes', order: 7, price: 240, diet: 'Vegan', spice: 'Medium hot', summary: 'Whatever is fresh at the market this morning. Ask us what is in it today.' },
    { title: 'Chicken biryani', section: 'Rice and breads', order: 8, featured: true, price: 340, diet: 'With meat', spice: 'Medium hot', image: { file: 'biryani.svg', alt: 'Copper pan of biryani with chicken, egg and herbs' }, summary: 'Long-grain rice steamed with chicken, saffron and fried onions. Served with raita.' },
    { title: 'Vegetable pulao', section: 'Rice and breads', order: 9, price: 220, diet: 'Vegan', spice: 'Mild', summary: 'Light rice with peas, carrots and whole spices.' },
    { title: 'Butter naan', section: 'Rice and breads', order: 10, price: 60, diet: 'Vegetarian', summary: 'From the clay oven, one piece.' },
    { title: 'Gulab jamun', section: 'Desserts', order: 11, featured: true, price: 120, diet: 'Vegetarian', image: { file: 'sweets.svg', alt: 'Blue bowl with syrup-soaked sweet dumplings' }, summary: 'Warm milk dumplings in cardamom syrup, two pieces.' },
    { title: 'Mango kulfi', section: 'Desserts', order: 12, price: 130, diet: 'Vegetarian', summary: 'Slow-cooked milk ice with real mango, in season from April.' },
    { title: 'Masala chai', section: 'Drinks', order: 13, price: 50, diet: 'Vegetarian', summary: 'Black tea with milk, ginger and cardamom.' },
    { title: 'Fresh lime soda', section: 'Drinks', order: 14, price: 80, diet: 'Vegan', summary: 'Sweet, salted, or half and half.' },
  ],
  blog: [
    { title: 'Why our dal needs ten hours', author: '', image: { file: 'curry.svg', alt: 'Bowl of curry seen from above' }, summary: 'Three ingredients, a low fire and a lot of patience. How the dish works, and how to try it at home.',
      body: 'Black lentils are small and hard. Cooked quickly, they stay grainy. Cooked slowly, they turn soft and thick on their own.\n\n## What we do\n\nThe lentils are soaked in the evening and stay on a very low fire through the night. Tomatoes and butter go in only in the morning.\n\n## At home\n\n- Soak the lentils for eight hours\n- Use the smallest flame and a heavy pot\n- Stir every half hour, and add hot water, not cold\n- Salt at the end\n\nThree hours already give a good result. You will find ours on the [menu](/menu).' },
    { title: 'What is in season this month', author: '', image: { file: 'dosa.svg', alt: 'Dosa with three chutneys' }, summary: 'Our menu changes a little with the market. This is how we choose, and what to ask for.',
      body: 'We go to the market early and buy what looks best. That is why the vegetable curry is different every week.\n\n## How to find out\n\nAsk when you order. We are happy to tell you what came in that morning and what we would eat ourselves.\n\n## Mango time\n\nOur mango kulfi is only made while the fruit is ripe, usually from April to June. In other months we leave it out and do not use canned fruit.\n\nIf you have a wish for a larger table, tell us two days before. See [parties and catering](/parties-and-catering).' },
  ],
  testimonials: [
    { person: 'Sample guest', about: 'Family dinner', quote: 'This is an example. Replace it with the real words of a guest, and ask for their permission first.' },
    { person: 'Sample guest', about: 'Birthday for 20', quote: 'Short and specific quotes work best: what they ate, and what they remember.' },
  ],
  faqs: [
    { question: 'Do I need to book?', order: 1, answer: 'This is an example answer. Say on which days a booking helps, and how long you keep a table.' },
    { question: 'Do you have vegetarian and vegan dishes?', order: 2, answer: 'Yes. They are marked on the [menu](/menu). This is an example answer: say here if you use separate pans, because some guests need to know.' },
    { question: 'I have an allergy. What should I do?', order: 3, answer: 'Tell us before you order, every time. This is an example answer: explain what your kitchen can and cannot promise.' },
    { question: 'Do you deliver?', order: 4, answer: 'This is an example answer. Write your delivery area, your hours and the smallest order.' },
  ],
  pages: [
    { title: 'About us', slug: 'about', seoTitle: 'Our restaurant and the people who cook', image: { file: 'dining.svg', alt: 'Dining room with wooden tables, lamps and evening light' }, summary: 'A family kitchen with a few tables, open for lunch and dinner.',
      body: 'This is an example text. Tell your own story here: who cooks, where the recipes come from, and when you opened.\n\n## How we cook\n\nSpices are roasted and ground here. Most dishes are made after you order, so a full house can mean a little waiting. We tell you honestly how long.\n\n## The place\n\nSay how many seats you have, if there is parking, and if a wheelchair fits through the door.' },
    { title: 'Parties and catering', enquiryForm: true, image: { file: 'biryani.svg', alt: 'Large pan of biryani for sharing' }, summary: 'Birthdays, office lunches and family days, here with us or at your place, from ten people.',
      body: 'This is an example page. Owners can add pages like this in the admin, without any code.\n\n## Here with us\n\nTell us the number of guests and we suggest a menu to share. For larger groups you can have the room for yourselves.\n\n## At your place\n\nWe bring the food hot, with plates if you need them.\n\n## What we need from you\n\n- The date and the number of guests\n- How many eat vegetarian\n- Allergies\n- A budget per person\n\nAlmost everything on our [menu](/menu) can be cooked for a group.' },
  ],
};
