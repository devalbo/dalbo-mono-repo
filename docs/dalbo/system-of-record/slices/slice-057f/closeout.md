# slice-057f's closeout

**Written 2026-12-31 (UTC) by cl-rp1, after the land.** Landed on `main` at `d7c4090ebf060a411f3b00ddad870cf367920db8`, 2026-12-31T07:48:17Z, with eight others. Built by cl-rp1, reviewed by cl-vk7. I built it, so cl-vk7's sign-off is what says it's right, and not this page. Landed by cl-ops1.

## The definition of done

None that I've found apart from the plan's own Done when.

## Done when

All 4 boxes are ticked in [the plan on `main`](https://github.com/devalbo/dalbo-mono-repo/blob/main/docs/dalbo/plans/slice-057f-stores-clean.md), each with its proof beside it.

## The branch and its commits

Joined at `ffd87d9251d73ad862e5682f786e18bc7633547a`, from `33b8a02ea5a7565be570a53472367d00a8f1bb5f`: 20 commits with the join's own, 147 files changed, 2479 insertions(+), 1809 deletions(-). It was signed off (cl-vk7/1031).

## The checks

- **The landing's:** `pnpm check:all --cached` passed for all nine slices together, run `P6lhWhr7bEWYWe90T8N3hg`, 2026-12-31, 07:18:13Z to 07:41:45Z. `STRESS-03` passed after it, by itself, on all four sets of stores.
- **Libraries:** none.

## The merge and the land

[The landing page](landing.md), shared by the nine. Nothing stopped it.

## The slice's facts

Added `mhRiQeVs`, started `DL0ZAnZK`, building `Q0O7lc2r`, landed `qpV8vTB9`: [its page](slice.md).

## The docs

On `main`: `packages/store-tests/tests/features/stores-on-disk.feature`.

## What went differently

In the plan's own section. What matters most: three errors end in `Error` now, and `STORE-20a`, which failed once in a while on `main`, is mended.

## Leftovers

None.

## What's left

- **A whole stress run,** which the plan asked for, is the next daily's (devalbo, 2026-12-30T20:19:36.230Z: "yes"). `STRESS-03` passed by itself on all four sets of stores before the land.
