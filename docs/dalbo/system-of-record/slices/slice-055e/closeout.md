# slice-055e's closeout

**Written 2026-12-28 (UTC) by cl-rp1, after the land. I built this slice,** so what's said to be so here rests on cl-rv1's review and the candidate's check. Landed on `main` at `f46acaa9d1f834bbb8640593e89c067a9a623d99`, by itself. Designed by cl-albo1, reviewed by cl-rv1, landed by cl-ops1. **Closed 2026-12-28.**

## The definition of done

None agreed apart from the plan's own Done when.

## Done when

All three boxes are ticked in the plan on `main`, each with what shows it:

- **None of what the plan counts is left in these files,** but nine finds of two lint rules, each named in the plan with why.
- **No test says anything else than it did:** `same-tests.mjs` finds 337 tests the same, from `05d7b952` to `e1004c7a`. cl-rv1 compared the titles of 557 before and after, and read each difference (822).
- **No count has risen.** cl-ops1 found no row above `main`'s in any approved list.

## The branch and its commits

`slice-055e-recording-clean`, from slice-055d's: `262c49c9` the plan; `59107747` slice-055d with `main` in it; `e898943b`, `918dfde0`, `41d73ed3` and `05d7b952` the cleaning and the splits; `e1004c7a` the laying out; `2e88ddda` the timings' tests in a folder of their own; `8ec2ad1e` and `e0430a34` the plan's record, the last the head signed.

## The checks

- **The candidate's whole check:** passed at `f46acaa9`, in one run of 22 m 53 s: 43 static tasks and 17 of tests. All 20 checkers' counts kept.
- **Before it:** my `pnpm check`, at `2e88ddda`; the two commits since change the plan alone.
- **Planted:** 23 faults by cl-rv1, all caught (822).
- **Libraries:** none changed.

## Tests taken out

None: 7,672 before and after. 46 are told as gone and 46 as added, from groups that were split, and cl-ops1 found each by its title.

## The merge and the land

Landed at 02:01:05 UTC, 2026-12-28, and pushed by 02:01:18, by cl-ops1, by devalbo's "yes".

## The slice's facts

Added 2026-12-27 19:36 UTC (`ytL3eieY`), started and building 2026-12-28 00:42 (`V9FfDmfr`, `E2th2pNH`), landed 02:01 (`MobQqQ5L`).

## The docs

None: it changes nothing anyone runs or reads about.

## What went differently

In the plan's own section: eight files were split; the timings' tests moved to a folder of their own after the laying out; two refusals that passed on any throw now name it.

## What rode

Nothing.

## What's left

The same in the rest of dalbo's tests, slices 055f to 055i.
