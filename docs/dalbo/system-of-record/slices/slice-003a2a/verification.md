# slice-003a2a's verification: what shows it holds as the design says

Template: verification, version 8, 2026-12-13T14:32Z.

Author: cl-rv1. Reviewer: cl-vk7.

From the design alone, as approved: the data pages, `docs/guide/data/` on `records` (36 kinds of row,
the rules, the closed lists, the types), and `slices/slice-003a2a/migration.md` there (export, classify,
rebuild), which win where the plan's Designs 1 to 10 disagree; the plan's Done when as amended at
`ec1cc3d` on `slice-003a2a-facts`; and Designs 2, 3, 6 to 12 where the pages don't speak. Export and
import themselves are slice-003a2d's; this slice does every step between them, run by `dalbo facts
migrate` (cl-albo1 msg 170, devalbo "yes"). Written without reading the implementation or any message
about it.

**What's marked "made at 3.2"** was changed at the reconciliation (cl-albo1 msg 193, round 1), after
reading what it said of the other part; `implementation.md` itself not read. **"Made at 3.3"** is after
reading `implementation.md`, to review it.

**The sweep, before this** (planning 2): the plan at `d11dce6`, every data page, `migration.md`,
`schema-review.md`, the `workDone`/`workAccepted` amendment, the stubs item, cl-rp1's design review
(its leftovers A to D, each made in the pages), and cl-vk7's Evolu trial note (a rebuilt Evolu store
is written author by author, each author's rows as that author, ids carried, Evolu's own `createdAt`
not kept). Three things nobody had taken up went to the slice owner (cl-rv1 msg 46), each settled
(cl-albo1 msg 170): the Done when brought to the redesign (`ec1cc3d`); `repoId` on every row, a
migrated `sliceAdded` too; and the scope above.

## The tests already in the area, read

Read at `ec1cc3d` (the code as it is: slice-003a2c landed, version 1's three facts).

- **Replaced:**
  - `tests/helpers/factStoreContract.ts`, "keeps a fact two authors both wrote once, with the first
    author": pins an id without its author. The design puts the author in every new id, so two authors
    writing the same words at the same millisecond are two rows (README, "What a command sees"). In its
    place, V6.
  - `docs/dalbo/features/facts-migrate.feature`, MIGRATE-05 to 07, and
    `tests/integration/migrate.test.ts`, `storeMigrateHeld.test.ts`, `tests/unit/commands/store/migrate.test.ts`:
    an in-place migrate, its backup in `backups/` and "current, added <migration>". The redesign
    migrates by export, classify and rebuild into new stores, the old moved aside whole (migration.md
    1 to 5). MIGRATE-01, 02 and 04 (not set up, diverged, no author) stand as they are; 03 (the pair
    refused) stands for a migration that only adds, not for this one, whose first run takes the pair
    (made at 3.2); 05 to 07 are replaced by V12 to V16. **What "a migration behind" becomes** (made at 3.3, cl-vk7's
    review, 1, as its `implementation.md` at `ae6990e` has it, the words being its by M5): a store at version
    1's fourth is rebuilt now, not brought up in place. MIGRATE-03 becomes the pair refused for `--reviewed`
    with no `DALBO_STORE`, as V28 has it; 06 and 07 go, V12 and V15 in their place. The rest that make such a
    store (`common.feature`'s S1, `migrate.test.ts`, `storeMigrateHeld.test.ts`) cl-vk7 changes in the same
    commit, and I read when I merge it in. V12 holds the store at the fourth. `tests/unit/facts/layout/migrations.test.ts`'s "version 1's
    five, by name and hash" changes with whatever version the rebuilt store is (V12).
- **Extended:**
  - `factStoreContract.ts`, its field-keeping tests ("keeps every field … nulls too", "lists each type
    apart", "writes a fact once"): run for every kind of row on the pages, with integers, booleans and
    nulls, in memory, SQLite, Evolu and the pair (V1).
  - `tests/unit/facts/store.test.ts`: `factId` gives the archive's ids for version 1's facts. Those ids
    are carried, so the test stays for them; the new formula, with the author, gains its own (V6).
  - `tests/unit/facts/sliceSchema.test.ts` and `tests/unit/commands/sliceIds.test.ts`: slice ids'
    shapes, parent, depth and next child, with no purpose. Purpose ids added (V19).
  - `tests/unit/facts/sqliteTables.test.ts`, `evoluTables.test.ts`, `sqliteStore.test.ts` ("make every
    fact type's table, with exactly its columns"): over every type in `FACTS`, so they grow with it;
    the field kinds (Design 2) added.
  - `tests/property/migrateKeepsFacts.test.ts` (P2): facts kept by `facts migrate` on generated
    version-1 stores. Its store at version 1's fourth is rebuilt through both runs, its law the same (made at 3.3, cl-vk7's
    `ae6990e`); P3 holds the rebuild over every kind of store.
  - `tests/unit/commands/storeAccess.test.ts` and `factsCopyFill.test.ts`: the parity refusal and
    `facts copy`, naming a fact by its slice. Rows with no `sliceId` added (Design 9, V22).
  - Every scenario and test that names a fact in what's printed: `sliceUpdate` in 5 features (17
    lines) and 18 test files, `sliceStarted` in 2 features (14 lines) and 14 files, "added" in 7
    features (20 lines) and 14 files. They take the new names as the write lines change (V23).
- **Leveraged as they are:**
  - `tests/helpers/versionOne.ts`, `heldStores.ts`, `seeded.ts`: version-1 stores of each kind, the
    migration's input (V12 to V16, P3).
  - `tests/unit/facts/evoluStore.test.ts`: each author's secret 600, the database named after dalbo's;
    holds for a rebuilt store's new secrets too (V14).
  - MIGRATE-01 to 04, `storeRefusalsHeld.test.ts`, `judged.test.ts`, `init.feature`: the judging and
    refusals before any migrate, which this slice doesn't change.
  - `tests/property/configReadBack.test.ts` (P1): the config read back.
- **To read:** every test and fixture matching `slice_update`, `slice_started`, `sliceUpdate`,
  `sliceStarted`, `FACTS`, `factId`, `withIds`: each kept or changed as above.

## What's new, and where it's tested

| What the design adds or changes                                                            | Covered already, by                   | Where it's best tested, and why                                                             |
| ------------------------------------------------------------------------------------------ | ------------------------------------- | ------------------------------------------------------------------------------------------- |
| 36 kinds of row, each kept and listed the same by every store (data pages)                 | the contract, for 3 kinds             | unit, the contract suite over every kind: each store as it runs is what it shows (V1)       |
| A row its schema refuses, refused by every store, nothing kept (Design 2)                  | none: no store parses what it's given | unit, the contract (V2)                                                                     |
| A repo list's value checked when written, never when read (README rule)                    | none                                  | unit, the contract: a row stored, its list changed, still read (V3)                         |
| No store's own field name; `repoId` on every row, never the name (README)                  | none                                  | unit, a test over every kind (V4)                                                           |
| Every text brand bounded, a longer value refused naming it (Design 3)                      | none                                  | unit over every kind (V5); integration, one command's refusal in its words (V5b)            |
| An id with its author, worked out once, carried through export and import (README)         | the archive's ids, without the author | unit (V6); property, carried through a round trip (P3)                                      |
| `facts migrate`: export, classify, review table, rebuild, check, the old store moved aside | in-place migrate only                 | integration through the binary on real stores (V12 to V16); scenarios in each set; e2e (E1) |
| The classifier, one pure function (migration.md 2, "What becomes what")                    | none                                  | unit, over today's real values (V17, V18); property, every old row accounted for (P4)       |
| Purpose ids, `slice add --purpose`, `slice start` on one (Design 6)                        | ids without a purpose                 | unit for the ids (V19); scenarios for the commands (V20, V21)                               |
| Rows with no slice, in the parity refusal and `facts copy` (Design 9)                      | rows with a slice only                | unit (V22)                                                                                  |
| The write lines' new names (migration.md, "it grows")                                      | today's names, pinned                 | the existing scenarios, their words changed (V23)                                           |
| A JSON Schema file a kind of row (Design 7)                                                | the config's schema file only         | unit, each equal to its source (V24)                                                        |
| The fences (Design 8)                                                                      | none                                  | repo: `pnpm lint` red once each (V25)                                                       |
| Only what was reviewed is rebuilt; a pair that differs refused (made at 3.2)               | none                                  | integration, the hash and the stores being real files' (V28, V29)                           |
| `init` writes `repoNamed` (made at 3.2)                                                    | none                                  | integration, what's stored after each `init` (V30)                                          |
| A zip from before the release, refused (made at 3.2)                                       | none                                  | integration, a zip slice-003a2d's dalbo wrote, kept as bytes (V31)                          |
| Reading 27 tables or more (Design 10)                                                      | none                                  | the timings, the builder's; not a test                                                      |

## Holes in the existing tests

| What isn't held, and where                                                                                                                                                                        | What could go wrong unseen                                                                                                                                                                                              | Decided (here, another slice, the backlog, left and why), quoted                                       |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| **Nothing holds that dalbo never reads Evolu's own `createdAt` or `updatedAt`.** cl-vk7's trial found none in `src` by searching; no test or lint says so.                                        | The rebuild gives every Evolu row a new `createdAt` (the trial: `.094Z` became `.429Z`). Code that came to read it, an order or a "since", would read the rebuilt store differently from the old, with no test failing. | here, by a lint rule (V26): devalbo, 2026-12-13, "yes, cover both holes in 003a2a" (cl-albo1 msg 173)  |
| **Nothing holds that a fact's `at` is kept to the millisecond through every store.** The contract compares whole facts, but every fixture's time is whole seconds or one fixed millisecond value. | The migration's check orders by time, then id; a store that truncated or rounded would tie rows that aren't tied, and the order, and the check's byte-for-byte, would differ by store.                                  | here, in the contract (V27): devalbo, 2026-12-13, "yes, cover both holes in 003a2a" (cl-albo1 msg 173) |

## Acceptance criteria

The Done when at `ec1cc3d`, each and the checks that show it:

| Done when                                                                                                          | Shown by                             |
| ------------------------------------------------------------------------------------------------------------------ | ------------------------------------ |
| 36 kinds, every store, strict, branded, every list a zod enum                                                      | V1, V4, V5                           |
| A refused row refused by every store; a list's value checked at write only                                         | V2, V3                               |
| No store's own field name; `repoId` on every row                                                                   | V4                                   |
| Every text brand bounded                                                                                           | V5, V5b                              |
| An id worked out once, with its author, carried                                                                    | V6, V7, P3                           |
| `facts migrate`: exported, classified, reviewed, rebuilt, checked, moved aside; stopped at each step, nothing lost | V12 to V16, V28, V29, E1, P3         |
| The classifier, over the real values                                                                               | V17, V18, P4                         |
| The repo's name from `init`; an older zip refused (cl-albo1 msg 193, made at 3.2)                                  | V30, V31                             |
| `slice add --purpose`, `slice start` on one                                                                        | V19 to V21                           |
| A JSON Schema file a kind                                                                                          | V24                                  |
| The two holes, covered (cl-albo1 msg 173)                                                                          | V26, V27                             |
| The fences red once each                                                                                           | V25                                  |
| The rehearsal on a copy of the shared store, read by devalbo                                                       | H1                                   |
| The timings                                                                                                        | the builder's, in the plan's Timings |
| Reviewed and approved; `pnpm check`, coverage 100%                                                                 | the sign-off                         |

## Unit coverage, and the kinds past it

The implementation brings `packages/dalbo`'s unit tests to 100% coverage of what it adds and changes;
the behaviours below marked as the unit tests' are theirs to show. Past them:

- **Integration:** `facts migrate` through the real binary, on real version-1 stores in a folder of
  their own (V12 to V16): only it shows what's left on disk, the old store aside and the new one where
  it was, what's printed, and each store's own reading of the rebuilt rows. And one bound refused
  through a command (V5b), for the words.
- **Property:** P3, the round trip: a generated version-1 store migrated, then exported again, is the
  classified CSVs, row for row, every carried id the same. P4, the classifier accounts for every old row.
  Listing cases can't cover what the generator does: any number of rows, notes, authors, times.
- **Conformance:** none: no outside format is claimed but CSV, which slice-003a2d's export owns.
- **Browser:** none: the fences (V25) hold the core free of Node, which is what the browser needs now.
- **Repo:** the fences, by `pnpm lint` (V25).
- **e2e:** E1, a store's life across the release, by hand until slice-002e: made by `main`'s dalbo,
  used, `init`, `facts migrate`, used again, its old store aside, as devalbo will on the day.
- **Misbehaviour:** `facts migrate` stopped at each step (V15).

## The schemas (the unit tests')

- **V1. Every kind kept and listed the same, by every store** (data pages; Design 2). Each of the 36
  kinds, a row of each with every field set, and one with each optional field empty: written and
  listed from memory, SQLite, Evolu and the pair, the same fields and id; integers, booleans and nulls
  among them, a boolean never coming back as 0 or 1. Each schema strict: a field it doesn't know
  refused. Every list a `z.enum`: a value not in it refused.
- **V2. A row its schema refuses, refused by every store** (Design 2): an unknown field, a value out of
  its enum, a field of the wrong kind; each refused by each store, nothing of the write kept, the
  rows already there unchanged.
- **V3. A list's value checked when written, never when read** (README, "A value from a repo's list"):
  a row stored with a value, then read with that value gone from the list: it reads, its value as
  stored.
  **A stage that's on no list** (`runs.md`, "The stages expected", added 2026-12-13, after this plan was
  first written; cl-albo1 msg 189): a `command-block` run's stages are its lines, so a
  `runStageReached` with the stage `line-1`, and a `runEnded` that failed at `line-2`, are written and
  listed by every store, though the repo's list has neither. The same on a run of any other kind, as a
  `check`: the row holds the run's id, not its kind, so no schema tells them apart, and that only a
  `command-block` is written with one is its writer's to hold (cl-albo1 msg 190). A stage that's on no
  list and no line, as `lin-1`, is refused.
- **V4. No field a store keeps for itself, and `repoId`, never the name** (README; Design 1): over every
  kind, no field called `id`, `author`, `type` or one of Evolu's own columns; every kind has `repoId`
  unless an id in it says the repo; none has a repo's name but `repoNamed`.
- **V5. Every text brand bounded** (Design 3): over every kind, each text field's brand has a maximum,
  the maximum taken and one more refused naming the brand and its maximum. `SliceId` too.
- **V5b. A bound refused through a command** (Design 3, its words): `slice add` with a name one over
  its maximum: `VALUE_INVALID`, the field and both numbers, the value not repeated, exit 2, nothing
  written.

## The ids (the unit tests', and P3)

- **V6. An id with its author** (README, "An id is worked out by the store"): two rows the same in all
  but their author have two ids; the same row twice, one; the same words by two authors at the same
  millisecond, two rows, each its author's (in place of the contract's old test).
- **V7. Worked out once, then carried** (README, "An id is worked out once"): a row imported keeps the
  id in its CSV, never worked out again, even where its fields were renamed; version 1's ids are the
  archive's still (`store.test.ts`, kept).

## The migration (integration, through the binary; scenarios in each set)

On version-1 stores made by `versionOne.ts`, in a folder of their own, each store's set:

- **V12. A version-1 store brought up** (migration.md 1 to 5; made at 3.2), in two runs, since a person
  reviews between. The first, without `DALBO_STORE`, takes every store in the config, changes none of
  them (its own files may be beside them in the folder: made at 3.3), stops after the review table and
  prints the hash to go on with. The second, once a store, is
  `DALBO_STORE=<store> … facts migrate --reviewed <hash>`. Each exits 0, and after the second the store
  in place is the new one, at this dalbo's version; the old one is in `backups/`, beside the store's
  folder, whole: that store's own files and the config as it stood, the same bytes and modes. Every read
  then gives the rows that were written. They're worked out from the rows, not read before: this dalbo
  refuses a version-1 store as older. **A store behind version 1's last migration** is rebuilt the same,
  the table it lacks read as no rows (made at 3.3, cl-vk7's review, 1; the reading cl-albo1's to agree).
- **V13. Nothing lost** (migration.md 5): each new store exported again equals the classified CSVs, row
  for row, in time then id order; every old row's id in the new store or named by the report as split.
- **V14. Evolu rebuilt by author** (the trial, migration.md "Who signs"): each author's rows in that
  author's own database, signed by that author; every secret new, each 600; the old secrets aside with
  the old store.
- **V15. Stopped at each step** (Done when, "stopped at each step, nothing lost"; made at 3.2): each
  of the two runs killed at several moments. The first leaves every store as it was. In the second, the
  store in place is the old one, whole, or the new one, whole and checked, or, between the two moves,
  neither: then any command that opens the folder's stores is refused, `STORE_PARTWAY`, naming the command
  that finishes it, and nothing is lost, the old store being in `backups/`.
  Run again, it finishes, and V13 holds. The moment between the moves can't be hit for certain by a kill,
  so it's a unit test's too, the second move made to fail: the builder's, with `init` and `facts copy`
  refused there as `slices` is.
- **V16. Refused as before**: not set up, diverged, no author (MIGRATE-01, 02 and 04, kept), and the
  pair one store a run for a migration that only adds (MIGRATE-03); a current store: "already current",
  nothing made.
- **V28. Only what was reviewed is rebuilt** (migration.md 3; made at 3.2; the codes, cl-albo1 msg 196).
  Each refused with exit 2, the store as it was:
  - `--reviewed` with another hash, `MIGRATE_NOT_REVIEWED`; with no first run, `MIGRATE_NOT_STARTED`; with
    the store written to since, `MIGRATE_STORE_CHANGED`, a first run then giving another hash; on a pair
    with no `DALBO_STORE`, `STORE_REQUIRED`.
  - A first run when one of a pair is rebuilt: `MIGRATE_HALF_DONE`, and the other still finishes from the
    same review.
    Not refused: a first run with `DALBO_STORE` set takes every store; `--reviewed` on a current store says
    "already current", exit 0.
- **V29. A pair that differs** (made at 3.2): its two stores holding different rows, the first run is
  refused, `MIGRATE_STORES_DIFFER`, with how many rows only each holds, exit 2, both as they were.

## The classifier (the unit tests', and P4)

- **V17. Each `sliceUpdate` split by its fields** (migration.md, "What becomes what"): a state alone
  becomes `sliceStateSet`, an owner alone `sliceOwnerSet`, both one of each at the same time and note;
  `note` kept whole; `stateReason` and `atCommit` empty on a migrated row.
- **V18. Over today's real values** (Done when): every value of the shared store's `sliceUpdate` notes
  through it, as a fixture; each kind read from a note is a `rowLabelled` signed by the classifier,
  never the note's author; a note it isn't sure of is marked for a person, not guessed. `slice` becomes
  `sliceAdded` with `repoId` and its fields renamed, `plan` not carried; `sliceStarted` becomes
  `sliceStartedOnBranch`. The report names each old id's new ones.

## The commands (scenarios, and the unit tests')

- **V19. Purpose ids** (Design 6): `slice-003a1.verification` and its children read, parent, depth
  and first child as Design 6 says; two purposes in one id refused.
- **V20. `slice add --purpose`** (Design 6): with `--parent`, named from its parent when `--name` is
  left out; refused without `--parent`, under a purpose already, and when that purpose is there,
  naming it.
- **V21. `slice start` on a purpose subslice** (Design 6): no plan written, the branch's command printed
  from its parent's branch, `--plan-from`, `--title` and `--short` refused; `slices` shows the start
  for what it is. **Its parent not started,** refused, naming `slice start <parent>` (made at 3.3,
  cl-vk7's review, 2; the words cl-albo1's). Its start that succeeds asks git, so it's an e2e scenario
  here, and the builder's unit tests' on the fake context too.
- **V22. Rows with no slice** (Design 9): the parity refusal and `facts copy` name such a row by its
  kind and id, never `undefined`.
- **V23. The write lines' new names**: every scenario that prints a write names the new kind
  (`sliceAdded`, `sliceStateSet`, `sliceOwnerSet`, `sliceStartedOnBranch`), its other words the same.

- **V30. The repo's name from `init`** (`names.md`; migration.md, "written once by `dalbo init`,
  after"; made at 3.2): `repoNamed` written for a store with none, a new one or one brought up; nothing
  when the name is there; again when the repo goes by another name. The pair's two agree after.
- **V31. A zip from before this release** (migration.md, "The way back"; made at 3.2): given to
  `facts import`, refused, `IMPORT_OLDER`, naming the migration it was written at, exit 2, no store made.

## Files and lint

- **V24. A JSON Schema file a kind** (Design 7): one under `packages/dalbo/schemas/`, each equal to its
  source; a test that says which differs and the script to run.
- **V25. The fences** (Design 8): an `@evolu/*` import outside the Evolu files, and a `node:*` import in
  `src/facts` outside the Node stores, each fails `pnpm lint`, seen red once.

## The two holes, covered (decided by devalbo, cl-albo1 msg 173)

- **V26. Evolu's own times never read:** a lint rule fails on `createdAt` or `updatedAt` outside the
  Evolu store's own files, seen red once.
- **V27. A row's time keeps its milliseconds, every store:** the contract suite's rows written with
  times to the millisecond, none whole seconds, and each store gives each time back the same.

## By hand, once

- **E1. A store's life across the release** (e2e, until slice-002e): in a scratch clone and a scratch
  `HOME`, a store made and used by `main`'s dalbo (two authors, every kind version 1 has), `init`, then
  this slice's `facts migrate`, then `slices`, `slice add`, `slice set` and `facts copy`; the old store
  aside read by `main`'s dalbo as a store of its own. Logged with the sign-off.
- **H1. The rehearsal** (Done when): the shared store migrated on a copy, by cl-rv1, with devalbo's say
  first, since a copy carries devalbo's Evolu secrets; `DALBO_STORE_DIR` naming the copy, never
  `TEST_DALBO_STORE_DIR`, where git isn't asked and every row would have a made-up `repoId` (made at 3.2); the review table given to devalbo to read; the
  copy deleted after. Logged with the sign-off.

## What it changes that it didn't say

To be looked for at the sign-off by reading the whole change against the design. Expected, and said
already: every write line's kind (V23); `facts migrate`'s output and what it leaves (a zip, a review
table, each old store in `backups/`); Evolu's secrets all new, so what a relay holds under the
old ones can't be read (migration.md, "What it costs"). Anything else found is listed here, with who
it touches and how they're told.

## Where each check is held

Mine, on this branch, each expected to fail until its code is there (`it.fails`, `@fails`), each seen
failing once for the reason it names; `pnpm check` exit 0 with them, 825 passed, 62 expected fail.

| Check                    | Where                                                                                              | Fails today because                                    |
| ------------------------ | -------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| V12, and V16's "current" | `tests/integration/storeRebuildHeld.test.ts`, each set: both runs, aside, every read, then current | no `--reviewed <hash>` is printed; the pair is refused |
| V14                      | the same file, `evolu` and `parity`: each secret new and 600, the old aside                        | the same                                               |
| V15                      | the same file: the first run killed at 2 moments, the second at 7, run again                       | the pair is refused                                    |
| V28                      | `tests/integration/storeReviewHeld.test.ts`: each refusal, and a pair from one review              | no hash is printed; `--reviewed` isn't an option       |
| V29                      | `storeReviewHeld.test.ts`: a row taken out of SQLite alone                                         | the pair is refused, `STORE_REQUIRED`                  |
| V5b                      | `storeReviewHeld.test.ts`: a name of 100,000 characters                                            | it's added, exit 0                                     |
| V30                      | `tests/integration/releaseHeld.test.ts`: `init` three times; after a store is brought up           | there's no `repo_named` table; the pair is refused     |
| V31                      | the same file: `tests/helpers/olderZip.ts`, from slice-003a2d's dalbo                              | `facts import` isn't on this branch                    |
| P3                       | `tests/property/rebuildKeepsFacts.test.ts`: six generated stores, each kind                        | no `--reviewed <hash>` is printed                      |
| V20                      | `slice-add.feature`, ADD-08 to 14, each set                                                        | `--purpose` isn't an option; a purpose id isn't an id  |
| V21                      | `slice-start.feature`, START-33 (`@e2e`, slice-002e's), START-34 to 37                             | a purpose id isn't an id                               |
| V12, behind version 1    | `storeReviewHeld.test.ts`: SQLite at version 1's fourth                                            | no `--reviewed <hash>` is printed                      |

**Seen from outside, as rule 8 asks:** these hold to what's listed, read through each store as each
author, and what's on disk: each old store found in `backups/` by its contents, not by a name, every
file the same bytes and mode. No `sliceStarted` in these stores: `slices` asks git of a started slice,
and tests never run git; its rows are V18's and E1's.

**Where the design doesn't say, settled at 3.2** (cl-albo1 msg 198): the first run exits 0; it prints the
hash in the command to run next, as `--reviewed <hash>`; a refusal starts with its code; `repoNamed`'s
table is `repo_named`.

**Tried at 3.2:**

- **Reading an Evolu store changes none of its bytes** (asked in cl-albo1 msg 193): a version-1 pair
  read four ways, three times over, each file's hash and mode the same after. So "aside whole" can hold.
- **What every read should give** (`readsExpected`) is worked out from the rows, and was held against
  today's dalbo on this file's stores of each kind and on 12 generated ones: the same, every one.
- **V5b would never have passed** as first written: it wanted an empty store listed as nothing, where `slices` says
  "no slices". Fixed.

**For the merge:** `tests/helpers/versionOne.ts` writes version 1's rows with today's schema and
`sliceFacts.ts`. Once the schema is the new one, it needs version 1's kept for it, or no check here has
an old store to bring up.

**Written after part 7** (`210b995`): V13, in `storeNothingLost.test.ts`, each store rebuilt
exported again and compared with `new.zip` in `backups/`, and every id in `old.zip` found in it; and
P4, in `classifierAccounts.test.ts`, over 200 generated stores, every old row named in what it
became, its first row keeping its id and author, a label signed by the migrator on the row it's
said of, the notes not read those `readNote` gives nothing for, and no row from nothing. Each shown
failing with the classifier broken on a copy: V13 with an update dropped, naming its id; P4 with the
owner half of an update with both dropped. The fixture has no `sliceStarted`, as `slices` would ask
git, so V13 holds a start through P4 and the unit tests. **Read at the build's end** (`506b38f`, merged as `ef8a13a`):
V23 holds. Where a write line names a kind, it's the new one: `sliceStartedOnBranch` 8 times and
`sliceStateSet` 7, where `main` has `sliceStarted` 6 and `sliceUpdate` 5; neither old name is left
in a scenario. `added`, `assigned` and `set` name the command's act, not a kind, on `main` as here,
so V23's list (`sliceAdded`, `sliceOwnerSet`) was wider than what's printed; read as the lines that
name a kind. Checked as built, from cl-vk7's msg 65 and cl-albo1's msg 218: START-33 given the
`sliceStateSet` line a purpose start writes (it's `@e2e`, run by slice-002e); START-38, `@e2e`, a
purpose subslice's branch there already, switched to with `git switch`, as `src/adapters/git.ts`
prints it; SET-02b, a note alone refused `NOTHING_TO_SET`, the builder's, run and passing.

## What "done" means

- Every check above built, passing on the head handed off, each shown failing once when what it
  checks is broken. V1 to V5b, V6, V7, V17 to V19, V22, V24, V26 and V27 are the unit tests' and the lint's, the builder's; V12
  to V16, V20, V21, V23, V28 to V31, P3 and P4 are mine, on this branch, merged in at the reconciliation, each
  `@fails` until its code is there.
- Nothing regressed: the search of every test and fixture for what the slice changes, with what
  matched run; `pnpm check` at the head.
- E1's result named, never holding the merge.
- Every change it didn't say it makes, listed above, each told to whoever it touches.
- The sign-off, by cl-rv1, naming each run, in
  `docs/dalbo/system-of-record/slices/slice-003a2a/reviews/sign-off/`, H1 with it.
