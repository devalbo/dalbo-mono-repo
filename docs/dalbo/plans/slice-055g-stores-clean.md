# slice-055g: the three stores' own tests cleaned of every smell but their imports

Branch `slice-055g-stores-clean`. Decided by devalbo.

Affects: 42 files in `packages/store-json/tests/`, `packages/store-sqlite/tests/` and `packages/store-evolu/tests/`, their helpers with them; `code-smells.approved.json`, `lint-counts.approved.json`, `naked-types.approved.json`

**State: built, for its review,** at `847aae66`, 2026-12-28 (UTC). **Approved by devalbo,** 2026-12-27 (UTC), "yes" (ask 149); the first version, by cl-albo1, read against `main` at `0cd5b774c86405ba228173cba5f607cae3e69da0`. slice-055g, `VQdvyoNh`. Designs 4 and 5 changed that day, so it can start now.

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
  | tests whose three parts aren't named (`no-aaa`)                                                           | 204             |
  | the other code smells: `as-const`, `let`, `unknown`, `loose-shape` and the rest, but what Design 3 leaves | 44              |
  | plain types                                                                                               | 78, in 26 files |
  | what the lint's design rules flag, but what Design 3 leaves                                               | 107             |

  Left: eight finds, named below with why. By the lint, `naked-types` and `naked-left.py`, at `847aae66`.

- [x] **No test says anything else than it did:** no expected value, title or number of tests is changed by the cleaning, and `same-tests.mjs`, slice-055a's, finds each test the same across the laying out. The 259 titles are the ones there were, and `same-tests.mjs` finds 207 tests the same from `1bb4b775` to `847aae66`; it failed on one value changed on purpose.
- [x] No count of any list has risen, and none is loosened. `code-smells`, `lint-counts` and `naked-types` pass, by `--today`.

## Design and contracts

### The subslices

This is one. A builder, and a reviewer who isn't the builder.

### The design

1. **Two commits, or two runs of them, never mixed.** First the cleaning that changes code: plain types, the other smells, the lint's. It's read as code, every line. Then the laying out, which adds comments and blank lines alone and is read as slice-055a's was, its Design 1 to 5. A test that acts, checks and acts again has its parts named again, in order.
2. **One that can't go without the test being made otherwise, or a helper being designed, is left and named,** with why: a `@ts-expect-error` that is itself what's tested, for one. A file or a function near its cap is split, without asking.
3. **Left, as each is done over the whole repo at once:**
   - **the imports:** `parent-import`, `deep-import`, `folder-reach` and `entry-exported-in-tests`, slice-051's, and `folder-reach` after it;
   - **four lint rules that are one rewrite each, 469 finds here:** `prefer-strict-equal`, `await-stands-alone`, `prefer-expect-resolves` and `no-await-expression-member`, by a script, in slice-057. A line changed for another reason has them put right where it's changed.
   - **what slice-023k puts in its bucket for later,** where that has landed;
   - **what only layout is,** blank lines and the like, which has no row.
4. **Every file of the section is in.** slice-033c is in this branch already, by slice-055d's, and slice-045d changes none of these files, so it waits for neither. The counts are taken again as it's begun, with `main` merged in first.
5. **It starts from slice-055d's branch, as slices 055e to 055i each do,** so none waits for another: devalbo, 2026-12-27: "i need the smell reduction slices started for rp1". They meet in the three approved lists alone, brought to the day's counts by `--today`. It lands after slices 033c and 055d.
6. **Each store by itself, in commits of its own:** the JSON store, then SQLite's, then Evolu's, the cleaning and the laying out of each (devalbo, 2026-12-27, asked "should each store be its own?" and then whether one slice with each store committed apart would do: "yes"). So the reviewer signs off one at a time, and one that's stuck is left for a later piece, and the other two land. **What two of them both have is cleaned the same way in each:** `helpers/storage.ts` and `unit/sharedStore.test.ts` in all three, `helpers/otherDalbo.ts` in SQLite's and Evolu's.

### What it changes, and what that reaches

- **Adds:** nothing. **Reworks:** tests and their own helpers, never `src/`: one that needs `src/` changed is left and named. **Takes out:** 26 files' rows of plain types; rows of the other two lists are lowered.
- **Crosses:** slice-023c1, which changes some of the same files; whichever lands second takes `main` with the other in it; slice-051, which changes import lines alone.
- **The guide's pages, and their words:** none; `style-guide.md` says it already.

## Implementation steps

