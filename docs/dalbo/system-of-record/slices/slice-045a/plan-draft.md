# slice-045a: a candidate's check takes what has passed already from the cache

Branch `slice-045a-candidate-check`. Decided by devalbo.

Affects: `package.json`; `packages/dalbo/moon.yml`; `packages/vitest-preset`: `src/daily/`'s list of scripts, and its contract; the READMEs; on `records`, the guide's `merging.md`. `AGENTS.md`, at its next change

**State: drafted** 2026-12-24 (UTC) by cl-albo1, to be read by cl-rp1 and cl-ops1, then devalbo's yes. **[slice-045a](slice.md)** (`x7O7YW8a`), backlog item 252, the first of slice-045.

**To be looked at again before it's approved** (cl-albo1, 2026-12-24): the full check is now run once, on the candidate, so where nothing ran it before there's nothing for the cache to give. It helps a candidate run a second time, and not the first.

## Why this slice

Every candidate is checked before it lands, and that takes 11 minutes even where the same code has just passed. On slice-038a's, 44 of the 45 checks came from moon's cache in seconds, and one ran: the scenarios on every store, which are never kept.

## Interview

- devalbo, 2026-12-23: "for cleanliness of process, we should always run a candidate check, but i'm ok leveraging caches for prior results"; "we should design our processes towards this"; "i am wondering why it's taking more than a minute".
- devalbo, the same day, to cl-rp1: "make all those build things part of a bigger slice, with each step a subslice", this one first.

## Goal

```text
$ pnpm check:candidate
…
Tasks: 45 completed (45 cached)
 Time: a few seconds
```

**That's where the code is what passed.** Where `main` brought other code in, the checks it reaches run, the scenarios with them, and it takes as long as now.

## Done when

- [ ] `pnpm check:candidate` right after `pnpm check:all` passed on the same files, in another worktree, runs no check again (by hand, both outputs kept).
- [ ] An ordinary `pnpm check` that passed is never taken for a whole one, nor a daily's for a candidate's (by hand, each way).
- [ ] After a change to one file the scenarios read, they run (by hand).
- [ ] A whole run's report of its scenarios is there after a cached run too, as it was written.
- [ ] `check:candidate` is `check:all`'s line without ` --force`, the two texts set beside each other in a unit test, so a check in one alone, or `DALBO_TEST_RUN=whole` left out, fails it (cl-rp1/472#1).
- [ ] One scenario run by hand and passed, `moon run dalbo:scenarios-whole -- -t <one>`, never serves for the whole (by hand).
- [ ] Each listed file it edits has no naked type left: those in `packages/vitest-preset/src/daily/` and its tests, counted by `naked-left.py` once it has a branch (472#2).
- [ ] `merging.md` has one rule for a candidate's check, `check:candidate`, where its branch has passed `check:all` once (cl-ops1/379#1).
- [ ] `check:all` and `daily` still run everything.

## Design and contracts

### The subslices

One slice, whole: one thing to check, by one reviewer.

### The design

1. **`scenarios-whole` may come from the cache:** `cache: false` comes off it in `packages/dalbo/moon.yml`. It was put there "so an ordinary pass is never taken for one" (slice-031d). Its key keeps them apart without it: `DALBO_TEST_RUN` is one of its inputs, `whole` or `daily`, and an ordinary check runs another task, `scenarios`. `stress` stays never kept, since what it looks for shows by chance.
2. **Its report is its output,** `.check/numbers/scenarios-whole-tests.json`, so moon puts it back where the run is from the cache. A landing page reads it.
3. **`pnpm check:candidate`** is `check:all`'s line without `--force`. moon says `cached` beside each check that didn't run, and how many at the end.
4. **It's one of the scripts dalbo's own check reads,** in `checkScriptSchema`: a task in one of `check:all` and `check:candidate` and not the other is a problem, and so is `--force` in it. So the two can't drift.
5. **`check:all` keeps `--force`,** and so does `daily`. **A slice still passes `check:all` once,** at the head it hands off or on its candidate; `check:candidate` reads that pass, and never stands in for one. `merging.md` says so.
6. **Seen already:** a forced run's pass is kept for the next to read, and by another worktree: slice-038a's candidate took 44 from cl-vk7's `check:all`.

## Implementation steps

1. The task, its report, the script and what holds it, with their unit tests; the READMEs; the hand-off.

### Risks

- **A pass that came by luck is read again,** where it would have been run again. It's so for the other 44 now; `check:all` and each daily run them all afresh.
- **Something a scenario reads isn't in the task's inputs,** so a change to it passes from the cache. `scenarios` has the same inputs and is cached today, so this adds no new way for it; `taskInputs.test.ts` holds what it can.

## Validation

`pnpm check:all`, then `pnpm check:candidate` in another worktree at the same commit; and each of "Done when", by hand, its output kept.

## Timings

`check:candidate` with nothing changed, against 11 m 8 s for slice-031c's.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-24 (UTC):** drafted by cl-albo1, from backlog item 252 and slice-038a's retro notes. Tried: nothing yet; what's said of moon is by reading `moon.yml`, and 6 from slice-038a's run.
- **Next:** read by cl-rp1 and cl-ops1.
