# slice-031h1: the two big scenario suites ask for 9 workers, not all 13

Branch `slice-031h1-nine-workers`. Decided by devalbo.

Affects: `packages/dalbo/moon.yml`, `packages/vitest-preset/README.md`

**State: on hold till the scenarios are in chunks,** by devalbo, 2026-12-28 (UTC): "i think we should leave this alone until we have smaller scenario chunks, which can be run with more, but shorter, suites". That's slice-049's, the big package reorganized. Written 2026-12-28 by cl-albo1, read against `main` at `f46acaa9d1f834bbb8640593e89c067a9a623d99`. It takes the place of the one built and held, `reviews/design/plan-held-2026-12-26.md`, on `slice-031h1-room-for-the-rest` at `a75ea355`, which doesn't land. The slice is started already, so there's no `slice start`: the new branch is cut from `main` when this is built.

## Why this slice

A check's scenarios take all 13 workers, and everything else on the computer waits. By the record they're no faster for it: `scenarios-whole` took 15.0 minutes on 9, once, and 15.0 on 13, the average of 15; `scenarios` 6.2 on 9, twice, and 5.9 on 13, of 6.

## Interview

- devalbo, 2026-12-28 (UTC): "instead of priority, can we have a test or check run request a number of workers?"; and to these two asking for 9: "yes".
- 2026-12-27: "let's not think about 31h1 needing classified suites". Nothing here sorts a suite.

## Goal

While the scenarios run, other suites have 4 workers to run on.

## Done when

- [ ] `pnpm check` and `pnpm check:all` start their scenarios on 9 workers of this computer's 13, and say so.
- [ ] A smaller suite starts beside them.
- [ ] A candidate is no slower than those before it: `scenarios-whole` in 17 minutes or less.

## Design and contracts

### The subslices

One, whole: a builder, and a reviewer.

### The design

1. **One argument on two tasks,** `scenarios` and `scenarios-whole` in `packages/dalbo/moon.yml`: `--maxWorkers=65%`. Nothing else in the code changes, and there's no contract.
2. **How it's read, as `main` has it.** `workersTyped` takes the percent of the computer's cores, 65% of 14 being 9. A number typed is asked for as both the most and the least, so the suite waits for 9 or doesn't start; `withWorkers` then writes the 9 it was given into Vitest's config.
3. **A percent, and not 9,** so a smaller computer isn't refused: of 8 cores it's 5, and the pool there is 7.
4. **Two at once take turns,** 9 and 9 being more than 13. While the second waits, new suites behind it can't have the 4, as it's ahead of them. Replayed, that costs little.
5. **What it isn't:** `scenarios-quick`, stress, or a run by hand with `npx vitest`, which asks as today.
6. **To undo it,** the argument is taken out.

**The record replayed,** `replay11.py`, first if the scenarios are as fast on 9, then if they're slower by the number:

| Rule                    | All waited, but big suites in whole checks | Longest, outside a whole check | A candidate's scenarios, asked to ended |
| ----------------------- | ------------------------------------------ | ------------------------------ | --------------------------------------- |
| today's                 | 37 h                                       | 18.3 m                         | 21.9 m                                  |
| **they ask for 9**      | **24 h**, or 40                            | **6.1 m**, or 8.4              | **19.1 m**, or 25.9                     |
| the one built, at 1,500 | 22 h, or 34                                | 10.0 m, or 11.9                | 21.2 m, or 27.7                         |

### What it changes, and what that reaches

- **Adds:** the argument, twice. **Reworks:** nothing. **Takes out:** nothing on `main`.
- **Left on the held branch,** for a slice of its own: three mends of slice-031h2, and usual times kept once for the computer (backlog item 350).
- **Reaches:** both tasks run once more from no cache, their arguments being changed.
- **The guide's pages:** none. The README of `packages/vitest-preset`, under "A number typed": "dalbo's two big scenario tasks type 65%, so other suites have workers beside them."

## Implementation steps

1. The argument on both tasks, and the README's line.

## Validation

- `pnpm check`: its scenarios say `9 of 13 workers`, and another suite starts while they run.
- `packages/vitest-preset` has tests of a typed percent already; none is added.
- The candidate's `check:all`: how long `scenarios-whole` took.

## Timings

The candidate's `scenarios-whole` beside the 13.0 to 16.7 minutes before it. Over 17, it doesn't land till devalbo has seen it. After five candidates the daily says how they went.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-24 to 27:** a limit on the heaviest suites, designed, built and held: its line at 200 seconds ran through suites' own times.
- **2026-12-28:** the record replayed under some twenty rules. Asking for 9 does as well as any that needs no new rule.
- **Next:** its readers; devalbo's approval.
