# slice-055e: dalbo's recording, adapters, commits and pages tests cleaned of every smell but their imports

Branch `slice-055e-recording-clean`. Decided by devalbo.

Affects: 47 test files in `packages/dalbo/tests/unit/`: `recording/`, `adapters/`, `commits/` and `pages/`; `code-smells.approved.json`, `lint-counts.approved.json`, `naked-types.approved.json`

**State: built, for its review,** at `2e88ddda`, 2026-12-28 (UTC). **Approved by devalbo,** 2026-12-27 (UTC), "yes" (ask 145); the second version, by cl-albo1, read against `main` at `625ac3849fd0e0baa99693931e085d245bc9817d`. slice-055e, `ytL3eieY`. Designs 4 and 5 changed that day, so it can start now.

## Why this slice

A piece of slice-055, done as slices 055a and 055b were, by the same script and the same way of working. dalbo's own tests are the most of what's left.

## Interview

- devalbo, 2026-12-27: "any more code smell chunks for rp1?"; then, shown this and what else is free, "let's make a list of 3".
- devalbo, the same day, of each clearing: "it can maybe combine with earlier smell reduction slices/merge candidates because they should stack up nicely because no changes in behavior".
- devalbo, the same day: "are the sections being ratcheted down for everything, or just plain types?"; "i'm wondering if it's better to clean up a whole section entirely, or do a single type of cleaning across the repo type by type?"; then "yes", to both: what a script can do goes by type, and what has to be read goes by section, these three first.

## Goal

Whoever opens one of these files finds nothing in it that somebody has to think about to clean. What's left, its imports and four lint rules, a script does.

## Done when

- [x] **None of these is left in these files,** but one named in the plan with why it stays:

  | What                                                                                                      | Here now        |
  | --------------------------------------------------------------------------------------------------------- | --------------- |
  | tests whose three parts aren't named (`no-aaa`)                                                           | 309             |
  | the other code smells: `as-const`, `let`, `unknown`, `loose-shape` and the rest, but what Design 3 leaves | 39              |
  | plain types                                                                                               | 71, in 26 files |
  | what the lint's design rules flag, but what Design 3 leaves                                               | 106             |

  Left: nine finds of two lint rules, named below with why. By the lint, `naked-types` and `naked-left.py`, at `2e88ddda`.

- [x] **No test says anything else than it did:** no expected value, title or number of tests is changed by the cleaning, and `same-tests.mjs`, slice-055a's, finds each test the same across the laying out. The 374 titles are the ones there were, and `same-tests.mjs` finds 337 tests the same from `05d7b952` to `e1004c7a`; it failed on one value changed on purpose.
- [x] No count of any list has risen, and none is loosened. `code-smells`, `lint-counts` and `naked-types` pass, by `--today`.

## Design and contracts

### The subslices

This is one. A builder, and a reviewer who isn't the builder.

### The design

1. **Two commits, or two runs of them, never mixed.** First the cleaning that changes code: plain types, the other smells, the lint's. It's read as code, every line. Then the laying out, which adds comments and blank lines alone and is read as slice-055a's was, its Design 1 to 5. A test that acts, checks and acts again has its parts named again, in order.
2. **One that can't go without the test being made otherwise, or a helper being designed, is left and named,** with why: a `@ts-expect-error` that is itself what's tested, for one. A file or a function near its cap is split, without asking.
3. **Left, as each is done over the whole repo at once:**
   - **the imports:** `parent-import`, `deep-import`, `folder-reach` and `entry-exported-in-tests`, slice-051's, and `folder-reach` after it;
   - **four lint rules that are one rewrite each, 592 finds here:** `prefer-strict-equal`, `await-stands-alone`, `prefer-expect-resolves` and `no-await-expression-member`, by a script, in slice-057. A line changed for another reason has them put right where it's changed.
   - **what only layout is,** blank lines and the like, which has no row.
