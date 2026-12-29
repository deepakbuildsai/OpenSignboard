# OpenSignboard

**AI designs your website. OpenSignboard makes it a real business website.**

Tell an AI helper about your business, and it designs the website. Everything that is hard to get right is here already, free and ready to use: a safe login, an admin to change texts, prices and photos, SEO for Google, backups, and one command to go online.

You do not need to know how to code. It starts as a neutral website for any small business, with ten complete examples to begin from: restaurant, shop, clinic, pharmacy, coaching, salon, gym, homestay, travel agency and general services.

> **Version 0.3, early.** The tests pass on SQLite, MariaDB and MySQL. A test site runs on Hostinger, and its content and pictures survived an update. The one-command deploy has updated that site; creating a brand-new site with it has only been tested against a stand-in. The start files for Windows and Mac have not been tried on a real Windows computer or Mac yet. Please report what you find.

## From zero to online

### 1. Start it

Download this project (green **Code** button > **Download ZIP**), unpack it, and open the folder.

| Your computer | Do this |
|---|---|
| **Windows 10 or 11** | Double-click **Start on Windows**. If Windows warns you: **More info > Run anyway** |
| **Mac** | Double-click **Start on Mac**. If macOS blocks it: **System Settings > Privacy & Security > Open Anyway** |
| **Linux** | In a terminal: `bash start-linux.sh` |

It installs what is missing inside this folder, starts your website on your computer, and opens it. The warnings appear because the file comes from the internet and is not signed; you can read what it does in [setup/](setup).

After that you see a menu:

```text
1. Open my website
2. Open the admin, to change texts, prices and pictures
3. Design it with AI
4. Check it for problems
5. Put it on the internet (Hostinger)
6. Upload my brand and design my website (optional)
7. Start from an example: restaurant, shop, clinic, coaching…
8. Quit
```

### 2. Start from an example (optional)

Choose **7** and pick the business that is closest to yours. Your website then has the right pages, admin screens, enquiry questions and example texts, so there is less to change.

| Example | What it brings |
|---|---|
| `general` | Services with prices, steps and what is included. This is how every website starts |
| `restaurant` | Menu in sections with prices, vegetarian and spice marks, parties, table requests |
| `shop` | Products with prices, sizes and materials. Customers ask, call or visit |
| `clinic` | Treatments, doctors with consulting hours, appointment requests |
| `pharmacy` | Services, product ranges, home delivery |
| `coaching` | Courses with times and fees, teachers, trial lessons |
| `salon` | Price list in groups, packages for special days |
| `gym` | Classes, membership prices, trainers |
| `homestay` | Rooms with prices, places nearby |
| `travel` | Tours with day-by-day plans, destinations |

Names, prices and texts in the examples are invented, and the pictures are drawings. Replace them with your own. Your business is not in the list? Stay with `general`, and the AI adds what is missing.

### 3. Design it with AI

Choose **3**, or open the folder in the Claude app, Codex, Cursor or another AI program that can edit files. Then write what you want in your own words:

> I am not a programmer. Help me build my website. I run a dental clinic in Nashik with three doctors. People should call or send a WhatsApp message.

**Colours and style are optional.** Keep the default design, or choose **6**: upload your logo, photos or brand guide, answer a few questions in normal words, and watch your own design take shape. Use it at once, or let the AI design with it. Your website changes only after you say yes. More: [brand/README.md](brand/README.md).

You can also give it a model:

> Make it look like this Figma design: *(link)*
>
> I like the calm style of *(website address)*. Use it as a direction for my clinic.

The AI asks a few questions, shows a plan, builds, looks at its own work on a computer and a phone, and runs the checks. More prompts, and how this works: [docs/AI-GUIDE.md](docs/AI-GUIDE.md).

### 4. Put it online

