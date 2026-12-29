---
name: design-site
description: Redesign the public website or adapt it to a new business (colours, fonts, layout, texts). Use when the user wants the site to look different or describes their business for the first time.
---

# Design the site

If the user has a Figma file, a screenshot or a website as a model, use the design-from-reference playbook together with this one.

1. Read `DESIGN.md` first: it is the design you build. If it says "default" and the user wants their own look, follow `choose-design` before you go on. Then read `AGENTS.md`, `site.config.js`, `site/site.css` and `app/(site)/page.jsx`. Start `npm run dev` and look at the site.
2. Ask only for what you cannot guess, in one message: what the business does and where, who the customers are, what visitors should do (call, WhatsApp, send an enquiry), and any logo, colours, pictures or websites they like.
3. Start from the example that is closest to the business, before you change anything else: `npm run example` shows the list, `npm run example -- restaurant` uses one. Then change:
   - `business`, `nav`, `enquiry` and `words` in `site.config.js`
   - the content kinds in `content/` (see the add-content-type playbook) and `content/samples.js`
   - `site/pages.js`, when you add a fixed page
4. Turn `DESIGN.md` into pages: change `site/site.css` and the components in `site/` so that layout and details fit it. Take ideas from the real world of the business, such as its materials, tools, place or signs, not from a generic template. New colours, fonts or corners go through `choose-design`, never straight into a page.
5. New fonts: put `.woff2` files with an open licence in `site/fonts` and declare them in `site/fonts.css`. Do not load fonts from another website; it is slower and shares visitor data.
6. Run `npm run look -- http://localhost:3000` for the home page and one inner page, and open the pictures in `look/`. Fix sideways scrolling, clipped text and weak contrast.
7. Run `npm run check`. A redesign is not finished while it reports problems.

On this computer, examples that the owner has not edited are replaced when an entry in `content/samples.js` is renamed or removed. To see other changes, remove the examples in the admin and add them again. On a live website nothing is replaced by itself.
