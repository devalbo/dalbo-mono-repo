# slice-001: promote the minimum from the archive

Branch `slice-001-promote-minimum`. Built by clanker-d-albo-1, decided by devalbo.

This document is the story of the branch: why it was made, what was decided, how the work went,
and how it ended, whether it was merged or stopped (devalbo, 2026-12-05: "the plan doc should be the
"story" of the branch, from why it was created to how it finished up... which means sometimes
branches/slices might be terminated without being merged"). The plan proper (design and contracts,
implementation, validation) is approved before work starts. The story so far is kept as dated
entries at the end, and the closeout finishes it.

**State: approved by devalbo, 2026-12-05 ("ok, i approve the plan"), and re-approved after its
revisions ("i re-approve the plan for slice 1"). Amended as the work went, each amendment agreed
with devalbo and quoted where it is; what went otherwise is assessed in "What went differently
from the plan, and why", not written over the plan.**

## Why this slice

All of dalbo's code was archived on 2026-12-05 (commit `7f10f0d`), so that it can come back slice
by slice and the store and code can be reset and rebuilt from scratch by replay. slice-001 is the
first: the least that lets dalbo keep track of its own slices, so every slice after it is tracked
in dalbo (devalbo, 2026-12-05: "we should be able to take the uncommitted code and slowly insert it
via slices and branch updates, once we do the bare minimum to get the DB and command parsing pieces
in place").

## Interview (devalbo's answers, 2026-12-05)

| Question                    | Answer                                                                            |
| --------------------------- | --------------------------------------------------------------------------------- |
| How small?                  | "Smaller still": the store, command parsing and the slice commands only           |
| Where do slice plans live?  | "1, but call it docs/dalbo/plans": `docs/dalbo/plans/slice-NNN-<short>.md`        |
| Coverage while promoting?   | 100% from slice-001                                                               |
| Fix what's been found?      | No: only list it, in `docs/requirements.md`, for later slices                     |
| What does `pnpm check` run? | moon directly, with no dalbo verdict, until the checks are promoted               |
| Store schema?               | Slice facts only. Later slices add their fact types (no reset: Design §3)         |
| Which slice commands?       | "what does plan say? do you agree?" (answered in Design §4 below, to be approved) |
| Unbranded code?             | Never committed, moved code included, check or no check                           |
| Database names?             | Based on dalbo's name: `dalbo-db.sqlite`, `dalbo-db-evolu/`, `dalbo-db-relay/`    |
| Which stores get writes?    | Both, from the start. Which one is read is decided later                          |
| Moves between states?       | The proposed table (Design §2), checked by `slice set`                            |
| A new slice's state?        | None until its first `slice set --state`, which may set any state                 |
| Diagram true to the type?   | A test reads the doc's Mermaid state diagram and fails unless it's `SLICE_MOVES`  |
| Store tables?               | Derived from the zod schemas, defined once (`FACTS`) and passed to each store     |
| Migrations?                 | drizzle-kit, over the derived tables                                              |
| Store interface?            | One, `FactStore<S>`, that both stores and the test store implement                |
| Docs?                       | Both `docs/AGENT_CONDUCT.md` and `docs/requirements.md` come over                 |

## Goal

dalbo runs from `packages/dalbo` again, with just enough to keep track of slices in both stores.
Everything else stays in the working copy (`dalbo-full-2026-12-05`) and comes back in later slices, each with its own plan.

## Design and contracts

### 1. Packages

- `packages/dalbo`: the CLI (`bin/dalbo.ts`), its `package.json` (`name: dalbo`, `bin: dalbo`),
  `tsconfig.json`, `vitest.config.ts` (thresholds 100%), `drizzle.config.ts`, `moon.yml`
  (tag `tool`).
- `packages/brands`: dalbo-brands, copied whole from the working copy's `packages/brands` (tag `library`). dalbo
  depends on it with `workspace:*`.
- Dependencies, as the archive has them (no new ones): `@optique/core` 1.4.0, `@optique/zod`
  1.4.0, `zod` 4.6.7, `drizzle-orm` 1.0.0-rc.6, `@evolu/common` 8.30.0, `@evolu/nodejs` 4.6.1;
  dev `drizzle-kit` 1.0.0-rc.6.

### 2. Facts (the contract that has to last)

Two fact types, with **exactly** the archive's shapes, so their content ids (`canonicalJson`, then
`createIdFromString`) are the ones the full dalbo will compute. Facts written now are then still
valid, and can be replayed, when the rest comes back.

```ts
slice       { repo, slice, name, parent: slice | null, plan: text | null, at }
sliceUpdate { repo, slice, state: SLICE_STATE | null, owner: agent | null, note: text | null, at }
```

- `slice`: `slice-` with 3 or more digits, then levels alternating letter and number
  (`slice-273c2a`). Only that shape is accepted.
