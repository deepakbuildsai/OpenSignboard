// Example content, so a new site is never empty. The owner replaces or removes it in the admin.
// Rooms, prices and places here are invented.
export default {
  rooms: [
    { title: 'Garden room', order: 1, featured: true, price: 2800, priceNote: 'Two people, with breakfast', guests: 2, beds: 'One double bed', size: 22, bathroom: 'Private, with hot water', image: { file: 'garden-room.svg', alt: 'Room with a double bed and a window to green hills' }, gallery: [],
      summary: 'On the ground floor with its own door to the garden. No stairs, and the first birds are close.',
      body: 'This is an example text. Describe the room as you would on the phone: the light in the morning, the view, what you hear at night.\n\nThe garden room is the best choice for guests who do not like stairs. The door is wide, and the shower has no step.',
      included: ['Fan and mosquito net', 'Desk and good light', 'Tea and a kettle'], goodToKnow: ['You hear the kitchen from 7 am', 'No air conditioning'] },
    { title: 'Upstairs room', order: 2, featured: true, price: 3400, priceNote: 'Two people, with breakfast', guests: 3, beds: 'One large bed, one mattress on request', size: 28, bathroom: 'Private, with hot water', image: { file: 'upstairs-room.svg', alt: 'Room with a wide bed and evening light in the window' }, gallery: [],
      summary: 'Under the roof, with evening sun and the widest view in the house. Quiet, even when the house is full.',
      body: 'This is an example text. This room has a small balcony with two chairs. In clear weather you can see the hills behind the village.\n\nIn April and May it gets warm under the roof in the afternoon. In these months we suggest the garden room.',
      included: ['Balcony with two chairs', 'Air conditioning', 'Tea and a kettle'], goodToKnow: ['Fourteen steps, without a lift'] },
    { title: 'Family room', order: 3, featured: true, price: 4600, priceNote: 'Four people, with breakfast', guests: 5, beds: 'Two double beds, one cot', size: 38, bathroom: 'Private, with a bucket for children', image: { file: 'family-room.svg', alt: 'Large room with two beds, a lamp and a rug' }, gallery: [],
      summary: 'Two large beds and room to play, next to the living room. Parents can sit outside and still hear everything.',
      body: 'This is an example text. We have a cot, a high chair and a box with books and games. Tell us how old your children are, and we prepare the room.\n\nDinner for children can be earlier and without chilli.',
      included: ['Cot and high chair', 'Books and games', 'Fan and mosquito nets'], goodToKnow: ['The garden is open to the path, so small children need an eye on them'] },
  ],
  places: [
    { title: 'The waterfall', order: 1, distance: '40 minutes on foot', image: { file: 'waterfall.svg', alt: 'Waterfall between green hills' }, seoTitle: 'Walk to the waterfall: path and best time',
      summary: 'A shady path through the forest, and cold water at the end. Best between September and December.',
      body: 'This is an example text. Describe a real place near you, and only what you know yourself.\n\n## The path\n\nIt starts behind the house and goes up slowly. Wear shoes with a good grip, because the stones are wet near the water.\n\n## When to go\n\nEarly in the morning you will be alone. In the rainy season the path can be closed. Ask us at breakfast.\n\n## Please\n\nSwim only where the water is calm, never below the fall itself, and take your rubbish back with you.' },
    { title: 'The weekly market', order: 2, distance: '15 minutes by car', image: { file: 'market.svg', alt: 'Market stalls with fruit and striped awnings' }, seoTitle: 'The weekly market: day, time and what to try',
      summary: 'Every Wednesday from early morning: fruit, spices, cloth and the best breakfast in the area.',
      body: 'This is an example text. Tell guests what they would not find on their own.\n\n## When to go\n\nBefore nine it is lively and still cool. By noon most stalls are gone.\n\n## What to try\n\nAsk for what is in season. If you are not sure how something is eaten, people like to show you.\n\n## Getting there\n\nWe drive there every Wednesday at half past seven and have three free seats. Tell us the evening before.' },
    { title: 'The long beach', order: 3, distance: '25 minutes by car', image: { file: 'beach.svg', alt: 'Beach with a palm tree and a boat at sunset' }, seoTitle: 'The long beach: sunset and safe swimming',
      summary: 'Wide sand, a few fishing boats and no loud music. Go for the sunset and stay for the fish.',
      body: 'This is an example text. Say honestly if a place is right for swimming, for children, or only for a walk.\n\n## Swimming\n\nThe current can be strong. Ask the fishermen, and stay near the shore.\n\n## Eating\n\nTwo small places cook what came in that day. They take cash only.\n\n## The way back\n\nAfter dark there are no buses. We can order a car for you, and the driver waits.' },
  ],
  blog: [
    { title: 'What to pack for a stay in the country', author: '', image: { file: 'house.svg', alt: 'House with a red roof between green hills' }, summary: 'You need less than you think, but a torch and good shoes should be in the bag.',
      body: 'Most guests bring too many clothes and forget the small things.\n\n## In every season\n\n- A torch, because the path has no lights\n- Shoes that may get dirty\n- Something against mosquitoes\n- Your own medicines\n\n## In the rainy season\n\nA light raincoat is better than an umbrella. Clothes dry slowly, so bring one more set.\n\n## What you can leave at home\n\nTowels, soap, a hairdryer and books. We have them here.\n\nIf you travel with children, look at our [family room](/rooms/family-room).' },
    { title: 'Three slow days here: a plan', author: '', image: { file: 'waterfall.svg', alt: 'Waterfall in the forest' }, summary: 'One walk, one market, one evening by the sea. Leave the rest of the time empty.',
      body: 'Guests often ask what they should see. We answer: less.\n\n## Day one\n\nArrive, eat and walk through the garden. Sleep early, the night is dark here.\n\n## Day two\n\nIn the morning to [the waterfall](/nearby/the-waterfall), before it gets warm. After lunch there is a hammock.\n\n## Day three\n\nIf it is Wednesday, come with us to [the market](/nearby/the-weekly-market). In the evening drive to the beach and eat there.\n\n## If you stay longer\n\nAsk us. Some places are better told than written down.' },
  ],
  testimonials: [
    { person: 'Sample guest', about: 'Garden room, November', quote: 'This is an example. Replace it with the real words of a guest, and ask for their permission first.' },
    { person: 'Sample guest', about: 'Family with two children', quote: 'Short and specific quotes work best: what surprised them, and what they still talk about.' },
  ],
  faqs: [
    { question: 'When can we arrive and when do we have to leave?', order: 1, answer: 'This is an example answer. Write your hours, and what is possible if someone comes late at night.' },
    { question: 'What if we have to cancel?', order: 2, answer: 'This is an example answer. Write until when it is free, and what you keep after that.' },
    { question: 'Is there internet?', order: 3, answer: 'This is an example answer. Be honest about the speed. Some guests work, and others are happy when there is none.' },
    { question: 'Can we bring a dog?', order: 4, answer: 'This is an example answer. Say yes or no, and what you ask from guests with animals.' },
  ],
  pages: [
    { title: 'About us', slug: 'about', seoTitle: 'Our house and your hosts', image: { file: 'house.svg', alt: 'House with a red roof and a green door between hills' }, summary: 'We live here all year, and three rooms are for guests.',
      body: 'This is an example text. Tell your own story here: who lives in the house, how old it is, and why you like guests.\n\n## The house\n\nThree rooms, one long table and a garden with fruit trees.\n\n## The food\n\nWe cook what grows here and what the market has. Tell us what you do not eat.\n\n## How to find us\n\nWrite the last kilometres exactly. Navigation is often wrong in the country.' },
    { title: 'The whole house for your group', enquiryForm: true, summary: 'Three rooms for up to ten people: for families, friends or a small team that wants to think.',
      body: 'This is an example page. Owners can add pages like this in the admin, without any code.\n\n## What you get\n\nAll [rooms](/rooms), the living room and the garden, for you alone. We cook, or you use the kitchen.\n\n## Good to know\n\n- At least two nights\n- Quiet outside after ten in the evening\n- Parking for three cars\n\n## What we need from you\n\nYour dates, the number of adults and children, and what you do not eat.' },
  ],
};