Get a [Hostinger plan for web apps](https://www.hostinger.com/web-apps-hosting), then choose **5** in the menu. You sign in to Hostinger in your browser and say yes. The rest happens by itself: a new website with a free address, the upload, the settings and the database. At the end you choose your password.

Later changes go online the same way. Your content, pictures and settings stay. GitHub is not needed.

Your own domain, email alerts, and doing it by hand: [docs/HOSTINGER.md](docs/HOSTINGER.md).

### What stays with you

Paying for hosting, a domain and an AI plan. Signing in. Saying yes before anything goes live. And the things only you know: real photos, prices and facts.

## Who it is for

| You are | What you get |
|---|---|
| **A business owner who wants to do it alone** | AI for the design, a menu instead of commands, and an admin in plain words. The website and its data belong to you |
| **A freelancer or small agency** | A finished base for every client. You change the design and hand over an admin the client can use |
| **Building with Claude Code, Codex or another AI agent** | Rules, playbooks and checks, so the AI is free in the design and cannot quietly break login, uploads or SEO |

## What is included

**Design freedom.** AI may change everything visitors see: layout, colours, fonts, pages, animations and new kinds of content. Login, database, uploads and SEO live in `core/`, separate from the design.

**Content.** Pages, services or the kinds your business needs, articles, testimonials and questions. Drafts, planned publishing, the last 20 versions, a picture library, and an enquiries inbox with email alerts and a download for Excel. Changes appear at once, without a new deploy.

**Google.** Full content in the HTML, clean addresses, titles, descriptions, sitemap, structured data, forwarding when a page is renamed, and an SEO check that says what to improve in plain words.

**Safety.** Owner and editor accounts, two-step login, limits against password guessing, daily copies, backup and restore with one file. Pictures are stored where an update cannot delete them. The deploy command refuses to touch a website that is not OpenSignboard.

**Checks.** Before anything goes online, `npm run check` reads the design rules, builds the site, and uses a private copy like an owner and a visitor. It works for every kind of business.

## How big can it get?

It is made for one business on one low-cost server. In our test on two cores of a desktop PC, a site with 100 tours served about 150 pages per second. With 5,000 tours it was about 70 to 95 per second, and memory use grew to 1.2 GB. Shared hosting is slower. Hundreds of pages are comfortable, a few thousand are possible, and tens of thousands need another tool.

## When something else is better

- **WordPress** has thousands of plugins and themes. Choose it if you need one of them, such as a full online shop.
- **A website builder** such as Wix is easier if you never want to see a folder or talk to an AI.
- **[EmDash](https://github.com/emdash-cms/emdash)** is a larger open-source CMS with plugins, made with Cloudflare in mind.

## What it does not do

- It cannot promise a position in Google. Useful texts, real reviews and a Google Business Profile matter as much as the technology.
- No online payment, live booking or shop. Visitors send an enquiry, call or use WhatsApp.
- No plugins and no drag-and-drop page editor. New features are added in code, usually by an AI helper.
- One language per website.
- AI makes mistakes. The checks catch many, not all. Look at your website yourself before customers do.

## For developers

Node.js 22.13 or newer.

```bash
npm install
npm run dev      # http://localhost:3000, admin under /admin
npm run check    # rules, build and a real test run
npm run look -- http://localhost:3000   # pictures and facts of any page
npm run design   # upload brand files, answer questions, get a design
npm run deploy   # Hostinger, first time and updates
npm run launch   # ZIP and settings for another host
```

How it works: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). Help is welcome: [CONTRIBUTING.md](CONTRIBUTING.md).

## Next steps

- [ ] First real business websites, and guides for other hosts
- [ ] A public demo
- [ ] `core/` as an npm package, so a website gets updates with one command
- [ ] Templates for clinics, restaurants and coaching centres
- [ ] More than one language per website
- [ ] A way for AI helpers to write content through the admin, with the owner's approval

## Licence

[MIT](LICENSE). The fonts Yatra One and Mukta are under the SIL Open Font License (`site/fonts`). The example pictures were drawn for this project and are covered by the MIT licence.

Hostinger, WordPress, Wix, Cloudflare, Figma, Claude and Codex are trademarks of their owners. This project is independent and not connected to them.
