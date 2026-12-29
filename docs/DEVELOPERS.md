# For developers

You need Node.js 22.13 or newer.

```bash
npm install
npm run dev             # http://localhost:3000, admin under /admin
npm run example         # lists the example websites. `-- restaurant` uses one
npm run design          # upload brand files, answer questions, get a design
npm run check           # rules, build and a real test run
npm run look -- http://localhost:3000   # pictures and facts of any page
npm run seo-check       # reads every page and lists SEO problems
npm run deploy          # Hostinger, first time and updates
npm run launch          # ZIP and settings for another host
npm test                # tests of the kit
npm run test:examples   # builds and checks a website from every example
```

How it works, and why: [ARCHITECTURE.md](ARCHITECTURE.md). Rules for AI agents: [AGENTS.md](../AGENTS.md). Prompts: [AI-GUIDE.md](AI-GUIDE.md).

## What is included

- **Design freedom.** AI may change everything visitors see. Login, database, uploads and SEO live in `core/`, separate from the design.
- **Content.** Kinds of content are small files in `content/`. Each one gets admin screens, page addresses, sitemap entries and SEO checks. Drafts, planned publishing, the last 20 versions and a picture library are included.
- **Enquiries.** An inbox with email alerts and a download for Excel.
- **Google.** Full content in the HTML, clean addresses, titles, descriptions, sitemap, structured data, and forwarding when a page is renamed.
- **Safety.** Owner and editor accounts, two-step login, limits against password guessing, daily copies, and backup and restore with one file. Pictures are stored where an update cannot delete them. The deploy command refuses to touch a website that is not OpenSignboard.
- **Checks.** Before anything goes online, `npm run check` reads the design rules, builds the site, and uses a private copy like an owner and a visitor.

## What was tested

The tests run on SQLite, MariaDB and MySQL. The start files run on clean Windows, Mac and Linux machines at GitHub, without a person clicking through the warnings. A test site runs on Hostinger, and its content and pictures survived an update. Creating a brand-new Hostinger site with the one command has only been tested against a stand-in. Please report what you find.

## How big can it get?

It is made for one business on one low-cost server. In our test on two cores of a desktop PC, a site with 100 tours served about 150 pages per second. With 5,000 tours it was about 70 to 95 per second, and memory use grew to 1.2 GB. Shared hosting is slower. Hundreds of pages are comfortable, a few thousand are possible, and tens of thousands need another tool.

## What it does not do

- No online payment, live booking or shop.
- No plugins and no drag-and-drop page editor. New features are added in code, usually by an AI helper.
- One language per website.

[WordPress](https://wordpress.org) has thousands of plugins and themes. A website builder such as Wix is easier if you never want to see a folder or talk to an AI. [EmDash](https://github.com/emdash-cms/emdash) is a larger open-source CMS with plugins, made with Cloudflare in mind.

## Next steps

- [ ] First real business websites, and guides for other hosts
- [ ] A public demo
- [ ] `core/` as an npm package, so a website gets updates with one command
- [ ] The admin in Hindi and Marathi, and more than one language per website
- [ ] A way for AI helpers to write content through the admin, with the owner's approval
