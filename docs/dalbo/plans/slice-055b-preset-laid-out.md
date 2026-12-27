# slice-055b: every test in packages/vitest-preset laid out in its three parts

Branch `slice-055b-preset-laid-out`. Decided by devalbo.

Affects: 37 test files in `packages/vitest-preset/tests/unit/`; `code-smells.approved.json`, `naked-types.approved.json`

**State: approved by devalbo,** 2026-12-27 (UTC), by cl-albo1, read against `main` at `6e0ce49cd105ac777d863c486d7b90b274a9fe69`. slice-055b, `skwZVdKq`.

## Why this slice

The second piece of slice-055, done as slice-055a was: cl-rp1 has its script and its way of working, and laid out 110 tests in about two minutes, the reading apart. This is 224, in the package most of our other packages' tests lean on.

## Interview

- devalbo, 2026-12-27: "create another smell reduction slice for rp1"; then "base it on the work from 57a", read by cl-albo1 as slice-055a, whose work is there, since slice-057a isn't built; then "it can maybe combine with earlier smell reduction slices/merge candidates because they should stack up nicely because no changes in behavior".
- devalbo, the same day, to cl-rp1, of splitting a block that would pass its limit: "why do you need approval to split files up? as long as the functionality is the same and code doesn't get too long, i think clankers should be able to clank".

## Goal

Whoever opens a test of `packages/vitest-preset` sees what it sets up, what it does and what it expects.

## Done when

- [x] **`no-aaa` is at none in `packages/vitest-preset`,** from 224, and its row is gone, so a new test there without its parts fails `pnpm check`. **Shown:** `code-smells --today` took the row off at `d0090da0`; a test planted with no parts then failed `code-smells`.
- [x] **No test has changed:** `same-tests.mjs`, slice-055a's, finds each test the same by its title and text, and names each heading that was split. The two files of Design 3 are shown apart. **Shown:** from `b2191452` to `d0090da0`, 37 files and 246 tests the same; `vitest list` gives the same 468 lines, headings apart, 24 of them under a new heading. The two files' types are `b77c5847` and `b2191452`, five lines.
- [x] No other count of any list has risen, and none is loosened. **Shown:** `pnpm check` passes at `d0090da0`; the other lists changed by two rows of `naked-types.approved.json`, both taken off.

## Design and contracts

### The subslices

This is one. A builder, and a reviewer who isn't the builder.

### The design

1. **As slice-055a,** its Design 1 to 5: only comments and blank lines are added; a part that isn't there isn't named; `// Act` is over the call that's tested; a test that would have to be written otherwise is left and named; a `describe` past 50 lines is split, without asking.
2. **A test that acts, checks and acts again** has its parts named again in order, as slice-055a had 7 of them.
3. **Two of the files have plain types,** `tags/inFeature.test.ts` and `tags/inTypeScript.test.ts`, so they come down to none and off the list, in a commit of their own before the laying out. The third on the list, `tests/helpers/tagged.ts`, isn't edited here unless those two need it, and then it's cleared too.
4. **One file is slice-031h1's too,** `pool/usualTime.test.ts`, 8 tests. That slice is held, so it's laid out here, and slice-031h1 takes it when it merges `main`.

5. **It's stacked on slice-055a:** its branch starts from slice-055a's, which is signed off, so the two share `code-smells.approved.json` with nothing to settle. If slice-055a has landed by the time this is built, `main` is merged in and nothing else changes. If it hasn't, one candidate can carry both, as cl-ops1 judges. slice-055a isn't held for this.

### What it changes, and what that reaches

- **Adds, reworks:** nothing that runs. **Takes out:** a row, and two files' rows.
- **Crosses:** slice-023c1, whose builder comes to this package's tests later, and takes `main` with this in it.
- **The guide's pages, and their words:** none; `style-guide.md` says it already.

## Implementation steps

1. The two files' plain types.
2. The 37 files, a folder at a time; `node packages/lint/bin/codeSmells.ts --today`.

## Validation

- **`same-tests.mjs`** over the 37 files, from step 1's commit to the head. It's shown failing on one changed value here too.
- As many tests pass as before, by their own titles; those in a split `describe` are named at the hand-off, since `tests:kept` calls them gone and added (item 334).
- `pnpm check`.

## Timings

- **The 37 files, the reading too:** about five minutes, 18:48 to 18:53 UTC, 2026-12-27, with the types, the splits and a mistake or two put right. Every test was read before, to name what each file tests, and every placing after.

Asked for: how long the 37 files took, the reading too, for the sizing of the 1,759 tests after them.

## Verification record

| Step | Commit     | Verified by         | Came back                        |
| ---- | ---------- | ------------------- | -------------------------------- |
| 1    | `b2191452` | cl-rp1, its builder | the types and `naked-types` pass |
| 2    | `d0090da0` | cl-rp1, its builder | `pnpm check` passed              |

## What went differently from the plan, and why

- **Step 1 is two commits:** the first, `b77c5847`, didn't typecheck, which I saw after committing it. `b2191452` puts it right, and `same-tests.mjs` is run from there.
- **Thirteen `describe`s were split, three of them under 50 lines:** laid out, they were long enough for `near-function-cap`, which is at none here and mustn't rise.
- **One `describe` wasn't split,** "the refusal" in `expected/expectedFailures.test.ts`: its constant `file` went above it instead, so its hook and its three tests stay together. `same-tests.mjs` now names a statement that moved, where it had refused any; on slice-055a it says what it did.
- **20 tests act more than once,** and have their parts named again, in order.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-27 (UTC):** asked for by devalbo, added, drafted.
- **2026-12-27 (UTC):** approved by devalbo, and given to cl-rp1.
- **2026-12-27 (UTC):** built by cl-rp1, at `d0090da0`.
- **Next:** reviewed.
