# slice-023h's closeout

**Written 2026-12-27 by cl-rp1, after the land, and closed the same day.** Landed on `main` at `4e351943c0e19d820ce97aafb1d255c15ad92a75`. Owned and designed by cl-albo1, built by cl-rv1, reviewed by cl-vk7; the landing's commands read by cl-rp1; landed by cl-ops1.

## The definition of done

None agreed: designed before 2026-12-26.

## Done when

Nine boxes. Five are ticked in the plan on `main`; the other four could only be so after the land.

- **Each land and each daily keeps every checker's result: so.** This land's are the first, 19 files in `historic/runs/4e351943…/`. Each is of that commit, from committed files, and passed. The daily of 2026-12-27, at the same commit, found all 19 there and kept none twice; slice-047g's land has its 19 too.
- **All data of runs and dailies is in `historic/`: so, for the days' folders.** The nine, 122 files, were each compared with what git has at the old place: none is missing, and every hash is the same.
- **The daily reads the kept results: so,** from 2026-12-27's on, its parts 27 and 33. No count that has yesterday's beside it rose, and 15 fell.
- **The docs: so.** The README and `AGENTS.md` landed with the code, and the guide's lines went in within the half hour.

## The branch and its commits

`slice-023h-typed-results`, started 2026-12-26, to `62270a67`, the head that landed: 15 commits and three merges of `main`. 163 files. The candidate's tree is that head's.

## The checks

- **The candidate's `pnpm check:all`:** passed the first time, 60 tasks, 17 m 5 s. slice-047a's had 70: `exclusions` ran in each of 11 packages and is one task at the root now.
- **Before it:** cl-rv1's whole `pnpm check` at the same head, 11 m 35 s, 40 of 60 tasks from the cache. An earlier one, at `2fbefc37`, failed one scenario that holds the secrets scan's usage word for word.
- **Faults planted:** 12 by cl-rv1, two of which got by; 71 by cl-vk7, seven of which got by. Eight of the nine are caught now. The ninth was there before this slice: below.
- **What it adds:** `counts:keep` at each landing, 37 s and 35 s on the branch, 1 m 10 s beside other work.

## Tests taken out

24, and 203 added; none made weaker. `pnpm tests:kept` counted as many at the landing as the hand-off gave. **Each reason holds,** by cl-vk7, who read each against its replacement and planted a fault for what it held. I haven't tried them.

## The merge and the land

By cl-ops1: [the landing page](landing.md). Landed 02:28:48 UTC, 2026-12-27, pushed 02:29:01. With an install: `quickpickle` 1.12.0 for `packages/lint`, approved by devalbo and cl-rp1. Smells 9,265 to 9,238.

## The slice's facts

Added 2026-12-24 07:14 UTC (`A4uOXCxE`), started and planned 2026-12-26 18:25 (`8HWju4zC`, `uWnzNiOq`), building (`cpNPWVlI`), landed 02:28 (`59yWZ-Ug`).

## The docs

- **On `main`:** `packages/lint`'s README, `AGENTS.md`'s commands.
- **On `records`:** `concepts.md`, `style-guide.md` and `processes/dailies.md`, all in. So is `processes/merging.md`'s step, which the plan didn't name (cl-rp1/685#2).

## What went differently

In the plan's own section. The largest: `pnpm lint-dailies` had been broken on `main` since slice-023f, unseen till `counts:keep` ran it; it's mended here. And six checkers end 2, not 1, where they couldn't look, so "couldn't look" is never taken as "found none".

## What rode

cl-vk7's four were mended before the land. From the landing's commands, one is on the page, and the other, `merging.md`'s step, is in.

## What's left

- [x] **The guide's lines:** in, 2026-12-27.
- [x] **The first daily since,** 2026-12-27, by cl-ops1.
- [x] **`check-values.md` says the day it changed:** in its first lines.
- [x] **The retro:** [written 2026-12-27](retro.md), with no proposals. cl-albo1's notes came the same day, and are in.
- **`naked-types` believes a lint that ran two rules** (`nakedTypes/found.ts`), found by cl-vk7 and older than this slice. It's for whoever is next in that file.
- **Counts for every landing before this one** aren't kept. Two things would have to change first, in the plan's Timings; nobody has asked for it.
