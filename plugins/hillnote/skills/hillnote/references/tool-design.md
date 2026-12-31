# HTML tool design guide

How every Hillnote tool looks and feels. When MCP is connected, `get_html_tool_guide` serves the live version of this guidance (from the shell: `hillnote guide html-tool`): call it first and treat it as authoritative. This file is the fallback for Files mode.

## The context you're designing for

- One `index.html`, everything inline, works offline. It ships straight to the user.
- The same file is seen on a **phone (320–390px wide)**, in **Hillnote's side panel (350–450px)**, inside a document (there the frame is as tall as the tool), and as a full view of a database or sheet.
- Shown as a **Custom view** (`hillnote.context.surface === 'view'`) it fills that view's area. The view tab already names it and the toolbar already filters, searches and sorts: don't repeat filter controls there. The style hides the tool's own name in a view.

## The Hillnote tool style

All tools wear one fixed style, so they look like one family: calm, one colour each, easy on a phone. Hillnote adds the stylesheet, the icons and the drawings to the file when it is saved, for light and dark. **You choose the colour, the content and the drawing. The style decides everything else.** Every save is checked against these rules, and `validation.issues` lists what to fix. A tool with issues is not finished.

### 1. Colour: name one

```html
<html lang="en" data-tone="coffee">
```

That colour fills the whole tool, edge to edge, and its pale partner from the same palette draws on it: the drawing, what is ticked, the main button. Tiles, fields and empty tracks wear a shade in between, and the text is worked out so it is always readable. So nothing needs a box, a line or another colour. A deep colour looks the same in a light and a dark app; a pale one a person picked swaps its two colours in a dark app.

Pick by subject, and pick differently for different tools: the colour is how people tell them apart.

| Colour | Suits |
|---|---|
| `prussian` | money, bills, sharing |
| `graphite` | energy, sport, timers |
| `rust` | travel, home, projects |
| `coffee` | cooking, books |
| `wine` | food, gifts, events |
| `cranberry` | votes, dates, friends |
| `aubergine` | spending, shopping, music |
| `grape` | words, study, ideas |
| `midnight` | focus, sleep, night |
| `denim` | water, weather, sea |
| `cerulean` | work, sales, sign-ups |
| `spruce` | habits, health, plants |
| `black` | teams, plain and serious |

If the user asks for another colour, any colour of the Hillnote palette works (`teal`, `coral`, `sage`, `navy`, `lemon`, `raspberry`…). Its partner is found for you. The user can also change the colour later from the app, so nothing may depend on which one it is.

**Never write a colour of your own**: no hex, `rgb()` or named colours in CSS, `style`, SVG attributes or script. When you have to place one: `var(--mark)` for drawings, `var(--ink)` text, `var(--quiet)` labels, `var(--soft)` empty parts and fields, `var(--raised)` the picked one, `var(--on)` text on `--mark`, `var(--bg)` the background. In a canvas, read them with `getComputedStyle(document.documentElement).getPropertyValue('--mark')` and draw again in `hillnote.onContextChange(draw)`.

### 2. Order: name, answer, drawing, controls

Always these four, top to bottom, in one `<main class="page">`:

1. **Name.** `<header class="head"><h1>Water</h1><span class="quiet">8 a day</span></header>`: the only `h1`, with one short fact beside it or nothing.
2. **Answer.** The one number or word people open the tool for: `<div class="answer"><span class="value">5</span><span class="quiet">glasses today</span></div>`. Use `.value.small` when it is a word or a long number.
3. **Drawing.** One, made only from the tool's own numbers. Never decoration. A tool that shows numbers from a sheet or database always has one: a list of names and numbers alone is what the table already shows.
4. **Controls.** What people do. At most one `.btn.main`, the last child of `.page` (or in a last `.line`, beside a smaller button). The style keeps it at the bottom of the tool, near the thumb, while the page scrolls behind it; in a sheet too. Never pin or place it yourself, and never put it inside a `.split`, a section or a row.

A tool with nothing to count (a checklist, a card deck) skips the answer or the drawing, never the order.

### 3. Not crowded

