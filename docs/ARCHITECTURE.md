# How it works

```text
 Visitor ──► Next.js app (one Node.js process)
 Owner  ──►   ├─ app/(site)   public pages, made on the server for every visit
              ├─ app/(admin)  /admin and /setup
              ├─ app/api      JSON API ─► core/api.js
              └─ app/media    pictures ◄─ DATA_DIR/media (outside the app folder)
                     │
                     └─ core/db.js ─► MySQL/MariaDB, or SQLite when none is configured
```

## Decisions

- **One app, one deploy.** No separate backend, build server or tokens. Content is read on every visit, so a new entry is live as soon as it is published, without a rebuild.
- **Content types are files, entries are JSON.** `content/services.js` describes the fields, and `show` says how the entries look. All entries share one table (`type`, `slug`, `status`, `data`). A new type or field needs no database change. Lists are kept and sorted in memory (`core/cache.js`) and refreshed after every change, or after 10 seconds when another process made it. This suits hundreds of entries and works for a few thousand, not for a catalogue with tens of thousands.
- **No scheduler needed.** Low-cost hosting has no reliable one. A planned page is simply hidden until its time has come, and the daily copy is made during a visit.
- **`core/` and `site/` are separate.** AI agents and designers change `site/`, `app/(site)`, `content/` and `site.config.js`. Login, uploads and SEO stay in `core/`, so they can be updated without touching a design. The plan is to publish `core/` as an npm package.
- **Examples are data, not pages.** An example in `examples/` has kinds of content, entries, pictures and words, but no page code. All of them use the same pages, `app/(site)/[...path]` and `site/items.jsx`, so a repair reaches every example. `npm run example` copies one into `content/` and `site.config.js`. After that the files belong to the website.
- **Checks fit every business.** `scripts/check.js` tests whatever content types and pages exist. `npm test` tests the kit with the neutral start, and `npm run test:examples` builds a website from every example.
- **Deploys use Hostinger's own tool.** It is pinned to one version and checksum (`scripts/lib/hostinger.js`), and stands outside the website. The script reads what exists before each step, so it can be repeated after a failure.
- **Node.js can live in the folder.** The start files place it in `.tools/`, with a pinned checksum, so nothing on the computer changes.
- **MySQL and SQLite share the same SQL.** The tests run on SQLite, MariaDB and MySQL. Only use SQL that works on all of them.
- **Pictures are made small once, on upload.** Three WebP sizes and one JPG for sharing. Nothing is resized during a visit, which matters on shared hosting.

## Security

- Passwords use scrypt. Sessions are random tokens, stored hashed, in an `HttpOnly` cookie.
- Every route in `adminRoutes` (core/api.js) needs a login, checked in one place. Editors may only use the routes in `EDITOR_ROUTES`; a new route is for owners until it is added there.
- Two-step login uses standard 6-digit codes. Each code and each recovery code works once.
- A lost login is reset with `RESET_CODE`, which only someone with access to the hosting account can set. Without it, the reset is switched off.
- Requests that change something must come from the same website (`Sec-Fetch-Site`, or `Origin` in old browsers).
- `/setup` needs `SETUP_CODE` in production and closes after the first owner is created.
- Uploads are decoded and written again as new pictures. SVG uploads are refused.
- Login and the enquiry form are rate limited in memory, per visitor address. The address comes from `X-Forwarded-For`, which a direct visitor can fake, so there is also a limit for all logins together.
- Backups contain enquiries but no passwords. Automatic copies are readable only by the hosting user.

## SEO

- `pageMetadata` creates the title, description, canonical link and social preview. `htmlLimitedBots` in `next.config.mjs` keeps them in `<head>` for every visitor.
- Renaming a page stores a permanent redirect. Later renames update it, so there are no chains.
- `scripts/seo-check.js` reads the real HTML of every page. The tests use it, so a design change that breaks SEO fails.
