# Rules for AI agents

This is OpenSignboard: a website for a small business, with an admin panel for the owner. The person you are helping may not be a programmer. Use plain words, do the technical work yourself, and say what they have to do by hand.

If the user is new here or does not know where to begin, follow `.claude/skills/build-my-website/SKILL.md`.

The project uses Next.js 16 and React 19. If you are not sure about an API, read `node_modules/next/dist/docs/`.

## Where things are

| Folder | What it is | May you change it? |
|---|---|---|
| `site.config.js` | business type, menu, colours, enquiry questions, and `words`: texts that depend on the business | Yes |
| `DESIGN.md` | the design of this website: colours, fonts, layout, words. Read it before you change how anything looks | Only through `npm run design`, after the user's yes |
| `brand/` | the user's logo, photos and wishes, and the designs to choose from | Yes. Do not delete the user's files |
| `content/` | kinds of content (services, blog…), how they look (`show`) and the example entries | Yes |
| `examples/` | ready example websites: restaurant, shop, clinic, coaching… `npm run example` copies one into `content/` and `site.config.js` | No. Change the copy in `content/` |
| `site/` | header, footer, cards, fonts, `site.css` | Yes, freely |
| `app/(site)/` | the public pages | Yes, freely |
| `core/`, `app/(admin)/`, `app/api/`, `app/media/` | login, admin, database, uploads, SEO, backup | **No**, unless the user asks you to fix or extend the kit itself |

If a design needs something `core/` does not offer, tell the user instead of working around it.

## Rules for every public page

1. Import data and helpers only from `core/site.jsx`: `list`, `entry`, `business`, `Picture`, `Markdown`, `EnquiryForm`, `Breadcrumbs`, `JsonLd`, `EntryJsonLd`, `getType`, `money`, `formatDate`, `whatsappLink`, `telLink`, `menu`, `ownText`, `paginate`, `Pagination`, `pagePath`.
2. Export `generateMetadata` built with `pageMetadata({ title, description, path })`, or `entryMetadata(type, slug)` for one entry. Every title and description must be different.
3. Exactly one `<h1>` per page.
4. Load content in server components. Content fetched in the browser is missing from the first HTML, which hurts SEO. Use `'use client'` only for small interactive parts, never for a whole page.
5. Show pictures with `<Picture>`. Set `priority` only on the large picture at the top. Give `sizes` the real display width.
6. Add new fixed pages to `site/pages.js`, so they appear in the sitemap.
7. Phone, email, address and business name come from `business()`. Never type them into a page. Hide a part when its value is empty.
8. A list that can grow gets pages: `paginate` and `<Pagination>`, as in `app/(site)/blog/page.jsx`.
9. Keep `EnquirySection` or `EnquiryForm` on pages where a visitor may decide to buy.
10. The page must work on a 360 px wide phone and with the keyboard. Text needs a contrast of at least 4.5:1.

## Design rules

- `DESIGN.md` decides. New pages use its colours, fonts, corners, layout ideas and way of writing. Use the variables (`var(--accent)`, `var(--corner)`), never colour codes in a page or in `site.css`.
- If it says "default", the user has not chosen yet. When they start on their website or its look, offer the choice once: keep the default, or make their own from their files and answers (`choose-design`). It is optional, so never hold up other work for it. Never show generic palettes: a design comes from what the user gave you.
- Never change the design without a clear yes to a design they have seen. If a wish does not fit `DESIGN.md`, say so and ask.

## Content rules

- Text the owner may want to change belongs in the admin, not in a page file. Simple pages need no code: the owner writes them in Admin > Pages.
- Never invent reviews, prices, awards, customer numbers or guarantees. Ask the user, or leave the part out.
- Do not generate many near-identical pages that differ only in a city name. Google treats these as spam. One good page per real service or place is better.
- Use only pictures the user owns or has a licence for.

## Data rules

- Never store files inside the project folder in production. Deploys delete them. Uploads go to `DATA_DIR`, and `core/` handles that.
- Never print, commit or ask for the contents of `.env`, passwords or API tokens. Ask the user to type them into their hosting panel.
- Database changes belong in a new function at the end of `migrations` in `core/db.js`. Never edit an old one. A new field in `content/` needs no database change.

## Commands

```bash
npm run dev         # http://localhost:3000, with example content on the first run
npm run build       # production build
npm run look -- http://localhost:3000   # pictures (computer and phone) and facts of any page, saved in look/
npm run example     # lists the example websites. `-- restaurant` uses one. Do this first, before you change content/
npm run design      # opens a page where the user uploads brand files and answers design questions. Waits until they finish
npm run design -- show own-a own-b   # compares designs you made. `-- use own-a` applies one, only after the user's yes
npm run check       # design rules, build, and a real test run. Works for every kind of business
npm run seo-check   # reads every page of the running site and lists SEO problems
npm run doctor      # checks settings; add a web address to check a live site
npm run deploy      # puts the site online at Hostinger, or updates it. Only after the user agrees
npm run launch      # prepares a ZIP and settings, for uploading by hand or for another host
npm test            # tests of the kit itself, with the neutral start. Not for changed sites
npm run test:examples   # builds and checks a website from every example. Only after changes to the kit
```

If `node` is missing or older than 22.13, the start files may have placed one in this folder. Put `.tools/node/bin` (Windows: `.tools\node`) at the front of `PATH`.

Before you say a change is finished: look at the page with `npm run look`, in both sizes, and run `npm run check` until it says "Ready for visitors".

If the project has a local Git history, save a version there before and after a larger change, so the user can say "undo that". Never upload it anywhere, and never rewrite it.

## Playbooks

Step-by-step guides for common jobs. Read the file before you start the job.

- Guide a beginner from idea to finished website: `.claude/skills/build-my-website/SKILL.md`
- Choose colours, fonts and style with the user: `.claude/skills/choose-design/SKILL.md`
- Follow a Figma file, screenshot or another website: `.claude/skills/design-from-reference/SKILL.md`
- Change the design: `.claude/skills/design-site/SKILL.md`
- Add a page: `.claude/skills/add-page/SKILL.md`
- Add a kind of content: `.claude/skills/add-content-type/SKILL.md`
- Improve SEO: `.claude/skills/seo-check/SKILL.md`
- Put the site online or update it: `.claude/skills/launch/SKILL.md`
