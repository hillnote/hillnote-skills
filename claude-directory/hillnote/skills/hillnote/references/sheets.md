# Sheets

A Hillnote sheet is a **folder inside `documents/`** holding a `sheet.json` config plus a single `data.csv` with every row. Unlike a database there are **no per-row documents** — rows are pure data — which is what lets a sheet stay fast at tens of thousands of rows (imported customer lists, transaction exports, survey results). Sheets power the same table, kanban, gallery, calendar, chart, gantt, dashboard, map and Custom (HTML tool) views in the app, always over the full dataset.

**Sheet or database?** Use a **sheet** for large or imported tabular data where rows are just values. Use a **database** when each row needs its own page — notes, checklists, a body document. If the user drops a CSV into Hillnote, it becomes a sheet automatically.

## Tool notes — read this first

- **Tools:** full row CRUD. `find_sheets` → `get_sheet` → `query_sheet_rows` to read; `add_sheet_rows` / `update_sheet_rows` / `delete_sheet_rows` / `create_sheet` to write. To show a sheet to the user in the conversation, use `show_table`. Writes are refused over 10MB of CSV and reads over 25MB — at that size, tell the user to work in the Hillnote app.
- Sheets can be huge. **Never read everything** — filter/search and paginate (default 50 rows per page, max 200).
- A cell can hold a formula: you read its result, and writing over it replaces the formula (*Formulas in cells*, below).

## sheet.json

```json
{
  "name": "Customers",
  "columns": [
    { "id": "title", "name": "Customer", "type": "title" },
    { "id": "email", "name": "Email", "type": "email" },
    { "id": "mrr", "name": "MRR", "type": "number" },
    { "id": "plan", "name": "Plan", "type": "select", "options": ["Free", "Pro"],
      "optionColors": { "Free": "gray", "Pro": "emerald" } },
    { "id": "docs", "name": "Docs", "type": "doclink" }
  ],
  "views": [
    { "id": "default", "name": "Table", "type": "table", "filters": [], "sorts": [] }
  ],
  "defaultView": "default"
}
```

- The **first column is always the title column** (`type: "title"`).
- Views use the same shapes as databases (see `references/databases.md`) and always run over the full dataset.
- A sheet created for an HTML tool also carries `"owner": { "tool": "resources/html/<tool>" }` — leave it in place; it lets that tool use the sheet without an access prompt.

## Column types

| Type | Value you write | Notes |
|---|---|---|
| `title` | string | First column, always |
| `text` / `url` / `email` / `location` / `image` | string | `location`: place name or `lat, lng` |
| `number` | a number (`"1,234"` is accepted) | |
| `checkbox` | `true` / `false` | `yes`/`no`/`1`/`0` accepted |
| `date` / `datetime` | `"YYYY-MM-DD"` / ISO 8601 | ISO only — regional formats degrade filtering |
| `select` / `status` | one option string | `options` get `optionColors` automatically; status options named Done/Complete start "done" |
| `multiselect` | array of strings | A `"a, b"` string is split |
| `doclink` | Hillnote document links (the same form as an existing row's value), comma-separated | Sheet-only; links rows to documents |

`create_sheet` / `add_html_tool` accept loose type names too (`boolean` → checkbox, `tags` → multiselect, `dropdown` → select, `integer` → number …) and store the canonical type. Rows written with `add_sheet_rows` / `update_sheet_rows` / `hillnote.sheet()` are coerced to the column's type, and a select/multiselect/status value that isn't an option yet is added to the column's options (with a colour).

## Formulas in cells

A cell whose text starts with `=` is a formula, as in a spreadsheet. An address counts the sheet as it is stored, not as a view shows it: **row 1 is the heading row** (the first row of data is row 2) and **column A is the first column**.

**Writing one:** set the cell to the text with `add_sheet_rows`, `update_sheet_rows` or the seed rows of `create_sheet`. Title, text, number, date, datetime, url and email cells can hold one. Anywhere else (a checkbox, a select) it is refused and nothing is written.

| To read | Write | |
|---|---|---|
| this row's own cells, by heading | `={Price}*{Qty}` | The same text works in every row and survives rows being added or deleted: use it for a per-row sum |
| cells by address | `=B2*C2`, `=SUM(D2:D40)` | Dollar signs fix a row or column, as in a spreadsheet |
| everything above, in this column | `=SUM(ABOVE)` | A total row |

Functions: `SUM AVERAGE MIN MAX COUNT COUNTA MEDIAN PRODUCT COUNTIF SUMIF AVERAGEIF` · `ROUND ROUNDUP ROUNDDOWN ABS INT FLOOR CEILING MOD POWER SQRT` · `IF IFS AND OR NOT ISBLANK ISNUMBER IFERROR` · `CONCAT LEN UPPER LOWER TRIM LEFT RIGHT MID FIND CONTAINS SUBSTITUTE EXACT FIXED TEXT VALUE` · `TODAY NOW DATE YEAR MONTH DAY HOUR MINUTE WEEKDAY DAYS DATEDIF DATEADD FORMAT_DATE`; `&` joins text. A name that isn't in this list isn't a function here.

**Read the result of the write.** It lists every formula written as `formulas: [{ cell, formula, result }]`, with `formulaCount`, and `formulaErrors` when any went wrong. Two things go wrong:

- `storedAs: "text"` with an `error`: the text isn't a formula (a typo, a function that doesn't exist), so the cell shows the text itself. Correct it and write it again.
- A `result` that is an error code: `#REF!` (an address outside the sheet, or a deleted row), `#CYCLE!` (it reads itself), `#NAME?` (no column under that heading), `#DIV/0!`, `#VALUE!`, `#N/A`, `#ERROR!`.