- Show what is needed at first. Adding, editing, settings and "delete this?" open in a **sheet** (`<dialog>`).
- One screen, one job. Two jobs are two choices in a `.choice`, or two tools.
- No boxes or lines around groups. Space separates them. No shadows, gradients or badges for decoration.
- Few words. No instructions, no subtitles that repeat the name, no footer.
- Three rows of a list say more than thirty: show the latest few, and the rest behind a "Show all" button.

### 4. Drawings

Pick one. Change it with `setAttribute`; it redraws itself.

| Use it for | Write |
|---|---|
| Amounts by day, week or kind | `<hn-bars class="grow" values="42,18,64" labels="Mon,Tue,Today" now="2"></hn-bars>` (`now` = the one that stands out, `max` optional) |
| A run of numbers over time | `<hn-line class="grow" values="3,5,8,6" aria-label="Sign-ups a day"></hn-line>` (`min`, `max` optional) |
| Time or a share of a whole | `<hn-dial class="grow" value="18" of="25"><span class="value">18:00</span></hn-dial>` |
| A few of a small goal | `<hn-beads value="5" of="8"></hn-beads>` |
| How full, or one option of several | `<span class="meter"><i style="width:64%"></i></span>` |
| The last seven days of a habit | `<span class="week"><i class="on"></i><i></i>…</span>` (seven, today last) |
| Equal shares | `<div class="slices"><span><i style="flex:18"></i><i style="flex:100"></i></span>…</div>` |

`.grow` lets the drawing take the space that is left, so a tall or wide page is never half empty. Something else (a map, a board, a game) may be your own SVG or canvas, in the same colours; give it an `aspect-ratio`, so it has a height in a document too.

### 5. Parts

```html
<button class="btn main"><hn-icon name="plus"></hn-icon>Add</button>  <button class="btn">Cancel</button>
<button class="btn square" aria-label="One fewer"><hn-icon name="minus"></hn-icon></button>
<button class="icon" aria-label="Start over"><hn-icon name="rotate-ccw"></hn-icon></button>        <!-- in .head or a row -->

<div class="choice" role="radiogroup" aria-label="Period">                                        <!-- one of a few; also tabs -->
  <label><input type="radio" name="range" value="7" checked>7 days</label>
  <label><input type="radio" name="range" value="30">30 days</label></div>

<label class="field">Amount<input inputmode="decimal" placeholder="0.00"></label>                  <!-- also select, textarea, type=date, type=range -->

<label class="item"><span class="mark"><hn-icon name="moon"></hn-icon></span>
  <span class="name">Quiet at night<span class="quiet">From 10 PM</span></span>
  <input type="checkbox" class="switch" role="switch"></label>                                    <!-- a row; .num for a figure, .done for finished -->

<span class="pill good">Paid</span> <span class="pill warn">Due soon</span> <span class="pill bad">Overdue</span>   <!-- a status always says it in words -->
<p class="note bad">That could not be saved.</p>
<div class="none"><p class="quiet">No trips yet</p><button class="btn main">Add a trip</button></div>              <!-- empty state -->
```

Layout: `.line` (side by side, equal widths; `.fit` keeps its own), `.stack` (one under the other), `.split` (two columns once there is room: answer and drawing first, rows second; `<div class="split grow">` for a view of a table or sheet), `.facts` (two or three smaller numbers, each `<div><span class="quiet">Best day</span><span class="num">41</span></div>`), `.tiles` > `.tile` (a gallery), a plain `<table>` inside `.scroll`, `<details>`, `.text` for long reading, `.end` (pushed to the bottom), `.sr` (for screen readers only). A bare `<button>`, `<input>`, `<select>`, `<textarea>`, `<table>` or `<dialog>` is already styled.

**Sheet:**
```html
<dialog id="sheet"><form method="dialog">
  <div class="head"><h2>Add a trip</h2><button class="icon" aria-label="Close"><hn-icon name="x"></hn-icon></button></div>
  <label class="field">Where to<input name="to"></label>
  <button class="btn main">Save</button></form></dialog>
```
Open it with `sheet.showModal()`. It slides up from the bottom on a phone, sits in the middle on a wide screen, and closes when people tap beside it. Never use `alert()`, `confirm()` or `prompt()`.

