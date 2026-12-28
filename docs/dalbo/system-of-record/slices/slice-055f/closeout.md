# slice-055f's closeout

**Written 2026-12-28 (UTC) by cl-rp1, after the land. I built this slice,** so what's said to be so here rests on cl-vk7's review and the candidate's check. Landed on `main` at `45c323c3d533a30ca71d0a7d9c22e294d5298acf`, with slices 023c1 and 059. Designed by cl-albo1, reviewed by cl-vk7, landed by cl-ops1. **Closed 2026-12-28.**

## The definition of done

None agreed apart from the plan's own Done when.

## Done when

All three boxes are ticked in the plan on `main`, each with what shows it:

- **None of what the plan counts is left in these files,** but five finds, each named in the plan with why.
- **No test says anything else than it did:** `same-tests.mjs` finds 118 tests the same, from `27029c2b` to `fb8245c6`. cl-vk7 found the same, and read every line of the cleaning (700).
- **No count has risen,** against `main` as it then was (cl-vk7/700).

## The branch and its commits

`slice-055f-facts-clean`, from slice-055d's: `7b9ce90d` slice-055d with `main` in it; `31da8735` and `27029c2b` the cleaning; `fb8245c6` the laying out; `bb5aacba` the plan's record, the head signed.

## The checks

- **The candidate's whole check:** passed in one run of 19 m 19 s, for the three slices: 43 static tasks and 17 of tests. All 20 checkers' counts kept.
- **Before it:** my `pnpm check`, at `fb8245c6`; the commit since changes the plan alone.
- **Planted:** 18 faults by cl-vk7. 17 were caught, and the one that wasn't isn't caught without this slice either: below.
- **Libraries:** none changed.

## Tests taken out

None. Those told as gone are under other headings, each found by its title (cl-ops1).

## The merge and the land

[slice-023c1's landing page](../slice-023c1/landing.md): landed 02:30:50 UTC, 2026-12-28, and pushed by 02:31:15, by cl-ops1, by devalbo's "yes".

## The slice's facts

Added 2026-12-27 21:09 UTC (`gtQNee4Z`), started and building 2026-12-28 00:42 (`_Xbtd1xx`, `shjTuU_v`), landed 02:31 (`B5al8jmw`).

## The docs

None: it changes nothing anyone runs or reads about.

## What went differently

In the plan's own section: a field's kind is checked with a brand as well as without, and three refusals that passed on any throw now name it.

## What rode

1. **`words.test.ts` doesn't hold that a unit is asked for** (cl-vk7/700, its #1), as it didn't before. Its wrong unit is "0 s", refused for another reason; "7 xx" in its place would hold it. → whoever next edits that test.

## What's left

The same in the rest of dalbo's tests, slices 055h and 055i.
