# slice-003a1: each store on its own, a feature set per store, all or none

Branch `slice-003a1-own-stores`. Onto slice-003a's branch. Designed by cl-albo1; built by cl-vk7, signing as `cl-vk7`; verified by cl-rv1; the plan reviewed by cl-rp1. Decided by devalbo.

Affects: `packages/dalbo`: facts (the store contract, Evolu's write: `evoluStore.ts`'s `writerOver`,
`waitFor.ts`), commands (`signing.ts`: `writeAll`, `writeTo`, the partly-written refusal; `slice
start`'s re-run), tests (the contract suite, `tests/helpers/factStoreContract.ts`; the features'
world; the per-store sets); `docs/dalbo/features/`.

This document is the story of the branch: why it was made, what was decided, how the work went,
and how it ended, landed or stopped. The plan proper (design and contracts, implementation,
validation) is approved before work starts; once it has, it changes only by amendments agreed with
devalbo, and what goes otherwise is assessed in "What went differently from the plan, and why"
(docs/AGENT_CONDUCT.md §13).

**State: built by cl-vk7, signed off by cl-rv1 at `4008083`, 2026-12-13: handed off to land on
`slice-003a-format-release`** (the Closeout). The plan approved 2026-12-12: the design approved by devalbo through
the fresh reader's interview ("Approve once written in"); the implementation
(`slices/slice-003a1/implementation.md`, cl-vk7) and the verification
(`slices/slice-003a1/verification.md`, cl-rv1) written apart from it, reconciled by cl-albo1
(`slices/slice-003a1/reconciliation.md` on `records`), and each approved by the other's author:
the verification by cl-vk7 at `516e41a`, the implementation by cl-rv1 at `6506cd2`
(`docs/guide/processes/planning.md`, 3.3). Merged at `00a30f1`, the verification first.
`formats.md`, which it builds on, approved by devalbo on 2026-12-12 at `bfeee85` ("i approve
formats.md").

## Why this slice

Every command's scenarios run once today, through the pair, so a failure doesn't say which store
it was in; and a command that writes several facts can be refused partway, keeping its earlier
facts, where "run it again" can't finish it (cl-vk7's finding on slice-002a2). slice-003a's first
subslice (devalbo, 2026-12-11: "3a, 1st part is fine"): each store tested on its own, and every store
held to a command's facts written all or none, before the format release (003a2) changes the
stores and the JSON store (003a3) joins them. Designed in slice-002's `formats.md`, "slice-003a's
first subslice, 003a1: each store on its own".

## Interview

Every answer that decides this slice, a row each, quoted in the maintainer's words and dated.
Answers carried from earlier plans are rows too, with their dates; several interviews are rows
with different dates. Whether the slice should be split, and how, is always asked.

| When       | Asked                                                                                  | Answered, in their words                                                                                                                                                                                                                                                                                                      | Leads to                                                                                                                                                     |
| ---------- | -------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 2026-12-11 | Where per-store test sets, the default store and the all-or-none test go               | "3a, 1st part is fine"; "we should probably have 3 sets/scenario outliesn, 1 per store"                                                                                                                                                                                                                                       | this slice                                                                                                                                                   |
| 2026-12-12 | The default store, the pair today, SQLite in formats.md                                | "Pair until 003a3"                                                                                                                                                                                                                                                                                                            | the default stays the pair; what comes after, 003a3's plan to say (the row below)                                                                            |
| 2026-12-12 | Which sets the scenarios run in                                                        | "sqlite, evolu, parity"                                                                                                                                                                                                                                                                                                       | every scenario under SQLite alone and Evolu alone; the pair's own (`STORE_PARITY`, `facts copy`) under parity; the JSON store's set joins in 003a3           |
| 2026-12-12 | How strict for Evolu alone                                                             | "All or none if it can"                                                                                                                                                                                                                                                                                                       | if Evolu's batch is one local transaction, Evolu alone is all or none like SQLite; if not, completable like the pair. The nth-write refusal decides it       |
| 2026-12-12 | Done when                                                                              | "Yes, those four"                                                                                                                                                                                                                                                                                                             | the four criteria below                                                                                                                                      |
| 2026-12-12 | Each set run apart, and coverage                                                       | "all updates and reads should be going through a single interface so that command/app logic stays consistent and this can be 100% unit tested and must be; store implementations should also be 100% covered, but yes, having each under its own project so different implementations can be evolved differently makes sense" | Design 1: a project a set; command logic through `FactStore` alone, 100% unit covered; each store 100% covered                                               |
| 2026-12-12 | Default in here, or in a new repo (devalbo asked: "what do we mean by default store?") | "Pair now; 003a3 decides"                                                                                                                                                                                                                                                                                                     | Design 2: unset `DALBO_STORE` opens the pair until 003a3; all three in parity and the JSON store the record move to 003a3's plan                             |
| 2026-12-12 | SQLite isn't all or none under `exclusive`: when to fix it                             | "something along the lines of 3... i think i was discussing this with another clanker, but it should get resolved ASAP"; then "003a1's first step"                                                                                                                                                                            | Design 3: SQLite all or none under the lock, the slice's first step, tested through `exclusive`; first found by cl-vk7 (msg 14, slice-002a2)                 |
| 2026-12-12 | Evolu's check before its first upsert                                                  | "getMutationSize now, bounds in 003a2"                                                                                                                                                                                                                                                                                        | Design 3: `getMutationSize` now; bounded schemas with 003a2, since a bound changes what parses                                                               |
| 2026-12-12 | The pair exempt from the optimistic reader                                             | "Agree, dormant till 003a3"                                                                                                                                                                                                                                                                                                   | Design 3: exempt; the rule has no user until 003a3                                                                                                           |
| 2026-12-12 | `partRefusal`, with one write a store                                                  | "Drop partRefusal"                                                                                                                                                                                                                                                                                                            | Design 3: `writeAll` calls `writeTo` once; `partRefusal` goes                                                                                                |
| 2026-12-12 | Testing item 56 in each set                                                            | "By set, with existing steps"                                                                                                                                                                                                                                                                                                 | Design 4: the read-only steps in every set; nth-fact failures in the contract suite, by fault hooks                                                          |
| 2026-12-12 | The re-run's match                                                                     | "Agree, match author too"                                                                                                                                                                                                                                                                                                     | Design 5: the held start is the re-run's own only if the same author wrote it                                                                                |
| 2026-12-12 | What "one batch" means for the plan                                                    | "ideally, facts will be collected/written in logical groupings so that there aren't many non-batch/transaction sets of facts... in fact, maybe that non-atomicity is a design smell"; then "Principle; look again"                                                                                                            | Design 3: a command's facts one logical group, one batch; a store that can't give all or none a design smell; the fresh reader looked again (the rows below) |
| 2026-12-12 | The pair made all or none                                                              | "Adopt it"                                                                                                                                                                                                                                                                                                                    | Design 3: SQLite's write held open until Evolu stores, undone if Evolu refuses; still completable for a failed commit after                                  |
| 2026-12-12 | A failed plan write finished by a re-run                                               | "Yes, re-run finishes it"                                                                                                                                                                                                                                                                                                     | Design 5: the re-run finishes a `PLAN_WRITE_FAILED` start, a scenario in each set                                                                            |
| 2026-12-12 | `facts copy`, not atomic                                                               | "Note it, no change"                                                                                                                                                                                                                                                                                                          | Design 3: a copy is completable by nature                                                                                                                    |
| 2026-12-12 | The design, approved?                                                                  | "Approve once written in"                                                                                                                                                                                                                                                                                                     | the State line; no other look                                                                                                                                |

