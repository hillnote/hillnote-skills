# Slide decks (`.slides.md`)

A deck is one markdown file whose title ends in `.slides.md`. Slides render on a 1280×720 (16:9) stage. The user sees it in the slide viewer, plays it with **▶ Present** (full screen or a presenter view), and can **Edit** slides in a visual designer — every surface reads and writes this same markdown, so text edits are always safe.

## Anatomy

```markdown
---
type: slides
---

June 2026

~

# Launch Review

What shipped, what we learned

~

Ana Torres

***

## The one-line summary

- Shipped on time
- Retention up

***

> "Best quarter yet."
> — A happy customer
```

- Frontmatter `type: slides` (both `---` and `***` fences parse; write `---`).
- `***` on its own line separates slides (`---` also works; keep whatever the file already uses).
- The first slide is the cover and is styled automatically — leave it unstyled. If it ends with an image, the cover becomes 2/3 text + 1/3 image.
- There is no speaker-notes syntax: anything you write on a slide is shown. Put presenter notes in a separate document if asked.

## Deck theme, slide numbers, footer (frontmatter)

```markdown
---
type: slides
theme: mono
paginate: true
footer: Acme · Q3 review
---
```

| `theme:` | Look |
|---|---|
| *(omit)* | Auto — follows the app's light/dark mode, gradient cover (the default) |
| `light` | Paper — clean white, blue accent |
| `dark` | Midnight — deep navy, sky-blue accent (stays dark when projected) |
| `mono` | Black on white, thin titles, uppercase section labels |
| `sand` | Warm cream, terracotta cover and accents |
| `ink` | Bold — black, heavy titles, yellow accent |

- The theme restyles every slide at once (colours, title weight, cover, charts, diagrams) — to change a deck's look, set `theme:` instead of colouring slides one by one. Leave it out unless the user asks for a look or the content clearly calls for one. `minimal`, `auto` and unknown values all mean the default — don't write them.
- `paginate: true` numbers every slide except the cover; `footer:` adds a small line at the bottom of every slide except the cover.
- Text is slide-sized (titles ≈56px, body ≈22px) and shrinks automatically to fit a dense slide — don't rely on it: **one idea per slide, at most ~6 short bullets**; split long content across slides.
- Tables render with their header row on top; numbered lists keep their numbers.

## The two-pass method (non-negotiable)

**Pass 1 — story.** Call `get_slides_story_guide` and follow it: pick a narrative structure (it offers eight — hero's journey, the mountain, sparklines, in-medias-res, etc.), then write the complete deck. One idea per slide; headlines that tell the story on their own; 3–5 bullets; paragraphs ≤2 sentences; data over claims. Write each slide in the shape of a named layout where one fits, and put its `~layout-<name>` line first (table below): a deck written this way already looks designed. **That line is the only marker of this pass: no other markers, no images, no colours, no `theme:`.**

**Pass 2 — visuals.** After the user approves the story (or asks for a polished deck outright), call `get_slides_visual_guide` with the deck's path and enhance slides **in batches of 3–5** using targeted `replace_content` edits. Check every slide against the named layouts first (keep the lines the story has, fix a slide that does not match its layout's shape, add the line where a slide fits one), then add pictures, charts, diagrams and colour. Preserve every word of the story; you may change how a slide is written so it fits a layout (bold the lead of each point, turn bullets into a numbered list). The server's guides are short summaries; this file is the full grammar.

## Named layouts (reach for these first)

Nine kinds of slide have a designed layout. Put one `~layout-<name>` line at the top of the slide and write the content as ordinary markdown; the layout places it. Most slides of a deck fit one, and a slide that fits looks better as that layout than as the same thing built from `~split` and column colours.