- `SLICE_STATES`: `planned backlog building landed-on-parent landed-on-main dropped`.
- **The state machine is a type** (devalbo, 2026-12-05: "state machine should map to types"):
  `SLICE_MOVES`, in `facts/sliceSchema.ts`, gives each state the states it can move to, typed
  `{ readonly [S in SliceState]: readonly SliceState[] }`, so a state left out, or a move to a state
  that isn't one, doesn't compile. A `SliceMove` is a pair the table holds.

  | From               | To                                                         |
  | ------------------ | ---------------------------------------------------------- |
  | (none)             | any state: a slice has no state until its first `set`      |
  | `planned`          | `backlog`, `building`, `dropped`                           |
  | `backlog`          | `planned`, `building`, `dropped`                           |
  | `building`         | `landed-on-parent`, `landed-on-main`, `backlog`, `dropped` |
  | `landed-on-parent` | none: it's final                                           |
  | `landed-on-main`   | none: it's final                                           |
  | `dropped`          | none: it's final                                           |

  `slice set --state` refuses a move the table doesn't hold:
  `dalbo: SLICE_MOVE_INVALID: slice-001 can't move from building to planned`, exit 2. Setting the
  state it's already in isn't a move, and is refused the same way. The facts don't change: the table
  decides what may be written, not what a fact holds.

  **Amended, 2026-12-05:** `merged` replaces `completed` (devalbo: "i think slice state should say
  merged instead of completed; merged can imply complete, but also denotes for subslices that it's
  still at the mercy of a parent slice"). A slice is merged when its branch is: into `main`, or for
  a subslice into its parent's branch. A second SQLite migration rebuilds `slice_update` with the
  new CHECK, keeping its rows; Evolu needs none.

  **Amended again, 2026-12-05:** the merged state is two, and hand-off and review leave the slice
  (devalbo: "how about subslices say merged-to-parent and slices say merged-to-main?"; on
  `handed-off` and `in-review`: "state of branch or commit... a branch/commit can always be traced
  up to a slice, but a slice might be in progress, which means that those states wouldn't
  pertain"). `building` moves to `merged-to-parent`, `merged-to-main`, `backlog` or `dropped`.
  `merged-to-parent` is refused to a slice at the top (`holdsState`, checked by `slice set`, first
  state included): `slice-001 has no parent to merge to: a slice at the top is merged-to-main`. A
  third SQLite migration rebuilds `slice_update` again, keeping its rows.

  **Amended a third time, 2026-12-06:** a slice lands; commits and branches are merged (devalbo: "maybe thinking of a slice as merged would be better as "landed"? would it help preserve the slice vs branch/commit distinction?").
  `merged-to-parent` and `merged-to-main` are `landed-on-parent` and `landed-on-main`, and a slice
  at the top asking for the first is told `slice-001 has no parent to land on: a slice at the top
  lands on main`. A fourth SQLite migration, keeping the rows.

- `agent`: `^[a-z0-9][a-z0-9-]{0,30}$`. `repo`: the root package.json's `name`.
- Each fact is stored with its author (`--author`), required on every write.
- `slice assign` writes a `sliceUpdate` with `owner` set and `state: null`, as it does today.

### 3. Store

- **The schema is defined up front and passed down to the stores** (devalbo, 2026-12-05: "i think
  we might want to define the schema up front, then pass it down to the stores"):
  - `facts/schema.ts` holds `FACTS`, the fact types and their zod schemas (`{ slice, sliceUpdate }`
    for now): the only definition of what a fact holds.
  - Each store's tables are made from it by code: `sqliteTablesOf(FACTS)` gives the drizzle tables
    (a column per field, NOT NULL unless the field is nullable, CHECKs that text isn't empty and that
    an enum's value is one of its own), and `evoluTablesOf(FACTS)` gives Evolu's. A field of a kind not
    kept yet (a number, a boolean) doesn't compile: a field holds text or null (`FieldValue`). Adding a
    fact type later means adding its zod schema, and a migration.
  - **Migrations are per engine, and only `FACTS` is shared** (devalbo, 2026-12-05: "per db
    engine, i hope (evolu should not be coupled to vanilla DB migration)"). The SQLite store's
    migrations belong to it alone: drizzle-kit writes them from the derived tables
    (`facts/sqliteTables.ts`) into `facts/migrations/`, and they reach the store as part of its own
    `SqliteSchema` (`DALBO_SQLITE.migrations`), never through `FACTS` or `FactStore`. Evolu has no
    migration files: `createEvolu` takes the schema `evoluTablesOf(FACTS)` gives and keeps its own
    tables in step, adding a table or column and never dropping one. So a new fact type means its
    zod schema, a regenerated SQLite migration, and nothing for Evolu.
  - A test fails when the schema has changed without a new SQLite migration: it migrates a fresh
    file and holds each table's columns to its fact type's fields.
- **One store interface, which every implementation supports** (devalbo, 2026-12-05: "ideally,
  there would be a store interface that both implementations would support"): `FactStore<S>`,
  generic over the schema it was opened with, so `write` takes only `S`'s facts and `list` gives
  `S`'s stored facts, typed. `openSqliteStore(schema, file, author)` and
  `openEvoluStore(schema, options)` each return one, and so does the in-memory store the tests use.
  One contract suite (`tests/helpers/factStoreContract.ts`) runs against all three, so they behave
  the same. Rows read back are parsed by the schema, so what a store gives is branded.
- Its folder is unchanged: `~/.local/share/dalbo/<first 12 characters of the first commit>/`,
  overridden by `DALBO_STORE_DIR` (and `TEST_DALBO_STORE_DIR` in tests).
- **Names start with `dalbo-db`** (devalbo, 2026-12-05: "database name should be dalbo-name based (e.g. dalbo-db.sqlite, something related for evolu as well)"):
  - `dalbo-db.sqlite`: the SQLite store (was `facts.sqlite`).
  - `dalbo-db-evolu/`: the Evolu store (was `evolu/`). Inside: each author's database, Evolu app
    name `dalbo-db-<author>` (was `dalbo-<author>`), `authors/<author>.secret` and `group.secret`.
  - `dalbo-db-relay/`: the relay's data, relay name `dalbo-db-relay` (was `relay/` and `relay`).
  - The names are brands (`StoreFile`), defined once, and `status` will name the file.
- **SQLite** (`dalbo-db.sqlite`): the tables `slice` and `slice_update` only, with migrations
  regenerated from scratch (`drizzle-kit generate --name facts`).
- **Evolu** (`dalbo-db-evolu/`): the same two tables, one database per author, and the relay
  (`dalbo relay`) for syncing.
- **Every write goes to both stores, from the start** (devalbo, 2026-12-05: "start writing from
  outset to sqlite and evolu stores simultaneously... figuring out which is a later decision").
  There's no `--store` on writes. A fact has one content id, the same in both.
  - SQLite first, then Evolu (the author's database). If either write fails, the command prints
    `dalbo: <CODE>: <message>` naming the store, and exits 2. What the other store took stays.
    Facts are written once by content id, so running the command again fills the gap and repeats
    nothing.
  - A new slice's id is the next one after the highest in **either** store, so the two can't hand
    out different ids.
- **Reads come from one store,** picked with `--store sqlite|evolu`. sqlite is the default for
  now. Which store to read from, or whether to read both and compare, is decided later.
- **No reset is needed.** The new names mean the new dalbo starts with an empty `dalbo-db.sqlite`
  and `dalbo-db-evolu/`. The archive's `facts.sqlite` stays as it is: the archive's dalbo reads it
  until step 6, and the closeout takes slice-001's history from it.

### 4. Commands (my answer to "which slice commands")

The plan said all four groups. With only slice facts in the schema, I'd now take:

```text
dalbo slice add [<slice>] --name "<name>" [--parent <slice>] [--plan <path>] <writes>
dalbo slice assign <slice> <agent> [--note "<text>"] <writes>
dalbo slice set <slice> [--state <state>] [--owner <agent>] [--note "<text>"] <writes>
dalbo slices [--state <state>] [--owner <agent>] <reads>
dalbo relay [--port 4398]
dalbo help
writes: --author <agent> [--relay <ws url>]   to sqlite and evolu both
reads:  [--store sqlite|evolu] [--author <agent>] [--relay <ws url>]   from one; sqlite by default
```

These are left for later, because each needs a fact type that isn't here yet: `slice link` (areas),
`slice place`, `roadmap` and `next` (roadmap order), and `agent set` and `agents` (agent state). For
now, an agent's state is kept by hand in the plan's "Status / resume here" section.

Outputs and exit codes (the same as today, except that a write names both stores):

- A write prints `dalbo: <what> <short id> to sqlite and evolu`. Where a store already had the
  fact, it says so: `(already in sqlite)`, `(already in both)`. For `slice add` it's
  `dalbo: slice-001 added 3m9drLmV to sqlite and evolu`.
- `slices` prints one line per slice: `<id>  <state or ->  <owner or ->  <name>`, then
  `part of <parent>` and `plan <path>` when they're set. With none, it prints `dalbo: no slices`.
- An error prints `dalbo: <CODE>: <message>` (for example `AUTHOR_REQUIRED`,
  `SLICE_NOT_FOUND`). Exit codes: 0 for done, 2 for unable. A command that isn't here prints the
  usage and exits 2. `help` prints the usage and exits 0.

### 5. Brands

Nothing unbranded is committed, moved code included, even though no check refuses it yet
(devalbo, 2026-12-05: "non-branded types should never get committed, even if we don't have a check
to prevent it"). Every string in `packages/dalbo`, in source and in tests, is a dalbo-brands
branded schema, an enum or a literal, or prose declared on purpose with `freeText`. No casts. The
brands this slice needs: `SliceId`, `Agent`, `Repo`, `SliceName`, `PlanPath`, `Note`, `StoreFolder`,
`RepoId`, `RelayUrl`, `FactId`, `ErrorCode`, and `freeText` for error messages. Strings are
parsed into brands at the edge: Optique through `@optique/zod` for arguments, and zod when reading
from a store. The stores' rows and the facts' JSON stay plain text, so the fact ids don't change.

### 6. Checks

`pnpm check` runs `moon run :typecheck :lint :coverage :format` directly. The tasks in
`.moon/tasks/checks.yml` call the tools themselves (`tsc --noEmit`, `oxlint`,
`vitest run --coverage`, `oxfmt --check`), without `allowFailure`, so a failing task fails the
check. Neither moon nor `pnpm check` calls the archive's dalbo. `pnpm dalbo` runs it until step 6,
then runs `packages/dalbo`.

## Implementation steps

Each step ends with `pnpm check` passing, and a commit.

**The working copy is refactored as we go, so the work can be replayed if we start over**
(devalbo, 2026-12-05: "refactor archive as we go so we can replay if we start over", then "not
archive in this repo, but working dir archive"):

- The working copy is `/Users/ajb/Projects/devalbo.com/dalbo-full-2026-12-05/`, the full tree
  outside the repo, with no `.git`. Promotions come from it. This repo's `archive/` stays exactly
  as committed, a snapshot, until a last slice removes it.
- A promotion is a refactor and then a copy. First, in the working copy, a file is split so that
  what this slice needs is in a file of its own (`coordSchema.ts` gives `sliceSchema.ts`, and the
  rest stays). Then the split-off file is copied into `packages/` here, and branded here.
- At every step, the working copy is still all of dalbo, and it keeps working: its tests pass, and
  **site-devalbo.com runs dalbo from it** (linked to its `packages/dalbo`). After each refactor I
  run the working copy's tests (`npx vitest run` in its `packages/dalbo`) and site-devalbo.com's
  `pnpm check`.
- Where new code is written instead (step 6's small command line), the working copy's version
  stays as it is, for the slice that promotes the rest.
- If we start over, the working copy is already split into promotable pieces. It gets no git
  history (devalbo, 2026-12-05: "we don't need to change git history"), so each split is recorded
  in this plan's story instead: which file, and what was split out of it.

1. Copy the working copy's `packages/brands` into `packages/brands`. Repoint the moon tasks to
   call tools directly (Design §6). The root `dalbo` script stays on this repo's `archive/` until
   step 6, so `pnpm dalbo` keeps working meanwhile (devalbo, 2026-12-05: "keep on archive until
   6").
2. Copy into `packages/dalbo`, from the working copy's `packages/dalbo`, the files that come over
   with the least change, and brand them as they arrive (Design §5):
   `adapters/ports.ts`, `adapters/node.ts`, `adapters/facts.ts`, `commands/result.ts`,
   `commands/sliceIds.ts`, `commands/sliceGraph.ts`, `facts/store.ts`, `facts/storeWhere.ts`,
   `facts/columns.ts`, `facts/sqliteStore.ts`, `facts/evoluStore.ts`, `facts/evoluNode.ts`,
   `facts/evoluWrites.ts`, `facts/relay.ts`, `facts/waitFor.ts`, with their tests and
   `tests/helpers/`.
3. Split in the working copy, then copy: the `slice` and `sliceUpdate` facts out of
   `facts/coordSchema.ts` and `facts/schema.ts`, their two tables out of `facts/tables.ts` and
   `facts/coordTables.ts`, and the same two out of `facts/evoluTables.ts`. In `packages/dalbo`,
   the schema is the union of what's been promoted. Regenerate the migrations here. The working
   copy's migrations stay as they are.
4. Split in the working copy, then copy: the store choice and `withStore` out of
   `commands/facts.ts`, and signing out of `commands/coord.ts`. Writing to both stores is new code
   in `packages/dalbo`.
5. Split in the working copy, then copy: add and assign out of `commands/sliceWrites.ts` (links and
   areas stay), and the view and `slice set` out of `commands/slices.ts` (links and roadmap stay).
6. Write a new, small `cli/main.ts`, `cli/args.ts` (its errors rendered without the full
   renderer), `cli/sliceCli.ts` and `cli/renderSlices.ts`, with the usage from Design §4. Repoint
   the root `dalbo` script to `packages/dalbo`.
7. Integration test: `tests/integration/bin.test.ts`, cut to the commands above and run with
   `TEST_DALBO_STORE_DIR`.
8. Check for anything unbranded, by hand until a check exists: search `packages/dalbo` for
   `z.string()`, `: string`, `string[]`, `as ` casts and `.brand(`. Each hit is branded, or is
   prose declared with `freeText`.
9. Copy `docs/AGENT_CONDUCT.md` and `docs/requirements.md` from the working copy's `docs/`. Add
   the requirements below. Fix AGENTS.md and the README where they point at moved files.
   - **Amended, 2026-12-05:** `docs/requirements.md` is the backlog until dalbo can hold it
     (devalbo: "until we have dalbo fully implemented, we should use requirements.md as our backlog
     until items get promoted into slices"). It comes first, ahead of the rest of the step, and is
     reshaped rather than copied: items without ids, moved to "Promoted" with their id once devalbo
     adds them. The later slices below, and the archive store's slices, go into it.
10. Document the slice's lifecycle in `docs/dalbo/slice-lifecycle.md`, with Mermaid diagrams
    (devalbo, 2026-12-05: "the lifecycle of a slice should be documented as part of this work,
    including mermaid state diagrams, swimlanes, flowcharts"):
    - **A state diagram** of a slice's states (`planned backlog building landed-on-parent
      landed-on-main dropped`) and what moves it between them. A test reads its Mermaid block and fails
      unless its arrows are exactly `SLICE_MOVES` (Design §2). The states and steps decided for later
      (`approved`, `slice start`, `slice approve`) are drawn and marked as not built yet.
    - **Swimlanes** for who does what: devalbo (the maintainer), the clanker building it, dalbo, and
      git. Drawn as a flowchart with one subgraph per lane, since Mermaid has no swimlane diagram,
      and as a sequence diagram for one slice from start to end.
    - **A flowchart** of a slice from the start: added, branch and plan, interview, plan approved,
      the steps, validation, closeout, then merged or stopped.
    - In words alongside: what's done by hand today and what dalbo does, the plan as the branch's
      story, and the closeout as the record git keeps.
11. **Review the docs**, as every plan does (devalbo, 2026-12-05: "part of this plan (and any plan)
    should be to review if docs need updating"): every doc in the repo is read against what this
    slice changed (AGENTS.md, the README, `docs/`, the packages' READMEs), and each one is updated,
    or noted in the closeout as checked and still right.

Tests split the same way as the code they test, in the working copy. The tests for what stays
there stay there too.

## Validation

### 1. Automated

- `pnpm check`: typecheck, lint, format, and coverage at 100% in `packages/dalbo` and
  `packages/brands`.
- Contract tests: a `slice` and a `sliceUpdate` written by this dalbo get the same fact id as the
  archive's dalbo gives them (fixed inputs, ids pinned in the test). Both stores pass the same
  store contract tests.
- No unbranded strings: implementation step 8's search finds nothing that isn't declared prose.

### 2. Commands devalbo runs, with the output to expect

They run against a store of their own, named on each line with `DALBO_STORE_DIR`, so the real store
keeps only real facts. The last line removes it.

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
DALBO_STORE_DIR=/Users/ajb/.local/share/dalbo-validate-slice-001 pnpm dalbo slices
DALBO_STORE_DIR=/Users/ajb/.local/share/dalbo-validate-slice-001 pnpm dalbo slice add --name "promote the minimum from the archive" --plan docs/dalbo/plans/slice-001-promote-minimum.md --author devalbo
DALBO_STORE_DIR=/Users/ajb/.local/share/dalbo-validate-slice-001 pnpm dalbo slice add --name "promote the minimum from the archive" --plan docs/dalbo/plans/slice-001-promote-minimum.md --author devalbo
DALBO_STORE_DIR=/Users/ajb/.local/share/dalbo-validate-slice-001 pnpm dalbo slice assign slice-001 clanker-d-albo-1 --author devalbo
DALBO_STORE_DIR=/Users/ajb/.local/share/dalbo-validate-slice-001 pnpm dalbo slice set slice-001 --state building --author devalbo
DALBO_STORE_DIR=/Users/ajb/.local/share/dalbo-validate-slice-001 pnpm dalbo slices
DALBO_STORE_DIR=/Users/ajb/.local/share/dalbo-validate-slice-001 pnpm dalbo slice set slice-001 --state building
DALBO_STORE_DIR=/Users/ajb/.local/share/dalbo-validate-slice-001 pnpm dalbo slice set slice-999 --state building --author devalbo
DALBO_STORE_DIR=/Users/ajb/.local/share/dalbo-validate-slice-001 pnpm dalbo slice set slice-001 --state planned --author devalbo
DALBO_STORE_DIR=/Users/ajb/.local/share/dalbo-validate-slice-001 pnpm dalbo agents
DALBO_STORE_DIR=/Users/ajb/.local/share/dalbo-validate-slice-001 pnpm dalbo slices --store evolu --author devalbo
rm -r /Users/ajb/.local/share/dalbo-validate-slice-001
```

Expected, in order:

1. `dalbo: no slices`
2. `dalbo: slice-001 added <id> to sqlite and evolu`
3. `dalbo: slice-002 added <id> to sqlite and evolu`. The name doesn't make it the same slice, so a second add gets
   the next id.
4. `dalbo: slice-001 assigned <id> to sqlite and evolu`
5. `dalbo: slice-001 set <id> to sqlite and evolu`
6. `slice-001  building  clanker-d-albo-1  promote the minimum from the archive  plan docs/dalbo/plans/slice-001-promote-minimum.md`,
   then `slice-002  -  -  promote the minimum from the archive  plan docs/…`
7. `dalbo: AUTHOR_REQUIRED: …`, exit 2
8. `dalbo: SLICE_NOT_FOUND: …`, exit 2
9. `dalbo: SLICE_MOVE_INVALID: slice-001 can't move from building to planned`, exit 2 (amended: was a move to `completed`, which `building` can now make, as `merged-to-main`)
10. The usage, exit 2 (`agents` isn't here yet)
11. The same two lines as 6, read from devalbo's Evolu database. Both stores were written.

After validating, slice-001 is added to the new store for real, with its full name and this plan,
and assigned and set `building` again. Its history in the archive's `facts.sqlite` goes into the
closeout.

## Timings (devalbo, 2026-12-05: "logging performance of different DB backing engines would be useful... keep an eye on timings as you can")

Measured on this machine (Node 26.14.0), each figure the spread of three runs. Kept as the work
goes, so the stores can be compared when deciding which to read (Design §3).

**Inside one process** (a script opening each store in a fresh folder, writing one fact, listing,
closing):

| Store               | Open                           | Write one fact     | List | Close        |
| ------------------- | ------------------------------ | ------------------ | ---- | ------------ |
| SQLite              | 18 ms (with migrations)        | 25 ms              | 2 ms | 1 ms         |
| Evolu, no relay     | 321 ms (with its sync attempt) | 35 ms              | 7 ms | 0 ms         |
| Evolu, with a relay | 98 ms (with sync)              | 121 ms (with sync) | 6 ms | 39 ms (sync) |

Importing the stores' code takes about 790 ms, most of a command's start.

**The real binary**, `node bin/dalbo.ts`, start to exit:

| Command                          | Before (step 6) | After the exit fix (step 7) |
| -------------------------------- | --------------- | --------------------------- |
| `help` (Node and imports only)   | 1.54–1.70 s     | 0.49–0.88 s                 |
| `slices` (SQLite)                | 1.31–1.88 s     | 0.66–0.83 s                 |
| `slices --store evolu`, no relay | 4.52–4.83 s     | 0.73–0.97 s                 |
| `slices --store evolu`, a relay  | 4.44–4.92 s     | 0.74–1.01 s                 |
| `slice add` (both), no relay     | 4.70–4.84 s     | 0.60–0.86 s                 |
| `slice add` (both), a relay      | 4.49–4.93 s     | 0.86–1.05 s                 |

The 3–4 s before was the process waiting after dalbo had finished: Evolu leaves handles open once
its store is closed. `bin/dalbo.ts` now exits once stdout has flushed. dalbo's tests with coverage
went from about 55 s to 7.9 s, the integration test being most of it.

## Verification record

How each step was verified, filled in as each one lands, so the claim that it works can be
checked later (devalbo, 2026-12-05: "there should a verification record as well"). One entry per
step: its commit, what was run, and what came back. The closeout's validation finishes the record.

| Step | Commit    | Verified by                                                                                                                                                                                                                                                                                                                                                                                                                                                        | Result                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ---- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | `16aba71` | `pnpm check` (`brands:typecheck`, `brands:lint`, `brands:coverage`, `root:format`); a planted type error failed `brands:typecheck`, a planted cast failed `brands:lint`; `pnpm dalbo slices` read the store                                                                                                                                                                                                                                                        | Passed: 8 test files, 55 tests, coverage 100% (63/63 statements, 12/12 branches, 25/25 functions, 57/57 lines)                                                                                                                                                                                                                                                                                                                                      |
| 1b   | `c88d357` | Upgrades: `pnpm` 12.25.1 → 12.26.0 (`packageManager`), `typescript` 7.1.0-beta → 7.1.1-rc. `moon run :typecheck :lint :coverage :format --force` on Node 26.14.0; `pnpm dalbo slices` read the store; the lockfile changed only for typescript                                                                                                                                                                                                                     | Passed: 4 tasks, 55 tests, coverage 100%. `oxlint-tsgolint` 7.0.2009 is an unmet peer of `@evolu/nodejs` 4.6.1 (wants 7.0.2005), as it was before **Correction, step 9:** `packageManager` wasn't changed and is still `pnpm@12.25.1`; only typescript moved. Left for devalbo to decide                                                                                                                                                            |
| 2a   | `3c4606e` | In the working copy, after splitting `sliceSchema.ts` out of `coordSchema.ts`: all its tests on Node 26.14.0, and site-devalbo.com's `pnpm check`. Here: `moon run dalbo:typecheck dalbo:lint dalbo:coverage`, then `pnpm check`; the unbranded search (step 8) over `packages/dalbo`                                                                                                                                                                              | Working copy: 71 files, 551 tests passed; site-devalbo.com: 29 checks passed. Here: 5 test files, 22 tests, coverage 100% (72/72 statements, 15/15 branches, 18/18 functions, 68/68 lines); `pnpm check` 7 tasks passed. Unbranded search: only brand definitions (`defaultBranded(…, z.string()…)`) and the tests' raw text going straight into `sliceIdSchema.parse`                                                                              |
| 2b   | `f3f6f9b` | `moon run dalbo:typecheck dalbo:lint dalbo:coverage` on Node 26.14.0, then `pnpm check`; `drizzle-kit generate` (no schema change); the unbranded search over `packages/dalbo`; the contract suite run against the memory and SQLite stores; the archive's real fact ids reproduced                                                                                                                                                                                | 9 test files, 51 tests, coverage 100% (170/170 statements, 39/39 branches, 52/52 functions, 159/159 lines); `pnpm check` 7 tasks passed. Unbranded search: brand definitions only, raw text parsed into brands at once in tests, and the SQLite CHECK test's rows, which are plain on purpose to go round the schema                                                                                                                                |
| 2c   | `6cf0e48` | `moon run dalbo:typecheck dalbo:lint dalbo:coverage` on Node 26.14.0, then `pnpm check`; `drizzle-kit generate` (no schema change); the unbranded search over `packages/dalbo`; the contract suite run against the memory, SQLite and Evolu stores, Evolu's through a relay this test serves; a write with no relay, synced once one answers                                                                                                                       | 12 test files, 69 tests, coverage 100% (14 files fully covered); `pnpm check` 7 tasks passed. Unbranded search: brand definitions; raw text parsed into brands at once in tests; the SQLite CHECK test's rows (plain on purpose); and the index signatures of `FactShape` and Evolu's `AnyTables`, whose keys TypeScript can't brand                                                                                                                |
| 2d   | `2560675` | In the working copy, after splitting `repoRoot.ts` out of `commands/workspace.ts`: all its tests on Node 26.14.0, and site-devalbo.com's `pnpm check`. Here: `moon run dalbo:typecheck dalbo:lint dalbo:coverage`, then `pnpm check`; the unbranded search over the new files; git's adapter tested on fake processes (no real git)                                                                                                                                | Working copy: 71 files, 551 tests passed; site-devalbo.com: 29 checks passed. Here: 89 tests, coverage 100% (19 files fully covered); `pnpm check` 7 tasks passed. Unbranded search: brand definitions; the process's variables (`environmentFrom`) and git's own literal arguments, parsed as they arrive; the tests' raw text, parsed into brands at once                                                                                         |
| 3, 4 | `123ee47` | In the working copy, after splitting `storeAccess.ts` out of `commands/facts.ts` and `signing.ts` out of `commands/coord.ts`: all its tests on Node 26.14.0, oxlint and oxfmt over its commands, and site-devalbo.com's `pnpm check`. Here: `moon run dalbo:typecheck dalbo:lint dalbo:coverage`, then `pnpm check`; the unbranded search over the new files; a store whose writes fail, each kind in turn                                                         | Working copy: 71 files, 551 tests passed; site-devalbo.com: 29 checks passed. Here: 107 tests, coverage 100% (21 files fully covered); `pnpm check` 7 tasks passed. Unbranded search: no hits                                                                                                                                                                                                                                                       |
| 5    | `6697b8e` | In the working copy, after splitting `sliceAdd.ts` out of `commands/sliceWrites.ts`, `sliceSet.ts` out of `commands/slices.ts` and `factRows.ts` out of `commands/coord.ts`: all its tests on Node 26.14.0, oxlint over its commands, and site-devalbo.com's `pnpm check`. Here: `moon run dalbo:typecheck dalbo:lint dalbo:coverage`, then `pnpm check`; the unbranded search over the new files; every pair of states through `slice set`, held to `SLICE_MOVES` | Working copy: 71 files, 551 tests passed; site-devalbo.com: 29 checks passed. Here: 128 tests, coverage 100% (25 files fully covered); `pnpm check` 7 tasks passed. Unbranded search: the tests' raw text, parsed into brands at once                                                                                                                                                                                                               |
| 6    | `e989837` | `moon run dalbo:typecheck dalbo:lint dalbo:coverage`, then `pnpm check`; the unbranded search over `src/cli`, `bin` and their tests; validation's commands run through `runCli` on the fake, with the outputs Validation §2 expects; the real binary through `pnpm dalbo` on a scratch `DALBO_STORE_DIR` (`slices`, `slice add`, `slices --store evolu`, `help`, an unknown command)                                                                               | 136 tests, coverage 100% (29 files fully covered); `pnpm check` 7 tasks passed. The real binary: `dalbo: no slices`; `dalbo: slice-001 added MWbphyIa to sqlite and evolu`; read back from Evolu; `help` exit 0; unknown exit 2; the store folder held `dalbo-db.sqlite` and `dalbo-db-evolu/`. Unbranded search: the tests' raw words, parsed at once                                                                                              |
| 7    | `796fb96` | `tests/integration/bin.test.ts`: the real binary in a fresh workspace with `TEST_DALBO_STORE_DIR` and a relay the test serves, running validation's commands; `pnpm check`, and `moon run dalbo:coverage --force` timed; the timings above                                                                                                                                                                                                                         | 139 tests, coverage 100% (29 files fully covered); `pnpm check` 7 tasks passed; coverage forced: 7.9 s. Every validation output as expected, on stdout, nothing on stderr; the store folder holds `dalbo-db.sqlite` and `dalbo-db-evolu`                                                                                                                                                                                                            |
| 8    | `1343dcb` | The search, over all of `packages/dalbo` (`src`, `bin`, `tests`): `z.string()`, `: string`, `string[]`, `as` and a capital or a letter, `.brand(`, `Record<string`                                                                                                                                                                                                                                                                                                 | Every hit sorted: brand definitions (`defaultBranded(…, z.string()…)`, 23 of them); `as const`; prose with the word "as"; raw input at an edge, parsed as it arrives (the process's variables in `environmentFrom`, git's own literal arguments); the tests' raw text, parsed into brands at once; the SQLite CHECK test's rows, plain on purpose; the keys of `FactShape`'s and Evolu's `AnyTables`' index signatures. No `as` casts, no `.brand(` |
| 8b   | `82dd3d7` | `slice add` with an id refused by the command line (the usage, exit 2); a parent's children taken in turn up to the 27th, refused; `pnpm check`                                                                                                                                                                                                                                                                                                                    | 138 tests, coverage 100% (29 files fully covered); `pnpm check` 7 tasks passed                                                                                                                                                                                                                                                                                                                                                                      |
| 9    | `e40d480` | Every relative link in AGENTS.md, the README, the conduct doc, the backlog, the package README and this plan resolved by a script; each command AGENTS.md names checked against `pnpm dalbo help` and the package scripts; `git config core.hooksPath` (the `commit-msg` hook is live); `pnpm check`                                                                                                                                                               | Links: all resolve but `docs/dalbo/slice-lifecycle.md`, which step 10 writes. Commands: `next`, `contracts`, `skills install` weren't here, and are out. `pnpm check` 7 tasks passed. Found: `packageManager` still `pnpm@12.25.1` (1b's row corrected)                                                                                                                                                                                             |
| 10   | `8899f5c` | `tests/unit/docs/sliceLifecycle.test.ts` against the doc; proved by breaking the doc twice (an arrow dropped, an arrow to a state the table doesn't allow), each failing the test, then restored; `moon task dalbo:coverage` lists the doc among its inputs; every relative link in the docs resolved; `pnpm check`                                                                                                                                                | The test passes on the doc and fails on both breaks ("expected … to have a length of 15 but got 14"). 140 tests, coverage 100%; `pnpm check` 7 tasks passed. Links: all resolve                                                                                                                                                                                                                                                                     |
| 11   | `f0df728` | Every doc outside `archive/` read against what the slice changed (`git ls-files '*.md'`): AGENTS.md, CLAUDE.md, the README, `docs/AGENT_CONDUCT.md`, `docs/requirements.md`, `docs/dalbo/slice-lifecycle.md`, this plan, `packages/brands/README.md`, `packages/dalbo/README.md`; the code's comments searched for what `slice add` no longer does and for "never writes git"; `pnpm check`                                                                        | One stale comment fixed (`sliceSchema.ts`: a slice "defined again to change them"). The rest checked and still right (the docs review in the story). `pnpm check` 7 tasks passed                                                                                                                                                                                                                                                                    |
| 11b  | `55f6996` | `completed` renamed `merged` in the schema, the usage, the tests, the docs; `drizzle-kit generate` for a second migration; that migration run on a copy of the live store (`TEST_DALBO_STORE_DIR` on a copy of `dalbo-db.sqlite`); the lifecycle test failing on the doc before it was changed, then passing; `pnpm check`                                                                                                                                         | The copy: both slices read back, two migrations recorded, the CHECK names `merged`. The test caught the doc still saying `completed`. 140 tests, coverage 100%; `pnpm check` 7 tasks passed                                                                                                                                                                                                                                                         |
| 11c  | `6674fc9` | `merged` split into `merged-to-parent` and `merged-to-main`, `handed-off` and `in-review` taken out; `slice set` refusing `merged-to-parent` to a slice at the top, as a first state and from `building`; every move tried on a subslice; a third migration, run on a fresh copy of the live store; the lifecycle doc's test, which failed until it read the diagram's aliases on its ends too; `pnpm check`                                                       | The copy: both slices read back, 3 migrations, both updates kept. 142 tests, coverage 100%; `pnpm check` 7 tasks passed. The plan's amendment missed that commit (a table the formatter had re-aligned didn't match the edit) and came in the next                                                                                                                                                                                                  |
| 11d  | `842c21b` | The merged states renamed `landed-on-parent` and `landed-on-main` in the schema, the usage, the tests, the docs; a fourth migration, run on a copy of the live store; the tick count on the scenarios page before and after; `pnpm check`                                                                                                                                                                                                                          | See the commit's check: 142 tests, coverage 100%. The copy: both slices read back, 4 migrations                                                                                                                                                                                                                                                                                                                                                     |

## What went differently from the plan, and why

The plan above stays as it was approved. This section says, as the work goes, where the outcome
differed from it, why we think it did, and what we learned (devalbo, 2026-12-05: "we shouldn't be
re-writing plan if it doesn't match our eventual outcome (it was only a plan)... we should just
assess what went different along with why we think it did"). The closeout's "Changes from the
plan" draws on it.

Each difference is one of two kinds (devalbo, 2026-12-05: "as plan evolved, new requirements were
realized and shortcomings were discovered"): **a requirement**, realized along the way, or **a
shortcoming**, of the plan or of what was built, discovered along the way.

| What differed                                                                                          | Kind                          | Why we think it did                                                                                                                                                                                                               | What we learned                                                                                                            |
| ------------------------------------------------------------------------------------------------------ | ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| The state machine became a type (`SLICE_MOVES`), enforced by `slice set`                               | Requirement                   | devalbo: "state machine should map to types", in an interview once step 2 began                                                                                                                                                   | Interview on the types before the steps that write them                                                                    |
| The schema defined once (`FACTS`), the stores' tables derived from it, one `FactStore<S>`              | Requirement                   | devalbo asked for it at 2b, when two stores with hand-written tables were about to be copied                                                                                                                                      | Same as above: the shape of the code is a design question, asked before copying                                            |
| Migrations per engine, none for Evolu                                                                  | Requirement                   | devalbo: "evolu should not be coupled to vanilla DB migration"                                                                                                                                                                    | The plan named migrations, not whose they are                                                                              |
| Writes go to SQLite and Evolu both, from the start                                                     | Requirement                   | devalbo: "start writing from outset to sqlite and evolu stores simultaneously"                                                                                                                                                    | Which store is read stays open, so both are timed (Timings)                                                                |
| Step 1b, upgrading pnpm and typescript, between steps 1 and 2                                          | Requirement                   | devalbo asked for the latest versions once work had started; the plan never checked versions                                                                                                                                      | Check versions at the plan's start, and plan the upgrades as a step                                                        |
| pnpm wasn't upgraded at 1b, though its commit and record say it was                                    | Shortcoming of what was built | Found at step 9, reading `package.json`: only typescript changed. The record was written from what was meant, and nothing checked the field afterwards                                                                            | A verification record states what was checked after the change, not what was asked for. Read the change back from the diff |
| The states slice-002 adds are drawn in a diagram of their own, not in the tested one                   | Shortcoming of the plan       | Step 10 asked for one state diagram held exactly to `SLICE_MOVES` and showing `approved` too; both can't be true of one diagram                                                                                                   | When a plan asks a test to hold something exactly, check that nothing else is asked of the same thing                      |
| The lifecycle's state diagram didn't draw, though its test passed                                      | Shortcoming of what was built | The test reads the diagram's arrows as text; nothing drew it, and a note before its state breaks Mermaid's drawing                                                                                                                | A diagram is checked by drawing it, by eye in a preview until a check does it                                              |
| A slice lands; commits and branches merge                                                              | Requirement                   | "Merged" was the slice's state and git's word for branches, so "a branch merged" and "a slice merged" read the same though K3 makes them differ                                                                                   | Give each layer its own verb: git's for commits and branches, dalbo's for slices                                           |
| Hand-off and review left the slice's states, and merged became `merged-to-parent` and `merged-to-main` | Requirement                   | Drawing subslices made plain that hand-off and review happen to a commit while its slice is still being built, and that "merged" means something different for a subslice                                                         | Name a state for what it's true of: a slice, a branch or a commit                                                          |
| `merged` replaced `completed`, and subslices were drawn                                                | Requirement                   | Drawing the lifecycle showed slice and branch states mixed; devalbo named the slice's last state for what happens to its branch, and asked for subslice examples                                                                  | A state named for an event (merged) says more than one named for a judgment (completed), most of all for subslices         |
| Step 2 cut into 2a–2d, with step 3's schema in them                                                    | Shortcoming of the plan       | Step 2's files import step 3's schema, so step 2 couldn't pass `pnpm check` alone; with coverage at 100%, the tables could only be covered by the stores' tests                                                                   | Order steps by imports, and cut them by what can be tested on its own, not by which file they came from                    |
| Steps 3 and 4 are one commit                                                                           | Shortcoming of the plan       | Step 3 had nothing left once the schema went in at 2b                                                                                                                                                                             | Follows from the row above                                                                                                 |
| `commands/sliceGraph.ts` and `facts/evoluWrites.ts` stayed in the working copy                         | Both                          | The file list was made from imports before the interviews. `sliceGraph.ts` is only used by `slice link`, which isn't here (shortcoming); the generic store replaced `evoluWrites.ts`'s per-type readers and writers (requirement) | List the files after the design interviews, by what each command needs                                                     |
| `@optique/zod` approved, then left out; dalbo has its own value parser                                 | Shortcoming of the plan       | Its parser typed a branded schema's value as the plain base type                                                                                                                                                                  | Before choosing a library, check that brands survive through it                                                            |
| `bin/dalbo.ts` exits once stdout flushes                                                               | Shortcoming of what was built | Evolu's handles kept each command alive 3–4 s after its work; only timing the real binary showed it (step 7)                                                                                                                      | Time the real binary, not only the code in-process                                                                         |
| Step 8b: `slice add` takes no id                                                                       | Both                          | An explicit id let a slice be added twice (shortcoming), seen when re-adding with an id was suggested after the store mix-up; devalbo ruled ids given by hand out (requirement)                                                   | Tests covered the path, but nobody asked whether it should exist. A command's shape gets the same review as its code       |
| The new store restarted before slice-001 was in it                                                     | Both                          | slice-001's own add was left until validation, so another slice took its id in the empty store (shortcoming); the fix proposed was a patch, and devalbo's rule is to restart (requirement)                                        | A slice's own facts go into a new store first. Restarts want a command (Later slices)                                      |
| Clankers commit on their slice branch                                                                  | Requirement                   | devalbo, mid-slice: handing each commit back slowed the loop                                                                                                                                                                      | Step 9 brings AGENTS.md and the conduct doc in line                                                                        |
| Four commits on this branch change only the plan, for the slice-start slice                            | Requirement                   | Its design was talked through here, mid-slice, and recorded where the conversation was                                                                                                                                            | Designs for later slices could go to `docs/requirements.md`, or their own branch once `slice start` exists                 |

## Closeout (filled in when the slice ends, merged or not)

The plan's closing record of how the branch ended (devalbo, 2026-12-05: "recording closeout of
branch/candidate run would be good closing documentation"). Filled in by hand, since `handoff`,
`candidate` and `land` aren't promoted yet. Committed on the branch as its last commit, whichever
way it ends.

### If it's merged

- **Branch:** `slice-001-promote-minimum`, its head commit (full hash), and the commits on it,
  one line each.
- **Candidate run:** `pnpm check` at that head: its output, every task's result, and coverage per
  package.
- **Validation:** the commands in Validation §2 as devalbo ran them, with their output, and any
  line that differs from the expected output, with the reason.
- **Working copy:** what was split in `dalbo-full-2026-12-05`, its tests' result, and
  site-devalbo.com's `pnpm check` after the last refactor.
- **Unbranded search:** step 8's search and its result.
- **Changes from the plan:** what was done differently, and who agreed to it.
- **Merge:** how `main` took the branch (a fast-forward), and `main`'s commit after it.
- **dalbo:** the final `slice set slice-001 --state landed-on-main` and its fact id.
- **History:** every fact about slice-001, from every store that held it (the archive's
  `facts.sqlite`, then `dalbo-db.sqlite`): its time, fact id, author, and what it says, notes in
  full.
- **Docs review:** each doc checked (step 11), and what was updated.
- **Left for later:** what goes into `docs/requirements.md` from this slice.

### If it's stopped without merging

A slice can be stopped. The plan is still closed out, so the story says why.

- **Why it stopped,** who decided, and when, in their words.
- **What it got to:** the branch head (full hash), the last step reached, and the last `pnpm check`.
- **What's kept:** the branch stays as it is, for the record, unless devalbo says to delete it.
  What carries over to other slices (by name, or by id once they're added).
- **The working copy:** splits made for this slice stay if they're sound, or are undone. Either way
  it still passes its tests and site-devalbo.com's `pnpm check`.
- **dalbo:** `slice set slice-001 --state dropped --note "<why>"` and its fact id.
- **History:** every fact about slice-001, as for a merge.

### As it ended (2026-12-06)

Filled in against "If it's merged". The merge and the landing come after this closeout's commit,
so they can't be in it: they're given as what happens next, and their record is git's (`main`'s
commit) and the store's (the landing fact).

- **Branch:** `slice-001-promote-minimum`. Its head is the commit with this closeout, the one after
  `7c938a9fe40aebf071a963016c5e122313e226cc`. Its commits before it, 52, oldest first:

  - `fe2a7e9` slice-001: its plan, approved
  - `16aba71` slice-001 step 1: dalbo-brands promoted, moon runs the checks directly
  - `c88d357` slice-001 step 1b: pnpm 12.26.0, typescript 7.1.1-rc
  - `3c4606e` slice-001 step 2a: the dalbo package, the branded slice schema and its state machine
  - `f3f6f9b` slice-001 step 2b: the schema up front, derived sqlite tables, the store interface and the sqlite store
  - `6cf0e48` slice-001 step 2c: the evolu store, its tables derived from the schema, and the relay
  - `2560675` slice-001 step 2d: the adapters, cut to what the slice commands need, and the repo root
  - `123ee47` slice-001 step 4: stores a command opens, writes to sqlite and evolu both, and signing
  - `6697b8e` slice-001 step 5: slice add, assign and set, held to the state machine, and the slices view
  - `e989837` slice-001 step 6: the new command line, every option branded, and pnpm dalbo runs it
  - `796fb96` slice-001 step 7: the integration test, and the binary exits once stdout flushes
  - `1343dcb` slice-001 step 8: the unbranded search over the whole package, nothing left
  - `82dd3d7` slice-001 step 8b: slice add takes no id, a subslice's from its parent by the scheme
  - `13031f6` slice-001 plan: a plan from anywhere, for the slice start slice
  - `d05539f` slice-001 plan: answers on a plan from a file
  - `d162578` slice-001 plan: slice add and slice start apart, start leaves the checkout unless asked
  - `1dd5495` slice-001 plan: a plan's title and its slice's name are independent
  - `e0acf55` slice-001 plan: matched to the git history and the restarted store, and a restart command asked for
  - `457c704` slice-001 plan: the plan left as approved, and what went differently assessed beside it
  - `d42dd17` slice-001 plan: the approved usage restored, differences sorted into requirements realized and shortcomings found
  - `fee8d51` slice-001 plan: amendments kept, and the plan workflow takes just-in-time changes
  - `6bd0710` slice-001 step 9 begun: docs/requirements.md is the backlog until items are promoted to slices
  - `46ab539` slice-001 step 9: the backlog lasts until dalbo has an informal way to record things, itself an item
  - `6c521ae` slice-001 step 9: slice start and plan approval promoted from the backlog as slice-002
  - `4d286ed` slice-001 step 9: the backlog item comes before suggestions, built so they can join it
  - `e40d480` slice-001 step 9: the conduct doc, agents.md, the readmes, brought to what's promoted
  - `8899f5c` slice-001 step 10: the slice lifecycle in mermaid, its state diagram held to slice_moves by a test
  - `f0df728` slice-001 step 11: the docs review, one stale comment fixed
  - `e984b96` slice-001 step 10: the state diagram draws, its note moved into the prose
  - `55f6996` slice-001 step 11b: merged replaces completed, with a migration, and subslices drawn
  - `22693c7` slice-001: subslice answers recorded in the lifecycle
  - `6674fc9` slice-001 step 11c: merged-to-parent and merged-to-main, hand-off and review out of the slice's states
  - `67638f2` slice-001 step 11c: the plan amended for merged-to-parent and merged-to-main, two items to the backlog
  - `b512b79` slice-001: the interview asks whether to split a slice, and a split drawn
  - `303aed6` slice-001: managing a parent while its parts land, drawn and put in the backlog
  - `e7b25e0` slice-001: subslice scenarios as truth tables, to be answered
  - `e937092` slice-001: subslice scenarios ask agree with a check box
  - `b6d01be` slice-001: rows not ticked go to an interview
  - `d002c42` slice-001: what's recorded and what's inferred, as table r, and squashed branches
  - `a5354de` slice-001: table r adds observed and later, and open or closed explained
  - `eee9f39` slice-001: git recorded as commit hashes, branch names as labels
  - `f664463` slice-001: subslice scenarios rewritten from bfg's practice, git's records kept in git
  - `864b9c8` slice-001: r16 inferred from the first commit, squashing avoided, pushed refs monitored
  - `0683566` slice-001: r16 from the first commit's parent, squashing avoided, pushed refs monitored (the last commit held devalbo's ticks)
  - `842c21b` slice-001 step 11d: slices land, commits and branches merge: landed-on-parent and landed-on-main (with devalbo's latest ticks)
  - `856a9a1` slice-001: work after a slice lands becomes its subslices
  - `14a8a43` slice-001: a slice is never really closed: land optimistically, with discipline and honesty
  - `983c4dd` slice-001: k2, branches reviewed and merged one at a time, bundled or stacked (with devalbo's ticks on p3, p4, k1)
  - `feedfa9` slice-001: k3, a slice lands when the maintainer records it, the closeout in its plan
  - `cfdfd3e` slice-001: b5 and b6 warn, not refuse: a smell, not a failure (with devalbo's ticks on k3 and table b)
  - `c95e664` slice-001: c4 warns, as b5 and b6
  - `7c938a9` slice-001: subslice scenarios answered, settling, a parent's state inferred, the closeout drafted, the lifecycle test branded

- **Candidate run:** `pnpm check` at `7c938a9`, on Node 26.14.0, the closeout's commit changing
  only this plan: 7 tasks completed: `brands:typecheck`, `brands:lint`, `brands:coverage` (8 files,
  55 tests), `dalbo:typecheck`, `dalbo:lint`, `dalbo:coverage` (26 files, 142 tests), `root:format`.
  Coverage 100% in both packages, as their thresholds hold it. `dalbo candidate` isn't promoted, so
  this is moon's result alone.
- **Validation:** devalbo ran Validation §2 on 2026-12-06, with `DALBO_STORE_DIR` exported once for
  the shell instead of on each line, and `unset DALBO_STORE_DIR` after the `rm`. The store folder is
  gone after. Every line matched the expected output:

  1. `dalbo: no slices`
  2. `dalbo: slice-001 added h-SE1KNA to sqlite and evolu`
  3. `dalbo: slice-002 added pIk6j-6n to sqlite and evolu`
  4. `dalbo: slice-001 assigned GnmP5FsD to sqlite and evolu`
  5. `dalbo: slice-001 set xhgPhXTN to sqlite and evolu`
  6. `slice-001  building  clanker-d-albo-1  promote the minimum from the archive  plan docs/dalbo/plans/slice-001-promote-minimum.md`,
     then `slice-002  -  -  promote the minimum from the archive  plan docs/dalbo/plans/slice-001-promote-minimum.md`
  7. `dalbo: AUTHOR_REQUIRED: name yourself with --author: every write says who`, exit 2
  8. `dalbo: SLICE_NOT_FOUND: no slice slice-999: add it before setting it`, exit 2
  9. `dalbo: SLICE_MOVE_INVALID: slice-001 can't move from building to planned`, exit 2
  10. The usage, exit 2
  11. The same two lines as 6, from Evolu

  Around the expected lines, not in the plan's expected output: Node's `ExperimentalWarning: SQLite
  is an experimental feature` on every command (stderr, from `node:sqlite`), pnpm echoing each
  command (`$ node packages/dalbo/bin/dalbo.ts …`), and pnpm's `[ELIFECYCLE] Command failed with exit
  code 2.` after each refusal, which is how the exit 2 shows. None is dalbo's output; the warning is
  for the backlog (silenced, or said once).

- **Working copy:** split in `dalbo-full-2026-12-05`, the records in the verification table:
  `sliceSchema.ts` out of `coordSchema.ts` (2a), `repoRoot.ts` out of `commands/workspace.ts`
  (2d), `storeAccess.ts` out of `commands/facts.ts` and `signing.ts` out of `commands/coord.ts`
  (3, 4), `sliceAdd.ts` out of `commands/sliceWrites.ts`, `sliceSet.ts` out of `commands/slices.ts`
  and `factRows.ts` out of `commands/coord.ts` (5). Run again 2026-12-06 on Node 26.14.0: its tests,
  71 files and 551 tests passed; site-devalbo.com's `pnpm check` passed.
- **Unbranded search:** step 8's search run again 2026-12-06 over `src`, `bin` and the tests. In
  `src`, the same kinds of hit as step 8 and nothing new: brand definitions, prose with "as", and
  the edges step 8 sorted (git's arguments in `adapters/git.ts`, the index signatures of
  `FactShape` and `AnyTables`). In the tests, one finding: **`tests/unit/docs/sliceLifecycle.test.ts`
  (step 10) read the doc's lines as plain strings** (`readonly string[]`, `Record<string, …>`,
  `id: string`), which the brand rule doesn't allow. Branded 2026-12-06 (`DiagramLine`,
  `DiagramName`, `Matched`, each parsed as it's read); the search finds nothing in it now.
  The test helpers that take a literal and parse it at once (`id`, `note`, `path`) are edges, as
  step 8 had them.
- **Changes from the plan:** the amendments (Design §2 three times, step 9, slice-002's design),
  each agreed with devalbo and kept where it was made, and "What went differently from the plan,
  and why", above.
- **Squashed for landing** (devalbo, 2026-12-06: "can we squash all those scenario doc update commits into a single doc approval commit?"). Squashing an existing branch is avoided (R17, W6), so it's
  onto a new branch, `slice-001-promote-minimum-squashed`, from `303aed6`, the commit before the
  scenarios began, with the original kept as it is. The 17 commits from `e7b25e0` to `7c938a9`
  become two, each passing `pnpm check`: step 11d's code with the lifecycle doc its test reads
  (`packages/` and `docs/dalbo/slice-lifecycle.md` as at `7c938a9`), then the scenarios approved
  (the rest of `docs/` as at `7c938a9`). Then this closeout. The squashed branch's last tree is
  the original's, to the byte. Every hash this plan names (the verification record, the list above)
  is the original branch's, which is kept so they stay reachable.
- **Merge:** next, devalbo's: `main` fast-forwarded to the squashed branch's head, so `main`'s
  commit after it is this closeout's.
- **dalbo:** next, devalbo's, after the merge: `slice set slice-001 --state landed-on-main`. Its fact
  id is the store's record, not this plan's.
- **History:** every fact about slice-001, read only, oldest first.

  The archive's `facts.sqlite` (the archive's dalbo, before the new store):

  | At (UTC)                 | Fact id                  | Author  | What it says                                                                                                                                                                                                       |
  | ------------------------ | ------------------------ | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
  | 2026-12-05T23:10:39.89…  | `3m9drLmV0hdvDuW4vKqxzg` | devalbo | added: "promote the minimum from the archive: the workspace's checks, the store (SQLite and Evolu), command parsing, the slice, area, profile and status commands, docs/AGENT_CONDUCT.md and docs/requirements.md" |
  | 2026-12-05T23:12:20.305Z | `pl3BfJDQiNThMlHVT_Tfiw` | devalbo | owner `clanker-d-albo-1`                                                                                                                                                                                           |
  | 2026-12-05T23:12:20.614Z | `gz5DqODktfbgNnmFDRfTDw` | devalbo | state `building`                                                                                                                                                                                                   |
  | 2026-12-06T01:34:11.632Z | `ndahCiK3p2gfok06orYbUg` | devalbo | note: "plan re-approved: promote from the working copy, closeout for either ending, the plan as the branch's story, history logged at closeout, validation in its own store"                                       |

  The first `dalbo-db.sqlite`, moved aside to `aside-2026-12-05/` when the store was restarted:
  one fact named slice-001, `P99g7bAL5nEE-YuBCTIWHA` at 2026-12-06T02:54:02.350Z by devalbo, "slice
  start and plan approval, with roles". It was meant as slice-002, given slice-001 because that
  store didn't yet hold this slice; that's why the store was restarted (the story, 2026-12-06).

  `dalbo-db.sqlite`, the store now:

  | At (UTC)                 | Fact id                  | Author  | What it says                                                                                        |
  | ------------------------ | ------------------------ | ------- | --------------------------------------------------------------------------------------------------- |
  | 2026-12-06T03:20:16.928Z | `M5TvvRJaaaaAfAvWBxifqg` | devalbo | added: "promote the minimum from the archive", plan `docs/dalbo/plans/slice-001-promote-minimum.md` |
  | 2026-12-06T03:28:25.684Z | `QujcjgFGlteXJAphkza7MA` | devalbo | owner `clanker-d-albo-1`                                                                            |
  | 2026-12-06T03:28:26.001Z | `UaUhEXv6bfHfJgfxggyJVw` | devalbo | state `building`                                                                                    |

  The landing fact comes after this commit (dalbo, above).

- **Docs review:** step 11 (`f0df728`): every doc outside `archive/` read again and updated, as its
  verification row says; since then the lifecycle, the scenarios page, the conduct doc's §13 and
  the backlog, each with the commit that changed it.
- **Left for later:** the backlog's "Next" and "Found while drawing subslices", added by this slice;
  the subslice scenarios' unticked rows, for the slice that builds subslices; the pnpm 12.26.0
  upgrade (step 1b's correction), devalbo's to decide.

## Later slices (into `docs/requirements.md`, not built here)

Now in [`docs/requirements.md`](../../requirements.md), the backlog (step 9's amendment). Kept here
as they were first suggested.

In the order I'd suggest: the checks and `dalbo all` (the verdict back); profiles and areas;
agent state; `slice link`, `slice place`, `roadmap`, `next`; parity (which store is read,
`facts compare` as a check, byte-identical `facts export`); `status`; the rest of the archive.

- **A store restart command** (devalbo, 2026-12-05: "having restart command would be good... add
  to requirements"). Restarting this repo's store took a hand `mkdir` and `mv`. A command would:
  move both stores (`dalbo-db.sqlite`, `dalbo-db-evolu/`) aside under a dated folder in the same
  store folder, never delete them, leave the archive's `facts.sqlite` alone, refuse while a relay
  is serving the store, say what it moved and where, and log itself once the command log exists.
  It goes into `docs/requirements.md` in step 9.

## Requirements found along the way

- The slice command makes the slice's branch and its plan on that branch, together, with the plan
  linked (devalbo, 2026-12-05: "the plan should be created on the branch with the slice command as
  well").
- A slice's spec comes from an interview, and the answers are kept in the plan, dated (devalbo,
  2026-12-05: "interviewing should happen"). dalbo might lead the interview or record it.
- A plan has design and contracts, implementation and validation, and is approved before work
  starts (devalbo, 2026-12-05). dalbo could record the approval as a fact.
- When a slice reaches a terminal state (`landed-on-parent`, `landed-on-main` or `dropped`), dalbo writes its history (every
  fact about it, notes in full) into its plan's closeout, so git becomes the system of record. By
  hand until then.
- dalbo records a slice's closeout: the branch's head, the candidate run and its verdict, the
  merge (the archive's `handoff`, `candidate`, `land` and `report merges` do part of this). The plan's
  Closeout section is the record until then.
- `profile set --agent <clanker>`: a person writes a clanker's profile. dalbo knows people from
  clankers, and refuses a profile written by a clanker.
- A person can record a clanker's state (`agent set` for someone else).
- `slice show <slice>`: its plan and its whole history (`slices` shows only the latest note).
  Changing a plan shouldn't need the whole name.
- `dalbo <command> --help` shows that command's help, not "Unexpected option" and all of it.
- Hide Node's `ExperimentalWarning` for SQLite. On Node 24 it breaks five integration tests; on
  Node 26 it isn't printed.
- Keep dependencies on their latest versions: a check, or a step in every plan, that lists what's
  out of date (devalbo, 2026-12-05: "we should make sure we're on latest versions of libraries").
- A check that refuses unbranded strings, as bfg's closed-set checks do (the schema walk, the
  oxlint plugin, a set written out twice), so step 8's search doesn't have to be done by hand.
- **Clankers commit on the branch they're working on** (devalbo, 2026-12-05: "i think clankers are
  OK to make commits to git for branches they are actively working on"): `git add -A` and a
  one-line `git commit`, on the slice branch the clanker is on. Every other git write stays the
  maintainer's. AGENTS.md ("Never write git state") and docs/AGENT_CONDUCT.md §3 are updated to
  say so in step 9, and checked in step 11. From step 6 on, I commit each step myself.
- A command that opens Evolu waits for the relay (up to 5 seconds) when none is running, so a
  write without `dalbo relay` takes a few seconds. Say so when it happens, or wait less.
- **`slice add` takes no id** (devalbo, 2026-12-05: "don't accept ID when adding... if adding a
  subslice, you should provide parent slice ID, but subslice ID should be generated based on rule
  scheme"). A slice gets the next number, or with `--parent` the parent's next child. So one
  can't be added twice, and renaming by adding again is gone. A rename would need its own command.
- **A store gone wrong is restarted, not patched** (devalbo, 2026-12-05: "if we have to restart
  DB, we should restart DB rather than give commands which can mess with integrity"). The new
  store had one slice added before slice-001, so it took slice-001's id. It's moved aside and
  begun again, never given an id by hand to make up for it.
- **Plans change just in time, and the workflow says how** (devalbo, 2026-12-05: "keep approved
  amendments... and we should update plan workflow to account for these "just in time"
  learned/updated changes"). Once work starts, a plan changes in two ways only:
  - **An amendment**, agreed with the maintainer before the work it changes: it goes into the
    plan where it belongs, with the maintainer's words and the date, and the story records it.
    Amendments stay; the plan is the approved plan plus its amendments.
  - **A difference**, where the outcome went another way without an amendment: the plan is left
    as it is, and the difference goes into "What went differently from the plan, and why", as a
    requirement realized or a shortcoming discovered, why we think it happened, and what we
    learned.
    Never the plan rewritten to match what happened. Step 10's lifecycle doc and step 9's conduct
    doc say so, and every plan has the "What went differently" section, as this one does.
- `dalbo slices | head` can end in EPIPE: the working copy's `endOnClosedPipe` comes back with
  the command line's next slice.
- Writes go to both stores (built in this slice: Design §3). Before it, `profile set` and
  `slice add` wrote to SQLite only, with no `evolu/`.

## Interview: how a slice begins (devalbo, 2026-12-05)

Not part of slice-001. A later slice, with its own plan, covers `slice start` and plan approval
together (devalbo: plan approval goes "with slice start").

| Question                     | Answer                                                                                   |
| ---------------------------- | ---------------------------------------------------------------------------------------- |
| What is an approval tied to? | The plan file's hash (git's blob hash)                                                   |
| Which copy is hashed?        | As committed at the slice branch's head; refused while the file has uncommitted changes  |
| What does approval change?   | A new state, `approved`, between `planned` and `building`                                |
| Plan edited after approval?  | Flag and block: stays `approved`, shown as changed, `building` refused until re-approved |
| Who approves?                | Holders of a role (`approver`). Roles start being enforced here                          |
| Who grants the first role?   | The first grant in a store with no role facts is free; after that, only a holder grants  |
| How does a slice begin?      | `slice add`, `slice start`, the plan written and committed, `slice approve`, building    |

What that slice would build:

- `dalbo slice start <slice> [--short <name>]`: makes `slice-<id>-<short>` and the plan stub
  `docs/dalbo/plans/slice-<id>-<short>.md` on it, links the plan, and leaves the slice `planned`.
- `dalbo slice approve <slice> --author <approver>`: reads `<branch>:<plan>` from git, writes a
  `planApproved { repo, slice, plan, blob, at }` fact, and moves the slice to `approved`. It's
  refused without the role, without a committed plan, or with uncommitted changes to the plan.
- `slice set --state building` is refused unless the slice is `approved` and its plan's hash at the
  branch head still matches. `slices` shows `plan changed since approval` when it doesn't.
- Role facts (`role grant|revoke`) come with it, written to both stores.
- Note: the free first role grant is to be locked down later (devalbo, 2026-12-05: "first role
  grant can be locked down later"). Until then, whoever makes the first grant after a store reset
  holds the role, so a replay has to keep the original order.
- With store reset and replay in mind: the approval holds the blob hash, so a replay can check it
  against git.

**A plan from anywhere** (devalbo, 2026-12-05: "in theory, a plan doc could come from anywhere,
we should be able to feed it to slice & plan type of command, and get rolling and have
branch/doc/history ready to go"). So the slice's first command can take a plan written beforehand
(by a person, another clanker, another repo or tool) and do the rest in one go:

- `dalbo slice start --plan-from <file> [--parent <slice>] [--short <name>]`: adds the slice with
  the next id (its name from the plan's title), makes `slice-<id>-<short>` from main, puts the plan
  at `docs/dalbo/plans/slice-<id>-<short>.md`, links it, and makes the branch's first commit, so
  the branch, the plan and its history are ready. The slice is left `planned`, for `slice approve`.
- Without `--plan-from`, the same with a stub plan, as above.
- The fact keeps where the plan came from and its hash as given, so the history goes back past the
  branch.

Answered (devalbo, 2026-12-05):

- **From a file only**, for now: "plan only comes from file for now".
- **From the template, with its title filled in**: "plan should come from a template with a filled
  out title". The file follows the plan template; a missing title, or a file that isn't the
  template, is refused.
- **dalbo may write git for this**: "writing to git for initial plan/commit is OK, it shouldn't be
  impacting existing work". Only the new branch and its first commit. My suggestion for "not
  impacting": make them without touching the checkout (git's plumbing: `hash-object`,
  `mktree`/`read-tree` on a temporary index, `commit-tree` on main, `update-ref`), so whatever
  branch and uncommitted work you have stays as it is. A branch that already exists is refused.
  Still open: does `slice start` switch to the new branch, or leave that to you?
- **`--short`**: the short name in the branch and the plan's file name (`promote-minimum` in
  `slice-001-promote-minimum`), since the title is too long for them. Suggested: made from the title
  (lowercase words joined by hyphens, cut to a few words), with `--short` to say it instead.

**Add and start, apart** (devalbo, 2026-12-05: "slice add isn't expected to change branches, so
start should do the changes for the branch being started, but the user should not move unless a
flag is set, maybe"). This replaces `start` adding the slice:

- `slice add` writes to the store only, never to git, as it does now.
- `dalbo slice start <slice> --plan-from <file> [--short <name>] [--switch]`, on a slice already
  added:
  1. Checks the plan (the template, its title filled in) and that the slice is `planned` with no
     branch yet.
  2. Git: makes `slice-<id>-<short>` from main with one commit adding the plan at
     `docs/dalbo/plans/slice-<id>-<short>.md`, without touching the checkout.
  3. Store, last: records the slice started, with its plan, branch and commit.

  **Amended, 2026-12-06:** what's recorded is hashes, and a subslice starts from its parent
  (devalbo: "i'm wondering if commit hashes are more important to record than branch names", and
  earlier on subslices, "from parents branch, generally"). Step 2 makes a subslice's branch from
  its parent's branch's head, and a slice's at the top from `main`'s. Step 3 records the commit it
  started from and the plan's first commit, by their full hashes, with the branch name as a label
  only. Adopting a branch on a second run checks those hashes. 4. With `--switch`, and only then, switches to the branch. It's refused before anything is
  written if the working tree has uncommitted changes.

- Where it can stop, each visible and finished by running it again:
  - Before git: a slice added, not started. That's a state of its own, not a broken one.
  - After git, before the store: a branch whose slice isn't started yet. Run again, `start`
    adopts it if it holds exactly this plan (by hash), and refuses with what it found otherwise.
    `slices` lists a `slice-*` branch with no start behind it.
  - After the store, before switching: started. `git switch` finishes it.
- The plan's title and the slice's name are independent (devalbo, 2026-12-05: "does not have to
  match, doesn't replace"). The title only has to be filled in, and the name stays as added.

## Ideas, not decided

- Export the store's state and keep it in git, so it lines up with the slice branches (devalbo,
  2026-12-05: "in theory, we should be able to export state of dalbo DB and record in git to keep
  aligned with slice branches... not sure how that'll play out yet"). This fits with the
  byte-identical `facts export` and with replay: an export at a branch's head would be the facts
  as of that branch. Open: what a branch's export holds (all facts, or its slice's), and how two
  branches' exports merge.

## The story so far (dated; resume from the last entry)

Notes and updates about the slice stay in dalbo's store while the slice is open. When it reaches a
terminal state (`landed-on-parent`, `landed-on-main` or `dropped`), its whole history is written into the closeout, so git
becomes the system of record (devalbo, 2026-12-05: "maybe keep notes in dalbo db until terminal
state for plan, at which point notes/history get logged to plan doc so git becomes system of
record"). This story keeps what isn't a fact: decisions, interviews and what happened.

- **2026-12-05:** the store was reset twice to start clean, and then a third time to start over
  completely. devalbo added their profile and slice-001.
- **2026-12-05:** devalbo made the branch `slice-001-promote-minimum`, assigned slice-001 to
  clanker-d-albo-1, and set it `building`. clanker-d-albo-1's agent state was recorded as building
  slice-001 on the branch. All of this was done by hand, since there's no `slice start` yet.
- **2026-12-05:** clanker-d-albo-1 followed the imports: the commands first named need 92 of the 104
  files. A first plan was written before any interview, and devalbo asked for one: "the plan should
  be created on the branch with the slice command as well, and interviewing should happen".
- **2026-12-05:** interviewed (the tables above). The plan was rewritten from the answers, and
  approved by devalbo: "ok, i approve the plan". The approval is recorded here by hand, since dalbo
  can't record it as a fact yet.
- **2026-12-05:** interviewed again, on how a slice begins (its section above). It's for a later
  slice.
- **2026-12-05:** revised after approval, waiting for re-approval: promotions come from the working
  copy, refactored as we go, and the repo's `archive/` stays a snapshot. `pnpm dalbo` stays on the
  archive until step 6. Added a closeout for either ending, and this story.
- **2026-12-05:** decided: the working copy gets no git history. Its splits are recorded in this
  story.
- **2026-12-05:** re-approved by devalbo: "i re-approve the plan for slice 1".
- **2026-12-05:** decided: a slice's notes and updates stay in dalbo's store until it reaches a
  terminal state, and then go into the closeout. So validation runs in a store of its own, and the
  real store is never reset: the new dalbo's files (`dalbo-db.*`) start empty beside the archive's
  `facts.sqlite`.
- **2026-12-05:** the plan committed (`fe2a7e9`), and devalbo's note recorded (`ndahCiK3`).
- **2026-12-05, step 1:** `packages/brands` copied whole from the working copy's
  `packages/brands` (no split needed, and nothing in the working copy changed). Its
  `vitest.config.ts` now holds coverage at 100% itself (`thresholds: { 100: true }`), since no dalbo
  verdict does. The moon tasks call `tsc`, `oxlint --type-aware` and `vitest run --coverage`, and the
  root's `oxfmt --check`, with no `allowFailure`. `pnpm check` is
  `moon run :typecheck :lint :coverage :format`. A planted type error and a planted cast each
  failed their task. Brands: 8 test files, 55 tests, 100% coverage.
  - Not in the plan: the workspace now takes `archive/dalbo` instead of `archive/*`, so
    `dalbo-brands` isn't defined twice. The archive's dalbo gets it from `packages/brands`, the same
    code. The lockfile changed to match. `check:times` and `check:exceptions` still run the archive.
    `pnpm dalbo` still runs the archive and reads the store.
- **2026-12-05:** added to the plan, to be approved: step 10, the slice lifecycle in
  `docs/dalbo/slice-lifecycle.md` with Mermaid state diagrams, swimlanes and flowcharts, and
  step 11, a review of the docs, which every plan has from now on.
- **2026-12-05, step 2 reordered (to be approved):** the step-2 files import step 3's schema
  (`facts/schema.ts`, `tables.ts`, `evoluTables.ts`) and `adapters/git.ts`, so step 2 can't pass
  `pnpm check` alone. Steps 2 and 3 become three parts, bottom-up, each passing on its own:
  - **2a, the leaves:** the package (`packages/dalbo`: package.json, tsconfig, vitest at 100%,
    moon), `commands/result.ts`, `commands/sliceIds.ts`, `facts/waitFor.ts`, `facts/columns.ts`,
    `facts/storeWhere.ts`, and `facts/sliceSchema.ts`, split in the working copy out of
    `facts/coordSchema.ts` (the slice facts and the ids, repos and agents they name).
  - **2b, the schema:** `facts/schema.ts`, `tables.ts` and `evoluTables.ts` split, then copied
    (step 3 as planned).
  - **2c, the store:** `facts/store.ts`, `sqliteStore.ts`, `evoluStore.ts`, `evoluWrites.ts`,
    `evoluNode.ts`, `relay.ts`, and the adapters (`ports.ts`, `node.ts`, `facts.ts`, and `git.ts`,
    cut to the reads dalbo needs: the repo's first commit). `commands/workspace.ts` comes too, for
    each fact's `repo`.
  - `commands/sliceGraph.ts` stays in the working copy: only `slice link --waits-on` uses it.
- **2026-12-05:** devalbo approved steps 10 and 11 and the reordering ("yes"), and asked for a
  verification record: the section above, one entry per step.
- **2026-12-05:** interviewed on the state machine (rows above): the proposed moves, no state until
  the first `set`, and the doc's diagram checked by a test. Design §2 holds the table.
- **2026-12-05, 2a in progress:** in the working copy, `facts/sliceSchema.ts` split out of
  `facts/coordSchema.ts` (`SLICE_ID`, `sliceIdSchema`, `repoSchema`, `agentSchema`, `SLICE_STATES`
  and the `slice` and `sliceUpdate` schemas, as `SLICE_SCHEMAS`). `coordSchema.ts` imports and
  re-exports them, so nothing else changed. On Node 24.12 five integration tests fail on Node's
  SQLite warning, with or without the split. On Node 26.14.0 (`.nvmrc`), all 551 tests pass, and
  site-devalbo.com's `pnpm check` passes (29 checks).
- **2026-12-05, step 1b:** devalbo asked that the libraries be on their latest versions. All were,
  but for `pnpm` (12.26.0) and `typescript` (7.1.1-rc, the newest pre-release; the newest stable,
  7.0.2, is older than the 7.1.0-beta we had). devalbo approved both, and they're installed. Node
  26.14.0 is the latest LTS, and `.nvmrc` holds 26. Dependencies stay on their latest versions as
  slices go (a requirement).
- **2026-12-05, 2a:** `packages/dalbo` made: package.json (`dalbo-brands` and `zod` only, so far),
  tsconfig, vitest holding coverage at 100%, moon (tag `tool`). Promoted and branded:
  `facts/sliceSchema.ts` (brands `SliceId`, `Repo`, `Agent`, `SliceName`, `PlanPath`, `Note`,
  `FactTime`; the `SLICE_STATES` enum; the typed `SLICE_MOVES` table and `canMove`),
  `commands/sliceIds.ts` (takes and gives `SliceId`s only, parsing what it builds),
  `commands/result.ts` (a closed set of error codes, so far `AUTHOR_REQUIRED`, `SLICE_NOT_FOUND`
  and `SLICE_MOVE_INVALID`, with messages as `ShownWords`), `facts/waitFor.ts` (as it was), and
  `facts/storeWhere.ts` (plus `STORE_FILES`: `dalbo-db.sqlite`, `dalbo-db-evolu`, `dalbo-db-relay`).
  - Changes from the plan: `facts/columns.ts` goes to 2b, since only the SQLite tables' tests cover
    it. `sliceIds.ts` no longer takes text that isn't a slice id, so the archive's "null for an id
    that isn't one" is gone: the type rules it out.
  - What "branded" means here, as applied: every type, signature, schema and stored value is a
    brand, an enum or a literal. Text appears only where it's parsed into a brand at once: a brand's
    own definition, and raw input at an edge.
- **2026-12-05, 2b started:** in the working copy, `facts/sliceTables.ts` split out of
  `facts/coordTables.ts` (the `slice` and `slice_update` tables, as `SLICE_TABLES`, which
  `coordTables.ts` spreads), and added to `drizzle.config.ts`. `drizzle-kit generate` found no schema
  change. All 551 tests pass on Node 26, and site-devalbo.com's 29 checks pass.
- **2026-12-05, 2b and 2c re-cut:** the tables are only covered by the stores' tests, so the parts
  go by store. 2b is the schema, the SQLite tables and migrations, `facts/store.ts` and
  `facts/sqliteStore.ts`. 2c is Evolu (its tables, writes, platform, relay and store) and the
  adapters.
- **2026-12-05:** interviewed on the schema (rows above): defined once, passed to the stores, tables
  derived from it, drizzle-kit over the derived tables, and one `FactStore<S>` interface that both
  stores implement (Design §3). This replaces the hand-written tables, so the split
  `sliceTables.ts` in the working copy stays there: it isn't promoted.
- **2026-12-05, 2b:** the schema up front and the SQLite store. `facts/schema.ts` (`FACTS`, the
  generic `FactSchemas<S>`, `FactOf`, `StoredOf`, the `FactId` brand, `parseStored`, which parses a
  row's id and author and then its fields by the fact's schema). `facts/store.ts` (`FactStore<S>`,
  `canonicalJson` as a `CanonicalJson` brand, `factId`, `withIds`). `facts/columns.ts`, trimmed to
  what the tables use (`EnumLiteral`, `oneOf`, `isText`, `orNull`). `facts/sqliteTables.ts` derives
  each table from its zod schema, reading field kinds from `z.toJSONSchema` (brands `SqlName`,
  `FactTypeName`, `FieldName`); a field kind it doesn't map yet throws. `facts/sqliteStore.ts`
  (`SqliteFile`, `MigrationsFolder`, `SqliteSchema<S>`, `DALBO_SQLITE`, `openSqliteStore`), and its
  migration `20261206015751_facts`. Tests: one contract suite run against an in-memory store and
  SQLite; the archive's real ids for slice-001 (`3m9drLmV0hdvDuW4vKqxzg`) and its first update
  (`gz5DqODktfbgNnmFDRfTDw`) reproduced, so facts written now replay later. Deps added:
  `@evolu/common` 8.30.0 (for ids), `drizzle-orm` and `drizzle-kit` 1.0.0-rc.6.
  - Not promoted: the working copy's `sliceGraph.ts` (no command needs it yet) and its split
    `sliceTables.ts` (tables are derived now).
  - Migrations are per engine (Design §3): SQLite's live with the SQLite store; Evolu's schema
    comes from `FACTS` in 2c, with no migration files.
- **2026-12-05, 2c:** the Evolu store, generic over the schema like the SQLite one, run against the
  same contract suite. Added `@evolu/nodejs` 4.6.1 (devalbo approved it; its optional peer
  `oxlint-tsgolint` 7.0.2005 against our 7.0.2009 stays a warning, devalbo's choice). Promoted and
  changed:
  - `facts/evoluTables.ts`: `evoluTableOf(schema)` makes a table from a fact type's zod fields as
    they are, plus `id` and `author`, and `EVOLU_TABLES` holds dalbo's. One table id type, `Fact`,
    serves every table, since fact ids are content ids unique across types.
  - `facts/schema.ts`: a field holds only text or null so far (`FieldValue`, `FactShape`), which
    is what both stores keep, and what lets Evolu, which wants SQLite values, take a fact's fields
    as its columns. A field of another kind no longer compiles, so the SQLite tables' runtime
    refusal of one became unreachable: it's gone, and its test is a `@ts-expect-error`. The brands
    `FactTypeName` and `FieldName` moved here from `sqliteTables.ts`, as both stores use them.
  - `facts/evoluStore.ts`: `openEvoluStore(schema, { folder, author, relay })`, with brands
    `EvoluFolder` and `SecretFile`. Each author's database is `dalbo-db-<author>-<owner id>.db`
    (Evolu adds the owner id). The relay is required: commands will pass `DALBO_RELAY`. The
    working copy's per-type readers and writers (`evoluWrites.ts`) are gone: one reader and one
    upsert serve every fact type, since all fields are text.
  - `facts/relay.ts` (brands `RelayAddress`, `RelayFolder`; the relay named `dalbo-db-relay`) and
    `facts/evoluNode.ts` (as it was).
  - Migrations are per engine, as decided: nothing in Evolu's store touches drizzle-kit.
- **2026-12-05, 2c and 2d re-cut:** the adapters (ports, node, facts, git cut to `rootCommit`) and
  `workspace.ts` move from 2c to 2d, so 2c is the Evolu store alone.
- **2026-12-05, 2d:** the adapters, cut to what the slice commands need.
  - In the working copy, `commands/repoRoot.ts` split out of `commands/workspace.ts` (`findRoot` and
    `repoOf`; `workspace.ts` re-exports them). All 551 tests pass on Node 26, and site-devalbo.com's
    29 checks pass.
  - The adapters are **cut, not split**: their interfaces lose methods rather than files, and
    splitting each interface by method would bend the working copy for no gain, so it keeps its
    full adapters for the slices that bring the rest back.
    - `adapters/ports.ts`: `Processes.run`, `Files.readText` and `exists`, `Git.rootCommit` and
      `topLevel` (git is only read), `Facts.open` and `serveRelay` over `FactStore<DalboFacts>`,
      `Environment` (home and the two store folders), `now`, and `print`, which takes
      `ShownWords`. Brands: `FilePath`, `FileText`, `Tool`, `ToolArg`, `ToolOutput`, `Commit`.
      Gone for now: streaming, writing files, links, `isAlive`, `sleep`, the merge's git, `ci`,
      `machine`, `pid`, `historyDir`.
    - `adapters/node.ts`, `adapters/git.ts` (on fake processes in its tests: no real git), and
      `adapters/facts.ts` (the stores named from `STORE_FILES`; Evolu always given a relay).
    - `commands/repoRoot.ts`: `findRoot` gives null, not undefined, outside a workspace, and
      `repoOf` falls back to the first commit for a package.json that isn't JSON too, rather than
      throwing.
  - `tests/helpers/fakeContext.ts`, cut to match: files in memory, fixed git, and the in-memory
    store, a separate one for each kind of store, as the real ones are.
- **2026-12-05, 3 and 4:** step 3 had nothing left: the slice facts and their tables came over in
  2b and 2c, the tables derived. Step 4, the stores a command opens:
  - In the working copy, `commands/storeAccess.ts` split out of `commands/facts.ts` (the store
    options and choice, the store folder, `inStore`, `withStore`, `serveRelay`, `RELAY_PORT`), and
    `commands/signing.ts` out of `commands/coord.ts` (`Signed`, `Signing`, `Maker`, `plainly`,
    `signAndWrite`). Both originals re-export what moved. All 551 tests pass on Node 26, and
    site-devalbo.com's 29 checks pass.
  - Here, `commands/storeAccess.ts` changes the most, for writes to both stores:
    - Options arrive parsed (`ReadArgs`, `WriteArgs`: `StoreKind`, `Agent`, `RelayAddress`), as the
      command line will parse them in step 6, so the working copy's `AUTHOR_INVALID` and
      `STORE_UNKNOWN` aren't needed.
    - Reads: `readChoice` and `withReadStore` open one store, SQLite unless `--store evolu`, which
      needs `--author`.
    - Writes: `withWriteStores` opens SQLite and then Evolu as `--author` (required:
      `AUTHOR_REQUIRED`); `writeBoth` writes to SQLite, then Evolu, trying each whatever the other
      did, and a failure is `STORE_WRITE_FAILED` naming the store, with what the other took kept;
      `listEither` lists a type from both, each fact once, so the next slice id comes from either.
    - New codes: `ROOT_NOT_FOUND`, `STORE_WRITE_FAILED`. The store folder is `storeFolderOf`.
  - `commands/signing.ts`: `signAndWrite` makes a typed fact (`Maker` gives a
    `FactOf<DalboFacts>`, so the working copy's `FACT_INVALID` check is gone: the types are the
    check) and writes it to both, inside SQLite's lock, so what the maker read is still so when it
    writes. `Signed` says, for each store, whether it took the fact new. `plainly` waits for a
    command that uses it.
  - The fake context gains `failing`: a kind of store whose writes reject.
- **2026-12-05, 5:** the slice commands.
  - In the working copy, split: `commands/sliceAdd.ts` out of `commands/sliceWrites.ts`
    (`defineSlice`, `assignSlice`, `Added`, and the id helpers; links and their checks stay),
    `commands/sliceSet.ts` out of `commands/slices.ts` (`updateSlice`), and `commands/factRows.ts`
    out of `commands/coord.ts` (`ofRepo`, `newestFirst`). Each original re-exports what moved. All
    551 tests pass on Node 26, and site-devalbo.com's 29 checks pass.
  - The view is **cut, not split**: in the working copy it's made from links and the roadmap as
    well, so a split would change what it shows. Here `commands/sliceView.ts` makes a slice from
    `slice` and `sliceUpdate` alone: name, parent, plan, state, owner, note, and when it last
    changed, sorted by id. It groups facts by slice as it reads them.
  - Promoted and changed:
    - `slice add`, `slice assign`, `slice set` read both stores (`listEither`), so the next id is
      past the highest in either. An id known only from an update counts; other repos' don't.
    - `slice set` checks the slice was added (`SLICE_NOT_FOUND`; the working copy didn't), and
      that a state is a move `SLICE_MOVES` holds from the one it's in now
      (`SLICE_MOVE_INVALID`: `slice-001 can't move from building to completed`). Its first
      state may be any. A test runs every pair of states and holds the result to the table.
    - Codes added: `NOTHING_TO_SET`, `SLICE_INVALID`.
    - `signAndWrite` gives back the fact it wrote, so `slice add` reads its id from the fact,
      not from a variable the maker sets.
    - `ofRepo` keeps one repo only: "every repo" waits for a command that needs it.
- **2026-12-05, 6:** the new command line, written new (the working copy's stays as it is):
  `cli/args.ts`, `cli/renderSlices.ts`, `cli/sliceCli.ts`, `cli/main.ts` and `bin/dalbo.ts`.
  `pnpm dalbo` now runs `packages/dalbo`; `check:times` stays on the archive, as `times` isn't here.
  - Added `@optique/core` 1.4.0 (devalbo approved it with `@optique/zod` 1.4.0). `@optique/zod`
    was then left out: its parser types a branded schema's value as the plain base type, so dalbo
    has its own value parser over `safeParse` (`value`, `valued`), and every option and argument
    arrives as its brand (`SliceId`, `Agent`, `SliceState`, `RelayAddress`, `StoreKind`, …), with
    zod's own words when it isn't one.
  - Usage as Design §4. `help` exits 0; nothing, or a command that isn't here, prints the usage and
    exits 2. A write prints `dalbo: slice-001 added <8 of its id> to sqlite and evolu`, and
    `(already in sqlite)`, `(already in evolu)` or `(already in both)` where it was.
  - `slices` prints a line a slice: id (indented by depth), state, owner, name, then `part of`,
    `plan` and `note:` where set; `dalbo: no slices` for none.
  - Brands: `CliWord`, `Usage`; what's printed is `ShownWords` all the way.
  - devalbo, 2026-12-05: clankers commit on their slice branch (Requirements found along the
    way). This step and the ones after are committed by me.
- **2026-12-05, 7:** the integration test, `tests/integration/bin.test.ts`: the real binary, in a
  fresh workspace each test, with `TEST_DALBO_STORE_DIR` (no git) and a relay the test serves. It
  runs validation's commands and checks every output, exit code and stderr, that `slices` reads
  the same from SQLite and from Evolu, and what the store folder holds.
  - Found by timing it: every command that opened Evolu took 3–4 s more than its work, the
    process held open by Evolu's handles after the store closed. `bin/dalbo.ts` now exits once
    stdout has flushed: commands take 0.6–1.0 s (Timings).
  - Found as well: moon's coverage task didn't list `bin/` among its inputs, so a change to the
    binary reused a cached result. It does now (`.moon/tasks/checks.yml`).
  - devalbo, 2026-12-05: subslices can run in parallel, each with a clanker of its own ("if stuff
    is parallelizable, i can spin up other clankers and we can do subslices"). Steps 9 (docs) and
    10 (the lifecycle doc) don't depend on each other, nor on 8.
- **2026-12-05, 8:** the unbranded search over the whole package: nothing left to brand (the
  verification record sorts every hit).
- **2026-12-05, 8b:** `slice add` no longer takes an id, as devalbo asked: the one way to a new id
  is the scheme. Before this, "slice start and plan approval, with roles" was added to the new
  store first and took slice-001. The store is to be restarted (moved aside, never deleted), and
  slice-001 added again before anything else (Requirements found along the way).
- **2026-12-05, after 8b:** the slice that starts slices, designed with devalbo and recorded above
  (Interview: how a slice begins), in four commits that change only this plan (`13031f6`,
  `d05539f`, `d162578`, `1dd5495`). `slice add` stays store-only. `slice start` makes the branch
  and the plan's first commit from a plan file, and switches only with `--switch`.
- **2026-12-05, the new store restarted:** the entries above about the store (devalbo's profile,
  slice-001 added, assigned and `building`, the agent state, the note `ndahCiK3`) were in the
  archive's `facts.sqlite`, which the new dalbo doesn't read. The new store's first fact was
  "slice start and plan approval, with roles", which took slice-001. As devalbo decided, a store
  that's wrong is restarted rather than patched ("if we have to restart DB, we should restart DB
  rather than give commands which can mess with integrity"). That overrides "the real store is
  never reset" above for the new store. Both new stores were moved into `aside-2026-12-05/` in the
  store folder, nothing deleted, and devalbo added slice-001 again: `dalbo: slice-001 added
  M5TvvRJa to sqlite and evolu`. It's not yet assigned or `building`, and has no profile.
- **2026-12-05, 9 begun:** `docs/requirements.md` made the backlog (the amendment in step 9),
  from the working copy's, reshaped: "Promoted" (slice-001), "Next, in the order suggested", what
  slice-001 left in the archive, the archive store's slices without ids, and what's suggested.
  The working copy's "Rebuilding the store" commands are gone: profiles and areas aren't in the
  new dalbo yet, and slices are rebuilt from "Promoted".
- **2026-12-05:** devalbo assigned slice-001 to clanker-d-albo-1 and set it `building`, and
  promoted "slice start and plan approval, with roles" from the backlog: it's slice-002.
- **2026-12-05, 9:** the rest of the docs.
  - `docs/AGENT_CONDUCT.md` from the working copy, brought up to date: §3 lets the clanker commit on
    its slice branch and keeps every other git write the maintainer's, commit messages start with
    the slice id, slice work only on its branch; §11's checkpoint is the merge, not the commit;
    §12 says beliefs aren't in the new dalbo yet; a new §13 on slices and plans (interviews,
    amendments and differences, the store restarted not patched).
  - `packages/dalbo/README.md`, new: what the promoted dalbo does, its usage, where its code is,
    and the archive for its design.
  - AGENTS.md: the reading order points at what's here (the conduct doc, the lifecycle, the slice's
    plan, the package README, the archive's docs and hand-off as history); the git rule as the
    conduct doc has it; dalbo writes are the maintainer's and ids are read back; the stores' new
    files; `pnpm check` is moon's alone for now; commands that don't exist here (`next`,
    `contracts`, `skills install`) taken out; site-devalbo.com runs the working copy, not this repo.
  - The root README: the packages and the archive, links into the archive's docs, the backlog.
  - The requirements found along the way that are rules went into the conduct doc; the ones that
    are work went into the backlog.
  - Found: step 1b never changed `packageManager` (the record corrected, and a row in "What went
    differently").
- **2026-12-05, 10:** `docs/dalbo/slice-lifecycle.md`: who does what (the maintainer, the clanker,
  dalbo, git); the states, as a state diagram held to `SLICE_MOVES` by a test that reads it; the
  states slice-002 adds, drawn apart and marked not built; a flowchart from a backlog item to merged
  or dropped, with amendments and differences; the swimlanes, as a flowchart of subgraphs and as a
  sequence diagram; what's by hand today and what dalbo will do; and the plan as the branch's
  story. The test is `tests/unit/docs/sliceLifecycle.test.ts`, and `packages/dalbo/moon.yml` adds
  the doc to the coverage task's inputs, so a change to it reruns the tests.
- **2026-12-05, 11:** the docs review. Each doc outside `archive/`, read against what the slice
  changed:
  - **Updated in this slice:** AGENTS.md, the README, `docs/AGENT_CONDUCT.md` and `docs/requirements.md`
    (step 9), `packages/dalbo/README.md` (new, step 9), `docs/dalbo/slice-lifecycle.md` (new, step 10).
  - **Checked, still right:** CLAUDE.md (only `@AGENTS.md`); `packages/brands/README.md` (nothing
    about it changed after step 1); `archive/` (a snapshot, never changed).
  - **Checked, kept as is:** the conduct doc's §6 and §7 talk of a dev server and of a game
    contract, from devalbo's site repo. They're general rules and still hold here.
  - **Code comments:** `sliceSchema.ts` still said a slice is "defined again to change" its name or
    plan, which `slice add` no longer does: fixed. `ports.ts` says dalbo never writes git, still
    true until slice-002.
- **2026-12-05, after 11:** devalbo's Markdown preview couldn't draw the lifecycle's state diagram
  ("No such shape: undefined"): a Mermaid note on `planned` came before `planned` was drawn. The
  note's words moved into the prose under the diagram. The test passed all along, since it reads
  the arrows, not whether the diagram draws: rendering is checked by eye until something checks it.
- **2026-12-05, 11b:** `completed` is now `merged` (the amendment in Design §2), after devalbo saw
  slice and branch states confused in the lifecycle. A second SQLite migration rebuilds
  `slice_update` with the new CHECK and keeps its rows, so the live store needs no restart; it was
  run first on a copy. The lifecycle doc gained a section on subslices: the proposal (a subslice's
  branch from and back into its parent's; merged means into the parent; a parent not merged while a
  subslice is open), four examples (two in parallel, nested, one dropped, a parent dropped after its
  subslice merged) as git graphs, a flowchart and tables of states over time, and the questions
  still open, among them whether `handed-off` and `in-review` are the slice's states or its
  branch's.
- **2026-12-05, 11c:** devalbo answered the subslice questions: a subslice branches from its
  parent's branch, generally; a parent merged with a subslice open is bad form, not refused (an
  "are you sure" flag, in the backlog); hand-off and review are a branch's or a commit's. Then the
  merged state split in two, `merged-to-parent` and `merged-to-main`, which also settled whether a
  subslice under a dropped parent should say so. `handed-off` and `in-review` are out of
  `SLICE_STATES` (the second amendment in Design §2), with a third migration, and the lifecycle
  doc's diagrams and examples are in the new names.
- **2026-12-05:** devalbo: "as planning occurs, i can see a slice being split up into subslices so
  that part of feature gets into main and other part gets parked... part of interviewing might be
  to see if this happens or should happen". The conduct doc's §13 now has the interview ask whether
  to split a slice; the lifecycle's flowchart asks it at the interview; and example 5 draws a split:
  the part for `main` merging there itself, the parked part in `backlog` under its parent.
- **2026-12-05:** devalbo: "i can imagine subslice going into main as candidate run... part of "art
  of maintenance" might be managing parent slices while this is possible/happening". The
  lifecycle doc has a section on managing a parent while its parts land (each through a candidate
  run, the parent's branch taking `main` after, its state and plan kept), a new open question (how
  a parent ends when all its parts went elsewhere), and the backlog an item for dalbo to track it.
- **2026-12-05:** devalbo asked for truth tables of the subslice scenarios, to answer them that way:
  `docs/dalbo/subslice-scenarios.md`, eight tables (which merged state a slice can take; merging or
  dropping a parent with subslices in each state; a subslice's moves by its parent's state; where a
  subslice branches from; how a parent ends; whether a parent's state follows its subslices;
  nesting), each row with what dalbo does now, a proposal, and a place for devalbo's answer.
- **2026-12-05:** the scenarios ask "Agree?" with a box to tick, and rows not ticked go to an
  interview (devalbo: "then, interview me where i disagree later"). devalbo asked whether any of it
  could be inferred rather than recorded; it hadn't been considered. Table R now proposes recording
  decisions and inferring what follows (merged from git, a slice's squashed branch included;
  parts landed; a parent behind `main`; a parent's progress), F and G say which, and the backlog
  has an item to infer them once slice-002 links slices to branches.
- **2026-12-05:** devalbo, going through the scenarios: "if commands are going through dalbo,
  observations can be made/recorded (e.g. A part has landed in main)... some things I think can be
  researched with a little bit of legwork (e.g. A parent's branch is behind main) or we can adjust
  for later". Table R now has four answers (recorded, observed, inferred, later), and R8 (open or
  closed) is explained as a word for a group of states, not a fact.
- **2026-12-06:** devalbo: "i'm wondering if commit hashes are more important to record than
  branch names". Agreed: git is recorded as hashes at each event (start, hand-off, review, merge,
  squash), branch names as labels. In the scenarios' table R, and as an amendment to slice-002's
  `slice start` (which also starts a subslice from its parent's branch). devalbo pointed to bfg's
  monorepo for working patterns to observe; a read-only look at it is under way.
- **2026-12-06:** the read-only look at bfg-mono-repo came back: hand-offs pin heads as refs, checks
  and reviews are notes on commits, merges are octopus commits built by the tool and fast-forwarded
  by a person; its rule has subslices merge into their parent, but its practice has plan-only parents
  whose parts land in `main` one at a time, several branches to a subslice id, `main` merged in and
  never rebased, approvals carried to a new head; squashing onto parents lost the link to the work;
  nothing records where a subslice was cut from. devalbo, on keeping records in git: "since git is
  more durable, i'm OK with leveraging it for these code tracking purposes". The scenarios page is
  rewritten from B on (nothing past A had been ticked): new rows R12 to R19 (what's kept in git), A5,
  and tables P (a parent's shape), K (a slice's branches) and W (rewriting history); B, C, D8 and F
  asked in terms of heads; E3 and E4 checked by the candidate run against recorded starting commits.
- **2026-12-06:** devalbo on R16 ("doesn't git preserve this anyway?"): git doesn't store a
  branch's start, but the slice's first commit (the plan, made by `slice start`) has it as its
  parent, so it's inferred with nothing stored. On R17: "i think we have to try to avoid squashing
  existing branches", so W6 is now avoided. On R18: "this might be something we have to monitor and
  maybe offer reminder text", so dalbo checks the remote read-only and prints the commands.
- **2026-12-06, 11d:** devalbo: "maybe thinking of a slice as merged would be better as "landed"?
  would it help preserve the slice vs branch/commit distinction?" Yes: commits and branches are
  merged, slices land. `merged-to-parent` and `merged-to-main` are now `landed-on-parent` and
  `landed-on-main` (the third amendment in Design §2), with a fourth migration keeping the rows,
  and the lifecycle, the scenarios (ticks kept: no row's meaning changed) and the backlog in the
  new words.
- **2026-12-06:** A5 wasn't clear (more work after a slice landed). devalbo: "if a slice has
  landed but there's more work associated, that work should become subslices". So A5 and K4 are
  answered (subslices, never reopening or a new branch of the same slice), and table D follows:
  a subslice can be added under a landed parent (D2) and built (D6), and lands on `main` itself
  (D8).
- **2026-12-06:** On why a row was proposed to be refused,
  devalbo: "yeah, i guess this means a slice is never really closed, if it means the desire for a
  change wasn't ever fully resolved... how a new unit of work is assigned is subjective, but it's OK
  to merge something optimistically if you're being disciplined and honest". Recorded in the
  lifecycle's subslice rules, conduct §13 and the scenarios' words; R9 now shows a landed parent's
  open follow-ups beside its state.
- **2026-12-06:** K2 (each branch handed off, reviewed and merged on its own) was proposed Y.
  devalbo: "branches can be reviewed and merges in bundles/stacked... doesn't have to be one by
  one". K2 now says one at a time or together, bundled into one candidate run or stacked, and the
  lifecycle's parts-to-`main` rules say so.
- **2026-12-06:** On K3, devalbo: "how do you know if a branch has the closeout?" Nothing marks it:
  only the plan file at that head, read. So K3 is proposed again as a decision: the maintainer
  records the landing after reading the closeout, and dalbo warns when the plan at that head has
  none. devalbo: "yes, closeout should be in plan doc itself, maybe".
- **2026-12-06:** devalbo ticked table B, and on B5 and B6 (a parent's head missing an open
  subslice's work, or holding an older head of it), proposed F: "B5 isn't a strict fail, but this is
  a warning/code/process smell; B6 is same". So they're a warning, not a flag, and the lifecycle's
  rule and the backlog's "are you sure" item became a warning.
- **2026-12-06:** C4 (dropping a parent with a subslice open), proposed F. devalbo: "C4 should be
  warning", as B5 and B6.
- **2026-12-06:** D3 (a subslice added under a dropped parent), proposed N. devalbo: "yeah, we need
  to explain the logical fallacy of this to user, maybe help them get it back to open". The refusal
  explains and offers the way back; how a dropped slice gets back is open, since `dropped` is final.
- **2026-12-06:** Asked how a dropped parent gets back to open, devalbo: "maybe if a slice has
  subslices, its state has to be inferred from subslice states". Asked whether only its ending
  stays recorded: "i think so"; and on reversing a drop and a parent's own work: "if a parent is
  complete, but its children aren't, an incomplete state should be inferred". So a new row, R20: a
  parent's open state is inferred from its subslices, its ending recorded, and an ending with
  subslices still open shown incomplete. D4 and D5 follow (no warning for building under a parked
  parent).
- **2026-12-06:** With R20, D3 could be refused or warned. devalbo: "warning". D3 is W, the parent
  shown incomplete until the drop is cleared; D6b and D9 proposed W as D3.
- **2026-12-06:** devalbo: "for some of these weird, illogical scenarios, for warning situations we might want to force user to set the state themselves (for both child and parent) to coax better adoption behavior or frustration to streamline tool intent/semantics". Proposed as settling (S): the move goes ahead with a
  warning, and both slices stay unsettled until both are set. devalbo: "yes". S is used for D3,
  D6b, D9, C4 and R20's incomplete parent; B5 and B6 stay plain warnings. Added to the backlog.
- **2026-12-06:** devalbo ticked every row of the subslice scenarios. On W1: "rebasing would be
  nice, but it could be tricky", so it's N for now, and may come back. The closeout drafted (As it
  ended), and the lifecycle test's plain strings branded, found by the unbranded search run again.
- **2026-12-06:** devalbo ran the validation, in its own store (asked whether to restart the real
  store instead: no, the separate store is a restart that leaves the real one alone). Every line
  matched. The closeout written (As it ended).
- **2026-12-06:** devalbo: "can we squash all those scenario doc update commits into a single doc approval commit?". It's done onto `slice-001-promote-minimum-squashed`, the original kept
  (R17), rehearsed first in a copy of the repo.
- **Next:** devalbo makes the squashed branch, merges it into `main` (a fast-forward), then sets
  slice-001 `landed-on-main`.
