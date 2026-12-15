# slice-003a3: the JSON store, a third in parity, its pages

Branch `slice-003a3-json-store`. Onto slice-003a's branch. Designed by cl-albo1; built by cl-vk7, signing as `cl-vk7`; verified by cl-rv1; the plan reviewed by cl-rp1. Decided by devalbo.

Affects: `packages/dalbo`: facts (a store of files, its config type, its journal), then the pair made a trio (`devParityStore.ts`), then commands (`dalbo init`, `facts copy` filling a store added by hand, `slice start`'s `from`), then the pages rendered on write; `docs/dalbo/features/` (a set for it); formats.md (amended); the records worktree's `docs/dalbo/system-of-record/store/`.

This document is the story of the branch: why it was made, what was decided, how the work went,
and how it ended, landed or stopped. The plan proper (design and contracts, implementation,
validation) is approved before work starts; once it has, it changes only by amendments agreed with
devalbo, and what goes otherwise is assessed in "What went differently from the plan, and why"
(docs/AGENT_CONDUCT.md §13).

**State: design approved by devalbo, 2026-12-13** ("yes"), after cl-rp1's two rounds. This is its design and contracts; cl-vk7 writes its implementation and
cl-rv1 its verification, apart, once it's approved.

## Why this slice

devalbo's top priority with the message tool (2026-12-13: "the file based json store and better
message tool are my top priorities"; "JSON store first"). dalbo's facts are in SQLite and Evolu,
on one machine, unreadable without dalbo; the record a repo keeps should be files a person can read
and git can keep (devalbo, 2026-12-11: "JSON with .MD renderings store is going to be the default
store for burn-in since it's easiest to inspect with human agent"). formats.md designs it (21, 22,
"Where each fact is kept in the JSON store"): logs of JSON Lines, one fact a line, under one folder,
with pages rendered for people. This slice builds it, on slice-003a2's store config and facts, and
the message tool (items 25 and 59) is built on it after.

## Interview

devalbo's, 2026-12-13, by cl-albo1, in three rounds; the rows in `slices/slice-003a3/notes.md` on
`records`, carried here.

| When       | Asked                                          | Answered, in their words                                                                                                                        | Leads to                                                                                               |
| ---------- | ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| 2026-12-13 | Where the JSON store lives, for "my machine"   | "for now, it's my machine and we should support that... from a store perspective, the store shouldn't care if the folders are persisted in git" | A folder anywhere it's given; the store never asks git or commits (Design 1).                          |
| 2026-12-13 | The store a new repo gets                      | "The JSON store (Recommended)"                                                                                                                  | `dalbo init` offers it first (Design 6).                                                               |
| 2026-12-13 | Where this repo's lives                        | "In the records worktree (Recommended)"                                                                                                         | `docs/dalbo/system-of-record/store/` there (Design 1).                                                 |
| 2026-12-13 | Who commits its files                          | "Your checkpoints, for now (Recommended)"                                                                                                       | The records checkpoints (Design 1).                                                                    |
| 2026-12-13 | How much rendering                             | "Slice pages and the roadmap"                                                                                                                   | Design 7.                                                                                              |
| 2026-12-13 | Stopped halfway through a command's facts      | "All or nothing"                                                                                                                                | A journal (Design 3).                                                                                  |
| 2026-12-13 | This repo's stores                             | "All three in parity (Recommended)"                                                                                                             | The trio (Design 5).                                                                                   |
| 2026-12-13 | The facts already held                         | "Filled when it's added (Recommended)"                                                                                                          | by hand, then `facts copy` (Design 6).                                                                 |
| 2026-12-13 | The four starts with a full path               | "Written as they are (Recommended)"                                                                                                             | Written exact; `slice start` keeps a path from the repo's root (Design 8).                             |
| 2026-12-13 | When the pages are rendered                    | "On every write (Recommended)"                                                                                                                  | Design 7.                                                                                              |
| 2026-12-13 | What the rendered roadmap shows                | "What facts know, now (Recommended)"                                                                                                            | Design 7.                                                                                              |
| 2026-12-13 | Split it?                                      | "One slice"                                                                                                                                     | One plan.                                                                                              |
| 2026-12-13 | The rendered list of every slice's name        | "slices.md is fine"                                                                                                                             | `slices.md`, the hand-kept `roadmap.md` beside it (Design 7).                                          |
| 2026-12-13 | A new repo's JSON store, not told where        | "no defaults, user has to give root system of record dir"                                                                                       | `--root` required, asked in a terminal; the store in its `store/`, the pages beside (Designs 1, 6, 7). |
| 2026-12-13 | Adding a store to one set up                   | "no command for adding stores yet... manual config of store file is fine"                                                                       | By hand: the entry written into `dalbo-store.json`, then `facts copy` fills it (Design 6).             |
| 2026-12-14 | Every command run (`commandRan`), kept in git? | "keep commandRan in the json store"                                                                                                             | Design 2's log by day, under `store/`, committed with the records' checkpoints                         |

## Goal

- A store of files: each fact a line of JSON in a log, under one folder, readable without dalbo,
  committed by whoever keeps the folder.
- This repo writes SQLite, Evolu and JSON together and reads them compared; the JSON store, in the
  records worktree, holds every fact there is.
- Each slice has a page, and there's a page of every slice, rendered from the facts as they're written.
- A new repo's `dalbo init` offers the JSON store first.

## Done when

- [x] The JSON store passes the store contract suite, as SQLite and Evolu do, `batches` `all-or-none` (Design 3). **Ticked:** the contract suite over the JSON store, part 3's unit tests (`ea9fda4`); cl-rv1's sign-off 1.
- [x] Every fact type written and listed back the same, under the same id, its line valid by slice-003a2a's JSON Schema files (Design 2). **Ticked:** P1 (`jsonListsBack.test.ts`, `38ef025`) and J2, each mutation-checked (sign-off 1).
- [x] Stopped at each point of a write, the store holds all of the command's facts or none, after its next open; a torn last line dropped and said (Design 3). **Ticked:** J3, a real write killed three times, the torn journal both ways, a torn line said once a command (`bbc24aa`); part 3's unit property, stopped at each operation and the replay.
- [x] The trio: every command's facts written to the three and read compared; a gap in any said, as the pair's are; `facts copy` fills any from the others (Design 5). **Ticked:** W1 (COPY-09), J4, the parity set on three stores (`38ef025`).
- [x] A JSON store added to this repo's pair by hand, as Design 6's words say, then `facts copy`, holds every fact with its author, the trio then current: a scenario, and the rehearsal on a copy (Design 6). **Ticked:** W3 (COPY-10) and E1, by cl-rv1 on a copy, 179 facts, each kind's count SQLite's (sign-off 1).
- [x] `dalbo init` offers JSON first and makes it at the root given; with `--store json` and no `--root`, refused (Design 6). **Ticked:** W2 (INIT-04, INIT-05) and J1, `ROOT_REQUIRED`.
- [x] Each slice's page and `slices.md` rewritten by every write that touches them, each equal to what its facts render, formatted, by a test (Design 7). **Ticked:** the golden pages, part 8 (`710dbbf`, `73efe16`), and J5.
- [x] `slice start` keeps a plan's path from the repo's root (Design 8). **Ticked:** part 9's unit tests (`9db0ee1`) and E1, from `packages/dalbo` and from outside the repo.
- [x] A feature set, `features-json`, every scenario passing in it (Validation). **Ticked:** the set, H1 to H3 (`38ef025`); IMPORT-01 to 03 skipped there with why, a JSON store from a zip being backlog item 98.
- [x] `DALBO_STORE` names a store by the id its config gives, whatever it is, and an id that isn't there is refused, naming those that are (**added, 2026-12-13**, moved from slice-003a2c by devalbo, "yes"; cl-rv1's check for it is written, `tests/integration/storeRefusalsHeld.test.ts`, expected to fail until then). **Ticked:** V20, `storeRefusalsHeld.test.ts`, unmarked and passing.
- [x] formats.md amended (Design 9). **Ticked:** `724c312`, read at the sign-off.
- [x] The timings below measured. **Ticked:** below, by cl-vk7, from an export.
- [x] Reviewed by cl-rv1 at its head and approved; `pnpm check` passes, coverage 100%. **Ticked:** signed off at `bbc24aa`, standing at `1692f24` (sign-off 2); `pnpm check --force` at this hand-off's head.
- [x] **The command catalog and the docs brought up to date,** in the same work (devalbo, 2026-12-14: "yes, add catalog and other doc updates part of standard slice review/implementation work"): each command this slice adds or changes, in `docs/guide/commands.md` as built; the data pages, README, features and processes with it. **Ticked:** the catalog's rows, the README, features and AGENTS.md on this branch (sign-off 1). The data pages, concepts' Store and `stores.md` are on `records`, uncommitted, for the next checkpoint.

