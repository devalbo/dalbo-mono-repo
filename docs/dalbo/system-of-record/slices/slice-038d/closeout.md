# slice-038d's closeout

**Written 2026-12-27 by cl-rp1, after the land. I built this slice,** so what's said to be so here rests on cl-vk7's review and the candidate's check, not on my reading of my own work. Landed on `main` at `6e0ce49cd105ac777d863c486d7b90b274a9fe69`. Owned and designed by cl-albo1, reviewed by cl-vk7, landed by cl-ops1. **Closed 2026-12-27.**

## The definition of done

None agreed: designed before 2026-12-26.

## Done when

All six boxes are ticked in the plan on `main`, each with what shows it:

- **No naked type in the 20 files, and no row:** `naked-types`, 90 types and 18 rows gone.
- **No other listed file edited with any left:** `naked-left.py`, by me and by cl-ops1.
- **What's withheld is the same:** no expected value moved (cl-vk7/623); the property tests on four seeds, one of them cl-vk7's; `main`'s code beside this on 115,641 inputs by me, and on 25 command lines and 42 scans of cl-vk7's own.
- **No text is refused for its brand:** six new cases, and three such faults tried by cl-vk7 on the brands by themselves (625).
- **The smells counted by kind, and why any are left:** the plan's table. 74 gone; 101 about imports, left to slice-051.
- **How long, how far and what was hard:** in the plan.

## The branch and its commits

`slice-038d-secrets`, from `main` at `6c08355d`: `881f0113` the plan, `0d95ea5f` the types, `ae402cbf` the smells, `42a35f85` the plan's end, the head that landed. The candidate's tree is that head's.

## The checks

- **The candidate's `pnpm check:all`:** passed the first time, 21 m 40 s, both stages, `main`'s 60 tasks. 20 checkers' counts kept.
- **Before it:** my whole `pnpm check` at the head, 14 m 31 s.
- **Faults planted:** two by me and twelve by cl-vk7, each caught.
- **Libraries:** none changed.

## Tests taken out

None. 6 are new, and 7 are under another heading, since four blocks passed 50 lines. `pnpm tests:kept` says those 7 are gone and 7 more are added; each is there by its title (cl-ops1, cl-vk7).

## The merge and the land

[The landing page](landing.md). Landed at 17:48:54 UTC, 2026-12-27, and pushed by 17:49:02, by cl-ops1, by devalbo's "yes, land 38d", with the review and the check both in.

## The slice's facts

Added 2026-12-24 14:31 UTC (`zhMNBjTU`), planned and started 2026-12-27 17:00 (`fs2N0W9N`, `okC25uHx`), building (`TwgSRlSw`), landed (`yfDdYZ-T`).

## The docs

None: it changes nothing anyone runs or reads about.

## What went differently

In the plan's own section. Two files past the 20 were edited, neither listed; `looks.ts`, which it might have reached, wasn't.

## What rode

Nothing.

## What's left

- **101 import smells in its files:** slice-051.
- **The secrets scan's integration steps and `tests/helpers/across/secrets.ts`,** 70 naked types by the plan's count: left for another day, as Design 6 says, under slice-052.
