---
name: add-page
description: Add one fixed page to the public website, such as "Catering" or "Gift vouchers". Use for pages that exist once; for things the owner adds many of, use add-content-type.
---

# Add a page

0. If the page is only a title, text and one picture, no code is needed. Show the user Admin > Pages, where they can also add it to the menu and turn on the enquiry form.
1. Decide if the owner will want to add more of these later. If yes, use the add-content-type playbook instead.
2. Ask for the facts the page needs. Do not invent any.
3. Create `app/(site)/<address>/page.jsx`. Copy the structure of `app/(site)/about/page.jsx`: `generateMetadata`, `Breadcrumbs`, a header with the only `<h1>`, the content, then `EnquirySection`.
4. Write the title the way customers search, for example "Catering for weddings in Pune", in up to 60 characters. Write a description of 70 to 155 characters.
5. Add the address to `sitePages` in `site/pages.js`.
6. Link to the page from the menu (`nav` in `site.config.js`) or from a related page. A page without links is hard to find.
7. Run `npm run seo-check` and look at the page on a narrow screen.