**Icons:** `<hn-icon name="…"></hn-icon>`, never emoji or characters such as ✕ ✓ ▶. Names: `plus` `minus` `check` `x` `play` `pause` `rotate-ccw` `copy` `trash` `pencil` `search` `settings` `chevron-left` `chevron-right` `chevron-up` `chevron-down` `arrow-left` `arrow-right` `arrow-up` `arrow-down` `calendar` `clock` `bell` `star` `heart` `house` `user` `users` `map-pin` `phone` `mail` `link` `image` `camera` `file-text` `folder` `book-open` `shopping-cart` `coffee` `utensils` `train-front` `car` `plane` `bike` `footprints` `dumbbell` `bed` `moon` `sun` `cloud` `droplet` `leaf` `flame` `music` `ticket` `game` `gift` `wallet` `briefcase` `graduation-cap` `lightbulb` `flag` `tag` `lock` `download` `upload` `share` `shuffle` `eye` `eye-off` `list` `grid` `info` `alert` `smile` `paw-print` `wrench` `pill`

### 6. Sizes

Set by the style, in two sets. The pointer decides, not the width: Hillnote's side panel on a computer is as narrow as a phone.

| | Answer | Text | Labels | Where you type | Anything you tap |
|---|---|---|---|---|---|
| Finger (phone, tablet) | 44px | 15px | 13px, **nothing smaller** | 16px, so a phone doesn't zoom in | **44px** |
| Mouse (computer) | 32px | 13px | 12px | 13px | 32px |

You write the tool once and it changes by itself, so **don't write sizes**: a px size of your own stays finger-sized on a computer. Where a part of your own needs one, use `var(--tap)` for the height of what is tapped, and `var(--text-size)` and `var(--label-size)` for text. The checks look at the finger sizes. Write only the few lines of CSS this tool alone needs, and in them no resets, fonts, dark-mode rules, shadows, fixed widths over 288px, heights in `vh`, or changes to `html`, `body` and `.page`. Use `repeat(auto-fill,minmax(min(100%,160px),1fr))` for a grid of your own.

**The same page is shown in four places**, and the style fits it to each:

| Where | What happens |
|---|---|
| Phone, side panel | One column, as tall as the screen. A `.grow` drawing takes the room that is left, the main button is at the bottom |
| **Inside a document** (`embed`) | The frame is **as tall as the page**, 720px at most, then it scrolls. Nothing stretches or sits in the middle of empty space, and the main button is right under the last part |
| Full view of a table or sheet | As wide and tall as the window: `.split` becomes two columns, `.grow` fills the height |

A document is where a tool is read among other text, so think of it there: keep it short (the latest few rows, the rest behind "Show all"), never write a height in `vh` or `dvh` (there the window is the page itself, so it would grow by its own height), and give a `.split` two sides of about the same length: a list beside a tall column of tiles leaves a hole. An empty or short tool is then simply a short one.

### 7. Layouts: start from one

Six whole pages. Take the nearest, change its words and numbers, and leave out what the tool doesn't need. What is not here is made from the parts above, in the same order.

**Tracker**: one number that goes up
```html
<main class="page">
  <header class="head"><h1>Water</h1><span class="quiet">8 a day</span></header>
  <div class="answer"><span class="value">5</span><span class="quiet">glasses today</span></div>
  <hn-beads value="5" of="8"></hn-beads>
  <div class="line"><button class="btn square" aria-label="One glass fewer"><hn-icon name="minus"></hn-icon></button><button class="btn main"><hn-icon name="plus"></hn-icon>One glass</button></div>
</main>
```

**List**: things to tick off
```html
<main class="page">
  <header class="head"><h1>Packing</h1><span class="quiet">Rome, 3 nights</span></header>
  <div class="answer"><span class="value">2</span><span class="quiet">left to pack</span></div>
  <span class="meter"><i style="width:50%"></i></span>
  <label class="item"><input type="checkbox"><span class="name">Rain jacket</span></label>
  <label class="item"><input type="checkbox"><span class="name">Charger</span></label>
  <label class="item done"><input type="checkbox" checked><span class="name">Passport</span></label>
  <label class="item done"><input type="checkbox" checked><span class="name">Tickets</span></label>
  <button class="btn main"><hn-icon name="plus"></hn-icon>Add something</button>
</main>
```

