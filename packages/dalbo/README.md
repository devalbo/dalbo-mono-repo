# dalbo

**dalbo keeps the system of record for how a git repo's code changes:** the requirements and
intents that start the work, the workflows each change follows, and every decision, review and
check along the way, signed, append-only, and kept in git beside the code. Git records what
changed; dalbo records why, by what process, and who decided (devalbo, 2026-12-10: "what we're
really trying to do here is to create the system of record about the workflows and requirements
that drive changes in git repos", then "(at least code changes)").

The dAlbo CLI and its store, as promoted so far. The rest of dalbo is in the archive
([`archive/dalbo`](../../archive/dalbo/README.md)), and comes back a slice at a time
([the backlog](../../docs/requirements.md)).

It gets there by moving manual processes into the tool, recorded by it (devalbo, 2026-12-06: "i think
the theme of dalbo is going to be "migrating manual processes to automated/tool recorded""): each
command takes over a step people and agents did by hand, or records it as it's done.

## What it does now

Slices: add them, start them, assign them, move them through their states, list them. Every write
goes to two stores, SQLite and Evolu, signed by its author; a read reads both, and every command
refuses when they differ, `STORE_PARITY`, until `pnpm dalbo facts copy` (slice-002a2). Every command
that touches the stores runs as an author: `--author`, or `DALBO_AUTHOR`, set once per shell
(`export DALBO_AUTHOR=cl-vk7`), and refuses with neither (slice-002a2, Design 2).

```text
dalbo slice: a piece of work
  dalbo slice add [--name NAME] [--parent SLICE] [--purpose PURPOSE] [--owner AGENT] [--author AGENT] [--relay URL]
  dalbo slice assign [--note TEXT] [--author AGENT] [--relay URL] [--owner AGENT] SLICE [AGENT]
  dalbo slice set [--state STATE] [--owner AGENT] [--note TEXT] [--author AGENT] [--relay URL] SLICE
  dalbo slice start [--short NAME] [--onto BRANCH] [--in FOLDER] [--author AGENT] [--relay URL] [(--plan-from FILE | --title TITLE)] SLICE
dalbo slices [--state STATE] [--owner AGENT] [--author AGENT] [--relay URL] [--changed [(AGENT | --self)]]
dalbo facts: the facts themselves
  dalbo facts copy [--author AGENT] [--relay URL]
  dalbo facts migrate [--author AGENT] [--reviewed HASH]
  dalbo facts export [--author AGENT] [--relay URL] ZIP
  dalbo facts import [--root FOLDER] [--author AGENT] [--relay URL] ZIP
dalbo pages: the pages rendered from the rows
  dalbo pages render [--check] [--author AGENT]
dalbo records: the store and its documents, kept in git
  dalbo records checkpoint --subject TEXT [--author AGENT] [PATH...]
dalbo label [--reason TEXT] [--author AGENT] [--relay URL] SLIK LABEL
dalbo sliks: messages: sent, taken in, owed, and what became of them
  dalbo sliks tx [(TEXT | --file FILE)] --to AGENTS [--re SLIK...] [--supersedes SLIK] [--about REFERENCE] [--label LABEL] [(--asks | --for-the-record)] [--author AGENT] [--relay URL]
  dalbo sliks rx [(AGENT | --self)] [--author AGENT] [--relay URL]
  dalbo sliks owed [(AGENT | --self)] [--author AGENT] [--relay URL]  dalbo sliks receipts [(AGENT | --self)] [--author AGENT] [--relay URL]
  dalbo sliks [--from AGENT] [--to AGENT] [--unseen] [--owed] [--author AGENT] [--relay URL]
dalbo poll [(AGENT | --self)] [--exit-code] [--check] [--author AGENT] [--relay URL]
dalbo inbox --unread [--author AGENT] [--relay URL]
dalbo status [--agent AGENT] [--author AGENT] [--relay URL]
dalbo view: questions answered from the facts
  dalbo view roadmap [--owner AGENT] [--state STATE] [--all] [--format FORMAT] [--show-grid] [--author AGENT] [--relay URL] [FLAVOR]
  dalbo view conflicts [--author AGENT] [--relay URL] [SLICE...]
  dalbo view questions [--for AGENT] [--author AGENT] [--relay URL] [ASK]
  dalbo view clankers [--author AGENT] [--relay URL]
  dalbo view checks [--exit-code] [--author AGENT] [--relay URL] [SLICE_OR_FOLDER...]
  dalbo view [--author AGENT] [--relay URL]
dalbo init [--store STORE] [--root FOLDER] [--author AGENT]
dalbo relay [--port PORT]
dalbo check [--before STEP] [--reviewing WHAT...] [--stop-at-first-failure] [--cached] [--author AGENT]
dalbo runs [--commit HASH] [--agent AGENT] [--author AGENT] [RUN]
dalbo usage [--command NAME] [--agent AGENT] [--since WHEN] [(--block BLOCK | --locks | --trouble [--json])] [--author AGENT] [--relay URL]
dalbo cmd [--author AGENT] [--relay URL] BLOCK LINE...
dalbo help

every command: [--because TEXT] [--prompted-by SLIK] [--asked-by AGENT] [--keep-output]
--help: this command's help: its usage, its options and what each is
a command's arguments are written after its options here, and may come before them too
```

From the repo's root: `pnpm dalbo <command>`.

- **Ids come from dalbo.** `slice add` takes none: a slice gets the next number (`slice-002`), or
  with `--parent` its parent's next child, a letter under a number and a number under a letter
  (`slice-002a`, `slice-002a1`). It takes no plan either: a slice's plan is recorded by its start,
  and `--plan` is refused, `VALUE_INVALID`, saying so (slice-003a2a).
- **`slice add --owner <agent>` assigns it in the same write** (slice-012c, item 160): its `sliceOwnerSet` written
  with the `sliceAdded`, each store as one, so both are kept or neither; the owner read as `slice assign` reads one, and
  each said as those two commands say it, `dalbo: <slice> added …` then `dalbo: <slice> assigned …`.
- **A purpose subslice** (slice-003a2a, Design 6): `slice add --purpose implementation|verification|reconciliation
  --parent <slice>` adds the subslice its builder, verifier or reconciler writes its part of the
  plan on, `<parent>.<purpose>`, one of each under a slice, none under a purpose subslice; named
  `<purpose>: <the parent's name>` when `--name` is left out (`<purpose> of <parent>`, should that be
  over 500 characters). Parts under it are added as under any slice (`slice-001.verification.a`).
  Without `--purpose`, `--name` is needed, `VALUE_INVALID`. `slice start <parent>.<purpose>` takes
  no plan (`--plan-from`, `--title` and `--short` are refused): its branch is its id, from its
  parent's recorded branch, the parent started first (`ONTO_INVALID` else); it records
  `sliceStartedOnBranch` with no plan, and `planned` for a slice with no state, and prints
  `git switch -c` alone, or `git switch` to a branch of its name there already.
- **With `--in <folder>`, dalbo runs a start's steps itself** (slice-044): it makes the folder as a git worktree, installs
  what the workspace's `sliceStart.install` says (`dalbo config`; none is shipped, and it says so), writes the plan,
  makes the branch and commits, then records the start and `building`. It takes no lock while the steps run. Each step's
  time is kept as a `command-block` run. Stopped anywhere, what was made stays, and the same words typed again go on from
  there. A folder or a branch that isn't its own is refused with nothing changed, `FOLDER_TAKEN` or `BRANCH_EXISTS`, and a
  plan's path taken on the branch it starts on, `PLAN_EXISTS`. It never pushes and never removes anything.
- **A start's last line is what its builder does first,** `git merge <the branch it's from>`, by hand and by `--in`
  (slice-044).
- **A slice starts once, from a plan** (`slice start`, slice-002a). The plan is a file written from
  [the template](../../docs/dalbo/plans/TEMPLATE.md), its title filled in (`--plan-from`), or
  drafted from the template by dalbo with `--title` (slice-002a1; the template's how-to left out,
  `<date>` filled with the day), one of the two: its `##` headings the
  template's, in order (`## Done when` after `## Goal`, `## Retro` after `## Closeout`,
  slice-002a2), each bare or ending in one
  note in brackets, and an `Affects:` line after its branch line, naming the packages and layers
  the slice changes, lowest first (its words the plan's own, or still the template's). dalbo fills its id and short
  name in (the short name from `--short`, the plan's own, or its title's first three words),
  hashes it, records `sliceStartedOnBranch` (and a `sliceStateSet` of `planned`, for a slice with
  no state), where the plan came from kept by its path from the repo's root, or by its file's name alone
  when it's outside the repo (slice-003a3, Design 8), then writes it into
  the working copy at `docs/dalbo/plans/slice-NNN-<short>.md` (refused if a file is there already;
  if the write itself fails, the start stays recorded, the plan's text is printed on stdout, as
  it's kept nowhere else, and the refusal, `PLAN_WRITE_FAILED`, on stderr, so `> plan.md` keeps it,
  saying to run the start again)
  and prints the three git commands that make the branch `slice-NNN-<short>` with the plan as its
  first commit, on `main`, or on the parent's recorded branch for a subslice (`--onto` when the
  parent was started by hand). The maintainer runs them. A plan whose branch line names a slice
  but still says `<short>` is refused: both filled in, or neither. A part whose parent has ended
  (dropped, or landed) starts all the same, and dalbo warns, naming the parent and its state. A
  start run again finishes what's missing (slice-003a1, Design 5; backlog item 56): when the same
  author gives the same branch, branch to start on, plan's path, hash and source, its facts are
  remade at the first run's time, so they're the same facts, written `(already there)` or new,
  the plan file written unless it's there with that hash, and git's commands switch to the branch
  if it's made. Anything else, or a start with nothing missing, is `SLICE_STARTED`, saying which
  field differs or that it's whole.
  `slices` says, naming the branch, when a started slice's branch isn't made, has no commit of its
  own, its first commit doesn't add a file at the plan's path, or the branch it started on is
  gone, and what to do; then prints the commands again, saying first when the plan isn't in the
  working copy. A first commit adding the plan changed since its start is normal: said plainly,
  "plan changed since its start". A branch with no commit of its own whose starting branch holds
  the plan is merged: `slices` says so, with the state to set (`landed-on-parent`, or
  `landed-on-main` at the top). One rule says which start is a slice's first, for `slice start`'s
  check and `slices` both.
- **`slice assign`** takes the agent after the slice, or as `--owner` as `slice set` does; one of
  the two (`AGENT_INVALID` for both, or neither).
- **`slice set` writes a row a thing it sets** (slice-003a2a): a `sliceStateSet` for `--state`, a
  `sliceOwnerSet` for `--owner`; both given, both rows, at one time and with one note, in one write,
  all or none. A note goes on a set, never alone: `--note` by itself is refused, `NOTHING_TO_SET`.
  `slice assign` writes the `sliceOwnerSet`. To the state a slice is in already it passes:
  "dalbo: slice-001a is landed-on-parent already: nothing written", exit 0 (slice-002a1, Design
  18). With `--owner` too, the owner is written; with only a note, it's refused, as the note goes
  on a set.
