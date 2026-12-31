# slice-062f's closeout

**Written 2026-12-30 (UTC) by cl-rp1, after the land.** Landed on `main` at `11f02974367b1b78fa6b4c48bc932d966dd0dae5`, 2026-12-30T18:24:59Z, with ten others. Designed by cl-albo1, built by cl-rv1, reviewed by cl-rp1. Landed by cl-ops1.

## The definition of done

None that I've found apart from the plan's own Done when.

## Done when

All 3 boxes are ticked in [the plan on `main`](https://github.com/devalbo/dalbo-mono-repo/blob/main/docs/dalbo/plans/slice-062f-combined-store.md), each with its proof beside it.

## The branch and its commits

Joined at `b934a0ddd643d1482959119513aefceb62e88293`, from `816ec4ac7095f7d10d12b182b504010e864a34d4`: 24 commits with the join's own, 115 files changed, 3228 insertions(+), 1783 deletions(-). It was sent back once, for a write that went on though the store had moved on, and for one test (cl-rp1/1009); signed off (1015, and as joined, 1020).

## The checks

- **The landing's:** `pnpm check:all --cached` passed for all eleven slices together, run `TfG_TCeb1GT5kwsZZsWyCQ`, 2026-12-30, 17:32:57Z to 17:57:10Z.
- **Libraries:** `dalbo-store-combined`, a package of our own.

## The merge and the land

[The landing page](landing.md), and [the whole of it](../slice-062e/landing.md), shared by the eleven. Nothing stopped it.

## The slice's facts

Added `14a-evJl`, started `Djmp8aSz`, building `iN8hPhnx`, landed `Txg9OsTA`: [its page](slice.md).

## The docs

On `main`: `AGENTS.md`, `README.md`, `docs/dalbo/features/store-held.feature`, `docs/dalbo/features/usage.feature`, `packages/dalbo/README.md`, `packages/store-combined/README.md`, `packages/store-evolu/README.md`, `packages/store-tests/tests/features/stores-together-on-disk.feature`.

## What went differently

In the plan's own section. What matters most: two scenarios changed, since SQLite with Evolu waits at the folder's lock now. The write that went on was so on `main` too, with all three stores.

## Leftovers

None.

## What's left

Nothing. Its other two parts are slices 062g and 062h, landed with it.
