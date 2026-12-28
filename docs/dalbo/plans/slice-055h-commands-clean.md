# slice-055h: the tests of dalbo's commands cleaned of every smell but their imports

Branch `slice-055h-commands-clean`. Decided by devalbo.

Affects: 46 files in `packages/dalbo/tests/unit/commands/`, their helpers with them; `code-smells.approved.json`, `lint-counts.approved.json`, `naked-types.approved.json`

**State: built, for its review,** at `75cceaa1`, 2026-12-28 (UTC). **Approved by devalbo,** 2026-12-27 (UTC), "yes" (ask 149); the first version, by cl-albo1, read against `main` at `0cd5b774c86405ba228173cba5f607cae3e69da0`. slice-055h, `1r9sm1HI`. Designs 4 and 5 changed that day, so it can start now.

## Why this slice

A piece of slice-055, done as slice-055c was, by the same script and the same way of working. With the four asked for together, every section with tests still to lay out has a slice.

## Interview

- devalbo, 2026-12-27: "we should probably make some more cleanup subslices... how about 4 more?"
- devalbo, the same day, of each clearing: "it can maybe combine with earlier smell reduction slices/merge candidates because they should stack up nicely because no changes in behavior".
- devalbo, the same day: "are the sections being ratcheted down for everything, or just plain types?"; "i'm wondering if it's better to clean up a whole section entirely, or do a single type of cleaning across the repo type by type?"; then "yes", to both: what a script can do goes by type, and what has to be read goes by section.

## Goal

Whoever opens one of these files finds nothing in it that somebody has to think about to clean. What's left, its imports and four lint rules, a script does.

## Done when

- [x] **None of these is left in these files,** but one named in the plan with why it stays:

  | What                                                                                                      | Here now        |
  | --------------------------------------------------------------------------------------------------------- | --------------- |
  | tests whose three parts aren't named (`no-aaa`)                                                           | 358             |
  | the other code smells: `as-const`, `let`, `unknown`, `loose-shape` and the rest, but what Design 3 leaves | 53              |
  | plain types                                                                                               | 33, in 17 files |
  | what the lint's design rules flag, but what Design 3 leaves                                               | 178             |

  Left: 14 files' counts of what they take in, and five `valid-expect`, named below with why. By the lint, `naked-types` and `naked-left.py`, at `75cceaa1`.

- [x] **No test says anything else than it did:** no expected value, title or number of tests is changed by the cleaning, and `same-tests.mjs`, slice-055a's, finds each test the same across the laying out. The 422 titles are the ones there were, and `same-tests.mjs` finds 351 tests the same from `eb16d2c2` to `75cceaa1`; it failed on one value changed on purpose.
- [x] No count of any list has risen, and none is loosened. `code-smells`, `lint-counts` and `naked-types` pass, by `--today`, and two folders' rows in `folder-sizes.approved.json` came down, 23 to 20 and 14 to 13.

## Design and contracts

### The subslices

This is one. A builder, and a reviewer who isn't the builder.

### The design

1. **Two commits, or two runs of them, never mixed.** First the cleaning that changes code: plain types, the other smells, the lint's. It's read as code, every line. Then the laying out, which adds comments and blank lines alone and is read as slice-055a's was, its Design 1 to 5. A test that acts, checks and acts again has its parts named again, in order.
2. **One that can't go without the test being made otherwise, or a helper being designed, is left and named,** with why: a `@ts-expect-error` that is itself what's tested, for one. A file or a function near its cap is split, without asking.
3. **Left, as each is done over the whole repo at once:**
   - **the imports:** `parent-import`, `deep-import`, `folder-reach` and `entry-exported-in-tests`, slice-051's, and `folder-reach` after it;
   - **four lint rules that are one rewrite each, 843 finds here:** `prefer-strict-equal`, `await-stands-alone`, `prefer-expect-resolves` and `no-await-expression-member`, by a script, in slice-057. A line changed for another reason has them put right where it's changed.
   - **what slice-023k puts in its bucket for later,** where that has landed;
   - **what only layout is,** blank lines and the like, which has no row.
4. **Every file of the section is in.** slice-033c is in this branch already, by slice-055d's, and slice-045d changes none of these files, so it waits for neither. The counts are taken again as it's begun, with `main` merged in first.
5. **It starts from slice-055d's branch, as slices 055e to 055i each do,** so none waits for another: devalbo, 2026-12-27: "i need the smell reduction slices started for rp1". They meet in the three approved lists alone, brought to the day's counts by `--today`. It lands after slices 033c and 055d.

### What it changes, and what that reaches

- **Adds:** nothing. **Reworks:** tests and their own helpers, never `src/`: one that needs `src/` changed is left and named. **Takes out:** 17 files' rows of plain types; rows of the other two lists are lowered.
- **Crosses:** slice-023c1, which changes some of the same files; whichever lands second takes `main` with the other in it; slice-051, which changes import lines alone.
- **The guide's pages, and their words:** none; `style-guide.md` says it already.

## Implementation steps

1. The cleaning that changes code, a folder at a time.
2. The laying out, a folder at a time; `node packages/lint/bin/codeSmells.ts --today` with each step.

## Validation

- **`same-tests.mjs`** over the 46 test files, from step 1's commit to the head. It's shown failing on one changed value here too.
- As many tests pass as before, by their own titles; those in a split `describe` are named at the hand-off, since `tests:kept` calls them gone and added (item 334).
- `pnpm check`.

