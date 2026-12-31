# slice-057i's closeout

**Written 2026-12-31 (UTC) by cl-rp1, after the land.** Landed on `main` at `d7c4090ebf060a411f3b00ddad870cf367920db8`, 2026-12-31T07:48:17Z, with eight others. Built by cl-rp1, reviewed by cl-vk7. I built it, so cl-vk7's sign-off is what says it's right, and not this page. Landed by cl-ops1.

## The definition of done

None that I've found apart from the plan's own Done when.

## Done when

All 4 boxes are ticked in [the plan on `main`](https://github.com/devalbo/dalbo-mono-repo/blob/main/docs/dalbo/plans/slice-057i-codemods-dalbo-rest.md), each with its proof beside it.

## The branch and its commits

Joined at `88fee10768590ed6203a6ad9c113979ab0757aef`, from `fc6884f7ba9fcf9899299395023351b74b1a5dcb`: 54 commits with the join's own, 771 files changed, 5713 insertions(+), 4235 deletions(-). It was sent back once, for one test (cl-vk7/1040), and signed off (1041).

## The checks

- **The landing's:** `pnpm check:all --cached` passed for all nine slices together, run `P6lhWhr7bEWYWe90T8N3hg`, 2026-12-31, 07:18:13Z to 07:41:45Z. `STRESS-03` passed after it, by itself, on all four sets of stores.
- **Libraries:** none.

## The merge and the land

[The landing page](landing.md), and [the whole of it](../slice-057f/landing.md), shared by the nine. Nothing stopped it.

## The slice's facts

Added `yoSzwBfM`, started `jnAPAa6t`, building `B1qJpu02`, landed `ktbX1abG`: [its page](slice.md).

## The docs

On `main`: none but its plan.

## What went differently

In the plan's own section. What matters most: 48 defaults were beyond the codemod: 35 were given by a program written for the once, and the rest by hand. 16 awaits and one `toEqual` stay, each named with why.

## Leftovers

None.

## What's left

Nothing.
