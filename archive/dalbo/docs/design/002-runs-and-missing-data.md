# 002: Runs bracketed by facts, so missing data shows

**Status:** For review · **Date:** 2026-12-03 · **Code:** `src/commands/runs.ts`, `all.ts`,
`history.ts` · **User docs:** [usage.md, "Runs"](../usage.md#runs-who-running-aborted-incomplete),
[data.md, "Aborted runs"](../data.md#aborted-runs-and-data-that-never-arrived)

## Problem

History only had what was recorded. A run killed half way (Ctrl-C, a crashed agent, a closed
laptop) left nothing, so it looked as if it never happened. A check that crashed before writing its
result looked like a task with no finding. And moon's old run report could be recorded as the
next run's, when that run died before writing its own.

## Decision

- **`dalbo all` writes `runStarted` before moon starts**, with the machine, worktree, commit, process
  id, owner and targets, **and `runEnded` after the verdict**, with the outcome (`passed`, `failed`,
  or `unable` and why), how many task runs it recorded, and the cache figures (003).
- **moon's last run report is removed before moon starts**, so a run that dies early can't be
  mistaken for the one before.
- **Each task run names its run.** A run with no end is:
  - **running**, if its process is alive on this machine;
  - **aborted**, if its process on this machine is gone;
  - **unfinished**, if it ran on another machine, since this one can't tell.
- **A run whose task facts didn't all arrive is incomplete**: `runEnded.tasks` says how many there
  should be, so an agent yet to sync, or a lost write, shows.
- **A check that left no result file is `missing`**, a status of its own, apart from a task that
  isn't a check.
- **The owner** is `--author`, or else the worktree's folder name, so agents in their own worktrees
  are told apart without being asked.

## What `dalbo all` writes, in order

```mermaid
sequenceDiagram
  participant A as dalbo all
  participant S as facts store
  participant M as moon
  participant F as .check/*.json
  A->>A: remove .moon/cache/runReport.json
  A->>S: runStarted (pid, owner, targets)
  A->>M: moon run :typecheck :lint …
  M->>F: each check writes its result (or crashes first)
  M-->>A: runReport.json
  A->>S: taskRun per task (run = the runStarted's id), taskCount, smell
  A->>A: verdict
  A->>S: runEnded (outcome, tasks, cached, savedMs)
  Note over A,S: killed anywhere after runStarted:<br/>the run shows as aborted, not missing
```

## A run's state, as `dalbo runs` reads it

```mermaid
stateDiagram-v2
  [*] --> Started: runStarted
  Started --> Ended: runEnded
  Started --> Running: no end · same machine · pid alive
  Started --> Aborted: no end · same machine · pid gone
  Started --> Unfinished: no end · another machine
  state Ended {
    [*] --> Passed
    [*] --> Failed
    [*] --> Unable
  }
  Ended --> Complete: task runs in store >= runEnded.tasks
  Ended --> Incomplete: fewer task runs than it recorded
```

```mermaid
flowchart LR
  t["a task in moon's report"] --> q{"one of dalbo's checks?"}
  q -->|no| n["checkStatus null"]
  q -->|yes| r{"its .check/&lt;check&gt;.json?"}
  r -->|"there"| s["pass · fail · skipped"]
  r -->|"not there"| m["missing<br/>(history: resultMissing)"]
```

## Why, and what was rejected

- **A heartbeat** (a fact every N seconds while running) would tell "stalled" from "running", but it
  writes constantly, and the process id already says whether the run is alive here.
- **Recording only at the end** (as before) is simpler, and loses exactly the runs worth seeing.
- **Inferring aborts from gaps in history** can't tell an abort from a run that wasn't recorded.

## Costs and limits

- **Process ids get reused.** A run whose id now belongs to another process shows as running. It's
  rare, and the start time makes it obvious.
- **"Unfinished" stays unfinished** on other machines until that machine writes the end. An end
  that never comes is never resolved.
- **Only `dalbo all` brackets runs.** A bare `moon run` followed by `dalbo record` writes task runs
  with no run (`run: null`).

## Questions for the reviewer

1. **Should a run unfinished for longer than, say, a day be shown as aborted**, even from another
   machine?
2. **Should `dalbo record` after a bare moon run bracket it too**, as a run with `source: record`?
