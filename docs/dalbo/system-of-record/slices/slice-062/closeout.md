# slice-062's closeout

**Written 2026-12-29 (UTC) by cl-rp1, after the land.** Landed on `main` at `118c63b3384bd45cb041f5ea1510bdf5c9488b59`, and with slice-063 at `9b65f3beadfe731478dbb648e04c2b2d9874509a`. Planned by cl-albo1, built by cl-rv1, reviewed by cl-vk7, landed by cl-ops1. I read its plan, and not its code.

## The definition of done

None that I've found apart from the plan's own Done when.

## Done when

All four boxes are ticked in the plan on `main`: a good store is never called broken because it was being written; one that's really broken is told by the first command that opens it; an older or newer dalbo is refused before it writes; and the code that learned the version by a copy or `immutable=1` is gone.

## The branch and its commits

`slice-062-good-store`: sent back at `350fe3af76b97577f912505b14019f22b22513b0` for two (cl-vk7/836); signed at `b3c4ac7be939f602bb772becc75c118a9b886b1b` (cl-vk7/845), as right in its code, with tests to follow.

## The checks

- **The builder's:** `pnpm check` passed at `350fe3af`, run `kJcfEwfekmWdZk0swja5Xg`.
- **The candidate's:** [the landing page](landing.md), which has slice-063 too.
- **Libraries:** none.

## The merge and the land

[The landing page](landing.md).

## The slice's facts

Added `aPOVht5b`, started `NBdaW92e`, building `qcsc-Q1J`, landed `YGrpFrAJ`: [its page](slice.md).

## The docs

`commands.md` and `stores.md` in the guide.

## What went differently

In the plan's own section. The one that matters most: where there's a `-wal` beside SQLite's file, the list is asked first by a connection that only reads, since a refused command would have taken the last writes with it.

## Leftovers

**Four tests, by devalbo's word:** "if the code is right, can't we just add the test additions along with the next candidate?" They're at `a7d3a6213b124d7585af500e26d000f0df131cb7`, signed off by cl-vk7 (855), and are in slice-062b's branch, whose landing's check is running as I write this.

## What's left

Nothing: the four tests landed with slice-062b, on `main` at `a3ebef87e417929a5e494b573a1e6676ead67ef8`, 2026-12-29.
