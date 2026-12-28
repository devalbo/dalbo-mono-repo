# slice-055f: the tests of the facts and brands packages cleaned of every smell but their imports

Branch `slice-055f-facts-clean`. Decided by devalbo.

Affects: 31 files in `packages/facts/tests/` and `packages/brands/tests/`, their helpers with them; `code-smells.approved.json`, `lint-counts.approved.json`, `naked-types.approved.json`

**State: built, for its review,** at `fb8245c6`, 2026-12-28 (UTC). **Approved by devalbo,** 2026-12-27 (UTC), "yes" (ask 149); the first version, by cl-albo1, read against `main` at `0cd5b774c86405ba228173cba5f607cae3e69da0`. slice-055f, `gtQNee4Z`. Designs 4 and 5 changed that day, so it can start now.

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
  | tests whose three parts aren't named (`no-aaa`)                                                           | 117             |
  | the other code smells: `as-const`, `let`, `unknown`, `loose-shape` and the rest, but what Design 3 leaves | 17              |
  | plain types                                                                                               | 31, in 10 files |
  | what the lint's design rules flag, but what Design 3 leaves                                               | 41              |

  Left: three `@ts-expect-error` and two finds of one lint rule, named below with why. By the lint, `naked-types` and `naked-left.py`, at `fb8245c6`.

- [x] **No test says anything else than it did:** no expected value, title or number of tests is changed by the cleaning, and `same-tests.mjs`, slice-055a's, finds each test the same across the laying out. The 169 titles are the ones there were, and `same-tests.mjs` finds 118 tests the same from `27029c2b` to `fb8245c6`; it failed on one value changed on purpose. One test checks one thing more, below.
- [x] No count of any list has risen, and none is loosened. `code-smells`, `lint-counts` and `naked-types` pass, by `--today`.

## Design and contracts

### The subslices

This is one. A builder, and a reviewer who isn't the builder.

### The design

1. **Two commits, or two runs of them, never mixed.** First the cleaning that changes code: plain types, the other smells, the lint's. It's read as code, every line. Then the laying out, which adds comments and blank lines alone and is read as slice-055a's was, its Design 1 to 5. A test that acts, checks and acts again has its parts named again, in order.
2. **One that can't go without the test being made otherwise, or a helper being designed, is left and named,** with why: a `@ts-expect-error` that is itself what's tested, for one. A file or a function near its cap is split, without asking.
3. **Left, as each is done over the whole repo at once:**
   - **the imports:** `parent-import`, `deep-import`, `folder-reach` and `entry-exported-in-tests`, slice-051's, and `folder-reach` after it;
   - **four lint rules that are one rewrite each, 91 finds here:** `prefer-strict-equal`, `await-stands-alone`, `prefer-expect-resolves` and `no-await-expression-member`, by a script, in slice-057. A line changed for another reason has them put right where it's changed.
   - **what slice-023k puts in its bucket for later,** where that has landed;
   - **what only layout is,** blank lines and the like, which has no row.
4. **Every file of the section is in.** slice-033c is in this branch already, by slice-055d's, and slice-045d changes none of these files, so it waits for neither. The counts are taken again as it's begun, with `main` merged in first.
5. **It starts from slice-055d's branch, as slices 055e to 055i each do,** so none waits for another: devalbo, 2026-12-27: "i need the smell reduction slices started for rp1". They meet in the three approved lists alone, brought to the day's counts by `--today`. It lands after slices 033c and 055d.

### What it changes, and what that reaches

- **Adds:** nothing. **Reworks:** tests and their own helpers, never `src/`: one that needs `src/` changed is left and named. **Takes out:** 10 files' rows of plain types; rows of the other two lists are lowered.
- **Crosses:** slice-023c1, which changes some of the same files; whichever lands second takes `main` with the other in it; slice-051, which changes import lines alone.
- **The guide's pages, and their words:** none; `style-guide.md` says it already.

## Implementation steps

1. The cleaning that changes code, a folder at a time.
2. The laying out, a folder at a time; `node packages/lint/bin/codeSmells.ts --today` with each step.

## Validation

- **`same-tests.mjs`** over the 31 test files, from step 1's commit to the head. It's shown failing on one changed value here too.
- As many tests pass as before, by their own titles; those in a split `describe` are named at the hand-off, since `tests:kept` calls them gone and added (item 334).
- `pnpm check`.

## Timings

- **The cleaning:** about 7 minutes, 01:09 to its commit at 01:16 UTC, 2026-12-28. Its tests then waited until 01:26 for workers, a candidate's check having all 13; the one they failed was put right by 01:28.
- **The laying out:** about 1 minute, 01:28 to its commit at 01:29 UTC, by the script, what it does to each test having been written while the tests waited.

## Verification record

| Step              | Commit     | Verified by         | Came back                                                                |
| ----------------- | ---------- | ------------------- | ------------------------------------------------------------------------ |
| 1, the cleaning   | `31da8735` | cl-rp1, its builder | the static checks passed; of 272 tests one failed, put right at the next |
| 1, a field's kind | `27029c2b` | cl-rp1              | both packages' unit tests passed, 199 and 73                             |
| 2, the laying out | `fb8245c6` | cl-rp1              | `same-tests.mjs`: 118 tests, 0 not the same; then `pnpm check` passed    |

## What went differently from the plan, and why

- **Five finds are left, each with why:**
  - three `@ts-expect-error` in `brandTypes.test.ts`: that a type is refused is what those tests test (Design 2);
  - two of `require-hook`, in `memory/memoryStore.test.ts` and `memory/sharedStore.test.ts`: each calls a contract's tests for its own store, at the top of its file, which is how a contract is run.
- **A field's kind is checked with a brand as well as without.** A plain `z.string()` is a plain type, so I put free text in its place, whose kind names its brand, and the test failed. A literal is the text without a brand now, asserted as before, and the free text is asserted beside it.
- **`kinds.test.ts`'s `refusalOf` is `refusalsOf`:** it gives the list of what was refused, empty where nothing was, in place of words or null.
- **Three refusals in `words.test.ts` that passed on any throw now name it,** `z.ZodError`.
- **`describe`s were split** for their length, so `tests:kept` will call those tests gone and added (item 334). No title changed.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-27 (UTC):** asked for by devalbo, drafted, counted.
- **2026-12-27 (UTC):** added to dalbo.
- **2026-12-27 (UTC):** approved by devalbo, "yes".
- **2026-12-28 (UTC):** started, built, and handed off.
- **Next:** its review, by cl-vk7.