`add_sheet_rows` also returns `firstRow`, the row number of the first row it added. Before adding, the next row of a sheet with N rows is N + 2.

**Reading:** `query_sheet_rows` returns a formula cell as its **result**, and filters, search and sort use results. `formulas` in the response names those cells on the page with what is written in them; `showFormulas: true` returns the formulas instead of the results. Never write a result back into such a cell: that replaces the formula.

**Deleting rows** rewrites the formulas that stay, so each still reads the cells it read. One that read a deleted row becomes `#REF!`, and the result says how many (`formulasRewritten`, `formulasBroken`).

A **Formula column** (`"type": "formula"` in `sheet.json`: one expression for every row, set in the app) is something else. Its values are worked out, never stored, and its cells can't be written.

Kanban boards work on sheets as on databases; board automation is set up in the Hillnote desktop app, not through these tools.

## Recipes

**Query/report** — `find_sheets(workspace)` → `get_sheet(workspace, sheetPath)` for column ids → `query_sheet_rows(workspace, sheetPath, search?, filters?, sort?, startRow?, maxRows?)`. Filter operators: `equals | notEquals | contains | greaterThan | greaterThanOrEqual | lessThan | lessThanOrEqual | isEmpty | isNotEmpty`. Filters are ANDed; page on `hasMore`/`totalRows`.

**Bulk-add rows** — `add_sheet_rows(workspace, sheetPath, rows)` where each row is an object keyed by **column id** (e.g. `{ "title": "Acme", "mrr": 99 }`); returned `ids` are the new rows' ids. A value may be a formula (`"total": "={Price}*{Qty}"`).

**Update rows** — `update_sheet_rows(workspace, sheetPath, updates, options)` with `updates` keyed by column id and `options.ids` (row ids from a query — preferred) or `options.where: { column, value }` (case-insensitive equality on what the cell shows, updates **every** match).

**Delete rows** — `delete_sheet_rows(workspace, sheetPath, ids, confirm: true)` — blocked without `confirm`; ask the user first. Deletes are permanent (there is no trash). Formulas in the rows that stay keep reading the same cells.

**Create a sheet** — `create_sheet(workspace, name, columns, rows?, folderPath?)` with columns like `[{ "name": "Customer" }, { "name": "MRR", "type": "number" }]` — the first entry becomes the title column; seed `rows` may be keyed by column id or name. Fails if the folder already exists. **For an HTML tool's records, don't call `create_sheet`** — declare the sheet on the tool (next recipe).

**Give an HTML tool a sheet** — tools can't persist in `localStorage` (the sandbox resets it); their records live in a sheet the tool declares. New tool: `add_html_tool(…, sheets: [{ name, columns? }])`; existing tool: `attach_tool_sheet(toolName | toolPath, sheet: { name, columns? })`. With `columns`, a new sheet is created at `documents/Tools/<name>` and owned by the tool; with just a name, an existing sheet (matched on its name or folder name) is connected and the user approves access once (no prompt when the sheet is already owned by that tool). The tool code then uses `await hillnote.sheet('<name>')` → `rows()` / `add()` / `update()` / `remove()` / `onChange()`, keyed by column id (for small saved state, see the `get_html_tool_guide` tool). Rows the tool writes are ordinary sheet rows — query and edit them with the tools above. To show a tool *inside* the sheet as a view tab, use `add_tool_view` (details from the `get_html_tool_guide` tool).

**Turn a user's CSV into a sheet** — small: `create_sheet` with inferred columns + the rows. Large: have the user drop the CSV into Hillnote (imports become sheets automatically, with type inference).

## Gotchas

- Rows returned by the read tools carry `id` — always prefer `options.ids` over `where` for targeted updates.
- Row payload keys must be **column ids**, not display names (the error lists valid ids).
- A `query_sheet_rows` response that hits the size cap needs tighter filters or paging — never retry the same call.
- Sheet edits made through these tools reach the Hillnote app on its next sync, merged row by row; nothing extra to do.
