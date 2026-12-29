# Build your website with AI

You describe, the AI builds. This page shows how to begin, what to write, and what happens behind the scenes.

## Open the project in an AI program

| Program | How |
|---|---|
| **Claude app** (easiest) | Install it from [claude.com/download](https://claude.com/download). Open the **Code** tab, choose **Local**, then **Open folder**, and select this folder. Needs a paid plan |
| **Claude Code in the menu** | Start the project and choose **3. Design it with AI** |
| **Codex, Cursor and others** | Open this folder. If the program does not find the rules by itself, write: "Read AGENTS.md first" |

Keep the website running while you work (the start file does this). Changes appear in your browser after a moment.

## The way from idea to website

```text
 You: "I need a website for my clinic"
   │
   ▼
 1. Questions     what you do, for whom, what visitors should do
 2. Plan          pages, content, look. Nothing is built before you say yes
    Design        optional: upload your brand, answer questions, choose your design
 3. Build         the AI changes the design. Login, database and SEO stay protected
 4. Look          it takes pictures on a computer and a phone, and corrects itself
 5. Check         rules, build, test run. "Ready for visitors", or the exact problem
 6. Review        a second AI looks at the site like a customer (Claude Code)
   │
   ▼
 You: "Put my website online"  →  you sign in and say yes  →  online
```

## Prompts to copy

**Start from an example (optional)**
> Use the restaurant example for my café.

There are ten: general, restaurant, shop, clinic, pharmacy, coaching, salon, gym, homestay and travel. Do this at the beginning, because it replaces the content files. A copy of the old ones is kept.

**Begin**
> I am not a programmer. Help me build my website, step by step.

**Your own design (optional)**
> Help me design my website with my brand.

> I have no logo. I want it calm and green, and not too modern. Show me three designs.

A page opens where you upload your logo, photos or brand guide and answer a few questions. The AI makes designs from them and shows them side by side. Your website changes only after you say yes. The choice is written to `DESIGN.md`, which every AI helper follows from then on. If you skip this, the default design stays.

**From a website you like**
> Study https://example.com. I like the large photos and the calm colours. Use it as a direction for my bakery, with our own colours, texts and logo.

**From your own old website**
> This is my own website: https://example.com. Take over the texts and structure, and give it a fresh design.

**From Figma**
> Build the home page from this Figma frame: *(link)*. Keep my content from the admin.

The AI helps you connect Figma once. Without the connection, export the frames as PNG, put them into the `look` folder, and write: "Build it like the pictures in the look folder."

**Change something**
> The top of the home page is too crowded on my phone. Make it calmer.

> Add a page about our doctors. I want to add and remove doctors myself in the admin.

> Undo the last change.

**Before going online**
> Check the website like a strict customer and fix what you find.

> Put my website online.

## Good to know

- **Say what you want to reach**, not how to do it: "People should find the price quickly" is better than "make a table".
- **Give real things**: your photos, prices, opening hours, real reviews. The AI is told not to invent any.
- **One wish at a time** gives better results than ten at once.
- **Another company's website is a direction, not a source.** Its logo, texts, photos and code belong to them. An exact copy can bring you legal trouble and confuses customers.
- **Texts, prices and photos do not need AI.** Change them in the admin.
- **Content you typed on your own computer** does not go online with the design. Download a backup here (Admin > Backup) and restore it on the new website. This replaces what is there.

## What protects your website

| Risk | Protection |
|---|---|
| AI breaks the login or loses pictures | These parts are in `core/`. The rules forbid changes there, and Claude Code asks you first |
| A page that Google cannot read, or unsafe code | `npm run check` finds typical mistakes and stops the deploy |
| Passwords reach the AI | Claude Code may not open the files with codes. You type passwords only into your hosting or your own website |
| The wrong website is replaced | The deploy command only accepts an OpenSignboard website or creates a new one, and asks you first |
| A change you regret | Say "undo that". This needs the history that the start file offers |

These protections catch many mistakes, not all. Read what the AI asks before you say yes.

## For the curious: the files

- `AGENTS.md`: the rules every AI program should read
- `DESIGN.md`: the design you chose, for people and AI programs
- `brand/`: your files and answers, and the designs made from them
- `.claude/skills/`: playbooks, for example `build-my-website`, `design-from-reference`, `add-content-type` and `launch`
- `.claude/agents/site-reviewer.md`: the second opinion
- `.claude/settings.json`: what Claude Code may do alone, must ask, or may never do
