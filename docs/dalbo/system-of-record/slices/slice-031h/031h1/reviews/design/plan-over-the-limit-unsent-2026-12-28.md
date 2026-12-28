# slice-031h1: short suites don't wait behind the heaviest ones

Branch `slice-031h1-short-first`. Decided by devalbo.

Affects: `packages/shared-dalbo-folder`, `packages/vitest-preset`, `check-workers.json`

**State: a new design, its first version, for its readers,** 2026-12-28 (UTC), by cl-albo1, read against `main` at `80977d22688749a30b45a6351312e2780a10a053`. The one built and held is `reviews/design/plan-held-2026-12-26.md`, on `slice-031h1-room-for-the-rest` at `a75ea355`. Its branch is cut when its build starts.

## Why this slice

The pool stopped the time limits' failures: 6 candidates of 17 before it, 1 of 28 since. Short suites pay for it. In 30 hours, 1,865 that ran under a minute worked 4.9 hours and waited 23.4, most of it behind the scenarios.

## Interview

- devalbo, 2026-12-27: "let's not think about 31h1 needing classified suites"; "120 to start, but make it configurable and monitor".
- devalbo, 2026-12-28, shown that by the record 120 alone makes the waits worse, and asked for some to start over the limit: "why 4?"; "if we know we're out of workers, why not just let them through 1 at a time?"; and to one at a time at first, raised to 2 and then 3 while the dailies stay clean: "yes, sounds good".

## Goal

A short suite starts soon, whatever else is running, and the time limits' failures stay gone.

## Done when

- [ ] **A suite asks by its usual time, all from 120 seconds of tests,** a setting of each project's.
- [ ] **Its usual time is known in every worktree.**
- [ ] **A short suite that finds none free starts on one worker over the limit, one at a time,** a setting of the computer's; 0 lets none.
- [ ] **`maxCoresAllowed` is never passed,** by these either.
- [ ] **By the computer's record, short suites wait less than they did,** over a day's work, with no candidate failed on a time limit.

## Design and contracts

### The subslices

This is one. A builder, and a reviewer. **What each check did, kept on `records` with the load sampled, and shown in the dailies, is a subslice after this,** once devalbo says so: this one's worth is had without it, and till then the dailies read the computer's record.

### The design

Contract: `short.contract.ts`, beside this.

1. **120 in place of 30,** `longFromSeconds` in `check-workers.json`.
2. **Usual times are kept once for the computer,** as the held branch built it, with its tests and its three mends of slice-031h2. What sorts the heaviest, and what's kept free from them, isn't brought.
3. **Over the limit:** a short suite that would wait gets one worker, numbered over the limit, where fewer than `shortOverLimit` are.
   - **Which are short is its own project's to say,** as it asks. Whoever decides only counts workers by their numbers.
   - **It keeps the one worker till it ends,** though others come free.
   - **A suite with no time known isn't short,** nor one typed or left open.
   - **A dalbo without this slice** counts a worker over the limit as any other, so it takes one fewer: it waits longer, and is never over.
   - **`maxCoresAllowed` wins,** being what devalbo said dalbo may never pass.
4. **A long suite holds out for its most for 5 minutes at the longest,** and not a tenth of its usual time however long. Scenarios have held out 18 minutes with 7 of 13 free (cl-ops1/810).
5. **What's printed** says so: "1 worker, over the limit of 13, since none was free".
6. **Raised by hand:** to 2 after two days with no time limit failed, then to 3, by cl-ops1 in the computer's settings, saying so in the daily. One that fails puts it back a step.

**The record replayed,** `replay.py` and those beside it, 1,796 short suites and 59 big ones. The rows say which rule is better, and not what will be: today's rule replays at 34 hours where 22 were waited.

| Rule                       | Short ones waited | Over a minute | Longest | A big one, asked to ended |
| -------------------------- | ----------------- | ------------- | ------- | ------------------------- |
| today's                    | 34 h              | 382           | 28.7 m  | 13.3 m                    |
| 120, none over             | 66 h              | 543           | 22.9 m  | 17.7 m                    |
| **120, 1 over, 5 minutes** | **31 h**          | **423**       | 14.2 m  | 14.9 m                    |
| 120, 2 over                | 11 h              | 220           | 10.4 m  | 12.0 m                    |
| 120, 3 over, 5 minutes     | 4.7 h             | 101           | 4.5 m   | 12.0 m                    |

**So at 1 it's little better than today, and the gain is in 2 and 3.** If 1 has to stay, 120 is looked at again.

### What it changes, and what that reaches

- **Adds:** the setting, the table `usual_times` in use, the rule. **Reworks:** `workersFor`, `usualTime.ts`. **Takes out:** the usual time each worktree keeps.
- **Crosses:** no slice that's building.
- **The guide's pages, and their words:** `test-design.md`: "a short suite never waits long: with none free it starts on one worker over the limit". `dailies.md`, by cl-ops1: the waits, and the step it's at.

## Implementation steps

1. From the held branch, what Design 2 names, onto `main`.
2. The rule, and its cases.
3. The two numbers, and what's printed.

## Validation

- **Made-up orders,** slice-031h2's: never over the limit but by short ones, never more of those than the setting, never over `maxCoresAllowed`, and nobody passed over for good.
- **A full pool:** a short suite starts at once on one; a second waits, and starts when the first ends, or when a worker is free. With 0, both wait.
- **Not over:** one long, typed, left open, or with no time known.
- **A dalbo of `main` and this one on one record:** neither refused, and the older never over.
- **A long suite with 7 of 13 free:** starts on them at 5 minutes.
- **cl-rp1's cases 10 to 15 and 27 to 29** of the held design, which are about what's kept.
- **After it lands,** a day of the record beside this plan's numbers.
- `pnpm check`.

## Timings

`pnpm check:all` once by itself, beside the last candidate's: it's to be no slower.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-24 to 27:** designed, built and held; the heaviest were sorted by a line at 200 seconds, and devalbo wanted no sorting.
- **2026-12-28:** designed again, by the record replayed.
- **Next:** its readers; devalbo's approval.