**Timer**: time, or one share of a whole
```html
<main class="page">
  <header class="head"><h1>Focus</h1><button class="icon" aria-label="Start over"><hn-icon name="rotate-ccw"></hn-icon></button></header>
  <hn-dial class="grow" value="18" of="25"><span class="value">18:00</span><span class="quiet">of 25 minutes</span></hn-dial>
  <div class="choice" role="radiogroup" aria-label="Minutes"><label><input type="radio" name="min" value="15">15</label><label><input type="radio" name="min" value="25" checked>25</label><label><input type="radio" name="min" value="50">50</label></div>
  <button class="btn main"><hn-icon name="play"></hn-icon>Start</button>
</main>
```

**Calculator**: type something, see the answer
```html
<main class="page">
  <header class="head"><h1>Split a bill</h1></header>
  <div class="answer"><span class="value">$24.60</span><span class="quiet">each</span></div>
  <label class="field">Bill<input inputmode="decimal" value="82.00"></label>
  <label class="field">People<input type="range" min="2" max="12" value="4"></label>
  <div class="choice" role="radiogroup" aria-label="Tip"><label><input type="radio" name="tip" value="0">No tip</label><label><input type="radio" name="tip" value="10">10%</label><label><input type="radio" name="tip" value="20" checked>20%</label></div>
  <button class="btn main"><hn-icon name="copy"></hn-icon>Copy</button>
</main>
```

**Records**: entries from a sheet or database, with their chart
```html
<main class="page">
  <div class="split grow">
    <section class="grow">
      <header class="head"><h1>Spending</h1><span class="quiet">Last 7 days</span></header>
      <div class="answer"><span class="value">$171.25</span></div>
      <hn-bars class="grow" values="18,40,21,15,52,30,24" labels="T,W,T,F,S,S,M" now="6"></hn-bars>
    </section>
    <section>
      <div class="item"><span class="mark"><hn-icon name="utensils"></hn-icon></span><span class="name">Dinner out<span class="quiet">Food</span></span><span class="num">$52.40</span></div>
      <div class="item"><span class="mark"><hn-icon name="train-front"></hn-icon></span><span class="name">Train<span class="quiet">Travel</span></span><span class="num">$36.50</span></div>
      <button class="btn">Show all</button>
    </section>
  </div>
  <button class="btn main"><hn-icon name="plus"></hn-icon>Add spending</button>
</main>
```

**Cards**: one thing at a time
```html
<main class="page">
  <header class="head"><h1>Italian</h1><span class="quiet">3 of 12</span></header>
  <hn-beads value="3" of="12"></hn-beads>
  <div class="answer grow"><span class="value small">la stazione</span><span class="quiet">the station</span></div>
  <div class="line"><button class="btn">Again</button><button class="btn main">I knew it</button></div>
</main>
```

### A complete small tool

```html
<!doctype html>
<html lang="en" data-tone="denim">
<head>
<title>Water</title>
</head>
<body>
<main class="page">
  <header class="head"><h1>Water</h1><span class="quiet">8 a day</span></header>
  <div class="answer" aria-live="polite"><span class="value" id="n">0</span><span class="quiet">glasses today</span></div>
  <hn-beads id="beads" value="0" of="8"></hn-beads>
  <div class="line end">
    <button class="btn square" id="less" aria-label="One glass fewer"><hn-icon name="minus"></hn-icon></button>
    <button class="btn main" id="more"><hn-icon name="plus"></hn-icon>One glass</button>
  </div>
</main>
<script>
const day = new Date().toDateString();
const saved = hillnote.settings.get('today', { day, n: 5 });
let n = saved.day === day ? saved.n : 0;
const $ = (id) => document.getElementById(id);
function draw() { $('n').textContent = n; $('beads').setAttribute('value', n); $('less').disabled = n === 0; }
function set(next) { n = Math.max(0, next); hillnote.settings.set('today', { day, n }); draw(); }
$('more').onclick = () => set(n + 1);
$('less').onclick = () => set(n - 1);
draw();
</script>
</body>
</html>
```

## Data persistence

Tools run in a sandbox: `localStorage`, `sessionStorage`, IndexedDB and cookies **do not persist** — they reset on every reload, and validation flags them (`browser-storage`). Hillnote gives every tool two stores instead.

