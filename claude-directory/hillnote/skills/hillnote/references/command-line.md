# The `hillnote` command

The Hillnote desktop app comes with a command, `hillnote`, that works on the workspaces on the user's computer: documents, databases, sheets, libraries, moodboards, HTML tools and recipes, and the running app itself. It checks every write the way the app does, and its file commands work even when the app is closed. It only sees workspaces on this computer; for the rest, use the Cloud MCP connector.

**Use it for every workspace on this computer when you can run commands there**, even one that is also synced. Your edits show in the app at once, and the app's own sync takes them to the cloud. One command replaces `list_workspaces` → `read_registry` → `read_document`, and long content goes in from a file.

## Finding it

1. Try `hillnote --version`. It is ready in every terminal the Hillnote app opens.
2. Not found? The app keeps a built-in copy in a fixed place. Run it by its full path; nothing on the computer changes. Tell the user you're using Hillnote's built-in command.
   - macOS: `~/"Library/Application Support/Hillnote/bin/hillnote"` (keep the quotes: the path has a space)
   - Windows: `AppData\Roaming\Hillnote\bin\hillnote.cmd` in the user's home folder
   - Linux: `~/.config/Hillnote/bin/hillnote`
3. Not there either? Hillnote isn't on this computer, or hasn't been opened yet. Use the connector.

To have it in every terminal, the user opens **Settings → Connections** in Hillnote and presses **Install** under **Command line**. Leave that to them.

## Learn the options from the command

```
hillnote --help
hillnote db --help
hillnote db rows --help
```

Help is generated from the code that reads the options, so it is always right for the installed version. **Run it rather than guessing**: an unknown option is an error, never silently ignored.

Start every session with `hillnote status`: the workspace, the document the user has open and whether it has unsaved edits, the databases, sheets and libraries, and the user's saved recipes (read them with `hillnote recipe list` before answering a request one covers).

## Which workspace, which document

- **Workspace:** the one containing the current folder. Otherwise `-w` with a name or path: `hillnote -w Research ls`. `hillnote ws list` shows them all.
- **Document:** a path (`Projects/Plan`, with or without `documents/` and `.md`) or its name. Reads also accept a unique part of the name. **Writes never guess**: an ambiguous name lists the candidates and changes nothing.
- `@active` is the document open in the app.
- **Databases and sheets:** their name or path. **Rows:** their title.
- `hillnote doc create` prints the path of the new document. Use that from then on.

## Reading

```
hillnote view Roadmap --outline
hillnote view Roadmap --section "Risks"
hillnote view Roadmap --lines 40-80
hillnote search "pricing"
hillnote db schema Tasks
hillnote db rows Tasks --where 'status is "In Progress" and due before 2026-10-01' --fields title,due
hillnote sheet rows Leads --where "country is Germany" --limit 20
```

`--where` takes `column operator value`, joined with `and`; quote values that contain spaces. Operators: `is`, `is not`, `contains`, `not contains` (databases only), `gt`, `gte`, `lt`, `lte`, `before`, `after`, `is empty`, `is not empty`. There is no `or`: run the query once per alternative. When nothing matches, the command says how it read each part.

Rows print as tab-separated text. `--csv` prints a real CSV, `--count` only the number, `--json` the full structured result of any command. A sheet cell that holds a formula prints its result; `--formulas` prints what is written.

## Writing

```
hillnote doc create "Spec" --folder Projects --file spec.md
hillnote doc append Journal --text "- shipped"
hillnote doc edit Roadmap --old "ships in Q3" --new "ships in Q4"
hillnote doc edit Roadmap --section "Risks" --file risks.md
hillnote db add Tasks title="Fix login" status="To Do" priority=2
hillnote db edit Tasks "Fix login" status=Done
hillnote sheet add Leads --csv leads.csv
hillnote sheet add Orders item=Pen price=4 qty=5 'total=={Price}*{Qty}'
```

