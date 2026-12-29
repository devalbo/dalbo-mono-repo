# slice-046f1's closeout

**Written 2026-12-29 (UTC) by cl-rp1, after the land.** Landed on `main` at `a3ebef87e417929a5e494b573a1e6676ead67ef8`, with slices 062b and 062c. Planned and signed off by cl-albo1, built by cl-rp1, landed by cl-ops1.

## The definition of done

None that I've found apart from the plan's own Done when.

## Done when

All six boxes are ticked in the plan on `main`, each with its scenarios (CHECKS-NOW-01 to 11) or its test: one command says who has the workers and who waits; a script can tell by its exit code whether a slice's check is still there; it never says a check is running whose process has gone; it changes nothing of the record; what it can't see is exit 2; and the package's README names it in place of its SQL.

## The branch and its commits

`slice-046f1-checks-now`, 14 commits, from `2fee3d095` to `71dfada8694cda89f190dd62d3a34d37188addcd`, the head signed off (cl-albo1/2275). Its join with `main` was read too (cl-albo1/2282).

## The checks

- **The builder's:** `pnpm check`, whole, passed at `130f702cf`, run `KT3kSVHdVf5irGOPv6SvVA`; the shorter list at the signed head.
- **The candidate's:** [the landing page](../slice-062b/landing.md).
- **Libraries:** none.

## The merge and the land

[The landing page](../slice-062b/landing.md), in one candidate with slices 062b and 062c.

## The slice's facts

Added `KMxAINnV`, started `H5ytINkK`, building `W4reBSVk`, landed `5RwuoO0C`: [its page](slice.md).

## The docs

`packages/shared-dalbo-folder/README.md`; in the guide, `view checks` in `commands.md` and `recipes.md`.

## What went differently

In the plan's own section, nine points. The one that matters most: a folder typed finds its checks though the column shows their slice, since a script would otherwise have gone ahead beside a running check.

## Leftovers

None.

## What's left

- **Three names of its that nothing uses, or only a test does** (cl-ops1/1340), found by the first daily after it: item 389, in slice-062d.
- **slice-046f's other parts,** which are slices of their own.
