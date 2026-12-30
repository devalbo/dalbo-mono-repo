# slice-031h7: two faults in the shared worker record that slice-031h1 had mended are mended on main

Branch `slice-031h7-worker-record-mends`. Decided by devalbo.

Affects: `packages/shared-dalbo-folder`, `src/node/sqlite.ts`, `src/node/rows.ts` and their tests

**State: approved by devalbo,** 2026-12-30T23:08:19.432Z, "yes, but in the current candidate". By cl-albo1, read on `main` at `11f02974`. slice-031h7, `MaW_wHh1`, a subslice of slice-031h. Backlog item 350. For the open candidate.

## Why this slice

slice-031h1 was dropped, since slice-031h4 does what it was for. Its branch also has mends of older faults, in `34d43658a`, and `main` still has two of the faults. Its name says three: the third was in two lines of the README, which `main` no longer has.

## Interview

- devalbo, 2026-12-30T23:01:44.203Z, asked whether to drop slice-031h1: "yes, or close it out".
- devalbo, 2026-12-28, of leftovers: none by default.

## Goal

A test suite doesn't stop for a fault in the shared worker record that isn't one, or isn't its own.

## Done when

- [x] **Every kind of SQLite's "busy" is waited for.** Today only code 5 is, and others, as 261, when another program is recovering the log, stop the suite with an error.
- [x] **A run's end reads its own suites alone.** Today it reads every run's and then picks, so one bad row of another's stops it.

## Design and contracts

### The subslices

This is one. A builder, and a reviewer who isn't the builder.

### What it rests on

Nothing outside our own code.

### The design

1. **The two mends are in `34d43658a` on `slice-031h1-room-for-the-rest`,** with their tests. They're brought over by hand or taken from there, as the builder finds best: `main` has changed since, and `rows.ts` now has the second fault in two places.
2. **Nothing else of that branch comes:** its usual times and its 4 workers kept free went with slice-031h1.
3. **It's run with `HOME` a new folder,** as all work on this package is.

### What it changes, and what that reaches

- **Adds:** tests. **Reworks:** the two. **Takes out:** nothing.
- **Crosses:** `slice-031h6.held`, in the same package.
- **The guide's pages, and their words:** none.

## Implementation steps

1. A test that fails for each. 2. The mends.

## Validation

- A busy of code 261 is waited for, and an error that isn't busy is still thrown.
- A run ends well with another run's row broken.
- The hand-off's checks, by the guide's merging 1.

## Timings

None asked.

## Verification record

| Step                             | Commit      | Verified by         | Came back                                                                                                                                                  |
| -------------------------------- | ----------- | ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 and 2, the tests and the mends | `944b148e1` | cl-rv1, its builder | Static checks, `quick`, the package's 418 unit and 79 integration tests, and `view-checks.feature`'s 14 on an ordinary run pass. Six planted faults caught |

## What went differently from the plan, and why

- **The second fault was mended in one place, not two.** `endedOf` read every run's suites that have ended, and picked. The other place that picks by a run, `runningIn`, reads what's open, and puts each suite under its run. A change needs all of that: who has which worker is worked out from it. So another run's **open** row that can't be read still stops a run's end, as it stops every suite, naming `pnpm workers:reset` (slice-031h6).
- **The tests are written again and not brought over.** The busy one asked by a stand-in for the whole file `sqlite.ts`; it asks `isBusy` itself now.
- **No test was taken out or made weaker.**

## Closeout

## Retro

## Review

## The story so far

- **2026-12-30 (UTC):** found as slice-031h1 was dropped, added, and planned.
- **2026-12-30T23:08:19.432Z:** approved by devalbo, for the open candidate, and given to cl-ops1's build queue.
- **2026-12-30:** built by cl-rv1, both mends.
- **Next:** its review, by cl-rp1.
