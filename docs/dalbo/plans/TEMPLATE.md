# slice-NNN: <title>

Branch `slice-NNN-<short>`. Built by <clanker>, signing as `<short form>`. Decided by devalbo.

Affects: <the packages and layers this slice changes, its lowest first, as `packages/dalbo`: facts, then commands>

How to use this template: copy it, fill in the title, and write each section from the interview;
or give only the title, `dalbo slice start <slice> --title "<title>"`, and dalbo drafts it from here
(leaving this note out, and the date filled in).
Leave `slice-NNN` and `<short>` as they are (or fill in both: a branch line naming a slice but
still saying `<short>` is refused): `dalbo slice start <slice> --plan-from <file>` fills
them in with the slice's id and short name, and writes the plan to
`docs/dalbo/plans/slice-NNN-<short>.md` for the branch's first commit. Every `##` heading stays, in order, as it's written
here: none added, renamed or taken out (`slice start` refuses a plan whose headings aren't these).
Until backlog item 40, this is the only form `slice start` takes: a plan written to the templates on
`records` is refused (`PLAN_INVALID`).
The Affects line stays after the branch line: what the slice changes, lowest layer first, since
that's what a change costs to check (from bfg's "Splitting work, and landing it together").
A heading may end in one note in brackets (`## Interview (devalbo's answers, 2026-12-06)`).
What a heading needs explaining goes in its section's first lines; `###` headings inside a section
are the plan's own.

This document is the story of the branch: why it was made, what was decided, how the work went,
and how it ended, landed or stopped. The plan proper (design and contracts, implementation,
validation) is approved before work starts; once it has, it changes only by amendments agreed with
devalbo, and what goes otherwise is assessed in "What went differently from the plan, and why"
(docs/AGENT_CONDUCT.md §13).

**State: drafted <date>, not approved yet.**

## Why this slice

What's wrong or missing without it, and what it gives. The backlog item it was promoted from.

## Interview

Every answer that decides this slice, a row each, quoted in the maintainer's words and dated.
Answers carried from earlier plans are rows too, with their dates; several interviews are rows
with different dates. Whether the slice should be split, and how, is always asked.

| When | Asked | Answered, in their words | Leads to |
| ---- | ----- | ------------------------ | -------- |

## Goal

What the slice does when it's done, in a few lines: the command, the fact, the change, as someone
using it would see it.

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
(devalbo, 2026-12-06: "we should be updating docs with these types of notes and making sure diagrams/flows are inline with them or being updated with them"): the command catalog first, each command added, changed or replaced, then the data pages, README, features and processes (devalbo, 2026-12-14: "yes, add catalog and other doc updates part of standard slice review/implementation work"). The last are the docs review, which checks them, then validation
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

Written after the land, by the plan reviewer, who coordinates the closeout and the retro (devalbo, 2026-12-20: "let's
have plan reviewer coordinate closeouts and retros going forward"), in `closeout.md` in the slice's folder on `records` (devalbo,
2026-12-15: "Closeout shouldn't really go until the land is completed into main"; merging.md 5); a slice stopped
unlanded is closed out the same way. It holds: each
"Done when" criterion ticked against its proof (or finished, or moved to a named follow-up), the
branch and its commits, the final `pnpm check`, the validation, changes from the plan, the merge,
the landing, every fact about the slice from the store, the docs review, and what's left (which
becomes subslices).

## Retro

Written after the closeout by the plan reviewer, in `retro.md` beside it, from each peer's notes, kept as the slice goes
in `retro-notes/by-<agent>.md` in the slice's folder on `records` (merging.md 5).

## Review

The reviewers' reports, their answers, the last round, and the maintainer's answer to each finding
(a fix, an amendment or a follow-up subslice), verbatim and dated, as
[the reviewers' briefs](../review-briefs.md) have them. A slice not reviewed on its own says so
here, and where its work was reviewed (with its parent, say).

## The story so far

Dated entries; resume from the last.

- **<date>:** Drafted from the interview.
- **Next:** the plan approved.
