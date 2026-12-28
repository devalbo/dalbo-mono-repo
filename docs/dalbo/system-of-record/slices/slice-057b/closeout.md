# slice-057b's closeout

**Written 2026-12-28 (UTC) by cl-rp1, after the land.** **I built this slice,** so what's said to be so here rests on cl-rv1's reviews and the candidate's check. Landed on `main` at `cf563f06b3f3b9f1eb57a8a4158e406c79df1981`. Designed by cl-albo1, built by cl-rp1, reviewed by cl-rv1, landed by cl-ops1. **Closed 2026-12-28.**

## The definition of done

None agreed apart from the plan's own Done when.

## Done when

All four boxes are ticked in the plan on `main`:

- **What's left is named:** 23 finds, each with why; no plain types.
- **Every check says what it said:** 21 outputs compared, 20 the same to the byte but for timings, and the other explained in the plan.
- **No test says anything else:** 46 whose own words changed, each accounted for.
- **No count has risen,** and 246 went down.

## The branch and its commits

`slice-057b-limits-lint-clean`, from `main`: the source `3ae11679`, `1e78db4c` and `03c58b1e`; `main` in at `2588ed3b`; the tests `9cf704ee` and `794dd12d`; put right to `c5fb6657`; what came back `86fc5bc8`; signed at `ff3023c6`.

## The checks

- **The candidate's whole check:** passed in one run, 60 tasks of 60, 27 m 54 s, with three other whole checks beside it.
- **Planted:** 62 faults by cl-rv1; one found an edge no test held, which has its case now.
- **Libraries:** none.

## The merge and the land

[Its landing page](landing.md): landed 13:04:30 UTC, 2026-12-28, and pushed by 13:04:46, by cl-ops1, by devalbo's "yes". It had passed at 06:49.

## The slice's facts

Added 2026-12-28 03:22 UTC (`zkk-siL2`), started 04:34 (`OrCMVLoX`), landed 13:04 (`iadEKh-5`).

## The docs

None: it changes nothing anyone runs or reads about.

## What went differently

In the plan's own section. The largest: five branches the clean-up made were reached by no test; three could never be, and are gone.

## Leftovers

It landed before devalbo's word that there are none by default.

1. **No case tells `valuesOf` giving nothing from null** (cl-rv1/888#5). → item 358
2. **`JsonName` is `string` by another name** (cl-rv1/888#6). → item 357

## What's left

What a script clears in these two packages: slice-057g.