- **States move as the table allows** (`SLICE_MOVES` in `packages/facts/src/sliceSchema.ts`, drawn in
  [the slice lifecycle](../../docs/dalbo/slice-lifecycle.md)). A move it doesn't hold is refused.
  Every move people make is in it (slice-002a1, Design 15): back to planned from building, a
  dropped slice taken up again, landing from planned or backlog. The landings that skip
  `building` are smells, held in `SMELLY_MOVES`: made, then warned about. Only the landed states
  are final.
- **The stores** are per machine, outside the repo, shared by every worktree:
  `~/.local/share/dalbo/<repo-id>/` (the repo id is the start of its first commit), holding
  `dalbo-db.sqlite` and `dalbo-db-evolu/`. `DALBO_STORE_DIR` puts them elsewhere;
  `TEST_DALBO_STORE_DIR` is the folder itself, for tests of the real binary, with no git asked.
- **`config [SETTING]`** (slice-043) lists every setting there is: its value now, what's shipped, where it's from (`shipped`
  or `file`) and what it does. A section's name lists its settings; a setting's gives it whole. A name there isn't is
  `SETTING_NOT_FOUND`, with the nearest. It opens no store and needs no author.
  One is changed by editing `config.json`, in force at once; what's left out is as shipped, and `{}` is everything as shipped.
  While the file is wrong in any part, or gone where there was one, every command that needs a setting is refused,
  `CONFIG_INVALID`: `poll` and `sliks rx` too, with something new or not, `poll --check`, `facts import`, and nearly every write, since those read a flag for the
  messages' pages. Nothing is shown, marked or half written. One that needs none goes on, as `slices`, and `dalbo config` says
  each fault and exits 1. `CONFIG_INVALID` takes the place of `FLAGS_INVALID`.
  dalbo keeps a copy of the last right one, `dalbo-config.backup.json`, in the store's folder. It's there to put back by hand, and
  nothing goes by it: the refusal says where it is and from when, or that there's none.
  `branchNaming`'s rules are held to their shape alone: one that can't work, as `"("`, is taken as right, and nothing says so.
  slice-003c, the first to read them, brings that check (backlog item 260).
