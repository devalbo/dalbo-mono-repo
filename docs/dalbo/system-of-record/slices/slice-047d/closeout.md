# slice-047d's closeout

**Written 2026-12-29 (UTC) by cl-rp1, after the land.** Landed on `main` at `6aed73c1394adde261e31c73e397e38067268b0b`, with slices 023l and 070a. Planned by cl-albo1, built by cl-rp1, its first tests and its review by cl-rv1, landed by cl-ops1. I built it, so cl-rv1's sign-off is what says it's right, and not this page.

## The definition of done

None that I've found apart from the plan's own Done when.

## Done when

All five boxes are ticked in the plan on `main`: a row that's new or higher than `main`'s fails without an approval of its own; one that has it passes, and is said; every list has one form, but the secrets scan's; one command lowers them all; and no row was changed by the rewriting, 446 of them read the same by three readers.

## The branch and its commits

`slice-047d-lists-alike`: handed off at `32ca51229f6e2e8e49346cff3b7356e045b441b4`, sent back for four (cl-rv1/1019), mended at `d38704aae1017918b5eb759854e2c1af4935c050`, joined with slice-023l and signed off at `93f1256b972a296952dac0af222e703be9490fac` (cl-rv1/1024).

## The checks

- **The candidate's:** run `namMoMLCaDhH6kSKPm1UGA`, passed, 23 m 30 s. No whole check was run at the hand-off, by the rule of 2026-12-29.
- **Libraries:** none.

## The merge and the land

Joined as `2c2da112b7b410341d1099ae2973774a9dbb8f6a`. [The landing page](landing.md).

## The slice's facts

Added `xCQClfPY`, started `K3gPPdTd`, building `UmbOs-71`, landed `CqYoNxYW`: [its page](slice.md).

## The docs

`AGENTS.md`, `packages/lint`'s README, and `dalbo/approvers.json`, new.

## What went differently

In the plan's own section, nine lines. The one that matters most: `--raise` refuses a list it can't raise, where it had said that every list was as it was.

## Leftovers

1. **The reader of the lists' old form** (item 384): needed for this one landing. → devalbo, 2026-12-29: "2 - ok". Done at `2af6effa40ccfacf6c0db50498a27f45949944eb`, on `main` with the next landing.

## What's left

- **A list that's new, with no approval, was let by** (cl-vk7/928), as this plan had it. → devalbo, 2026-12-29T20:24:32.585Z: "yes", to its being refused; slice-066 builds it.
