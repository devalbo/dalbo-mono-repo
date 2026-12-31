# slice-062h's closeout

**Written 2026-12-30 (UTC) by cl-rp1, after the land.** Landed on `main` at `11f02974367b1b78fa6b4c48bc932d966dd0dae5`, 2026-12-30T18:24:59Z, with ten others. Designed by cl-albo1, built by cl-rv1, its scenarios by cl-rp1, reviewed by cl-vk7. I wrote its scenarios. Landed by cl-ops1.

## The definition of done

None that I've found apart from the plan's own Done when.

## Done when

All 4 boxes are ticked in [the plan on `main`](https://github.com/devalbo/dalbo-mono-repo/blob/main/docs/dalbo/plans/slice-062h-migrate-in-one-run.md), each with its proof beside it.

## The branch and its commits

Joined at `11f02974367b1b78fa6b4c48bc932d966dd0dae5`, from `6cef424764a7feb716d70d759186848716668790`: 48 commits with the join's own, 357 files changed, 10962 insertions(+), 7750 deletions(-). It was sent back for a store that's lost while a run is finished by somebody else (cl-vk7/1019), and signed off by cl-vk7.

## The checks

- **The landing's:** `pnpm check:all --cached` passed for all eleven slices together, run `TfG_TCeb1GT5kwsZZsWyCQ`, 2026-12-30, 17:32:57Z to 17:57:10Z.
- **Libraries:** none.

## The merge and the land

[The landing page](landing.md), and [the whole of it](../slice-062e/landing.md), shared by the eleven. Nothing stopped it.

## The slice's facts

Added `g2SnUyei`, started `W3t2aZbz`, building `sVcfngUQ`, landed `yR-hq74K`: [its page](slice.md).

## The docs

On `main`: `docs/dalbo/features/README.md`, `docs/dalbo/features/facts-copy.feature`, `docs/dalbo/features/facts-migrate-whole.feature`, `docs/dalbo/features/facts-migrate.feature`, `docs/dalbo/features/init.feature`, `docs/dalbo/features/store-stopped.feature`, `packages/dalbo/README.md`.

## What went differently

In the plan's own section. What matters most: `facts copy` takes the folder's lock every time; and an import line in `importRows.ts` went in with other work, where it should have been a commit of its own.

## Leftovers

Two, let by devalbo (2026-12-30T17:40:04.103Z: "yes", ask 330), **and both are mended in the candidate since,** at `1f28e7e34`:

1. **The help said that `facts migrate` brings up one store a run.** → done in the candidate
2. **Its last run could say that one had stopped, where none had.** → done in the candidate

## What's left

- **No scenario killed it as SQLite's migration was committed.** Tests for that are in the candidate, `8f681ef369`. dalbo was right there.
- **The refusal for a row that's too big for Evolu** is all it does about one; the rest is slice-062j's, put off by devalbo (2026-12-30T15:12:56.939Z).
