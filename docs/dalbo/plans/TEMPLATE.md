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
(devalbo, 2026-12-06: "we should be updating docs with these types of notes and making sure diagrams/flows are inline with them or being updated with them"). The last are the docs review, which checks them, then validation
and the closeout.

## Validation

### 1. Automated

`pnpm check`: typecheck, lint, format, coverage at 100%, every package.

### 2. Commands the maintainer runs

In a store of its own (`DALBO_STORE_DIR`) and, when git is touched, a scratch clone, so the real
repo and store get no validation's facts or branches.

A block per step, so each has its own copy button (devalbo, 2026-12-06: "can you break the
different steps … into multiple code sections so i can copy/paste button each of them?"): the
step's words as text, what to run and what should come back, then its commands in a block of their
own. A step done by hand (running commands dalbo printed) has words and no block. The first step
begins `nvm use 26`, so dalbo's refusal of an older Node is never what's met first; timings are taken with `DALBO_TIMINGS=1`, not `time`. The last step cleans up
with `rm -rf`, as git's objects are read-only and `rm -r` asks about each one, and unsets
`SCRATCH` so it can't be removed again by mistake:

````text
**1.** A scratch clone of the branch and a store of its own. Comes back: nothing but pnpm's install.

```sh
nvm use 26
SCRATCH=$(mktemp -d)
…
export DALBO_STORE_DIR="$SCRATCH/store" DALBO_AUTHOR=devalbo
unset DALBO_STORE
```

**2.** … Comes back: "…".

```sh
DALBO_TIMINGS=1 pnpm dalbo …
```

**N.** Clean up.

```sh
cd; rm -rf "$SCRATCH"; unset DALBO_STORE_DIR DALBO_AUTHOR SCRATCH
```
````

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

- **<date>:** Drafted from the interview.
- **Next:** the plan approved.
