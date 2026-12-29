// Example content, so a new site is never empty. The owner replaces or removes it in the admin.
// Products, prices and places here are invented.
export default {
  products: [
    { title: 'Cotton saree with a woven border', group: 'Clothes', order: 1, featured: true, price: 2400, sizes: 'One size, 5.5 metres', colours: 'Orange, wine red, green, blue, pink', material: 'Cotton', madeIn: 'Add the place', image: { file: 'saree.svg', alt: 'Stack of folded sarees in five colours' }, gallery: [],
      summary: 'Light enough for a full day and firm enough to keep its folds. Five colours with a contrasting border.',
      body: 'This is an example text. Describe how the fabric feels and when you would wear it. Customers cannot touch it on a screen, so your words have to help.\n\nA blouse piece is included. If you want it stitched, we can name you two tailors nearby.',
      care: ['First wash alone, in cold water', 'Dry in the shade', 'Iron while it is still a little damp'] },
    { title: 'Everyday kurta', group: 'Clothes', order: 2, featured: true, price: 1200, sizes: 'S, M, L, XL', colours: 'Cream with yellow', material: 'Cotton', madeIn: 'Add the place', image: { file: 'kurta.svg', alt: 'Cream kurta with a yellow placket on a hanger' }, gallery: [],
      summary: 'A straight cut with room to move. Looks right in the office and still feels like a day off.',
      body: 'This is an example text. Say how it fits: many customers want to know if they should take one size more.\n\nThe fabric becomes softer with every wash. The buttons are made of wood, and one spare button is sewn inside.',
      care: ['Wash at 30 degrees', 'Do not bleach'] },
    { title: 'Woven shoulder bag', group: 'Bags', order: 3, featured: true, price: 1850, sizes: '38 by 30 centimetres', colours: 'Orange with yellow and green', material: 'Cotton with leather handles', madeIn: 'Add the place', image: { file: 'bag.svg', alt: 'Orange bag with a yellow and green pattern' }, gallery: [],
      summary: 'Fits a laptop, a bottle and a book. With one inner pocket for the things you always search for.',
      body: 'This is an example text. Tell people who makes the product, if you know it, and never invent it.\n\nThe pattern is woven, not printed, so it does not fade. Every piece is a little different.',
      care: ['Clean with a damp cloth', 'Let it dry open'] },
    { title: 'Hand-painted bowl and vase', group: 'Home', order: 4, price: 950, sizes: 'Bowl 18, vase 24 centimetres', colours: 'Cream, blue and yellow', material: 'Glazed clay', madeIn: 'Add the place', image: { file: 'pottery.svg', alt: 'Blue vase with flowers, cream bowl and a green cup' }, gallery: [],
      summary: 'Two pieces that belong together. The bowl is safe for food, the vase keeps water.',
      body: 'This is an example text. For things that touch food, say clearly if the glaze is safe, and ask your supplier for proof.\n\nSmall drops and lines come from the brush. They are not a mistake.',
      care: ['Wash by hand', 'Not for the microwave'] },
    { title: 'Cushion covers, set of three', group: 'Home', order: 5, price: 780, sizes: '40 by 40 centimetres', colours: 'Orange, yellow, pink', material: 'Cotton', madeIn: 'Add the place', image: { file: 'cushions.svg', alt: 'Green sofa with three colourful cushions' }, gallery: [],
      summary: 'Three patterns that go together, with a hidden zip. A quick way to change a room.',
      body: 'This is an example text. The covers are sold without filling. We keep fillings in the right size for those who need them.\n\nGoes well with our [bowl and vase](/products/hand-painted-bowl-and-vase).',
      care: ['Wash at 30 degrees, inside out', 'Close the zip first'] },
  ],
  blog: [
    { title: 'How to wash cotton so the colours stay', author: '', image: { file: 'saree.svg', alt: 'Folded fabrics in many colours' }, summary: 'Cold water, shade and a little patience. What we tell every customer at the counter.',
      body: 'Strong colours lose a little at the beginning. That is normal and stops after a few washes.\n\n## The first wash\n\nAlone, in cold water, for a few minutes only. A handful of salt does not hurt, but it is not magic either.\n\n## After that\n\n- Turn it inside out\n- Use a mild soap, and less than you think\n- Do not leave it lying wet\n\n## Drying\n\nAlways in the shade. The sun is stronger than any soap.\n\nCare notes for each piece are on its page under [products](/products).' },
    { title: 'Buying a gift when you do not know the size', author: '', image: { file: 'inside.svg', alt: 'Shop with clothes on a rail and full shelves' }, summary: 'Five ideas that always fit, and what we need to know so that we can help you.',
      body: 'Clothes are a risky gift. These ideas are safer.\n\n## Always the right size\n\n- A saree or a scarf\n- A bag\n- Something for the table\n- Cushion covers\n- A voucher, nicely packed\n\n## What helps us to help you\n\nTell us the age, a favourite colour and one thing the person would never wear. The last one is the most useful.\n\n## If it is not right\n\nKeep the bill. Our rules for exchange are under [questions](/faq).' },
  ],
  testimonials: [
    { person: 'Sample customer', about: 'Gift for a wedding', quote: 'This is an example. Replace it with the real words of a customer, and ask for their permission first.' },
    { person: 'Sample customer', about: 'Kurta, size L', quote: 'Short and specific quotes work best: what they were looking for, and how you helped.' },
  ],
  faqs: [
    { question: 'Can I order online?', order: 1, answer: 'Not directly on this website. Send us a message about a product. We answer with a photo, keep it for you, and tell you how you can get it.' },
    { question: 'Do you send things to other cities?', order: 2, answer: 'This is an example answer. Write where you send to, how long it takes and what it costs.' },
    { question: 'Can I exchange something?', order: 3, answer: 'This is an example answer. Write how many days people have, and what they need to bring.' },
    { question: 'How can I pay?', order: 4, answer: 'This is an example answer. Write which payment methods you accept in the shop and for orders by message.' },
  ],
  pages: [
    { title: 'About us', slug: 'about', seoTitle: 'Our shop and how we choose', image: { file: 'inside.svg', alt: 'Shop with colourful clothes on a rail and shelves' }, summary: 'A small shop with things that we would also buy ourselves.',
      body: 'This is an example text. Tell your own story here: how the shop began, and what makes you say yes to a product.\n\n## How we choose\n\nWe touch everything before we buy it. If a seam does not hold, it does not come into the shop.\n\n## Come and look\n\nWrite where the shop is, where to park, and at what time it is quiet.' },
    { title: 'Orders for weddings and offices', enquiryForm: true, summary: 'Gifts and fabrics in larger numbers, with one price, one date and one person who takes care of it.',
      body: 'This is an example page. Owners can add pages like this in the admin, without any code.\n\n## How early?\n\nFour weeks before is good. For the wedding season, better eight.\n\n## What we need from you\n\n- The number of pieces\n- A budget per piece\n- The date when they have to be there\n- Colours, if you have a theme\n\nLook through our [products](/products) for ideas. We can also pack each piece as a gift.' },
  ],
};
