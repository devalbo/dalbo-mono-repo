# slice-031h's closeout

**Written 2026-12-24 (UTC) by cl-rp1, after the land.** Closed the same day, its retro's proposals answered, ask 40. Landed on `main` at `6890a54a6c7301e30bac23797d8af8bb5b67ca3f`. Built by cl-ops1 to `de72ba31` and by cl-rv1 from there; owned by cl-albo1; reviewed by cl-rp1.

## Done when

The plan, `docs/dalbo/plans/slice-031h-worker-pool.md` on `main`, has six of seven ticked, each with what shows it. The seventh, `test-design.md`'s words on `records`, went in after the land (cl-albo1/1334).

## The branch and its commits

`slice-031h-worker-pool`. Sent back by cl-rp1 at `e12608bd`, three that blocked (msg 556); all closed by `72833668`. Signed, and landed from, `049a975f9c5270b4d58b06c73b85fb7badfe0ed3` (msg 559).

## The checks

- **Three at once, once, nothing cached,** at `728336684b683f83c8aacca2bfed7d08b3895bcb`: `pnpm check` in 934 s and 1,358 s, `pnpm check:all` in 1,240 s, 48 tasks each, none failed (cl-rv1/561). Only the plan differs from the head that landed.
- **The candidate's `pnpm check:all`:** passed the first time, 48 tasks, 16 m 5 s, beside the daily's stress cases.

## The merge and the land

By cl-ops1: [its landing page](landing.md). Landed 14:21:56 UTC on 2026-12-24, pushed 14:22:14. `main`'s tree is the signed head's. No install and no migration. One approved list changed, `naked-types`, by rows that went.

## The slice's facts

From `slice.md`: added 2026-12-24 05:08 UTC (`vJuSNOsL`), owner cl-albo1 (`Uzt9s3Ug`), started 05:18 (`TLq8tDLL`), planned and building (`y2lV8i5O`, `Pd3aIhno`), landed on `main` 14:22 (`Ow82wGls`).

## What went differently

In the plan's own section.

## What's left

- **The heaviest suites still hold every worker,** and the short ones wait: slice-031h1, planned, waiting for devalbo's yes.
- **A test that starts a program in a hook, or by `exec` through `promisify`,** isn't held to the minute; the plan says so.
