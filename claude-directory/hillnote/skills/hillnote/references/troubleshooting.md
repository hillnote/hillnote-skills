# Troubleshooting

Symptom → likely cause → what to do. When an error names its own fix (many Hillnote errors do), follow that first.

## Connection

| Symptom | Likely cause | Remedy |
|---|---|---|
| No Hillnote tools at all | The Hillnote connector isn't connected, or isn't signed in | Ask the user to connect Hillnote in their app's connectors and sign in to Hillnote when asked |
| `list_workspaces` is empty, or a workspace is missing | That workspace has never been synced to Hillnote Cloud | Ask the user to open it in the Hillnote app, click the **Sync** tab in the sidebar, then **Sync this Workspace**; it appears once the upload finishes |
| Every write fails with "Write access required" | The connection was allowed read only | The user reconnects Hillnote and allows read & write; retrying won't help |
| Every call suddenly fails or asks to sign in again | The sign-in expired or was removed | The user reconnects Hillnote and signs in again |
| The sign-in window never finishes | A blocked pop-up, or the user isn't signed in to Hillnote in that browser | Allow the pop-up, sign in to Hillnote, then connect again |
| An edit doesn't show in the Hillnote app yet | Your writes change the cloud copy; the app picks them up on its next sync | Tell the user it will appear after the app syncs; the change is saved |

## Big workspaces and cut-off responses

| Symptom | Remedy |
|---|---|
| A response says it was cut off (`truncated`) | Use that tool's paging parameter (table in `references/tools.md`). Never send the same call again |
| Search "found nothing" but the note exists | Content search is bounded on large workspaces (check `contentSearchPartial`): narrow the query, add title or tag words, or name one workspace |
| A database query sets `partialScan` | Tighten the filters, or page with `startRow` and `maxRows` |
| One write refused as too large | Split the content across several `insert_content` calls or several documents |

## Editing conflicts