**Records → a Sheet.** Anything that is a list of entries (expenses, sessions, tasks, logs, history) lives in a Sheet in `documents/Tools/`, where the user can see and edit it and other agents can query it. Declare it when you create the tool: `add_html_tool` with `sheets: [{ name: "Expenses", columns: [{ name: "Item" }, { name: "Amount", type: "number" }, { name: "Date", type: "date" }] }]` — the first column is the row title; types: text, number, checkbox, date, datetime, select, multiselect, status, url, email, location, image (give select/multiselect/status their `options` — they render as colored chips). Write typed values: numbers, `true`/`false`, dates as `"YYYY-MM-DD"`, multiselect as an array of strings; a select/status value not yet in the options is added to them. To use a sheet that already exists, pass just its name (`sheets: [{ name: "CRM" }]`) — the user approves access once. For an existing tool, use `attach_tool_sheet`. Both return each sheet's column ids.

```js
const expenses = await hillnote.sheet('Expenses');
let rows = await expenses.rows();          // [{ id, title, amount, date }] — keys are column ids
await expenses.add({ title: 'Coffee', amount: 3.5, date: '2026-09-22' });
await expenses.update(row.id, { amount: 4 });
await expenses.remove(row.id);
expenses.onChange(async () => { rows = await expenses.rows(); render(); }); // changes made elsewhere
```

`rows({ search, filters: [{ column, operator, value }], sort: { column, direction }, limit })` filters on the host (operators: `equals`, `notEquals`, `contains`, `greaterThan`, `greaterThanOrEqual`, `lessThan`, `lessThanOrEqual`, `isEmpty`, `isNotEmpty`); an unknown column or operator throws rather than returning every row. `limit` defaults to — and caps at — 10,000 rows (no paging; filter instead). Display names also work as row keys. `add` returns the new row ids, `update`/`remove` the number of rows changed; each takes one item/id or an array (up to 1,000 — batch instead of looping). `onChange` fires for changes made elsewhere (the app, agents, sync, another tool), never for this tool's own writes — update local state after a write. Save as values change: writes started while the tool is closing (`beforeunload`/`pagehide`) may not reach Hillnote.

**Small state → `hillnote.settings`.** Preferences, the selected tab, a draft, a counter: `hillnote.settings.get('tab', 'week')` (synchronous, with a fallback), `hillnote.settings.set('tab', 'month')`, `.remove(key)`, `.all()` — JSON values, 64 KB total, saved next to the tool (`tool.settings.json`) and synced with the workspace. Never write that file yourself.

