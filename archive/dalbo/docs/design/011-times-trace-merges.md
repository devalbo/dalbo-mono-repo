# 011: A time on every event, a trace to graph, and the merge check on record

**Status:** Built · **Date:** 2026-12-03 · **Code:** `src/reports/trace.ts`,
`src/reports/merges.ts`, `src/facts/mergeSchema.ts`, `src/commands/merge/progress.ts`,
`src/utils/utc.ts` · **User docs:** [usage.md](../usage.md#merges-candidate-and-land),
[usage.md](../usage.md#reports), [contracts](../../contracts/reports/README.md) · **Builds on:**
001, 002, 005, 007, 009, 010

Three asks from the same day:

- "trace agents' hand-off messages and activity in a graph form; make sure we capture timestamps
  wherever an event occurs";
- "we don't need to build the trace view, just be able to report enough to create one";
- "track the merge check progress workflow that's used in the bfg monorepo".

## 1. A time on every event

Every fact already had `at`. This audit found three gaps:

| Gap | Fix |
| --- | --- |
| moon writes its times without a zone (`2026-12-03T21:18:10.001099`), which is UTC. JavaScript reads that as local time, so `taskRun.at` was off by the machine's offset. | `utcOf` (in `src/utils/utc.ts`) reads a zoneless time as UTC. `taskRun.at` uses it. The store on this machine was rewritten once with the fix. `at` on `runStarted`, `runEnded` and `taskRun` must now be ISO with a zone. |
| A task's start wasn't kept, only its end. | `taskRun.startedAt`: moon's own start for the task, null when moon has none. |
| A wait that timed out left its `waiting` fact open, so it looked like it was still waiting. | Giving up writes `release {claim: <the waiting fact>}`, and the queue leaves out released waiters. |

**Each event is a fact, and each fact has its time.** A stage of a merge is two facts: started,
then passed or failed. So a span is the pair, never one fact that gets updated.

## 2. The trace report: enough to draw one

`dalbo report trace` doesn't draw anything. It gives what a timeline, a sequence diagram or a graph
needs:

```mermaid
classDiagram
  class Trace {
    agents: string[]
    events: Event[]
    links: Link[]
  }
  class Event {
    id: the fact's id
    at: ISO time
    kind: the fact's type
    author: who signed it
    agent: who did it
    to: whom it was for, or null
    slice: what it's about, or null
    fact: the fact's own fields
  }
  class Link {
    from: event id
    to: event id
    kind: replies-to · acks · reviews · ends · served · releases · renews · merges · stage-of · ran · lands
  }
  Trace --> Event
  Trace --> Link
```

- **Events, oldest first:** each run, slice change, agent state, role, hand-off, verdict, message,
  ack, belief, slot event and merge event in the window. A task's own runs, counts and smells are
  left out, because there are thousands and `runs` and `tasks` already cover them.
- **`agent`, the actor:** the fact's own agent field (an agent state's agent, a message's sender, a
  claim's holder, a run's owner). For a run's end or a merge stage, it's whoever started the run or
  the attempt. Otherwise it's the fact's author.
- **`to`, the other party:** a message's recipient, the sender of what an ack answers, the author
  of the hand-off a verdict reviews, and the holder of the claim a release or renewal is for.
- **Links only between events shown**, so a filter never leaves a dangling edge.
- **Filters:** `--since`, `--agent` (as actor or as recipient), `--slice`, `--repo`.

In the terminal it prints one line per event. `--json` is for anything that draws.

## 3. The merge check, on record

bfg's merge workflow, as the research found it:

1. the sender runs a quick check and hands off;
2. `pnpm candidate` builds the merge in the object store (stopping on a conflict), prepares a
   worktree, runs the full check, and records a commit;
3. `pnpm land` fast-forwards main.

bfg counts attempts by the main they're onto plus the tips (a `--retry` is the next attempt). Its
merge record has no times. Its per-run report has epoch milliseconds, and its lock records mix
epoch milliseconds with local time strings.

`dalbo candidate` and `dalbo land` do the same steps. Each step is now a fact with a UTC time:

```mermaid
erDiagram
  mergeAttempt ||--o{ mergeStage : "attempt"
  mergeAttempt ||--o| mergeEnded : "attempt"
  mergeAttempt |o--o{ mergeLanded : "attempt"
  mergeStage }o--o| runStarted : "run (the check's own run)"
  mergeAttempt }o--o{ handOff : "tips match branch@head"
  mergeAttempt {
    text repo
    text branches "as asked"
    text message
    text onto "main's commit; null: refused before"
    text tips "branch@sha ..."
    int attempt "1, 2, ... on this main with these tips"
    text at
  }
  mergeStage {
    text attempt
    enum stage "build prepare install check record"
    enum state "started passed failed"
    text run "the check's dalbo all run"
    text detail "a sha, a folder, the check's ms, or why it failed"
    text at
  }
  mergeEnded {
    text attempt
    enum outcome "passed failed"
    text error "the refusal's code"
    text merge
    text record
    text at
  }
  mergeLanded {
    text repo
    text attempt "found by the candidate's record, or its merge"
    enum outcome "landed refused"
    text error
    text main
    text at
  }
```

```mermaid
sequenceDiagram
  participant c as dalbo candidate
  participant DB as facts.sqlite
  participant l as dalbo land
  c->>DB: mergeAttempt (attempt 2: same main, same tips as one before)
  loop build, prepare, install, check, record
    c->>DB: mergeStage started
    c->>DB: mergeStage passed (detail; the check's run) or failed (why)
  end
  c->>DB: mergeEnded passed (merge, record) or failed (code)
  l->>DB: mergeLanded landed (main) or refused (code), with the attempt
```

- **Who:** `--author`, else the folder's name. The repo comes from where it runs (010).
- **A refusal before the tips are read** (a bad message, an unknown branch) is still an attempt.
  It has no `onto`, `tips` or number, and it has an end that says why.
- **An attempt with no end** was killed, or is still going. The report calls it `unfinished`.
- **The check's run** is the newest `runStarted` in the merge worktree since the check began. Its
  tasks, cache share and smells are all in the store already.
- **Landing finds its attempt** by the candidate's commit: the record an attempt ended with, else
  the merge its build stage made (a check that failed leaves the candidate there).

`dalbo report merges` gives each attempt, newest first:

- its stages with their start, end and time;
- its outcome, and its landing;
- the hand-offs it merges.

It also gives the outcomes counted, and two series: each attempt's whole time and its check's
time. The status report gains a merges line. It warns when the last attempt failed, or when one
that passed is waiting to land. The trace links each merge fact to its attempt, a check stage to its
run, and an attempt to its hand-offs.

## The store, carried across again

`startedAt` and the merge tables changed the one migration. That means a fresh store, as in 010:
the facts were copied over with their ids recomputed (a task run's content now includes
`startedAt`) and their references remapped. The beliefs kept their author. The old file is kept as
`facts.sqlite.pre-merges`.

## Costs and limits

- **The merge record in the repo stays.** `docs/merge-record.md` is the one record that travels
  with the repo. The facts are this machine's (or a shared store's).
- **The quick check before a hand-off isn't tracked yet.** bfg's sender runs `--quick`, but dalbo
  has no quick mode (roadmap Phase 4).
- **Matching hand-offs by tips** needs the hand-off's `head` to be a prefix of the tip that was
  merged. A branch that moved after its hand-off matches nothing. That's correct, because what
  was merged isn't what was handed off.

## Questions for the reviewer

1. ~~**Should `candidate` refuse a branch with no open hand-off?**~~ **Decided: yes.** Built;
   see [012](./012-merging-safely.md).
2. ~~**Should a merge attempt hold a slot?**~~ **First, work out what it would protect.**
   [012](./012-merging-safely.md) does, and recommends a slot per merge worktree.
3. **The quick check before a hand-off** is tracked once quick mode exists (roadmap Phase 4).
