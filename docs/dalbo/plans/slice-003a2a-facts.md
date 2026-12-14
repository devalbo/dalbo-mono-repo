# slice-003a2a: the facts: every schema, bounds, purpose ids, the one migration

Branch `slice-003a2a-facts`. Onto slice-003a2's branch. Designed by cl-albo1; built by cl-vk7, signing as `cl-vk7`; verified by cl-rv1; the plan reviewed by cl-rp1. Decided by devalbo.

Affects: `packages/dalbo`: facts (every fact's schema, the brands, the field kinds, the bounds, the fact id, the tables of SQLite and Evolu, one migration, the JSON Schema files), then commands (`slice add --purpose`, `facts copy`, the parity words), then the lint config (the fences); `docs/dalbo/features/`.

This document is the story of the branch: why it was made, what was decided, how the work went,
and how it ended, landed or stopped. The plan proper (design and contracts, implementation,
validation) is approved before work starts; once it has, it changes only by amendments agreed with
devalbo, and what goes otherwise is assessed in "What went differently from the plan, and why"
(docs/AGENT_CONDUCT.md §13).

**State: design approved by devalbo, 2026-12-13** ("yes"), after cl-rp1's review, its findings 1 and 2
in, and an interview on it, whose small changes cl-rp1 hasn't read. This is its design and contracts; cl-vk7
writes its implementation and cl-rv1 its verification, apart, once it's approved.

**Redesigned, 2026-12-13, and approved** by devalbo ("yes"), after cl-rp1's second review approved it (its msgs 35 and 36), **with export and import a subslice of their own, built first:** the schema review with devalbo replaced its facts with 35 kinds of row, defined in `docs/guide/data/` on `records` (at `d7b391d`), and its migration
with export, classify and rebuild, in `docs/dalbo/system-of-record/slices/slice-003a2a/migration.md` there. Where they differ from Design 1 to 10 below and formats.md, they're the proposal. Asked of
cl-rp1 for review, then devalbo's approval; export and import proposed as a subslice of their own, first.

**Every list a zod enum** (devalbo, 2026-12-13: "all these labels should be zod enums so we can strictly bound/limit them to a known set"; then "make sure it makes it into the design as well"):
dalbo's own lists are `z.enum` in the code; a repo's own, its states, stages, labels and measures, are a `z.enum` made from its file, the file parsed by dalbo's schema, from a default `z.enum` dalbo ships.
A value not in its list is refused when it's written, never when it's read (cl-rp1's 8). A test over every field from a list.

## Why this slice

slice-003a2's second subslice, after the store's config and `dalbo facts migrate`. Every later slice records facts dalbo can't keep yet: this one gives
the stores every one of them at once, so they change once. Its contract is written already:
`docs/dalbo/system-of-record/slices/slice-002/formats.md` (approved by devalbo at `bfeee85`) says
each fact's fields, and slice-003a2's plan (`docs/dalbo/plans/slice-003a2-format-release.md`,
Design 1 to 5 and 8 to 10) says what holds across its subslices. This plan doesn't repeat them; it
says what they leave open, and what the code as it stands makes of them, read at slice-003a1's
`1e643a5`.

## Interview

The answers that decide it are in slice-003a2's plan, its Interview, and aren't repeated here.

| When       | Asked                                                                                                                       | Answered, in their words                                                           | Leads to                                                                                                                                         |
| ---------- | --------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| 2026-12-13 | Should `slice start` work on a purpose subslice?                                                                            | "no, explain why not"                                                              | Refused, the refusal saying why (Design 6).                                                                                                      |
| 2026-12-13 | One purpose subslice of each kind under a slice?                                                                            | "yes, until it becomes a real world issue"                                         | A second is refused (Design 6); looked at again when someone needs two.                                                                          |
| 2026-12-13 | Split 003a2a, the store part first?                                                                                         | "yes, split it, store part first"                                                  | The store's config, version and `facts migrate` in a subslice of their own, built before 003a2a (slice-003a2's plan, Design 1 as amended).       |
| 2026-12-13 | (cl-rp1's finding 1) `planPart`'s `author` is also every store's own column: what's the field called?                       | "planAuthor"                                                                       | formats.md amended; no fact may have a field the stores keep for themselves (Design 1).                                                          |
| 2026-12-13 | (cl-albo1's interview) All 18 facts now, or only what's needed next, now that `facts migrate` makes a later migration safe? | "All 18 now (Recommended)"                                                         | As planned (Design 1).                                                                                                                           |
| 2026-12-13 | A run's fact says which machine: what does it keep, since the record may be pushed?                                         | "A name you choose (Recommended)"                                                  | `machine` is a name a person sets, `unnamed` until then, never the computer's own (Design 1); formats.md amended; how it's set is slice-003a4's. |
| 2026-12-13 | A value over its maximum?                                                                                                   | "Refuse, give the numbers (Recommended)"                                           | Nothing saved or cut; the words (Design 3).                                                                                                      |
| 2026-12-13 | `--name` with `slice add --purpose`?                                                                                        | "Optional, filled in (Recommended)"                                                | Named from its parent when left out (Design 6).                                                                                                  |
| 2026-12-13 | A purpose subslice started, after all?                                                                                      | "why can't it be started? it starts when planning starts, doesn't it?"; then "yes" | `slice start` starts it with no plan, its branch's commands printed (Design 6), replacing the refusal.                                           |
| 2026-12-13 | The message tool's three facts (slice-012), joining this release?                                                           | "yes"                                                                              | 21 new facts: `slik`, `slikTo`, `slikSeen` with formats.md's 18, so the stores still change once (Design 1).                                     |

## Goal

- dalbo can keep every fact formats.md designs, in SQLite and in Evolu, and give each back the same,
  under the same id. No command writes the new ones yet.
- `pnpm dalbo facts migrate` brings an older store up to it, adding tables and changing no fact.
- `pnpm dalbo slice add --purpose verification --parent slice-003a1 --name "<name>"` adds
  `slice-003a1.verification`.
- Every fact already stored keeps its id, its author and its words.

## Done when

**Amended, 2026-12-13,** to the redesign devalbo approved ("yes"): the pages in `docs/guide/data/` and `slices/slice-003a2a/migration.md` on `records` are the design; where Designs 1 to 10 below
disagree with them, the pages win. cl-rv1's sweep found the old lines standing (its msg 46). devalbo, of where this slice ends: it does every step between slice-003a2d's export and import, and
`dalbo facts migrate` runs them ("yes").

- [x] Every kind of row on the data pages, 36, written to and listed from every store with the same fields and id, its schema strict, every string and number branded, every list a zod enum: the contract suite, each store. **Done:** the kinds' suite, V1 to V3, on memory, SQLite, Evolu and the pair (step 4, `602e7eb` to `61c17df`); signed off at `8e269d8` (cl-rv1, 1).
- [x] A row its schema refuses, refused by every store, nothing of its write kept; a value from a repo's list checked when written, never when read: the contract suite. **Done:** V2 on every store, seen red before the write check; the lists at write (step 4, `7f34aa2`, `61c17df`).
- [x] No field named as a store keeps for itself; every row's `repoId`, never the name (**clarified, 2026-12-13:** unless an id in the row already says which repo, as the data page has it): a test over every kind. **Done:** the kinds' tests over every kind (step 4).
- [x] Every text brand has a maximum, a longer value refused naming it: a test over every kind. **Done:** V5 and V5b, seen red with a bound loosened (step 4); refused by its length, naming both numbers (step 7, `a4188a7`).
- [x] An id worked out once, with its author, when a row is first written, and carried through every export and import, never worked out again: tests. **Done:** step 3, `5e8a0a9` and `0c053c1`: `keep` in the contract suite, each store; import and copy keep ids and authors.
- [x] `dalbo facts migrate` on a version-1 store: exported (slice-003a2d), classified to the new rows, the table of old beside new written for review, rebuilt into new stores, each checked against the classified CSVs in time then id order, and the old store moved aside whole; stopped at each step, nothing lost: tests, and scenarios each store. **Clarified, 2026-12-13** (`reconciliation.md`, M1 to M4): two runs, the second with `--reviewed <hash>`, once a store; each old store moved by itself into `backups/`; stopped between the two moves, said in words, and finished by the next run. **Done:** step 7, `d0a8afc` to `a4188a7`: V12 to V16, V28 to V31 through the real binary, each stop and refusal; the scenarios in each store's set; E1 by hand, a store's life across the release (cl-rv1's sign-off).
- [x] The classifier: one pure function, every value in today's shared store through it, each `sliceUpdate` split by its fields, a migrated row's `stateReason` and `atCommit` empty and what its note says a `rowLabelled` by the classifier, the report naming each old id's new ones: tests over the real values. **Done:** step 7; V13 and P4, each shown failing on a broken copy of `classify.ts` (cl-rv1's sign-off, 2); every value of the shared store through it in H1, 89 rows into 107.
- [x] `slice add --purpose`, its children, its refusals; `slice start` on one: scenarios and unit tests. **Done:** step 6, `1596582`: unit tests, the purpose scenarios in each set; START-33 and START-38 `@e2e`, run by slice-002e.
- [x] A JSON Schema file for each kind of row, checked equal to its source. **Done:** V24, seen red with a file changed by hand (step 4, `ca82a2e`).
- [x] The fences fail `pnpm lint` on an import they forbid, seen red once each. **Done:** each seen red once on a scratch file (step 1, `0a0f94f`).
- [x] The rehearsal: the shared store migrated on a copy, by cl-rv1, the review table read by devalbo. **Done:** H1 by cl-rv1, 89 rows into 107 (`slices/slice-003a2a/reviews/sign-off/h1-review-by-cl-rv1.md` on `records`); the release's `review.md` (`2db6514d4ab6`) read by devalbo and cl-rv1 against it, row by row, before the two `--reviewed` runs (cl-rv1 msg 83); the shared store at version 2 (cl-ops1 msgs 72 and 73).
- [x] The timings below measured, before and after. **Done:** `5fcd303`, the Timings section.
- [x] Reviewed by cl-rv1 at its head and approved; `pnpm check` passes, coverage 100%. **Done:** signed off by cl-rv1 at `8e269d8` (`slices/slice-003a2a/reviews/sign-off/by-cl-rv1.md` on `records`); `pnpm check --force` exit 0 there and at the candidate `0c28396`.

## Design and contracts

1. **The facts: 24 new, beside version 1's three** (**clarified, 2026-12-13:** 36 kinds in all, their fields as `docs/guide/data/` has them, `slikNumber` with them, devalbo: "Keep numbers"). Fields exactly as formats.md, "The facts, by who
   builds them": `repo` (**added, 2026-12-13**), `agentAdded`; `sliceWorkflow`, `planPart`, `planApproved`, `sliceTakes`;
   `runStarted`, `runEnded`, `taskRun`; `mergeRequested`, `mergeReviewAsked`,
   `mergeReviewed`, `finding` (**added, 2026-12-13**), `findingSettled` (**renamed, 2026-12-13**, from `handOff`, `reviewAsked`, `review`,
   `reviewFindingFixed`); **`workDone` and `workAccepted`** (**added, 2026-12-13**; both, devalbo: "yes, approve the new
   facts and the renames"); `candidate`, `candidateBranch`, `candidateStage`, `candidateEnded`,
   `candidateLanded`; and **slice-012's three** (**amended, 2026-12-13**, devalbo: "yes"), `slik`,
   `slikTo`, `slikSeen`, as slice-012's design has them, so the message tool needs no migration of its own. **`slik` has
   `from` and `slikSeen` has `by`** (cl-rp1's review of slice-012, 1): who sent and who saw are in the
   fact's id, or two receivers seeing at one time are one fact. **Checked for the rest** (cl-rp1, slice-012's
   review, round 2): `planApproved`, `mergeReviewed`, `findingSettled`, `workDone` and `workAccepted` are "by their signer" too, their
   signer outside the id; written live, with times to the millisecond, two signers' can't share an id, so
   they stay as formats.md has them; nothing imports them with coarser times. Said here so a later import
   that would knows to add the signer.
   Each a strict object in `FACTS`, the closed sets as formats.md has them
   (`PLAN_PARTS` as amended), the new brands by `defaultBranded`.
   **`decision` isn't one of them** (**amended, 2026-12-13**, devalbo, 2026-12-13: "and i agree with those 5 things; integrate them"): nothing would write it. **`repo`
   is written by `dalbo init`,** for this repo, when the store has none or has another name for its id; on a store already
   set up too, which it otherwise leaves as it is. `DocLocation` is in place of `PlanPath`, a URI, relative to the repo or in
   full, refused with a user, a password or a signature in it.
   **`planPart`'s `author` is `planAuthor`** (devalbo, 2026-12-13; cl-rp1's finding 1, run): every store
   keeps its own `author` with a fact, who wrote the fact, and it overwrote the plan's writer, then
   couldn't be listed. **No fact has a field called `id`, `author` or `type`,** which dalbo keeps for
   itself, or one of Evolu's own columns: a test over every fact type.
   **`runStarted.machine` is a name a person chose,** never the computer's own (devalbo, 2026-12-13: "A
   name you choose"), since the record is kept in files that may be pushed: `unnamed` until one is set.
   The schema can't tell one from the other, so it's the writer's rule; how it's set is slice-003a4's,
   which writes the first run. `worktree` is the folder's name alone, never its path.
   **Integers are whole and bounded:** `number` (a slik's, a finding's) and `order` from 1; `tasks`, `cached`, `ms` and
   `savedMs` from 0; none over `Number.MAX_SAFE_INTEGER`. What formats.md says a command refuses
   (an approval by the part's own author, a second `sliceWorkflow`) is that command's slice's, not
   the schema's.

2. **Field kinds: text, integer, boolean, null.** `FieldValue` widens to them, and a field of
   another kind still doesn't compile.

   | Kind    | In the fact and its id | SQLite's column and CHECK      | Evolu's column           |
   | ------- | ---------------------- | ------------------------------ | ------------------------ |
   | text    | a string               | `TEXT`, not empty, as today    | as today                 |
   | integer | a number               | `INTEGER`, `typeof` integer    | its integer, as a number |
   | boolean | `true` or `false`      | `INTEGER`, 0 or 1              | `SqliteBoolean`, 0 or 1  |
   | null    | `null`                 | `NULL`, where the field allows | `null`                   |

   A boolean is translated on the way in and out, inside the store: the id is always of the fact
   with `true` or `false` in it, never 0 or 1. **The CHECKs carry the kind, never a bound or a
   closed set's values:** the tables are generated from the schemas, so a list that grows, or a
   maximum changed, would mean a table made again each time. **So every store parses a fact by
   its schema before it computes its id** (cl-rp1's finding 2, run), where none does today: the types
   stop a bad fact when it compiles and nothing does when it runs, and since a fact is never changed,
   one bad one kept makes its whole type unreadable for good. A refused fact refuses its write, none
   kept; a contract test, in every store.
   **One of version 1's tables changes for it, `slice_update`** (devalbo, 2026-12-13: "while developing,
   it's OK to use old data to rebuild so facts are equivalent"): its CHECK names version 1's six states, so no state of
   `dalbo/workflows.json` could be stored.

3. **Bounds** (the parent's 2). cl-vk7 proposes each maximum. The floor, the longest now in the
   shared store's SQLite, read 2026-12-13: a slice's name 83, a note 89, an agent 16, a branch 26, a
   plan's path 46, a plan's source 116. The archive's values are cl-vk7's to read too. `SliceId` has one as well, its
   pattern having no limit on levels (cl-rp1's 6). Version 1 has no maximum, so a longer note can be
   stored any day until the release: each maximum is set well above its floor, and the release's own
   commands list every fact before and after (cl-rp1's 5). **Refused, never cut**
   (devalbo, 2026-12-13: "Refuse, give the numbers"), nothing of the command saved, and the value not
   repeated:

   ```text
   dalbo: VALUE_INVALID: --note is 5,012 characters, and the most is 4,000
     put the whole of it in a file, and say where in the note
   ```

4. **The fact id** (the parent's 3): `factId(fact): Promise<FactId>`, `withIds` with it, RFC 8785's
   key order, Web Crypto. Ids are computed before a write's own transaction or savepoint, and
   nothing is awaited between its inserts. Uses at `1e643a5`: one each in `signing.ts`,
   `evoluWriter.ts` and `sqliteStore.ts`, the rest in the tests.

5. **The one migration** (the parent's 5), on slice-003a2c's `dalbo facts migrate`, built first
   and as designed there. Every new fact a new table: SQLite's by drizzle-kit, one new folder, the
   five there now untouched; Evolu's made when `facts migrate` opens each author's database and lists from
   it (slice-003a2c's Design 2). Version
   1's facts aren't altered, nor its tables but `slice_update`, made again without the CHECK that
   names its six states, as drizzle-kit does it (a new table, its rows copied, the old one dropped),
   every row the same. The store's version is this migration from then on, with no
   change to how it's read. Rehearsed on a copy of the shared store by cl-rv1 (the parent's 5).

6. **Purpose ids** (the parent's 8). `SLICE_ID` gains `(\.(implementation|verification|reconciliation))` (**amended, 2026-12-13:** the third
   purpose, devalbo: "reconciliation", the planner's, `planning.md` 3) and the
   levels after it, a letter first; one purpose in an id, never two. What the code at `1e643a5` gets
   wrong on one, each a test: `nextChildId` reads `slice-003a1.implementation` as ending in a letter,
   so its child would be a number; `depthOf` counts the purpose's letters as levels; `parentOf`
   takes off its last letter. A purpose is one step down: its parent the slice, its depth one more,
   its first child `.a` (**amended, 2026-12-13:** with a dot, `slice-001.verification.a`, so the purpose stays a word
   of its own and the levels after it go on as any slice's, `.a1`, `.a1b`; cl-rv1's msg 52, devalbo: "2 - sounds good").
   `slice add` takes `[--purpose <purpose>]`, only with `--parent`, and `--name` may then be left out
   (devalbo, 2026-12-13: "Optional, filled in"): it's named `<purpose>: <its parent's name>`, or
   `<purpose> of <its parent>` should that be over the maximum. Without `--purpose`, `--name` is
   required, as now. It's refused with a parent not added,
   under a purpose slice already (its children inherit it: leave `--purpose` out), or when that
   purpose is there, naming the one there and how to split it (devalbo, of one of each: "yes, until
   it becomes a real world issue"). **`slice start` on one starts it, with no plan** (devalbo, 2026-12-13, of cl-rp1's finding 1 on
   slice-003a2b: "why can't it be started? it starts when planning starts, doesn't it?"; then "yes").
   An earlier answer, "no, explain why not", was of a start that writes a plan from the template, and
   that still never happens: a purpose subslice writes one part of its parent's plan. Its start records
   `sliceStarted` with its id for its branch, its parent's branch to start on, and no plan; and prints
   the git commands that make the branch, with no commit:

   ```text
   $ pnpm dalbo slice start slice-003a1.verification --author devalbo
   For the maintainer, git (from Code's by-hand implementer):
     git switch -c slice-003a1.verification <slice-003a1's branch's head>
   dalbo: slice-003a1.verification sliceStarted … to sqlite and evolu
   dalbo: slice-003a1.verification starts on slice-003a1.verification, from slice-003a1-own-stores, with no plan: it writes verification.md there
   ```

   `--plan-from`, `--title` and `--short` are refused with it. `sliceStarted.plan` and `planBlob`
   become nullable, for this alone (cl-rp1's C): SQLite's `slice_started` is made again in the one
   migration for it, its `NOT NULL`s gone, its rows the same, as `slice_update` is; and `slices`, the
   re-run's match (`sliceStartChecks.ts`) and `slice start`'s CLI each say a start with no plan for what
   it is, never "another plan": a schema change in this release, as every new field is. Its
   workflow and state are slice-003a2b's (its `purpose` workflow); here it's started with
   `ordered-not-started`'s update, as version 1's starts are. The same for a child of one.

7. **JSON Schema files** (the parent's 4): `packages/dalbo/schemas/facts/<type>.schema.json`, one a
   fact type, of a stored line: `type`, `id`, `author`, and the fact's fields, strict. Written by a
   package script; a test says which file differs and the script to run.

8. **The fences** (the parent's 9): `@evolu/*` only in `src/facts/evolu*.ts`, `relay.ts` renamed
   `evoluRelay.ts`; `node:*` in `src/facts` only in the Node stores. `src/facts/sqliteStore.ts` and
   the copy `facts migrate` makes are Node's; what compares versions isn't, and is written so by the
   store subslice, slice-003a2c.

9. **Facts with no slice.** 16 of the 24 have no `slice` field (`repo`, `agentAdded`, the runs, the sliks, the
   reviews, the candidates), and version 1's code takes it that every fact has one: the parity
   refusal (`storeAccess.ts`, `gapWords`) and `facts copy` (`factsCopy.ts`, `Held.slice`). Each
   names the fact by its slice where it has one, by its type and id where it doesn't, and never
   prints `undefined`. `ANY_FACT`, written out by hand, comes to hold every type, or doesn't
   compile.

10. **What reading 27 types costs.** The Evolu write looks for its ids in every fact type's table
    (`evoluWriter.ts`, `heldIds`), and `facts copy` lists every type: 3 queries an author become 27 (version 1's three and the 24).
    The write looks only in the tables of the types it's writing, since an id is a hash that covers
    the type. The rest is measured (Timings), and changed only if it shows.

11. **Until 003a2b:** `sliceUpdate.state` keeps version 1's list (the parent's 10a). `StateName`,
    `MoveName`, `WorkflowName` and `GuardName` come in here as brands; `dalbo/workflows.json` isn't
    read. A stored fact its schema refuses is said in words, as the parent's 5 has it, with its type
    and id.

12. **No dependency added or upgraded.**

## Implementation steps

cl-vk7's, in `implementation.md` on `slice-003a2a.implementation`, brought in when both parts are
reconciled.

## Validation

### 1. Automated

`pnpm check`: typecheck, lint, format, coverage at 100%, every package.

### 2. The scenarios

cl-rv1's, in `verification.md` on `slice-003a2a.verification`, written without reading the
implementation, and brought in with it.

Running them by hand is never required, and allowed (devalbo, 2026-12-10: "Never required,
allowed"), in a store of its own (`DALBO_STORE_DIR`), never the shared one.

## Timings

From dalbo's own timings (`DALBO_TIMINGS=1`), before and after, on a copy of the shared store:
`slice add` and `slices`, for the async id (4) and the 24 new tables (10); `facts copy` and `facts
migrate`; and `pnpm check` whole.

**Taken, 2026-12-14, at `210b995`** (cl-vk7), on a scratch pair the shared store's size, as its
export before this slice counts it (`a5e9d7879587-before-slice-003a2a.zip`: 36 `slice`, 41
`sliceUpdate`, 7 `sliceStarted`), not a copy of it, whose Evolu secrets aren't mine to handle: made
by `main`'s dalbo at `be723e5`, 36 slices added and 41 set, each with a state, an owner and a note,
by three authors, no relay; then rebuilt by this branch's dalbo for the after. The starts are left
out, as a start needs git. Three runs each, each on a fresh copy, the wall in ms, Node's start with
it; dalbo's own (`DALBO_TIMINGS`) beside. The pair, but where it says SQLite.

| Command                     | Before, `main` | After, this branch | dalbo's own, after against before                                            |
| --------------------------- | -------------- | ------------------ | ---------------------------------------------------------------------------- |
| `slice add`                 | 327, 330, 325  | 367, 359, 359      | 104 against 86: the slice kinds read for the next id, 3 tables in place of 1 |
| `slices`                    | 327, 320, 321  | 343, 340, 342      | 82 against 78                                                                |
| `slices`, SQLite            | 250, 244, 243  | 272, 272, 278      |                                                                              |
| `facts copy`                | 305, 312, 305  | 339, 341, 342      |                                                                              |
| `facts export`              | 312, 316, 332  | 503, 508, 514      | 247 against 72: every kind listed in each of three reads, 108 lists          |
| `facts import`              | 416, 420, 420  | 650, 624, 644      | 372 against 183: the same lists, at the check, as each of three authors      |
| `facts migrate`, first run  |                | 449, 376, 371      | every store read as version 1, two zips, the review                          |
| its second run, SQLite      |                | 305, 308, 311      |                                                                              |
| its second run, Evolu       |                | 739, 768, 751      | each author's database built                                                 |
| `pnpm check --force`, whole | 88 s, exit 0   | 154 s, exit 1      | integration 1m27 to 2m34, property 23 s to 47 s                              |

**What shows, and what's left as it is:** reading every kind where there were 3, as expected, in
`facts export` and `facts import`, about 200 ms each, most of the lists empty; the commands run every
day, `slice add` and `slices`, read the slice kinds alone and take 20 to 40 ms more. Not changed:
export and import are run at a release, and skipping a kind with no rows would need each kind
counted first, as dear. `pnpm check`'s growth is the new checks, not dalbo: `storeRebuildHeld` 68 s
(its kills), P3 42 s against the retired P2's 16 s, `storeRefusalsHeld` 13 s to 24 s (each trouble
made on a rebuilt pair). Its exit 1 was the six in `storeReviewHeld` still marked to fail, before
the merge at `4b10d5b` took them off. `main`'s was run in a worktree of cl-vk7's at `be723e5`,
`dalbo-mono-repo-vk7-main-timings`, for devalbo to remove.

## Verification record

One row per step: its commit, what was run, what came back.

| Step                        | Commit                                                                                                                                                                                               | Verified by                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | Came back                                                                                                                        |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| 1, brought together first   | `0a0f94f`, after the merge of the parent at `5f5b6eb`                                                                                                                                                | cl-vk7: `pnpm check`, exit 0, unit 603 passed and 1 expected fail, property 7 and 1, scenarios 267 passed, 31 expected fail, 152 skipped, integration 47 and 25, coverage 100%; each fence seen red once on a scratch file in `src` (`@evolu/*` in `commands/` and `facts/`, `node:*` in `facts/` and `facts/layout/`, and in an `evolu*.ts`; `createdAt` read in `commands/`), the files removed after; one scenario run in its renamed set                                                                                                                                          | the expected fails are cl-rv1's, waiting for this slice's code; the merge's own check, at `5f5b6eb`, the same but integration 46 |
| 2, purpose ids              | `274f836`                                                                                                                                                                                            | cl-vk7: `pnpm check`, exit 0, unit 608 passed and 1 expected fail, coverage 100%, the rest as step 1; red run first, the schema widened alone: `parentOf` took off a letter, `depthOf` counted 14 for `slice-003a1.verification`, `nextChildId` gave a number                                                                                                                                                                                                                                                                                                                         | as Design 6 names them, each a test                                                                                              |
| 3, the id and `keep`        | `5e8a0a9` (the id), `0c053c1` (`keep`)                                                                                                                                                               | cl-vk7: `pnpm check`, exit 0 at each; at `0c053c1` unit 628 passed and 1 expected fail, property 7 and 1, scenarios 267, 31, 152, integration 47 and 25, coverage 100%; the archive's four ids unchanged; RFC 8785's order seen red on the old sort (`a, B, é, z`); the contract's keep run on memory, SQLite, Evolu and the pair                                                                                                                                                                                                                                                     | the expected fails as before                                                                                                     |
| 4, the kinds                | `8d5b599` (brands), `33fe66f` (lists), `602e7eb` (the kinds), `3dbd789` (columns by kind), `7f34aa2` (checked at write), `ca82a2e` (the files), `61c17df` (the lists at write), and the README after | cl-vk7: `pnpm check`, exit 0 at each; at `61c17df` unit 773 passed and 1 expected fail, property 7 and 1, scenarios 267, 31, 152, integration 47 and 25, coverage 100%; the kinds' suite (V1, V2, V3) on memory, SQLite, Evolu and the pair; seen red: V2 on every store before the write check, V5 and the size with a bound loosened, V24 with a file changed by hand; drizzle-kit finds no change to version 1's migrations                                                                                                                                                        | dalbo still opens version 1; `VALUE_UNKNOWN` through a command is part 5's                                                       |
| 5, the switch               | `2853442` to `adfd849`, work in progress, and the plan after                                                                                                                                         | cl-vk7: `pnpm check --force` at `adfd849`, exit 1, at the property run: format, typecheck, lint, exclusions and unit coverage pass, unit 861 passed and 1 expected fail, coverage 100%; run apart, property 6 passed, 1 failed, 1 expected fail; scenarios 265 passed, 5 failed, 31 expected fail, 152 skipped; integration 41 passed, 8 failed, 23 expected fail; every failure a version-1 store brought up by today's dalbo, named in "What went differently"; the v1 fence seen red once in each override; V30's held test passing, its `it.fails` taken off                      | `pnpm check` passes again with part 7's rebuild; nothing relies on part 5's commits                                              |
| 6, purposes                 | `1596582`, and the plan after                                                                                                                                                                        | cl-vk7: unit 883 passed and 1 expected fail, coverage 100%; lint, typecheck and format pass; scenarios 295 passed, 5 failed, 1 expected fail, 152 skipped (the purpose scenarios' `@fails` off, 30 across the three sets); integration 41 passed, 8 failed, 23 expected fail; the failures part 5's, version-1 stores, left to part 7; property not run again, nothing it covers changed                                                                                                                                                                                              |
| 7, the migration            | `d0a8afc`, `e52b35a`, `c557de8`, `a4188a7`, and the plan after                                                                                                                                       | cl-vk7: `pnpm check --force` at `a4188a7`, exit 1, at integration alone: unit 947 passed and 1 expected fail, coverage 100%; property 7 passed (P3's `it.fails` off); scenarios 294 passed, 1 expected fail, 146 skipped; integration 56 passed, 1 expected fail, 6 failed, each "Expect test to fail" in `storeReviewHeld.test.ts` (V28, V29, V5b), cl-rv1's file on `slice-003a2a.verification`, not yet merged; format, lint and typecheck pass. G11 held by the unit tests, each move made to fail; V12 to V15 and V30, V31 passing through the real binary, their `it.fails` off | `pnpm check` passes once `slice-003a2a.verification` is merged and those six are `it` (msg 64 to cl-albo1)                       |
| 8, the timings and the docs | the merge of `slice-003a2a.verification` at `4b10d5b` (cl-rv1's, with part 7 in it, a fast-forward, cl-albo1's msg 216), `5fcd303` (the timings), and the docs after                                 | cl-vk7: `pnpm check --force` at `4b10d5b`, exit 0: unit 947 passed and 1 expected fail, coverage 100%; property 7 passed; scenarios 297 passed, 1 expected fail, 146 skipped; integration 63 passed, 1 expected fail; the six held checks of step 7's row unmarked by cl-rv1 there. After the docs: unit 947 and 1, coverage 100%, format, lint and typecheck pass. The timings as the Timings section has them                                                                                                                                                                       | the build done; nothing waiting on it but the reconciliation                                                                     |

## What went differently from the plan, and why

Filled in as the work goes: a requirement realized or a shortcoming discovered, why, and what was
learned. Never the plan rewritten.

- **Backlog item 81 holds its place by a line** (cl-vk7, step 1): the formatter renumbers a list so it runs on, and `main`'s 81 isn't on the parent yet, so this branch's two are 82 and 83 with a line between naming `main`'s 81 and `21fdd9f`; the merge that brings it replaces the line.
- **The relay's names split from the relay** (cl-vk7, step 1): `relay.ts` became `evoluRelay.ts`, as planned, but its address, folder and port are what the commands and the core name, so they went to `relayAddress.ts`, with nothing of Node's or Evolu's; `evoluRelay.ts` serves one.
- **Evolu's id behind a file of its own until part 3** (cl-vk7, step 1): `store.ts` imported `createIdFromString`, outside the fence; it calls `evoluIdOf` in `evoluIds.ts` until part 3 works the id out with Web Crypto.
- **Signing still works its ids out** (cl-vk7, step 3): the plan had it take them from the write's answer, in order; pairing a fact with an entry by its place gives a value that may be missing, a branch no test reaches, or a type through every store. It awaits `factId` as it called it before; looked at again in part 5, when the author goes into the id.
- **The tests name ids through `idOf`** (cl-vk7, step 3): Evolu's `createIdFromString`, at once, where `factId` is async; held equal to `factId` by a test, on text beyond ASCII too.
- **`KeptOf` is `{ id, author, fact }`** (cl-vk7, step 3), not the fields spread beside the id: a row's fact keeps its kind's type, with no cast.
- **Import no longer notices an id that isn't its row's content's** (cl-vk7, step 3): `keep` takes ids as given (Design 2), so such a zip exports as itself; its check still finds rows a store doesn't give back as the zip has them, tested with two rows out of export's order.
- **Every store now checks a fact at write** (cl-vk7, step 4): V2's test found none did; a fact went to the store as given, a stray field dropped, the memory store taking anything. `checkFacts` beside `checkKept`, in each store's write; version 1's writes pass it as before.
- **A repo's lists are opened with the store, beside its kinds** (cl-vk7, step 4): `lists` in `SqliteSchema` and `EvoluSchema`, not a separate argument; a field's list found by its brand; the pair passes `ValueUnknown` on as it is, not as a store's fault. Reading a repo's own file of them is still to come; until then, dalbo's defaults.
- **An enum's value in a CHECK takes capitals** (cl-vk7, step 4): `aboutKind` holds the kinds' names, `sliceAdded`; letters of either case can't end an SQL literal any more than lowercase.
- **The kinds' SQLite migration is a test fixture until part 5** (cl-vk7, step 4): the contract suite under the kinds needs their tables, and drizzle-kit writes migrations from named exports; `tests/helpers/kindTables.ts` has them, `tests/fixtures/kinds-migrations` the migration, made by `tests/fixtures/drizzle.kinds.config.ts`. Part 5 makes them dalbo's.
- **Two files in `src/facts`, not a folder** (cl-vk7, step 4): `fieldKinds.ts`, a field's kind read from its schema, which both stores and import use, and `enumLiteral.ts`, moved from `columns.ts` so `fieldKinds.ts` needn't import Drizzle; against code-style-rule-49's twelve, where the folder is over already.
- **The size check sums the maximums** (cl-vk7, step 4), three bytes a character as Evolu counts, rather than measuring through Evolu, whose patterns a longest value can't always meet; every kind under half Evolu's 640,000, the largest `slikWritten` near 193,000.
- **The formatter was run once over all of `packages/dalbo/tests`** (cl-vk7, step 4), against AGENTS.md's rule to name the folders; it changed only files of mine, this package having no fixtures built to fail.

- **A note goes on a set, never alone** (cl-vk7, step 5; **to be agreed with cl-albo1**): version 1 wrote a note by itself as a `sliceUpdate`; the kinds have no row for one, so `slice set --note` alone is refused, `NOTHING_TO_SET`, saying to give it with `--state` or `--owner`, and so is a note with the state the slice is in already. SET-02b says so now, and the scenario step that wrote a note alone in SQLite (COPY-03b, COPY-04, ALL-14e) sets an owner with it.
- **A schema says how its ids are worked out** (cl-vk7, step 5): `SqliteSchema` and `EvoluSchema` carry `idOf`, `factId` unless given, so version 1's stores in `src/facts/v1/stores.ts` keep their ids without the author (`versionOneIdOf`), as chosen 11 has it, through the same store code.
- **The guard against bringing version 1's rows up in place is on a schema that drops them** (cl-vk7, step 5): `VersionOneRowsHeld` refused version 1's own bring-ups too, as every schema ran it; it runs where the schema has no `slice` table.
- **The fakes know version 1 as theirs** (cl-vk7, step 5): `configOf` takes the version, version 1's newest unless given, and `VERSION_2` is the real dalbo's, for the tests of the real binary.
- **`init` finishes when the store refuses its name** (cl-vk7, step 5): a store not brought up refuses every write, so `init` says the name isn't written, why, and to run it again once the store takes writes, rather than failing after its config is written.
- **`facts export` read only text** (cl-vk7, step 5): a cell had to be text or null and the rows were ordered by `at`; the kinds have numbers and yes or no, and `atTime`. Both taken, and the round trip (done-when 2) now generates rows of any of the 36 kinds beside the slice kinds.
- **Evolu's size refusal is met through version 1's schema** (cl-vk7, step 5): every kind's text has a maximum, so no row of the 36 reaches 640,000 bytes; version 1's note has none, and the test writes one there.
- **More than one test file imports `v1/`** (cl-vk7, step 5): chosen 11 named one helper; the tests of version 1's stores (`v1.test.ts`, `versionOne.ts`, `olderStores.ts`, `heldStores.ts`, `evoluAuthor.ts`, `invented.ts`, `v1Facts.ts`) do too. The lint fences `src` alone, every override, the Evolu Node stores' included; seen red once each on scratch files in `src/facts`, `src/commands` and an `evolu*.ts`, and on `evoluRelay.ts` itself, put back after.
- **"One fact under two authors" can't be written now** (cl-vk7, step 5): the author is in the id, so ALL-14f's step keeps one id under two authors, as only kept rows can be.
- **The kinds' test migration removed** (cl-vk7, step 5): with `FACTS` the kinds, their tests run on `DALBO_SQLITE` and `DALBO_EVOLU`; `tests/fixtures/kinds-migrations`, its config and `kindTables.ts` are gone.
- **What fails until part 7** (cl-vk7, step 5): every test that brings a version-1 store up with today's dalbo, as `facts migrate` refuses to bring version 1's rows up in place until it rebuilds: integration 8 (`migrate.test.ts` 2, `storeMigrateHeld.test.ts` 4, `storeRefusalsHeld.test.ts` 2), property 1 (`migrateKeepsFacts`), scenarios INIT-02 in each set and two of `facts-migrate` on the pair. `pnpm check` doesn't pass at part 5's commits, which nothing relies on.
- **A purpose subslice's branch there already is its own** (cl-vk7, step 6; **to be agreed with cl-albo1**): its branch is its id, with no `--short` to name another, so `slice start` switches to it (`git switch`) rather than refuse `BRANCH_EXISTS`, as a subslice's start does; the start's facts are written as for any.
- **A purpose start writes `planned` too** (cl-vk7, step 6; **a note for cl-rv1**): every start of a slice with no state writes a `sliceStateSet` of `planned`, and a purpose subslice's does as well; START-33's expected lines, `@e2e`, have no line for it.
- **Only the purpose subslice itself starts with no plan** (cl-vk7, step 6): `slice-001.verification.a` has a purpose by its id too, but is a slice of its own, under the purpose's work, and starts with a plan as any subslice does, on its parent's branch (`purposeSubsliceOf`).
- **`slice add` given no name is dalbo's refusal, not the parser's** (cl-vk7, step 6): `--name` is optional now, for a purpose subslice, so one with no purpose given none is refused `VALUE_INVALID`, saying `--name` is needed, without the usage. `slice start` given neither a plan's file nor a title keeps the parser's words and the usage, as START-25 has them (devalbo, 2026-12-11: "go with A, the parser's default").
- **What every start shares moved to `sliceStarting.ts`** (cl-vk7, step 6): whether a slice can start, the commit it starts on, and the rows written, for `sliceStart.ts` and the new `slicePurpose.ts`, as `sliceStart.ts` was over 300 lines; and what the slice commands print to `src/cli/slicePrint.ts`, for the same reason in `sliceCli.ts`.
- **The catalog was behind** (cl-vk7, step 6): `docs/guide/commands.md` on `records` still listed `slice add --plan`, taken out at step 1; put right with `--purpose`, as "on slice-003a2a's branch", for devalbo to commit on `records`.

- **A new refusal, `MIGRATE_ROW_INVALID`** (cl-vk7, step 7): chosen 5's table has none for a version-1 row the kinds can't hold; the first run refuses it, naming the row, its kind and why, and writes no review, since nothing can be rebuilt from it.
- **Three files beside `migrate.ts`, not in it** (cl-vk7, step 7): `reviewing.ts` (the first run), `rebuilding.ts` (the second), `rebuildRefusals.ts` and `rebuildZips.ts`; `migrate.ts` routes between them and the in-place way, under 300 lines each.
- **Version 1's read for a rebuild lives in `src/facts/migrating/readOld.ts`** (cl-vk7, step 7), not `v1/`: it reads a copy of the store, the WAL with it, in a folder of its own, so it's a store's Node code, fenced from `@evolu/*` alone by an override of its own.
- **`steps.json` holds each store's aside** (cl-vk7, step 7): `rebuilt` lists `{ store, aside }`, and `moving` the one between its moves, so a second run after a stop finds the old store by name, not by the newest backup.
- **The first run starts the rebuild only when every store is to be rebuilt, or one is already** (cl-vk7, step 7): a store a migration only adds to is still brought up in place, a store a run, as on `main`; each store's judged apart, so a lost one is said as `STORE_MISSING`, not read.
- **The older checks of the in-place way on version 1 retired** (cl-vk7, step 7, cl-rv1's msg 61): `tests/integration/migrate.test.ts`, `storeMigrateHeld.test.ts`, P2 (`migrateKeepsFacts`), MIGRATE-03, MIGRATE-06, the "Backups kept" rule with MIGRATE-07, ALL-22 and its three steps; each held now by V12 to V15, P3 or the unit tests of the two runs.
- **`storeRefusalsHeld`'s troubles are made on a rebuilt pair** (cl-vk7, step 7, M5): a version-1 store is refused as older before any trouble can be seen; and "no backups" became the backups folder the same before and after, since a rebuilt store has its old one there.
- **A value over its maximum is said by its length** (cl-vk7, step 7, V5b): Zod's words repeated the value whole, against Design 3; now `--name is 100,000 characters, and the most is 500`, without the parser's colon.
- **INIT-02 rebuilds its store** (cl-vk7, step 7): `slices` is refused as older after `init`, then the two runs, then each author's slice read; a new step, "the store is rebuilt by facts migrate's two runs".
- **A timing test flaked once** (cl-vk7, step 7): `migrations.test.ts`, "reads beside a process that writes, checkpoints…", failed once under the whole coverage run, then passed three times alone and in the next whole run. Not changed; noted for if it comes back.
- **`import.test.ts`'s zip of every kind is written at the real dalbo's version** (cl-vk7, step 7): the fake's export says version 1, which `IMPORT_OLDER` now refuses.

- **cl-rp1's finding 5 on slice-003a2d tested on the real binary** (cl-vk7, step 1): a zip of every kind, from two authors, imported into Evolu and exported again; compared file by file, the manifest apart, since the fake's repo has an id and a test's folder none.

## Closeout

Written by cl-vk7, 2026-12-14, for slice-003a2's release (cl-rp1's 2 on its whole review; cl-albo1 msg 246,
cl-ops1 msg 65). Landed on its parent; not yet on `main`.

- **Done when:** all 13 ticked above, each naming its proof; the rehearsal's last half, the day's review table read,
  ticked once the release ran (cl-ops1 msg 73).
- **The branch:** `slice-003a2a-facts`, from `c91c47e` with its plan `01d452b`; the parent merged in at `5f5b6eb`; the
  build, steps 1 to 8, `0a0f94f` to `506b38f` (the Verification record); cl-rv1's verification merged at `4b10d5b`;
  reconciled by cl-albo1 at `8e269d8`, the head handed off.
- **The final check:** `pnpm check --force` at `8e269d8`, exit 0: unit 947 passed and 1 expected fail, coverage
  100%; property 8; integration 66 and 1 expected fail; scenarios 297, 1 expected fail, 149 skipped; brands 55,
  vitest-preset 16; format clean. The same at the candidate.
- **The validation:** E1 and H1 by hand (cl-rv1's sign-off); no `@e2e` scenario run, slice-002e's.
- **Changes from the plan:** in "What went differently from the plan, and why": the in-place migration's checks
  retired for the two runs, a value over its maximum refused by its length, and the rest there.
- **The merge and the landing:** onto `slice-003a2-format-release` as `0c28396` (`d86e797` merged `--no-ff` with
  `8e269d8`), by devalbo's `land-ops1-13`, about 04:37 UTC; pushed. Set `landed-on-parent` (fact `ovmgvdwp`) just
  before the land, an exception in `landing.md`. Its facts: set `building`, owner cl-vk7 (fact `jquALdas`), then
  `landed-on-parent` (`ovmgvdwp`); the rest in `landing.md`, on `records`.
- **The docs:** the README, AGENTS.md's schema command, `slice-lifecycle.md`'s purpose subslices (`018787d`); the
  catalog's lines for `facts migrate`, `IMPORT_OLDER`, `slice set --note` alone and a purpose branch there already, on
  `records`, read against `dalbo help` at the sign-off.
- **What's left:** the release into `main` with slice-003a2, devalbo's "The release" 1 to 6, the schemas read
  against `schema-review.md` before the shared store's migration. The three expected fails are other slices'
  (slice-003a3's two, backlog item 54's ALL-09c).

## Retro

Written at the closeout, by cl-vk7:

- **Went well:** the kinds' contract suite over every store caught each store's own gaps early; the two-run
  migration, once reconciled, rehearsed clean on a copy of the shared store.
- **Didn't:** part 5 switched dalbo to version 2 before part 7 could rebuild a version-1 store, so several
  commits failed `pnpm check` in between (step 5's row).
- **Next time:** order a switch after what keeps the old data working, so every step's head passes.

## Review

The reviewers' reports, their answers, the last round, and the maintainer's answer to each finding
(a fix, an amendment or a follow-up subslice), verbatim and dated, as
[the reviewers' briefs](../review-briefs.md) have them. A slice not reviewed on its own says so
here, and where its work was reviewed (with its parent, say).

## The story so far

Dated entries; resume from the last.

- **2026-12-13:** Drafted by cl-albo1 from slice-003a2's plan, formats.md and the code at
  slice-003a1's `1e643a5`. Found while drafting: 12 of the new facts have no slice, which the parity
  refusal and `facts copy` take every fact to have (9); three functions wrong on a purpose id (6).
- **2026-12-13:** The store's config, its version and `dalbo facts migrate` split out, built first:
  devalbo, "yes, split it, store part first" (`slices/slice-003a2/store-plan-draft.md` on `records`).
- **2026-12-13:** Found while drafting slice-003a2b: `slice_update`'s CHECK refuses every new state,
  so this migration makes that table again (2, 5); devalbo: "it's OK to use old data to rebuild so
  facts are equivalent".
- **2026-12-13:** slice-003a2c's design approved. cl-rp1's review of this one (`reviews/design/by-cl-rp1.md`,
  msgs 25 and 26, on `8ec8d18`): approved, once 1 and 2 are written in, no other look needed. All six
  taken: `planAuthor` (1, devalbo's word), every store parsing what it writes (2), the state test as
  SQL (3), formats.md's "a subslice too" amended for purpose subslices (4), bounds well above their
  floors (5), `SliceId`'s maximum (6). It ran the `slice_update` migration: rows the same.
- **2026-12-13:** devalbo's interview on it, by cl-albo1: all 18 kept; a machine's chosen name; a long
  value refused with its numbers; a purpose subslice named from its parent.
- **2026-12-13:** **Approved** by devalbo ("yes").
- **2026-12-13:** A purpose subslice is started by `slice start`, with no plan (devalbo: "yes"), in
  place of the refusal; `sliceStarted.plan` and `planBlob` nullable for it.
- **2026-12-13:** **Approved** by devalbo; started by devalbo onto `slice-003a2-format-release` at
  `f9550a0`, this plan at `cd5f4be`. formats.md's amendments of the day (`planAuthor`, a run's machine,
  out of `dropped`) are on slice-003a2c's branch, and reach this one when slice-003a2c lands on
  slice-003a2 and this branch merges its parent.
- **2026-12-13:** Amended by devalbo ("yes"): slice-012's three message facts join this release, 21
  new facts in all.
- **2026-12-13:** Amended by devalbo ("yes, approve the new facts and the renames"): `workDone` and
  `workAccepted` join, 23 new facts in all, and the four facts of handing off and reviewing are named for the
  merge they're about. formats.md says each.
- **2026-12-13:** For the fences, from cl-vk7's msg 47: `commands/store/migrate.ts` imports `EvoluBringUpFailed` from
  `facts/layout/bringUp.ts`, which loads Node and the stores; the class wants a file of its own first.
- **2026-12-13:** The data schemas to be reviewed with devalbo before the build, and before the migration (devalbo, 2026-12-13: "we should review data schemas as part of pre-migration review").
- **2026-12-13:** The schema review's first answers, by devalbo, in formats.md: `commit` for a fact's one commit,
  `noCheck` saying why `check` is null, `mergeFindingSettled` for a finding fixed, riding or moved. A test each that
  exactly one of `check` and `noCheck` is set, and that `commit` and `movedTo` go with `how`.
- **2026-12-13:** The schema review's next five, by devalbo ("and i agree with those 5 things; integrate them"): `decision`
  out, `repo` in, `planPart.doc` and `DocLocation`, `workDone` of the slice itself, no dalbo version in a fact. Still 23 new.
- **2026-12-13:** `mergeFinding` joins (devalbo, 2026-12-13: "shouldn't mergeReviewed have a link table to findings rather than a raw number?"), a fact a finding; 24 new facts.
- **2026-12-13:** Findings made general (devalbo, 2026-12-13: "findings would ideally be linked to a row in a table for a given type, because it's impacting a work in progress"): `finding` and `findingSettled` in place of
  `mergeFinding` and `mergeFindingSettled`, each finding about a row of work, its type said. A test that `about` is a row of
  `aboutType`, refused otherwise. Still 24 new.
- **2026-12-13:** `mergeReviewed` gains `doc` and `blob` (devalbo, 2026-12-13: "yes to mergeReviewed gain doc and blob"); a test that both are set or neither.
- **2026-12-13:** `findingSettled` gains `duplicatesFinding`, and `how` `duplicate` and `dropped` (devalbo, 2026-12-13: "part of good discipline/maintenance becomes to review/curate/clean up findings"; then "use duplicatesFinding instead of sameAs"). A test for each `how`: its own
  field set, the others null, `why` set when dropped.
- **2026-12-13:** The redesigned data approved by devalbo ("yes"): 36 kinds of row, `docs/guide/data/` on `records`, its migration `slices/slice-003a2a/migration.md`; export and import first, a subslice.
- **2026-12-13:** Done when brought to the redesign (cl-rv1's sweep, msg 46); this slice does the steps between export and import, run by `facts migrate` (devalbo, "yes").
- **2026-12-13:** The implementation plan (`5e2d515`) and the verification (`e9cfb70`) brought together on `slice-003a2a.reconciliation`, the verification first: 5 mismatches and 8 gaps, sent back to both (`reconciliation.md`).
- **2026-12-14:** Settled in two rounds, every row (`reconciliation.md`).
- **2026-12-14:** Each plan approved by the other's author; the reconciliation merged in. A purpose subslice whose parent isn't started is refused, naming `slice start <parent>` (clarifies Design 6); a store behind version 1's last migration is rebuilt like any (clarifies Design 5).
- **2026-12-14:** The parent merged in at `5f5b6eb` (slice-003a2d landed on it), this branch's backlog 80 and 81 made 82 and 83 (cl-ops1 msg 57). Step 1 built by cl-vk7, `0a0f94f`: the scenario sets named for their stores, Design 6's dot, the fences, and cl-rp1's 2 to 5 on slice-003a2d.
- **2026-12-14:** Step 2 built by cl-vk7, `274f836`: purpose ids, on version 1's kinds; `purposeOf` and `purposeChild` for step 6.
- **2026-12-14:** Step 3 built by cl-vk7, `5e8a0a9` and `0c053c1`: a fact's id by Web Crypto, async, RFC 8785's order; `keep` in the contract and every store; import and copy keep rows with their ids and authors.
- **2026-12-14:** Step 4 built by cl-vk7, `8d5b599` to `61c17df`: the 36 kinds, their brands and lists, whole numbers and yes or no in both stores, every store checking a write by its kind and the repo's lists, a JSON Schema a kind and the labels dalbo ships with their blob; dalbo still opens version 1.
- **2026-12-14:** Step 5 built by cl-vk7, `2853442` to `adfd849`: `FACTS` the kinds, the author in a fact's id, version 1 kept to read in `src/facts/v1/`; what fails until part 7 is in "What went differently".
- **2026-12-14:** Step 6 built by cl-vk7, `1596582`: `slice add --purpose`, its name from its parent's when not given; `slice start` on a purpose subslice, with no plan, its branch its id, from its parent's; the purpose scenarios' `@fails` taken off.
- **2026-12-14:** Step 7 built by cl-vk7, `d0a8afc` to `a4188a7`: `facts migrate`'s two runs, the review and the rebuild, each refusal and each stop, `IMPORT_OLDER`; the older checks of the in-place way retired (cl-rv1's msg 61).
- **2026-12-14:** cl-rv1's verification merged in at `4b10d5b`, its held checks unmarked there; `pnpm check --force` exit 0.
- **2026-12-14:** Step 8 by cl-vk7: the timings (`5fcd303`) and the docs (`018787d`). The build is done.
- **2026-12-14:** Reconciled by cl-albo1 at `8e269d8`; signed off by cl-rv1 there; handed off, and landed on
  `slice-003a2-format-release` as `0c28396` (`landing.md`).
- **2026-12-14:** Done when ticked and the closeout written by cl-vk7, for slice-003a2's whole review (cl-rp1's 2).
- **2026-12-14:** Released into `main` with slice-003a2 (`be25bc9`); the shared store migrated to version 2, the day's
  review table read by devalbo and cl-rv1 first; the rehearsal's line ticked.
