# Cloud MCP tool reference

Your client has every tool's full parameter schema. This file adds what a schema can't express: the order to call things in, limits, and the guards that refuse a call.

**Every tool takes `workspace`** = a workspace ID from `list_workspaces`. Never guess one, and never pass a workspace's name.

**Counting tools:** Hillnote's connector lists 72, and up to six more (`get_inbox`, comments and channels) when the connection is one of the workspace's assistants. Three of the 72 (`render_document`, `render_moodboard`, `get_asset_urls`) only serve the views that `show_document`, `show_table` and `show_moodboard` open; they're listed, but not for you to call.

**Read-only access:** the user's sign-in allows either read only or read & write. On read only, every write fails with "Write access required". Retrying won't help: the user reconnects Hillnote and allows read & write.

## Documents

- `read_document(workspace, documentId, startLine?, endLine?)`: `documentId` is an ID or path from `read_registry`. The response includes `totalLines`; read big files in ranges. A library section's file opens by path too, but for library questions use `search_library` and `get_library_section`, never a whole volume.
- `add_document(workspace, title, content?, tags?, folder?, emoji?)`: a title ending `.slides.md` makes a deck and `.moodboard.md` a moodboard (for a moodboard, **leave `content` out entirely**; the result gives the `moodboardPath` for the moodboard tools). Creating over an existing document is refused, and the error says to edit it or pick another title: retitle rather than retry.
- `replace_content(workspace, documentId, searchText, replaceText, all?)`: **exact match.** `searchText` must match the document character for character, whitespace and line breaks included, so copy it from a fresh read. `all: true` replaces every occurrence; the default is the first only.
- `insert_content`: prefer `afterLine` (0 = before line 1) over `position: "start" | "end"`. The default appends.
- `delete_content`: give `startLine` and `endLine`, plus the required `expectedContent` (the exact text you expect to delete). Blind deletes by position are refused.
- `move_document(workspace, documentId or documentIds (up to 25), targetFolder?)`: leave out `targetFolder` for the top level. A move that would land on another document's path is skipped with an error for that item, never an overwrite.
- `rename_document` changes the title, the file name and the registry entry. Renaming onto another document's name is refused. For database rows, use the database tools (a row's file name is its title).
- `delete_document`: confirm with the user and check the ID against `read_registry` first. **Deletes are permanent** here, `delete_rows` and `delete_database` included; there is no trash. In apps that support it, Hillnote first asks the user to confirm in a prompt of its own. A result starting "Nothing was deleted" means they declined or closed it: tell them, and don't retry unless they ask.

## People, comments and channels

- `list_collaborators(workspace)`: who can see or edit the workspace: the owner, collaborators and pending invites. For an assistant connection it also lists other people's assistants (`assistants`), with the `mention` that asks each one.
- `get_inbox`, `update_inbox_item`, `list_comments`, `add_comment`, `list_channel_messages`, `post_channel_message`: listed only when the connection is one of the workspace's assistants. How to use them, and what counts as a request to you: `references/assistants.md`.

## Search

`search_documents(query, workspace?, offset?, maxResults?)`: a case-insensitive match over titles, tags and content, across every workspace or one. `maxResults` defaults to 20, up to 100. Title and tag matches are complete; the content search covers the ~150 most recently changed documents and sets `contentSearchPartial` when it stopped there. Narrow the query or name one workspace rather than concluding the note doesn't exist.

## Databases

Reads:
- `find_databases(workspace)`: paths, columns and views. Always first.
- `get_database_config(workspace, databasePath)`: column names for filters, and the current shape before any save.
- `get_database_rows(workspace, databasePath, startRow?, maxRows?)`: in path order, 50 by default, up to 200; returns `totalRows` and `hasMore`.
- `query_database_rows(workspace, databasePath, filter?, sort?, startRow?, maxRows?)`: filters are combined with AND; operators `equals | not_equals | contains | gt | lt | gte | lte` (numbers written as text compare as numbers). It looks at up to 500 rows and sets `partialScan` past that: tighten the filters or page with `get_database_rows`.

Writes: `create_database(workspace, name, columns?, views?, defaultView?, folderPath?)`, `delete_database(workspace, databasePath, confirm)`, `add_rows(workspace, databasePath, rows)`, `update_rows` (by row `ids` or a `where`), `delete_rows`, `add_column`, `update_column`, `delete_column`, `create_view`. Column and view shapes are in `references/databases.md`.

