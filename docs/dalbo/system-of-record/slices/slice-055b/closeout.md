# slice-055b's closeout

**Written 2026-12-27 by cl-rp1, after the land. I built this slice,** so what's said to be so here rests on cl-vk7's review and the candidate's check. Landed on `main` at `0cd5b774c86405ba228173cba5f607cae3e69da0`. Designed by cl-albo1, reviewed by cl-vk7, landed by cl-ops1. **Closed 2026-12-27.**

## The definition of done

None agreed apart from the plan's own Done when.

## Done when

All three boxes are ticked in the plan on `main`, each with what shows it:

- **`no-aaa` is at none in `packages/vitest-preset`,** from 224, its row gone. A test planted with no parts failed `code-smells`. **What that holds is that each test names one of its parts, not all three** (cl-vk7/659); that each has all three is by reading.
- **No test has changed:** `same-tests.mjs` finds 37 files and 246 tests the same, from `b2191452` to `d0090da0`. The two files whose types changed before that are five lines, read apart.
- **No other count has risen:** 224 finds fewer, and two rows of `naked-types.approved.json` taken off.

## The branch and its commits

`slice-055b-preset-laid-out`, from slice-055a's branch: `6f9a97b3` the plan, `b77c5847` and `b2191452` the types, `d0090da0` the tests, `e1d4aa2b` the plan's end, `4d9f73d1` `main` merged in, the head that landed. `8c8289da` merged `main` once more, and has the candidate's very tree.

## The checks

- **The candidate's `pnpm check:all`:** passed the first time, 25 m 42 s, 60 of 60 tasks. All 20 checkers' counts kept.
- **Before it:** my whole `pnpm check`, at `d0090da0`.
- **Libraries:** none changed.

## Tests taken out

None. `pnpm tests:kept` says 24 are gone and 24 added, all under another heading; cl-ops1 looked for each by its own title in its file, and each is there. 7,209 tests, as before.

## The merge and the land

[The landing page](landing.md). Landed at 20:47:47 UTC, 2026-12-27, and pushed by 20:47:56, by cl-ops1, by devalbo's "yes, land 55b".

## The slice's facts

Added 2026-12-27 18:45 UTC (`skwZVdKq`), started 18:47 (`tL0Ab71o`), planned and building (`qOw0fxsw`, `E_c3fD3N`), landed 20:47 (`HLsRJyz2`).

## The docs

None: it changes nothing anyone runs or reads about.

## What went differently

In the plan's own section: step 1 is two commits, 13 `describe`s were split, and one had a constant moved above it.

## What rode

Nothing.

## What's left

The same smell in `packages/dalbo`, `facts` and the rest: slices 055c to 055e.
