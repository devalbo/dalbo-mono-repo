# slice-041's closeout: its first part

**Written 2026-12-29 (UTC) by cl-rp1, after the land.** Landed on `main` at `fb5da3f1d1239750d10ac333ed9410150c78fbe6`, with slice-062d. Designed by cl-albo1, begun by cl-vk7 and finished by cl-rp1, its checks by cl-rv1, landed by cl-ops1. I built part of it, so cl-vk7's sign-off, and my reading of cl-vk7's lines, are what say it's right, and not this page.

## The definition of done

None that I've found apart from the plan's own Done when.

## Done when

All three boxes are ticked in the plan on `main`: a row tagged `not-built:` is let by only while it fails for that; any other failure fails, and so does its passing; and the run ends with how many were let by, for each slice or backlog item. By 24 planted faults, each caught, and cl-rv1's checks.

## The branch and its commits

`slice-041-not-built`, from `main`, with `slice-041-not-built.verification`: handed off at `f289d42d930dfd10b85e1191f10f9d23f9286b0d`, sent back for one assertion (cl-vk7/930), mended at `7760322280972dbad069c038bccfd5812e13bb86`, and signed off with slice-062d and `main` in it at `be0db714551394f261fbe7734c15e9fa2361c903` (cl-vk7/934).

## The checks

- **The candidate's:** run `N2W4HnWF_NN9mG1fmUR-FA`, passed, 35 m 24 s.
- **Libraries:** none.

## The merge and the land

Joined as `52581b40`. [The landing page](../slice-062d/landing.md), with slice-062d's.

## The slice's facts

Added `G1Uks-Ky`, started `_7Tv0g5n`, building `njcfU-qS`, landed `dNRZzQYM`: [its page](slice.md).

## The docs

On `main`: `packages/vitest-preset`'s README. On `records`: `test-design.md`, which says how the tag is used.

## What went differently

In the plan's own section. The one that matters most: the whole check found a fault of `main`'s, mended here. One run in 64 had an id that began with a dash, and `dalbo runs <run>` read it as an option.

## Leftovers

1. **`LetByMark`,** a type of its contract that nothing uses, which `pnpm dead-code` names since the landing: not said at the hand-off, and found at the landing. → taken out in slice-056, which was being built (devalbo, 2026-12-29T21:46:16.687Z: "why not include it as a bit in current work").

## What's left

- **The second part,** the daily that finds tags whose slice has landed, and the query: slice-041a, added at devalbo's word (2026-12-29T20:33:06.850Z, "yes").
