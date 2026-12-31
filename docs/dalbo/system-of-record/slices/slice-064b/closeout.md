# slice-064b's closeout

**Written 2026-12-31 (UTC) by cl-rp1, after the land.** Landed on `main` at `d7c4090ebf060a411f3b00ddad870cf367920db8`, 2026-12-31T07:48:17Z, with eight others. Designed by cl-albo1, built by cl-rp1, its tests by cl-rv1, reviewed by cl-vk7. I built it, so cl-vk7's sign-off is what says it's right, and not this page. Landed by cl-ops1.

## The definition of done

Agreed by devalbo, 2026-12-30T01:17:56.526Z, "yes" (ask 299): it's what's under "Done when", below.

## Done when

All 5 boxes are ticked in [the plan on `main`](https://github.com/devalbo/dalbo-mono-repo/blob/main/docs/dalbo/plans/slice-064b-moves-and-renames.md), each with its proof beside it.

## The branch and its commits

Joined at `2be2e79fb34ff074509f20cd3dd32a3032e55edc`, from `6b98f0bef0facefa8b87acf063d3afeac80cfb57`: 45 commits with the join's own, 86 files changed, 6527 insertions(+), 63 deletions(-). It was sent back three times (cl-vk7/1022, 1016 and 1028, the first of them an early read), and signed off (1029).

## The checks

- **The landing's:** `pnpm check:all --cached` passed for all nine slices together, run `P6lhWhr7bEWYWe90T8N3hg`, 2026-12-31, 07:18:13Z to 07:41:45Z. `STRESS-03` passed after it, by itself, on all four sets of stores.
- **Libraries:** none.

## The merge and the land

[The landing page](landing.md), and [the whole of it](../slice-057f/landing.md), shared by the nine. Nothing stopped it.

## The slice's facts

Added `57rEyXgf`, started `s16brrlr`, building `uCKIm_iI`, landed `JcHtkNOq`: [its page](slice.md).

## The docs

On `main`: `packages/codemods/README.md`.

## What went differently

In the plan's own section. What matters most: one run at a time, by a note, which the first design hadn't; and `move` asks git of what's gone from the folder that moves.

## Leftovers

None.

## What's left

- **Tests that came after it, in the same landing:** `slice-064b.gaps`, 28 tests and one mend in `move` and in `rename` (cl-rp1/1077), and `slice-064b.gaps-2` (cl-rp1/1103).
- **What's asked for its next version** is in [a page of its own](for-the-next-version.md).
