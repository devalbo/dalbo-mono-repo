# slice-055i: dalbo's message, docs, pairs and property tests cleaned of every smell but their imports

Branch `slice-055i-messages-clean`. Decided by devalbo.

Affects: 69 files in `packages/dalbo/tests/`: `unit/sliks/`, `unit/docs/`, `integration/pairs/` and `property/`, their helpers with them; `code-smells.approved.json`, `lint-counts.approved.json`, `naked-types.approved.json`

**State: built, for its review,** at `8927613f`, 2026-12-28 (UTC). **Approved by devalbo,** 2026-12-27 (UTC), "yes" (ask 149); the first version, by cl-albo1, read against `main` at `0cd5b774c86405ba228173cba5f607cae3e69da0`. slice-055i, `kfxCPgGM`. Designs 4 and 5 changed that day, so it can start now.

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

  | What                                                                                                      | Here now         |
  | --------------------------------------------------------------------------------------------------------- | ---------------- |
  | tests whose three parts aren't named (`no-aaa`)                                                           | 287              |
  | the other code smells: `as-const`, `let`, `unknown`, `loose-shape` and the rest, but what Design 3 leaves | 126              |
  | plain types                                                                                               | 162, in 35 files |
  | what the lint's design rules flag, but what Design 3 leaves                                               | 183              |

  Left: 29 finds, named below with why, and what Design 3 leaves. By the lint, `naked-types` and `naked-left.py`, at `8927613f`.

- [x] **No test says anything else than it did:** no expected value, title or number of tests is changed by the cleaning, and `same-tests.mjs`, slice-055a's, finds each test the same across the laying out. The 345 titles are the ones there were, and it finds every test the same from `8649cf91` to `2a2f08e5`; it failed on one value changed on purpose.
- [x] No count of any list has risen, and none is loosened: `code-smells`, `lint-counts` and `naked-types` pass, brought down by `--today`. Two rules came to none, `prefer-to-be` and `no-multi-str`, and are held there in `atNone.ts`.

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

- **The cleaning:** 02:54 to 03:37 UTC, 2026-12-28, its first commit to the last split, with reviews and messages answered in between. What came before its first commit wasn't kept.
- **The laying out:** done by the script in seconds; saying what it calls, and reading and putting right what it chose for 292 tests, is within the last five of those minutes.

## Verification record

| Step                                        | Commit                             | Verified by         | Came back                                                              |
| ------------------------------------------- | ---------------------------------- | ------------------- | ---------------------------------------------------------------------- |
| 1, plain types                              | `5546c6ed`, `568ea433`, `603ec0a8` | cl-rp1, its builder | the static checks passed                                               |
| 1, the messages' and the docs' finds        | `c2d2303f`, `689e0793`             | cl-rp1              | their unit tests passed, 282 and 220                                   |
| 1, the property tests' and the pairs' finds | `cd708503` to `2012298e`           | cl-rp1              | their tests passed, 97, and 118; then the 56 of the last files changed |
| 1, blocks and files split                   | `428eef65`, `8649cf91`             | cl-rp1              | the static checks passed; its tests, by the whole check at the head    |
| 2, the laying out                           | `2a2f08e5`                         | cl-rp1              | `same-tests.mjs`: 0 not the same                                       |
| `main` merged, and the last three finds     | `e973065e`, `8927613f`             | cl-rp1              | `pnpm check` passed, whole, at `8927613f`                              |

## What went differently from the plan, and why

- **What's left, with why:**
  - six files take in more than ten others (`max-dependencies`): each sets up both sides of what it holds alike, each side from its own helper;
  - five tests, in `checkpoints/` and `workspaceConfig`, look at more than five things (`max-expects`), and one of them has a `??`. Each goes through one run of steps, and in two halves the second would have to do the first's again;
  - four times are plain numbers, a test's own limit handed to vitest, which takes a number;
  - four `unknown`: what a promise gives that nobody reads, two in `lockTakers.ts`; what something threw, in `renderShares`; and a config module as it's imported, parsed on the next line, in `stressApart`;
  - two plain `z.string()` in `stressApart`: the file patterns in vitest's configs, which can be anything;
  - two `let`, a random generator's state in `importRoundTrip` and Optique's own state, handed from word to word, in `optiqueTrace.ts`;
  - two hand narrowings in `configReadBack`: a config that's to be broken is made of loose entries, and `"version" in` finds the ones that have one;
  - `structures`: its table of schemas and queries is `as const`, with its reason beside it, and it goes through JSON on purpose, since that's what a page is read back from (`prefer-structured-clone`);
  - `stepsCounted` starts a program itself, since it's about which programs are started;
  - 29 `valid-expect`, a message given to `expect`, and 136 imports' `type` words: for later, and a script's (Design 3).
- **Three files were split by what they test,** since each would have passed its limit once laid out. `pairs/` keeps its twelve entries:

  | Was                 | Now                                                                                     |
  | ------------------- | --------------------------------------------------------------------------------------- |
  | `pairs/storeParity` | `pairs/parity/looks`, `pairs/parity/listsAtOnce`, over `parity/passing.ts`              |
  | `pairs/checkpoints` | `pairs/checkpoints/stagings`, `pairs/checkpoints/commits`, over `checkpoints/worlds.ts` |
  | `pairs/lockTold`    | itself, over `pairs/lockTakers.ts`                                                      |

- **About 25 `describe`s were split too,** so `tests:kept` will call those tests gone and added (item 334). No title changed.
- **Five tests make fewer calls to `expect`, and check no less:** two parts of a refusal are read as one (`commits`, "a hook's refusal"); the rows and the takings are compared together (`listsAtOnce`, P17); a config that isn't refused fails its test in a helper (`configReadBack`, two); and the threshold's four are in a function (`secrets/generated`).
- **`main` had changed one line of `storeParity`** (slice-033d1's `lockedBySomebody`, in P9), put by hand into `parity/looks`.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-27 (UTC):** asked for by devalbo, drafted, counted.
- **2026-12-27 (UTC):** added to dalbo.
- **2026-12-27 (UTC):** approved by devalbo, "yes".
- **2026-12-28 (UTC):** started, built, and handed off.
- **Next:** its review, by cl-rv1.
