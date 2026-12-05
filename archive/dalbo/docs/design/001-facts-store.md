# 001: History as append-only facts, behind one store contract

**Status:** For review · **Date:** 2026-12-03 · **Code:** `src/facts/` ·
**User docs:** [usage.md, "Facts"](../usage.md#facts), [data.md](../data.md)

## Problem

Timing history lived in one JSONL file per machine. That works for `dalbo times`, but not for what
came next: runs that never finished, cache figures, smells, coordination between agents, and
locks. Those need typed records that more than one agent writes at once, that can be queried, and
that could sync between agents' machines.

## Decision

- **A fact is a typed record, written once, never changed or deleted.** There's one Zod schema per
  type (`src/facts/schema.ts`, `coordSchema.ts`, `slotSchema.ts`), and it's the only definition.
  Each store's tables are checked against it in a test, so they can't drift.
- **A fact's id is a hash of its content** (Evolu's `createIdFromString` over canonical JSON). The
  same fact written twice, by anyone, is stored once, so retries and re-records are safe.
- **A change is a new fact with a time.** The current state is folded from the history on read
  (see 005). Nothing a person or agent decided is overwritten.
- **One `FactStore` contract** (`write`, `list`, `exclusive`, `close`) with three implementations,
  all held to one suite of tests (`tests/helpers/factStoreContract.ts`):
  - **SQLite**, the default: Drizzle on Node's own `node:sqlite`, one file per machine shared by
    every worktree, WAL mode, writers queueing for up to 10 seconds. Every column's type and enum
    is also a SQLite CHECK, since Drizzle can't make STRICT tables.
  - **Evolu**: each `--author` has its own database, and every fact goes into one shared group,
    synced through a local relay (`dalbo relay`).
  - **In memory**, for tests.
- **Every write is signed** with the store's author (`--author`), kept beside the fact rather than
  in it, so the same fact from two agents is still one fact.
- **The schema changes by Drizzle migrations** generated from the tables (`pnpm db:generate`).

## The contract and its stores

```mermaid
classDiagram
  class FactStore {
    <<interface>>
    write(facts) Written
    list(type) Stored[]
    exclusive(body) T
    close()
  }
  class Written {
    written: number
    skipped: number
  }
  class SqliteStore {
    one file per machine
    WAL, busy_timeout 10s
    a CHECK for every column
    exclusive: BEGIN IMMEDIATE
  }
  class EvoluStore {
    a database per --author
    one shared group, synced
    through dalbo relay
    exclusive: runs the body only
  }
  class MemoryStore {
    tests only
    exclusive: a promise queue
  }
  FactStore <|.. SqliteStore
  FactStore <|.. EvoluStore
  FactStore <|.. MemoryStore
  FactStore ..> Written
  class ContractSuite {
    tests/helpers/factStoreContract.ts
    every field kept, nulls kept
    written once, shared between authors
    exclusive keeps its writes
  }
  ContractSuite ..> FactStore : holds all three to
```

## How a write goes

```mermaid
sequenceDiagram
  participant C as a command
  participant Z as Zod schema
  participant S as FactStore
  participant DB as SQLite
  C->>Z: the fact's fields
  Z-->>C: a valid Fact, or FACT_INVALID
  C->>S: write([fact]) as --author
  S->>S: id = hash(canonical JSON of the fact)
  S->>DB: BEGIN IMMEDIATE
  S->>DB: INSERT … ON CONFLICT DO NOTHING
  DB-->>S: 1 row (new) or 0 (already there)
  S->>DB: COMMIT
  S-->>C: written 1 / skipped 0
```

## Where the schema lives

One Zod schema per type is the source. The SQLite tables and the Evolu tables are each written
from it, a test holds them to it, and the migrations are generated from the SQLite tables.

