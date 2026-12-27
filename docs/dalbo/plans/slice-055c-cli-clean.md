# slice-055c: dalbo's cli, secrets, catalog, bins and steps tests cleaned of every smell but their imports

Branch `slice-055c-cli-clean`. Decided by devalbo.

Affects: 30 test files in `packages/dalbo/tests/`, 24 of them in `unit/` and six in the other kinds' folders: `cli/`, `secrets/`, `catalog/`, `bins/` and `steps/`; `code-smells.approved.json`, `lint-counts.approved.json`, `naked-types.approved.json`

**State: built, for review.** Approved by devalbo, 2026-12-27 (UTC), "yes" (ask 145); the second version, by cl-albo1, read against `main` at `625ac3849fd0e0baa99693931e085d245bc9817d`. slice-055c, `uJSI8uYL`.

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

  | What                                                                                                      | Here now       |
  | --------------------------------------------------------------------------------------------------------- | -------------- |
  | tests whose three parts aren't named (`no-aaa`)                                                           | 174            |
  | the other code smells: `as-const`, `let`, `unknown`, `loose-shape` and the rest, but what Design 3 leaves | 40             |
  | plain types                                                                                               | 12, in 6 files |
  | what the lint's design rules flag, but what Design 3 leaves                                               | 63             |

  **Shown:** each file's finds listed again at `8149c285`: five are left, all `@ts-expect-error`, two in `catalog/parsers.test.ts` and three in `catalog/said.test.ts`. Each is itself what's tested, that the line doesn't compile. The two lists since the start: smells 8,870 to 8,626, lint finds 11,646 to 11,538.

- [x] **No test says anything else than it did:** no expected value, title or number of tests is changed by the cleaning, and `same-tests.mjs`, slice-055a's, finds each test the same across the laying out. **Shown:** from `86a60300` to `8149c285`, 34 files and 178 tests, 0 not the same; with one expected value changed, it names that test and fails. The unit tests are 214 before and after, by the same titles, 15 of them under another heading (below).
- [x] No count of any list has risen, and none is loosened. **Shown:** each row of all four lists compared with main's at `0cd5b774`, none up; six rows off `naked-types.approved.json`.

## Design and contracts

### The subslices

This is one. A builder, and a reviewer who isn't the builder.

### The design

1. **Two commits, or two runs of them, never mixed.** First the cleaning that changes code: plain types, the other smells, the lint's. It's read as code, every line. Then the laying out, which adds comments and blank lines alone and is read as slice-055a's was, its Design 1 to 5. A test that acts, checks and acts again has its parts named again, in order.
2. **One that can't go without the test being made otherwise, or a helper being designed, is left and named,** with why: a `@ts-expect-error` that is itself what's tested, for one. A file or a function near its cap is split, without asking.
3. **Left, as each is done over the whole repo at once:**
   - **the imports:** `parent-import`, `deep-import`, `folder-reach` and `entry-exported-in-tests`, slice-051's, and `folder-reach` after it;
   - **four lint rules that are one rewrite each, 390 finds here:** `prefer-strict-equal`, `await-stands-alone`, `prefer-expect-resolves` and `no-await-expression-member`, by a script, in slice-057. A line changed for another reason has them put right where it's changed.
   - **what only layout is,** blank lines and the like, which has no row.
4. **Nobody else is changing any of these files,** by the branches there are on 2026-12-27.
5. **It starts from `main`,** which has slice-055a, and doesn't wait for slice-055b: they share no test file. Both lower a row of `code-smells.approved.json`, so whichever lands second merges `main` and runs `--today`. Slices 055d and 055e lower the same row as this one, so each is stacked on the one before.

### What it changes, and what that reaches

- **Adds:** nothing. **Reworks:** tests and their own helpers, never `src/`: one that needs `src/` changed is left and named. **Takes out:** 6 files' rows of plain types; rows of the other two lists are lowered.
- **Crosses:** slice-023c1, whose builder comes to dalbo's tests later and takes `main` with this in it; slice-051, which changes import lines alone.
- **The guide's pages, and their words:** none; `style-guide.md` says it already.

## Implementation steps

