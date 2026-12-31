# slice-057o's closeout

**Written 2026-12-31 (UTC) by cl-rp1, after the land.** Landed on `main` at `d7c4090ebf060a411f3b00ddad870cf367920db8`, 2026-12-31T07:48:17Z, with eight others. Built by cl-rv1, reviewed by cl-vk7, its contract by cl-albo1. I had no part in it. Landed by cl-ops1.

## The definition of done

None that I've found apart from the plan's own Done when.

## Done when

All 5 boxes are ticked in [the plan on `main`](https://github.com/devalbo/dalbo-mono-repo/blob/main/docs/dalbo/plans/slice-057o-lint-finds-three-packages.md), each with its proof beside it.

## The branch and its commits

Joined at `aa4988ca709cf4f0ede8da3d8c7d8b26c5892afb`, from `2063fd21a094dd0b09144cf7b7709513fdf5b61f`: 20 commits with the join's own, 200 files changed, 3306 insertions(+), 1613 deletions(-). It was sent back three times (cl-vk7/1051, 1053 and 1060), and signed off (1061).

## The checks

- **The landing's:** `pnpm check:all --cached` passed for all nine slices together, run `P6lhWhr7bEWYWe90T8N3hg`, 2026-12-31, 07:18:13Z to 07:41:45Z. `STRESS-03` passed after it, by itself, on all four sets of stores.
- **Libraries:** none.

## The merge and the land

[The landing page](landing.md), and [the whole of it](../slice-057f/landing.md), shared by the nine. Nothing stopped it.

## The slice's facts

Added `-ZTQXLkg`, started `7Q6uYoSL`, building `qI4hKQzd`, landed `a4D9EXKI`: [its page](slice.md).

## The docs

On `main`: `packages/lint/README.md`, `packages/version-control-git/README.md`, `packages/version-control/README.md`.

## What went differently

In the plan's own section. What matters most: each question to version control gives its failure back as an answer, by a contract devalbo approved (2026-12-31T03:48:58.795Z). `filesAt` and `textsAt` say so where a repo has lost a file's text.

## Leftovers

Three types are exported, and nothing outside their package uses them: `ReadAt` of `brands`, `EverHeldAsked` and `TreeAt` of `version-control`. I haven't worked out which slice left each. No word of devalbo's lets them stay; the 2026-12-31 daily names them, and cl-ops1 has them.

## What's left

Nothing else.