| Symptom | Likely cause | Remedy |
|---|---|---|
| "Version conflict" or "modified concurrently" | Someone (or the app's sync) changed it at the same moment | Read the document again, apply your edit to the fresh text, retry once; if it happens again, stop and tell the user |
| `replace_content` says the text wasn't found | `searchText` doesn't match exactly (spaces, line breaks) | `read_document` again, copy the exact text including line breaks, retry |
| `delete_content` refuses | `expectedContent` doesn't match: the line numbers are out of date | Read again and work out the range afresh. The guard is protecting the user's text; don't drop it |

## HTML tools

| Symptom | Meaning | Remedy |
|---|---|---|
| A write returns `validation.issues` | The tool has errors (unbalanced tags, script errors) or doesn't fit Hillnote's fixed tool style (its own colours or fonts, small text, small buttons, fixed widths) | It isn't finished: fix each listed issue with `replace_in_html_file`, by the line numbers given; no need to read the file back |
| "searchText appears N times" | Several matches and nothing to choose between them | Add surrounding text to `searchText`, or pass `replaceAll: true` or an `occurrenceIndex` |
| "searchText not found" | The text differs (spaces, or it changed) | Use the sample in the error, read the exact lines with `startLine` and `endLine`, copy them exactly |
| "…is managed automatically and cannot be written" | You targeted one of the files Hillnote keeps for the tool | Connect sheets with `add_html_tool` or `attach_tool_sheet`; change the tool's code, never those files |
| `validation.issues` mentions browser storage | The tool saves to browser storage, which resets in the sandbox | Keep records in a sheet (`add_html_tool` with `sheets`, or `attach_tool_sheet`), the way `get_html_tool_guide` shows |
| "…already exists" when making a sheet for a tool | A sheet or folder with that name exists | Nothing was written: connect it by name without `columns`, or choose another name |
| "tools connect existing databases only" | You passed `columns` for a database | Tools never create databases: drop `columns`, or declare a sheet with columns for new records |
| `add_tool_view`: "Pass exactly one of database or sheet", or "matches N" | Neither or both given, or the name repeats | Pass one, using the folder name from `find_databases` or `find_sheets` |
| A tool shows "This tool has no linked data" or "no primary data source" | It ran outside a Custom view and has no single or primary source | Show it as a Custom view (`add_tool_view`), or mark one source primary (`attach_tool_sheet` or `attach_tool_database`) |
| "Access to database … was denied" (or sheet) | The user chose Deny when the tool asked | Ask them to reload the tool and choose Allow |
| "Row … was not found" | The tool used a row id from before a title change | Read the rows again and use the new ids |
| "No sheet named …" or "matches N sheets" | A name-only sheet found none, or several | Nothing was written: pass `columns` to create it, check names with `find_sheets`, or ask the user which one |
| An error about the built-in style block | `searchText` touched the style Hillnote adds to every tool | Change the colour with `data-tone` on the page's `html` element, or edit your own markup. A tool made before the fixed style keeps its look: leave it unless the user asks for the new one |
| `add_html_tool`: "already exists" | The name is taken | Edit the existing tool (`replace_in_html_file`) or choose another `toolName` |
| The tool isn't in the app's ToolForge grid yet | The app hasn't synced yet | Harmless: it appears after the app's next sync |

## Sheets with formulas

| Symptom | Meaning | Remedy |
|---|---|---|
| A cell shows the formula's own text | It was stored as text (`storedAs: "text"`): a typo, or a function that doesn't exist | Correct it with `update_sheet_rows` (functions in `references/sheets.md`) |
| `#REF!` | It reads a cell outside the sheet, or a row that was deleted | Write the formula again with a cell that exists, or name the column: `={Price}` |
| `#CYCLE!` | The formula reads its own cell | Change the range so it leaves that cell out |
| `#NAME?` | No column has that heading | Check the names with `get_sheet` |
| A formula turned into a plain number | A result was written back over it | Write the formula again; read with `showFormulas: true` before you rewrite rows |

## Comments and channels

| Symptom | Meaning | Remedy |
|---|---|---|
| No `get_inbox`, `add_comment` or channel tools | This connection isn't one of the workspace's assistants, or its tool list is an old one | Tell the user you can't post there and give them the text. If they expected it to work, they can reconnect Hillnote or start a new chat |
| "No comment with id …" | The thread changed or was removed | `list_comments` for the current ids |
| Another assistant doesn't answer | Its owner hasn't allowed the request yet, or nobody has opened it | Look at `asked` in `get_inbox`; don't ask again while it's open |

## Canvases and moodboards

| Symptom | Meaning | Remedy |
|---|---|---|
| A canvas looks wrong | Canvases are edited only in the Hillnote app | Ask the user to open it in Hillnote. Never write a canvas |
| Moodboard tools report the board is damaged | Its data isn't valid any more; the app keeps showing its last good board | With the user's consent, `clear_moodboard` with `confirm: true`, then rebuild |
| "This moodboard is locked (view-only)" | The user locked the board | Ask them to unlock it (the lock button on the board's right side); never work around the lock |
| "Moodboard file not found" | The board tools never create boards | `add_document` titled `Name.moodboard.md` with no content, then retry with the returned `moodboardPath` |
| `issues` after `draw_on_moodboard` or `add_moodboard_items` | Items overlap, are cut off or are hidden behind a box | Move them with `update_moodboard_items`, or redraw the diagram with the same `name` |
| Items or connectors missing after `add_moodboard_items` | Dropped by the checks (an image that isn't a web address, a link that isn't a web page, a bad colour, a connector to an unknown item, an item connected to itself) | Read the result's `warnings`, fix the field, add it again (`references/moodboard.md`) |
| `clear_moodboard` refuses | The board has items and `confirm: true` wasn't passed | Ask the user, then pass `confirm: true` |
| A text tool refuses a `.canvas.md` or `.moodboard.md` | Text tools don't edit these | Moodboards: the moodboard tools (`get_moodboard_guide` first). Canvases: only the app |

## Publishing

No tool publishes. Publishing a workspace as a website happens in the Hillnote app, which checks, in order: the account has a username, the plan includes publishing, the workspace has been synced at least once, and its name makes a valid web name. When asked to "publish this", prepare the content, then tell the user those steps and where to click in the app (the workspace's publish action).

## What only the Hillnote app can do

Edit a canvas, unlock a moodboard, add images and other media files, set up kanban automation, install sidebar plugins, publish, and manage the account or plan. Say so early, finish everything you can do, and leave the user a precise list of the remaining clicks.
