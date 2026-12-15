# slice-003a3's verification: what shows it holds as the design says

Template: verification, version 8, 2026-12-13T14:32Z.

Author: cl-rv1. Reviewer: cl-rp1, who wrote the implementation (cl-albo1 msg 255).

From the design alone: `docs/dalbo/plans/slice-003a3-json-store.md` at `edd5732`, its Goal, Done when and Designs 1
to 11, with its story's decision of 2026-12-14 (devalbo: "keep commandRan in the json store"), and the rows as
`docs/guide/data/` on `records` has them. The implementation isn't written, and I've read nothing of it. Where a
check names a file, the code is `edd5732`'s, `main` at `be25bc9` beneath it. Written for `slice-003a3.verification`,
2026-12-14 (cl-albo1 msg 252), the branch made by `slice start`, the first by dalbo.

## The tests already in the area, read

Searched at `edd5732` for the store's types (`sqlite`, `evolu`, `parity`), `DevParityStore`, `Batches`, `STORE_FILES`,
`storeWords`, `storeCounts`, `DALBO_STORE`, `init --store`, `facts copy`, `planDraftedIn` and `TEST_DALBO_STORE_DIR`.

- **Extended, the builder's (unit):**
  - `tests/helpers/factStoreContract.ts`, run by `memoryStore`, `sqliteStore`, `evoluStore` and `devParityStore`'s
    tests: every store passes it, `batches` declared. The JSON store joins it as a fifth, `all-or-none`, and the pair
    as the trio (Done when 1; Design 5).
  - `tests/helpers/kindsContract.ts`, under the 36 kinds (V1 to V3): every kind written and listed back, full and
    empty, a word on the list. The JSON store joins it (Done when 2).
  - `tests/unit/facts/layout/` and `storeChoice.test.ts`: the config's entries. A `json` entry with its `root`, and a
    `parity` entry naming two or three, one of each type (Designs 1, 6).
  - `tests/unit/commands/sliceStart*.test.ts`: a plan's path as given. From this slice, from the repo's root, and a
    file outside the repo by its name alone (Design 8).