**Built for existing data → `hillnote.data()`.** When the tool is for a database or sheet the user already has (declared `primary: true`, or shown as a Custom view via `add_tool_view`), read it without naming it — and re-render on change, because in a view the toolbar's filters/search/sort change the rows:
```js
await hillnote.ready();                          // fills hillnote.context
const data = await hillnote.data();              // rejects when nothing is linked — catch it, show an empty state
const columns = data.columns();                  // sync; data.kind is 'database' | 'sheet'
let rows = await data.rows();                    // a Custom view's filters/search/sort already applied
data.onChange(async () => { rows = await data.rows(); render(); });
const key = 'layout:' + (hillnote.context.view?.id || 'default'); // per-view settings
```
`data()` is the Custom view's own database/sheet, else the declared source marked `primary`, else the tool's only declared one (`hillnote.database('Cards')` / `hillnote.sheet(…)` reach declared sources by name). In a view the tool's own `rows()` filters narrow the view's further and its `sort` wins; `rows({ ignoreView: true })` reads everything. `columns()` is `[{ id, name, type, options?, optionStyles?, optionStates?, computed? }]` (the title column's id is always `title`) — enough to render any database generically; computed (formula) columns are read-only (writing one throws). Database rows may also carry `_emoji` (the row's icon); keys starting with `_` are ignored when a row goes back into `update()`. To match the database views, colour select/status chips with `optionStyles[value]` (`{ bg, fg }` — the app's own option colours; status columns add `optionStates`: `done` / `archive`). Tools follow the app's light/dark theme on their own (`hillnote.context.theme`; `hillnote.onContextChange(cb)` when it or the view changes).

**Migrating an old tool** that used localStorage: `attach_tool_sheet` (with columns matching the old records), then replace the localStorage load/save with `hillnote.sheet(…)` calls via `replace_in_html_file`.

## Dependencies

- Default: vanilla JS, everything inline, zero dependencies.
- For genuinely heavy needs only (rich charting, markdown rendering, PDF): at most **one** pinned CDN `<script>`, with a visible "this feature needs an internet connection" empty-state when its global is missing.
- **Prefer one self-contained `index.html`.** Sibling files in the tool's folder (`style.css`, `app.js`, JS modules, extra pages) do load — tools are served from their own folder — but each is another file to keep in sync.

## Working in few steps

1. Say in 2–3 bullets which colour, which answer and which drawing. Then build the **complete tool in one `add_html_tool` call**, with its `sheets` if it stores records, its `databases`/`primary` if it's built for existing data (then `add_tool_view` when it should open as a view tab of that data).
2. Every write is checked and returns `validation`. **While `issues` is not empty the tool is not finished**: fix every issue, then look at the new `validation`. The result's `nextStep` says so too. Empty `issues`: done, do not read the file back.
3. Fix issues and make later edits with `replace_in_html_file` using a short, unique `searchText`. Duplicated text → `replaceAll` or `occurrenceIndex`. Not found → use the file sample in the error, or read just a line range.
4. To change the colour, change `data-tone` on `<html>`. The user can also change it in the app, with the palette button on the tool.

## Complex tools

The rules fit a tool with one job. An editor, a planner or timeline, a piano roll, a game, a board with coloured statuses or a chart with several series may break them. Don't squeeze such a tool into the style or leave out what the user asked for; say why on the page:

```html
<html lang="en" data-tone="denim" data-complex="piano roll, 64 small steps in a row">
```

- The colour, the font, dark mode and every part stay; the page takes the full width and lays itself out.
- Everything about looks becomes advice in `validation.notes`. Only what does not work is still in `issues`.
- Break only the rules it needs to. Ordinary buttons, fields and dialogs keep the style's parts. A colour of your own needs a light and a dark value: `light-dark(#b3261e, #ff8a80)`.
- It still opens on a phone: wide areas scroll inside `.scroll`.
- A counter, tracker, list, timer or simple chart is never complex: fix it instead. Tell the user in a few words why this tool has its own layout.

## What is checked

`validation.issues` lists, with line numbers: colours, fonts, shadows or dark-mode rules of your own (`own-colours`, `own-font`, `shadow`, `own-dark-mode`, `changes-style`); text under 13px and fields under 16px (`small-text`, `small-field`); anything to tap under 44px (`small-target`), or a button with none of the style's classes (`bare-button`); numbers from records with no drawing (`no-drawing`); widths a phone can't show (`fixed-width`); heights in `vh` or `dvh`, which have no meaning inside a document (`window-height`); a missing or second name (`no-page`, `no-name`, `two-names`); more than one main button (`two-main-buttons`); characters or emoji used as icons, unknown icon names, controls without a name (`symbol-icon`, `unknown-icon`, `no-label`); names from the older style (`old-part`); `alert()`/`confirm()`/`prompt()` (`browser-box`); `data-complex` without a reason (`no-reason`); and real errors: unbalanced tags, script syntax, browser storage (`browser-storage`). A `style.css` or `app.js` beside the page is checked too, and each issue then names its `file`. `notes` are only suggestions. `open_tool` measures the running tool as well (`lookProblems`): what sticks out, is cut off, too small or hard to read, and a main button that does not stay at the bottom (`button-not-last`).

## Tools made before this style

A read of an older tool shows a `hillnote-baseline v1` placeholder. It keeps its own look when you edit it: leave the look alone unless the user asks for the new one. To move it over, rewrite the page in this style with `data-tone` on `<html>`, and keep what the tool does and where it keeps its data. In the app the user can do this with **Refresh the look**.

## Files-mode caveat

The style is added **when a tool is saved** through MCP, the `hillnote` command or the app. After you write tool files directly to disk, run `hillnote tool check <tool>`: it puts the style in the page and lists what to fix. Without that command, create the tool through MCP or the app instead, so the style applies. Never paste an imitation of the added blocks into the file. (The `hillnote` runtime is different: the app adds it when it shows any tool, but a sheet or database is reachable only if the tool's `tool.meta.json` declares it, or it is the Custom view's own data — see `references/html-tools.md`.)
