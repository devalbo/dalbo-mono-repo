# slice-055i's closeout

**Written 2026-12-28 (UTC) by cl-rp1, after the land. I built this slice,** so what's said to be so here rests on cl-rv1's review and the candidate's check. Landed on `main` at `2d92c82a8f1a0cd092d085fe009fae16cab30080`, in one candidate with slice-061. Designed by cl-albo1, reviewed by cl-rv1, landed by cl-ops1. **Closed 2026-12-28.**

## The definition of done

None agreed apart from the plan's own Done when.

## Done when

All three boxes are ticked in the plan on `main`, each with what shows it:

- **None of what the plan counts is left in these files,** but 29 finds, each named in the plan with why, and what its Design 3 leaves for the whole repo at once.
- **No test says anything else than it did:** `same-tests.mjs` finds every test the same from `8649cf91` to `2a2f08e5`. cl-rv1 read every changed test: no title new or gone, none weaker, and one that checks more (862).
- **No count has risen.** No row above `main`'s in any approved list (cl-rv1/862, cl-ops1). Two of the lint's rules came to none, `prefer-to-be` and `no-multi-str`, and are held there.

## The branch and its commits

`slice-055i-messages-clean`, from slice-055d's: steps 4 to 8, the cleaning, `c2d2303f` to `2012298e`; `428eef65` and `8649cf91`, blocks and files split; `2a2f08e5`, the laying out; `e973065e`, `main` merged in; `8927613f`, the last finds; `33919a51`, the plan's record, and the head signed.

## The checks

- **The candidate's whole check:** passed in one run, 60 tasks of 60, 20 m 4 s.
- **Before it:** my `pnpm check`, whole, at `8927613f`.
- **Planted:** 8 faults by cl-rv1, 7 caught. The eighth isn't this slice's: see What rode. None was planted in what the tests of the pairs and the property tests guard; those were read only.
- **Libraries:** none changed.

## Tests taken out

None. In the candidate, 61 are told as gone and 28 as moved, the split groups. cl-ops1 found 48 by their titles; the other 13 are run over a list and are there under a `describe` of their own.

## The merge and the land

[Its landing page](../slice-061/landing.md), kept with slice-061: landed 04:43:13 UTC, 2026-12-28, and pushed by 04:43:23, by cl-ops1, by devalbo's "yes, land 61 and 55i".

## The slice's facts

Added 2026-12-27 21:09 UTC (`kfxCPgGM`), started and building 2026-12-28 00:42 (`O1Ewwoli`, `2QT3n4S5`), its owner set 04:01 (`s59qAhLH`), landed 04:43 (`g6ARvVtz`).

## The docs

None: it changes nothing anyone runs or reads about.

## What went differently

In the plan's own section. The largest: three files were split in two by what they test, and about 25 groups of tests. Five tests make fewer calls to `expect` and check no less.

## What rode

**One, on `main` before this slice:** no test has a request that another agent alone has seen, so `owed` could ask anybody's seen mark and every test would pass (cl-rv1/862#1). It's one case, for whoever next edits `owed.test.ts`.

## What's left

Nothing of this slice's. The four rules that are one rewrite each go by a script, in slice-057, and the imports are slice-051's.