1. The cleaning that changes code, a folder at a time.
2. The laying out, a folder at a time; `node packages/lint/bin/codeSmells.ts --today` with each step.

## Validation

- **`same-tests.mjs`** over the 30 files, from step 1's commit to the head. It's shown failing on one changed value here too.
- As many tests pass as before, by their own titles; those in a split `describe` are named at the hand-off, since `tests:kept` calls them gone and added (item 334).
- `pnpm check`.

## Timings

Asked for: how long it took, the cleaning and the laying out apart, for the sizing of what's left. By the clock, 2026-12-27 (UTC), waits for approval and for workers in it:

- **The cleaning:** about 20 minutes, 19:58 to 20:19, the reading of all 30 files in it.
- **Making room for the parts:** about 13 minutes, 20:20 to 20:33, some ten of them a test run waiting for workers. Three tests were over 50 lines by themselves once laid out, and had to be shortened.
- **The laying out itself:** seconds, by script, and a few minutes to say which statement is which part in the tests the script would get wrong.

**So the two needn't be split into slices of their own;** what costs is a file whose tests are long, and it shows before the start: a test of 40 lines or more.

## Verification record

| Step | Commit     | Verified by         | Came back                                                                                                                                                                |
| ---- | ---------- | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1    | `86a60300` | cl-rp1, its builder | the unit and integration tests of these folders passed at `5f6e4bdd`; a refused `--port` not marked as dalbo's own then failed the rewritten test of every value refused |
| 2    | `8149c285` | cl-rp1, its builder | `pnpm check` failed on two static checks, both put right in `8b0c7918`                                                                                                   |
| all  | `21cd056e` | cl-rp1, its builder | `pnpm check` passed, `main` with slice-023j merged in                                                                                                                    |

## What went differently from the plan, and why

- **Step 1 is three commits,** `5f6e4bdd`, `c3b3bc87` and `86a60300`: the laying out showed which tests were too long for their parts, so it was undone, the room made as code, and done again. **`8b0c7918` changes code after the laying out:** a brand's name used elsewhere, and one `expect` in `bins/bin.test.ts` that only the lint with types refuses.
- **Four files split, each at its cap of lines or imports:** `cli/closing`, `cli/help` and `cli/values` are folders of two files now, since `cli/` holds the 12 entries it may; `secrets/scan/repoList.test.ts` is out of `repo.test.ts`.
- **Thirteen more groups than there were,** most of them from splitting one, so these tests are under another heading, and `tests:kept` will call them gone and added: the 15 unit tests, in `againstCode`, `main`, `renderSlices`, `sliceStartCli`, `help`, `printed` and `repo`; and in the integration tests, I-CACHE-3, 4, 5, 6 and 8, and two of `steps/tags/features`.
- **Three tests start their program another way:** `deadCode` and `testsListed` by `dalboAt`, the helper the other bins' tests use, in place of `node:child_process`. So it runs in the test's own folder, with no `DALBO_*` of the shell's; and Vitest is started by its own file, not by the script in `node_modules/.bin`.
- **Checks joined where a test had more than five:** each value that was checked still is. A failure early in such a test is now seen a few commands later.
- **`toEqual` is `toStrictEqual`** on each line changed, by Design 3.
- **Two put right in review** (cl-rv1/774): `catalog/parsers.test.ts` asks the error's class again, by `toStrictEqual` on what's thrown, and fails where it's a plain `Error`; and what a test gives a catalog to be read from is said by its true type, where it was `unknown` by another name.
- **Noted, not done:** devalbo asked whether tests that check over cases in a loop should be parameterized. That changes how many tests there are, so it's with cl-albo1 (cl-rp1/746).

## Closeout

## Retro

## Review

## The story so far

- **2026-12-27 (UTC):** asked for by devalbo, added, drafted.
- **2026-12-27 (UTC), the second version:** the whole section cleaned, by devalbo, in place of its layout and plain types alone. Counted on `main` at `625ac384`.
- **2026-12-27 (UTC):** approved by devalbo, "yes".
- **2026-12-27 (UTC):** started, and built by cl-rp1.
- **Next:** reviewed.
