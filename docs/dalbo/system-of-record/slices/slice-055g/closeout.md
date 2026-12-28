# slice-055g's closeout

**Written 2026-12-28 (UTC) by cl-rp1, after the land. I built this slice,** so what's said to be so here rests on cl-rv1's reviews and the candidate's check. Landed on `main` at `2b366c8a039bb623b952029da3efccf06ed93518`, with slice-033d1. Designed by cl-albo1, reviewed by cl-rv1, landed by cl-ops1. **Closed 2026-12-28.**

## The definition of done

None agreed apart from the plan's own Done when.

## Done when

All three boxes are ticked in the plan on `main`, each with what shows it:

- **None of what the plan counts is left in these files,** but eight finds, each named in the plan with why.
- **No test says anything else than it did:** `same-tests.mjs` finds 207 tests the same, from `1bb4b775` to `847aae66`. cl-rv1 compared all 609 titles, each row of a table with them, and read the 117 tests whose words changed (837).
- **No count has risen.** No row above `main`'s in any approved list (cl-rv1/847, cl-ops1).

## The branch and its commits

`slice-055g-stores-clean`, from slice-055d's: `0720e5c5` slice-055d with `main` in it; `fb29987a`, `dadeb59b`, `d975a3a0` and `1bb4b775` the cleaning, a store at a time; `dc06c933`, `8b043087` and `847aae66` the laying out; `82ba27b3` the plan's record, signed; `da2fe58e` `main` merged in; `eeef02d9` the plan again, the last head signed. cl-ops1 joined it with slice-033d1 at `f9764ea7`, mended at `4077f792`.

## The checks

- **The candidate's whole check:** its second attempt passed in one run, 60 tasks of 60, 19 m 14 s, for both slices. The first failed in 10 s on `sizes`: the two together put 13 entries in a folder where 12 is the most.
- **Before it:** my `pnpm check`, at `847aae66`. After `main` was merged in, the static checks and the stores' 609 unit tests, and not a whole check.
- **Planted:** 41 faults by cl-rv1, all caught, at `82ba27b3`.
- **Libraries:** none changed.

## Tests taken out

None. The 30 told as gone in this landing are all found by their titles, under other headings (cl-ops1).

## The merge and the land

[slice-033d1's landing page](../slice-033d1/landing.md): landed 03:23:39 UTC, 2026-12-28, and pushed by 03:23:56, by cl-ops1, by devalbo's "land 33d1 and 55g".

## The slice's facts

Added 2026-12-27 21:09 UTC (`VQdvyoNh`), started and building 2026-12-28 00:42 (`hnDwaNCc`, `3yzrAucB`), landed 03:23 (`3UqqrcXQ`).

## The docs

None: it changes nothing anyone runs or reads about.

## What went differently

In the plan's own section. The largest: Evolu's tests each start the relay they need and stop it as they end, where one was started for the whole file.

## What rode

Nothing.

## What's left

The same in the rest of dalbo's tests, slices 055h and 055i.