```mermaid
flowchart LR
  zod["Zod schemas<br/>schema.ts · coordSchema.ts · slotSchema.ts"]
  drizzle["Drizzle tables<br/>tables.ts · coordTables.ts · slotTables.ts<br/>+ CHECKs (columns.ts)"]
  mig["migrations/<br/>…_facts (one, squashed: 010)"]
  evolu["Evolu tables<br/>evoluTables.ts · evoluWrites.ts"]
  fake["fake store's listers<br/>tests/helpers/fakeFacts.ts"]
  test{{"a test: each table's columns<br/>are exactly the schema's fields"}}
  zod --> drizzle -->|"pnpm db:generate"| mig
  zod --> evolu
  zod --> fake
  drizzle --- test
  zod --- test
```

## The run facts' tables

The tables 002, 003 and 004 write. Every column type is a CHECK as well, so SQLite itself refuses a
row the schema would.

```mermaid
erDiagram
  run_started ||--o| run_ended : "run"
  run_started ||--o{ task_run : "run"
  task_run ||--o{ task_count : "taskRun"
  task_run ||--o{ smell : "taskRun"
  run_started {
    text id PK "hash of the fact"
    text author "null when unsigned"
    text at "ISO time"
    text source "local | worktree | ci"
    text machine
    text worktree
    text commit
    int pid ">= 0"
    text owner "--author or the worktree's folder"
    text targets "space-separated"
    int force "0 or 1"
  }
  run_ended {
    text id PK
    text author
    text run FK "indexed"
    text at
    text outcome "passed | failed | unable"
    text error "null unless unable"
    int tasks ">= 0"
    int cached ">= 0"
    int savedMs "null: not measured"
  }
  task_run {
    text id PK
    text author
    text run FK "null: not begun by dalbo all; indexed"
    text at
    text project
    text task
    int ms ">= 0"
    int cached "0 or 1"
    text status "moon's"
    text source
    text machine
    text worktree
    text commit
    text checkStatus "pass | fail | skipped | missing | null"
    int exceptions "null: not a check"
    int realMs "the check's own time"
  }
  task_count {
    text id PK
    text author
    text taskRun FK "indexed"
    text counter "errors, warnings, smells, …"
    real value
  }
  smell {
    text id PK
    text author
    text taskRun FK "indexed"
    text file
    text rule
    int line "null"
    int column "null"
    int value "the measure; null"
    text message
  }
```

## Why, and what was rejected

| Option | Why not |
| ------ | ------- |
| Keep appending JSONL files | No types at the reader, no queries, no safe concurrent writers across processes, no sync. |
| Mutable rows (`UPDATE slice SET state = …`) | Loses history, and two agents updating at once lose one write. Facts make both writes land. |
| One generic `facts(type, json)` table | Simple, but SQLite can't CHECK the fields, and every query parses JSON. A table per type keeps the database honest by itself. |
| Evolu only | It can't lock (see 007), and it needs a relay running to share. SQLite works with nothing running. |
| better-sqlite3 | A native build. `node:sqlite` ships with Node 26. |

## Costs and limits

- **Every new fact type touches five places:** the schema, the SQLite table, the migration, the
  Evolu table, and the in-memory fake's lister. One generic SQLite insert and one generic Evolu
  reader keep most types to a line each, but the five places stay.
- **`at` is the writer's clock.** Facts from two machines (through Evolu) order by their clocks;
  ties are broken by id, which is stable but arbitrary.
- **Identical facts collapse.** Two agents writing the very same fact at the very same millisecond
  get one fact, with the first author. This hasn't mattered so far.
- **Folding on read scans every fact of a type.** It's fine at today's volume. The tables have
  indexes on the columns folds join on, if it ever isn't.
- **Evolu keeps the later write** when two authors wrote the same fact before syncing, so the
  author shown can differ from SQLite's.

## Questions for the reviewer

1. ~~**Squash the migrations?**~~ **Decided: yes** (010). One migration makes every table; this
   machine's store was copied across, and its old file kept as `facts.sqlite.pre-squash`.
2. **Is SQLite-by-default right**, with Evolu opt-in per command (`--store evolu`)? The alternative
   is an environment variable, so agents don't each have to pass it.
3. **Should check results become facts too** (the roadmap's next step), so `verdict` and `times`
   read the store and the `.check/*.json` files become only reports?
