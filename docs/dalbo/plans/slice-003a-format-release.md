# slice-003a: the format release, the json store and the checks verdict

Branch `slice-003a-format-release`, from slice-003's at `08b27a8`. Designed by cl-albo1; built by
cl-vk7, signing as `cl-vk7`; verified by cl-rv1; plans reviewed by cl-rp1. Decided by devalbo.

Affects: `packages/dalbo`: facts (every schema, the stores changed once), stores (a third, the JSON
store), then commands (`all`, `runs`, `verdict`, `records migrate`); `docs/dalbo/features/`.

This document is the story of the branch: why it was made, what was decided, how the work went,
and how it ended, landed or stopped. The plan proper (design and contracts, implementation,
validation) is approved before work starts; once it has, it changes only by amendments agreed with
devalbo, and what goes otherwise is assessed in "What went differently from the plan, and why"
(docs/AGENT_CONDUCT.md §13).

**State: drafted 2026-12-12, not approved yet.**

## Why this slice

dalbo keeps only slices today, in two stores that a person can't read, and every check, hand-off,
review and merge is by hand (`processes/merging.md`). slice-003a is what every later part needs
first: the record's format released once, so no later part changes the stores; a store kept as
files a person can read, the default while dalbo is burned in; and the checks run and recorded as
one verdict at a commit, which hand-off (003b) and the candidate (003c) stand on. Designed in
slice-002's `formats.md` ("The sub-slices' contracts", slice-003a's row); slice-002f's JSON store
folded in. Backlog items 15, 16 and 43 touch it; item 43 itself comes later.

## Interview

Every answer that decides this slice, a row each, quoted in the maintainer's words and dated.
Answers carried from earlier plans are rows too, with their dates; several interviews are rows
with different dates. Whether the slice should be split, and how, is always asked.

| When       | Asked                                                                    | Answered, in their words                                                                                                     | Leads to                                                                                                                                                                              |
| ---------- | ------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-12-11 | Where per-store test sets, the default store and the all-or-none test go | "3a, 1st part is fine"                                                                                                       | each store on its own is 003a's first part (formats.md)                                                                                                                               |
| 2026-12-11 | slice-002f, the git and files store: ahead of 003a, folded in, or kept   | "i am ok with folding it in"                                                                                                 | the JSON store is built in 003a                                                                                                                                                       |
| 2026-12-11 | The default store                                                        | "JSON with .MD renderings store is going to be the default store for burn-in since it's easiest to inspect with human agent" | once built, the JSON store is the default; SQLite until then                                                                                                                          |
| 2026-12-12 | Where slice-003 starts, 002a's code being only on slice-002's branch     | "if 002 has to go to main first for 3 to go, and it's going to take 2 a while, it's OK to branch from a subset"              | slice-003 takes slice-002 by merge (P20); 003a from `08b27a8`                                                                                                                         |
| 2026-12-12 | Split 003a?                                                              | "Four subslices"                                                                                                             | 003a1 each store on its own; 003a2 the format release; then 003a3 the JSON store and 003a4 the checks' verdict, side by side                                                          |
| 2026-12-12 | How formats.md (designed, not approved) is reviewed                      | "Whole, now, first"                                                                                                          | devalbo reads formats.md whole, cl-rp1 reviewing alongside, before any 003a plan is approved                                                                                          |
| 2026-12-12 | The JSON store's parity                                                  | "A third in the pair"                                                                                                        | the JSON store written by the same command as SQLite and Evolu, 002a2's `DevParityStore` widened to three; item 43's separate stores later                                            |
| 2026-12-12 | Who does the plans                                                       | "The default"                                                                                                                | cl-albo1 designs; cl-vk7 builds and writes the implementation plans; cl-rv1 verifies; cl-rp1 reviews the plans and each subslice whole; cl-ops1 carries hand-offs, reviews and merges |

## Goal

When its four subslices have landed on it: every command's scenarios run once per store, each
command's facts written all or none; every fact slice-002 and slice-003 add has its schema, the
stores changed once, a slice's states read from `dalbo/workflows.json`; the JSON store, files on
`records` with `.md` renderings, a third in parity and the default; and `dalbo all` runs every check
through moon at a commit, records the run, signed, and gives one verdict, with `runs` and
`verdict` to read them. Each subslice's plan says its own part in full.

## Done when

When the slice is done, as checkable criteria, each naming its proof: a contract entry (as
START-17), a validation step, or a test (devalbo, 2026-12-07: "one of hte most critical things
about a slice is to be able to define when it's done... or a defined subset of it, if you're
discovering it as you're working it"). A slice discovered as it's built names this round's subset,
"done for this round when …", and what turns up beyond it is a follow-up slice. Changing the list
is an amendment. The closeout ticks each against its proof; one unticked is finished, or moves to
a named follow-up slice.

- [ ] <a criterion>: <its proof>

## Design and contracts

The facts and their shapes, the interfaces, the commands and what they print, the brands, the
tests: what's agreed, numbered so steps and amendments can name it.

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

- **2026-12-12:** Started by devalbo onto slice-003's branch, `08b27a8`. Interviewed: split in four,
  formats.md reviewed whole first, the JSON store a third in the pair, the default people.
- **2026-12-12:** The four subslices added by devalbo: slice-003a1 (`d_Ijo6jv`), 003a2
  (`B_yWj0AF`), 003a3 (`tCYNqSA9`), 003a4 (`Vaq4XTBB`). 003a1 interviewed (its plan's rows): the
  default stays the pair until 003a3, sets for sqlite, evolu and parity, Evolu all or none if it
  can, its four done lines.
- **2026-12-12:** `formats.md` reviewed whole: cl-rp1's two rounds; then a fresh reader, no soul,
  interviewed devalbo (15 decisions and nits) and confirmed cl-albo1's edits in three looks, the
  last with no blockers (all kept on `records`, `slices/slice-003a/reviews/formats/`). Approved by
  devalbo at `bfeee85`: "i approve formats.md". Backlog item 66 (a candidate's checks by the
  packages and areas it touches) came of it, for 003c or after.
- **Next:** 003a1 started from its draft (devalbo's ask 3), its plan reviewed and approved; 003a2's
  plan drafted on the approved format.
