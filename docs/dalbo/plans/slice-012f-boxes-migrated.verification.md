# slice-012f's verification: what shows the boxes went into rows, and back, whole

**Its kind first:** a migration, with feature parts (the plan's Kind line; devalbo, 2026-12-21: "for migration,
verification is more about data integrity and portability than was a specific feature implemented correctly (because
migrating the data IS the feature)"). So the checks are first of the data: every item from the boxes to the rows and
back, the counts agreeing, nothing written twice, the same on every store. Then the feature parts, `Code.filesAt`, the
workspace config's feature flags and item 189's refusal, case by case (contract answer 19).

Template: verification, version 9, 2026-12-21T14:30Z.

Author: cl-rv1. Reviewer: cl-vk7.

From the plan at `fd7c0211` ("plan: approved") and the contract on `records`, `slices/slice-012f/contract.md`, answers
1 to 39 at `1ea27990`, with answer 40 (msg 643) in the working copy. Not from the implementation plan, which I haven't
read and won't read before this plan's hand-off.

## The tests already in the area, read

Read on `slice-012f-boxes-migrated` at `fd7c0211`, which is `main` at `ae4deda8` plus the plan.

- **Replaced:** none. No test pins anything this slice changes. With the flags absent, every page renders as it does
  today, since `sliksPages` defaults on.
- **Extended:**
  - `docs/dalbo/features/sliks-tx.feature`: gains item 189's refusal, `--to nobody,<agent>`, beside its `--to` cases.
  - `docs/dalbo/features/pages-render.feature`: gains the flag off and on. With `sliksPages` off, a slik fact renders
    no page, and `pages render`, `--check` too, walks the slice kinds alone and says the three are off.
  - `docs/dalbo/features/pages.feature`: gains a write with the flag off, which renders no slik page.
- **Leveraged as they are:**
  - `pages-render.feature` and `pages.feature`. They hold the renderer the round trip runs back through, its pages'
    form, and that boxes kept by hand beside a store with no slik rows are left alone. The last is the state from the
    first import to the switch-over.
  - `facts-export.feature` and the export steps (`steps/sliks/exportSteps.ts`): the read every count in this plan is
    taken from (contract answer 15).
  - `facts-import.feature`, IMPORT-01 (exported, then built again): the second of answer 17's portability checks
    follows its form.
  - `facts-copy.feature`, COPY-06 (`DALBO_STORE=<store>`, each store of a set read alone): the first of answer 17's
    follows its form.
  - `poll.feature`, HOOK-01 to HOOK-06: the poll hook's behaviour, untouched. The switch-over no longer turns the hook
    on (msg 645), so nothing here holds it.
  - `inbox.feature`, `sliks.feature` and `status.feature`, IMP-01 to 01h: `BOX_NOT_IMPORTED` while any box holds a
    file with no row. The e2e below ends with every read working.
  - `tests/property/importRoundTrip.test.ts`: an export imported and exported again gives the same zip, by seed. This
    slice's property follows its seeding.
- **To read at the build, each kept or changed:**
  - `tests/unit/adapters/git.test.ts`: how the Node adapter's git is faked through the injected process runner. The
    seam checks of `filesAt` run its adapter the same way.
  - `tests/unit/pages/sliks.test.ts` and its goldens: the renderer `migrateBoxes` uses in memory (answer 23).
  - `tests/integration/steps/sliks/migrateSteps.ts`: `facts migrate`'s steps, a name beside the contract's
    `steps/migration/`. The new steps go there, with no sentence shared.
  - `tests/helpers/fakeCode.ts`: the `Code` and `WorkspaceConfig` fakes the units and seams take, beside
    `fakeContext.ts` (msg 647, 2).

## What's new, and where it's tested

| What the design adds or changes                                                                                                                                         | Covered already, by             | Where it's best tested, and why                                                                                                              |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| The correspondence: each `msg-<N>.md` a row or `listed`; each relation a row, `listed` or `waiting`; each inbox read a seen or `listed` (contract, the correspondence)  | none                            | Integration: scenarios over fixtures of real lines, the rows counted from `facts export`, never from the report (answer 15)                  |
| The counts' three identities, held in the report (answer 10)                                                                                                            | none                            | Integration: the report's `counts` equal to what the check counts; the identities themselves, the builder's units                            |
| The way back: each message rendered from the rows equals its file, its body byte for byte and its header field by field, but for each `difference` (answers 22, 23, 41) | the renderer, `pages`           | Integration: the check's own render, compared with the fixture, and the report's `difference` lines naming exactly those files, each a `why` |
| Each relation word stored as 012c's (`follows` as `after`, `replaces` as `supersedes`, `adds to` as `adds`)                                                             | none                            | Integration: one fixture with each word, the rows read back                                                                                  |
| Each header and inbox form, each placing rule (the plan's grammar)                                                                                                      | none                            | Unit, the builder's, each over the real line that showed it. The scenarios hold one of each kind of result, not each form                    |
| A run again writes nothing, `written: 0`, the identities still holding (answer 10)                                                                                      | none                            | Integration                                                                                                                                  |
| Only where not there: a store already holding some rows gets the rest, nothing twice (Design 1)                                                                         | none                            | Integration: part of a box's rows imported first, then the run                                                                               |
| Each run answers for its author's box (answers 2, 16); `waiting` written by the same author's next run                                                                  | none                            | Integration, and the e2e for the whole order                                                                                                 |
| devalbo's run: no rows but the reads, every message to devalbo seen at the run's time (answers 4, 24)                                                                   | none                            | Integration                                                                                                                                  |
| Each odd value, a row of its own (the contract's table)                                                                                                                 | none                            | Integration, a scenario each                                                                                                                 |
| Each refusal, its order, nothing written (the refusals table, answers 33, 39, 40)                                                                                       | `AGENT_NOT_YOU`'s words         | Integration, a scenario each, and the order where two apply at once                                                                          |
| The gate: six conditions, a pass and `MIGRATION_GATE_FAILED` (answers 34, 37)                                                                                           | none                            | Integration: each condition failing alone, and all holding                                                                                   |
| The guard, `MIGRATION_STORE_UNSAFE` (answers 39, 40)                                                                                                                    | none                            | Integration: a relay, a root outside, a proper copy; each with `--gate` too                                                                  |
| The run recorded as `scripts migrate-boxes` (63)                                                                                                                        | `usage`'s own scenarios         | Integration: `usage --agent <author>` shows the run                                                                                          |
| The report's place and page, appended a run at a time (answer 9)                                                                                                        | none                            | Integration                                                                                                                                  |
| Portability: the same rows on each store of the trio; export then import, the same pages; another clock writes nothing (answer 17)                                      | COPY-06's and IMPORT-01's forms | Integration on the trio's set; the clock by `TEST_DALBO_NOW`                                                                                 |
| The whole sitting, to an objective: five runs in two rounds, devalbo last, the gate, every read working                                                                 | none                            | e2e                                                                                                                                          |
| Order doesn't matter: any order of the five authors' runs ends with the same rows                                                                                       | none                            | Property, by seed                                                                                                                            |
| `Code.filesAt`: by path, byte order; repo paths; `COMMIT_UNKNOWN` (answer 8)                                                                                            | none                            | Seams: the fake and the Node adapter held to one set of cases; the adapter through the injected runner, no git (answer 14)                   |
| `WorkspaceConfig.featureFlags()`: absent, every default; one that doesn't parse, `FLAGS_INVALID`; no JSON root, the defaults (answers 1, 25, 26)                        | none                            | Seams, and the adapter seen reading the file's change, off and on                                                                            |
| The flag off: no slik page rendered; on: rendered (answer 1)                                                                                                            | none                            | Integration, `@json-store`                                                                                                                   |
| Item 189: `sliks tx --to nobody,<agent>` refused `VALUE_INVALID`, nothing written                                                                                       | `--to`'s other refusals         | Integration, `sliks-tx.feature`                                                                                                              |
| A rehearsal lesson the script got wrong (answer 38)                                                                                                                     | none                            | Integration, a scenario at each, over the real lines that showed it                                                                          |

## Holes in the existing tests

None found in what I read. Any found at the build goes to cl-albo1 as a decision of its own, here as a row.

| What isn't held, and where | What could go wrong unseen | Decided (here, another slice, the backlog, left and why), quoted |
| -------------------------- | -------------------------- | ---------------------------------------------------------------- |
| none yet                   |                            |                                                                  |

## Acceptance criteria

From the plan's "Done when", each with the checks that show it:

- **The migration** (a header read by a pure function over every header; times placed by rule; each clanker as
  itself; run again, nothing written; the report): C1 to C9, R1 to R12, and the builder's units for the grammar. "Over
  every header in the five boxes" is shown by the rehearsals' gate (`every-header-read`), not by a check here: the
  scenarios hold fixtures, not the whole boxes.
- **Each clanker's rehearsals:** by hand, below. Mine are of my box; the spot checks are cl-rp1's (answer 46).
- **Every lesson closed:** L1, a scenario at each lesson the script got wrong, listed against it in `lessons.md`.
- **The gate passed and the sample read:** G1 to G7 hold the gate itself. The real pass and the samples are by hand,
  in `landing.md`.
- **The switch-over:** F1 and F2 hold the flag's effect. The block itself and the render in place are by hand,
  below. No hook is turned on (msg 645).
- **The docs:** read against the build at sign-off.
- **`pnpm check` passes, coverage 100%:** the candidate, cl-ops1's (msg 618).
- **Item 189:** T1.
- **slice-012's own retro:** not a check.

## Unit coverage, and the kinds past it

The implementation brings `packages/dalbo`'s unit tests to 100% coverage of what it adds and changes, `scripts/`
included (answer 13). The grammar's forms, the placing rules, the counting and the gate's reading are theirs to show,
each over the real line that showed it. Past them:

- **Integration:** the scenarios below, through the script's line and the real binary, against the scratch store,
  with the boxes served from `<TEST_DALBO_STORE_DIR>.code/<commit>/` (answer 8). Each shows what's written or refused,
  read back through dalbo's own reads, never through the script's code.
- **Seams** (`tests/seams/`, answer 14): for `Code.filesAt` and `WorkspaceConfig.featureFlags`, one set of cases run
  against the fake and against the Node adapter. The adapter's run goes through the injected process runner, so no git
  runs. It's a run of its own, outside coverage, in `pnpm check`.
- **Property:** P1, below.
- **Conformance, browser, repo:** none. The script runs once, from Node, in this repo (answer 32). `Code.filesAt` and
  the flags' port are dalbo's own, and their seams are checked above.
- **e2e:** E1, the sitting in miniature.
- **Misbehaviour:** the refusals, each writing nothing (R1 to R12), and a store already part-written (C7).
- **Things at once, and kills:** none. The runs are one at a time by design (answer 3, one sitting), and a run stopped
  partway is shown by C7's part-written store, reached without a kill.

## The data (integration, `steps/migration/`)

Each over a fixture of real lines from the boxes at a `records` commit, served at a commit named in the scenario. In
each, `relationsNamed` and `inboxLines` are counted by hand from the fixture and written in the scenario (answer 27).
`files` and the rows are counted by the check: the fixture's `msg-<N>.md`, and `facts export`'s rows by kind.

- **C1, the correspondence, one box.** A box of real messages with every relation word, a `;`'s text, a `from`, and a
  file that isn't a message. Its author's run, then:
  - `Then cl-vk7's box is all rows, or listed`;
  - the report's `counts` equal to the check's own;
  - each relation word stored as 012c's;
  - the `;`'s text and `from` in a `header` line, whole, with no row.
- **C2, the inbox.** An inbox of real lines covering each kind of result: a read, an answered, a followed-up,
  `Read up to`, a read not to its owner, `poll; nothing new`, and a `clanker-1`. Then:
  - each seen at the time its line gives;
  - a placed time with its `placed` line and rule (`Then cl-rv1 has seen cl-vk7 msg 12 at … by window`);
  - `Read up to` expanded, each message up to it seen;
  - each line that writes nothing listed with its reason;
  - `inboxLines = linesSeen + listed`, and `seens` = the messages named.
- **C3, the way back** (answer 41: the message, not the page). After C1, `pages render` with the flag on, over the
  scratch store. For each `msg-<N>.md` in the fixture:
  - its body equals the rendered page's body, byte for byte;
  - its header's fields equal the rendered header's: writer, number, `to`, time, and each relation's word and targets,
    lists and ranges written out.

  The page's own additions aren't compared: the icon, `## To` and the rendered line. The counts hold those.

  `Then each message rendered from the rows equals its file but for the differences listed`. Each file whose header
  text differs while its fields agree is named by the report's `difference` lines, each `why` from the closed list.
  None differs unnamed, and none differs in a field.

  **Without a second grammar** (answer 27): the fixture's header fields are written by hand in the scenario, a row a
  message, and the check compares the rendered page's header with them. Only the body is compared with the file as it
  is.

  The fixture holds one of each allowed `why`: a wrapped header (`header-rewrapped`), a range (`targets-spelled-out`),
  a `;` note (`header-note-in-report`), a superseded message (`superseded-by-added`), and `follows`
  (`relation-word-stored`).

- **C4, run again.** The same run at the same commit: `Then nothing is written`, its `counts` line with `written: 0`
  and the identities holding.
- **C5, run order.** cl-vk7's box answers cl-rv1's, and cl-rv1's answers cl-vk7's. cl-vk7's run leaves its relation
  to cl-rv1's message `waiting`. After cl-rv1's run, cl-vk7's second run writes it and nothing else.
- **C6, devalbo's run.** After the boxes' runs, `--author devalbo` with no `DALBO_CLANKER` writes no slik row and no
  relation, and a seen for every message to devalbo, at the run's time (`TEST_DALBO_NOW`).
- **C7, only where not there.** Half of a box's rows are put in through `facts import` of an export, then the run.
  The rest are written, nothing twice: each row once in `facts export`.
- **C8, the odd values,** a scenario each, from the contract's table:
  - `devalbo` as a writer's target, a row;
  - `to nobody`, a row;
  - `nobody` with another, refused `FORM_UNKNOWN`, nothing written;
  - a target in `clanker-1`, listed `no-box-here`;
  - a number the box doesn't hold, listed `target-not-found`;
  - a range with one missing, the rest rows and the one listed.
- **C9, the report and the run.** The report is `sliks/migration/<author>.jsonl` under the JSON store's root,
  appended at each run from its `run` line, with its page beside it. `usage --agent <author>` shows the run as
  `scripts migrate-boxes`, what ran, never a command dalbo didn't have (answers 62, 63).

## Portability (integration, the trio's set)

- **Y1, the same rows on each store.** After C1's run, `DALBO_STORE=sqlite`, `evolu` and `jsonl-fs` each give a
  `facts export` whose slik, relation and seen rows are the same, row for row, Evolu's per-author databases included.
- **Y2, export then import.** That export imported into an empty store renders the same `msg-<N>.md` pages.
- **Y3, another clock.** The run again with another `TEST_DALBO_NOW` writes nothing, with `written: 0`. Y3b, devalbo's
  run again so: its seens, keyed by message and reader, written once at the first run's time (answer 47).

## The refusals (integration), each writing nothing

- **R1** `CLANKER_REQUIRED`: `DALBO_CLANKER` unset, `--author cl-vk7`. Its pair: unset with `--author devalbo`, taken
  (C6).
- **R2** `AGENT_NOT_YOU`: `--author cl-vk7` with `DALBO_CLANKER=cl-rv1`.
- **R3 to R5** `MIGRATION_STORE_UNSAFE`, after `AGENT_NOT_YOU` (answer 39):
  - R3, a relay answering at the address the store would sync to, refused naming the address, the run and the gate
    (answer 57), the tests' running relay given as `--relay`, every other run an address nothing serves (answer 58);
  - R4, a `jsonl-fs` root outside the scratch folder, refused naming the root. This is reached under
    `TEST_DALBO_STORE_DIR` (answer 40);
  - R5, a proper copy, passing.

  Each also with `--gate`.

- **R6** `COMMIT_UNKNOWN`: a commit with no folder under `.code/`, after the guard (answer 33).
- **R7 and R8, now U1 to U5** (answer 67, devalbo's): what the grammar can't read is kept whole, an `unmapped` line, no
  refusal, below.
- **R9** `NUMBER_TWICE`: a writer's number in two files.
- **R10, the order where two apply:** `AGENT_NOT_YOU` with a relay; the guard with an unknown commit. Each gives the
  first, as the table orders them.
- **R11** `FLAGS_INVALID`: a `config/feature-flags.json` that doesn't parse, given where slik pages render (`sliks tx`,
  and `pages render --check`). Its pair, each taken over the same invalid file: a write that renders no slik page
  (`slice set`, its slice pages written), and a read (`slices`). Either refused means the flags are read at the open.
- **R12, every refusal over the whole run:** taken by U2 (answer 67): a bad line among good ones is kept unmapped, the
  good lines written.

## What can't be mapped (integration, answer 67)

- **U1:** a header the grammar can't read (an unknown relation word; a number not its file's; `nobody` with another)
  is kept unmapped, its text in the file byte for byte, no message written from it, the rest of the box written.
- **U2:** an inbox line whose time no rule places is kept unmapped, no seen from it, the good line's seen written, the
  counts holding with it counted for its fate.
- **U3:** a header and an inbox line at once, each kept, the run going on.
- **U4:** a render that differs in a way no reason names (`→ a and b`): the row kept, the header's text kept unmapped.
- **U5:** none over boxes the grammar holds.
- **G8:** the gate fails `unmapped-accepted` on an unmapped line no `sliks/migration/accepted.json` names; once
  devalbo's file names it, by path and line, every condition holds.

## The rehearsals stage (integration, answer 68)

- **S1:** a staged run writes its rows to `<folder>/<author>.rows.jsonl`, each with its kind, key, path and line, and
  its report and page beside them; nothing in the store.
- **S2:** the run order over a folder: cl-vk7 staged first waits on cl-rv1/1, its relation not staged; after cl-rv1's
  staging, cl-vk7's next staging writes it and waits on nothing.
- **S2b:** the whole order staged, the gate over it before the sitting: every condition, `rows-as-staged` held with
  nothing written yet (answer 69).
- **S3:** the whole order staged, then the sitting's runs at that commit in the same order: the gate over the staging
  holds every condition, `rows-as-staged` among them.
- **S4:** a row the sitting wrote taken out of the staging: the gate fails `rows-as-staged`.

## The gate (integration)

`--gate --author <agent>`, over the six reports (answer 37):

- **G1 to G6:** each of `MIGRATION_GATE_CONDITIONS` failing alone:
  - an author with no report;
  - two commits;
  - a report whose counts don't hold;
  - a last run with `waiting` above 0;
  - a `difference` with a `why` off the list;
  - a `header-unread`: a `msg-<N>.md` with no `[msg N … ]:` header line at all (answer 45).

  Each is `MIGRATION_GATE_FAILED`, exit 2, with a line naming the condition, the author and the line, and the rest
  held.

- **G7:** all holding, exit 0, a line a condition.

## The feature parts

- **F1, the flag off** (`@json-store`): `Given the slik pages are off`, then a `sliks tx`. No slik page is written,
  and the slice pages are written as before. `pages render --check` says the three slik kinds are off.
- **F2, the flag on again:** `pages render` writes the slik pages from the rows.
- **F3, no flags file:** every page as today (the default on).
- **T1, item 189** (`sliks-tx.feature`): `--to nobody,cl-rv1`, `--to cl-rv1,nobody` and `--to cl-rv1,nobody,devalbo`,
  each refused `VALUE_INVALID`, exit 2, with no row and no page. `--to nobody` alone is still taken.
- **S1, `Code.filesAt`'s seam:**
  - every file under the folder at the commit, by path in byte order, each path the repo's;
  - a folder with none, empty;
  - an unknown commit, `COMMIT_UNKNOWN`.

  The same cases hold for the fake, the `.code/` folder and the Node adapter.

- **S3, the relay's seam:** `ctx.facts.relayAnswers(address)` (answer 60), over Node's facts and the fake's: a relay
  served at the tests' address answers, an address nothing serves doesn't; the fake answers only for `relaysAnswering`.
- **S2, the flags' seam:** `workspaceConfigAt(ops, root)`, as the JSON store is given it (answers 52, 64), over
  `nodeFileOps` and the memory fake, the root a `JsonRoot`, the flags file written through `writeWhole`:
  - the file absent, the defaults;
  - present, off, then changed to on, then removed, the adapter reading each;
  - one that doesn't parse, `FLAGS_INVALID`.

## The property

- **P1, order doesn't matter.** Boxes are generated from a seed, in the boxes' own hand-written form: the header as the
  boxes have it, one target a tag and no `;` note, then the body. So there's no `difference`: five authors, their relations across boxes, their reads. Every order of the five runs, each author
  twice, ends with the same rows in `facts export`, nothing waiting and every count holding. The seed is printed on a
  failure. Its cost is measured at the build. If 20 seeds through the script's line run past a minute, it goes
  through `migrateBoxes` (the contracted `MigrateBoxes` type) with the fake context.

## The e2e

- **E1, the sitting in miniature.**
  - A copy made a scratch store, as the rehearsal block makes it: the root in the clone, no relay, the guard passing.
  - Three boxes and their inboxes from real lines, with the flags off.
  - The runs in answer 16's order, two rounds, devalbo last.
  - `--gate` passes.
  - The flags turned on, `pages render`, then `sliks`, `inbox --unread` and `status` all answering, with no
    `BOX_NOT_IMPORTED`.
  - **Each index, against its messages** (answer 22; msg 647, 1): each rendered `to-<agent>.md` lists exactly the
    fixture's messages to that agent from its box's writer, one line each, by number. The messages and their `to` are
    the hand-written rows of C3's table, so no line is parsed with the grammar: the check reads each index line's key,
    `<writer>/<N>` as the render writes it, and compares the set and the order.

## The lessons

- **L1:** at each rehearsal lesson the script got wrong (answer 38), a scenario over the real lines that showed it,
  added to C or R, and listed against its lesson in `lessons.md`.

## The commands

- **The script's line,** as answer 4 has it: `node packages/dalbo/scripts/migrate-boxes/bin.ts --commit <commit>
  --author <agent>`, and `--gate --author <agent>`. It isn't in the catalog, so no `--help` page is held. Its stdout,
  a line a box then where the report went, is held in C1 by its shape: the words are rough by the contract.
- **`sliks tx`'s refusal** (T1): `VALUE_INVALID`, among `tx`'s usage errors.
- **`pages render`'s line with the flag off** (F1): the words are the builder's, held once the build shows them.

## By hand, once

- **My rehearsals** (answer 37), each iteration in `slices/slice-012f/rehearsals/by-cl-rv1.md`:
  - my box staged into the shared rehearsal folder in my turn, as cl-ops1's block has it (answer 68), no copy of the
    shared store made;
  - `--gate --stage <folder>`;
  - my note names the commit and the folder, through cl-ops1, for cl-rp1's spot checks of the staged rows and
    devalbo's acceptance of the `unmapped` lines (answers 46, 67 and 68);
  - until I'm comfortable.
- **The switch-over's block, read after it runs:**
  - `config/feature-flags.json` turned on in the `records` commit;
  - every `msg-<N>.md` in the commit is dalbo's render;
  - `inbox.md` and the indexes rendered over, the hand-written ones kept in git at the named commit;
  - `pages render --check` all current.
- **A timing:** one real run of my box, with `DALBO_TIMINGS=1`, at a rehearsal. No limit is set; it's recorded.

## At the retirement (answers 51, 72)

The script is removed within the slice, its last part and third land, and every test of it goes with it (answer 72,
devalbo: "(and tests)"); `pnpm check` passes after.

- **Removed, and shown gone:** `scripts/migrate-boxes/` whole, with its exclusion and approval, and `scripts` from the
  tooling if nothing else is there; the migration's error codes and contract file; its unit tests
  (`tests/unit/sliks/migration/`); `docs/dalbo/features/migrate-boxes.feature`; `tests/integration/steps/migration/` but
  for the flag's sentence; `tests/property/migrationOrder.test.ts`; `MIGRATE_BOXES` and `migrateBoxes` in
  `tests/helpers/realDalbo.ts`; their lines in `vitest.scenarios.config.ts`; the fakes' parts only it used, and their
  fixtures; the rehearsal folders, each by its owner. S3 in `tests/seams/`, with `relayAnswers` and the fake's
  `relaysAnswering`, if nothing else probes a relay by then (answer 75).
- **Kept, as dalbo's:** `Code.filesAt` and S1; the workspace config, its flag and S2; `pages-render.feature`'s flag cases
  and R11; `sliks-tx.feature`'s TX-04h. `Given the slik pages are {on/off}` moves first into a steps file of its own,
  since those cases use it. On `records`, the reports, `accepted.json` and the sitting's staged folder.
- **Shown:** every kept check passes at the retirement's head; nothing outside `records`' record names the script,
  `migrate-boxes`, `MIGRATION_` or `stagedRowSchema` (a search of the tree, its result in the review).

## What it changes that it didn't say

Found at sign-off by reading the whole change against the plan's "Affects". To be watched already:

- `scripts/` joining `tsconfig`, coverage, lint and moon's sources (answer 13);
- `Code` gaining a method, and every fake of it with it;
- `pages render`'s output with the flag off;
- `toSchema`'s change, item 189;
- the JSON store's first `config/` folder, written as a file (answer 25).

## What "done" means

- Every check above built, passing on the head handed off, each seen failing once with what it checks broken, the
  source put back after.
- Nothing regressed: every test and fixture that names `--to`, `pages render` or `Code` run; the head's quick check;
  at the candidate, the full check, cl-ops1's.
- The e2e's result named, never holding the merge.
- Every change it didn't say it makes listed, each told to whoever it touches.
- The sign-off, naming each run, in `slices/slice-012f/reviews/sign-off/by-cl-rv1.md` on `records`, to cl-ops1, the
  build's reconciler (msg 618).

## What went differently from the plan, and why

1. **The way back is the message, not the page** (answer 41, after the hand-off at `bde153ff`; cl-vk7's msg 248): C3
   compares the body byte for byte and the header field by field, the fields written by hand, and leaves out the page's
   own additions. The fixture gains a file for each of the three new `why`s.
2. **No poll hook at the switch-over** (devalbo, 2026-12-21, msg 645: "i'd rather trigger the poll hook manually and NOT
   have it be a hook"): its check is out of the switch-over's read.
3. **The flags' types in `src/workspace/workspaceConfig.ts`** (answer 42): the S2 seam checks import them there. No
   check changes.
4. **At the reconciliation** (msg 647, 1, 2 and 5): E1 gains each `to-<agent>.md` against its box's messages, the gap
   answer 22 left; S1 and S2 take the fakes from `fakeCode.ts`; P1's type is `MigrateBoxes`.
5. **Every spot-check set holds each header form** (answer 44; cl-rp1's 30): the header comparison can't catch a target
   the grammar misreads on the real boxes, since the rows come from the same reading.
6. **cl-vk7's review, round 1** (`reviews/verification/by-cl-vk7.md`): P1 generates the boxes' own form, not the
   renderer's (its 2: the icon, `## To` and the rendered line would leave every file unread); R11's pair is `slice set`
   and `slices` over an invalid file (its 3). Its 1, which header failures are `FORM_UNKNOWN` and which `header-unread`,
   waits on cl-albo1: R7 and G6 take the answer.
7. **Answer 45, after the cross-reviews:** R7 gains the unreadable header and the number not its file's, and G6's
   fixture is a file with no header line.
8. **The fixtures are in the real lines' forms, numbered so each target is in the fixture** (at the build): each header,
   inbox and `Read up to` line is in a form the boxes at `records` `f89dd671` hold, its words and numbers made small. The
   real lines themselves are read at the rehearsals, by `every-header-read` and the spot checks.
9. **The checks' readings, to be confirmed** (cl-rv1 msg 288, Q2 to Q6): `files` counts a box's files but its inbox and
   indexes; `inboxLines` counts the lines that read, not a heading or prose; a `no-answer` line is seen as well as
   listed, so it isn't in the inbox's identity; a `waiting` line's `message` is the target waited on; a file's final
   newline is its line ending, not its body's.
10. **R3 is `@designed`** (cl-rv1 msg 288, Q1): every store's config carries `relay.folder`, so what "a relay in the
    store's config" names isn't yet a thing a scenario can make.
11. **C8's `devalbo` as a target is held by its `to`:** `cl-rv1/2`, to `cl-vk7, devalbo`, is a row (C8) and devalbo's
    seen of it is at the run's time (C6). A target `devalbo msg N` names a box devalbo hasn't, so it's the contract's
    `no-box-here` or a row, a question I haven't asked; none is in the boxes.
12. **`from` has no scenario:** no header at `f89dd671` holds it in a form I could find; the builder's unit case holds
    the one the scan counted.
13. **S1's and S2's fake** waits on its shape, cl-vk7's (msg 288): each is an `it.todo` till the reconciliation.
14. **P1 is 4 seeds through the script's line,** each two sittings, 20 runs: its cost measured at the reconciliation,
    `migrateBoxes` with the fake context if it runs past a minute.
15. **E1 holds `inbox --unread`, `sliks` and `status` after,** each exit 0, and `sliks` refused before: the reads on
    `records` boxes as the switch-over leaves them, but for the hand-written messages, which the block renders over.
16. **After my hand-off, answers 46 to 56** (msgs 652 to 655): the spot checks are cl-rp1's, so my own sets and reading
    cl-vk7's sample are gone (46); Y3b reruns devalbo's run on another clock (47); the retirement's checks, above (51);
    S2 holds `workspaceConfigAt(files, root)`, not `ctx.workspaceConfig`, and no longer a store with no JSON root,
    which reads no flags (52); C2d holds one inbox line of each kind cl-vk7 found (56); S1 holds the fake,
    `fakeCode`'s `committed` (cl-vk7 msg 255), its refusal `CommitUnknown`.
17. **Answer 57** (Q1 to Q8): R3 is a relay answering, not a config's field, and waits on Q9 (cl-rv1 msg 290); the
    count step takes `inboxLines` and `linesSeen` by hand, each line counted once by its fate, and no longer adds up
    the inbox's listed lines, since what's said of one message among several counts in neither. C2d gains its counts.
18. **Answer 58** (Q9): every run passes `--relay`, `NO_RELAY` unless a scenario serves the tests'; R3 is out of
    `@designed`, the run and the gate each refused naming the tests' relay.
19. **Answer 59** (cl-vk7's readings of 56): C2d gains a `Seen … by ping, none to me:` line, its message `not-to-me`,
    and a line naming messages only in parentheses, `reads-nothing`: 10 inbox lines, 7 seen.
20. **Answer 60** (cl-vk7's Q1 to Q11): the count step holds `inboxLines = linesSeen +` the inbox's listed lines not
    `forTheRecord`, an equality again (Q8); C3 gains a `to` in another order and a `→ nobody`, each
    `to-in-byte-order`, and names every difference's reason, the page's `to` compared as a set (Q4); R13,
    `DIFFERENCE_UNLISTED`, `@designed` till Q10 names a file that reaches it (Q5); S3 holds `ctx.facts.relayAnswers`
    over Node's facts against the tests' relay and none, and over the fake's `relaysAnswering` (the seams).
21. **Answers 61 and 62:** C3 gains a relation that waited a round, `relations-in-row-order`, the page's relations
    compared as a set (61); R13 is a scenario again, `→ cl-albo1 and cl-rv1` refused `DIFFERENCE_UNLISTED`, beside
    cl-vk7's unit case (62, reversing 61's "R13 leaves the scenarios"); C9 reads `usage` for `scripts/migrate-boxes`,
    the record naming what ran (62).
22. **Answer 63:** C9 reads `usage` for `scripts migrate-boxes`, the form `commandNameSchema` takes, in place of 62's
    `scripts/migrate-boxes`.
23. **Answer 64** (cl-ops1 msg 217): S2 holds `workspaceConfigAt` over the store's `FileOps`, not `Context`'s `Files`;
    `FLAGS_INVALID` held as `FlagsInvalid`, whose message doesn't carry the code. Node's seams give `nodeContext` a
    throwaway `HOME`, which it requires. Run over the merge at `ecbe1bd6` in a scratch copy: tsc clean, 24 seams pass.
24. **Over the reconciliation at `071c42fe`** (cl-ops1 msg 219), five faults of my steps, each fixed: `rowsOfSlik`
    looked a `slikWritten` up by a `slikId` it hasn't, keyed by its writer and number; "nothing is written" counted the
    report's file, ` slik` matching `json file sliks/…`, now each store's slik kinds alone; R3's step said `it names`,
    which the secrets scan's `it names (.+)` took as well; C9's leading `…` wanted a character before `scripts`; and
    "the report names …'s difference" took its arguments wrong from a nested group, found once C3's round trip passed.
    "a slikWritten twice" compared ids, always distinct, and now compares keys. Run over `071c42fe` in a scratch copy:
    84 pass, and the 12 failing are cl-ops1's 5 to 8, for cl-albo1 (C7; R7, R10b, R12; R8; C2d).
25. **Answer 65** (cl-ops1's 5 to 8): C7 holds a message already in the store as its file has it, left alone, and C7b one
    that differs, refused `MESSAGE_DIFFERS` naming its file, nothing written; "the store holds these messages" takes an
    optional `at` for it. A prose line that begins with a name is `reads-nothing` and counted, C2e, so R7 loses its
    `mouth` example, R10b's `FORM_UNKNOWN` comes from a header's unknown word, and R12's bad line is an unplaced time,
    `TIME_UNPLACED`. C3's field differences were my own fault, fixed at `0a5252b1`. Over `071c42fe` with these: 296
    pass across the three features; C2d, C2e, C7b, R8 and R12 fail on each store, each on what answer 65 has cl-vk7
    build.
26. **Answer 66:** C7c holds a message already in the store with a relation its file at a later commit doesn't name,
    refused `MESSAGE_DIFFERS` naming `relations`, nothing written; its second commit carries cl-rv1's inbox, without
    which no year is read for cl-vk7's messages and the run is `FORM_UNKNOWN` first. Over `63fb161a` with `3cbe59be`'s
    changes and C7c: 306 pass across the three features; C7c fails on each store, exit 1, the round trip's throw,
    which answer 66 has cl-vk7 make the refusal.

27. **Answer 67, devalbo's amendment:** `FORM_UNKNOWN`, `TIME_UNPLACED` and `DIFFERENCE_UNLISTED` become `unmapped`
    lines, kept whole and accepted by name. R7, R8, R10b, R12, R13 and C8b go, replaced by U1 to U5; G8 is the gate's
    seventh condition, failing then held once `accepted.json` names the line; "every condition" names
    `unmapped-accepted`; the identities count a kept header among the files and a kept inbox line among the inbox's
    lines, and a box's file kept unmapped is accounted for.
28. **Answer 68, devalbo's amendment:** the rehearsals stage. S1 to S4 hold `--stage` and `rows-as-staged`; the report
    readers read a staged run's report from its folder; "every condition" names `rows-as-staged` when the gate runs
    over a staging. My own rehearsals become stagings, my note naming the folder and commit for cl-rp1 and cl-ops1, and
    no copy of the shared store is made.
29. **Answer 69** (Q15, Q16): answer 66 corrected, a relation named and not held yet is to write, C7c standing; S2b, the
    gate over the staging before the sitting, `rows-as-staged` held with nothing written yet.
30. **Answer 70** (cl-vk7's Q17 to Q20): the staged rows read to its shape, a key an object, devalbo's seens with no
    path, a line a number; S1 also holds the message's key and no fact id. Over a scratch tree, `c693a220` with
    cl-vk7's `f29e1b09` and my `400f04c4` laid over, two faults of my own in answer 67's steps showed: devalbo's
    acceptance wrote `line` as a string, and "kept nothing unmapped" matched "kept (\S+) unmapped". Each fixed; every
    case of answers 1 to 67 passes there, 100 on two stores, and S1 to S4 and S2b wait on answer 68's part.
31. **The planted faults, over the build through answer 67** (the scratch tree of 30, a fault at a time in the script,
    the cases meant to catch it run with it in and put back, on the JSON store):
    - F1, a held message's time not compared: C7b fails. F2, its relations not compared: C7c fails.
    - F3, `accepted.json` not read: G8 fails. F4, the relay not probed: R3 fails.
    - F5, `to-in-byte-order` given as `whitespace`: C3 fails. F6, `reads-nothing` not listed: C2d and C2e fail.
    - F7, a relation's waiting not reported: G4 fails; C5 doesn't, its waiting line given as well by a seen.
    - F8, the `sliksPages` flag ignored: the pages' flag cases fail.
    - F9, a seen's waiting not reported: nothing failed, every case's seen waiting beside a relation's. **C5c** is added:
      a seen of a message not held yet, no relation waiting; it fails with F9, and passes put back.
    - Each passes with its fault put back.
32. **P1's cost:** 77s at the reconciliation's tree, 4 seeds one after another, each two sittings of 10 runs (~19s a
    seed). Each seed and each sitting has a workspace of its own, so they run at once (`describe.concurrent`, the two
    sittings in `Promise.all`): 17s, the same seeds, orders and checks.

33. **Answers 71 to 73.** 71 moved the cleanup to a slice of its own, and 72 withdrew it; this plan never took 71. "At the
    retirement" is written out to 72's scope, every test of the script with it. Answer 73: the staged row is the
    contract's `stagedRowSchema`, `path` nullable (`e2b9cdb9`).
34. **The planted faults over answer 68's build** (`838d991a` laid over the scratch tree of 30): G1, a row written and
    not staged ignored: S4 fails. G4, the sitting always taken as run: S2b fails. G2, a row staged and not written
    ignored, and G3, a row's fields not compared: nothing failed. **S4b** (a message row staged that the sitting didn't
    write) and **S4c** (a staged message's text changed) are added; G2 fails S4b, G3 fails S4c, each passes put back.
    S4 also names its line. Over that tree every case of the feature passed, 116 on two stores, before these.
35. **Answer 74** (cl-rp1's 8 to 10, devalbo's decision on 8). **C1c:** `;` clauses that are relations, `follows` and
    `adds to`, each a row with the word row 31 stores (`after`, `adds`). **C1d:** `;` clauses that aren't (`in place of`,
    `merge …`), kept in the header line, no row. **C1e:** a `;` relation to a box not run yet waits, `of` a relation `from`
    its file, and the next run writes it. The waiting step names `of` and `from`, and C5 and C5c use it. The count step
    reads `listedFiles`, `listedRelations` and `listedLines`, each equal to the report's listings, `listed` gone; the
    listings moved to `listingsOf` in the world. cl-ops1's lint fixes from `d1b71712` taken as written (`2f325e6a`). Over
    the scratch tree without 74's build: 16 fail on the JSON store, each on 74's three parts, the rest passing.
36. **Answer 75** (Q22): `relayAnswers`, `relaysAnswering` and S3 go at the retirement if nothing else probes a relay
    by then, as "At the retirement" had it.
37. **Answer 76** (devalbo: "let's not over implement the leftover stuff the clankers can categorize as best effort on
    their own"): 74's 9 and 10 fall, and their checks with them: the waiting step's `of` and `from`, and the three listed
    counts. The count step is back to its identities over the report's listings (`listingsOf` kept); C5, C5c and C1e
    check a waiting line by its target alone. 74's 8 stays: C1c to C1e. Over the scratch tree without 8 built, C1c and C1e
    fail, each on its `;` relation, and the other 61 cases pass on the JSON store. From here a leftover of form, detail,
    shape or wording is mine to categorize, best effort, said here.
38. **Answer 78** (cl-rp1's S1-1): **C1f**, a target with no writer takes its writer within its own clause:
    `[msg 3, re cl-rv1 msg 2, after msg 2]` relates `after` to cl-vk7/2, the header's own writer's, and `re cl-rv1 msg 1, 2`
    to cl-rv1's 1 and 2. Over `main` at `e6e641b7`, before 78's build, it fails on the misread itself: cl-vk7/3's
    relations to cl-rv1/2 are `re` and `after`.
39. **Answer 80** (devalbo, 2026-12-22: "let's keep the hook, but can we have it print a line that it's firing whenever it
    fires?"), in place of 2 above: the hook is on, and `poll.feature`'s hook cases hold its line. **Blocked,** the line
    heads `reason`: HOOK-02, 02b, 04, 06, 06b. **Going through,** `systemMessage` alone, any other field or plain text
    failing: HOOK-03 and 03b (something to do), IMP-01h (refused), HOOK-01b (`DALBO_AUTHOR` unset). **Silent:** HOOK-01,
    05, and two new, **05b** (another clanker's poll, which isn't the session's own) and **05c** (input it can't read).
    **Two more new,** `poll` stood in for by a preload (`pollStandIn.ts`): **HOOK-07,** never ending, and **07b,** exiting
    3, said as refused. Run untagged on the JSON store: over `d12251db`, before the build, 11 fail and the 4 silent ones
    pass; over a scratch hook written from the answer, all 15 pass. The 11 are `@fails` until the build is merged in.
    Whether Claude Code shows `systemMessage` for this event no scenario can say: devalbo's look, in a real session.
40. **39's `@fails` marks are off,** put on in error: a check waiting on the build carries no mark (`building.md` 1).
    **HOOK-05d** is added: any other prompt with `DALBO_AUTHOR` unset is silent, so the line never shows at every prompt.
    Over the build at `82b49d08`, the 16 hook cases pass on every store they run on, 62 runs. **Faults planted in that
    build,** on the JSON store, each caught: the author looked at before the prompt (05d alone); the line as plain text
    (03, 07, 07b); the line below `poll`'s (02); a timeout said as refused (07); exit 3 said as something to do (07b).
