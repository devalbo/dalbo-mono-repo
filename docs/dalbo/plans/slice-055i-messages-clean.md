# slice-055i: dalbo's message, docs, pairs and property tests cleaned of every smell but their imports

Branch `slice-055i-messages-clean`. Decided by devalbo.

Affects: 69 files in `packages/dalbo/tests/`: `unit/sliks/`, `unit/docs/`, `integration/pairs/` and `property/`, their helpers with them; `code-smells.approved.json`, `lint-counts.approved.json`, `naked-types.approved.json`

**State: approved by devalbo,** 2026-12-27 (UTC), "yes" (ask 149); the first version, by cl-albo1, read against `main` at `0cd5b774c86405ba228173cba5f607cae3e69da0`. slice-055i, `kfxCPgGM`. Designs 4 and 5 changed that day, so it can start now.

## Why this slice

A piece of slice-055, done as slice-055c was, by the same script and the same way of working. With the four asked for together, every section with tests still to lay out has a slice.

## Interview

- devalbo, 2026-12-27: "we should probably make some more cleanup subslices... how about 4 more?"
- devalbo, the same day, of each clearing: "it can maybe combine with earlier smell reduction slices/merge candidates because they should stack up nicely because no changes in behavior".
- devalbo, the same day: "are the sections being ratcheted down for everything, or just plain types?"; "i'm wondering if it's better to clean up a whole section entirely, or do a single type of cleaning across the repo type by type?"; then "yes", to both: what a script can do goes by type, and what has to be read goes by section.

## Goal

Whoever opens one of these files finds nothing in it that somebody has to think about to clean. What's left, its imports and four lint rules, a script does.

## Done when

- [ ] **None of these is left in these files,** but one named in the plan with why it stays:

  | What                                                                                                      | Here now         |
  | --------------------------------------------------------------------------------------------------------- | ---------------- |
  | tests whose three parts aren't named (`no-aaa`)                                                           | 287              |
  | the other code smells: `as-const`, `let`, `unknown`, `loose-shape` and the rest, but what Design 3 leaves | 126              |
  | plain types                                                                                               | 162, in 35 files |
  | what the lint's design rules flag, but what Design 3 leaves                                               | 183              |

- [ ] **No test says anything else than it did:** no expected value, title or number of tests is changed by the cleaning, and `same-tests.mjs`, slice-055a's, finds each test the same across the laying out.
- [ ] No count of any list has risen, and none is loosened.

## Design and contracts

### The subslices

This is one. A builder, and a reviewer who isn't the builder.

### The design

1. **Two commits, or two runs of them, never mixed.** First the cleaning that changes code: plain types, the other smells, the lint's. It's read as code, every line. Then the laying out, which adds comments and blank lines alone and is read as slice-055a's was, its Design 1 to 5. A test that acts, checks and acts again has its parts named again, in order.
2. **One that can't go without the test being made otherwise, or a helper being designed, is left and named,** with why: a `@ts-expect-error` that is itself what's tested, for one. A file or a function near its cap is split, without asking.
3. **Left, as each is done over the whole repo at once:**
   - **the imports:** `parent-import`, `deep-import`, `folder-reach` and `entry-exported-in-tests`, slice-051's, and `folder-reach` after it;
   - **four lint rules that are one rewrite each, 684 finds here:** `prefer-strict-equal`, `await-stands-alone`, `prefer-expect-resolves` and `no-await-expression-member`, by a script, in slice-057. A line changed for another reason has them put right where it's changed.
   - **what slice-023k puts in its bucket for later,** where that has landed;
   - **what only layout is,** blank lines and the like, which has no row.
4. **Every file of the section is in.** slice-033c is in this branch already, by slice-055d's, and slice-045d changes none of these files, so it waits for neither. The counts are taken again as it's begun, with `main` merged in first.
5. **It starts from slice-055d's branch, as slices 055e to 055i each do,** so none waits for another: devalbo, 2026-12-27: "i need the smell reduction slices started for rp1". They meet in the three approved lists alone, brought to the day's counts by `--today`. It lands after slices 033c and 055d.

### What it changes, and what that reaches

- **Adds:** nothing. **Reworks:** tests and their own helpers, never `src/`: one that needs `src/` changed is left and named. **Takes out:** 35 files' rows of plain types; rows of the other two lists are lowered.
- **Crosses:** slice-023c1, which changes some of the same files; whichever lands second takes `main` with the other in it; slice-051, which changes import lines alone.
- **The guide's pages, and their words:** none; `style-guide.md` says it already.

## Implementation steps

1. The cleaning that changes code, a folder at a time.
2. The laying out, a folder at a time; `node packages/lint/bin/codeSmells.ts --today` with each step.

## Validation

- **`same-tests.mjs`** over the 65 test files, from step 1's commit to the head. It's shown failing on one changed value here too.
- As many tests pass as before, by their own titles; those in a split `describe` are named at the hand-off, since `tests:kept` calls them gone and added (item 334).
- `pnpm check`.

## Timings

Asked for: how long it took, the cleaning and the laying out apart, for the sizing of what's left.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-27 (UTC):** asked for by devalbo, drafted, counted.
- **2026-12-27 (UTC):** added to dalbo.
- **2026-12-27 (UTC):** approved by devalbo, "yes".
- **Next:** started in its turn, by cl-rp1 if devalbo says so.