## Goal

`pnpm check` runs every command's scenarios in each store's set, and a failure names the store.
Every store passes one contract: a command's facts are all written or none, or, where a store
can't, what's missing is said and a re-run or `facts copy` finishes it. A command refused partway
can be finished. The default store stays the pair.

## Done when

When the slice is done, as checkable criteria, each naming its proof: a contract entry (as
START-17), a validation step, or a test (devalbo, 2026-12-07: "one of hte most critical things
about a slice is to be able to define when it's done... or a defined subset of it, if you're
discovering it as you're working it"). A slice discovered as it's built names this round's subset,
"done for this round when …", and what turns up beyond it is a follow-up slice. Changing the list
is an amendment. The closeout ticks each against its proof; one unticked is finished, or moves to
a named follow-up slice.

- [x] Each store's set its own project, a failure naming its store, each asserting the store kind it opened; command and app logic, reading and writing through `FactStore` alone, 100% covered by unit tests, and each store implementation 100% covered (Design 1). **Holds:** `features-sqlite`, `features-evolu` and `features-parity` (`vitest.config.ts`), a failure named by its project (V1) and each checking the store it opened after every scenario (V3); no store implementation called from `src/commands` or `src/cli` (V4); the `unit` project alone, run at `4008083`, covers 100% (1,483 statements, 671 branches), the stores included.
- [x] SQLite all or none under `exclusive`: a contract test that writes a command's facts through `exclusive`, a fact refused partway, then lists none of them (Design 3, the first step). **Holds:** `sqliteStore.test.ts`, "keeps none of a write refused partway under exclusive" (V5), and the contract's batches case under `exclusive`.
- [x] A contract every store passes, `batches` declared and held: SQLite, Evolu alone, the in-memory store and the pair all or none for a command's facts, the pair completable only for a failed commit after Evolu stored, which `facts copy` finishes; through fault hooks each store gives, in `tests/helpers/factStoreContract.ts` (Design 3, 4). **Holds:** the contract run for memory, SQLite, Evolu and the pair, each store's `batches` checked (V6, V8, V11); the pair's failed COMMIT, then `copyFacts` (`devParityStore.test.ts`, V10).
- [x] Backlog item 56 closed: in each set, a store made read-only, `slice start` refused with nothing written; made writable, run again, it finishes (Design 4, the Gherkin guide's rule 11). **Amended at 3.2** (devalbo, 2026-12-12, D1: "yes"; D2: "@fails, ticked elsewhere"): the scenario written `@e2e`, as every `slice start` scenario that asks git is, run by `pnpm check` once slice-002e lands; its cases unit tests now, in each store kind; run by hand once in each set by cl-rv1 (V19). Ticked for Evolu and the pair; the SQLite set's scenario `@fails`, naming backlog item 54, and its case moved to item 54. **Holds as amended:** `sliceStartRerun.test.ts` in each store kind (V12); START-31a and START-31b run by hand by cl-rv1 in each set (V19): whole in Evolu's and the pair's, START-31a in SQLite's. START-31b in SQLite's crashes, `@fails-sqlite`, with backlog item 54.
- [x] A `PLAN_WRITE_FAILED` start finished by a re-run: a scenario in each set (Design 5). **Amended at 3.2** (D1, as above): `@e2e`, its cases unit tests now, run by hand once in each set. And (D3: "Refused as now"): the same start by the same author, with its facts whole and its plan file in place, is refused `SLICE_STARTED`; only a start with a fact or its plan file missing is finished. **Holds as amended:** `sliceStartRerun.test.ts` (V13, V14, B6), and START-32 run by hand by cl-rv1 in all three sets (V19); a whole start refused `SLICE_STARTED` (START-11).
- [x] The default stays the pair: unset `DALBO_STORE` opens the pair, a test. **Holds:** ALL-19, `storeChoice.test.ts` and `bin.test.ts`.
- [x] cl-rv1 approves: the Review section. **Holds:** at `4008083`, round 3.

## Design and contracts

What's settled; cl-vk7 designs the rest with its implementation steps. Amended 2026-12-12 with
cl-rp1's rounds 1 to 3 (msgs 10, 13, 14), then with devalbo's interview through the fresh reader
(its msg 1; the Interview's rows).

1. **The sets, a project each.** The features run once per `DALBO_STORE`, `sqlite`, `evolu`,
   `parity`, each set its own project, so a failure says the store and each store's
   implementation can be evolved apart (devalbo, 2026-12-12: "having each under its own project
   so different implementations can be evolved differently makes sense"). A scenario about the pair
   (`STORE_PARITY`, `facts copy`) is tagged and runs in parity alone. **Each set asserts the store
   kind it opened** (cl-rp1's 5a): a runner that set `DALBO_STORE` wrong would run the pair three
   times and pass three times, silently. **Coverage** (devalbo: "all updates and reads should be
   going through a single interface so that command/app logic stays consistent and this can be
   100% unit tested and must be; store implementations should also be 100% covered"): command and
   app logic reads and writes through `FactStore` alone, and is 100% covered by unit tests; each
   store implementation is 100% covered too.

   **Clarified, 2026-12-12** (the reconciliation's M1, settled in round 1): "through `FactStore`
   alone" is about calls. Commands and the CLI call no store implementation; they may import the
   stores' error classes, to say a refusal in words (`StoreWriteError`, `StoreParityError`), an error
   a store throws being the store speaking through the interface.

2. **The default.** Unset `DALBO_STORE` opens the pair (`storeKindOf`) until 003a3 (devalbo: "Pair
   now; 003a3 decides"); formats.md's "SQLite the default" is superseded. What comes after, all
   three in parity and the JSON store the system of record (formats.md 21, as amended), is 003a3's
   plan to say.
3. **All or none: a command's facts, one batch** (devalbo, 2026-12-12: "ideally, facts will be
   collected/written in logical groupings so that there aren't many non-batch/transaction sets of
   facts... in fact, maybe that non-atomicity is a design smell"). A command's facts are one
   logical group, written as one batch, and **a store that can't give all or none is a design
   smell**. The cause of item 56 is in the command (cl-rp1's 1): `writeAll` (`signing.ts`) writes
   each fact by its own `store.write([fact])`. So `writeAll` calls `writeTo` once, with all a
   command's facts, and **`partRefusal` goes** (devalbo: "Drop partRefusal"): with one write a
   store, there's no "written: …; not written: …" left to say.
   **A batch asked as a transaction; each store decides how it honors it** (devalbo, 2026-12-12:
   "we might have to offer to be able to do things as batches we'd like transactions for, but it's
   up to store to decide how to honor them"). `write(facts)` asks "these together, all or none if
   you can"; the store honors it its own way, **all or none** or **completable** (what's missing
   said, so a re-run or `facts copy` finishes it). **Which it gives is a property of the store,
   declared once** (cl-rp1's C): a field on `FactStore`, `batches: "all-or-none" | "completable"`,
   not an answer per write, so the contract suite holds each store to one.
   - **SQLite: all or none under the lock, the slice's first step** (found by the fresh reader;
     first seen by cl-vk7, msg 14 on slice-002a2, which became item 56; devalbo: "it should get
     resolved ASAP"). Every command writes inside `store.exclusive` (`signing.ts:164`); under it,
     SQLite's `write` has no transaction of its own (`sqliteStore.ts:106`), and a refused write
     comes back as a failed result, not a throw, so `exclusive` COMMITs (`sqliteStore.ts:117`) and
     the facts before the refused one stay. Fixed first, ahead of the rest, with a contract test
     that writes through `exclusive`; how (a savepoint for each write under the lock, say) is
     cl-vk7's to design.
   - **Evolu alone: all or none, once nothing can throw partway** (Evolu 8.30.0's docs and source,
     `slices/slice-003a1/notes.md` on `records`; cl-rp1's msg 12). Documented: "An Evolu instance
     stores its mutations in batches, each in one transaction. … When one mutation cannot be
     stored, none of its batch is", and every mutation's `onError` runs, so `settlesBatch` hears it.
     What isn't all or none is a throw at the call: a change Evolu refuses before batching (over
     `maxMutationSize`, or not a `SqliteValue`) throws at its `upsert`, and the upserts before it
     are stored. So `writerOver` checks every fact with `evolu.getMutationSize` against
     `maxMutationSize` first, then upserts them all in one synchronous block, nothing between them
     that sends the batch early (devalbo: "getMutationSize now, bounds in 003a2"). Bounding the zod
     schemas, as Evolu advises, waits for 003a2's format release: a bound changes what parses, and
     a stored fact longer than it would no longer read back. Not Evolu's `DbChange.is`, which means
     building the change as Evolu does inside.
   - **The pair: all or none, held open** (the fresh reader's re-evaluation; devalbo: "Adopt it").
     Once SQLite is all or none under the lock, the pair holds SQLite's write open until Evolu's
     has stored, and undoes it if Evolu refuses. Every command already holds SQLite's lock through
     Evolu's write, its sync wait included (`signing.ts:164`, `devParityStore.ts:108`), so it costs
     no time. It still declares `batches: "completable"`, for the one gap left: SQLite's final
     commit failing after Evolu stored (a full disk, say), which `facts copy` finishes. How the hold
     is made is cl-vk7's to design.
   - **The in-memory store** (most unit tests' store): all or none, held by the same contract.
   - **`facts copy`: completable by nature** (devalbo: "Note it, no change"). It writes SQLite
     author by author, then Evolu (`factsCopy.ts:136–137`), so it isn't atomic, but copying again
     finishes whatever it missed.
   - **Readers who didn't write it: optimistic** (devalbo, 2026-12-12: "readers who didn't do the
     writing should be OK with operating on partial information, with the understanding they might
     have to update once the message is complete... i.e. optimistic execution"). Evolu's docs:
     "Other devices receive a batch as separate changes, one per mutation, possibly over several
     syncs, so their queries can show part of a batch until the rest arrives." All or none is the
     writer's store's promise; another author reading through the relay acts on what has arrived
     and updates when the rest does, so no command refuses for a fact that may still be on its way.
     **And judges what it reads** (devalbo: "readers should "use their judgement" about partial
     facts and risk of being wrong or untrustworthiness of fact source"): an undoable step goes
     ahead, a lasting one (an approval, a landing) waits for the rest or says what's missing.
     **The principle is this slice's; the work isn't** (cl-rp1's D): its sets are each one author,
     so nothing here can check it. How a reader tells a command's facts are whole is 003a2's
     question (`slices/slice-003a/notes.md` on `records`); the rest is backlog item 72. **The pair
     is exempt** (cl-rp1's E; devalbo: "Agree, dormant till 003a3"): its refusal for a gap is what
     it's for, and `facts copy` closes it. With the pair the default and Evolu alone for diagnosis,
     the rule has no user until 003a3.
4. **Testing it** (devalbo: "By set, with existing steps"). **Item 56's scenario, in every set,
   the parity set included**, with the read-only steps the features have
   (`tests/integration/steps.ts:55–66`): the store made read-only (in parity, Evolu's folder),
   `slice start` refused with nothing written; made writable, run again, it finishes. **The
   nth-fact failures stay in the contract suite**, `tests/helpers/factStoreContract.ts`, through a
   fault hook each store gives, never a test-only switch in the binary: a fact refused partway
   under `exclusive` (SQLite); a change Evolu refuses at the call, nth in the batch, and a failure
   at its database while the batch commits (Evolu); Evolu refusing under the hold, and SQLite's
   commit failing after Evolu stored, then `facts copy` (the pair).

   **Clarified, 2026-12-12** (the reconciliation's M2, settled in round 1): a failure at Evolu's
   database is made on the real database, by a trigger in the author's file, or, where Evolu won't
   fire it, by its folder made read-only; the test says which ran.

5. **Item 56, closed by this slice.** `slice start` keeps its order, facts first and then the plan
   file (devalbo, on slice-002a: "shouldn't the file/plan being written depend on the facts being
   written?"; cl-rp1 withdrew its suggestion otherwise, msg 13). **A re-run finishes**:
   - **Matched by slice and author, not by id** (cl-rp1's A; devalbo: "Agree, match author too"):
     every fact holds its `at`, so a re-run makes new ids. `slice start` run again reads the
     `sliceStarted` held for the slice; if the same author wrote it and its `branch`, `onto`,
     `plan`, `planBlob` and `from` all agree with what it's given, it takes that fact as its own,
     likewise its `sliceUpdate`, writes only what's missing, then the plan file. Anyone else, or
     any field different: refused `SLICE_STARTED`, as now.
   - **It finishes a plan write that failed** (devalbo: "Yes, re-run finishes it"): the facts held
     and the plan file not written, `PLAN_WRITE_FAILED` (`slicePlan.ts:142`) says to make it
     writable and run it again, and still gives the plan's text on stdout; the re-run, matched as
     above, writes the plan. A scenario in each set.
   - With every store all or none for a command's facts, the pair's `facts copy` then re-run
     (cl-rp1's B) is needed only after its rare failed commit, tested in the contract suite.

   Its scenarios follow the refusal's advice and succeed (the Gherkin guide's rule 11).

## Implementation steps

Numbered, in order, each committed on the branch once `pnpm check` passes, with a row in the
verification record. Each step brings the docs and diagrams to what it built, in the same commit
(devalbo, 2026-12-06: "we should be updating docs with these types of notes and making sure diagrams/flows are inline with them or being updated with them"). The last are the docs review, which checks them, then validation
and the closeout.

## Validation

### 1. Automated

`pnpm check`: typecheck, lint, format, coverage at 100%, every package.

### 2. The scenarios

The slice's commands, case by case, as scenarios in [their contracts](../features/README.md): the
tags this slice adds or changes (named in cl-rv1's validation), and what each shows. `pnpm check` runs them.

Running them by hand is never required, and allowed (devalbo, 2026-12-10: "Never required,
allowed"): a reader pastes a scenario's commands and reads each `Then` under them, in a store of
its own (`DALBO_STORE_DIR`), with `DALBO_AUTHOR` set and `DALBO_STORE` unset, and, when git is touched, a scratch clone, so the real repo and store
get none of its facts or branches.

## Timings

The store engines (a write to both, a list) and anything new the slice does, from dalbo's own
timings: `DALBO_TIMINGS=1` before a command prints, after its output, how long each store (SQLite,
the author's Evolu and each other author's apart) and each git command took, and the whole, in milliseconds. Not `time`, which
counts pnpm and Node starting too.

For this slice (cl-rp1's 4): the features run three times now, so `pnpm check` timed before and
after (cl-rp1's last run, 48 s, msg 5); and one command's write before and after `writeAll` gives a
store its facts in one `write`. Coverage stays at 100% across the three sets together, not in each:
SQLite-only code doesn't run in the Evolu set.

**As measured:** `pnpm check --force` 22 s before the slice (at `00a30f1`), 34 to 35 s after. `slice
start` through the pair (`DALBO_TIMINGS=1`, five runs each in scratch clones and stores, at the
closeout): 110 to 115 ms before, Evolu written twice, 25 to 31 ms; 99 to 102 ms at `4008083`, Evolu
written once, 14 to 17 ms, within SQLite's held write. `slice add`, one fact, is as it was, about 78
ms.

## Verification record

One row per step: its commit, what was run, what came back.

| Step                                                    | Commit                                                                        | Verified by                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | Came back                                                                                                                                                                                                                                 |
| ------------------------------------------------------- | ----------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1, SQLite all or none under the lock                    | `580ce3ed8b6d828f402d6e0cbc7b900f97c43cdd`                                    | cl-vk7: V5's test run red first, on `00a30f1`'s store with the test alone (`sqliteStore.test.ts`, "keeps none of a write refused partway under exclusive"): `expected [ { … slice: 'slice-001' } ] to deeply equal []`, the slice before the refused update kept; then green with the savepoint. `pnpm check` on Node v26.14.0: exit 0, 397 passed, 1 expected fail, 23 skipped, coverage 100%, 22 s                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | the savepoint, `writeHeld`, `CommitFailed`, `storeFaults.ts`'s triggers; a failed COMMIT made by a deferred foreign key, `PRAGMA foreign_keys = ON` kept on the store's connection (chosen 1, step 1's open question); timings in Timings |
| 2, one write a command                                  | `7f0c8a45b75bba96d688afc844c1a6c765088403`                                    | cl-vk7: `signing.test.ts`, one `write` of 2 facts asked for a start's two (a counting store), and a store refusing the second keeping none, for `sqlite`, `evolu` and `parity` under the fake (V7's unit half); `sliceStartPart.test.ts` rewritten: none kept and run again, in the pair and each store alone, Evolu refusing in the pair still saying copy (until step 4); the contract checks `Written.ids`. No `written: …; not written: …` in `src/`. `pnpm check` on Node v26.14.0: exit 0, 400 passed, 1 expected fail, 23 skipped, coverage 100%, 22 s                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | `Written.ids` in every store; `writeAll` one `writeTo`; `partRefusal`, `tried`, `writeOne` gone; `failAfter` now `failAtFact`; `common.feature`'s rule text                                                                               |
| 3, every store's batch declared and held                | `a4bc462aa71a658be3a9058cee0822478436bc90`                                    | cl-vk7: V8 red first, at `6a36b29`'s Evolu store with the test alone (`evoluStore.test.ts`, "refuses a batch with a fact over maxMutationSize"): `expected [ { … slice: 'slice-001' } ] to deeply equal []`, the fact before the large one stored; then green, the refusal naming the type, id start and both sizes (V20). V6 red: the memory store made to keep each fact as it goes, the contract's two all-or-none cases red, `expected [ { … } ] to deeply equal []` (three other cases red too, the crude store skipping no held fact); put back, green. The contract's all-or-none cases, outside and under `exclusive`, pass for memory, SQLite, Evolu and the pair; each store's `batches` checked. `pnpm check` on Node v26.14.0: exit 0, 413 passed, 1 expected fail, 23 skipped, coverage 100%, 23 s                                                                                                                                                                                                                                                                                                                                 | `batches` on `FactStore`; the size check; `refusing` in the contract's storage; Evolu's fault a read-only folder (below)                                                                                                                  |
| 4, the pair, all or none, held open                     | `37524b14ee6e0dc3274179b924e23831c131d953`                                    | cl-vk7: B5's red run, the pair's `exclusive` without `evoluStored` (`signing.test.ts`, "after Evolu stored"): `- evolu took them, so copying them to sqlite completes the write … + they weren't written: run it again`; put back, green. V10 on the real stores (`devParityStore.test.ts`): Evolu's folder read-only under the hold, SQLite none; SQLite's COMMIT failing after Evolu stored (the deferred foreign key), outside `exclusive` and through it, `heldBy: "evolu"`, the list's gap, then `copyFacts` and the list whole. Unit: Evolu refusing in the pair keeps none (`storeAccess.test.ts`, `sliceStartPart.test.ts`); the commit gap through `exclusive` says `facts copy`, after Evolu refused says run it again, SQLite alone run it again (V21); `writeHeld` timed (B1). ALL-09a nothing written, ALL-09d its advice followed. V4: `src/commands` imports only `StoreParityError` and `StoreWriteError` from the stores. `pnpm check` on Node v26.14.0: exit 0, 424 passed, 1 expected fail, 23 skipped, coverage 100%, 23 s                                                                                                  | `Facts.openSqlite`, `parityOver` through it; the pair's write through `writeHeld`, its `exclusive` with `evoluStored`; `refusalOf`; `heldOver` and `failingCommit` in the fake; ALL-09a, ALL-09d                                          |
| 5, the sets                                             | `6ebbe8daad9b6d034b0f3a7a199328cd01c6f762`, its README formatted at `d74a0e6` | cl-vk7: four red runs, each made in the working copy and put back, never committed. V3: the world passing `DALBO_STORE` empty, `features-sqlite` 50 failed, "the sqlite set opened another store: expected { sqlite: true, evolu: true } to match object { evolu: false }". V2 (B3): ALL-14's `@parity` taken off, `features-sqlite` failing ALL-14a to ALL-14d, ALL-14a listing `slice-001  -  -  first` for `STORE_PARITY`. V1: Evolu's write made to write a slice's name wrong, `features-evolu` 11 failed, each named `                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | features-evolu                                                                                                                                                                                                                            | `, `features-sqlite`62 passed. G3:`storeKindOf`'s default made `sqlite`, ALL-19 red, `added IKTQOPb8 to sqlite`for`… to sqlite and evolu`. The sets: `features-sqlite`62 passed,`features-evolu`62,`features-parity`87 and ALL-09c's expected fail, the 26`@parity`skipped in the other two.`pnpm check --force` on Node v26.14.0: exit 0, 549 passed, 1 expected fail, 121 skipped, coverage 100%, 34 s | three projects; the world's set store, `{{store}}`, the folder check, `Given the store is the set's` in every feature's Background, `Given DALBO_STORE is unset`; `@parity`; `the stores hold` by the set; ALL-19 |
| 6, item 56 closed                                       | `e26261761b109f38a7d2f7ea15d965e11743db47`                                    | cl-vk7: red first, the new `sliceStartRerun.test.ts` run on step 5's `sliceStart.ts` and `slicePlan.ts` (put back after): 9 of 12 failed, each a re-run refused `SLICE_STARTED` or with the old words; V12's three passed there, a refused start keeping nothing since step 2. Then green: V12 in `sqlite`, `evolu` and `parity` (the start's second fact refused once, nothing kept, run again: both facts new, the plan written, git asked once); V13 (the plans folder read-only, `PLAN_WRITE_FAILED`, made writable, run again: both facts `(already there)`, the plan written, git asked `made: false`); V14 (another author, an author-less held start, the branch, the plan's hash, the plan's source, the branch to start on, each `SLICE_STARTED` naming it, held and given); B6 (the plan file kept and `planned` written; another text `PLAN_EXISTS`; its branch made, `made: true`); START-11's whole start, `SLICE_STARTED` saying so. START-31a, START-31b, START-32 written `@e2e` (D1), skipped in the three sets. `pnpm check --force` on Node v26.14.0: exit 0, 562 passed, 1 expected fail, 130 skipped, coverage 100%, 35 s | the re-run matched (`sliceStartChecks.ts`); `PLAN_WRITE_FAILED`'s and `SLICE_STARTED`'s words; item 56 closed in the backlog                                                                                                              |
| 7, the docs review                                      | `25db15a365e0fee124f5b323aa8bba3366f1c0c2`                                    | cl-vk7: each step's docs read against the code, from the slice's whole diff (`00a30f1..e262617`, 53 files), and a sweep for the words it made stale (`one at a time`, `partRefusal`, `sqlite took them`, `written in part`, `--project features`, `failAfter`). Found and fixed: the package README's `slice start` bullet said nothing of a start run again (step 6's gap), and two comments had the pair's gap backwards, SQLite holding and Evolu not (`slicePlan.ts`'s `partStarted`, `startSlice`'s; step 4's gap). Read and true: the lifecycle, AGENTS.md, AGENT_CONDUCT.md, the plan template, the features README, every rule text this slice changed, `docs/requirements.md`'s item 56. `pnpm check --force` on Node v26.14.0: exit 0, 562 passed, 1 expected fail, 130 skipped, coverage 100%, 35 s                                                                                                                                                                                                                                                                                                                                  | the README's start; two comments                                                                                                                                                                                                          |
| 7, from the docs review: `partStarted`'s advice         | `9ff79e725c70a5e6b6fc26ba4f090c350deb2379`                                    | cl-vk7, on devalbo's answer (cl-albo1 msg 103: "yes, have vk7 fix the partStarted advice first"): the pair's gap in a start now says "once they're copied, run this slice start again, which writes it and gives them", the plan's text still on stdout. Red first: `sliceStartPart.test.ts`'s words test on the old advice, 1 failed. Then the advice followed through (rule 11): the COMMIT failing once (the fake's `failingCommit` now takes `failTimes`), `copyFacts`, the same start run again: both facts `(already there)`, the plan written, git asked. `pnpm check --force` on Node v26.14.0: exit 0, 563 passed, 1 expected fail, 130 skipped, coverage 100%, 33 s                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | `partStarted`'s words; the fake's failing COMMIT counted                                                                                                                                                                                  |
| after the sign-off: cl-rv1's nit, and the stores' names | `3f70f335d8b666502e8310ec416a9818a9e6bf91`                                    | cl-vk7, on devalbo's answer (2026-12-13: "fix nits before closeout, make sure that we have conventions to distinguish between evolu sql file/location and non-evolu sql"): red first, 5 failed, each path's brand taking the other stores' paths (`storeWhere.test.ts`), and SQLite alone refusing with Drizzle's `Failed query` (`sqliteStore.test.ts`). Then `pnpm check --force`: exit 0, 569 passed, 1 expected fail, 130 skipped, coverage 100%, 35 s. By hand, a scratch SQLite store's file made read-only: `STORE_WRITE_FAILED: sqlite didn't take them (attempt to write a readonly database)`, exit 2; and a `dalbo-db-evolu/` made in the repo, ignored, its `group.secret` too.                                                                                                                                                                                                                                                                                                                                                                                                                                                     | `StoreWriteError` from SQLite's insert; `isNamed` in `storeWhere.ts`, each path's brand; `.gitignore`; the README's table                                                                                                                 |
| after the sign-off: cl-rv1's finding 3, `undo`          | `3b82e1e6b2b051b745ccac5564d4b7352980977c`                                    | cl-rv1's patch (its msg 19, on devalbo's "fix the nit and send new message; when else would it get fixed?"), read and committed by cl-vk7 as it was: `undo` takes only the two statements of `UNDO`, not any string; the SQL run is the same. Red, put back: `undo("COMMIT")` refused by the typecheck (TS2345). `pnpm check --force`: exit 0, 569 passed, 1 expected fail, 130 skipped, coverage 100%.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | `UNDO` in `sqliteStore.ts`                                                                                                                                                                                                                |

## What went differently from the plan, and why

Filled in as the work goes: a requirement realized or a shortcoming discovered, why, and what was
learned. Never the plan rewritten.

- **Step 1, `CommitFailed` in a file of its own** (`src/facts/commitFailed.ts`), not in
  `storeWriteError.ts` as the implementation's chosen 3 says: the lint's `max-classes-per-file`
  allows one class a file. It's still a `StoreWriteError`, and commands import neither for a call
  (V4); `src/facts` holds 16 files, not 15. And the transactions (`transactionsOn`) out of
  `openSqliteStore`, for `max-lines-per-function`.
- **Step 1, a blocked writer's words are SQLite's own:** the store begins its transactions itself
  now, not through Drizzle, so a write held off past `busyMs` rejects with `database is locked`,
  not Drizzle's `Failed query: begin immediate`; `sqliteStore.test.ts`'s lock test reads that.
- **Found at the docs review, not changed: `partStarted`'s advice.** The pair's one gap (SQLite's
  COMMIT failing after Evolu stored) still says to save the plan's text by hand as its path. Since
  step 6, `facts copy` then the same start run again writes the plan and gives git's commands, so
  the advice could say that; it's a change to what dalbo says, so devalbo's to pick (a nit for the
  next touch, or now).
- **The docs review's `partStarted` finding, made:** devalbo picked now (cl-albo1 msg 103), at
  `9ff79e7`; the entry above is as it was found.
- **After the sign-off, SQLite alone's refusal in its own words** (cl-rv1's finding 2), at
  `3f70f33`: a refused insert is a `StoreWriteError`, so it reads "sqlite didn't take them (…)" with
  SQLite's reason, alone as in the pair; step 2's "a store alone says its own words" holds for
  Evolu only now. cl-rv1's finding 1, the read-only folder's crash, is backlog item 77.
- **After the sign-off, the stores' files told apart by name** (devalbo, 2026-12-13): Evolu's
  databases are SQLite files too. The names were apart already (`dalbo-db.sqlite`; `.db` inside
  `dalbo-db-evolu/` and `dalbo-db-relay/`) but nothing held them so: each path's type took any
  path, and git ignored only `*.sqlite*`. Now each type takes its own constant name alone (devalbo:
  "i'm fine with using constant strings for expected filenames"), git ignores both folders, and the
  README's table says it. No file is renamed, so the shared store is as it was.
- **Step 6, a re-run's plan read before it's matched:** a started slice is no longer refused by
  `startable` at once; its plan is read and hashed first, so a re-run naming a plan that isn't
  there is refused `PLAN_INVALID`, not `SLICE_STARTED` (`main.test.ts`'s start run again now
  gives the same plan). As chosen 9 has it, the match needing the hash.
- **Step 6, the plan's path not its own case:** it follows from the branch (`<plans>/<branch>.md`),
  so it differs only when the branch does, and V14's `it.each` has the four fields that can differ
  alone, the branch first; the match still compares it.
- **Step 6, the checks in a new file, `sliceStartChecks.ts`:** the re-run's match, beside it a first
  start's branch and plan-file checks and `parentEnded`, moved from `sliceStart.ts`, which reached
  the lint's 300 lines; what follows the facts (the plan written, git asked) is `finishStart` in
  `slicePlan.ts`. The tests in a new file too, `sliceStartRerun.test.ts`, not `sliceStart.test.ts`
  and `sliceStartAgain.test.ts` as the implementation names.
- **Step 6, no store steps defined:** START-31a, START-31b and START-32 are `@e2e` (D1), so their
  steps (`the store is read-only`, and the two refused-then-writable ones) are slice-002e's, as
  every `@e2e` step is; step 5's note that step 6 would define them is superseded.
- **Step 6, `@fails-sqlite` for D2:** the three sets share one transform of each feature, so
  quickpickle's `@fails` can't mark START-31b in the SQLite set alone; it's tagged `@fails-sqlite`,
  named in the rule's text and the features README, for slice-002e's tier to read.
- **Step 6, the guide's `state.md` untouched:** "a slice starts once" stays true; that a start run
  again finishes is for the guide's owner, through devalbo.
- **Step 5, `@parity` skipped by the steps, not quickpickle's tags:** the three projects share one
  transform of each feature, so one plugin's `skipTags` held for all three, and the parity set
  skipped its own scenarios too (found at the first run: 62 in each). A `Before` hook in
  `storeSteps.ts` skips a `@parity` scenario outside the parity set (`world.context.skip()`).
- **Step 5, ALL-16 not tagged:** it's a row of the `@refusals` Outline (`DALBO_STORE=postgres`
  refused, `VALUE_INVALID`), and quickpickle reads no tags on `Examples`; its command names its own
  `DALBO_STORE`, so it passes in every set, as the Outline's other rows do.
- **Step 5, ALL-19, a new entry:** the default's scenario (G3), `@parity`, in common.feature's
  rule "The stores, both unless DALBO_STORE picks one".
- **Step 5, the steps in two files:** the store's (the set's store, the default, the counts, the
  `@parity` skip) in `tests/integration/storeSteps.ts`, as `steps.ts` neared the lint's 300
  lines. The read-only steps (`the store is read-only`, `made writable again`) wait for step 6,
  which uses them.
- **Step 5's timing:** `pnpm check --force` 34 s, from 23 s at step 4 and 22 s before the slice:
  the features run three times.
- **Found at step 5: READMEs aren't format-checked.** The repo's `.oxfmtignore` names `README.md`,
  which skips every README, so `pnpm check` passed `packages/dalbo/README.md` unformatted after
  step 5's edit (and the checkpoint's own `oxfmt --check`, naming it, caught it). Formatted at
  `d74a0e6`; whether the ignore means the root README alone is devalbo's.
- **Step 4, Evolu's refusal in the pair, the words changed:** the pair no longer says "sqlite took
  them, so copying them to evolu completes the write"; with SQLite's write undone, Evolu refusing
  says "they weren't written: run it again" (ALL-09a, `writeTo`'s tests). The one partly written
  refusal is now "evolu took them, so copying them to sqlite completes the write", for SQLite's
  failed COMMIT. `facts-copy.feature`'s COPY-03a comment no longer names ALL-09a's advice.
- **Step 4, the `failingCommit` fake:** the fake's SQLite (`heldOver` in `memoryStore.ts`) fails
  its COMMIT after every `exclusive` body or held write, so the start's case seeds its slice
  rather than adding it, which would be refused too.
- **Step 4, ALL-09d's step shared with ALL-09c's:** one step, SQLite's file or Evolu's folder made
  read-only, then writable again, as `steps.ts` passed the lint's 300 lines.
- **Step 4's timing:** `slice add` through the pair (`DALBO_TIMINGS=1`, a scratch store, three
  runs each): about 78 ms in all before the slice (at `00a30f1`) and after; then `sqlite write`
  0.4 ms and `evolu write` about 13 ms, now `sqlite writeHeld` about 14 ms with Evolu's write in
  it. SQLite's lock was already held through Evolu's write under `exclusive`, so it's held no
  longer. `slice start`'s, which asks git, is still for the validation's scratch clone.
- **Step 3, Evolu's fault a read-only folder, not a trigger** (chosen 7's fallback, raised to
  devalbo): Evolu encrypts each author's database, so `node:sqlite` can't open it to make a
  trigger ("file is not a database", tried at step 3). Its contract `refusing` makes the folder
  read-only, which refuses the whole write, not one type alone; V9 holds by it. A store opened
  once first, so its files are there.
- **Step 3, Evolu's size measured as it packs:** 650,000 characters of a name measure 487,550
  bytes, under `maxMutationSize`, Evolu packing plain text; V8's fact has a name of a million
  (about 750,000 bytes).
- **Step 3, a file more:** the Evolu store's write (`heldIds`, the size check, `writerOver`) moved
  to `src/facts/evoluWriter.ts`, and the types they share to `evoluTables.ts`, as `evoluStore.ts`
  passed the lint's 300 lines; `src/facts` holds 17. And SQLite's connection made in
  `connectedTo`, for `max-lines-per-function`.
- **Step 2, a store alone says its own words:** with the fake's `failAtFact`, a store opened alone
  (`DALBO_STORE=sqlite` or `evolu`) refuses with what it threw (`disk full`), not `sqlite didn't
  take them`, which only the pair says; as before this step, now in `sliceStartPart.test.ts`.
- **Step 2's timing, not taken:** the Timings row for `slice start` (two writes a store, then one)
  needs a start run, which asks git (taken at the closeout: Timings); it's taken at step 4, with the hold, from a scratch clone,
  and one write a start is shown by `signing.test.ts`'s counting store meanwhile.
- **Step 1's timing:** `pnpm check --force` took 22 s before the slice (at `00a30f1`) and 22 s
  after step 1, not cl-rp1's 48 s (another machine or run); `slice add`'s SQLite write, alone, 0.3
  ms before and after, the whole command about 11 ms either way (four runs each, `DALBO_TIMINGS=1`,
  a scratch store).

## Closeout

### As it ended (2026-12-13)

The merge and the landing come after this commit, so they're given as what happens next, and their
record is git's, the store's and the slice's `landing.md` on `records`.

- **Branch:** `slice-003a1-own-stores`. The build starts from the plan's merge, `00a30f1`: step 1
  `580ce3e`, 2 `7f0c8a4`, 3 `a4bc462`, 4 `37524b1`, 5 `6ebbe8d`, 6 `e262617`, 7 `25db15a` with
  `9ff79e7`; after the sign-off's first round, `3f70f33` and `3b82e1e`; each followed by its record.
  Then cl-albo1's closeout entries, `ef16577`, and this closeout, the last commit.
- **Final check:** `pnpm check --force` with this closeout in the working copy, on Node 26.14.0:
  every task passed; dalbo 569 tests passed, 1 expected fail (ALL-09c, item 54), 130 skipped (the
  `@e2e` ones, and `@parity` outside its set), coverage 100%; brands 55.
- **Validation:** cl-rv1's, V1 to V21 and B1 to B6, V19 by hand in each set, at `1e643a5`, and again
  at `fa0ab41`; the last code change, `3b82e1e`, compared with the patch it was made from.
- **Done when:** every line holds, the fourth and fifth as amended at 3.2, each ticked above with
  its proof.
- **Changes from the plan:** D1 to D3, amended at 3.2 in Done when; the two clarifications in
  Designs 1 and 4; and "What went differently", above.
- **Merge:** next, devalbo's: into `slice-003a-format-release`. Tried without writing it, at
  `4008083` (`git merge-tree`): no conflict, the parent's head `3833877` being where the two part.
- **dalbo:** next, devalbo's, after the merge: `pnpm dalbo slice set slice-003a1 --state
  landed-on-parent --author devalbo`. In the store now: `building`, owned by cl-vk7, part of
  slice-003a, this plan.
- **Docs review:** step 7's row, above; what changed after it brought its own docs (the README's
  table of the stores' files, AGENTS.md).
- **Left for later:**
  - Backlog item 54: SQLite made read-only, then writable, crashes; START-31b's SQLite run and
    ALL-09c wait for it.
  - Backlog item 77: a read-only SQLite store folder crashes every command (cl-rv1's finding 1).
  - slice-002e runs START-31a, START-31b and START-32, `@e2e`; its "the store is read-only" makes
    SQLite's file read-only, not its folder.
  - slice-003a3 decides the default store, and whether the pair stays.
  - For devalbo: whether `.oxfmtignore`'s `README.md` was meant for the root's alone; it skips every
    README.
  - For the guide's owner: that a start run again finishes (`state.md`), and the stores' file names.

## Retro

- **Went well:** SQLite's all or none was the first step, so each later one stood on it. Each
  check was broken once and seen red before it was relied on, by the builder and again by the
  verifier. The verification written apart from the implementation, the two compared before any
  code, found the pair's gap said for a commit no command makes, when it cost a paragraph.
- **Didn't:** the advice for the pair's gap in a start was left as it was when step 6 made better
  advice possible, and only the docs review saw it. SQLite alone's refusal in Drizzle's words was
  seen at step 2, written down as how it was, and not asked about; the sign-off found it again.
  `undo` took a bare string, against the repo's rule, and no check caught it. The start's timing,
  put off at step 2 and again at step 4, was only taken now. The sign-off took three rounds, two of
  them for small fixes after the first.
- **Next time:** when a step changes what a re-run does, read every refusal that gives advice about
  it, in the same step. A shortcoming written in "What went differently" is asked about then, not
  left for a reviewer. A measurement put off names the step that takes it, and that step's row says
  it did.

## Review

On its own, at the plan and at the sign-off; it's read again with slice-003a, reviewed whole
(practice P36). The reports are on `records`, in `docs/dalbo/system-of-record/slices/slice-003a1/`.

- **The design:** cl-rp1's three rounds (msgs 10, 12, 13 and 14), approved; then devalbo's interview
  through a fresh reader (`reviews/design/by-fresh-reader.md`): "Approve once written in".
- **The implementation and the verification,** each by the other's author
  (`reviews/plan/by-cl-rv1.md`, `by-cl-vk7.md`): the implementation approved at `6506cd2`, round 2,
  its blocking finding fixed; the verification approved at `516e41a`.
- **The sign-off,** by cl-rv1 (`reviews/sign-off/by-cl-rv1.md`): round 1 at `1e643a5`, round 2 at
  `fa0ab41`, round 3 at `4008083`, each approved. Its findings, and devalbo's answers (2026-12-13):

  | Finding                                                  | devalbo's answer                                                  | Where it went    |
  | -------------------------------------------------------- | ----------------------------------------------------------------- | ---------------- |
  | 1, a read-only SQLite store folder crashes every command | "add the crash to the backlog"                                    | backlog item 77  |
  | 2, SQLite alone refuses in Drizzle's words               | "fix nits before closeout"                                        | fixed, `3f70f33` |
  | 3, `undo` takes any string                               | "fix the nit and send new message; when else would it get fixed?" | fixed, `3b82e1e` |

## The story so far

Dated entries; resume from the last.

- **2026-12-12:** Drafted from the interview, by cl-albo1.
- **2026-12-12:** Repaired by cl-albo1 after `slice start` refused it (`PLAN_INVALID`: an edit had
  broken the template's note into a stray heading); brought to `formats.md` as approved.
- **2026-12-12:** cl-rp1's round 1 (msg 10, at `9812075`): approved with findings, another look
  asked at 1 and 2. Taken in by cl-albo1, the plan not yet approved: 1, item 56's cause is
  `writeAll`, one write a command per store, the item closed here, `slice start` finishing on a
  re-run rather than writing its plan first (which would undo devalbo's order); 2, Evolu's all or
  none read from its source (`slices/slice-003a1/notes.md` on `records`): all or none once every
  fact is checked before the first upsert, tested by making Evolu fail inside its batch, the
  wrapper kept for the pair; 3, the done-when proofs named, a line for the default; 4, the State
  line says this is the design part, steps and validation to come, and Timings what to time; 5,
  each set asserts its store, and 5b doesn't happen for database failures; 6, the contract suite
  named, the in-memory store held to it.
- **2026-12-12:** cl-rp1's msg 12 (at `fc1def6`, crossing cl-albo1's msgs 72 and 73) found Evolu
  documents one transaction a batch, which cl-albo1 had missed; 2 corrected, 5b withdrawn. Taken
  in: Design 3 quotes the docs, and checks as Evolu advises, bounded schemas and
  `getMutationSize`, not `DbChange.is`. And from the same docs, a batch reaches other authors in
  parts: readers optimistic, devalbo's answer, in Design 3; and judging what they read, by the
  cost of being wrong and trust in the source.
- **2026-12-12:** cl-rp1's rounds 2 and 3 (msg 13 on `0953758`, which crossed `09d1f58`; msg 14
  on `4caac3c`): approved, with findings, no other look needed once A and B are in. Taken in by
  cl-albo1: A, the re-run matches by slice; B, way (a), `facts copy` then run again in the pair;
  C, `batches` declared on `FactStore`; D, the principle here, the whole-batch question to
  003a2's notes, the work to backlog item 72; E, the pair exempt. A2, booleans stored as 0/1
  before the upsert, to 003a2's notes.
- **2026-12-12:** devalbo's interview on the design, through a fresh reader (its msg 1; the
  interview, word for word, in `slices/slice-003a1/reviews/design/by-fresh-reader.md` on
  `records`). Found: SQLite isn't all or none under `exclusive` (cl-vk7's finding, msg 14 on
  slice-002a2, at its root), so it's the first step; the pair made all or none by holding SQLite's
  write open; a failed plan write finished by a re-run. Changed: a project a set, coverage through
  `FactStore`; the pair until 003a3; `getMutationSize` now, bounds in 003a2; `partRefusal` gone;
  the read-only steps in every set; the re-run matches the author. **Approved** once written in,
  as it now is, by cl-albo1.
- **2026-12-12:** Filed with Evolu by devalbo: evoluhq/evolu#815, from the report drafted in
  `slices/slice-003a1/notes.md`; watched in the dailies' part 7 (`upstream.md` on `records`).
- **2026-12-12:** The plan's other two parts written apart, as purpose subslices made by hand from
  `a75a22d` (`docs/guide/processes/planning.md` on `records`, step 2): `slice-003a1.verification`
  by cl-rv1, from the design alone, handed off at `1468e57`; `slice-003a1.implementation` by
  cl-vk7, handed off at `ec64699`; neither read the other's first.
- **2026-12-12:** Reconciled by cl-albo1, the first (planning 3.2;
  `slices/slice-003a1/reconciliation.md` on `records`), begun before the merges (devalbo: "Allow,
  and amend 3.1"). Seven rows, four matched first time; two rounds, 32 minutes. Three design
  questions to devalbo, answered as amendments to Done when 4 and 5 (above): D1, item 56's
  scenarios `@e2e`; D2, the SQLite set's `@fails` for item 54; D3, a whole start refused as now.
  Found in reconciling: the default's scenario couldn't fail (cl-rv1's A6, G3), and the pair's
  held write couldn't be reached through the `Facts` port (cl-vk7, answering G1).
- **2026-12-12:** Approved crossed (planning 3.3): cl-vk7 approved the verification at `516e41a`,
  four findings taken in at `b3fcae4`; cl-rv1 approved the implementation at `6506cd2`, after one
  look, its blocking finding a third defect: the pair's one gap was said for `writeHeld`'s commit,
  which no command makes, not `exclusive`'s, fixed with `evoluStored`. Merged by devalbo, docs
  only, at `00a30f1`, the verification first. Entries written by cl-albo1, committed by cl-vk7
  (the branch in cl-vk7's worktree), after step 1's.
- **2026-12-12:** Step 1 built by cl-vk7, at `580ce3e`: SQLite all or none under the lock (Done
  when 2), V5 shown red first. **Next:** step 2, one write a command.
- **2026-12-12:** Step 2 built by cl-vk7, at `7f0c8a4`: one write a command, `Written.ids`,
  `partRefusal` gone (V7's unit half). **Next:** step 3, `batches` and the contract, Evolu's size
  check.
- **2026-12-12:** Step 3 built by cl-vk7, at `a4bc462`: `batches` declared and held by the
  contract, Evolu's size check (V6, V8, V20), V8 and V6 shown red first. Evolu's fault a read-only
  folder, its database being encrypted. **Next:** step 4, the pair held open.
- **2026-12-12:** devalbo, of Evolu's fault: "yes, read-only folder is fine". Step 4 built by
  cl-vk7, at `37524b1`: the pair all or none, SQLite's write held open through Evolu's, the commit
  gap said `heldBy: "evolu"` (V10, B5 shown red first, V21). **Next:** step 5, the sets.
- **2026-12-12:** Step 5 built by cl-vk7, at `6ebbe8d`: the sets, three projects, each its store,
  `@parity` in the parity set alone, ALL-19 the default (V1, V2, V3 and G3 shown red). **Next:**
  step 6, item 56 closed; the Gherkin guide's rules 4, 8 and 9 and the concepts' batches to their
  owners, through devalbo.
- **2026-12-12:** Step 6 built by cl-vk7, at `e262617`: a start run again, matched by author and
  every field, finishes what's missing; `PLAN_WRITE_FAILED` says to run it again; item 56 closed
  (V12, V13, V14, B6; red first on step 5's code). **Next:** step 7, the docs review, then
  cl-rv1's verification run (V19 by hand), then the closeout.
- **2026-12-12:** Step 7's docs review by cl-vk7, at `25db15a`: the README's start run again, two
  comments on the pair's gap turned right; `partStarted`'s advice left for devalbo. **Next:**
  cl-rv1's verification run, V1 to V21 and B1 to B6, V19 by hand; then the closeout.
- **2026-12-13:** `partStarted`'s advice fixed by cl-vk7, at `9ff79e7`, as devalbo answered
  (cl-albo1 msg 103): copy, then the same start run again, followed through in a unit test.
  **Next:** cl-rv1's verification run on the new head.
- **2026-12-13:** Signed off by cl-rv1 at `1e643a5`, approved, two findings, neither blocking (its
  msg 17). On devalbo's answer, the nit fixed and the stores' files told apart by name before the
  closeout, by cl-vk7, at `3f70f33`. **Next:** cl-rv1's look at the change since `1e643a5`, then the
  closeout.
- **2026-12-13:** The sign-off held at `fa0ab41` (cl-rv1 msg 18, round 2). Its finding 3, `undo`
  taking any string, fixed by its patch, read and committed by cl-vk7 at `3b82e1e`. **Next:** cl-rv1's
  sign-off extended to the new head, then the closeout.
- **2026-12-13:** cl-rv1's sign-off at `4008083`, round 3, no findings open (its msg 20). The two
  mismatches settled between the parts written into Designs 1 and 4 as clarifications, by
  cl-albo1.
- **2026-12-13:** The closeout, by cl-vk7, on devalbo's "yes": every "Done when" line ticked with its
  proof, `slice start` timed. **Next:** handed off to cl-ops1, to land on
  `slice-003a-format-release`.
