# Design of this website

- **Design:** Signboard (`brand/designs/signboard.json`)
- **Status:** default. The owner has not chosen a design yet
- **Feeling:** Bright and direct, like the yellow station boards of India.

AI helpers: follow this file for every page. If a wish of the owner does not fit, say so and ask before you change the design.

## Colours

| Use | Name in `theme` | Colour | Where |
|---|---|---|---|
| Highlight | `board` | #ffc400 | Signs, main facts, small marks. With dark text on it |
| Text | `ink` | #17130a | Text, the footer and dark buttons |
| Background | `paper` | #ffffff | The page behind everything |
| Quiet background | `wash` | #eef4f2 | Every second section, to separate it |
| Action | `accent` | #0b5a50 | Links, buttons and the enquiry section. With light text on it |

Use the names (`var(--accent)`), never the codes, so a later change reaches every page. Do not add other colours. Text needs a contrast of at least 4.5:1.

## Type and shape

- **Headings:** Yatra One. **Text:** Mukta. No third font.
- **Corners:** Slightly rounded corners, 4px, the same everywhere (`var(--corner)`).

## Layout

The yellow board with a black frame carries the most important words. Use it once per screen.

## Pictures

Bright daylight, real places, people small in the picture. Only pictures the owner has the rights to.

## Words

Simple, everyday English. Short sentences. Say what it is, what it costs and what to do next. Never invent reviews, prices or numbers.

## Change the design

Run `npm run design`, or tell your AI helper: "Show me other designs." This file is written new when a design is chosen. Notes for this business that must stay belong in `brand/about.md`.
