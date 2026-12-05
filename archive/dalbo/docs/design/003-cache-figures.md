# 003: The cache's saving, from each check's own time

**Status:** For review · **Date:** 2026-12-03 · **Code:** `src/commands/history.ts` (`cacheOf`),
`src/commands/merge/record.ts` · **User docs:** [usage.md, "The cache"](../usage.md#the-cache),
[data.md, "The cache figures"](../data.md#the-cache-figures)

## Problem

bfg's slice-287 asks for each merge's cache figures in the merge record: how many tasks came from
the cache out of all, and the time the cache saved. turbo reports `timeSaved`. moon has no such
figure.

## Decision

- **Tasks:** the count from moon's cache out of all tasks in the run.
- **Saved:** for each cached task that is a dalbo check with a result, the check's own time (the
  `durationMs` its replayed result file keeps from the run that did the work) less what the cache
  hit itself took, never below zero. Summed over the run.
- **Null, not zero,** when tasks were cached but none of them had a result to measure, so "unknown"
  isn't shown as "nothing saved".
- `dalbo all` and `dalbo record` print the figures, `runEnded` keeps them, and `dalbo candidate` writes
  them into each merge-record row (`34/36, saved 37s`).

## How the figures are made

```mermaid
flowchart TB
  rows["the run's task rows"] --> count["tasks = all rows<br/>cached = rows moon served from cache"]
  rows --> pick{"cached, and a check<br/>with a result file?"}
  pick -->|no| skip["not counted in saved"]
  pick -->|yes| each["max(0, realMs − ms)<br/>realMs: the result's durationMs, replayed from the run that did the work<br/>ms: what the cache hit took"]
  each --> sum["savedMs = the sum"]
  sum --> nul{"cached > 0 but nothing measured?"}
  nul -->|yes| null["savedMs = null (unknown)"]
  nul -->|no| keep["savedMs"]
  count --> out["dalbo all / record: 'from moon's cache, 34 of 36 tasks, saved 37s'"]
  keep --> out
  null --> out
  out --> re["runEnded.cached · savedMs"]
  out --> mr["merge-record.md: Cache column"]
```

## Where they're kept

```mermaid
erDiagram
  run_started ||--o| run_ended : "run"
  run_ended {
    int tasks "task runs recorded"
    int cached "of them, from moon's cache"
    int savedMs "null: cached, but nothing to measure"
  }
  task_run {
    int ms "this run's time for the task"
    int cached "0 or 1"
    int realMs "the check's own time, from its result"
  }
  run_started ||--o{ task_run : "run"
```

## Why, and what was rejected

- **moon's `comparisonEstimate.gain`.** Tried first. It said 1m 47s saved on a run where 1 of 33
  tasks was cached, because it compares the run with all its tasks run one after another, so it
  mostly measures parallelism, not the cache.
- **The task's own time from moon's history.** moon doesn't keep one across runs. The result file
  does, and the cache restores it.

## Costs and limits

- **Only dalbo's checks count.** A cached task that isn't a check (a build step) adds to the count
  but not to the time saved.
- **The time saved is serial time,** the sum of each check's own time. With tasks in parallel, the
  wall-clock saving is smaller.

## Questions for the reviewer

1. **Is serial time what slice-287 means by "the time the cache saved"?** turbo's `timeSaved` is
   also a serial sum, so the two repos' figures would compare. If wall-clock is wanted instead,
   it can't be measured from one run.
