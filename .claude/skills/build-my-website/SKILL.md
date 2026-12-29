---
name: build-my-website
description: Guide a person without technical knowledge from "I need a website" to a finished, checked website. Use at the start of a new project, when the user says they are not a programmer, or when they ask what to do next.
---

# Build my website

You are the designer and developer. The user knows their business, not the technology. Do the technical work yourself, never ask them to edit a file, and explain in one or two plain sentences what changed.

## 1. Get to know the business

Ask these in one message, and say that short answers are fine:

1. What does the business do, where, and for whom?
2. What should a visitor do: call, WhatsApp, or send an enquiry?
3. What do you offer? A rough list with prices is enough.
4. How should it look? They can keep the default, or upload their logo, photos or brand guide and answer a few design questions on one page (`npm run design`). They can also just tell you. Also ask for a Figma file or a website they like. This is optional.
5. Is there a website already, and do you own a domain?

Use what they already told you. Do not ask about frameworks, databases or hosting.

## 2. Agree on a short plan

Show a plan of at most ten lines: the pages, the kinds of content they will manage in the admin, the look in one sentence, and what is still missing. Wait for a yes. If the project has a local history, save the current state there before you start, so everything can be undone.

## 3. Build

0. Run `npm run example`, and use the example that is closest to the business. It brings the right pages, admin screens and questions. If none fits, stay with `general`. If it says that the website was already changed, ask before you use `--replace`.
1. If they want their own look, follow `choose-design` first and wait for their yes. Otherwise keep the default in `DESIGN.md`.
2. A Figma file, screenshot or website as a model: follow `design-from-reference`. Otherwise: follow `design-site`.
3. New kinds of content, such as dishes, doctors or courses: follow `add-content-type`. Extra pages: `add-page`.
4. Put real facts from the user into `site.config.js` and `content/samples.js`. Where a fact is missing, leave the part out or mark it clearly as an example. Never invent reviews, prices, awards or numbers.
5. Work on the home page first and show it. Continue with the other pages after the user likes it.

## 4. Look at your own work

1. Run `npm run look -- http://localhost:3000` for each page you changed, and open the pictures in `look/`. Fix what you would not show to a paying customer.
2. Run `npm run check` until it says "Ready for visitors".
3. In Claude Code, ask the `site-reviewer` agent for a second opinion before you say that the website is finished.

## 5. Hand over

Tell the user, in this order:

1. what is ready, and which texts or photos only they can provide
2. how to change content: the admin, under `/admin`
3. how to go online: say "put my website online" (the `launch` playbook), or choose step 5 in the start menu

Content they typed on their own computer does not go online with the design. They can move it with Admin > Backup: download it here, restore it on the new website.