- **Whose a database file is, by its name** (slice-003a1). Evolu's databases are SQLite files too,
  so the names keep them apart, constants in `packages/facts/src/stores/storeWhere.ts` (`STORE_FILES`):

  | What                   | Where, in the store's folder                     | Its type in the code      |
  | ---------------------- | ------------------------------------------------ | ------------------------- |
  | dalbo's SQLite store   | `dalbo-db.sqlite`                                | `SqliteFile`              |
  | Evolu's, one an author | `dalbo-db-evolu/dalbo-db-<author>-<owner id>.db` | `EvoluFile`               |
  | Evolu's relay          | `dalbo-db-relay/dalbo-db-relay.db`               | `RelayFolder`, its folder |

  **The JSON store isn't in that folder** (slice-003a3): its logs are files of JSON lines, no database, under
  `store/` in the folder its config entry names, `root` (`JsonRoot`): the system of record's, so git keeps them.

  **Beside `store/`, its pages** (slice-003a3, Design 7): `slices.md`, every slice by its parent with its state and
  owner, and `slices/<slice>/slice.md`, a slice's name, parent, state, owner, start and plan, then every fact about
  it, newest last, a purpose subslice's under a heading of its own on its slice's page. Each is rendered from the
  logs by every write whose facts it shows, and says never to edit it by hand. **They're written once the store is let
  go** (slice-033c), under a lock of their own, `dalbo-pages.lock`, by one dalbo at a time: a write leaves its rows' ids
  in a file under `store/pages-to-write/`, and whoever has the pages' lock writes the pages of every file there. A
  command ends once its pages are there. Where that lock can't be had within the wait, it says so, its facts kept, and
  the next write that has a page does them. A page that can't be written is said, and named in `store/pages-stale.jsonl` until a write
  writes it. Headings and lists, never tables, so the formatter leaves a page as dalbo writes it.

  **The sliks' pages** (slice-012c, Design 2), in each writer's box under `sliks/messages/by-<agent>/`: a message's
  `msg-<N>.md`, its header line and text, then each agent it's to, seen when, its response and what answered it; an
  agent's `inbox.md`, where it's read up to from each writer, then a line a message it's seen; and a writer's
  `to-<agent>.md`, its messages to that agent by number. A page exists only where a row puts it, so a store with no
  slik rows, as the shared store until slice-012f, renders none over the boxes kept by hand there. Which pages a
  write renders is one function, every fact type named (`src/pages/touched.ts`), reading every row held, so a seen
  or an answer names a message written before it.

  **The write check** (slice-012c, Design 2): dalbo writes a path beside `store/` only if it's a page of one of the
  five kinds, and the file there is absent or carries the "Rendered by dalbo … never edited by hand" line
  (`mayWrite`, `src/pages/kinds.ts`). A file without it, a box kept by hand, is left as it is: the write says so,
  the facts kept, and the page named in `store/pages-stale.jsonl`.

  **`label <slik> <label> [--reason "<why>"]`** (slice-012c, Design 1 and 7; R10) puts one `rowLabelled` on a
  message, named by its writer and number (`cl-vk7/181`; any other reference `REFERENCE_NOT_YET`, item 27), after
  every rule its label's definition has (`src/sliks/label.ts`): on the repo's list (`LABEL_UNKNOWN`), the message
  there (`SLIK_UNKNOWN`), who may give it (`LABEL_NOT_YOURS`: a response only by an agent the message is to), its
  reason (`REASON_NEEDED`, `REASON_NOT_TAKEN`), and not said already (`ALREADY_SAID`: any second response, R11, a
  change of mind a new message re it; another label, the same label and reason). `--reason` is the label's; `--because` stays the run's, as every command's.
  Evolu is read as its open gives it, every author's database, and the message's page is
  rendered again by the write.

  **`sliks tx (TEXT | --file FILE) --to AGENTS|nobody`** (slice-012d, Design 1; `src/sliks/tx.ts`, `txCli.ts`) sends a
  message: its `slikWritten`, a `slikAddressedTo` for each agent, its labels at entry and a `slikRelatesTo` for each
  `--re` and `--supersedes`, all in one write, numbered after its writer's highest under the held write, then its page.
  To one agent it's direct, labelled `request` unless it's `--for-the-record` or answers one (`--re`) without
  `--asks`; to several, a group, never a request, and `--asks` sends a direct request to each, one message apiece;
  `--label` takes nit, smell, wish or finding alone. Refused in the contract's order, the first named alone:
  `TEXT_REQUIRED` (a `--file` not there too), `TEXT_TOO_LONG` (over 64,000 code points; past 8,000 the command line
  is too long, so a long text comes by `--file`), `TX_TO_SELF`, `ASKS_NOBODY`, `SLIK_NOT_FOUND`, `SLIK_NOT_YOURS`, `SLICE_NOT_FOUND`, `REFERENCE_NOT_YET`,
  `BOX_NOT_IMPORTED` (a `msg-<N>.md` in any agent's box under the JSON store's root with no row; slice-012e), `LABEL_UNKNOWN`,
  `LABEL_NOT_AT_ENTRY`. It prints each message's header line, its page's path where there's a JSON store, and a
  `poll <agent>` for each it's to. `--about` names a slice or a message (`<writer>/<N>`), and writes a
  `slikHighlighted` of the whole message about it, checked with `--re`'s: `SLICE_NOT_FOUND`, `SLIK_NOT_FOUND`, and
  `REFERENCE_NOT_YET` for any other reference (item 27).

  **`sliks rx <agent>|--self`** (slice-012d, Design 2; `src/sliks/rx.ts`, `rxCli.ts`, `agentAsked.ts`) takes in the
  agent's new messages: `pong: <n> new`, each message's page up to its `## To` list, oldest first, a `respond:` line
  under each request it still owes with no response given, a blank line between, then a blank line and `respond to
  each request, do what they ask, send on what follows`; `pong: nothing new` with none. Then, in one write, a
  `slikSeen` for each it showed, by id, and no other: a run stopped while showing marks nothing, and a message written
  after the read waits for the next run. `--self` is the agent `DALBO_CLANKER` names, said back first (`--self is
  <agent>, from DALBO_CLANKER`) with a blank line after. Refused: `AGENT_REQUIRED` (neither), `CLANKER_REQUIRED`
  (`--self` with `DALBO_CLANKER` unset or empty), `AGENT_INVALID` (set to what isn't an agent's name),
  `AGENT_NOT_YOU` (an agent not the runner).

  **`sliks owed <agent>|--self`** (slice-012d, Design 3; `src/sliks/reads/owedCli.ts`) lists each direct request the
  agent has seen and still owes, oldest first, `  <writer>/<N> @ <time> UTC: <first line>[; <response>]`, or `nothing
  owed`. **`sliks receipts <agent>|--self`** (Design 4; `reads/receiptsCli.ts`) lists what's happened to its messages
  since its last look: `  <reader> saw your <N> at <time> UTC[; <response>][; answered by msg <M>]` and `  your <N>
  superseded by your <M>`, or `no news on what you sent`. Its `since` (Design 6; `reads/looks.ts`) is the `startedAt`
  of the agent's last `sliks receipts` or `poll` of its own, done, never a `--check`, from the kept `commandRan` rows and the pending file (its drains too, as a write sees them), each
  read back through the command's own words; a look for another agent moves none. Either may name another agent, for
  its view; `--self` and its refusals as `rx`'s, `--self` refused `AGENT_NOT_YOU` where it isn't the author.

  **`slices --changed <agent>|--self`** (Design 5; `src/sliks/reads/changedCli.ts`) lists each fact of the agent's
  slices (those it owns now, and the parent of a purpose subslice it owns) since its last `slices --changed`, oldest
  first: `  <slice>: <change> by <author> at <time> UTC`, the change `state set to <state>`, `owner set to <agent>`,
  `note: <text>`, `started on <branch>`, or the fact's kind; `no change to your slices` with none. An agent or
  `--self` without `--changed`, or `--changed` with `--state` or `--owner`, is a usage error. Its `since` is the
  agent's last `slices --changed` or `poll`.

  **Every box imported, for every read** (slice-012e, Design 0; `src/sliks/reads/boxes.ts`): `sliks rx`, `owed`,
  `receipts`, `poll`, and the three views below are refused `BOX_NOT_IMPORTED` while any agent's box under the JSON
  store's root holds a `msg-<N>.md` with no row, naming the first box by agent and its lowest `N`, after the agent's own
  refusals and before anything is shown or marked; `tx` the same. A rendered page has its row, so it never counts.

  **The views** (slice-012e; `src/sliks/queries/views.ts`, the queries, and a CLI file each in `src/sliks/reads/`),
  reads that write nothing and are no look:
  - **`inbox --unread`** (`inboxCli.ts`): every agent with a message unseen, by name, `  <agent>: <n> unseen, the
    oldest <writer>/<N> @ <time> UTC`, or `nothing unseen`. It takes no agent, so the user's own shell can run it; a
    bare `inbox` is a usage error naming `--unread`.
  - **`sliks [--from <agent>] [--to <agent>] [--unseen] [--owed]`** (`listCli.ts`), the `sliks` group's own command,
    read when none of its others is named (the catalog's `own`): every message, oldest first, `  <writer>/<N> →
    <agents> @ <time> UTC: <first line>`, then `  (request)`, `  (supersedes …)`, `  (superseded by …)`, and a line
    under it for each agent it's to, `<agent>: seen <time>[; <response>][; answered by <writer>/<M>, …]` or `not
    seen`; `→ nobody` with none; `no messages`. `--unseen` and `--owed` need `--to`, `AGENT_REQUIRED`.
  - **`status [--agent <agent>]`** (`statusCli.ts`): what `view clankers` gives, below, and with `--agent` that one's line
    alone, whoever it is; `no agents yet` with none to show.
  - **`view`** (slice-039; `src/pages/views/`) lists the views there are, each with the question it answers. **`view roadmap
    [short|full] [--owner <agent>] [--state <state>]`** is the open slices, in an order to read them in: building, planned,
    no state, the backlog, a slice where its soonest open part is, and in each the one added first; open parts are set in
    under their parent, and a purpose's never shown. `short`, when none is given, is what's being built and what has an
    owner outside the backlog, with how many more are open; `full` is every open slice and all ten columns, and `--all`
    those that have ended too. A column no row can fill says `not built`, and under the table is the slice or backlog item
    that brings it: `NOT_BUILT_YET` (`roadmapHoles.ts`), whose line is taken out by the slice that fills it, and which says
    `overdue` once that has landed with the line still there. `view roadmap plan` is refused, `NOT_BUILT`. Nothing's drawn
    or cut, for a clanker to read; `--show-grid` draws lines for a person, and `--format markdown` is for a page.
    **`view conflicts [<slice>…]`** (slice-048) tries each slice's branch on `main` as it is now, with `git merge-tree`, and
    names the files that conflict; with none typed, every slice that's building, the first started first. It ends 0
    either way. A branch that isn't here, or a slice with no start kept, says it wasn't tried. Two branches that conflict
    with each other aren't found, nor work not committed. It changes no branch and no folder.
    **`view questions [<ask>] [--for <agent>]`** (slice-046b; `src/pages/views/asks/`) is what's asked and not answered yet,
    the oldest first, read from the asks' files, `backlogs/for-<agent>/from-<asker>.md` under the JSON store's root
    (`asksRead.ts`). One with no `Kind`, `Asked` or `Blocks` line is listed after, with what it lacks, and those put by for
    later are named last. An ask named is printed as it's written, open or closed. It opens no store and asks git nothing;
    with no JSON store it's refused, `JSON_STORE_REQUIRED`.
    **`view clankers`** (slice-046c; `src/pages/views/clankers/`) is every clanker and whom to poll: when each was last
    polled, how many messages it hasn't read, when it last ran a command, and the slice its last message was about. Those
    with a message unread are first, the longest since a poll before the rest. The times are from the `commandRan` rows,
    those not in the store yet among them; a hook's `poll --check` counts for neither. **`status`** gives the same, and
    `status --agent <agent>` that one's line, a person's too.
    **`view checks`** (slice-046f1; `src/pages/views/checks/`) is who has this computer's workers now, and who's waiting: a
    line a check, whose, of which slice and what for, the longest running first, whichever project's. One whose process has gone
    without a word is counted under them, never listed as running. A slice or a folder typed is only its checks, a folder's
    found though the SLICE column has its slice; one no check here was ever run of is refused, `CHECK_NOT_KNOWN`.
    **`--exit-code`** exits 0 with none there, 1 with one running or waiting, 2 unable, so a script can wait for a slice's
    check to end; 0 is also what one gives whose next check hasn't begun. It opens no store, and changes nothing: it's told by
    `dalbo-shared-dalbo-folder`, which `adapters/node/kept/checksLook.ts` alone imports, once it's asked for.
    **`poll <agent>|--self`** (Design 7; `src/poll/`) is the four under their headings, `## new`, `## owed`,
    `## receipts`, `## your slices`, each as its own command prints it, a blank line between; read under one held write,
    and the new messages marked seen, by id, once all four are shown, so a poll stopped on the way marks none. With
    nothing to do it prints one line, `nothing new for <agent> since <writer>/<N>` (`, none seen yet` where none was).
    **`--check`** marks nothing and is no look; **`--exit-code`** exits 0 with nothing to do, 1 with something, 2
    unable, its 1 kept as a done run (`Recording.found`). The poll's words are `src/poll/pollWords.ts`, apart, so
    `receipts` and `--changed` read a poll back as a look.

  **The poll hook** (Design 7, R13b; `src/poll/hook.ts`, `bin/pollHook.ts`) is a `UserPromptSubmit` hook: for a
  prompt that is the session's own `/dalbo poll` (`--self` or its clanker's name; `ping` too, while it's retired), it
  runs `poll` as typed, `--self` or the name, with `--exit-code --check` (slice-012e, answer 14), with the dalbo beside
  it, by `node`, and at 0 blocks the prompt, showing that run's lines, so a poll with nothing to do costs no model turn. At any
  other exit, when `poll` doesn't end in time, or with `DALBO_AUTHOR` unset, it lets the prompt through. **Each time it
  fires it says so in one line** (slice-012f, answer 80), `poll hook fired: `, then what happened: blocked, the line heads
  what's shown; going through, it's printed as `systemMessage`, for the person and not the model. For any other prompt,
  with `DALBO_CLANKER` unset, or when it can't read its input, it's silent. Its
  settings entry is `skills/dalbo-work/poll-hook.settings.json`, on here since slice-012f's
  switch-over (2026-12-22).

  **`pages render`** (slice-012c, R1) renders every page the JSON store's rows make again, through the write check:
  a page already what they'd write is left, one kept by hand is left and counted stale, any other written, each named
  (`  <path>: written`), then `<N> written, <M> current`; run after a template changes. **`--check`** writes nothing,
  names each page missing or stale by path, and exits 1 for any: a checkpoint's step before `records` is committed.
  A store with no JSON store is refused, `JSON_STORE_REQUIRED`. It opens the JSON store alone
  (`withOpened`, `src/commands/storeAccess.ts`), and walks it with `everyPage`, **sharing the store's lock**
  (slice-033b; `packages/store-json/src/pages/pagesShared.ts`): the logs are read under it, the pages made and compared
  without it, and those to write are written a turn at a time, a folder's pages a turn, the lock let go between
  turns. Each turn first compares the logs' text with what the pages were made from, and makes them again if
  another dalbo has written. Each turn takes the pages' lock first, then the store's, and lets both go (slice-033c). A render killed partway leaves whole pages; run it again for the rest.

  **`records checkpoint --subject <line> [PATH...]`** (slice-033b) commits the store whole on `records`, other
  dalbos held off while its files are staged: the logs, the pages, and `by-hand.md`, always; any other document
  only by its path, a file or a folder. It renders what's stale first, and what a write has left (`dalbo: pages rendered again: <N>`), stages
  under both locks, and commits once it's let go (`dalbo: committed <hash> on records, files <N>: <line>`). The
  journal, `pages-stale.jsonl`, `pages-to-write/` and a half-written `.writing` file are never staged, and a page kept by hand only
  when it's named itself. Refused, nothing committed: `NOT_ON_RECORDS`, `CHECKPOINT_MERGING`, `CHECKPOINT_STAGED`,
  `PATH_NOT_CHANGED`, `CHECKPOINT_NOTHING`, `CHECKPOINT_CHANGED`, `GIT_BUSY`, `COMMIT_REFUSED` with the hook's
  words, and `JSON_STORE_REQUIRED`.

  `.sqlite` is never Evolu's, and `.db` always is, in a folder of Evolu's own. Each type refuses the
  others' paths. Evolu's authors' files are encrypted: read them through dalbo, not `sqlite3`.

- **One store a command, `DevParityStore`** (slice-002a2, Design 1), over the two or three stores the
  config's `parity` entry names, every one there is (slice-003a3, Design 5): a write goes to SQLite, held
  open while the JSON store writes and then the author's own Evolu database, and kept once both have
  stored, so any of them refusing keeps nothing (slice-003a1). With a JSON store, `dalbo-store.lock` is
  taken first, before SQLite's write opens. SQLite's COMMIT failing after Evolu stored is its one gap,
  which the next write completes, as the refusal says; so is the JSON store's undo failing too, when it may
  hold them. **A write that was stopped between two stores is finished by the next one** (slice-062g): each is noted in
  `unfinished/`, in the store's folder, before any store has it, and whoever has the folder's lock to write next gives each
  store what it lacks, but another author's row in Evolu, which waits for its author. It's said on stderr; `slice add` or
  `sliks tx` typed again for the very same thing is refused once, `WRITE_FINISHED`. A read lists SQLite, every author's Evolu database in the folder (others' read only, never
  written, with no relay) and the JSON store, and gives the first one's facts when they agree. When they don't, the command refuses, `STORE_PARITY`, naming each fact and where it's
  missing. `DALBO_STORE` names a store of the folder's config by its id, whatever its type
  (`sqlite`, `evolu`, `jsonl-fs` or `parity`), one alone for tests and diagnosis; unset, the config's
  `parity` entry, or its one store; an id the config hasn't is refused, naming those it has
  (slice-003a3, part 4). **Evolu is every author's database in its folder, alone or in parity**
  (slice-030, item 175): its open reads the runner's own and each other author's, read only, writing to
  the runner's own, so Evolu alone lists what it holds with no relay running, as SQLite and the JSON
  store do; no other store, and no command, opens an author's database to make it so.
