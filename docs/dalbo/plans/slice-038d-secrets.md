# slice-038d: dalbo's secrets code cleared of naked types

Branch `slice-038d-secrets`. Decided by devalbo.

Affects: `packages/dalbo`: `src/secrets/`, and its unit and property tests; `naked-types.approved.json`

**State: drafted** 2026-12-24 (UTC) by cl-albo1, from cl-ops1/535. **Approved by devalbo, 2026-12-24,** its smells too, 2026-12-27. Read against `main` at `6c08355dee517260be580b8b0d48d700e9144a9c`, slice-023b1 landed, 2026-12-27: 18 files are left of the 20, and 90 plain types. **It's to be part of [slice-052](../smells-to-zero/idea.md)** (devalbo, the same day: "i'd like to transfer 38d to one of them"); its id stays, and dalbo has it under slice-038 till a slice can be moved (item 330).

## Why this slice

`naked-types.approved.json` still allows 1,995 plain strings and numbers, in 395 files. These were picked at the 2026-12-24 daily.

## Interview

- devalbo, 2026-12-24: "i'd also like a daily todo to remove naked types from 20 files for that day"; "it might be better to go by code area".
- devalbo, the same day, asked in slice-038c's retro whether the day's 20 goes on: "yes, until we're at 0 or it's too hard to keep going".

## Goal

20 files of the code that keeps secrets out of dalbo's record have no plain `string` or `number` as a type, their rows are off the list, and it finds and withholds exactly what it did.

## Done when

- [ ] The 20 files named below have no naked type, and no row (`naked-types`).
- [ ] Any other listed file the change edits has none either (`naked-left.py`, and the review).
- [ ] **What's withheld is the same:** no test's expected value is changed, and the property tests pass on a fresh seed as well as the kept one.
- [ ] **No text is refused for its brand:** the text that's looked through may be empty, or hold any character, as today.
- [ ] The 20 files' smells are counted before and after, by kind, and each one left has why.
- [ ] How long it took, how many files it reached past the 20, and what was hard are written below.

## Design and contracts

### The subslices

One slice, whole: a builder, and one reviewer who isn't the builder, both named at its kickoff.

### The design

1. **The 18 still listed,** 90 naked types. `scan/asked` and `scan/repo` came off the list since, with other slices:
   - `src/secrets/`, 6 files, 24: `pendingBeside.ts`, `shapes.ts`, `unread.ts`, `withheld.ts`; in `scan/`, `allowed.ts` and `matches.ts`.
   - `tests/unit/secrets/`, 7 files, 36: `check`, `pendingBeside`, `shapes`, `unread`; in `scan/`, `committed`, `fakeScan.ts` and `row`.
   - `tests/property/secrets/`, 5 files, 30: `generated`, `generators.ts`, `scrubKeeps`, `scrubLeaks` and `scrubPlaces`.
2. **The one danger is a brand that refuses.** `secretsIn` is given whatever a command or a file held. A brand with a rule, as one that isn't empty or has no line ends, would throw where today the secret is found. So the text that's looked through has a brand that takes any string, and a test gives it an empty one and one with odd characters. Where a secret starts and ends is a whole number from 0, and `inlineAt`'s -1 for "nowhere" is said by its type.
3. **By the style guide's brands:** one that's there already is used where it means the same thing; a new one says what it is, and has a name nobody else has (item 288).
4. **Types, then smells, and nothing else.** No pattern is touched, and nothing beside the 20 is tidied.
5. **It may reach one listed file that uses these,** `sliks/reads/looks.ts`, 4 more; `recording/scrub.ts` and `recording/marks.ts` are off the list since. One that's edited is cleared, and counted apart.
6. **Left for another day:** the secrets scan's integration steps, 64 in five files, and `tests/helpers/across/secrets.ts`, 6.
7. **Its 20 files are cleared of smells too,** an amendment since it was approved (devalbo, 2026-12-24, to cl-ops1: "we need a smells routine like we have for types to reduce their count each day"). The 23 smells of `code-smells.approved.json`, in those 20 files alone, their rows lowered in the same commit. **In a commit of its own, after the types,** so a reviewer reads one kind of change at a time. A smell goes by the code being put right, never by a rule or a cap changed; one that's better left is left, and said why below. The kinds of import smell are left for slice-051. `node packages/lint/bin/codeSmells.ts --today` lowers both lists now, the smells' and `lint-counts.approved.json` (slice-023b1); no row in either goes up.
8. **How it lands:** with a slice in `packages/dalbo`, or when nothing else waits, as slice-038c's retro has it. cl-ops1 says which.

## Implementation steps

1. The types, `src/` first; their rows off.
2. The smells, and their rows lowered; the hand-off.

## Validation

`pnpm check`; the property tests of `packages/dalbo` once more, on a fresh seed; `pnpm check:all` once, on its candidate.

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

- **2026-12-24 (UTC):** the files picked by cl-ops1 at the daily, drafted by cl-albo1.
- **2026-12-24 (UTC):** **approved by devalbo:** "Approve (Recommended)".
- **2026-12-24 (UTC), 14:31:** added to dalbo, slice-038d `zhMNBjTU`.
- **2026-12-24 (UTC), amended:** its files' smells taken in, from cl-ops1/560; to be approved by devalbo.
- **2026-12-27:** **the smells approved by devalbo:** "types and smells" (ask 112). On `main` at `8fdbdea6`, 18 of the 20 files are still listed, 90 plain types and not 95: the list is read again at its kickoff.
- **2026-12-27 (UTC):** read against `main` at `770e7a53`: 18 files, 90 plain types. To go under slice-052, by devalbo's word.
- **Next:** to be started, and handed to the build coordinator.
