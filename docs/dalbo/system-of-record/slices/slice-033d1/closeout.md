# slice-033d1's closeout

**Written 2026-12-28 (UTC) by cl-rp1, after the land.** Landed on `main` at `2b366c8a039bb623b952029da3efccf06ed93518`, with slice-055g. Designed by cl-albo1, built by cl-rv1, its tests by cl-vk7, reviewed by cl-rp1, landed by cl-ops1. **Closed 2026-12-28.**

## The definition of done

None agreed apart from the plan's own Done when. Its goal, that whoever is refused knows whose command to look at, is so, but for a dalbo that was killed: below, 3.

## Done when

All three boxes are ticked in the plan on `main`:

- **One that's refused a lock says who had it,** and **nobody's blamed for a lock they didn't have:** each with the tests that show it.
- **A hold is no more than 10 ms longer for it:** 0.9 ms longer, by medians of ten, in the plan's Timings.

## The branch and its commits

`slice-033d1-holder`, from `main`: `ac4a90fb` its first step; `7b441865`, `8a47e7a2` and `4ec1b54a` the notes, the waits and the words; `3934d54d` the times rounded to what's true, and no plain types left; `533da373` slice-055e in; `3c28f645` its checks joined; `be90ef51` slices 023c1, 059 and 055f in, the head that landed.

**Its last commit, `e4644a06`, isn't on `main`:** STRESS-06's row in the plan. It lands with slice-033d, whose branch has it (cl-ops1).

## The checks

- **The candidate's whole check:** its second attempt passed in one run, 60 tasks of 60, 19 m 14 s, for both slices. The first failed in 10 s on `sizes`, for what the two slices put in one folder together.
- **STRESS-06:** 40 tries of 40, 20 on SQLite and 20 on the three stores, at `be90ef51`, by cl-rv1.
- **Planted:** 18 faults by cl-vk7, all caught.
- **Two real dalbos,** by hand, by cl-rv1: the one refused names the other, on SQLite and on the JSON store.
- **Libraries:** none changed.

## Tests taken out

None, and none is weaker.

## The merge and the land

[The landing page](landing.md): landed 03:23:39 UTC, 2026-12-28, and pushed by 03:23:56, by cl-ops1, by devalbo's "land 33d1 and 55g".

## The slice's facts

Added 2026-12-28 00:55 UTC (`MK27UuVs`), started and building the same minute (`KAX6oEUs`, `BhhA18eS`), landed 03:23 (`9dQ4ZjDr`).

## The docs

On `main`, the README and `store-held.feature`. On `records`, `stores.md`'s line and `building.md`'s, "Go by the exit code".

## What went differently

In the plan's own section. The first: SQLite's first try waits for nothing, so that a lock held all along isn't said to have been held for less.

## What rode

Four to slice-033d and one to the catalog, numbered as in [my review](reviews/main/by-cl-rp1.md):

1. **#2: no test holds that a real run gives its command's name to the lock.** cl-vk7's HELD-11 does. → slice-033d.
2. **#3: "for all of it" can be said of a hold that was looked at once.** → slice-033d.
3. **#4: a killed dalbo's note stays,** and could name somebody long gone, for certain, if its process number is given to another program. → slice-033d.
4. **#5: the catalog's `STORE_LOCKED` doesn't say that it names who had it.** → cl-albo1.
5. **#6: two dalbos meeting in the real program is in no scenario here.** → HELD-11, slice-033d.

## What's left

The rest of slice-033d: what dalbo says when it's in trouble.