| Layout | For | Content it needs |
|---|---|---|
| `~layout-stats` | 1–4 headline numbers | A title, then one list; each item starts with its number in bold: `- **41%** less battery` |
| `~layout-cards` | 2–6 parallel points | A title, then one list; an item's bold lead is the card's heading: `- **Offline maps** Download a region first`. A numbered list numbers the cards 01, 02, 03 |
| `~layout-steps` | A process or a timeline, 2–6 stages | A title, then one list. Numbered = a process (1, 2, 3 joined by a line). Bullets = a timeline whose bold leads are the dates: `- **2024** Offline maps` |
| `~layout-compare` | 2–4 things side by side: before/after, options, plans | A title, then one `###` heading per column, each followed by a list or a few lines |
| `~layout-agenda` | An agenda, a contents slide, a ranked list: 2–8 rows | A title, then one list; an item's bold lead is the row's name, the rest its detail: `1. **What we shipped** 15 min`. A numbered list numbers the rows |
| `~layout-quote` | Someone's words | A blockquote; the credit is its last line (`> — Maya Chen, trail runner`) or a paragraph after it |
| `~layout-image` | A point made with one picture | A title, a few lines or a short list, and one image. The picture fills the right half of the slide edge to edge; put the image line above the title to have it on the left instead |
| `~layout-section` | The slide that opens a part of the deck | A heading. A short line above it is its label (`Part 2`, or just `02`, drawn large); one or two lines may follow |
| `~layout-statement` | One sentence that carries the slide | A heading (or a single paragraph) and nothing else but short supporting lines |

```markdown
~layout-section

02

# What changed this year

***

~layout-compare

## Before and after the rewrite

### Before

- First sync took four minutes
- Maps needed a connection

### After

- First sync takes 70 seconds
- Maps work offline

***

~layout-steps

## How a route gets to your phone

1. **Plan** Draw the route or import a GPX file.
2. **Sync** Maps and notes download in the background.
3. **Walk** Follow it offline.

***

~layout-quote

> I planned the whole trip on the train and never opened the app again until we were on the ridge.
> — Maya Chen, trail runner

***

~layout-cards
~color-spruce, sand, terracotta

## What's next

1. **Photo journal** Pin photos to the exact point on the trail.
2. **Weather alerts** A warning when the forecast changes.
3. **Group plans** Share a route and see who has it.
```

- **Choosing between the list layouts:** numbers → `stats`; points that stand side by side → `cards`; things that happen in order → `steps`; short names to scan, with a time or a line each → `agenda`.
- One short line directly above the title becomes a small label over it. In `stats`, `cards`, `steps` and `agenda`, a paragraph between the title and the list is an intro line; one after the list is a small footnote.
- **Keep to the shape.** A layout draws only when the slide holds exactly that content. Add a table, a second list, a second image, a fifth stat or a seventh card and the slide is drawn as an ordinary column slide. Split a slide that holds too much.
- Don't mix a layout with `~split`, `~inline`, `~banner`, `~column…` or `~`. `~bg-` and `~text-` still work. Not on the cover.
- **Vary them.** Choose the layout from what the slide says, and don't use one layout for every slide. A slide that needs a table, a chart, a diagram, code or two pictures stays an ordinary slide.
- **`~color-<names>`** (optional, under the layout line) paints the layout. Layouts made of panels take the colours one to a panel, in order (every stat, card, `compare` column or `steps` marker); the others take the first colour for the whole slide (`statement`, `section`, `quote`, `agenda`) or for the text half (`image`). One name paints every panel (`~color-sage`); several, comma-separated, go in order and repeat. Text on a painted panel turns white or black by itself.
  - Names are Hillnote's palette. Deep: `wine`, `rust`, `spruce`, `forest`, `prussian`, `navy`, `aubergine`, `espresso`, `charcoal`. Mid: `terracotta`, `coral`, `marigold`, `saffron`, `fern`, `sage`, `teal`, `pacific`, `steel`, `denim`, `iris`, `grape`, `copper`, `slate`. Soft: `blush`, `peach`, `sand`, `wheat`, `cream`, `tea`, `seafoam`, `powder`, `sky`, `periwinkle`, `lavender`, `lilac`, `platinum`, `pearl`. A hex value works too; a name that is not a colour leaves that panel as the theme draws it.
  - Colour is optional: the plain layout already looks finished. Use it when the user asks or the deck has a colour story; one colour per slide, or two or three that sit well together, reused across the deck. One deep colour on every `section` slide gives a deck a colour of its own.
