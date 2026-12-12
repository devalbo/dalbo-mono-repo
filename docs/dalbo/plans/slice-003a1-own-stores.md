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

**State: drafted 2026-12-12, not approved yet; this is its design and contracts** (formats.md's
three parts): cl-vk7 writes its implementation steps, and cl-rv1 its validation, when cl-vk7 picks
it up. `formats.md`, which it builds on, approved by devalbo on 2026-12-12 at `bfeee85` ("i approve
formats.md"). cl-rp1's round 1 (msg 10) taken in, below; next, its other look at findings 1 and 2.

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

| When       | Asked                                                                    | Answered, in their words                                                                | Leads to                                                                                                                                               |
| ---------- | ------------------------------------------------------------------------ | --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 2026-12-11 | Where per-store test sets, the default store and the all-or-none test go | "3a, 1st part is fine"; "we should probably have 3 sets/scenario outliesn, 1 per store" | this slice                                                                                                                                             |
| 2026-12-12 | The default store, the pair today, SQLite in formats.md                  | "Pair until 003a3"                                                                      | the default stays the pair; from 003a3, all three in parity, the JSON store the system of record (formats.md 21, as amended)                           |
| 2026-12-12 | Which sets the scenarios run in                                          | "sqlite, evolu, parity"                                                                 | every scenario under SQLite alone and Evolu alone; the pair's own (`STORE_PARITY`, `facts copy`) under parity; the JSON store's set joins in 003a3     |
| 2026-12-12 | How strict for Evolu alone                                               | "All or none if it can"                                                                 | if Evolu's batch is one local transaction, Evolu alone is all or none like SQLite; if not, completable like the pair. The nth-write refusal decides it |
| 2026-12-12 | Done when                                                                | "Yes, those four"                                                                       | the four criteria below                                                                                                                                |

## Goal

`pnpm check` runs every command's scenarios in each store's set, and a failure names the store.
Every store passes one contract: a command's facts are all written or none, or, where a store
can't (the pair), what's missing is said and a re-run or `facts copy` finishes it. A command refused partway can be finished. The default store
stays the pair.

## Done when

When the slice is done, as checkable criteria, each naming its proof: a contract entry (as
START-17), a validation step, or a test (devalbo, 2026-12-07: "one of hte most critical things
about a slice is to be able to define when it's done... or a defined subset of it, if you're
discovering it as you're working it"). A slice discovered as it's built names this round's subset,
"done for this round when …", and what turns up beyond it is a follow-up slice. Changing the list
is an amendment. The closeout ticks each against its proof; one unticked is finished, or moves to
a named follow-up slice.

- [ ] The feature suite runs in each set, a failure naming its store: three runs in `pnpm check`, `features-sqlite`, `features-evolu` and `features-parity`, each asserting the store kind it opened (Design 1).
- [ ] A contract every store passes, a command's facts all or none (SQLite, Evolu alone, the in-memory store) or completable (the pair): entries in `tests/helpers/factStoreContract.ts`, with Evolu made to fail inside its own batch and a wrapper refusing the pair's second store (Design 3, 4).
- [ ] Backlog item 56 closed: its scenario, "`slice start`, refused at its second fact, run again once the cause is fixed, finishes", passing in each set (the Gherkin guide's rule 11).
- [ ] The default stays the pair: unset `DALBO_STORE` opens the pair, a test.
- [ ] cl-rv1 approves: the Review section.

## Design and contracts

What's settled; cl-vk7 designs the rest with its implementation steps. Amended 2026-12-12 with
cl-rp1's round 1 (msg 10), the plan not yet approved.

1. **The sets.** The features project run once per `DALBO_STORE`: `sqlite`, `evolu`, `parity`,
   as three named runs, `features-sqlite`, `features-evolu`, `features-parity`, so a failure says
   the store. A scenario about the pair (`STORE_PARITY`, `facts copy`) is tagged and runs in parity
   alone. **Each set asserts the store kind it opened** (cl-rp1's 5a): a runner that set
   `DALBO_STORE` wrong would run the pair three times and pass three times, silently.
2. **The default.** Unset `DALBO_STORE` stays `parity` (`storeKindOf`); formats.md's "SQLite the
   default" is superseded (its 21, as amended): from 003a3, all three in parity, the JSON store
   the system of record.
3. **All or none: one write a command, per store** (cl-rp1's 1, certain). The cause of item 56 is
   in the command, not the stores: `writeAll` (`signing.ts`) writes each fact by its own
   `store.write([fact])`, though `FactStore.write` takes a list and SQLite already writes a list
   in one transaction. So `writeAll` gives each store a command's facts in one `write`.
   **A batch asked as a transaction; each store decides how it honors it** (devalbo, 2026-12-12:
   "we might have to offer to be able to do things as batches we'd like transactions for, but it's
   up to store to decide how to honor them"). `write(facts)` is the caller saying "these together,
   all or none if you can"; the store honors it its own way: **all or none**, or **completable**,
   what's missing said so a re-run or `facts copy` finishes it. **Which it gives is a property of
   the store, declared once** (cl-rp1's C, msg 13): a field on `FactStore`, `batches: "all-or-none"
   | "completable"`, not an answer per write, so the contract suite holds each store to one and a
   command's refusal says the right thing, not one rule for all:
   - **SQLite:** one transaction, all or none, as now.
   - **Evolu alone: all or none, once nothing can throw partway** (Evolu 8.30.0's docs and
     source, `slices/slice-003a1/notes.md` on `records`; cl-rp1's msg 12). Documented: "An Evolu
     instance stores its mutations in batches, each in one transaction. … When one mutation cannot
     be stored, none of its batch is", and every mutation's `onError` runs, so `settlesBatch`
     hears it (cl-rp1's 5b withdrawn). What isn't all or none is a throw at the call: a change
     Evolu refuses before batching (invalid, over `maxMutationSize`) throws at its `upsert`, and
     the upserts before it in the batch are stored. So `writerOver` checks every fact first, then
     upserts them all in one synchronous block, nothing between them that sends the batch early.
     The check, as Evolu advises: a fact's fields bounded in its zod schema, so an oversized one is
     refused at parsing, and `evolu.getMutationSize` within `maxMutationSize` for what isn't
     bounded; not Evolu's `DbChange.is` (cl-rp1 suggested it), which means building the change as
     Evolu does inside, silently wrong when that changes.
   - **Readers who didn't write it: optimistic** (devalbo, 2026-12-12: "readers who didn't do the
     writing should be OK with operating on partial information, with the understanding they might
     have to update once the message is complete... i.e. optimistic execution"). Evolu's docs:
     "Other devices receive a batch as separate changes, one per mutation, possibly over several
     syncs, so their queries can show part of a batch until the rest arrives." All or none is the
     writer's store's promise; another author reading through the relay acts on what has arrived
     and updates when the rest does. So no command refuses for a fact that may still be on its
     way; what it decides on partial facts is decided again when they're whole. **And judges what
     it reads** (devalbo, 2026-12-12: "readers should "use their judgement" about partial facts
     and risk of being wrong or untrustworthiness of fact source"): how far a command acts on
     partial facts is weighed by what being wrong would cost and how far it trusts their author;
     an undoable step goes ahead, a lasting one (an approval, a landing) waits for the rest or
     says what's missing. **The principle is this slice's; the work isn't** (cl-rp1's D, msg 14):
     this slice's sets are each one author on one machine, so a batch never arrives in parts in
     them, and nothing here can check it. How a reader tells a command's facts are whole (a count
     in a command's first fact would be a new field, so it goes with 003a2's format release or not
     at all) is a question for 003a2's plan (`slices/slice-003a/notes.md` on `records`); which
     commands, how far each acts, and a test with two authors syncing are backlog item 72.
     **The pair is exempt** (cl-rp1's E, msg 14): it's a tool for comparing its two stores, and
     its refusal for a gap (`StoreParityError`, a fact one holds and the other doesn't, another
     author's not yet given to SQLite included) is what it's for; `facts copy` closes the gap. The
     optimistic reader is for a store read alone, Evolu now and the JSON store from 003a3.
   - **The in-memory store** (most unit tests' store): all or none too, held by the same contract.
   - **The pair: completable,** as `writeTo`'s `partly` says now: SQLite takes them, Evolu refuses,
     and what's missing is said; `partRefusal`'s "written: …; not written: …" is for the pair
     alone.
4. **Testing it** (cl-rp1's 2). Evolu's all or none is tested by making Evolu itself fail: a
   change it refuses at the call, nth in the batch, and a failure at its database while the batch
   commits; then the facts listed. A wrapper refusing the nth fact tests only what it can: the
   pair's completable path (SQLite takes them, the wrapped Evolu refuses) and a command's refusal
   words. Both in `tests/helpers/factStoreContract.ts`, which already holds SQLite, Evolu and the
   in-memory store to the interface (cl-rp1's 6).
5. **Item 56, closed by this slice.** `slice start` keeps its order, facts first and then the plan
   file (devalbo, on slice-002a: "shouldn't the file/plan being written depend on the facts being
   written?"); cl-rp1 suggested the file first, then withdrew it (msg 13). Instead **a re-run
   finishes**:
   - **Matched by slice, not by id** (cl-rp1's A, msg 13): every fact holds its `at`, so a re-run,
     signed at a new time, makes new ids. `slice start` run again reads the `sliceStarted` already
     held for the slice; if its `branch`, `onto`, `plan`, `planBlob` and `from` all agree with
     what it's given, it takes that fact as its own, likewise the `sliceUpdate` it writes, writes
     only the facts missing, then the plan file. If any differ, it's refused `SLICE_STARTED`, as
     now.
   - **In the pair, `facts copy` first** (cl-rp1's B, way (a), msg 13): after the pair's
     completable refusal, SQLite holds facts Evolu doesn't, and the pair's `list` refuses
     `STORE_PARITY` before the re-run can read. So the refusal says "`facts copy`, then run it
     again", as `partRefusal` tells the user now, and the scenario does just that in the parity
     set. No new path; in the SQLite and Evolu sets, all or none, the matching alone is enough.

   Its scenario follows the refusal's advice and succeeds (the Gherkin guide's rule 11).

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

## Verification record

One row per step: its commit, what was run, what came back.

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

Filled in as the work goes: a requirement realized or a shortcoming discovered, why, and what was
learned. Never the plan rewritten.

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
- **Next:** devalbo approves its design; then cl-vk7's steps and cl-rv1's validation. The Evolu
  report, drafted in `slices/slice-003a1/notes.md`, waits on devalbo.
