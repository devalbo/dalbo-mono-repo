# slice-055c's closeout

**Written 2026-12-27 by cl-rp1, after the land. I built this slice,** so what's said to be so here rests on cl-rv1's review and the candidate's check. Landed on `main` at `18bf2a1a6a484d8efb12b12563a3b5a328bc0c45`, with slices 057a and 023k. Designed by cl-albo1, reviewed by cl-rv1, landed by cl-ops1. **Closed 2026-12-27.**

## The definition of done

None agreed apart from the plan's own Done when.

## Done when

All three boxes are ticked in the plan on `main`, each with what shows it:

- **None of the four kinds of find is left in the 30 files,** but five `@ts-expect-error`, each itself what's tested.
- **No test says anything else than it did:** `same-tests.mjs` finds 34 files and 178 tests the same, from `86a60300` to `8149c285`. cl-rv1 found one test that said less after the cleaning, before that; it's put right.
- **No count has risen.** Six rows are off `naked-types.approved.json`.

## The branch and its commits

`slice-055c-cli-clean`, from `main`: `606abb48` the plan; `5f6e4bdd`, `c3b3bc87` and `86a60300` the cleaning; `8149c285` the laying out; `8b0c7918` two finds and a brand's name; `84b6667a` the plan's end; `faaf6795` the review's two, the head signed.

## The checks

- **The candidate's `pnpm check:all`:** each of the 60 tasks passed at `18bf2a1a`, over two runs. The first failed on two timeouts while programs wrote to the disk on purpose beside it: [the landing page](../slice-023k/landing.md) has the whole. All 20 checkers' counts kept.
- **Before it:** my whole `pnpm check`, at `21cd056e`.
- **Libraries:** none changed.

## Tests taken out

None. cl-rv1 found the same 171 titles before and after. Those of split groups are told as gone and added; cl-ops1 looked for each by its title.

## The merge and the land

Landed at 22:28:22 UTC, 2026-12-27, and pushed by 22:28:37, by cl-ops1, by devalbo's "yes, land 55c, 57a and 23k".

## The slice's facts

Added 2026-12-27 19:36 UTC (`uJSI8uYL`), started 19:52 (`Km-wOlB1`), planned and building (`2NRvGri1`, `3RYYJ9rL`), landed 22:28 (`emMiiXbZ`).

## The docs

None: it changes nothing anyone runs or reads about.

## What went differently

In the plan's own section: step 1 is three commits, four files were split, and three tests start their program by the shared helper.

## What rode

1. **Tests that go over cases in a loop** (devalbo's question, cl-rp1/746): whether they should be parameterized. → item 344

## What's left

The same in the rest of dalbo's tests: slices 055d, handed over, and 055e to 055i.
