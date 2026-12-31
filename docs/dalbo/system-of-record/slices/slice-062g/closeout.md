# slice-062g's closeout

**Written 2026-12-30 (UTC) by cl-rp1, after the land.** Landed on `main` at `11f02974367b1b78fa6b4c48bc932d966dd0dae5`, 2026-12-30T18:24:59Z, with ten others. Designed by cl-albo1, built by cl-vk7, its scenarios by cl-rv1, reviewed by cl-rp1. Landed by cl-ops1.

## The definition of done

None that I've found apart from the plan's own Done when.

## Done when

All 5 boxes are ticked in [the plan on `main`](https://github.com/devalbo/dalbo-mono-repo/blob/main/docs/dalbo/plans/slice-062g-stopped-write.md), each with its proof beside it.

## The branch and its commits

Joined at `dd5ac87d22313b9ce8776f1ae0574a91a614c677`, from `03329a0a88ea9f11f9995c044b1d1d9ebb65a701`: 36 commits with the join's own, 173 files changed, 7032 insertions(+), 707 deletions(-). It was sent back once, for a finish that could wait for ever and for an import (cl-rp1/1035); signed off (1038).

## The checks

- **The landing's:** `pnpm check:all --cached` passed for all eleven slices together, run `TfG_TCeb1GT5kwsZZsWyCQ`, 2026-12-30, 17:32:57Z to 17:57:10Z.
- **Libraries:** none.

## The merge and the land

[The landing page](landing.md), and [the whole of it](../slice-062e/landing.md), shared by the eleven. Nothing stopped it.

## The slice's facts

Added `VcFw2nF3`, started `zw7-YBDL`, building `KMPoE5b7`, landed `eim2mRwX`: [its page](slice.md).

## The docs

On `main`: `docs/dalbo/features/store-stopped.feature`, `docs/dalbo/features/trouble.feature`, `packages/dalbo/README.md`, `packages/store-tests/tests/features/stores-together-on-disk.feature`.

## What went differently

In the plan's own section. What matters most: a note that was only half written had no word in the design. It's cleared as the next write is begun.

## Leftovers

None.

## What's left

- **It broke a test of `shared-dalbo-folder`,** found by the candidate's `quick` after I'd signed. Mended in the same landing by `slice-062g.stand-in` (cl-rp1/1052). `slice-062g.held` brought tests of 16 things more (1055).
