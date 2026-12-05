# 007: Slots and locks, claimed in one exclusive transaction

**Status:** For review · **Date:** 2026-12-03 · **Code:** `src/facts/slotSchema.ts`,
`src/commands/slots.ts`, `slotView.ts`, `runSlot.ts`, `FactStore.exclusive` in `src/facts/` ·
**User docs:** [coordination.md, "Slots and locks"](../coordination.md#slots-and-locks)

## Problem

Agents in their own worktrees each start full check runs, and together they overload the machine.
moon's mutexes hold only within one moon process
([moon#2802](https://github.com/moonrepo/moon/issues/2802)), and it has no counting semaphore. bfg
solves this with load-lock slots (one heavy lane, two quick), waiters, and stuck-holder reports,
kept in files. Locks and mutexes in general (one deploy at a time, one agent touching a shared
resource) are the same problem with one slot.

## Decision

- **A `resource` fact gives a resource its slots;** one slot is a lock. A resource never defined is
  a lock, so `dalbo claim deploy` works with no setup.
- **A `claim` fact holds a slot, and a `release` fact gives it back.** A claim is held while:
  - it has no release, **and**
  - its process is alive (if it names one with `--pid`, as `dalbo all` does with its own), **and**
  - its lease hasn't run out (60 minutes by default for a claim with no process).

  A crashed holder frees its slot by itself, with no stuck-lock cleanup.
- **A claim is atomic.** Reading the slots and writing the claim happen inside
  `FactStore.exclusive`. On SQLite that's `BEGIN IMMEDIATE … COMMIT`, which holds off every other
  writer, in any process, until it commits. Two agents can't both take the last slot.
- **Slots always use the machine's SQLite store,** even with `--store evolu`. Evolu can't lock
  across authors, and the machine's load is the machine's business.
- **Waiters queue first come, first served.** A `waiting` fact puts a claimant in line, and it stays
  there while its process lives and its wait hasn't timed out. A claimant may take a slot only when
  free slots outnumber the waiters ahead of it. The claim names the `waiting` it ends.
- **`dalbo all` waits for a run slot** when a resource named `run` is defined. It waits up to an
  hour, holds the slot for its own process, and releases it however the run ends. With no `run`
  resource defined, it runs as it always did.

## The tables

They're only in the machine's `facts.sqlite`.

```mermaid
erDiagram
  resource ||--o{ claim : "resource (by name)"
  resource ||--o{ waiting : "resource (by name)"
  waiting |o--o| claim : "waited"
  claim ||--o| release : "claim"
  resource {
    text id PK
    text author
    text resource "run, deploy, …"
    int slots ">= 1; 1 is a lock"
    text note "null"
    text at
  }
  claim {
    text id PK
    text author
    text resource "indexed"
    text holder "an agent"
    text machine
    int pid "null: held by lease"
    text expires "null: no lease"
    text waited "the waiting it ends; null"
    text note "null"
    text at
  }
  waiting {
    text id PK
    text author
    text resource "indexed"
    text holder
    text machine
    int pid "the waiting process"
    text expires "when it gives up"
    text at
  }
  release {
    text id PK
    text author
    text claim FK "indexed"
    text by "anyone; recorded"
    text at
  }
```

## Is a claim held?

```mermaid
flowchart LR
  c["a claim"] --> r{"released?"}
  r -->|yes| no1["not held"]
  r -->|no| e{"expires set and passed?"}
  e -->|yes| no2["not held (lease ran out)"]
  e -->|no| p{"pid set, and on this machine?"}
  p -->|no| yes1["held"]
  p -->|yes| alive{"process alive?"}
  alive -->|yes| yes2["held"]
  alive -->|no| no3["not held (holder gone)"]
```

## One look, inside the lock

```mermaid
flowchart TB
  start(["dalbo claim r"]) --> tx["BEGIN IMMEDIATE<br/>(other writers wait)"]
  tx --> read["read resource · claim · waiting · release"]
  read --> view["slots(r) · held(r) · waiters(r), oldest first"]
  view --> may{"slots − held > waiters ahead of me?"}
  may -->|yes| cl["write claim (waited = my waiting)"]
  may -->|"no, and --wait,<br/>not yet in line"| wt["write waiting"]
  may -->|"no"| nothing["write nothing"]
  cl --> commit["COMMIT"]
  wt --> commit
  nothing --> commit
  commit --> d{"claimed?"}
  d -->|yes| done(["held: exit 0"])
  d -->|"no, waiting, time left"| sleep["sleep --every"] --> tx
  d -->|"no"| full(["full: exit 1"])
```

```mermaid
stateDiagram-v2
  [*] --> Looking: dalbo claim
  Looking --> Held: a slot is free
  Looking --> Full: no slot, no --wait
  Looking --> Waiting: no slot, --wait
  Waiting --> Looking: every --every seconds
  Waiting --> GaveUp: timeout, or its process ends
  Held --> Released: dalbo release
  Held --> Lapsed: process ends, or lease runs out
  Full --> [*]
  GaveUp --> [*]
  Released --> [*]
  Lapsed --> [*]
```

## `dalbo all` and the run slot

```mermaid
sequenceDiagram
  participant A as dalbo all (clanker-a)
  participant DB as facts.sqlite
  participant B as dalbo all (clanker-b)
  A->>DB: run defined: 1 slot, 0 held → claim (pid A)
  B->>DB: 1 slot, 1 held → waiting (pid B)
  Note over B: "waiting for run, held by clanker-a"
  A->>A: moon · record · verdict
  A->>DB: release (also if the run throws)
  B->>DB: 0 held, first in line → claim (waited)
  B->>B: moon · record · verdict
  B->>DB: release
```

## Why, and what was rejected

| Option | Why not |
| ------ | ------- |
| Lock files (bfg's way) | It works, but it's a second store with its own staleness rules, and no history of who held what. |
| An advisory `flock` | Released when the process dies, which is good. But it can't count slots or queue waiters, and it isn't recorded. |
| Locking through Evolu | No single place decides, so two authors can both claim the last slot before syncing. |
| A lock server | One more thing to keep running. A SQLite transaction already gives exclusion between processes. |
| moon's own mutex | It holds only within one moon process (moon#2802). |

## Costs and limits

- **A waiting writer blocks its own process.** `node:sqlite` is synchronous, so while another claim
  holds the lock (milliseconds), a writer waits inside the call, for up to 10 seconds. The exclusive
  section only reads and writes, with no awaits on anything slow, so it stays short.
- **Process ids are only checked on the same machine.** Since the SQLite file is per machine, every
  claim is on this machine.
- **A leased claim with no process has no renewal.** Work longer than the lease loses its slot
  silently. Claiming again makes a second claim.
- **The slot counts are set by hand.** bfg's "wait for the machine's load to drop" isn't built yet.

## Questions for the reviewer

1. ~~**Renewal**~~ **Decided: `dalbo renew`, built** (010), as a `renewal` fact that moves the
   lease's end rather than a new claim. The question was: add `dalbo renew <claim>`, or require `--pid` for
   anything longer than a quick job?
2. **Should `dalbo all` define `run` itself** (one slot per four cores, say) instead of waiting for
   someone to set it?
3. **Workers next:** Phase 3 wants a check to claim N workers and pass N to the tool (Vitest's
   `maxWorkers`). Claims with a `count` field, or N single claims?
4. **Should the slot's wait show in the run's facts** (how long `dalbo all` waited for its slot), so
   `dalbo runs` shows the queueing cost?
