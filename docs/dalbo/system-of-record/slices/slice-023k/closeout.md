# slice-023k's closeout

**Written 2026-12-27 by cl-rp1, after the land.** Landed on `main` at `18bf2a1a6a484d8efb12b12563a3b5a328bc0c45`, with slices 055c and 057a. Designed by cl-albo1, built by cl-vk7, its tests and review by cl-rv1, landed by cl-ops1. **Closed 2026-12-27.**

## The definition of done

[Agreed by devalbo, 2026-12-27.](../slice-023/bucket/idea.md) What shows each is the plan's; I ran the command on `main` myself.

- **A scenario step can be added without `lint-counts` failing: so.** A `Given` added by hand passed.
- **What's in the bucket can be read at any time: so.** `pnpm counts:for-later` on `main` says 1,062, by rule, with each one's why and its files.
- **The bucket is one more for a new `Given`: so, but it's two,** since two of the rules count it. The plan says so.
- **Whatever else the four rules find still fails: so.** `Make()` failed on the line above a `Given`.
- **It's named and counted each day in the history: so for a landing;** in the first daily after this, waiting.
- **Nothing goes in unlisted, or without devalbo's words: so.** Each way tried was refused.
- **Not part of it, and not done:** judging what's in it, item 333; letting any folder off.

## Done when

All five boxes are ticked in the plan on `main`, each with what shows it.

## The branch and its commits

`slice-023k-bucket`, from `main`: `d2aed42a` and `38e86eba` the plan and contract; `37802097` step 1; `2a92f1b4` step 2; `6b2d1892` step 5; `dcf0d0ad` step 6; cl-rv1's tests from `bfd2d333` to `ce89d2c7`; `5c81dce4` the plan's end; `812d406f` the counts with `main` in; `5c35f8dc` three tests from the review, the head signed.

## The checks

- **The candidate's `pnpm check:all`:** each of the 60 tasks passed at `18bf2a1a`, over two runs: [the landing page](landing.md).
- **Its time:** `lint-counts` 4.7 s, from 3.7 s; more than 2 s added would have been too slow.
- **Libraries:** none changed.

## Tests taken out

None that either review names.

## The merge and the land

[The landing page](landing.md). Landed at 22:28:22 UTC, 2026-12-27, and pushed by 22:28:37, by cl-ops1, by devalbo's "yes, land 55c, 57a and 23k".

## The slice's facts

Added 2026-12-27 17:52 UTC (`HL864iVe`), started 18:50 (`Yfmuub3J`), planned and building (`QuFeVu8y`, `TaYM3RzS`), landed 22:28 (`FysKslEk`).

## The docs

`AGENTS.md`'s row for `pnpm counts:for-later`, and `packages/lint/README.md`.

## What went differently

In the plan's own section: the second look is one run a rule, and `laterFor`, what each is for later for, came in while it was built.

## What rode

Nothing.

## What's left

- **What's in the bucket is to be judged,** with the style for scenario code: item 333.
- **`folder-reach`'s hidden finds** are brought to devalbo with slice-051's plan.