- An older Hillnote app shows these two lines as plain text. If the user sees `~layout-…` on a slide, they need to update the app.

## Visual grammar (condensed)

Column rule: text blocks (headings, paragraphs, lists, quotes, code, tables, diagrams) stack in one column; **each image/video creates its own column** (text + 2 images = 3 columns). Columns without a width share the remaining space equally.

| Marker | Effect |
|---|---|
| `~` | Vertical spacer — spreads sections top/middle/bottom (great on covers) |
| `~inline` | Next image/video/visualization stays in the current column (below the text) |
| `~split` | Force next text block into a new column |
| `~column1-2/3` | Set column N's width (any column, any fraction) |
| `~banner` | Content above it spans full width; the rest becomes columns |
| `~split-column` | Split the current column into two stacked sub-blocks with independent styles |
| `~bg-1a1a2e` / `~bg-<image-url>` / `~bg-resources/images/…` | Slide background (hex colour, web image or workspace image) |
| `~text-ffffff`, `~text-h1-ffcc00`, `~text-h2-…`, `~text-h3-…`, `~text-body-cccccc` | Slide text colours (all, or one level; body = paragraphs, lists, quotes, table cells) |
| `~bg-column-…` / `~text-column-…` (`~text-column-h1-…`, `~text-column-body-…`) | Same, scoped to the current column |
| `~line-horizontal` / `~line-horizontal-ff0000` | Decorative horizontal separator (a hex colour at the end is optional) |
| `~line-vertical`, `~line-vertical-left`, `~line-vertical-right`, `~line-vertical-left-ff0000` | Decorative vertical line (centred by default; a hex colour at the end is optional) |
| `~bar` `~line` `~pie` `~area` (before a table) | Render the table as a chart — numeric data only; plain tables need no marker |
| `~visualize` (before an `html` fence) | Live sandboxed HTML/SVG/JS; theme-aware via the theme's CSS variables `text-color`, `bg`, `muted`, `border`, `accent` (each written with the usual double-hyphen prefix) |
| ` ```mermaid ` fence | Diagram (flowchart, sequence, gantt, class, state, ER, pie, mindmap) — adapts to light/dark |

Media: `![alt](…)` with an image's web address (e.g. an Unsplash photo cropped to 1280×720), workspace images by relative path (`resources/images/…`), video as `![Title](…)` with a YouTube or Vimeo video's web address, or the shorthand `[youtube:Title](ID)`.

## Taste rules (from the visual guide — they matter)

1. Don't style the cover slide; it's already styled.
2. Custom colours only when a slide genuinely needs contrast/emphasis (e.g. one dark statement slide) — for the whole deck's look, use `theme:`.
3. Never `~split` a single paragraph or one list — only genuinely separate content blocks (and when each block is a heading with a few points, `~layout-compare` draws it better).
4. Not every slide needs decoration; clean text beats clutter.
5. Help the audience *see* the point — prefer one strong visual (image/chart/diagram) over a wall of text or three fillers.

## Editing existing decks

Read the deck first; keep its separator style and its frontmatter (theme, paginate, footer); target one batch of slides per `replace_content` (the existing slide text as `searchText`). After edits, sanity-check: separators intact, no marker before the cover, charts only on numeric tables. When the user asks to see the deck, `show_document` shows it as a deck they can page through.

## Review checklist

Story reads from headlines alone · one idea per slide · ≤6 short bullets · every slide that fits a named layout has one (numbers, parallel points, steps, comparisons, agendas, quotes, section openers, big statements, text with one picture) · chart types fit the data (bar = compare, line = trend, pie = proportion) · markers used sparingly · cover untouched · theme only if asked.