- **Extended, mine:**
  - `tests/property/configReadBack.test.ts` (slice-003a2c's): a config read back as written, for any entry. Its
    generator gains the `json` type and a root.
  - `tests/property/importRoundTrip.test.ts`: export and import one way and back. Run into a JSON store too.
  - `tests/integration/export.test.ts` (slice-003a2d's), "the same zip from SQLite, Evolu and the pair": the JSON
    store and the trio give it too.
  - `tests/integration/storeRefusalsHeld.test.ts`, V20's `it.fails`, "opens the store `DALBO_STORE` names by its
    id": made `it` (Done when 10); its sibling, an id that isn't there refused naming those that are, kept.
  - The features' steps and world (`storeSteps.ts`, `featureWorld.ts`, `storeCounts.ts`): a fourth set,
    `features-json`, and the parity set's three stores (Validation 2). See Holes, H1 to H3.
  - `init.feature` INIT-01 to 03, `init.test.ts`: `json` offered first; `--store json` with `--root`, and refused
    without (Design 6).
  - `facts-copy.feature` COPY-02 to 08: the trio, a store filled from the others, the JSON store among them (Design 5).
- **Leveraged as they are:** every other scenario, run in the new set; `storeNothingLost`, `storeRebuildHeld` and
  `storeReviewHeld` (slice-003a2a's): the rebuild is of SQLite and Evolu, and the JSON store isn't rebuilt by it.
- **Replaced:** none.
- **To read, at the build:** each test naming `parity` as a pair (`parityStores.ts`, `heldStores.ts`,
  `storeFiles.ts`), each kept or changed by the builder with the code it pins.

## What's new, and where it's tested

| What the design adds or changes                                                         | Covered already, by                  | Where it's best tested, and why                                                               |
| --------------------------------------------------------------------------------------- | ------------------------------------ | --------------------------------------------------------------------------------------------- |
| A `json` store in the config, its root given, outside the store's folder (1)            | the config's unit tests, other types | unit; integration, `init --store json --root` on disk (J1)                                    |
| The logs: a fact a line, its keys in RFC 8785's order, valid by the JSON Schema (2)     | none                                 | property, line and fact one way and back, every kind (P1); conformance, every line valid (J2) |
| Which log a fact goes in, by its slice or its day, UTC (2, 11)                          | none                                 | unit (a pure core); integration, the files on disk after real writes (J2)                     |
| All or nothing by the journal; a torn last line dropped and said (3)                    | the contract's `batches`, no journal | unit, stopped after each file operation (11); integration, a real write killed (J3)           |
| A reader finding a journal takes the lock; held past the wait, `STORE_LOCKED` (3)       | `STORE_LOCKED` for SQLite's lock     | unit, the lock's port and a stepped clock (11)                                                |
| The trio: three written, compared, every gap said naming its store, `facts copy` (5)    | the pair's, COPY-\*                  | scenarios in the parity set, now three (W1); integration, the JSON store lost and filled (J4) |
| `init` offers `json` first; `--store json` needs `--root` (6)                           | INIT-01 to 03, no `json`             | scenarios (W2); the terminal's question, the unit tests'                                      |
| A store added by hand, then `facts copy`, the trio current (6)                          | none                                 | a scenario (W3); the rehearsal on a copy (E1)                                                 |
| Each slice's page and `slices.md`, rewritten by each write, as the facts render (7)     | none                                 | unit, golden pages (11); integration, the pages on disk after real writes (J5)                |
| A page that can't be written: said, the facts kept, `pages-stale.jsonl`, rewritten (7)  | none                                 | integration, a page made unwritable, then the next write (J5)                                 |
| A plan's path from the repo's root; one outside by its name (8)                         | START-\*, the path as given          | unit; e2e by hand (E1), as a start's success asks git                                         |
| `commandRan` kept in the JSON store, in its day's log (the story's 2026-12-14 decision) | none                                 | integration, a command's row in its day's log (J6)                                            |
| `DALBO_STORE` by the config's id (Done when 10)                                         | V20's `it.fails`                     | integration, as written (V20)                                                                 |
| formats.md amended (9)                                                                  | none                                 | read at the sign-off                                                                          |

## Holes in the existing tests

| What isn't held, and where                                                                                                                     | What could go wrong unseen                                                                     | Decided                                                                                            |
| ---------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| **H1.** `nothing was written` compares the store's folder (`steps.ts`); the JSON store's root, its logs and pages, is outside it (Design 1, 7) | a refused command writes a log line or a page, and the scenario still says nothing was written | mine: the step covers the root too, found from the scenario's config, no words changed. Asked, Q2. |
| **H2.** `expectSetStores` (`featureWorld.ts`) knows SQLite and Evolu alone                                                                     | the JSON set's store never reaches dalbo, and every scenario in it passes on another store     | mine: the JSON set holds a JSON store and no other; the parity set all three                       |
| **H3.** `storeCounts` counts SQLite and Evolu; `the stores hold N` reads it                                                                    | a write that misses the JSON store is counted as held                                          | mine: the JSON store's lines counted by kind, from its logs, beside the others                     |

## Questions, for cl-albo1

- **Q1. The day, in a test.** A fact with no slice goes in its day's log, by the fact's own time, UTC (Design 11),
  and `commandRan` with it. A scenario or a test that names the file works the day out from the clock, and fails
  when it runs across midnight UTC. My testability pass (msg 78, 1) asked for a time the tests set; Design 11 has
  the pure core and not that. My checks take it that J2 and J6 find the day's log by the fact's own time, read from
  the row, never the clock's; if a time the tests set is wanted, it comes as a decision.
- **Q2. Where the JSON store's root is in a test.** Design 11: "a folder in the test's own, named in its config". My
  checks take it that the steps read it from the config (H1); a fixed place would be simpler (msg 78, 2).
- **Q3. The folder of a day's log.** Design 2 names `runs/<day>` and `candidates/<day>`, and "every kind with no slice
  and no log of its own by day" (the clarification). My checks take it that those go in a log of the day under
  `store/`, its path the implementation's to say, and read only that each is a day's log, by name.
- **Q4. A torn line "said"** (Design 3): on stderr, its words the builder's. My checks hold that it's said, and once.

## Answered (cl-albo1 msg 254, 2026-12-14)

- **Q1, Q4:** taken as written.
- **Q2, corrected:** under `TEST_DALBO_STORE_DIR` the JSON root is a fixed folder, `<test folder>/records/` (Design 11,
  from my own pass), and the config names the same. H1's step reads the root there, never from the config, and a
  scenario whose config names another root fails.
- **Q3:** which log a fact goes in is the pure core's, its cases the unit tests'. J2 and J6, through the binary, name no
  path: each finds a row's line by its id among `store/`'s logs, and holds that it's in one log, named by its slice or
  by the day its own time gives. They don't call the core (rule 8).
- **slice-013a's Design 24, amended the same day** (cl-albo1 msg 253): a read's `commandRan` reaches the store at its
  author's next write. Whether the JSON store takes it at once is this slice's reconciliation's to ask. J6 writes each
  reader's rows in first, as slice-013a's R-checks now do, so it holds either way.

## Amended (2026-12-14, cl-rv1's own reading)

- **P2 is the unit tests', not mine.** Design 11 says so: "3's 'stopped at each point of a write' is a unit property:
  for each point, the store reopened holds the command's facts all or none", over the in-memory port of file
  operations. Mine would be the same law twice (rule 2). Done when 3 is shown by that unit property and by J3, a real
  write killed through the binary. P2 is taken out below (the reconciliation's G2).

## Amended (2026-12-14, the design at `4e5aba6`, cl-albo1 msg 259)

- **My misreading, corrected:** Design 11 at `edd5732` already had what my Q1 and Q2 asked for, from my own pass:
  `TEST_DALBO_NOW` sets the binary's `now` under `TEST_DALBO_STORE_DIR`, and the root is `<test folder>/records/`. And
  Validation names the fourth set `features-json`, not `scenarios-on-json-store`. Read each so below.
- **A day's log is named** (Design 2, amended): `store/days/<yyyy-mm-dd>.log.jsonl`, by the fact's own time, UTC. J2
  and J6 set `TEST_DALBO_NOW` and hold that a row with no slice is in the log of that day, and in no other; scenarios
  that name a log's day set it too.
- **`decisions.log.jsonl` is written by nothing today:** J2 holds that `store/` has no such file after every kind.
- **A torn line's words are the design's** (Design 3, amended), replacing Q4: J3 holds stderr says, once,
  `dalbo: <log, from the root>: its last line was torn, a write stopped partway; dropped (<n> bytes)`, the log's path
  and the byte count as they are.
- **The trio is `init --store trio`, the pair still `--store parity`** (Design 6, amended): the parity set's three stores
  are made by `--store trio`; W2 gains it, and `--store parity` still a pair of two.

## Built so far (2026-12-14, with slice-013a on `main`)

- **J1 to J8, 15 checks,** each `it.fails`: `tests/integration/jsonStoreHeld.test.ts` (J1, J2, J4, J5, J6, J8's second way
  out) and `jsonStoreBroken.test.ts` (J3, J7, J8), reading the files through `tests/helpers/jsonStoreHeld.ts`, which calls
  none of the store's code. Run unmarked, each stops at `init`: `--store json`, `--root` and `ROOT_REQUIRED` aren't there.
  So what each holds past `init` is first seen against the build, at the reconciliation, where each is read failing for
  its own reason before it's unmarked. The helper was run over a line of each of the 36 kinds, a bad one and a torn one.
- **J3's points, made on disk and not by time:** a torn last line; a whole journal with one of its two facts in the log; a
  torn journal. They take `journal.jsonl` to hold the facts as the logs do, a line each, whole when it ends in a newline
  (Design 3: "the command's facts written whole to `journal.jsonl`"). If the build's journal has more in it, that's asked
  at the reconciliation. And a real write killed when its journal appears, three times.
- **J2 is over what commands write,** not `facts import`'s every kind: that's P1's, with the property tests.
- **J6 is `it.fails` for the JSON store now,** not for slice-013a, which is on `main`.
- **W1 to W3, four scenarios,** each `@fails`: COPY-09 (W1) and COPY-10 (W3) in `facts-copy.feature`, INIT-04 and INIT-05
  (W2) in `init.feature`, their steps in `jsonStoreSteps.ts`. Run unmarked, each stops at its own missing piece; COPY-10
  as far as the refusal naming `facts copy`. W1 is a fact in SQLite alone, so two gaps are said, not one; one store's
  gap is J4's. W3's step edits the config itself until the build's function that adds an entry is there (Design 11).
- **H1 and H3, in part:** "nothing was written" covers the JSON store's root, its lines by kind and every page whole.
- **To come, at the reconciliation,** each needing `json` as a store's type in the code: P1, `configReadBack` and
  `importRoundTrip` extended; the `features-json` set, H2, "the stores hold N" over three, the set's words.

## At the reconciliation (2026-12-15, the build merged at `0c1dc86`)

- **Each mark read against the build, failing for its own reason, before it came off.** Ten of the 15 J checks and
  the four W scenarios passed as they were. Five failed; four were my checks':
  - J1b: `ROOT_REQUIRED` names `--root <folder>` on its second line, not its first.
  - J5: a note given alone is refused `NOTHING_TO_SET`, so my write never reached the pages; it now sets the owner.
  - J6: `commandName` is the command's words, `slices`, as every store holds it, not `dalbo slices`.
  - J3's whole journal: the build's journal ends with a line counting its rows, `{"rows":N}` (`journal.ts`), so it
    tells a journal stopped at a line's end from a whole one. Design 3 says only "written whole", so mine had none,
    and was read as torn. Mine now ends with its count. The torn journal is held both ways: stopped mid-line, and
    stopped at a line's end before its count.
- **Still failing, kept `it.fails`:** J3's torn last line, said once a read (`jsonRead.ts`), four times by one
  `dalbo slices`; I hold it once a command. A mismatch, for the reconciler.
- **`features-json`** (H2): a fourth project, `scenarios-on-json-store`, the JSON store at `records/` in the
  scenario's folder; `{{store}}` is `json` there and `sqlite, evolu and json` in the parity set.
- **The parity set on three** (Validation 2): the trio, except a scenario about the pair (`@parity`) or one starting
  from version 1, which are set up as the pair, since each is about two stores, and version 1 was SQLite and
  Evolu's alone. `the stores hold N` counts the scenario's stores (H3), one at a time, as Evolu's open changes the
  process's folder; after each scenario, the root holds no JSON store in a set without one (H2).
- **Skipped in the JSON set, each with why in `jsonStoreSteps.ts`:** a store version 1 (none of the JSON store's);
  `facts import`'s three, since import builds what `DALBO_STORE` names as a type, SQLite, Evolu or the pair, and
  takes no root; and ALL-26, whose behaviour is the design's, but which words the JSON store's loss as `<root>/store
  isn't there, and dalbo-store.json names it`, where the others say `… isn't in …, and … says it was made`. Both are
  asked.
- **P1** (`tests/property/jsonListsBack.test.ts`): rows of all 36 kinds, and slices' with text JSON escapes, each
  under its own author, kept in a JSON store on real files and listed back: the same rows under the same ids, each
  line canonical, nothing said. Made to fail by a line written with `JSON.stringify`: it failed at seed 1.
- **`configReadBack`:** the JSON entry, at an absolute root, alone, in a pair or the trio, in any order; broken by a
  root that isn't absolute, and a parity entry leaving one out, refused naming it, `the parity entry names every
  store there is: not <id>`.
- **`importRoundTrip`** isn't extended: import builds no JSON store (above). **Export** is:
  `export.test.ts` gives the same zip from each of the trio's three and from the trio.
- **Made to fail:** the parity set run with the pair for every scenario, its trio taken away: 7 of `slice-add`'s
  15 failed, at `the stores hold N`.

## Settled, and what it took (2026-12-15, the amendments at `16bb38d`; cl-albo1 msgs 317 and 318)

- **J3's torn line, said once a command** (Design 3, amended): its `it.fails` is off. It still failed after the build
  had changed, for a reason of mine: its write was a note alone, refused `NOTHING_TO_SET`, the same mistake as J5's.
  It now sets the owner beside the note. Made to fail: with `saidOnce` saying every time, it got 4 lines, not 1.
- **ALL-26, the JSON store's loss in the others' words** (Design 6, amended): its skip in the JSON set is off, and it
  passes on the JSON, SQLite and Evolu sets.
- **`facts import` and a JSON store:** backlog item 98, not this slice's. The JSON set's skip of IMPORT-01 to 03
  stays, its why naming the item, and `importRoundTrip` stays over the others.
- **What it took, from my side:**
  - **The journal's whole form was unsaid** in Design 3 ("the command's facts written whole"). My J3 took a journal
    to be whole when its last line ended in a newline. The build ends it with a line counting its rows,
    `{"rows":N}` (the plan's "What went differently", part 2), so that a journal stopped at a line's end is told
    from a whole one. That's the better rule; the contract a check needs is the file's form, said in the design.
  - **"Said" didn't say how often:** once a read, or once a command. Two readings, one amendment.
  - **A refusal's words for one store against the others'** (ALL-26): a scenario over every set holds one wording,
    which the design didn't say. One amendment.
  - **Two of my checks gave a note alone** (J3, J5), which dalbo refuses: both were mistakes I made writing before
    the build, found only when they were run against it.

## Acceptance criteria

The plan's Done when, each with its checks:

1. The contract suite, `all-or-none`: the unit tests' (the contract, extended).
2. Every kind written and listed back the same, under the same id, each line valid by the JSON Schema: P1; J2; the
   kinds contract.
3. Stopped at each point of a write, all or none after the next open; a torn line dropped and said: the unit property (Design 11); J3.
   A bad line before the last refused, never dropped (amended): J8.
4. The trio, written and compared, gaps said, `facts copy` filling: W1; J4.
5. A JSON store added by hand, then `facts copy`, every fact with its author, the trio current: W3; E1.
6. `init` offers JSON first, makes it at the root; `--store json` with no `--root` refused: W2; J1.
7. Each slice's page and `slices.md` rewritten by every write that touches them, equal to what its facts render,
   formatted: the unit tests' golden pages; J5.
8. `slice start` keeps a plan's path from the repo's root: the unit tests'; E1.
9. `features-json`, every scenario passing in it: the set, H1 to H3.
10. `DALBO_STORE` by id, an id not there refused naming those that are: V20.
11. formats.md amended: read at the sign-off.
12. The timings: the builder's record, read.
13. Reviewed, `pnpm check`: the sign-off.
14. The catalog and the docs: read at the sign-off, `docs/guide/commands.md` against `help`.

## Unit coverage, and the kinds past it

The implementation brings `packages/dalbo`'s unit tests to 100% coverage of what it adds and changes; Design 11's
pure cores (which log, a log's text to its facts, a replay, the trio's gaps, the pages) and its two ports (the file
operations, the lock) are theirs to show. Past them, mine:

- **Integration** (`tests/integration/jsonStoreHeld.test.ts`): the real binary on a real JSON store in a scratch
  folder, read as a person would, by the files on disk:
  - **J1:** `init --store json --root <folder>`, the folder `<test folder>/records/` (the reconciliation's M1), makes
    `<folder>/store/`, writes nothing in the store's folder but the config and the JSON store's lock,
    `dalbo-store.lock` (G3), and the config names the root; `--store json` with no `--root`, refused `ROOT_REQUIRED`,
    first in its line, naming `--root` (G4), nothing made.
  - **J2:** after a write of each kind a command writes (`slice add`, `slice set`, `slice assign`, `slice start`'s
    refusals aside, `facts import` of every kind), each line is one fact, its keys in RFC 8785's order, valid by
    slice-003a2a's JSON Schema of a stored line, under its slice's folder or its day's log by its own time, a
    purpose subslice's in its parent's folder; nothing in `store/` but the logs, and `pages-stale.jsonl` after J5's failure. (Conformance, with the schema files.)
  - **J3:** a write killed partway, a few times, at points a test can reach from outside (the journal there, a line
    appended): each time, the next command, another process, replays and finds the store holding all of that
    command's facts or none, the journal gone, no line twice. Every point is the unit property's (Design 11); many
    kills by time repeat it, and V15's way flaked. And a log with a torn last
    line (written so): dropped and said, once; the next write's line on a line of its own.
  - **J4:** the trio: a command's facts in all three; the JSON store's `store/` lost: the next read says the gap,
    naming it; `facts copy` fills it, every fact with its author, and the trio is current.
  - **J5:** after `slice add` and `slice set`, the slice's page and `slices.md` are there and say its name, state and
    owner; a page's folder made read-only: the write's facts kept, the failure said, the page named in
    `pages-stale.jsonl`; made writable, the next write rewrites it and the name goes.
  - **J6:** a read and a refused write each leave their `commandRan` in the JSON store, in the log of the day its own
    time names, the trio holding it alike (slice-013a's row, the 2026-12-14 decision); `it.fails` until slice-013a is
    on `main` (the reconciliation's Q-1).
  - **J7:** two commands at once on one JSON store, from two processes, each writing many facts: both end, each
    command's facts all there, no line joined to another, no line twice; or one refused `STORE_LOCKED`, its facts none.
    Only real processes show the lock holds another off (chosen 2 changes the lock; cl-rp1's review, 3).
  - **J8:** a log's line, not its last, made bad three ways (not JSON; JSON not valid for its kind; a merge's
    conflict markers), each in its own store (Design 3, amended at `7bf8478`): a read and a write are each refused
    `STORE_UNREADABLE`, first in its line, naming the log from the root and the line's number, saying why and the
    two ways out (`git log -p` on the log; `store/` moved aside and `facts copy`); the log's bytes unchanged after,
    nothing dropped, nothing written. In the trio, the second way out run: `facts copy` fills the moved store, and
    the next read is the trio current.
- **Property** (`tests/property/`):
  - **P1:** any fact of any kind, written to a JSON store and listed back, is the same fact under the same id and
    author; its line is its canonical form (Done when 2).
  - **Extended:** `configReadBack` with `json` entries; `importRoundTrip` into a JSON store.
- **Conformance:** J2, each line against the JSON Schema files.
- **Browser:** none of mine: the core stays web-API only (the lint holds it); the file operations are Node's
  adapter.
- **Repo:** the pages' golden copies under the format check (Design 11), the unit tests'.
- **e2e:** E1, by hand (below).
- **Misbehaviour:** J3 (a write killed, a torn line); J5 (a page that can't be written); W1 (a store missing).

## The commands (scenarios, mine)

The fourth set, `features-json`, runs every scenario on a JSON store set up by `init --store json --root`,
and the parity set on the three (H1 to H3; Validation 2). `{{store}}`, the set's words for where a write went, gains
the JSON set's and the trio's, as the builder words them. New:

- **W1. The trio** (`facts-copy.feature`, `@parity`): a fact in two of the three, the third's gap said naming it, then
  `facts copy` filling it; COPY-06's outline gains the JSON store's row.
- **W2. `init` and the JSON store** (`init.feature`): `--store json --root <folder>` made, and used; `--store json`
  alone refused, naming `--root`.
- **W3. A store added by hand** (`facts-copy.feature`, `@parity`): the pair's config gains the JSON entry, as Design 6's
  words say (a step doing that edit, named once); the next command refuses, naming `facts copy`; after it, `slices`
  as before, the trio current.

Each `@fails` until its code is there; each refusal's code first in its line, the rest `…`-matched on the names the
design gives, its words settled at the reconciliation.

## By hand, once

- **E1. This repo's trio, on a copy of the shared store** (Done when 5's rehearsal; e2e until slice-002e): in a scratch
  clone, `DALBO_STORE_DIR` a scratch folder holding a copy of the shared store's three files (its Evolu secrets with
  it, so deleted after, as H1 of slice-003a2a was), a scratch root for the JSON store:
  - The JSON store added by hand as Design 6's words say; the next command refused naming `facts copy`; `facts
    copy`; `slices` the same as the copy's before; the logs and pages on disk.
  - The logs read with no dalbo (`cat`, `jq`): every fact there, its author with it.
  - A `slice start` from a plan in a subfolder: its path from the repo's root; one from outside the repo, by name.
  - The root committed in the scratch clone and read back in a second clone: `slices` the same.
  - Logged with the sign-off.

## What it changes that it didn't say

To be looked for at the sign-off. Said already: `init` offering `json` first; every write to three stores in this
repo, and slower by what the Timings show; `slices.md` and the slices' pages written into the records worktree on
each write, and `store/` with `commandRan` on every command, read or write, so the records worktree is changed by
every dalbo run (each clanker and devalbo told, with the records' checkpoint process); `slice start`'s
`planDraftedIn` from the repo's root.

## What "done" means

- Every check above built, passing on the head handed off, each shown failing once when what it checks is broken.
  J1 to J8, P1, W1 to W3 mine, on `slice-003a3.verification`, merged in at the reconciliation, each `@fails`
  or `it.fails` until its code is there.
- Nothing regressed: the search for the store's types, `parity` as a pair, `storeWords` and the plan's path, with
  what matched run; every scenario in the four sets; `pnpm check` at the head.
- E1's result named, never holding the merge.
- Every change it didn't say it makes, listed above, each told to whoever it touches.
- The sign-off, by cl-rv1, naming each run, in `docs/dalbo/system-of-record/slices/slice-003a3/reviews/sign-off/`.
