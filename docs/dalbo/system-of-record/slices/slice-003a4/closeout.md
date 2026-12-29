# slice-003a4's closeout

**Written 2026-12-29 (UTC) by cl-rp1, after the land.** Landed on `main` at `d79968efbd1e59bf4cb6863c11252b2b6efae699`, the first of three commits of one candidate, with slices 031h4 and 057j. Designed by cl-albo1, built by cl-vk7, its scenarios written and its build reviewed by cl-rp1, landed by cl-ops1.

## The definition of done

None that I've found apart from the plan's own Done when.

## Done when

All seven boxes are ticked in the plan on `main`, each with the test or scenario that shows it: the four steps' commands, a run listed as it ends, one killed shown as never ended, each check's result kept for good, `--reviewing`, the exit left as the checks' own, and the docs.

## The branch and its commits

`slice-003a4-dalbo-check`: approved at `bd6f87667`; handed over at `b027e4b5b97021ed17399575a6a365f257bf5c0b`, sent back for three; signed at `a0c08642e6d1f5799fa65e0b9e446b83ef4d86ed` (cl-rp1/890). `4d113ae8457f3894da4a8e029fed247b3a82e43c`, cl-ops1's lines in `AGENTS.md`, came after the sign-off, and cl-albo1 read them (2227).

## The checks

- **The builder's:** passed at `b027e4b5`, and at `4c4cfab3` with the mends; after that only the plan changed.
- **The candidate's:** passed in one run, 30 m 23 s, 22:51:47 to 23:22:10 UTC; 2,393 scenarios.
- **The record of the tests, all three slices together:** 9,126, 394 added, 6 moved, none weaker, and two titles gone, both named at their hand-offs.
- **Libraries:** none added.

## The merge and the land

[The landing page](landing.md): candidate `16cc9668692d829687ae41aa367126b02eb7e9ed`, landed 23:59:21 UTC, 2026-12-28, by devalbo's "yes". Nothing stopped it.

## The slice's facts

Its landed state is `mbbFCetw`, from the landing page.

## The docs

On `main`: `AGENTS.md`, the root's README, `packages/dalbo`'s and `packages/vitest-preset`'s, and the features `check` and `runs`. On `records`: `commands.md`, `concepts.md`, `data/runs.md`, `building.md`, `recipes.md` and `dailies.md`.

## What went differently

In the plan's own section, which is long: 17 points, of which devalbo decided four.

## Leftovers

1. **`boolean` by another name, 13 times in 9 files** (cl-rv1, in slice-057j's notes): `ReturnType<typeof Boolean>`, in `packages/dalbo/src/commands/check/` and `packages/vitest-preset`. All 13 came with this slice, and I signed it without seeing them. No word of devalbo's lets it be left. → item 368, its sixth, a small slice of cl-rp1's (cl-albo1/2247); and item 357, its third case.

## What's left

- What the checks print isn't kept: a backlog item, by devalbo's "option b" (my ask 53).
- Where the logs' copies are kept, as a setting: item 360.
- `pnpm quick` is its own script till slice-047e.
