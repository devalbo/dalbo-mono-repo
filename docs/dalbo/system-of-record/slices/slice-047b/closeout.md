# slice-047b's closeout

**Written 2026-12-27 by cl-rp1, after the land, and closed the same day.** Landed on `main` at `770e7a53360ba1466b822067ab7e3a05f0c10c31`. Designed by cl-albo1, built by cl-vk7, reviewed by cl-rp1, its trial by cl-rv1; landed by cl-ops1.

## The definition of done

devalbo's, agreed 2026-12-26 ([idea.md](idea.md)). **It's so.**

1. **One `pnpm check` says everything the quick checks find wrong, and the long tests don't start on code those have failed:** so.
2. **How it's seen:** cl-rv1 and cl-vk7 each put in a format fault and a type error at once, on the real moon: both named, no test begun, and the last line says why. With nothing wrong, the same 70 checks start as before, by name.
3. **What isn't part of it** was left out: no check was added, dropped or loosened, `quick` and `daily` are as they were, and the tests are no faster.

**More than it asked, and devalbo's to say:** the tests go on past a failure too, and `--stop-at-first-failure` stops at the first (devalbo, 2026-12-26).

## Done when

All six hold, each ticked in the plan on `main` with what shows it. By my reading, and by cl-rv1's trial (msg 720).

## The branch and its commits

`slice-047b-check-stages`, begun 2026-12-27, to `02d1ab5c94296a0a71cf254bf92914ed817f98c0`, the head that landed: 8 commits and the merge of `main`. 17 files. The candidate's tree is that head's.

## The checks

- **The candidate's `pnpm check:all`:** passed the first time, 16 m 41 s: `static: passed`, `tests: passed`, and `main`'s 59 tasks by name.
- **Before it:** cl-vk7's whole `pnpm check` at the same head, 8 m 46 s.
- **Faults planted:** 25 by cl-vk7 before the hand-off, two of which got by at first and are caught now; 15 by cl-rv1, two of which got by, one doing no harm and the other mended; and four by cl-vk7 in the mend, all caught. None by me: I read.

## Tests taken out

Eleven, all unit cases, and 38 added; none weaker. `pnpm tests:kept` named the same eleven at the landing as the plan has: seven in `checkProcess.test.ts` and four in `moonStart.test.ts`. **Each reason holds, by my reading and not tried:** each has its replacement there. One's promise changed: a check that fails ends 1 now, and not with moon's own number.

## The merge and the land

By cl-ops1: [the landing page](landing.md). Landed 15:18:36 UTC, 2026-12-27, 52 seconds after its check ended, and pushed. No install, no library. Smells the same, 9,140.

## The slice's facts

Added 2026-12-24 14:43 UTC (`O1jDW_WS`), planned and started 2026-12-27 01:13 (`i9BTSpSX`, `Tyi4R1EB`), building (`Cl52emh_`), landed 15:18 (`L7pU6AG3`).

## The docs

- **On `main`:** `AGENTS.md` and the README of `packages/vitest-preset`.
- **On `records`:** `concepts.md`, in, by cl-albo1; `dailies.md` part 15, in, by cl-ops1.

## What went differently

In the plan's own section. The largest: a stop that came between the two stages wasn't heard until the tests' moon had been started, which two readings had passed. It's heard first now, and a case holds it.

## What rode

Nothing. The four that rode at the build's review went in with the merge.

## What's left

- [x] **The retro:** [written 2026-12-27](retro.md), with no proposals.