1. The JSON store: the cleaning, then the laying out, 98 tests.
2. SQLite's, the same, 59.
3. Evolu's, the same, 47. `node packages/lint/bin/codeSmells.ts --today` with each step.

## Validation

- **`same-tests.mjs`** over the 35 test files, for each store, from its cleaning's commit to its laying out's. It's shown failing on one changed value here too.
- As many tests pass as before, by their own titles; those in a split `describe` are named at the hand-off, since `tests:kept` calls them gone and added (item 334).
- `pnpm check`.

## Timings

- **The cleaning:** about 13 minutes, 01:16 to its last commit at 01:29 UTC, 2026-12-28: the JSON store's to 01:21, SQLite's to 01:25, Evolu's to 01:29, slice-055f's laying out done in between.
- **The laying out:** about 1 and a half minutes, to 01:31 UTC, by the script, what it does to each test having been written during the cleaning.

## Verification record

| Step                                            | Commit                             | Verified by         | Came back                                                                                          |
| ----------------------------------------------- | ---------------------------------- | ------------------- | -------------------------------------------------------------------------------------------------- |
| 1, the JSON store's                             | `fb29987a`                         | cl-rp1, its builder | the static checks and its unit tests passed                                                        |
| 1, SQLite's                                     | `dadeb59b`                         | cl-rp1              | the same, 180 tests                                                                                |
| 1, Evolu's                                      | `d975a3a0`                         | cl-rp1              | the same, 95 tests                                                                                 |
| 1, two moves                                    | `1bb4b775`                         | cl-rp1              | by the whole check, at `847aae66`                                                                  |
| 2, the laying out                               | `dc06c933`, `8b043087`, `847aae66` | cl-rp1              | `same-tests.mjs`: 207 tests, 0 not the same; then `pnpm check` passed                              |
| `main` with slices 055e, 023c1, 059 and 055f in | `da2fe58e`                         | cl-rp1              | the static checks and the three stores' 609 unit tests passed, coverage at 100%; not a whole check |

## What went differently from the plan, and why

- **Eight finds are left, each with why:**
  - six of `require-hook`: `sharedStore.test.ts` of each store, `jsonStore.test.ts`, SQLite's `kinds.test.ts` and Evolu's `evoluStore.test.ts` each run a contract's tests for their own store, at the top of the file, which is how a contract is run;
  - a `@ts-expect-error`, and a test with no `expect`, both in one test of `sqliteFile.test.ts`: that the type refuses a promise is what it tests (Design 2).
- **Evolu's tests each start the relay they need, and stop it as they end.** One was started for the whole file, by hooks at its top. The file takes no longer: 3.0 s, and 3.4 s before, run side by side. The relay's own lines are printed for each test that has one now, not once a file.
- **A store's file, or folder, is made by a function each test calls,** in `helpers/madeFile.ts` (SQLite's), `helpers/evoluFolder.ts` and `helpers/oneSlice.ts` (Evolu's), where a `beforeEach` set a variable. What the stores both have is cleaned the same way in each.
- **Files were split, for their length or for what they take in:** the JSON store's `pages/pagesShared`, `pages/pagesWritten` and `jsonStoreRead`; SQLite's `unwritable` (a folder now) and `sqliteStore` (its `allOrNone`), the lock file's test moved to `nodeLock`; Evolu's `evoluStore` (its `relaySilent`) and `ownFolder` (its `rewritten` and `overSize`), what's about its folder in `ownFolder/`.
- **Five `describe`s were split in the laying out's commits,** `1bb4b775` to `847aae66`, beside the comments and blank lines (cl-rv1/837). No test's title or body changed by it.
- **`main` was merged in after the review, with five test files to decide:** this slice's form is kept in each, with slice-023c1's new places to import from. `pagesShared.test.ts` stays split in three. `prefer-template` has come to none, so it's an error now, in `atNone.ts`.
- **`describe`s were split too,** so `tests:kept` will call those tests gone and added (item 334). No title changed.
- **Two refusals that passed on any throw now name it:** a time given to Evolu, `z.ZodError`, and the JSON store's undo that's stopped, by its words.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-27 (UTC):** asked for by devalbo, drafted, counted.
- **2026-12-27 (UTC):** added to dalbo.
- **2026-12-27 (UTC):** approved by devalbo, "yes".
- **2026-12-28 (UTC):** started, built, and handed off.
- **2026-12-28 (UTC):** signed off by cl-rv1 at `82ba27b3` (837), then `main` merged in.
- **Next:** cl-rv1 reads what was decided by hand in the merge.