- **One that's refused a lock says who had it** (slice-033d1). Whoever has a lock leaves a note beside it, `<the lock's file>.holder.json`:
  its process, clanker and command's name, and since when. SQLite's is left only where the folder's isn't had round it. One that waits looks at
  the note as it starts, then every 200 ms (`watching`, `dalbo-facts`), so one long hold and many short ones are told apart; SQLite's `BEGIN` is
  waited for in turns for that. What can't look while it waits, an open or a migration, looks once as it's refused (`namedOnce`). The notes'
  files are `src/adapters/node/holderNotes.ts`'s, and one that can't be written or read changes nothing.
- **SQLite writes all or none** (slice-003a1, Design 3): a write is its own transaction, or, under
  `exclusive`, where every command writes, a savepoint, so a write refused partway keeps none of
  its facts even when the command goes on and the lock commits. A COMMIT that fails is undone and
  said, `CommitFailed`, a `StoreWriteError`. The SQLite store also holds a write open while the
  others write (`writeHeld`, opened through the `Facts` port's `openSqlite`, and timed as `sqlite
  writeHeld`), undoing it if one refuses. The JSON store's write is made under the lock's hold
  (`writeHeld`, through `openJson`, timed as `json writeHeld`), and gives what undoes it.
- **What a store holds: the 36 kinds of row** (slice-003a2a): `FACTS` is `KINDS`, in
  `packages/facts/src/kinds/`; the slice commands write `sliceAdded`, `sliceStateSet`, `sliceOwnerSet` and
  `sliceStartedOnBranch`, and `slices` reads them, a repo's own rows only (`repoId`, the store's
  repo id, `000000000000` under `TEST_DALBO_STORE_DIR`, where git isn't asked). **The author is in a
  row's id** (`factId(fact, author)`), so the same words by two authors are two rows. `init` writes
  `repoNamed` when the store has no name for the repo's id, or another; a store not brought up yet
  refuses it, and `init` says so and finishes. A row with no slice is named by its kind and id, in
  the parity words and `facts copy`'s; `facts export` and `facts import` name the kinds with rows,
  or say "no rows". Version 1's three kinds are kept in `src/facts/v1/`, to read only: only the
  migration imports them, held by the lint, and dalbo refuses to bring a store holding version 1's
  rows up in place, `facts migrate` rebuilding it instead.
- **Every store checks what it's given to write** (slice-003a2a, V2, V3): each fact by its kind's
  schema, every field and no other, before anything is written, so a store keeps only rows its
  schema takes (`checkFacts`, as `keep` has `checkKept`); and each word from one of the repo's lists
  (a slice's state, a label, a stage, a measure, found by the field's brand) on that list, refused
  `ValueUnknown` (`VALUE_UNKNOWN`) when it isn't, the pair passing it on as it is. A stage
  `line-<n>`, a command block's line, is on any list. The lists are checked at write and never at
  read: a row written with a word since taken off its list reads as it was written. A store is
  opened with its lists (`lists` beside the kinds in `SqliteSchema` and `EvoluSchema`), dalbo's
  defaults unless given (`DEFAULT_LISTS`: version 1's six states, dalbo's labels, no stages or
  measures).
- **A `rowLabelled` is held to its label's rules** (slice-012c, Design 1a and Design 7, B): each
  label's definition has `on`, `by`, `because` and `stands` (`LabelRules`, `rulesOf`). `on` and
  `because` are checked by every store at every write and every keep, an import's too (`checkLabelled`
  in `checkFacts` and `checkKept`; an import's rows read first, the zip refused `IMPORT_INVALID`
  naming the row, slice-012c, M5), refused `LabelRefused` with its code (`LABEL_NOT_HERE`, `REASON_NEEDED`,
  `REASON_NOT_TAKEN`, R10), the pair passing it on as it is; `by` and a label said already
  (`LABEL_NOT_YOURS`, `ALREADY_SAID`) by the writer before it writes (`writerRefusal`, over the
  message's addressees and the labels on the row; `standingOf`, each agent's latest), in
  `packages/facts/src/labelRules.ts`. The three responses, `accepted`, `declined` and `questioned`, are on a
  `slikWritten`, by an addressee, once each (`stands: once-per-agent`, R11), a second `ALREADY_SAID`.
- **Each store declares its batches** (`batches`, slice-003a1): `all-or-none` (SQLite, Evolu, the JSON
  store, the tests' memory store), a refused write keeping none of its facts; or `completable` (parity), a
  refused write that copying the facts over completes. Evolu measures every fact before its first
  upsert, and refuses a write with one over its `maxMutationSize`, naming it. The contract suite
  (`packages/facts/shared-test/shared-store/factStoreContract.ts`) holds each store to what it declares.
- **`facts copy` refills a lost or short store from the others** (Design 5; slice-003a3, Design 5), between
  the stores the config's facts are in, two or three: SQLite and the JSON store each take what any other
  holds, each fact as its own author, with its id (`keep`); the running author's own Evolu
  database takes their facts, never another author's, whose gaps are listed for them
  to copy. It copies, and never patches. A store lost it fills, where every other command is
  refused `STORE_MISSING` (slice-003a2c, choice 9): a SQLite file in `dalbo-store-filling/`, closed,
  then renamed into place under the lock, so one stopped partway is still missing; Evolu's folder
  made again under new secrets, what a relay holds under the old ones lost. An unreadable SQLite
  file is set aside by the `mv` its refusal prints, then filled. A JSON store listed and not there
  (`<root>/store`) is filled under the same lock by one write, whole by its journal. With one store it says there's
  nothing to copy between, and looks at nothing more.
- **Adding a JSON store to a store folder is done by hand** (slice-003a3, Design 6; devalbo: "no
  command for adding stores yet... manual config of store file is fine"). With no dalbo command
  running, in `dalbo-store.json`:

  1. Add an entry to `stores`, its `root` the folder `store/` goes in, an absolute path, and its
     `version` the same as the other entries':

     ```json
     {
       "id": "jsonl-fs",
       "type": "jsonl-fs",
       "config": { "root": "/<the records worktree>/docs/dalbo/system-of-record" },
       "version": { "name": "<as the others'>", "hash": "<as the others'>" }
     }
     ```

  2. Add `"jsonl-fs"` to the `parity` entry's `config.stores`. With one store there and no `parity` entry,
     add one, naming both: `{ "id": "parity", "type": "parity", "config": { "stores": ["sqlite", "jsonl-fs"] } }`.
  3. Run `pnpm dalbo facts copy`. Until then every other command is refused, `STORE_MISSING`, naming it.
     It says each fact copied, and `pnpm dalbo slices` then reads the stores current.

  A mistake in the edit is refused, `STORE_CONFIG_INVALID`, saying what; a wrong `root` isn't known to be
  wrong, so read the path `STORE_MISSING` names before copying. `withStoreAdded` (`tests/helpers/across/storeAdded.ts`)
  is the same edit as a function, as the tests make it.

- **A config written before slice-022b is put right by hand** (slice-022b, B1 and B3): the JSON store was
  `json` until then, its type and the id `init` gave it. An entry of type `json` is refused,
  `STORE_CONFIG_INVALID`, the line `stores[N].type: should be "jsonl-fs": "json" is the JSON store's old name`;
  with no dalbo command running, change its `type` to `"jsonl-fs"`, and its id and the `parity` entry's
  `config.stores` too if they say `json`, as `DALBO_STORE=json` then names no store. The name is `JSONL_FS`
  (`packages/facts/src/stores/storeWhere.ts`), declared there alone.

- **`facts export <zip>` writes every row of the store to one zip** (slice-003a2d), a CSV a kind,
  `<kind>.csv`, its columns `id` and `author` first, then its fields as `schema.ts` names them, its rows in time
  order, then by id, by their characters' codes; an empty cell is null. It reads the store as `slices` does, the
  pair refused when its stores differ, Evolu read as its open gives it, every author's database, synced or not
  (`facts/everyEvolu.ts`; cl-rv1's finding 1; slice-030), and writes nothing to it; the zip is written new, refused over a file,
  `EXPORT_EXISTS`. Last in it, `manifest.json`: the repo, the store's version (the newest migration of
  the dalbo that wrote it, its name and hash), and each file's rows and SHA-256, which `facts import` checks
  (`checkedZip`). The zip is written by dalbo itself (`src/facts/export/`, web APIs alone): every file stored, not
  compressed, dated 1980-01-01, so the same facts give the same bytes from any store, on any machine. But for one case: a fact two authors wrote before syncing, the same fields at the same time. Evolu's zip keeps it under the author first by their characters' codes, the pair's under SQLite's, the first to write, so for that fact alone the two may differ (slice-003a2d, What went differently).
- **`facts import <zip>` builds a new store from an export** (slice-003a2d): the store
  `DALBO_STORE` names as a type, `sqlite`, `evolu` or `parity`, there being no config yet to name it
  by its id (the pair unless set), in the store folder, which must hold none
  (`IMPORT_NOT_EMPTY`). The zip is checked against its manifest, and must be from a dalbo this one
  knows and from this repo (`IMPORT_INVALID`, `IMPORT_WRONG_REPO`), each `rowLabelled` taken by its
  label's `on` and `because` (`IMPORT_INVALID`, naming the row; slice-012c, M5), at this dalbo's version, or
  the one before slice-012c's: that one's rows are read with its kinds, and an older dalbo's rows
  among them rewritten as `facts migrate` rewrites a store's, each written row labelled `migrated` by
  whoever imports, each old id's new one said, and the store checked against those rows, not the zip
  (slice-012c, R8; round 7, 24: "Rewrite on import"). An older dalbo's zip still is refused
  `IMPORT_OLDER`, naming its migration, to be imported by a dalbo at it and brought up with `facts
  migrate`. Each author's rows are kept
  as theirs, with the ids the zip gives (`keep`, slice-003a2a, Design 2), Evolu's in each author's own database, its secret made new: a rebuild only, into a new
  folder (Design 4's amendment; `facts copy` still writes only its runner's). It's built apart, in
  `dalbo-store-importing/`, exported again and compared with the zip, file by file, then moved into
  place with its config, as `init` writes one; one that doesn't export as the zip is dropped,
  `IMPORT_CHECK_FAILED`, the folder left as it was but for the lock's empty file. **A JSON store too**
  (slice-012c, item 166; R9): `DALBO_STORE` takes `init`'s five, and `jsonl-fs` or the trio takes
  `--root` by `init`'s rules (asked in a terminal, `ROOT_REQUIRED` elsewhere, refused for a store with
  none). Its JSON store is built apart with the others, at a root of its own in
  `dalbo-store-importing/`, checked by export with them, then its `store/` moved to `<root>/store/`,
  which must hold none (`IMPORT_NOT_EMPTY`, before and under the lock), and its pages rendered there
  by `pages render`'s function, through the write check (cl-albo1 msgs 499 and 504).
  A zip from slice-012c's version or later is read as it is, since no migration after it changes a row, only what one
  may say (slice-033a).