## Design and contracts

1. **A store is a folder; git is someone else's** (devalbo: "the store shouldn't care if the folders are
   persisted in git"). The JSON store reads and writes files under the folder its config names, and
   nothing else: no git, no commit. Its entry in `dalbo-store.json` (slice-003a2c's), a new type:

   ```json
   { "id": "json", "type": "json", "config": { "root": "/…/dalbo-mono-repo-records/docs/dalbo/system-of-record" }, "version": { … } }
   ```

   Its `root` is the system of record's folder, which the person gives, never a default (devalbo,
   2026-12-13: "no defaults, user has to give root system of record dir"): the logs are under its
   `store/`, the pages beside them (7). The one type whose folder may be outside the store's own: an
   absolute path on this machine, which the config, per machine and never in git, may hold. Its version is the facts' schema it was written at,
   as the others'. For this repo, the records worktree's `docs/dalbo/system-of-record/` ("In the records
   worktree"), its `store/` committed by the records checkpoints ("Your checkpoints, for now"), taken
   with no dalbo command running, and `store/journal.jsonl` in `.gitignore` (cl-rp1's 4); dalbo
   committing its own writes is later, outside the store.

2. **The files** (formats.md 22 and its table). One fact a line, appended, never rewritten:
   `{"type", "id", "author", …its fields}`, its keys in RFC 8785's order, so a line is the fact's canonical
   form with its id and author; valid by slice-003a2a's JSON Schema of a stored line. Under the folder,
   formats.md's logs: `slices/<slice>/slice.log.jsonl`, `slices/<slice>/decisions.log.jsonl`,
   `agents/agents.log.jsonl`, `runs/<yyyy-mm-dd>.log.jsonl`, `candidates/<yyyy-mm-dd>.log.jsonl`; a fact
   whose log can't be told, its day's: `days/<yyyy-mm-dd>.log.jsonl` (amended 2026-12-14, cl-rp1's msg 55, 1: formats.md
   names no general folder by day; `commandRan`, the sliks, `workSpent`, `measured`, the labels and `repoNamed` go
   there). **`decisions.log.jsonl` waits** for a kind that's a decision: none of today's is, so nothing is written
   there, and Design 9's amendment to formats.md says so (cl-rp1's 2). Nothing else is in `store/` but the journal (3) and `pages-stale.jsonl` (7). A purpose
   subslice's facts go in its parent's slice folder, under its own id. Listing reads every log; a fact
   already held, by id, isn't appended again.

3. **All or nothing, by a journal** (devalbo: "All or nothing"). A write, under the writer's lock
   (slice-003a2c's `dalbo-store.lock`, in the store's folder): the command's facts written whole to
   `journal.jsonl` in the JSON folder and flushed; then each appended to its log and flushed; then the
   journal removed. **Replayed only under the lock** (cl-rp1's 1): a reader that finds a journal
   takes the lock and looks again, waiting for it as any writer does, and refused `STORE_LOCKED` if it's held past the
   wait, since a write may still be running; once held, a journal still there is
   a write stopped partway: whole, its facts are
   appended where they're missing, by id, then it's removed; torn, it's removed and nothing of it kept,
   since no log was touched before it was whole. **A log's torn last line** (stopped mid-append) is
   dropped on read and said, on stderr, once a command however many times it reads the log (amended 2026-12-15,
   cl-rv1's msg 107: "once a read" said one torn line four times in one `slices`), in these words (amended 2026-12-14, cl-rp1's msg 55, 3: Design
   11 promised words and gave none): `dalbo: <log, from the root>: its last line was torn, a write stopped partway;
   dropped (<n> bytes)`; under the lock, before the replay appends, the log is cut back to its last
   newline, so the replayed line never joins a torn one (cl-rp1's 2). **A line that isn't the last and isn't a valid fact** (not
   JSON, not valid by its kind's schema, a merge's markers, a hand edit) is never dropped and never repaired:
   every command reading the store is refused `STORE_UNREADABLE`, naming the log from the root, the line's number
   and why, and saying what to do: put the line back from git (`git log -p` on the log), or move the JSON store's
   `store/` aside and fill it from the others with `facts copy` (amended 2026-12-14, cl-rv1's review of the
   implementation, 6: the design was silent).
   **Flushed whole:** each file written and the folder it's in synced, so a made or removed file
   survives a crash too (cl-rp1's 6). So a command's facts are all
   there, or none, once the store is next opened; a reader mid-write may see some (readers optimistic,
   item 72). `batches: "all-or-none"`.

4. **What it costs.** Reading lists every log: at this repo's size (about 60 facts), small. A list of one
   type reads every file; an index is for when the timings show the need.

5. **The trio** (devalbo: "All three in parity"; formats.md 21: the JSON store the system of record).
   The pair's `DevParityStore` becomes one over the stores its `parity` entry names, two or three: a
   write to each, all or none where each can be, completable across them as the pair is (the gap said,
   `facts copy` finishing it); a read of each, compared, every gap said with the store it's missing from.
   SQLite's write held open until the others have taken it, as today for Evolu. The order of writing,
   and which gap is said how, is cl-vk7's to design. **The JSON store is what's kept** (21): a lost SQLite
   or Evolu is filled from it.

6. **Making it, and adding it** (devalbo: "The JSON store (Recommended)"; "Filled when it's added").
   - **`dalbo init`** offers `json` first, then `sqlite`, `evolu`, and the pair or the trio for developing
     dalbo. The trio is `--store trio` (amended 2026-12-14, cl-rp1's msg 55: its config's `parity` entry naming the
     three; the pair stays `--store parity`). **The JSON store's root has no default:** `init` asks for it in a terminal, and with `--store
     json` it's `--root <folder>`, refused without it.
   - **Adding a store is by hand, no command yet** (devalbo: "no command for adding stores yet...
     manual config of store file is fine"): its entry written into `dalbo-store.json`, its version the
     others', and its id into the `parity` entry's list. The next command then finds it listed and
     not there, so missing (cl-rp1's 3: the JSON store is there when `<root>/store/` is; its version, as
     Evolu's, is the config's claim; and slice-003a2c's refinement widened, a `parity` entry naming two or
     three stores, one of each type), and refuses as slice-003a2c has it, naming `facts copy`, which fills it with every
     fact the others hold, each with its author ("Filled when it's added"). **Its loss is said in the others' words**
     (amended 2026-12-15, cl-rv1's msg 107, 2: ALL-26 is one scenario over every set): `store isn't in <root>, and dalbo-store.json
     says it was made`, as `dalbo-db.sqlite isn't in <folder>` is, the root and folder given as values. **The `parity` entry names every store
     there is** (amended 2026-12-14, cl-vk7's msg 107, "yes", cl-albo1 msg 300): a store listed in the config and left
     out of `parity`'s list would take no write and never be compared, so the config is refused, naming the one left
     out (`the parity entry names every store there is: not json`). Parity is over the stores it names, any two or the
     three: SQLite or Evolu need not be one of them. This repo's, at or after
     slice-003's interim landing, done by devalbo, rehearsed by cl-rv1 on a copy, the edit given as words
     to follow. A command for it is the backlog's.

7. **The pages, rendered on every write** (devalbo: "Slice pages and the roadmap"; "On every write"):
   - **A slice's page,** `slices/<slice>/slice.md` beside the slice's other documents (on `records`, the
     slice's folder there): its name, parent, state and owner, its start and plan, every fact about it
     from its logs, newest last.
   - **`slices.md`** (devalbo: "slices.md is fine"), at the top: every slice by parent, its state and owner ("What facts know,
     now"); order and "needs first" wait for item 36's facts, the hand-kept `roadmap.md` beside it.
   - Each says it's rendered, from which logs, and is never edited by hand. Rewritten by each write
     whose facts it shows, after the facts, under the same lock. **A page that can't be written** is said,
     the facts kept, and named in `store/pages-stale.jsonl`; every write rewrites the stale pages first,
     and removes their names once written (cl-rp1's 5). **Formatted as written:** dalbo writes what the format check passes, held by a test
     (slice-003a's notes, from bfg's merge tool).
   - Written under the JSON store's root, beside `store/`: for this repo, `docs/dalbo/system-of-record/`.

8. **The facts already held, and paths from now** (devalbo: "Written as they are"). Every fact is written
   exact, the four `sliceStarted.from` with full paths among them. From this slice, `slice start` keeps a
   plan's path from the repo's root (the messages' rule, devalbo, 2026-12-13), and a file outside the repo
   by its name alone.

9. **formats.md amended** (cl-rp1's 7, widened): 9b ("the JSON store commits its own paths by name"),
   its chart's "one commit a write, on records", line 949's "dalbo commits its own writes under the
   lock", and 003a1's "by its commit" become: the store writes files and no commits, all or none by its
   journal, committed by whoever keeps the folder; `dalbo/branches.json` (922, 950) is no longer where the
   store is found, its config is; and 21's "the default" is this repo's parity, a repo's own being one
   store, the JSON store offered first.

10. **Room for the message tool** (items 25 and 59, after this): a message is a fact, its log by its
    sender, rendered as the boxes are now (`sliks/messages/by-<agent>/msg-<N>.md`). Designed then, not
    here; nothing here may make it harder. **No dependency added or upgraded.**

11. **Contracts named for testing** (cl-vk7's testability pass, its msg 76, as planning 1.3 asks; devalbo, 2026-12-14: "IF IT'S HARD TO TEST, REWRITE IT TO BE EASIER TO TEST!"), taken in by cl-albo1; what the store does is unchanged:
    - **The store's durability contract is a port of file operations, in order:** read, append, write whole, cut back to a length, remove, list, and sync a file and its folder. Node's adapter is one implementation; an in-memory one records each operation and can stop after any of them. So 3's "stopped at each point of a write" is a unit property: for each point, the store reopened holds the command's facts all or none. That the OS keeps a synced file is trusted, not tested.
    - **The lock is a port,** take and release, its wait timed by the context's clock, so 3's `STORE_LOCKED` past the wait is a unit test with a stepped clock; SQLite's lock stays Node's implementation.
    - **Pure cores, each a contract:** which log a fact goes in, **by the day of the fact's own time, UTC, never the clock's** (2, which left it unsaid); a log's text to its facts, a torn last line cut; the journal and logs to what a replay appends, cuts and removes; the trio's lists to the gaps, each naming its store (5); a slice's facts to its page, and every slice's to `slices.md` (7).
    - **The pages are held to golden pages** in a folder `pnpm check`'s format step covers, never by running the formatter in a test (7).
    - **Under `TEST_DALBO_STORE_DIR`,** the JSON store's root is a folder in the test's own, named in its config, and its pages are read from there (6).
    - **From cl-rv1's pass** (its msg 78): under `TEST_DALBO_STORE_DIR`, **`TEST_DALBO_NOW` sets the binary's `now`**, as the git seam answers `Code`, so a scenario names a log's day and matches a page whole, across midnight too; **the JSON root is a fixed folder beside the store's**, `<test folder>/records/`, so the steps find it without the config, and "nothing was written" covers it and its pages; **adding a store is one pure function**, the config and an entry to the config with it added, zod-checked, used by the step, named in the guide's words, and called by the command to come; the feature sets' words name the trio (`to sqlite, evolu and json`), and "the stores hold N" counts three in the parity set; **a torn line is said on stderr**, its words given.

**Brought to the redesigned data, 2026-12-14,** by cl-albo1, a clarification, no meaning changed: 36 kinds of row now (`docs/guide/data/`), not formats.md's. `sliceStarted.from` is `sliceStartedOnBranch.planDraftedIn`. Each kind goes to Design 2's logs as before: a slice's rows to its folder, an agent's to `agents/`, a run's and a candidate's by day, **and every kind with no slice and no log of its own by day**: sliks, `commandRan`, `workSpent`, `measured`, the labels. The pages rendered here stay slices and the roadmap; the boxes' pages are slice-012's.

## Implementation steps

cl-vk7's, in `implementation.md` on `slice-003a3.implementation`, brought together with the verification
on `slice-003a3.reconciliation` (`planning.md` 3, as amended 2026-12-13).

## Validation

### 1. Automated

`pnpm check`: typecheck, lint, format, coverage at 100%, every package.

### 2. The scenarios

cl-rv1's, in `verification.md` on `slice-003a3.verification`, written without reading the
implementation. A fourth feature set, `features-json`, beside the three, and the parity set's three
stores.

Running them by hand is never required, and allowed (devalbo, 2026-12-10: "Never required,
allowed"), in a store of its own, never the shared one.

## Timings

From dalbo's own timings, before and after, on a copy of the shared store with the JSON store added:
`slice add` and `slices` (a write to three stores, a list of three, the pages rewritten); `facts copy` filling it
on the copy; and `pnpm check` whole.

**Measured, 2026-12-14, by cl-vk7** (cl-albo1 msg 312: not a copy, which would carry the shared store's Evolu
secrets, but a scratch store, `TEST_DALBO_STORE_DIR` set, from `main`'s `facts export` of the shared store, 179 rows;
a relay of its own; deleted after). Before: `main`'s dalbo at `8639a4b` on the pair. After: this branch's at
`73efe16` on the trio, the JSON store added by hand as the README says. Wall time, three runs each:

- **`slice add`:** before 460, 439 and 447 ms; after 526, 514 and 508 ms, about 65 ms more, the JSON store's
  write, its journal and two pages.
- **`slices`:** before 403, 396 and 412 ms; after 410, 416 and 421 ms. The JSON store's own list, 2 ms.
- **`facts import`** of the export: 1000 ms before, 1062 ms after. **`facts copy` filling the JSON store:**
  1235 ms, 179 rows, 43 pages.
- **`pnpm check --force` whole:** 3 min 5 s at this branch's base (`main` merged in), 3 min 42 s at `73efe16`,
  the JSON store's tests and the pages' among the 37 s more.

## Verification record

One row per step: its commit, what was run, what came back.

| Step | Commit    | Verified by                  | Came back                                                                                                                                                                                                                                           |
| ---- | --------- | ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | `c7872dd` | cl-vk7: `pnpm check --force` | exit 0: unit 1020 and 1 expected fail, coverage 100%; property 10; scenarios 331, 1 expected fail, 151 skipped; integration 77 and 1 expected fail. The baseline before it, `main` merged in at `69324c3`: the same but unit 1001                   |
| 2    | `3d5b18f` | cl-vk7: `pnpm check --force` | exit 0: unit 1106 and 1 expected fail, coverage 100%; property 10; scenarios 331, 1 and 151; integration 77 and 1                                                                                                                                   |
| 3    | `ea9fda4` | cl-vk7: `pnpm check --force` | exit 0: unit 1146 and 1 expected fail, coverage 100%; property 10; scenarios 331, 1 and 151; integration 77 and 1. The two contracts and the stopped write's property each shown failing once, the undo and the journal broken by hand              |
| 4    | `e78e5df` | cl-vk7: `pnpm check --force` | exit 0: unit 1174 and 1 expected fail, coverage 100%; property 10; scenarios 331, 1 and 151; integration 78, V20's expected fail taken off as built                                                                                                 |
| 5    | `c7df897` | cl-vk7: `pnpm check --force` | exit 0: unit 1234 and 1 expected fail, coverage 100%; property 10; scenarios 331, 1 and 151; integration 78. The JSON store's undo, and its journal written again first, each taken out by hand: the trio's tests fail                              |
| 6    | `2d988b7` | cl-vk7: `pnpm check --force` | exit 0: unit 1252 and 1 expected fail, coverage 100%; property 10; scenarios 331, 1 and 151; integration 79. The hold not passed, the store's folder not made, and another author's fact given to Evolu, each broken by hand: the copy's tests fail |
| 7    | `1898f28` | cl-vk7: `pnpm check --force` | exit 0: unit 1267 and 1 expected fail, coverage 100%; property 10; scenarios 331, 1 and 151; integration 81. The JSON store's making taken out of `init` by hand: its tests fail                                                                    |
| 8    | `710dbbf` | cl-vk7: `pnpm check --force` | exit 0: unit 1287 and 1 expected fail, coverage 100%; property 10; scenarios 331, 1 and 151; integration 82. The stale naming taken out of `rewritePages` by hand: a unit test and the integration test fail                                        |
| 9    | `9db0ee1` | cl-vk7: `pnpm check --force` | exit 0: unit 1289 and 1 expected fail, coverage 100%; property 10; scenarios 331, 1 and 151; integration 82. The source kept whole under the root by hand: 4 unit tests fail                                                                        |

## What went differently from the plan, and why

Filled in as the work goes: a requirement realized or a shortcoming discovered, why, and what was
learned. Never the plan rewritten.

- **Part 1, `checkout.ts` moved into `src/adapters/node/`, not `filesPort.ts`** (cl-vk7's msg 93, taken by the slice
  owner): `checkout.ts` is Node's reading of `.git`'s files; `filesPort.ts` holds the `Files` port, an interface, and
  stays. `src/adapters/` holds eleven files and `node/`, which holds three (`checkout.ts`, `fileOps.ts`, `lock.ts`).
- **Part 1, `StoreLocked` in a file of its own,** `src/facts/json/storeLocked.ts`: the lint holds a file to one class,
  and `lockHeld.ts` has `LockHold`. `facts/layout/lock.ts` exports it from there, so its callers don't change.
  `src/facts/json/` will hold more than the implementation's six (`jsonFiles.ts`, `jsonRead.ts` and `jsonWrite.ts`
  come with part 3, splitting the store by what it does), under twelve.
- **Part 1, the lock and clock in memory in `tests/helpers/memoryLock.ts`,** beside `memoryFileOps.ts`, which the
  implementation names alone; `tests/helpers/` is past twelve already (40 entries), so one more is said here.
- **Part 1, `holdingLock`'s body is given the hold** (chosen 2), so `init`, `facts copy`, `facts import` and `facts
  migrate` can pass it down later; their bodies take no argument today, and don't change.
- **Part 1, `facts/layout/lock.ts` imports Node's port from `src/adapters/node/lock.ts`:** facts importing an adapter,
  as the implementation's table has it ("over `holdLock` and Node's port").
- **Part 1, `ports.ts` at its 300 lines:** `TEST_DALBO_NOW`'s words joined `TEST_DALBO_STORE_DIR`'s comment, and the
  file's heading lost a line, rather than the file split.
- **Part 2, a journal's last line counts its rows,** `{"rows":N}`: a journal stopped at a line's end reads whole by its
  lines alone, so Design 3's "torn" needs the count to be told. `journalOf` writes it; `replayOf` keeps nothing of a
  journal whose count is missing or isn't its rows'.
- **Part 2, `logs.ts` imports `parentOf` and `purposeSubsliceOf` from `src/commands/sliceIds.ts`,** as the
  implementation's table names `parentOf`: the facts reading a command module's pure functions.
- **Part 4, `DALBO_STORE` read by the config alone, and `import` apart:** `placeOf` no longer reads it, and
  `Place` has no `kind`; the kind a command opens is its entry's type, from `entryFor`, as `withStore` already
  took it. `facts import`, which builds a store where there's no config yet to name one by its id, reads it as a
  type (`builtKindOf`, the `sqlite`, `evolu` or `parity` it builds, a `Building` place); `StoreWhere` lost its
  `kind`, which nothing read.
- **Part 4, `HeldStore` gains `json` now, not at part 5:** `DALBO_STORE` naming a `json` entry makes a writer's
  `kind` `json`, so a run's row can be missing from it.
- **Part 4, `Facts` and `StoreChoice` moved into `folderPorts.ts`,** re-exported from `ports.ts`: `ports.ts` is at
  its 300 lines and `src/adapters/` at its 12 entries, and `Facts` extends `FolderPorts` there.
- **Part 4, `factsOver` takes `said`,** the JSON store's words for a torn line, printed on stderr as `sayError`
  words them (cl-vk7's 4, by `nodeContext`).
- **Part 4, `facts migrate` and the JSON store:** chosen 9 left it untouched; named alone (`DALBO_STORE=json`) it's
  said current, or refused as any command refuses it (`jsonLeft`); the pair's one-at-a-time runs name SQLite's
  and Evolu's alone; a missing store's backups are looked for among SQLite's and Evolu's only, the JSON store's
  history being git's.
- **Part 4, `STORE_MISSING` names the JSON store's folder,** `<root>/store isn't there, and dalbo-store.json names
  it`, then `facts copy`, beside the pair's words, which are unchanged.
- **Part 4, `STORE_UNREADABLE` and `STORE_LOCKED` reach a command** (part 3's deferral): `withStore` refuses
  them, `StoreUnreadable` now carrying its root, in Design 3's amended words: the log from the root, its line
  and why, then put the line back from git (`git log -p -- <log>`, in the root), or move `<root>/store` aside and
  `facts copy`.
- **Part 4, the JSON root's brand holds it absolute** (Design 1), so the config refuses a relative one in
  dalbo's words.
- **Part 4, `init` and `import` make the pair's stores until part 7:** `Kept` is SQLite or Evolu, `Built` those
  or the pair, and `--store` takes `Built`; the feature sets stay the pair's three until part 10.
- **Part 4, ALL-16's words:** `DALBO_STORE` that's no id is refused `isn't a store … names`, `give …, or leave it
  unset`, the ids being each set's own.
- **Parts 1 to 3's README rows came with part 4:** `src/facts/json/` and `src/adapters/node/` should have been in
  `Where the code is` with the code that made them (AGENTS.md: "A slice's docs are its own work, never after it");
  missed, and added here.
- **The formatter run once without `--check` first** (AGENTS.md: "Check the format before formatting"), over
  `src` and the tests; its diff read after, every file one this part had changed.
- **Part 5, parity over any two, not SQLite and Evolu always:** the implementation's `ParityParts` has `sqlite` and
  `own` always there, and `parityOver` adding the JSON store. Design 5 has it over "the stores its `parity` entry
  names, two or three", and `withStoreAdded` makes a pair of SQLite and the JSON store from SQLite alone: opened so,
  that pair would have made an Evolu store no one asked for. Each part is null where the config hasn't it, and
  `JudgedStore.holds` says which there are, as `jsonRoot` says where (chosen 9).
- **Part 5, the parity entry names every store there is:** part 4 took a third store listed and left out of it. It
  would take no write and never be compared, its rows pending forever, so the config is refused, naming it.
- **Part 5, the JSON store's undo writes its journal again first.** After a write that's done the journal is gone, so
  an undo stopped between two logs would have left some of a command's facts. Now, stopped anywhere, the next open
  holds all of them or none, held by a test that stops it after each file operation.
- **Part 5, the trio takes the lock through the JSON store,** `JsonStore.locking`, which gives the hold it has: the
  one it was opened with, the running `exclusive`'s, or one taken. `Facts` gains `openJson` beside `openSqlite`.
  `Facts.holdingLock` giving its body the hold moves to part 6, with the first caller that needs it.
- **Part 5, what a write's line says:** `Signed.into` is the stores written, so a line says `to sqlite, evolu and
  json`; `parity` alone would have said "sqlite and evolu" for the trio.
- **Part 5, two files and a folder the plan hadn't:** `src/facts/parity/` (`gaps.ts`, `writes.ts`), and
  `src/commands/storeRefusals.ts`, the stores' refusals out of `storeAccess.ts`, which was at its 300 lines.
- **Part 5, the JSON store alone refusing with its undo failed** says to look before running it again, there being
  nothing to copy between; a log's line gone bad, found by a write, is `STORE_UNREADABLE`, as it is by a read.
- **After part 5, one `StoreType` and one `HeldStore`** (cl-albo1's msg 299, devalbo's word), in `storeWhere.ts`:
  `StoreKind`, `MissingFrom` and `StoreHeld`, which the implementation names, were the same lists again and are gone;
  `BUILT_KINDS` and `rebuiltStoreSchema` are held to them by `satisfies`. `storesHeldBy` reads the parity entry's list,
  not "every store there is" (its msg 297).
- **Part 6, `facts copy` takes the lock only to fill a lost store,** as it did: with every store there, the JSON store's
  own `keep` takes it. `facts import`'s body isn't given the hold yet, since it builds no JSON store.
- **Part 6, `<root>/store/` made once a JSON store is filled, with no fact to fill it with too** (`Facts.makeJson`): else
  a store added to an empty pair would have stayed missing after its copy. `init` is to call the same at part 7.
- **Part 6, a JSON store made is said,** `dalbo: made <root>/store, filled from the others`, as SQLite's is; and
  `facts copy` is refused `STORE_UNREADABLE` and `STORE_LOCKED` in the words every command has.
- **Part 6, Done when 5's scenario is an integration test** (`tests/integration/jsonStoreAdded.test.ts`), on the real
  binary and real files: the features are cl-rv1's, and a scenario of the same is its to add or not.
- **Part 6, `stores.md` in the guide still says the JSON store is designed:** to be put right with part 10's docs.
- **Part 7, a JSON store already under the root is kept as it is,** and said (`kept json as it is, at <root>/store`): a
  clone of the repo has its logs already, and `init` there writes only this machine's config.
- **Part 7, what's typed as the root:** read from where dalbo is run, `~/` as the home folder; `--root` with a store that
  isn't the JSON store's, `/` itself, and a folder that can't be written in are refused `VALUE_INVALID`. The JSON
  store is made before the others, so that last one leaves nothing made. A root not there is made, so a mistyped one is too:
  the path it made is printed.
- **Part 7, with stores already in the folder** `init` offers what it did before, not `json` or `trio`: adding a store is
  by hand (Design 6). `--store` takes them all the same.
- **Part 7, `init.feature`'s usage and INIT-03's words changed here,** and `usage.txt`'s: the features are cl-rv1's, told in
  cl-vk7's msg 109. `import` still builds SQLite, Evolu or the pair.
- **Part 8, found after, at cl-vk7's own look:** the formatter indents a code span's second line, and fences a code
  span with the fewest backticks no run in it matches. So words with a line break are written as their JSON string,
  on one line, and `codeSpan` fences as the formatter does; a golden page of such words (`slice-002.md`) holds it.
  `jsonStoreAdded.test.ts` now reads a page `facts copy` wrote. A store's pages show every repo's rows it holds;
  the store folder is one repo's, so that's one repo's. Left so, with the limit written down (cl-albo1 msg 314,
  "(a)"); pages a repo each are part of several repos, backlog item 97, not designed.
- **Part 10, `features-json` wired at the reconciliation, not before:** the set's project needs cl-rv1's steps and
  world (`featureWorld.ts`, `storeSteps.ts`, `storeCounts.ts`; verification H1 to H3), on
  `slice-003a3.verification`. Wired on this branch alone, every scenario in it fails at `DALBO_FEATURE_STORE=json`,
  so the project and the parity set's third store go in with the merge of the two halves.
- **Part 10, the docs written on `records` and here:** the catalog (the pages, `slice start`'s source), concepts'
  Store, the guide's `stores.md`, the data page's `planDraftedIn`, uncommitted on `records` for devalbo; AGENTS.md's
  "No database file in git" and dalbo-work's line here. formats.md (cl-albo1's) and `records.md`'s Checkpoints
  (cl-ops1's) are given their words in cl-vk7's msg 112.
- **Part 9, the plan's source from the root `slice start` writes plans under,** the workspace's (`findRoot`, where
  `pnpm-workspace.yaml` is), not `Code.repoRoot` as the implementation said: the same folder here, and no git
  asked. A plan drafted from the template is kept as `docs/dalbo/plans/TEMPLATE.md`.
- **Part 9, a start held before this slice is read as a start keeps it now:** its full path, when it's under the root,
  is compared as its path from the root, so `slice start` run again over it isn't refused `SLICE_STARTED` for its
  plan's source. The facts held stay as they are (Design 8). `sourceOf` is in `sliceStartChecks.ts`, which
  `slicePlan.ts` imports from already; `planFile.ts` is at its 300 lines.
- **Part 9, the data page's words for `planDraftedIn`** (`docs/guide/data/slices.md` on `records`) say it's from
  the repo root, or its name alone outside it.
- **Part 8, the pages named stale before the facts are appended, not only rewritten stale first:** `pagesToWrite`
  names in `pages-stale.jsonl` the pages a write touches, with those stale already, before its journal; the pages are
  written once every store has the facts (after SQLite's COMMIT, chosen 1) and the names taken out. A write stopped
  anywhere, or refused and undone, leaves its pages for the next write, which renders them from the facts then held
  (`jsonStoreStops.test.ts`). So `rewritePages` takes the pages named and the rows held, not `touched` and `all`.
- **Part 8, `pages.ts` in three:** `pages.ts` the pure renderers and `pagesTouched`, `pageWords.ts` how a value is
  written (plain, or in a code span when Markdown would read it), `pagesWritten.ts` the writing and the stale list.
  `src/facts/json/` holds twelve files.
- **Part 8, the pages from `slices`' own fold:** `viewSlices` and the rest of `sliceView.ts` are pure; `listSlices`,
  `dalbo slices`' read through the store and git, moved to `src/commands/slicesListed.ts`, so the JSON store's pages
  import the fold and nothing that reaches a port. `storedHeadSchema` exported from `schema.ts`, a row's id and author
  read by it; the folder a slice's rows are in is `sliceFolderOf` in `logs.ts`, its log's and its page's.
- **Part 8, a purpose subslice's line in `slices.md` and its page's parent:** a purpose subslice has no `sliceAdded`,
  so its parent is read from its id (chosen 4). A fact's line is its time, kind, author and the id's first eight in a
  code span, then each field by its name; a slice with no facts says "None yet.", and `slices.md` with none, "No
  slice yet."
- **Part 8, Node's `writeWhole` writes beside the file and renames it over:** written in place, a page in a
  read-only folder was written all the same (cl-rv1's J5 makes the folder read-only), and a reader could see half a
  page. The journal and the stale list are written the same way; a `.writing` file a stop leaves isn't a log.
- **Part 8, the golden pages in `tests/unit/facts/json/pages/`,** beside the JSON store's other unit tests (the
  implementation said `tests/unit/json/pages/`, which isn't a folder here), from `tests/helpers/pageRows.ts`.
- **Part 8, `pages-stale.jsonl`'s line is `{"page":"<path from the root>"}`;** formats.md says so with part 10.
- **Part 3, the store split by what it does:** `jsonFiles.ts` (where its files are, from its root), `jsonRead.ts`
  (every log read and checked, `StoreUnreadable`), `jsonWrite.ts` (the write, its undo and the replay, `JournalLeft`)
  and `jsonStore.ts` (the port over them), each well under 300 lines.
- **Part 3, the JSON store's names in `JSON_STORE_FILES`, beside `STORE_FILES`, not in it** (chosen 7 said in it):
  `STORE_FILES` is the store folder's, each name dalbo's (`storeWhere.test.ts` holds it, devalbo 2026-12-05:
  "database name should be dalbo-name based"); `store/`, `journal.jsonl` and `pages-stale.jsonl` are under the root,
  named as Design 1 names them.
- **Part 3, `LogRead.length`,** a log's whole lines' bytes, beside `torn`: where an undo cuts a log back to, so a log
  the write made is removed and one it found is cut, never truncated where it isn't there.
- **Part 3, a write within `exclusive` uses `exclusive`'s hold,** kept on the store while the body runs, as SQLite's
  store keeps that it's locked: the contract writes within `exclusive` (the next slice id, and the write that takes
  it), and with no hold given each write would take the lock again and be refused. A hold given at the open
  (`held`) is still passed down and never counted (chosen 2).
- **Part 3, `STORE_UNREADABLE` and `STORE_LOCKED` reach a command once a command opens the JSON store** (part 4):
  part 3 throws `StoreUnreadable` and `StoreLocked`, held by its unit tests; the catalog's rows come with part 4.
- **Part 2, the line's round trip over every kind, full and empty, in the unit tests:** each kind's rows are fixed by
  `kindRowsFilled.ts`, so no generator is needed; P1, through a store, is cl-rv1's.
- **The amendments of 2026-12-15, built** (cl-albo1 msg 317): a torn line said once a command by `saidOnce`
  (`jsonRead.ts`), which `factsOver` makes once a command and every JSON store it opens shares, each words said
  once; and the JSON store's loss in the others' words, `store isn't in <root>, and dalbo-store.json says it was
  made`, in place of part 4's `<root>/store isn't there, and dalbo-store.json names it` above.
- **`help`'s `writes:` and `reads:` lines worded for any config** (cl-albo1 msg 319, from cl-rv1's sign-off): `to
  every store the config names` and `from each, refused when they differ`, in place of `to sqlite and evolu both`
  and `from both`; the README's and `usage.txt`'s with them.

## Closeout

Filled in when the slice ends, landed or not, and committed as the branch's last commit: each
"Done when" criterion ticked against its proof (or finished, or moved to a named follow-up), the
branch and its commits, the final `pnpm check`, the validation, changes from the plan, the merge,
the landing, every fact about the slice from the store, the docs review, and what's left (which
becomes subslices).

## Retro

Written at the closeout: what went well, what didn't, and what to do differently next time.

## Review

The reviewers' reports, their answers, the last round, and the maintainer's answer to each finding
(a fix, an amendment or a follow-up subslice), verbatim and dated, as
[the reviewers' briefs](../review-briefs.md) have them. A slice not reviewed on its own says so
here, and where its work was reviewed (with its parent, say).

## The story so far

Dated entries; resume from the last.

- **2026-12-13:** Interviewed by cl-albo1 in three rounds (`slices/slice-003a3/notes.md`), then drafted
  from them, formats.md's JSON store, and slice-003a2c's store config and `init`.
- **2026-12-13:** devalbo's answers to the three open questions: `slices.md`; no default root; a store
  added by hand to the config, no command.
- **2026-12-13:** cl-rp1's review, round 1 (msg 31): approved, with findings, another look asked at 1 and 2. All seven written in: the journal replayed only under the lock, a torn line cut before the replay,
  the hand-added store's path, the journal ignored by git, a stale page made again, the folder synced,
  formats.md's other mentions.
- **2026-12-13:** cl-rp1's other look (msg 32): **approved**, no other look needed; its two small points
  written in.
- **2026-12-13:** **Approved** by devalbo ("yes").
- **2026-12-14:** Brought to slice-003a2a's redesigned data (a clarification); the catalog and docs line added. A question for devalbo: every command run, kept in git.
- **2026-12-14:** **Next to build after slice-013a,** by devalbo's build order ("JSON store first"), before slice-012, slice-013b and slice-003a2b.
- **2026-12-14:** cl-vk7's testability pass (msg 76): its 1 to 3, and 5 and 6, taken in as Design 11, contracts for testing, what the store does unchanged; a log's day by the fact's own time, UTC, said where 2 left it open.
- **2026-12-14:** cl-rv1's testability pass (msg 78, its 1 to 5): taken into Design 11, a clock seam, the root's folder in tests, adding a store as one function, the trio's words, a torn line on stderr.
- **2026-12-14:** **Decided by devalbo: `commandRan` kept in the JSON store** ("keep commandRan in the json store"), asked with the other two ways (out of the JSON store, on this machine alone; or in it, in a folder git ignores): every command's row in Design 2's log by day under `store/`, apart from the slices' logs and pages, committed with the records' checkpoints. Assigned to cl-vk7, its purpose subslices added and assigned (devalbo's `assign-003a3`). The start refused `--onto main` (`ONTO_INVALID`): slice-003a has a branch, `slice-003a-format-release`, brought up to `main` first.
- **2026-12-14:** **Amended by the slice owner** (cl-albo1 msg 258, from cl-rp1's msg 55, writing the implementation): a fact with no log of its own goes in `days/<yyyy-mm-dd>.log.jsonl`; `decisions.log.jsonl` waits for a kind that's a decision; a torn line's words on stderr given (Designs 2 and 3); the trio is `init --store trio` (Design 6).
- **2026-12-14:** **Amended by the slice owner** (cl-albo1 msg 262, from cl-rv1's review of the implementation, 6): a log's line that isn't the last and isn't a valid fact refuses every read, `STORE_UNREADABLE`, never dropped (Design 3).
- **2026-12-14:** **Started** by devalbo on slice-003a's branch at `edd5732` (no `--onto`; `ONTO_INVALID` onto `main`, slice-003a having a branch). Its purpose subslices started there: the verification by cl-rv1, the implementation, first cl-vk7's, then given to cl-rp1 by devalbo after cl-vk7 read part of the verification early ("cl-rp1"; cl-vk7 msgs 87, 88), the reconciliation by cl-albo1, its branch made from `edd5732` as both were (devalbo's rule that day, planning 3).
- **2026-12-14:** **The plans reconciled and approved:** the verification (cl-rv1) and the implementation (cl-rp1), written apart, both merged in one merge, every row matching, each approved by the other's author, and cl-vk7, the builder, "buildable" at `23f0afc`. `slice-003a3.reconciliation` merged here at `923f1de` (`docs/dalbo/system-of-record/slices/slice-003a3/reconciliation.md`).
- **2026-12-14:** **Amended by the slice owner** (cl-albo1 msg 300, from cl-vk7's msg 107, building): the `parity` entry names every store in the config, any two or the three (Design 6).
- **2026-12-14:** **Built:** cl-rv1's checks handed off at `ee79807`, cl-vk7's build at `6a96ea0` (its msg 115), parts 1 to 10; both merged into `slice-003a3.reconciliation`, the build at `489f0da`, no conflicts.
- **2026-12-15:** cl-rv1's checks against the build at `38ef025` (its msg 107), merged here: every mark read and taken off but J3's torn line; P1, `configReadBack` over `json`, `features-json` and the parity set on three added; `pnpm check --force` exit 0.
- **2026-12-15:** **Amended by the slice owner** (cl-albo1 msg 317, from cl-rv1's msg 107): a torn line said once a command (Design 3); the JSON store's loss in the others' words (Design 6). A JSON store from `facts import`'s zip isn't this slice's (backlog item 98).
- **2026-12-15:** **Built, verified and signed off:** the amendments built by cl-vk7 (`50547aa`), `help`'s two lines worded for any config (`7a3b85c`); signed off by cl-rv1 at `bbc24aa`, standing at `1692f24` (its msgs 108, 109). `slice-003a3.reconciliation` merged here at `9bd2fcb`; every Done when line ticked against its proof.
- **Next:** handed off to cl-ops1 for the candidate (merging 1).