4. **Every file of the section is in,** the five left out before among them: slice-033c is in this branch already, by slice-055d's, and slice-045d changes none of them. The counts are taken again as it's begun, with `main` merged in first.
5. **It starts from slice-055d's branch, as slices 055e to 055i each do,** so none waits for another: devalbo, 2026-12-27: "i need the smell reduction slices started for rp1". They meet in the three approved lists alone, brought to the day's counts by `--today`. It lands after slices 033c and 055d.

### What it changes, and what that reaches

- **Adds:** nothing. **Reworks:** tests and their own helpers, never `src/`: one that needs `src/` changed is left and named. **Takes out:** 26 files' rows of plain types; rows of the other two lists are lowered.
- **Crosses:** slice-023c1, whose builder comes to dalbo's tests later and takes `main` with this in it; slice-051, which changes import lines alone.
- **The guide's pages, and their words:** none; `style-guide.md` says it already.

## Implementation steps

1. The cleaning that changes code, a folder at a time.
2. The laying out, a folder at a time; `node packages/lint/bin/codeSmells.ts --today` with each step.

## Validation

- **`same-tests.mjs`** over the 47 files, from step 1's commit to the head. It's shown failing on one changed value here too.
- As many tests pass as before, by their own titles; those in a split `describe` are named at the hand-off, since `tests:kept` calls them gone and added (item 334).
- `pnpm check`.

## Timings

- **The cleaning:** about 14 minutes, 00:46 to its commit at 01:00 UTC, 2026-12-28, for 47 files, with polls answered in it. When it began is from this session's notes, so it's an estimate.
- **The laying out:** about 8 minutes, 01:00 to its commit at 01:08 UTC, with the blocks split for it. Moving the timings' folder after the first `pnpm check` is outside both.

## Verification record

| Step                   | Commit                             | Verified by         | Came back                                            |
| ---------------------- | ---------------------------------- | ------------------- | ---------------------------------------------------- |
| 1, the cleaning        | `e898943b`                         | cl-rp1, its builder | the four folders' unit tests passed                  |
| 1, the splits          | `918dfde0`, `41d73ed3`, `05d7b952` | cl-rp1              | the static checks passed, at `e1004c7a`              |
| 2, the laying out      | `e1004c7a`                         | cl-rp1              | `same-tests.mjs`: 337 tests, 0 not the same          |
| 2, the timings' folder | `2e88ddda`                         | cl-rp1              | `pnpm check` passed, static 1 m 30 s, then its tests |

## What went differently from the plan, and why

- **Nine finds are left, each with why:**
  - five files take in more than ten others (`max-dependencies`): `adapters/facts/json`, `adapters/facts/overParity`, `adapters/timings/stores`, `commits/checkpoint/given` and `recording/usage/measuresKept`. Each needs what it takes in, and splitting them again would spread one subject over more files;
  - four lines of `adapters/node/context.test.ts` set whether `process.stdout` and `process.stderr` are terminals (`no-assign-onto-existing`). Setting it another way is a helper to design (Design 2).
- **Eight files were split,** for their length or for what they take in: `recording/run`, `scrub`; `adapters/facts`, `git`, `node` and `timings`; `commits/checkpoint`; and `pages/store/throughTheStore` (its `pagesRewritten`). `recording/scrubWithin` moved to `scrub/within`.
- **`describe`s were split too,** so `tests:kept` will call those tests gone and added (item 334). No title changed.
- **The timings' tests were moved after the laying out,** at `2e88ddda`: their shared clock had made `tests/helpers` one file more than its limit, which the first `pnpm check` found. No test changed.
- **Two refusals that passed on any throw now name it:** a tool that isn't there, `ENOENT`, and a config that can't be read, `ConfigInvalid`. A checkpoint's refusals are matched by `toMatch`, the same words. Calls counted by hand are counted by a mock.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-27 (UTC):** asked for by devalbo, added, drafted.
- **2026-12-27 (UTC), the second version:** the whole section cleaned, by devalbo, in place of its layout and plain types alone. Counted on `main` at `625ac384`.
- **2026-12-27 (UTC):** approved by devalbo, "yes".
- **2026-12-28 (UTC):** started, built, and handed off.
- **Next:** its review, by cl-rv1.
