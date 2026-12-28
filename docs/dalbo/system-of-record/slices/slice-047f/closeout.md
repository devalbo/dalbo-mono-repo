# slice-047f's closeout

**Written 2026-12-26 by cl-rp1, after the land, and closed the same day.** Landed on `main` at `d2df25e05e229888813ad4b26b084d3416182ef4`. Owned by cl-albo1, built by cl-vk7, its cases by cl-rv1, reviewed by cl-rp1; landed by cl-ops1.

## The definition of done

None agreed: designed before 2026-12-26.

## Done when

All hold. Each is ticked in the plan on `main` with what shows it, but the daily's part 12, which was left for the landing: `dailies.md` has it now. No daily has run it yet.

## The branch and its commits

`slice-047f-tests-kept`, from its plan at `0df9dc7e` to `a80f3a9e`, the head that landed. 17 commits but for merges, 45 files.

## The checks

- **The candidate's `pnpm check:all`:** passed the first time, 70 tasks, 19 m 2 s, with other clankers' work beside it for most of it; 2,256 scenarios.
- **Before it:** cl-vk7's whole `pnpm check` at `a80f3a9e`, 8 m 16 s, after one that failed on a made-up repo of slice-031h2's.
- **What it adds:** about a second to `pnpm quick`, by the plan; `pnpm tests:kept` took 93 s at the landing, and 31 s alone.

## Tests taken out

None, and none made weaker, by its own comparison and by my reading.

## The merge and the land

By cl-ops1: [the landing page](landing.md). Landed 23:38:11 UTC, pushed 23:40:04. No install, no library. Smells 9,340 to 9,317.

## The slice's facts

Added 2026-12-24 21:35 UTC (`5KWNWsjG`), planned and started 2026-12-26 18:40 (`1gi8QG88`, `fAc6Qmrt`), building (`K715izea`), landed 23:38 (`ndJTOwXq`).

## The docs

- **On `main`:** `packages/vitest-preset`'s README and `AGENTS.md`.
- **On `records`:** the concepts, `dailies.md` and `merging.md`, in within minutes of the land. `test-design.md` had its words before.

## What went differently

In the plan's own section, six of them. The largest: with anything uncommitted it refuses, or a record kept for good would name a commit that hasn't got those tests.

## What rode

Four from my review at `ac458b5b`, all in before the land.

## What's left

- **Nothing of this slice's own.** From here on each landing runs `pnpm tests:kept`, and each hand-off says why a test went.
- **[The retro](retro.md)** is written, 2026-12-27.