- **Long content** goes in from a file with `--file`. Write the file first; don't squeeze it into `--text`.
- **`--old` is exact and must match once.** Several matches are refused with their line numbers; no match changes nothing.
- **`--dry-run` on any write** shows what would change and writes nothing. Use it whenever you're unsure.
- **Several rows at once** need `--multiple`, and **deletes** need `--yes`. Ask the user before passing either.
- **Unsaved edits are protected.** If the user is typing in that document, the command waits a few seconds, then refuses. Try again shortly or ask them to save. Don't use `--force`: it can leave a conflict copy.
- A formula is the value after the first `=`, so it reads `total==…`; quote it. The command says what it comes to (`references/sheets.md`, *Formulas in cells*).
- Moodboards and canvases refuse text edits: `hillnote board` for moodboards, the app for canvases.

## Getting something back

Deleted documents, database rows and databases stay in the trash for 30 days: `hillnote trash list`, then `hillnote trash restore "Old Draft"`. A document comes back with its emoji, pin and links, and nothing is ever overwritten: when something is at its old place, the copy goes beside it. An item listed as replaced is an older copy of a file that still exists, not a deletion.

**Not recoverable:** sheet rows, moodboard items, a database column and an HTML tool's files. Use `--dry-run` first.

## Everything else

| Command | What it covers |
|---|---|
| `hillnote guide` | `slides-story`, `slides-visual --doc <deck>`, `moodboard`, `html-tool`: **read the matching one before creating that kind of thing**. Each opens with a key from tool names to commands |
| `hillnote doc` | also `prepend`, `rename`, `delete`, `links`, `backlinks`, `orphans`, `unresolved` |
| `hillnote db` | also `create` (`--column "Status:status=To Do\|Done" --kanban status`), `row`, `drop`, `column` and `view` |
| `hillnote sheet` | also `create` (from `--column` or straight from `--csv`), `edit`, `delete` |
| `hillnote lib`, `hillnote playbook` | libraries: `lib map` first, then `lib search`, then `lib view` a section, and cite the `cite:` line it prints. `playbook list` before a recurring kind of question |
| `hillnote board` | moodboards: `view`, `draw --file` (nodes and edges, laid out for you), `add --file`, `edit --file`, `remove`, `render` (a picture to check your work; app running) |
| `hillnote tool` | HTML tools: `list`, `create`, `read`, `edit`, `check`, `embed`, `attach-sheet`, `attach-db`, `add-view`. A write says `validation: no issues` or what to fix |
| `hillnote recipe` | the user's saved instructions: `list`, `view`, `docs` |
| `hillnote schedule` | move a kanban card at a set time or `--now`. Only a move made this way runs what the user set up for that status in the app; `db edit status=…` changes the status and nothing else |
| `hillnote doctor` | why something isn't working |

The formats are the same on both routes, so the other guides in this folder apply here too.

**Images and other files:** copy them into the workspace's `resources` folder (`resources/images` for pictures) and link them from the document by that path.

## Showing the user, in the app

These need Hillnote open. The first one asks the user, in the app, to approve you: tell them to expect it. **Use them only when the user asked to see something.**

```
hillnote open Roadmap --heading "Risks"
hillnote open "Q3 Review.slides" --slide 4
hillnote open Tasks --view kanban --where "owner is Ana"
hillnote say "Drafting the risks section"
hillnote app notepad append --text "- call the venue"
```

`hillnote app` also says what's on screen (`state`) and switches the main view (`view`). The Notepad is for throwaway notes the user asks for; what should last belongs in a document.

## The workspace's channel

`hillnote channel view` reads the newest messages, and `hillnote channel search` finds older ones. `hillnote channel draft "…"` puts a message in the channel's box in the app, and **the user reads it and sends it**. Draft only when they asked you to write there, then tell them it's waiting. From this computer you work as the user, so there is no inbox here, and comments are left alone; an assistant with its own name uses the connector (`references/assistants.md`).

## When a command fails

The message says what is valid and what to run instead. The exit code says what kind of problem it was:

| Exit | Meaning |
|---|---|
| 0 | done |
| 1 | it ran and failed |
| 2 | the command line is wrong (an unknown option, column or operator) |
| 3 | the document, database, sheet or row matched nothing, or several things |
| 4 | it needs the Hillnote app open, or the app didn't answer in time |
| 5 | refused by a guard: unsaved edits, a missing `--yes` or `--multiple`, several `--old` matches |