- `save_database_config(workspace, databasePath, config, confirm?)` **replaces the parts it manages** (name, columns, views, default view, description, emoji, and the board's automation defaults). Read with `get_database_config`, change the returned object, then save the whole thing, sending back unchanged everything you didn't mean to change, the board automation fields included (automation is set up in the Hillnote desktop app). Columns must keep `title` and unique ids. A save that would remove existing columns is refused unless `confirm: true` (the error lists them): merge your change into the full column list instead of sending part of it.
- A row's id is its `filePath` from `get_database_rows` or `query_database_rows` (the bare file name works too).
- Each call is one all-or-nothing change. `add_rows` takes up to 500 rows per call; a `where`, or a change to a column, covers up to 1,000 rows. `update_column` also renames a changed id inside views, and `delete_column` removes the column from views' grouping too.
- `create_database` refuses a folder that already exists and holds anything (every document in it would become a row). Pick another name or `folderPath`.

Guards on every write (each error says how to retry):
- Row keys must be **column ids**, not names. Select, status and multi-select values must match the column's options exactly. A bad payload is refused before anything is written.
- `update_rows` and `delete_rows`: a `where` that matches **more than one row** is refused unless you pass `allowMultiple: true`. Prefer `ids` for a single row. An empty `where`, empty `ids`, unknown ids and zero matches are all errors, never a silent nothing.
- **A row's file name is its title.** `add_rows` keeps the title as given (a duplicate gets " 2") and returns each new row's `title` and `filePath` in `addedRows`: address the row by that. A title change must target exactly one row and never overwrites another row.
- `delete_database`, `delete_column` and `clear_moodboard` need `confirm: true`; the error says how many rows or items would be lost. Ask the user before passing it.

## Sheets

Large datasets: one table of rows per sheet, built for tens of thousands of rows. Details in `references/sheets.md`.

- Reads: `find_sheets(workspace)` → `get_sheet(workspace, sheetPath)` (columns and `rowCount`) → `query_sheet_rows(workspace, sheetPath, search?, filters?, sort?, startRow?, maxRows?, showFormulas?)`, 50 by default, up to 200 per page; loop while `hasMore`.
- Filter operators: `equals | notEquals | contains | greaterThan | greaterThanOrEqual | lessThan | lessThanOrEqual | isEmpty | isNotEmpty`. These are **not** the database forms (`gt`, `lt`).
- Writes: `add_sheet_rows(workspace, sheetPath, rows)` with rows keyed by **column id** (the new row ids and `firstRow` come back); `update_sheet_rows(workspace, sheetPath, updates, options)` where `options` holds `ids` (preferred, from a query) or a `where`; `delete_sheet_rows(workspace, sheetPath, ids, confirm: true)`, refused without `confirm`; `create_sheet(workspace, name, columns, rows?, folderPath?)`, where the first column is always the title, refused if the folder exists.
- **Formulas:** a value that starts with `=` writes one, and the result says what it comes to (`formulas`, `formulaErrors`). A cell that holds one reads as its result. Grammar and functions: *Formulas in cells* in `references/sheets.md`.
- Every row returned has a stable `id`: target updates and deletes with it. Sheets can be very large, so always filter or search and page; never read everything.
- Very large sheets are refused here (writes over 10 MB, reads over 25 MB). That scale belongs in the Hillnote app.

## Libraries

A library (📚) holds imported long documents (books, manuals, statutes, reports) as **volumes**, split into one section per outline entry, with page numbers and stable ids. Five read tools and four playbook tools; details and citation forms in `references/library.md`.

- `list_libraries(workspace, query?, limit?, offset?)`: libraries with their `stats` and `volumes`. 50 by default, up to 200. Start here when the user names a book or long document.
- `get_library_map(workspace, library?, volume?, depth?, maxChars?)`: **read this first for any library question.** Every section with its page range and summary, cut to fit (`depth` 1 to 6, default 2; `maxChars` 200 to 20000, default 4000; entries past the cut are counted, never silently dropped). Use it to choose what to read, to answer questions about structure, and to tell "the library doesn't cover this" apart from "my search missed it".
- `get_library_outline(workspace, library, volume?, parent?, depth?, includeSummaries?, offset?, limit?)`: without `volume`, every volume with its top-level chapters; with `volume`, the outline tree a page at a time (`depth` 0 = all, default 2; `parent` = a section id; `limit` up to 300, loop while `hasMore`).
- `search_library(workspace, query, library?, volume?, mode?, kinds?, limit?, offset?, snippetChars?)`: ranked hits, each with `section.id`, `section.file`, `pages`, a `snippet` with the match in bold, and a `citation`. `kinds: ["figure"]` searches figure captions. Ranking is by keywords; `mode: "semantic"` or `"hybrid"` falls back to keywords and sets `semanticUnavailable`. `contentSearchPartial: true` means the search didn't cover everything: name a `library` or `volume`, or quote a phrase.
- `get_library_section(workspace, section, library?, volume?, include?, maxChars?, offset?, inlinePageMarkers?)`: `section` = an id, a section's file path or citation link, or a title (exact, then prefix, then partial; other matches come back in `alternatives`). The body comes in slices: loop with `offset` = the end of `bodyRange` while `hasMore` (`maxChars` default 6000; 0 = details only). `include` picks from body, summary, children, neighbors, figures and pages. The citation's `markdown` is the link to paste; its `page` opens the original PDF at that page. `pendingUserReview: true` means an unresolved sync conflict: don't edit it. To edit a section, `replace_content` with `documentId` = `section.file`, keeping its properties block.

**Playbooks**, the user's saved "for this kind of question, read these sources and answer this way":

- `list_playbooks(workspace, library?, limit?)`: titles and one-line `when` triggers. Cheap; call it early for anything that sounds routine.
- `read_playbook(workspace, playbook, library?, resolve?, maxChars?)`: the instructions **plus the full text of every pinned source** (`maxChars` 24000 across them). This replaces searching: follow the instructions, cite from the sources, and use `search_library` only for gaps. If a pinned source is reported missing, say so.
- `create_playbook(workspace, library, title, when, instructions?, references?, tools?)`: save a repeatable approach. Do it without being asked when the user states a standing preference ("from now on…"), corrects your approach in a way that generalises, asks a kind of question they've clearly asked before, or the answer needed a set of sources that will be needed again. Not for one-off lookups. Check `list_playbooks` first and never save a near-duplicate. Keep `when` narrow, and put the exact citation links you used in `references`. Tell the user you saved it.
- `update_playbook(workspace, playbook, library?, title?, when?, instructions?, references?, tools?)`: only the fields you pass change; `references` and `tools` **replace** the whole list. There is no delete tool.

Library and volume references are forgiving: an id, a folder name or a title, and unique parts of one work. Errors list what exists ("Known libraries: …"): read them instead of guessing.

**Cloud libraries** (ids starting `cl-`) are hosted in Hillnote Cloud and shared with the user, read only. Every read tool above accepts `library` = the id or title with `workspace` left out; saving playbooks to them is refused.

## Showing the user

Where the client displays MCP Apps views (Claude, ChatGPT and others), these put Hillnote content in front of the user in the conversation, with an Open in Hillnote button. Use them when the user asks to see something, or to show a result you just made. To get data for yourself, use the read tools.

- `show_document(workspace, documentId)`: a rendered document, or a deck they can page through.
- `show_table(workspace, path)`: `path` = a sheet's or database's folder (from `find_sheets` or `find_databases`). A summary card that opens into a table they can sort, search and filter.
- `show_moodboard(workspace, moodboardPath)`: the board, read only, with pan and zoom.

## Slides

- `get_slides_story_guide()`: read before writing any deck. `get_slides_visual_guide(documentPath)`: read before the visual pass (it needs the deck's path). Full grammar in `references/slides.md`.
- Canvases (`.canvas.md`) have no tools: only the Hillnote app edits them.

## Moodboards

Every board tool takes `workspace` and `moodboardPath` (the path ending `.moodboard.md` that `add_document` or `read_registry` gives you). Item, connector, diagram and layout grammar in `references/moodboard.md`.

- `get_moodboard_guide()`: read before any moodboard work.
- `read_moodboard(workspace, moodboardPath)`: a plain-English `summary`, the board's options (including `locked`), every item with its id, every connector, counts and `warnings`. Read it before updating, connecting to or removing items. `read_document` on a board gives a summary without item ids, so use this instead.
- `add_moodboard_items(workspace, moodboardPath, items?, connectors?)`: adds items (frames go to the back); ids are assigned and returned. A connector can point at an item from the same call as `"#<index>"` or by a `ref` name you give the item; connectors alone join items already on the board. Leave out `h` on text and sticky notes to fit the box to its text. Up to 500 items and 1000 connectors per call. Invalid items and connectors to unknown items are dropped with a warning; `issues` lists anything that overlaps, is cut off or is hidden behind a box (empty = clean).
- `draw_on_moodboard(workspace, moodboardPath, nodes?, edges, layout?, direction?, groups?, edgeStyle?, at?, name?)`: a whole diagram in one call; Hillnote lays out the nodes, sizes each box to its text and routes the arrows. **Prefer it over `add_moodboard_items` for anything with connections or more than a few items.** Returns `refs` (your node ids to item ids), `bounds`, `warnings` and `issues`. Calling again with the same `name` redraws that diagram in place, keeping item ids.
- `update_moodboard_items(workspace, moodboardPath, updates)`: a list of `{ id, …fields }`, up to 500 per call. Only the given fields change; `null` removes an optional field; an item's `type` can't change; locked items are skipped unless the change sets `locked: false`. The result lists `skipped` (with reasons) and `notFound`.
- `remove_moodboard_items(workspace, moodboardPath, ids)`: attached connectors go too; unknown ids come back in `notFound`, and all-unknown is an error. Removing a frame leaves what was inside it.
- `clear_moodboard(workspace, moodboardPath, confirm)`: erases items, connectors and pen strokes (the board's options are kept). Refused on a board with anything on it unless `confirm: true`; the error reports the counts. Ask the user first.

Guards: the board must already exist (`add_document` with a `.moodboard.md` title and no content; these tools never create one). A locked board refuses every write: ask the user to unlock it, never work around it. A board whose data is damaged makes every tool except `clear_moodboard` fail with an error and change nothing; with the user's consent, clear it and rebuild. `insert_content`, `replace_content` and `delete_content` refuse moodboards.

## HTML tools

Small interactive pages that live in the workspace and appear in the Hillnote app's ToolForge grid.

- `get_html_tool_guide()`: **read before building or restyling one.** It is the live design and build guide: the fixed tool style and its parts, how a tool reads and saves data, and the rules every tool must meet.
- **The style is fixed.** Hillnote adds it when the tool is saved. Pick a colour with `data-tone` on the page's `html` element, build with the guide's parts, and write no colours, fonts, shadows or base styles of your own.
- `list_html_tools(workspace, category?)`: the tools already in a workspace. Look here before building something the user may already have.
- `add_html_tool(workspace, toolName, files, description?, glyph?, category?, sheets?, databases?)`: create the whole tool in **one** call. `files` is a list of `{ filename, content, isEntryPoint? }` with at least one `.html` file. `toolName` and `category` use letters, numbers, underscores and hyphens only. Always set `glyph` (the tile's emoji) and `description` (its subtitle, up to 500 characters). Refused if the tool already exists: edit it instead, or pick another name.
- **A tool keeps its records in a sheet, never in browser storage** (that resets in the sandbox). `sheets: [{ name, columns? }]` (up to 20): with `columns`, a new sheet is made for the tool in the workspace's Tools folder; with a name only, it connects the one existing sheet of that name, and the user approves access once in the app. `databases: [{ name }]` connects existing databases only (never created). One sheet or database may carry `primary: true` to be the tool's main data. The response gives each sheet's path and column ids.
- `attach_tool_sheet(workspace, toolName, sheet, category?)` and `attach_tool_database(workspace, toolName, database, category?)`: the same connections for a tool that already exists. If the tool's details can't be read, the error says nothing was written: retry.
- `add_tool_view(workspace, toolName, database or sheet, viewName?, category?)`: makes the tool a Custom view tab of that database or sheet (pass exactly one). It grants nothing: the user approves the tool's access in the app the first time the view opens. For a tool built around one database or sheet, a view usually fits better than a link in a document.
- **Every HTML write is checked against the style and returns `validation.issues`.** Empty means verified: don't read the file back. Otherwise the tool is not finished: fix every issue with `replace_in_html_file` before you say it's ready.
- Change a tool: `get_html_tool` (`listOnly: true` first for big tools) → `read_html_file` (`startLine`, `endLine`; returns `totalLines`) → `replace_in_html_file` (`searchText`, `replaceText`, optional `replaceAll` or `occurrenceIndex`) for targeted edits, `write_html_file` only to rewrite a whole file. The tool's own details file, the tool list and the injected style block are managed by Hillnote and refused as targets.
- These tools only accept files inside the workspace's HTML tools folder, never documents.
- To put a tool in a document, insert a link with `insert_content`: the link text is `html:` followed by the tool's name, and the target is the tool's entry file path from the `add_html_tool` result.

## Recipes

Saved prompt templates: the user's instructions for a kind of request. `list_recipes` → `get_recipe(recipeId)` → `get_recipe_documents(recipeId, maxLines?)` pulls every document the recipe names in one call. `create_recipe(recipe)` takes `when_user_asks_about`, `override_instructions`, and optionally `required_documents`, `optional_documents` and `output_format`. `update_recipe(recipeId, updates)` changes only the fields given; the id never changes.

## Paging and cut-off responses

Responses are capped in size. An oversized result comes back cut off, with `truncated: true` and a `hint` naming the paging parameter to use. **Never send the same call again**: switch to paging.

| What was cut off | Use |
|---|---|
| A long document | `read_document` with `startLine` and `endLine` (loop on `totalLines`) |
| Database rows | `startRow` and `maxRows` (loop on `hasMore` or `totalRows`) |
| Sheet rows | `startRow` and `maxRows`, plus tighter `filters` or `search` |
| Search results | `offset` and `maxResults` |
| A library section | `get_library_section` with `offset` = the end of `bodyRange` (or a smaller `maxChars`); outlines and searches page with `offset` and `limit` |
| A recipe's documents | `get_recipe_documents` with `maxLines`, then targeted `read_document` |
| An HTML tool | `get_html_tool` with `listOnly: true`, then `read_html_file` with line ranges |
| A very large registry | `search_documents` instead of browsing `read_registry` |
