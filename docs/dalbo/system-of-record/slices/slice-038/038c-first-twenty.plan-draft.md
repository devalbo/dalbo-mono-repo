# slice-038c: the first 20 files cleared of naked types

Branch `slice-038c-first-twenty`. Decided by devalbo.

Affects: `packages/limits`, its code and its tests; `naked-types.approved.json`

**State: approved** 2026-12-24 (UTC) by devalbo: "yes", asked "Do you approve slice-038c's plan?", at blob `a53d8904df987eeffbb9706c6f87a326826a9af1`. Drafted the same day by cl-albo1, from cl-vk7/414 and 416. Part of [slice-038](plan-draft.md). It needed slice-038b's list, on `main` since `37f5d7f6`; the 20 still hold 61 there.

## Why this slice

`naked-types.approved.json` lists 605 files with plain strings and numbers in them, and nothing brings that down but somebody doing it.

## Interview

- devalbo, 2026-12-24, to cl-vk7: "is there a slice 38c? i'd like to clear out 20 files as a followon for 38b"; of which 20, "just pick 20 random", then "actually, it might be better to go by code area".
- And: "i'd also like a daily todo to remove naked types from 20 files for that day". This is the first day's.

## Goal

20 files of `packages/limits` have no plain `string` or `number` as a type, their rows are off the list, and nothing the package does has changed.

## Done when

- [ ] The 20 files named below have no naked type, and no row (`naked-types`).
- [ ] Any other listed file the change edits has none either (`naked-left.py`, and the review).
- [ ] The package's checks give the same output and exit codes on this repo as before (by hand, set beside each other).
- [ ] How long it took, how many files it reached past the 20, and what was hard are written below, for the days after.

## Design and contracts

### The subslices

One slice, whole: a builder, and one reviewer who isn't the builder, both named at its kickoff.

### The design

1. **Why `packages/limits` first:** no other package uses it, so a type changed there makes no other package's file an edited one. **One file outside does,** the root's `oxlint.config.ts`, which is listed at 7: if `lint.ts`'s types reach it, its 7 go too, counted apart. It shows what 20 files cost before a day's 20 reach further.
2. **The 20,** 61 naked types:
   - `src/`, 11 files, 37: `folderSizes/check.ts`, `command.ts` and `sizes.ts`; `limitsApproved/check.ts` and `command.ts`; `packageRules/check.ts`, `command.ts` and `rules.ts`; `lint.ts`; `ports.ts`; `report.ts`.
   - `tests/helpers/`, 3 files, 14: `fakePorts.ts`, `fences/linted.ts`, `fences/rows.ts`.
   - `tests/unit/`, 6 files, 10: `folderSizes/`'s `check`, `command` and `sizes`; `gitList`; `limitsApproved/`'s `check` and `command`.
3. **By the style guide's brands:** one that's there already is used where it means the same thing; a new one says what it is. None is made just to pass the check, as one brand for every string would be.
4. **Types alone.** Nothing is renamed, moved or tidied beside it.
5. **The package's other listed files** are cleared too where the change edits them, counted apart, and else are the start of the next day's.

## Implementation steps

1. The files, `src/` first; their rows off; the hand-off.

## Validation

`pnpm check`, then `pnpm check:all` once, on its candidate.

## Timings

None: nothing it runs changes.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-24 (UTC):** asked for by devalbo, proposed by cl-vk7, drafted by cl-albo1.
- **2026-12-24 (UTC):** shown to devalbo with its code, and approved.
- **2026-12-24 (UTC), 00:55:** added to dalbo as slice-038c, `PQDKyLF7`.
- **2026-12-24 (UTC):** put first by devalbo: "let's get 38c going now just to exercise the process".
- **Started 2026-12-24 (UTC), 01:14; the plan is on its branch now,** and this draft is kept as it was. It was: started from `main` at `37f5d7f6`; handed to cl-ops1, who names its builder and its reviewer.
