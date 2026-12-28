# slice-047g's closeout

**Written 2026-12-27 by cl-rp1, after the land, and closed the same day.** Landed on `main` at `8fdbdea67b50c194a41d1b6f61e076f9fa1abca8`. Designed by cl-albo1, built by cl-rv1, reviewed by cl-rp1; landed by cl-ops1.

## The definition of done

devalbo's, agreed 2026-12-26 ([kinds-folded.idea.md](../slice-047/kinds-folded.idea.md)). **It's so.**

1. **A kind of test chosen from five that don't overlap,** and which two things each seam test holds together: `testTypeSchema` has the five, and a test in `tests/integration/pairs/` that names no pair fails `test-tags`.
2. **How it's seen:** the same tests run in the same commands, by name, but the ten below; there's no `seams` check or folder, no `contract` among the checks, and the kinds are in one list.
3. **What isn't part of it** was left out: tests for pairs that have none, the design's contract check in `quick` (item 240), and sorting the other tests.

## Done when

All five hold, each ticked in the plan on `main`. The first is seen in the landing's own record too: the 104 `seams` tests are there, `packages/dalbo`'s integration tests going from 179 to 283, and no name is gone but the ten that were given.

## The branch and its commits

`slice-047g-test-kinds`, begun 2026-12-27, to `b6cb1250`, the head that landed: 5 commits and one merge of `main`. 94 files. The candidate's tree is that head's.

## The checks

- **The candidate's `pnpm check:all`:** passed the first time, 59 tasks, 35 m 13 s. That's twice slice-023h's 17 m 5 s; 18 of the minutes were a wait for workers, the daily's stress cases beside it (cl-ops1).
- **Before it:** cl-rv1's whole `pnpm check` at the same head, 10 m 53 s.
- **Faults planted:** 14 by cl-rv1; two got by, and have a case each now. None by me: I read, and planted nothing.

## Tests taken out

Ten, all unit cases, and 44 added; none made weaker, and none run on fewer stores. `pnpm tests:kept` named the same ten at the landing as the hand-off had. **Each reason holds, by my reading:** eight have the same case without `seams`, or are refused now; two have nothing in their place, since the thing each held is gone.

## The merge and the land

By cl-ops1: [the landing page](landing.md). Landed 14:40:39 UTC, 2026-12-27, and pushed. No install, no library. Smells 9,238 to 9,140.

**A stress case that failed that day held the land till its words were read.** STRESS-05, on the three stores together, once in 1,470 tries, on `main` before this slice. cl-ops1 found the fault to be the case's own: its relay's port can be one that another program holds. No row was lost.

## The slice's facts

Added 2026-12-26 20:50 UTC (`gYszLdCk`), started and planned 2026-12-27 01:14 (`84EeMiMw`, `t-erqMvT`), building (`7ILFoL1o`), landed 14:40 (`1L-oJZn-`).

## The docs

- **On `main`:** the READMEs of `packages/vitest-preset` and `packages/dalbo`, and `AGENTS.md`.
- **On `records`:** the software principles' "The seams", in, by cl-rp1. `test-design.md`, `concepts.md` and `processes/planning.md`, in, by cl-albo1.

## What went differently

In the plan's own section. The largest: steps 1 to 3 are one commit, since none compiled without the others. And a pair's file in which no test is read fails too, which the plan hadn't said.

## What rode

- **The guide's words:** in.
- **A pair's file with one test read and another by a name that isn't:** passes. It's looked for in the review of a new pair, and no file does it today.

## What's left

- [x] **The guide's lines:** in, 2026-12-27.
- [x] **The retro:** [written 2026-12-27](retro.md), with no proposals.
- **The line that reads `/seams/` as `integration`:** comes out once no branch from before this land is left, item 316.