## Timings

- **The cleaning:** about 46 minutes, 01:33 to its last commit at 02:20 UTC, 2026-12-28, three reviews' messages answered in between, and some of it waiting for a test run behind a candidate's.
- **The laying out:** done by the script, in under a minute each time; saying what it does to the tests it gets wrong, and reading what it chose for all 347, took about 10 minutes of the time above.

## Verification record

| Step                                            | Commit                 | Verified by         | Came back                                                                                       |
| ----------------------------------------------- | ---------------------- | ------------------- | ----------------------------------------------------------------------------------------------- |
| 1, results read by a function                   | `55afc7bc`             | cl-rp1, its builder | the static checks and the commands' 499 unit tests passed                                       |
| 1, plain types                                  | `0ff97e4e`             | cl-rp1              | the same                                                                                        |
| 1, the rest of the finds                        | `f9db3e21`             | cl-rp1              | the same                                                                                        |
| 1, files and blocks split                       | `2ea5c7ef`, `eb16d2c2` | cl-rp1              | the static checks passed; its tests, by the whole check at the head                             |
| 2, the laying out                               | `75cceaa1`             | cl-rp1              | `same-tests.mjs`: 351 tests, 0 not the same                                                     |
| both, whole                                     | `c17b8cb9`             | cl-rp1              | `pnpm check` passed, its tests in 23 m 42 s, most of it waiting for workers                     |
| `main` with slices 055e, 023c1, 059 and 055f in | `a8f2c6a4`             | cl-rp1              | the static checks passed; the commands' unit tests, 499, passed at `fd4b9ea5`                   |
| `main` with slices 033d1 and 055g in            | `921c4440`             | cl-rp1              | every static check passed; the commands' unit tests, 499, passed; the whole check not run again |

## What went differently from the plan, and why

- **What's left, with why:**
  - 14 files take in more than ten others, 11 to 17 of them (`max-dependencies`). A command's test sets up stores, a config and a run, each from its own helper. Getting under ten means a file that only passes others on, which hides the count and helps no reader. `importRows` took in 20, and its two halves take in 17 and fewer than eleven;
  - five `valid-expect`, a message given to `expect`: slice-023k's, for later (Design 3).
- **Nine files were split in two, by what they test,** since each would have passed 300 lines once laid out. What both halves use is in a helper beside them, with nothing in it changed but return types. `commands/` and `commands/store/` may only shrink, so the halves are in folders:

  | Was                | Now, with its helper                                         |
  | ------------------ | ------------------------------------------------------------ |
  | `sliceSet`         | `slices/sliceSet`, `slices/sliceSetOwner`, `slicesToSet.ts`  |
  | `planFile`         | `slices/planFile`, `slices/planLines`, `plansWritten.ts`     |
  | `sliceStart`       | `slices/sliceStart`, `slices/sliceStartNamed`                |
  | `signing`          | `signed/signing`, `signed/signingRefused`, `makings.ts`      |
  | `store/migrate`    | `store/migrating/migrate`, `migrateFails`, `storesBehind.ts` |
  | `store/import`     | `store/importing/import`, `importRefused`, `zipsImported.ts` |
  | `store/importRows` | `store/importing/importRows`, `importOlder`, `rowFiles.ts`   |
  | `store/init`       | `store/init/init`, `initAgain`, `foldersSeen.ts`             |
  | `store/judged`     | `store/judged/judged`, `judgedChoice`, `said.ts`             |

  Two more gave up a part: `slicePurpose` to `starting/purpose`, with `starting/purposeAdded.ts`, and `sliceView` to `starting/branchSeen`.

- **About fifty `describe`s were split too,** so `tests:kept` will call those tests gone and added (item 334). No title changed.
- **`main` was merged in after the whole check,** with one test file to decide: `store/judged.test.ts`, split in two here, where slice-023c1 had moved one import. The import is moved in `store/judged/judged.test.ts`.
- **And again once slices 033d1 and 055g had landed,** with two files split here to decide, `store/judged.test.ts` and `store/migrate.test.ts`. slice-033d1 had them say who had the lock: the new line is in `store/judged/judgedChoice.test.ts` and `store/migrating/migrateFails.test.ts`, whose lock is made by `lockedBySomebody` now, as `main` has it. The two old files are gone, as they were here.
- **`dataOf` and `errorOf` are new in `helpers/plainError.ts`:** a result's data, or its refusal, the test failing where it's the other. They take the place of `result.success && …` in what's checked, a conditional in a test, and say the refusal where a run was refused.
- **Checks were made one where they looked at the same thing,** for the limit of five a test: each value checked before is in the one that's there now.
- **`facts import`'s check of what each store holds is closer than it was:** the whole fact and its author, where it was the kind, the slice and the author.
- **One test's setup nobody used is gone,** in `starting/purpose.test.ts`, "refuses it when its parent's branch isn't there, or it isn't added": a store made ready and never looked at. No check went with it.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-27 (UTC):** asked for by devalbo, drafted, counted.
- **2026-12-27 (UTC):** added to dalbo.
- **2026-12-27 (UTC):** approved by devalbo, "yes".
- **2026-12-28 (UTC):** started, built, and handed off.
- **Next:** its review, by cl-vk7.