- **`facts migrate` brings an older store up to this dalbo's version** (slice-003a2c, Design 2),
  one store a run, the one `DALBO_STORE` names (the pair refused, `STORE_REQUIRED`, saying the run
  for each), under the folder's lock, judged again there; a current one it says is, and leaves.
  First a backup, beside the store folder in `backups/<repo>-<repo id>-<store>-<time>`, called
  `-partial` until it's whole: SQLite copied through SQLite (`VACUUM INTO`, while a first
  connection holds `BEGIN IMMEDIATE`, so no other process writes until the copy is whole), each author's
  Evolu database as of one moment, with what SQLite keeps beside it, copied again till it's held still, then the secrets, and the
  relay's database by SQLite's own backup (slice-062b), each with the store's permissions, and the config beside it. One that never
  holds still within the lock's wait is refused, naming whose, and nothing is migrated. Then SQLite's missing migrations, all or none; or each author's Evolu database opened
  and asked one thing, which makes the tables a new fact needs. **An older dalbo's rows are
  rewritten in place, behind that backup** (slice-012c, R8): on SQLite every row is read from its
  tables before its migrations run (`checkedRowsIn`, in `readOld.ts`), then each old row deleted and
  the rewritten kept in one transaction; on Evolu every author's
  database read with the older kinds beside these (`adapters/node/kept/evoluIn.ts`, Evolu dropping no table or column),
  then in each, the old rows it holds marked deleted and its author's rewritten rows written in one
  batch, the `migrated` labels in the runner's, and a row whose author's database isn't here
  refused, nothing written. Each old id's new one said, as the JSON store's are; so a migration may
  now delete rows inside a store. Last, the config's version for the store. Stopped at any step, `MIGRATE_FAILED` says what was changed: nothing, or nothing lost,
  naming the backup. Over 3 of a store's backups, it lists them, oldest first with sizes, for the
  person to delete once the store's checked; one left `-partial` it says to delete, and doesn't
  count. A whole one a stopped run left, at the version the store still has (read from the config
  copied with it), it names as the store as it was before, the one to keep. A refusal for a lost or unreadable store with none left to fill from names the newest
  backup, and the `mv` a refusal prints quotes its paths.
- **The JSON store is brought up by reading it, its old rows rewritten** (slice-012c, Design 7, A
  and R8): `DALBO_STORE=jsonl-fs facts migrate` reads every row in its logs, rewrites the rows an
  older dalbo wrote into this dalbo's kinds (`src/facts/migrating/logsUp.ts`, over `rewrite.ts`,
  and written by the store's own `rewritten`), each written row labelled `migrated` by the runner, every row naming a changed id
  rewritten with it, and says each old id's new one; then moves its config's claim to the newest; no
  backup, its history being git's. The rewrite goes through the store's journal, each log it touches
  written whole, so a run stopped partway is finished by the next open's replay and a rerun writes
  the same. A row of no kind any dalbo had is refused, `MIGRATE_ROW_INVALID`, naming its log and
  line, and nothing is changed.
