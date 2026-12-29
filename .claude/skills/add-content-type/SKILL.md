---
name: add-content-type
description: Add a new kind of content that the owner manages in the admin, such as menu dishes, doctors, courses, hotels or offers.
---

# Add a kind of content

One file creates the admin screens, checks, page addresses, sitemap entries and SEO review. No database change is needed.

0. Look in `examples/*/types/` first. Dishes, products, courses, teachers, doctors, treatments, rooms, classes, price lists, tours and places exist already. Copy the file that fits, and change it.
1. Ask what the owner knows about each item, and which parts visitors need to decide.
2. Create `content/<name>.js`, using `content/services.js` as the model:

   ```js
   export default {
     name: 'courses',            // lowercase, used in the admin address
     singular: 'Course',
     plural: 'Courses',
     path: '/courses',           // leave out if items are only shown inside other pages
     // single: true,            // all items on the list page only, like the dishes of a menu
     icon: 'book',               // see core/admin/Icon.jsx
     sort: 'order',              // 'newest', 'title' or 'order' (needs a number field called "order")
     intro: 'One sentence shown on the list page.',
     show: {                      // how it looks, see site/items.jsx
       look: 'cards',            // 'cards', 'people', 'boards' or 'prices'
       card: ['fee'],            // facts on a card
       facts: ['fee'],           // facts on the board next to the text
       home: { title: 'Courses you can join now' },   // leave out to hide it on the home page
       ask: 'Ask about this course',
       message: 'I am interested in "{title}".',
     },
     fields: [
       { name: 'title', label: 'Course name', type: 'text', required: true },  // the first field is the title
       { name: 'summary', label: 'Short summary', type: 'textarea', required: true, maxLength: 220 },
       { name: 'fee', label: 'Fee per month', type: 'number', money: true, empty: 'Ask us' },
       { name: 'image', label: 'Main picture', type: 'image' },
       { name: 'body', label: 'About this course', type: 'markdown' },
     ],
     // Structured data for Google. See schema.org for the right type.
     jsonLd: (item, { url, description, business, image, currency }) => ({ '@type': 'Course', name: item.title, description, url, provider: business }),
   };
   ```

   Field types: `text`, `textarea`, `markdown`, `number` (`min`, `max`), `boolean`, `select` (`options`), `date`, `list` (one per line), `items` (repeated groups, with their own `fields` and an `itemLabel`), `image`, `images`, `relation` (`to: 'other-type'`).
   For the look, a field may have `short` (label on cards), `money`, `from` ("From ₹500"), `unit: ['day', 'days']`, `empty` (text without a value) and, for `items`, `numbered: 'Day'`. `show` may also have `groupBy` (a `select` field), `tags`, `others`, `googleTitle` and `googleText`.
   Use the names `summary`, `image` and `body` where they fit: Google descriptions and social previews use them. Add `help` where the owner may hesitate.
3. Add it to the list in `content/index.js`, and add two or three entries to `content/samples.js`.
4. With a `path`, the list and the pages work already, in `app/(site)/[...path]/page.jsx`. Only when one kind needs a different design, create `app/(site)/<path>/page.jsx` and `app/(site)/<path>/[slug]/page.jsx`. These replace the shared ones.
5. Add the list page to `nav` in `site.config.js`.
6. In the admin (`/admin`), add one entry, publish it, and open its page. Then run `npm run seo-check`.

Renaming or removing a type or field later hides the saved data of that field, so ask the user to download a backup first.
