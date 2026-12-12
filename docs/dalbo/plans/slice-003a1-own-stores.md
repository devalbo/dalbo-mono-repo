# slice-003a1: each store on its own, a feature set per store, all or none

Branch `slice-003a1-own-stores`. Onto slice-003a's branch. Designed by cl-albo1; built by cl-vk7, signing as `cl-vk7`; verified by cl-rv1; the plan reviewed by cl-rp1. Decided by devalbo.

Affects: `packages/dalbo`: facts (the store contract, Evolu's write), commands (`writeTo`, the
partly-written refusal), tests (the contract suite, the features' world, the per-store sets);
`docs/dalbo/features/`.

This document is the story of the branch: why it was made, what was decided, how the work went,
and how it ended, landed or stopped. The plan proper (design and contracts, implementation,
validation) is approved before work starts; once it has, it changes only by amendments agreed with
devalbo, and what goes otherwise is assessed in "What went differently from the plan, and why"
(docs/AGENT_CONDUCT.md §13).

**State: drafted 2026-12-12, not approved yet.** `formats.md`, which it builds on, approved by
devalbo on 2026-12-12 at `bfeee85` ("i approve formats.md"); next, cl-rp1's review of this plan.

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
can't (the pair, and Evolu alone if its batch isn't one transaction), what's missing is said and a
re-run or `facts copy` finishes it. A command refused partway can be finished. The default store
stays the pair.

## Done when

When the slice is done, as checkable criteria, each naming its proof: a contract entry (as
START-17), a validation step, or a test (devalbo, 2026-12-07: "one of hte most critical things
about a slice is to be able to define when it's done... or a defined subset of it, if you're
discovering it as you're working it"). A slice discovered as it's built names this round's subset,
"done for this round when …", and what turns up beyond it is a follow-up slice. Changing the list
is an amendment. The closeout ticks each against its proof; one unticked is finished, or moves to
a named follow-up slice.

- [ ] The feature suite runs in each set, sqlite, evolu and parity, a failure naming its store: `pnpm check`'s features project, one run per set.
- [ ] A contract every store passes, a command's facts all or none (or completable, as decided for Evolu and the pair), with a test step that makes a store refuse its nth write: the contract suite.
- [ ] slice-002a2's finding closed (a command refused partway keeps its earlier facts, and "run it again" can't finish it): a scenario reproducing it, passing.
- [ ] cl-rv1 approves: the Review section.

## Design and contracts

Designed with cl-vk7 when it picks the slice up; what's settled:

1. **The sets.** The features project run once per `DALBO_STORE`: `sqlite`, `evolu`, `parity`.
   A scenario about the pair (`STORE_PARITY`, `facts copy`) is tagged and runs in parity alone.
   Each run named for its set, so a failure says the store.
2. **The default.** Unset `DALBO_STORE` stays `parity` (`storeKindOf`); formats.md's "SQLite the
   default" is superseded (its 21, as amended): from 003a3, all three in parity, the JSON store
   the system of record.
3. **All or none, the contract.** A `FactStore`'s `write` takes all its facts or none. SQLite: one
   transaction (so today). Evolu alone: its write is one batch of upserts (`writerOver`); the
   plan's first step finds whether a refused nth upsert leaves the earlier ones, and that decides
   all or none or completable. The pair: completable, as `writeTo`'s `partly` says now.
4. **The nth write refused.** A test store wrapping any store, refusing its nth fact, so the
   contract suite runs it against each; the features get a step for it.
5. **The finding.** Which command keeps earlier facts when refused partway, found and reproduced
   first; then fixed so a re-run finishes it.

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
tags this slice adds or changes (`@START-07`), and what each shows. `pnpm check` runs them.

Running them by hand is never required, and allowed (devalbo, 2026-12-10: "Never required,
allowed"): a reader pastes a scenario's commands and reads each `Then` under them, in a store of
its own (`DALBO_STORE_DIR`), with `DALBO_AUTHOR` set and `DALBO_STORE` unset, and, when git is touched, a scratch clone, so the real repo and store
get none of its facts or branches.

## Timings

The store engines (a write to both, a list) and anything new the slice does, from dalbo's own
timings: `DALBO_TIMINGS=1` before a command prints, after its output, how long each store (SQLite,
the author's Evolu and each other author's apart) and each git command took, and the whole, in milliseconds. Not `time`, which
counts pnpm and Node starting too.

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
- **Next:** cl-rp1 reviews the plan; devalbo approves it.