- **A store missing the migration that rebuilds is rebuilt, in two runs a person stands between**
  (slice-003a2a, implementation 5). The first, `facts migrate`, under the folder's lock, reads every
  store in the config as version 1 wrote it, SQLite from a copy, Evolu with every author's database,
  a version-1 table a store hasn't got as no rows; a pair whose stores differ is refused
  `MIGRATE_STORES_DIFFER`, and a row the classifier can't make `MIGRATE_ROW_INVALID`. It writes
  `old.zip`, `new.zip`, `review.md` and `steps.json` to `dalbo-store-migrating/` in the store
  folder, changing no store, and prints each store's second run, the hash the first 12 of
  `new.zip`'s SHA-256. Run again, it makes them again, saying the review before is replaced; once a
  store is rebuilt, it's refused `MIGRATE_HALF_DONE`. The second, `DALBO_STORE=<store> facts migrate
  --reviewed <hash>`, once a store, under the lock throughout: refused with no review
  (`MIGRATE_NOT_STARTED`), a hash not `new.zip`'s (`MIGRATE_NOT_REVIEWED`), or a store not
  `old.zip`'s any more, looked at before the build and again before the moves
  (`MIGRATE_STORE_CHANGED`). The new store is built from `new.zip` in `dalbo-store-importing/` and
  must export as it, byte for byte; then `steps.json` names the store moving, the old one is moved
  whole into `backups/`, with a copy of the config and both zips, the new one moved in, and the
  config's version written last. Between those, every command that opens the stores, `init`, `facts
  copy` and any other `facts migrate` is refused `STORE_PARTWAY`, and the next second run makes the
  moves that are left. The folder is removed when the last store is done. Evolu's secrets are new;
  the old go aside with the old store. `STORE_OLDER`, for such a store, names the first run alone.
- **Until the release, only `main`'s dalbo on the shared store** (slice-003a2c, Design 4). The
  shared store is known by its folder, the one dalbo uses with no variable set, each link followed,
  whatever variable named it. A dalbo that isn't released finds it older `STORE_OLDER` with its
  second words ("which isn't released: …", run `main`'s dalbo on it, or set `DALBO_STORE_DIR`), and
  is refused `facts migrate` there, `DALBO_UNRELEASED`. Released is asked of dalbo's own checkout,
  not the repo it's run on (`Code.landed`): its commit on the first-parent line of `main` and
  nothing uncommitted in the folder of any of its packages, a new file included (`OWN_FOLDERS`, `src/workspace/shipped/ownFolders.ts`; slice-031b); git failing is never released;
  a dalbo installed as a package, its `package.json` not tracked, is. Git is asked only for an
  older store in the shared folder, and never with `TEST_DALBO_STORE_DIR` set. The main checkout
  is on `main`, and a slice is started with its dalbo, in the main checkout, which makes the folder
  it's to be built in:

  ```sh
  cd <the main checkout>
  pnpm dalbo slice start <slice> --plan-from <draft> --in <the new folder> --author cl-ops1 --asked-by devalbo --because "devalbo: <their words>"
  ```

- **Every command judges its store folder before it opens a store** (slice-003a2c, Design 1, step
  4), once, from its config and whether each store's files are there, opening none of them (slice-062), and opens only what's
  current: the opens take a judged store, never a folder. SQLite's own list of migrations is asked by its package as its file is
  opened, before the other stores are, and again at each read and write, so one that a newer dalbo brought up since, an old
  one put back, an empty one or somebody else's is refused before anything is written to any store (`store/refusing/`). A folder with no `dalbo-store.json` is
  `STORE_NOT_SET_UP`, saying what's in it and to run `dalbo init`; then, the first trouble said,
  `STORE_WRONG_REPO`, `STORE_CONFIG_INVALID`, `STORE_DIVERGED`, `STORE_UNREADABLE`,
  `STORE_UNLISTED`, `STORE_OLDER` (one store a run, by `facts migrate`) and `STORE_MISSING` (filled
  by `facts copy`). Only the stores the command opens are judged, so one of the pair isn't stopped
  by the other's trouble. Judging takes no lock, so a command beside `init` is never kept waiting.
  SQLite is opened as it is, never migrated: `makeSqliteStore` makes one.
- **`dalbo init` sets a store folder up** (slice-003a2c, Design 1): it says what it found (nothing, or the stores an older dalbo made,
  each at the version it reads), asks in a terminal which to keep (`jsonl-fs` first, then `sqlite`, `evolu`,
  and, for developing dalbo, the pair, `parity`, or all three, `trio`), or takes `--store`, and is refused
  `STORE_REQUIRED` with neither. The JSON store's root, the system of record's folder, has no default
  (slice-003a3, Design 6): it's asked too, or is `--root <folder>`, read from where dalbo is run and kept
  absolute, its links followed, and is refused `ROOT_REQUIRED` with neither; a `store/` already there, as in a
  clone, is kept as it is. Under
  the folder's lock it looks again, makes whole what it keeps and isn't there, and writes
  `dalbo-store.json`; a store it finds it keeps at its version, unchanged, and one it isn't told to
  keep it leaves and names. On a folder with a config it says what that holds and changes nothing.
- **Every command run is recorded** (slice-013a): reads too, a usage error and words dalbo doesn't
  know too, as a `commandRan` signed by its author: the words as typed and as dalbo read them, how
  it ended and its refusal's code, how long it took, dalbo's commit, the catalog's blob, the
  machine (`DALBO_MACHINE`). A write's row goes in its own write; a read's waits in the pending
  file (`~/.local/share/dalbo/pending/<repo id>.jsonl`), written in at its author's next write,
  each row once; a drain left by a run that's gone (`.draining-<pid>-<random>`) is taken in by the
  next write, anyone's (slice-012b). Each line is a file of its own beside that one (slice-033a), named
  from it: written whole as `.writing-<pid>-<random>`, renamed `.waiting-<pid>-<random>` to be seen, and
  taken by renaming it `.draining-…`, so nothing is added to a file another command may be taking. What
  a run's locks came to waits with it, and is kept as `measured` rows about it. With no author, nothing is kept. Each command is declared once, through
  `recorded` (`src/recording/`), which is what keeps it; every option and argument is marked
  `safe` or `withheld` where it's declared, and one not marked refuses to load.
- **No secret kept in a command's record** (slice-012a): what's kept of the words, as typed and as
  read, a block's lines, why it was run and a block's error, is scrubbed first, each secret put as
  `<withheld>`, or `<withheld: a relay address>` where its kind can be said. In a command dalbo
  read, a withheld option's value (`--relay`'s) is put by its place, and anything with a secret's
  shape, anywhere, by its kind: a relay address, a login (in an address, or `user:password@host`), a
  private key, a token (by its issuer's prefix, a JWT's form, after `Bearer`), a named secret's
  value (`password=`, `token:`, `API_KEY=`, and a password's name glued at a name's end, `PGPASSWORD=`). That's best effort: a password typed alone, as a stray
  word, has no shape and is kept; `npm:foo@1.2.3` and `mailto:` addresses are taken as logins. In a
  command dalbo couldn't read, only what's known safe is kept: the words naming it, each option's
  name as typed (a dash or two, a letter, then letters, digits and dashes; a key's `-----BEGIN`
  isn't one), `--` among them, and the value of an option it marks safe when that option's own
  brand takes it and it has no secret's shape (`--owner cl-vk7`, `--onto main`, `--since
  2026-12-14`; `--owner ws://u:p@h:9/` is `--owner <withheld>`); a withheld option's value is put by
  its kind (`--relay <withheld: a relay address>`); every other word is `<withheld>`, a run of them
  one, the value of an option whose brand takes any text (`--because`, `--note`, `--title`,
  `--name`) too. Its limit: a secret that fits a brand and has no shape, a lowercase password typed
  as `--owner`'s value, is kept. **A command past the most its row keeps** (8,000 characters, read
  from `commandFreeTextSchema`) is refused before it runs, `COMMAND_TOO_LONG`, its row kept as a
  command not read; nothing kept is ever cut: a line a scrub takes past the most is kept as one not
  read, and a block's lines as one `<withheld>`. Each of a block's lines is read as its command is,
  by Optique, once scrubbed too. A row waiting in the pending file is scrubbed as it's written in;
  one already in a store isn't changed. `node packages/dalbo/bin/scrubCheck.ts <export zip>
  [--pending <file>]… [--text <file>]…` looks for what the scrubber would take, in an export,
  pending files, each with every file beside it named from it, and text files, and prints the rows read by kind and by file, and each it would
  change, by its kind, id and field (a pending row by file, line and field; a text file's by file
  and line), never what's in it: it exits 0 when it read rows and would change none, 1 when it would
  change some, and 2 when it can't read what it's given, an export with no row or an empty text file
  among them.
- **The secrets scan** (slice-024), `secrets-scan` in `pnpm check`: `scrubCheck.ts --repo --allowed
  secrets-scan-allowed.approved.json` reads every file git has or would add (new files before they're
  added, ignored ones never), but `archive/` and `docs/dalbo/system-of-record/`, and stops on each
  match of the scrubber's (a link read as git commits it, its target's path, never followed), by file, line and kind, never its text or a hash of it. Empty files and
  ones gone from the working copy are counted; a file it can't read, git failing, or nothing to read
  exits 2. **A match devalbo has accepted as no secret has a row** in that list, at the repo's root:
  its file, the SHA-256 of the text matched, why, and devalbo's words. The same text in the same file
  passes wherever it moves; changed, or in another file, it stops again. A row that matches nothing, a
  row listed twice, a private key's, and one for a file under `tests/` or the features fail the check.
  **To add one,** once devalbo has accepted the line: `node packages/dalbo/bin/scrubCheck.ts --row
  <file>:<line> --allowed secrets-scan-allowed.approved.json` prints a row for each different match on
  it, alone on stdout, its `why` and `approved` left to fill in; left blank, the list is refused. The
  contracts: [the scan](../../docs/dalbo/features/secrets-scan-repo.feature), [a row](../../docs/dalbo/features/secrets-scan-row.feature).
- **Why, and who asked, on every command:** `--because "<why>"`, `--prompted-by <slik>` and
  `--asked-by <agent>` are kept on the run's row and change nothing it does; `--keep-output` keeps
  what it printed as a file under dalbo's folder, its place and git blob on the row.
- **`dalbo usage`** (slice-013a, Design 5): what's been run in this repo, from the pending files
  and then the store, a line a command, its runs, done, refused and failed, its median and longest time;
  by `--command`, `--agent`, `--since` (an ISO date, or a time in UTC). With `--block <id>`, a
  block's last run, a line each, passed, failed or not run. With `--locks` (slice-033a), what each
  command waited for the folder's lock, SQLite's and the pages', and how long it held them, a line a command and
  lock: its runs, those refused, the median and longest wait and hold. With `--trouble` (slice-033d), the reports of
  trouble left on this computer, a line a trouble and command: how many, the longest, who held the lock in most of them and
  with what, and the worst one's file; and the commands that were killed, `killed`, by the latest's; `--json` gives it whole. That opens no store, so it works while the store is stuck.
- **When something's wrong dalbo leaves a report** (slice-033d), and says so on a last line on stderr, begun
  `dalbo: trouble:`: a lock refused, or had after more than 5 s; a hold, or a command, past its longest time, `longest` in its
  catalog entry; a store's fault: which store, what was wrong in dalbo's own words (`SQLite error 1811: a trigger refused the row`), on that
  line too, and the row it was over, or none for a store that can't be read; an error dalbo doesn't know; a command that ended before it was
  done, with nothing left to wait for. A store's fault says whose database or which file it was, what was being written and which
  stores have it; every report says what the command is allowed, and `inWords` says the whole in a sentence (slice-033d2). It's a JSON file in `trouble/`, in dalbo's own folder for the repo: each wait and who had the lock, each hold by its
  steps with the time in none of them, and the time in none outside a hold; what was still going, which says so; the load, and how long a small write took. None of the command's words are in it. It's
  kept for 14 days, 200 a day at most. A command past its time is told of as it runs, and goes on. Under
  `TEST_DALBO_STORE_DIR` there's none, unless `TEST_DALBO_TROUBLE_MS` gives every limit in ms.
- **A command that was killed is logged by the next to have the lock it left** (slice-062g): it can say nothing itself, but its
  note is still beside the lock, and its process is gone. One file in `trouble/` for each killed process, by when it had the
  lock, whoever finds it first: which locks, what it was writing by kind and how many, and, once a later write has dealt with
  that, which stores had it whole. It means "it ended with a lock", whatever ended it; one killed with none leaves nothing to
  find. Nothing's said on stderr (`src/recording/trouble/killed/`, `src/adapters/node/kept/killedLog.ts`).
- **Where a test's dalbo spent its time** (slice-031i): each program of `bin/` adds one line, as it ends, to the file that
  `TEST_DALBO_TIMES_FILE` names, read under `TEST_DALBO_STORE_DIR` alone: its waits for locks, programs, stores and its own work, and
  how long it wanted a core. A file that can't be written changes nothing. `pnpm scenarios:times` adds them up.
- **`dalbo check`** (slice-003a4) runs the repo's own checks before a step, `--before review` as `pnpm check` has it, and keeps the run.
  dalbo doesn't know the checks: the root's `package.json` names a program that does, `"dalbo": { "checksBy": ["node", "<its file>"] }`, and dalbo
  starts the one in the worktree it's typed in. **Its exit code is the answer.** The two talk by a file of JSON lines, `--told-in`, by
  `src/commands/check/dalboCheck.contract.ts`; a program that exits 0 with those lines wanting, or saying otherwise, is `not a pass`. dalbo still exits as
  the program did, 0 among them, so `dalbo runs` is what says whether a run was a pass.
  - **It opens no store,** so none can hold it up, and none has to be there. What's kept is two logs in dalbo's own folder for the repo, never cut:
    `check-runs.log.jsonl`, as a run begins, at each stage and as it ends; and `check-results.log.jsonl`, each check in each package, with how
    long it took and waited. Where they can't be written it says `not recorded`, and why, and the checks run. A run's report is a folder of
    its own beside them for thirty days: how it began and ended, what the program told, and what else the program puts there. This repo's puts
    moon's own report of each run of moon, `moon-<what for>.json`. What was printed isn't kept.
  - **A run is its commit's pass** only where it's whole, by the step that's asked for, every file was committed as it began, and nothing had moved by its end.
  - **One with nothing to run,** as `--before next-edit` where nothing has changed, says which commit it's the same as, and the pass that has.
  - `"dalbo"` in `package.json` takes `checksBy` and no other key: an older dalbo refuses one it doesn't know, so a key is added a land before it's used.
- **`dalbo runs`** (slice-003a4) lists the runs this computer has kept, the newest twenty: whose, before which step, the commit, and how each ended;
  by `--commit` and `--agent`. With a run's id, that one, with its stages, each check, and the command to run it again.
- **`dalbo cmd <id> -- <line>…`** (slice-013a, Designs 6, 11, 12, 19, 20): a block given to the
  maintainer, run a line at a time, stopping at the first that fails. Each line is `dalbo …` or
  `pnpm dalbo …`, run in the same process; git with `switch`, `add`, `commit`, `merge`, `branch`,
  `log`, `status`, `diff` or `worktree`; `echo`; or `cd` from the root. No shell runs a line. The
  whole block is checked first, and a line it won't run, `git push` among them, refuses it,
  `CMD_LINE_REFUSED`, nothing run. It keeps a `command-block` run, a stage a line, with each dalbo
  line's row naming it.
- **Evolu syncs through a relay.** `dalbo relay` serves one on port 4398; a command that opens
  Evolu with none running goes on, its facts syncing the next time. A relay whose connection is open but
  hasn't said it's synced within 5 seconds as a store opens is refused, `RELAY_SLOW`, naming the relay and the
  wait, since other authors' facts may be missing; nothing is written (slice-022a, A17). Tests give
  the wait as `TEST_DALBO_SYNC_WAIT_MS`, read under `TEST_DALBO_STORE_DIR` alone.
- **SQLite is opened one way** (slice-033): `openedSqlite`, in `packages/store-sqlite/src/sqliteFile.ts`, the only file in any `src/` that
  may import `node:sqlite` (the lint rule). Its wait for another's lock is there from the first statement on. How long
  dalbo waits for a lock, the store folder's or SQLite's, is a `LockWait` given to whatever waits, never a default: ten
  seconds, or in a test `TEST_DALBO_LOCK_WAIT_MS`, read under `TEST_DALBO_STORE_DIR` alone. Past it, `StoreLocked`,
  naming which lock was held.
- **An author's Evolu database is there whole, or not at all** (slice-033): made with its secrets in a folder of the
  maker's own, `making-<author>-<pid>-<unique>` in the Evolu store's folder, by an Evolu platform of its own that ends
  before the file is linked to its name, never over one another command made first (`packages/store-evolu/src/node/madeWhole.ts`).
  A dead maker's folder is cleared at that author's next command, and a backup leaves them out. A secret an older dalbo
  left empty is an error naming its file.
- **Evolu alone writes under the store folder's lock, and lists from its files** (slice-033): two commands by one author
  write one database, so each write, keep and `exclusive` waits for the lock (`packages/store-evolu/src/folderLocked.ts`); in a
  pair or the trio parity's order holds instead, and Evolu takes none (`Facts.openEvolu`). **Every set of stores takes that same
  lock first, then SQLite's** (slice-062f): by the JSON store where there is one, and by `Facts.lockedIn` for SQLite with Evolu. A list never answers from
  Evolu's cache, and looks each time for the authors with a database there (`packages/store-evolu/src/otherAuthors.ts`), so
  what another command wrote while the store is open is read.
- **A command reads first, and holds the store only to write** (slice-033c): `readThenWrite` reads the kinds it names with
  no lock, all of one moment, and it works out what it can and prints; then, under the lock, it's given what's been added
  since, decides again by both, and writes. `readOnly` is for one that never writes. A command has no `exclusive` and no
  `write` of its own (`src/commands/signed/`), so nothing slow comes back under the lock.
- **A gap between the stores is looked for twice** (slices 033, 033c): a read takes no lock, so it can list one store
  before another command's write and the next after it. A gap is looked at again by its rows' ids alone, first with no
  lock and then under it, and `STORE_PARITY` is said only for one still there; a row no store has any more was a write
  undone, and is no gap (`packages/store-combined/src/shortReads.ts`). A list by itself, for a command that only reads, is made
  again whole under the lock (`looks.ts`).
- **A lock held past its wait is `STORE_LOCKED`, said in one place** (slice-033): the store folder's or SQLite's, met at
  the look, the open, a list, a write or a migration's step, it's thrown as `StoreLocked` and refused by `runRecorded`
  for every command, exit 2; no command catches it. It doesn't say nothing was written: a command that wrote and then
  lists can meet it.
- **Whatever waits is given its clock** (slice-033, the software principles' 14): `Clock` for a lock's tries, `AlarmClock`
  for the relay's wait, which can be cancelled. Only `realClock` touches a real timer; a test steps its own by hand
  (`steppedClock`), so its result never depends on the machine's load.
- **A store closes by `await using`** (slice-033): a `FactStore` is an `AsyncDisposable`, with no `close` to forget, and
  several opened together go into one `AsyncDisposableStack`, closed in the reverse of opening, each of them though
  another's close fails. A close that fails never hides what the command failed on: the refusal is said, then `dalbo:
  closing the store failed too: …` on stderr, with the refusal's exit. When the command did all it was asked, a failed
  close is a crash, exit 2. In a function with `await using`, a promise returned is `return await`ed, or the store
  closes before it's settled.
- **A crash exits 2, never 1** (slice-033): 1 is `poll --exit-code`'s "something to do". What's thrown is printed whole
  on stderr, its stack and causes too (`src/adapters/node/exit.ts`).
- **A read lists the boxes' files before the messages' rows** (slice-033): a message's file is written after its row, so
  one sent as the read runs is never a file with no row; `BOX_NOT_IMPORTED` is said only of one that truly has none
  (`importedRowsIn`, `src/sliks/rx.ts`, which every read goes through).
- **Node as `.nvmrc` asks** (slice-002a1): a command on an older Node is refused before anything
  is opened, `NODE_TOO_OLD`, naming both versions and saying `nvm use`; `help` runs on any. The
  whole version is compared (slice-029): `.nvmrc`'s `26.15.1` refuses 26.14.0 and 26.15.0, its `26`
  takes any 26. Outside a repo, or with an `.nvmrc` that isn't a version, it runs.
- **Help from the catalog** (slice-016a, step 5): `dalbo help` is each command's usage line as Optique
  writes it, under the catalog's groups, then the options every command takes, once (`src/cli/commands.ts`);
  `--help` on any command or group is Optique's page of it, the catalog's line, each option's and argument's,
  the values one of a few takes, and the command's longer words under them. Exits 0, needs no author and no
  store, and is kept as a run of `help`. Every command line is read by Optique's runner
  (`runParserSync`), by its first word's parser, so a mistake is said in Optique's words, its suggestion
  kept (`or()` over every command would lose it); the usage, `ROOT`, is every command's parser as one.
- **Exit codes:** 0 done, 2 unable. An error prints `dalbo: <CODE>: <what's wrong>`, then what to
  do on a line of its own, indented two; what's wrong, wrapped, carries on indented four, so it
  never reads as what to do (slice-002a1, Designs 13 and 17). `slices`' notes go under their
  slice's line the same way. A command dalbo suggests is whole: `pnpm dalbo …` (Design 16), with
  `--author` when the suggesting command was given it and without when `DALBO_AUTHOR` named the
  author (slice-002a2, Design 2). A refusal that comes with output (a plan that couldn't be written) prints
  the output on stdout and itself on stderr (Design 21), wrapped and colored as stderr's own
  terminal wants, so `> plan.md` leaves the refusal as it would be. A value dalbo can't read is `VALUE_INVALID`,
  naming the values it takes, or the value's rule, without the usage (Design 22). Its words are an Optique message:
  on a terminal, what was found in bold, options in cyan and commands to run in green, the same
  styles as the rest (one table, `src/adapters/paint.ts`), wrapped to the terminal's width; plain
  and unwrapped elsewhere. Every refusal and note is a message (`slice add`'s and
  `slice assign`'s since Design 22).
- **Its own timings, when asked** (slice-002a1): with `DALBO_TIMINGS` set, a command prints after
  its output, on stderr, how long each store's open, writes, lists and close took (SQLite and
  Evolu apart), each git command by its first word, the waits for the folder's lock and SQLite's write lock and the
  holds of each, added up (slice-033a), and the whole, in milliseconds. The stores and
  processes are wrapped where they come in (`src/adapters/timings/`), so no command changes.
  Last, `compile cache: on`, or `off` (slice-031c).
  With `DALBO_TIMINGS=holds` it says each hold of a lock by itself too, by its steps, and the load (slice-033d): what a
  stress try over its gate prints of each command.
- **A start doesn't work out again what hasn't changed** (slice-031c): each bin turns Node's compile cache on before it
  loads anything else, in `node_modules/.cache/dalbo` in dalbo's own package, so each worktree has its own, git ignores
  it, and nobody sets a variable. Node keeps each file by its own text, so an edit is run as edited at the next command. Where it
  can't be written, or is damaged, dalbo goes on without it and says nothing. `NODE_DISABLE_COMPILE_CACHE=1` turns it
  off; it's safe to delete at any time. What a bin does is in `bin/run/`, by the same name.
- **dalbo is built by one command, and each build says what it is** (slice-045b): `pnpm dalbo:build`, from the repo's root,
  makes a build in a folder of its own in `packages/dalbo/dist/`, or in an empty folder that's named after it; nothing is
  cached. It's all dalbo reads as it runs, JavaScript in `app/bin/`, `defaults/`, `schemas/` and `skills/`. One in `dist/` has
  its outside libraries in it too, `zod`, `@optique/core`, `drizzle-orm` and Evolu's two; one in a folder named runs from
  anywhere they're installed beside it. **A library dalbo's `package.json` doesn't name, or names at another version than the
  package of ours that imports it, is refused,** and named.
  - **`dalbo --version`,** alone, on any Node, with no author and no store, says when it was built, from which commit, whether
    that had landed on `main`, and its content's hash; or that it's run from its source. It's kept as a run.
  - **The hash is of each file built and of `pnpm-lock.yaml`,** so the same source gives the same one, in whatever folder,
    and the time and the commit aren't in it. It's exact for our own code alone: what the outside libraries use in turn is
    settled where they're installed.
  - **A build knows it's one without `build.json`,** by a constant put in its code, and never asks git which it is, since
    git would answer for the repo it's installed in. With `build.json` gone it says it can't tell.
  - **On a store others share, a build has to be of what landed:** its commit on `main`, and nothing uncommitted in dalbo's
    folders or the lockfile as it was built. Any other is `DALBO_UNRELEASED`, and so is a source in no checkout.
  - **A build writes nothing in its own folder as it runs:** its compile cache is in `node_modules/.cache/dalbo` in dalbo's
    package, the checkout's or the one installed. One with no `package.json` above it keeps it in its own folder.
- **The build in use, and who runs it** (slice-045d). It's switched off until somebody is put on, and then nothing's changed:
  `pnpm dalbo` and the poll hook run the source of the folder they're typed in.
  - **`pnpm dalbo:build` tries what it made before it's used:** each of its bins is started, on a throwaway store. One that
    runs is put in use, named in `dist/in-use.json`; one that doesn't is removed, what went wrong is printed, it ends 1, and
    the one in use goes on. In the main checkout it's refused before it's made where the commit isn't on `main`, or something
    of dalbo's isn't committed. The build before is kept, and one gone out of use an hour, for a command still running in it.
  - **`pnpm dalbo:build --back`** puts the newest one before it that runs in use. The ones passed over, and the one gone back
    from, aren't gone back to again. Where the store has been brought up to a newer format since, the ones before are refused
    by it, and going back isn't the way.
  - **`pnpm dalbo:use` says which build is in use and who it's on for.** `pnpm dalbo:use built --for cl-ops1` puts one agent
    on, by `DALBO_CLANKER`, and `pnpm dalbo:use built` everyone; `pnpm dalbo:use source --for cl-ops1` takes one off, and
    `pnpm dalbo:use source` everyone. It's so from the next command. It needs no build and no library, so it works whatever
    state they're in; with its file gone or unreadable, it's on for nobody.
  - **Whoever it's on for runs the main checkout's build, in every worktree too,** so `pnpm dalbo` there isn't what's being
    written there.
  - **`pnpm dalbo:dev` is the source of the folder it's typed in, on a store of its own,** `packages/dalbo/dist/dev/`, made the
    first time, the JSON store alone. It never reaches the shared store, whatever the shell names, and says on stderr which
    it's on. It writes to real git all the same: a `slice start --in` makes a real branch. Remove its folder to begin again.
- **Color on a terminal** (slice-002a1): slice ids bold cyan, each state its own color (planned
  yellow, building blue, landed green, dropped gray), names and notes (people's own words) in
  italics, what's wrong with a started branch in magenta, and the maintainer's git commands green;
  dalbo's own lines plain. None when the output isn't a terminal (a pipe, a file, the tests) or
  `NO_COLOR` is set. Node's `util.styleText`, in `src/adapters/paint.ts`.

## Where the code is

| Folder                                                 | What                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `bin/scrubCheck.ts`                                    | Looks for secrets kept the old way, in an export, pending files and text files (slice-012a); in every file git has or would add, the secrets scan (`--repo`, slice-024); and prints the row for a match accepted (`--row`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `bin/dalbo.ts`                                         | The binary: turns the compile cache on, then loads `bin/run/dalbo.ts`, which runs the command line and exits once its output is flushed; the hooks and the secrets scan are the same (slice-031c)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `bin/build.ts`                                         | Builds dalbo with vite, in `bin/building/`: a build's content, `build.json` last (slice-045b), its libraries, its trial, and which is in use (slice-045d)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `src/cli/`                                             | The command line (Optique), its usage, and what it prints; dalbo's own `option` and `argument` (`args.ts`), a value refused said whole in dalbo's words (slice-012b)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `src/recording/`                                       | Every run recorded (slice-013a): `recorded`, the one way a command is declared (`recorded.ts`), the run kept (`run.ts`), its row (`row.ts`), its words as typed and as read (`typed.ts`), scrubbed of secrets (`scrub.ts`, slice-012a), read once, each word's part, held to Optique's own by a property test (`reader.ts`, slice-012b), the marks (`marks.ts`), the conditions (`conditions.ts`), the pending file (`pending.ts`), the four of every command (`why.ts`), output kept (`output.ts`), and `dalbo usage`'s table (`usage.ts`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `src/secrets/`                                         | Secrets by their shape (slice-012a): the table, a kind a row, where each starts and ends (`shapes.ts`); and `bin/scrubCheck.ts`'s judging, rows read by kind and by file, each it would change by where it is (`check.ts`); and, in `scan/`, the secrets scan's (slice-024): what it's asked (`asked.ts`), git's list split (`files.ts`), each match as data (`matches.ts`), the accepted ones (`allowed.ts`), the repo's scan (`repo.ts`) and a row made (`row.ts`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `src/commands/`                                        | What each command does, through the ports, so tests run them on fakes; `cmd/`, a block read and checked (`block.ts`), run and kept (`runBlock.ts`, its rows `blockRows.ts`) and shown (`blockView.ts`); `starting/`, a slice started in a folder dalbo makes (`startIn.ts`): what's there already and whose (`foundBefore.ts`), its steps printed for a person (`printSteps.ts`) or run (`runSteps.ts`), with no lock held and kept (`stepsKept.ts`), then the rows; `store/`, `init`, `migrate`, `export` (Evolu alone read with every author's database, `everyEvolu.ts`) and `import` (its zip's rows read back in `importRows.ts`), and the judging every command's store goes through (`judged.ts`, its refusals' words in `refusals.ts`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `src/adapters/`                                        | The ports (processes, files, `Code`, the stores, `paint`) and their Node versions; `Code` is where the code is kept, asked by intent, and `git/git.ts` gives it over [`dalbo-version-control-git`](../version-control-git/README.md), which is what knows git (slice-066), given the programs dalbo runs by (`git/startsPrograms.ts`). A slice's start is one list of steps, made there, and printed for a person or run, whichever its caller hands over                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `src/adapters/node/`                                   | Node's own implementations of ports dalbo's core defines (slice-003a3, chosen 10): the JSON store's file operations (`fileOps.ts`), a commit's files as a scenario's folder has them (`committedFiles.ts`), how a run ends (`exit.ts`), and programs run (`processes.ts`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `src/workspace/`                                       | Which dalbo this is, its build and its own folders, in `shipped/` (slice-045b); and the workspace's config (slice-043): `config.json` under the JSON store's root, on `records`, a section a subject. Each section is a file in `sections/`, its shape, what's shipped and what each setting does; `declared.ts` puts it in the one list, `sections/every.ts`; `judge.ts` alone decides what's in force; a command reads one by `ctx.workspaceConfig.read(section)`, and the JSON store its flag by the same reader. `configCli.ts` is `dalbo config`. Also where dalbo's own folders and shipped files are.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `src/facts/`                                           | What each store is given (`storeHolding.contract.ts`), and the folders below. What puts two or three stores together as one, `DevParityStore`, is [`packages/store-combined`](../store-combined/README.md) (slice-062f), which `src/adapters/opening/parity.ts` gives its stores. What a fact is, its id, its kinds and the `FactStore` each store implements are [`packages/facts`](../facts/README.md); each store is a package of its own: [`packages/store-sqlite`](../store-sqlite/README.md), [`packages/store-json`](../store-json/README.md) and [`packages/store-evolu`](../store-evolu/README.md), whose lint fences are theirs. What dalbo asks of a store is in [`packages/store-interface`](../store-interface/README.md), which names none (slice-062a): SQLite's package is imported by `src/adapters/` alone. `node:*` is only in `layout/`'s files that read and write the folder, and `migrating/readOld.ts`                                                                                                                                                                                                                                                                                                                                        |
| `src/facts/export/`                                    | What `facts export` writes (slice-003a2d): a kind's rows as a CSV (`csv.ts`), the manifest and its checks (`manifest.ts`), and the zip, written and read back with web APIs alone (`zip.ts`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `src/commits/`                                         | `records checkpoint` (slice-033b): its contract (`checkpoint.contract.ts`), what it does in order (`checkpoint.ts`), which files it may take (`checkpointPaths.ts`), its refusals (`checkpointRefusals.ts`), and its words (`checkpointCli.ts`); which branches conflict with `main` (slice-048): its contract (`conflicts.contract.ts`), and the tries (`conflicts.ts`); and a merge's message checked (`mergeMessage.ts`). What both ask of version control is `dalbo-version-control`'s (slice-066)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `src/catalog/`                                         | The command catalog (slice-016a), its built commands (R12): the data, TypeScript, literal to the compiler (`options.ts`, the options and groups; `commands/`, the commands, a file a group); its zod schema and the types inferred from it (`schema.ts`); what its shape can't say, each word once in its place, a named option there, an argument never withheld, each issue at its path (`refine.ts`); and the one way it's read, refused whole with a line a fault saying where (`read.ts`), the data parsed once at load (`catalog.ts`, `CATALOG`); each entry by an id typed from the data, so an id it hasn't doesn't compile (`ids.ts`); the commands dalbo suggests and the options its messages name, written from the catalog's words, a suggestion naming only options its command takes (`said.ts`), and no word of the catalog's spelled anywhere else in `src/`, a test; and each option, flag, argument and command built from its entry, its word, help and mark the catalog's, the code naming it by an id the compiler checks against the data and giving the value's schema and placeholder (`parsers.ts`). A command proposed and not built isn't here: it's kept free-form, in JSON, where the repo's config will say (item 146). Web APIs alone |
| `src/pages/`                                           | The JSON store's pages (slice-012c, Design 2), each kind a query function from the rows to a structure under its zod schema (`slices.ts`), and a template, a TypeScript function from that structure to the page's text (`templates/`, R7); `sliks.ts`, the sliks' three; `paths.ts`, a page's path from its row and back, a message's taken only as its own page's (`msg-007.md` isn't); `touched.ts`, the pages each fact type's rows touch; `kinds.ts`, a page's text from its path; `marks.ts`, each agent's mark, an icon and a colour from its name's hash (FNV-1a), so a page shows a message's source at a glance; `render.ts` and `renderCli.ts`, `pages render`; `views/`, `dalbo view`'s: which slices and in what order (`roadmapRows.ts`), what isn't built and where what brings it stands (`roadmapHoles.ts`), the words (`roadmapPrinted.ts`), the commands (`viewCli.ts`), over `view.contract.ts`; `view conflicts`, which slices it tries (`conflictsCli.ts`) and its words (`conflictsPrinted.ts`), the tries themselves in `src/commits/`; `views/asks/`, `view questions`, over `questions.contract.ts`; `views/clankers/`, `view clankers`, over `clankers.contract.ts`; `views/checks/`, `view checks`, over `checks.contract.ts`             |
| `src/sliks/`                                           | Messages as facts (slice-012c): `label.ts` and `labelCli.ts`, `label`, held to a label's rules (`packages/facts/src/labelRules.ts`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `src/facts/landing/`                                   | Where a slice's work has got to, worked out in one place (slice-059): one of nine answers, as being built, landed on `main` or dropped, with the questions it went through. The rule (`landing.ts`), pure, and which slice another is on; the table it goes by (`landingTable.ts`); that table drawn, whole or with one slice's way marked, for the page in `docs/dalbo/slice-lifecycle.md` (`landingDrawn.ts`); and many slices asked at once, git asked one time for them all (`landingsOf.ts`, by `dalbo-version-control`'s `BranchesAt`). Nothing asks it yet: slice-059a is the first                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `src/facts/layout/`                                    | What's in a store's folder, read, judged, set up, backed up and brought up (slice-003a2c): `dalbo-store.json`'s schema (`config.ts`), reading it in dalbo's words (`configRead.ts`), the folder looked at, no store opened (`look.ts`), a folder's version by its config against this dalbo's, and a SQLite file's by its own list once it's opened (`version.ts`), dalbo's one writer's lock, `dalbo-store.lock`, held for a command (`lock.ts`; the lock itself is `nodeLock`, `packages/store-sqlite`'s), and what `init` finds, offers and writes (`setUp.ts`), a store made whole and the config written (`make.ts`), a store's backups made and listed (`backup.ts`) and a store brought up (`bringUp.ts`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `src/facts/migrating/`                                 | A version-1 store rebuilt (slice-003a2a, implementation 5 and 6): its rows read from a copy (`readOld.ts`, a store's Node code), written as `old.zip` holds them (`oldFiles.ts`), each classified into the kinds (`classify.ts`), a note read into a label (`notes.ts`), the review a person reads (`review.ts`) and `steps.json` (`steps.ts`); a run that stopped between SQLite's migrations and its rewrite, finished from what it kept, or the backup an older dalbo made (`storeUp.ts`, one order for every store, slice-062b; `stoppedBackup.ts`, slice-062); the two runs themselves are `src/commands/store/`'s `reviewing.ts` and `rebuilding.ts`; and old rows rewritten into this dalbo's schema, one code path for `facts migrate` on every store and `facts import` of an older export (`rewrite.ts`, slice-012c, R8): each `slikWritten` without `replacesSlikId`, so under a new id, the relations from `slikAnswers` and `replacesSlikId`, every row naming a changed id rewritten in turn, each written row labelled `migrated`                                                                                                                                                                                                                      |
| `src/facts/v1/`                                        | Version 1's three kinds (`slice`, `sliceUpdate`, `sliceStarted`), kept to read only (slice-003a2a, chosen 11): a version-1 Evolu store (`stores.ts`, its ids worked out without the author, `versionOneIdOf`), for the migration that rebuilds one and the tests that make one. SQLite's rows are read as they were written, by its package, so its old tables are the tests' alone. Only the migration imports them, held by the lint                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `schemas/`                                             | `dalbo-store.schema.json`, the config's JSON Schema for an editor, and `facts/`, a JSON Schema a kind of row: made from their zod sources by `pnpm --filter dalbo schemas:generate`, never edited, and held equal to them by a test, which names a file that differs                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `defaults/`                                            | `labels.json`, the labels dalbo ships, each with what it means, whether it expects an answer, whether it blocks at entry, and its rules (`on`, `by`, `because`, `stands`): written by `schemas:generate` from the table in `packages/facts/src/repoLists/labels.ts`, an array of words on one line as the formatter leaves it, held equal to it byte for byte; its git blob, worked out by Web Crypto as `git hash-object` gives it, is what a `rowLabelled` under them names                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `tests/unit/`, `tests/integration/`, `tests/property/` | Unit tests on the fake context, the only ones counted toward coverage; the real binary on a store of its own, and generated cases, each run apart (slice-014, `vitest.*.config.ts`), and `tests/integration/steps/`, the steps of [the commands' contracts](../../docs/dalbo/features/README.md), each scenario a test on all the stores together (`scenarios-on-paired-stores`), every row compared across them after it, and on one store alone where it could differ there: always for a few, for the rest in `pnpm check:all` (slice-031d, `tests/helpers/sets/`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `tests/integration/pairs/`                             | The tests of two things that must agree (slice-012f, answer 14; slice-047g): a port's fake and its adapter held to one set of cases, as `Code.filesAt`'s (git, the `.code` folder, the fake), each naming its two by a tag, `joins:code+its-fake`. Run by `integration`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `tests/stress/`                                        | Many real dalbos at once on throwaway stores (slice-031e): the steps of [the stress cases](../../docs/dalbo/features/stress/README.md), what runs, kills and judges their tries, and `list.ts`, `pnpm stress:list`. Its own run, `stress` (`vitest.stress.config.ts`), in `pnpm daily` and never in `pnpm check`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `shared-test/`                                         | What a test needs to open a store as a command does, `dalbo/shared-test`, for [`packages/store-tests`](../store-tests/README.md) alone, the tests of the stores together (slice-031b)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |

Every string is a brand (`dalbo-brands`, [`packages/brands`](../brands/README.md)), parsed where it comes in.
Coverage is held at 100%.

## Its design

The design records are still the archive's, in
[`archive/dalbo/docs/design/`](../../archive/dalbo/docs/design/) (001 first; 018 for the two
stores; 019 for the move into this repo; 021 for the command log). How the promoted code was cut and
why is in [slice-001's plan](../../docs/dalbo/plans/slice-001-promote-minimum.md).
