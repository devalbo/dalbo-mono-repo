# Report contracts

What `dalbo report <name> --json` emits, for anything that charts it, graphs it, or builds a status
page on it. Each report has:

- **a contract**: `<name>.v<version>.schema.json`, JSON Schema (draft 2020-12), generated from the
  report's Zod schema in [`src/reports/schema.ts`](../../src/reports/schema.ts);
- **an example**: [`examples/<name>.json`](./examples/), the report as built from a store with
  something in every section, so a page can be built before there's real data.

| Report | Contract | Example | What it holds |
| ------ | -------- | ------- | ------------- |
| `status` | [status.v1.schema.json](./status.v1.schema.json) | [status.json](./examples/status.json) | Everything at a glance: runs (running, last, aborted), slots, hand-offs, slices by state, agents, unacked messages, merges, beliefs; a `level` per section. |
| `runs` | [runs.v1.schema.json](./runs.v1.schema.json) | [runs.json](./examples/runs.json) | Each run in the window, outcomes counted, and series: duration, cache share, time saved. |
| `tasks` | [tasks.v1.schema.json](./tasks.v1.schema.json) | [tasks.json](./examples/tasks.json) | Each project × task: real runs, cache hits, median, p95, last, and its trend. |
| `smells` | [smells.v1.schema.json](./smells.v1.schema.json) | [smells.json](./examples/smells.json) | Each project's latest smells by rule, and the count over its lint runs. |
| `agents` | [agents.v1.schema.json](./agents.v1.schema.json) | [agents.json](./examples/agents.json) | Each agent: state and for how long, slice, branch, roles, runs going, slots held, open hand-offs, unread messages; agents by state. |
| `beliefs` | [beliefs.v1.schema.json](./beliefs.v1.schema.json) | [beliefs.json](./examples/beliefs.json) | The beliefs held by section, with confidence and age; counts by confidence; the newest time. |
| `trace` | [trace.v1.schema.json](./trace.v1.schema.json) | [trace.json](./examples/trace.json) | Every event, oldest first (time, kind, actor, recipient, slice, the fact), the links between them, and the agents in it: enough to draw a timeline, a sequence diagram or a graph. |
| `merges` | [merges.v1.schema.json](./merges.v1.schema.json) | [merges.json](./examples/merges.json) | Each merge attempt: onto, tips, number, each stage's start, end and time, outcome, landing, the hand-offs it merges; outcomes counted; attempt and check time series. |
| `roadmap` | [roadmap.v1.schema.json](./roadmap.v1.schema.json) | [roadmap.json](./examples/roadmap.json) | The ordered slices still to do: what's next, counts of open, ready and blocked, and each slice with its position (placed or inferred), owner and what blocks it. |
| `areas` | [areas.v1.schema.json](./areas.v1.schema.json) | [areas.json](./examples/areas.json) | Each area of code: principal and concerned clankers, open slices affecting it, task runs (count, failed, median) and smells; and what falls under no area. |

## The shape every report shares

```mermaid
classDiagram
  class Report {
    report: "status" | "runs" | "tasks" | "smells" | "agents" | "beliefs" | "trace" | "merges" | "roadmap" | "areas"
    version: 1
    generatedAt: ISO time
    since: ISO time or null
    repo: the repo's moniker, or null for all
    data: the report's own
  }
  class Series {
    name: string
    unit: "ms" | "count" | "ratio"
    points: Point[]
  }
  class Point {
    x: ISO time
    y: number or null (a gap)
  }
  class Level {
    <<enum>>
    ok
    warn
    bad
    idle
  }
  Report --> Series : runs, tasks, smells, merges
  Series --> Point
  Report --> Level : status sections
```

- **A `Series` is ready to chart:** x is a time, y a number, null where there's a gap (a run with no
  end has no duration). Points are oldest first.
- **A `level` says how to colour a status section:** `bad` (the last run failed or was aborted),
  `warn` (someone waits for a slot, a hand-off waits for review, a run unfinished elsewhere, the
  last merge attempt failed or one waits to land, a belief rests on something that moved), `ok`, or `idle` (nothing
  there).

## The rules dalbo keeps

- **Every report is parsed by its contract before it's printed.** A report that doesn't match is a
  bug in dalbo, and dalbo throws rather than emit it.
- **The committed schema files are the code's.** A test fails if `src/reports/schema.ts` and these
  files differ. After changing a schema, run `pnpm --filter dalbo contracts`, and review the
  diff as an API change.
- **The examples are held too.** A test rebuilds each one, and fails if the output changed. Run
  vitest with `-u` to accept a change, and review its diff the same way.
- **Adding is compatible; anything else is a new version.** A new optional field, or a new report,
  keeps the version. Renaming, removing, retyping, or making a field required means `version: 2`
  and a `<name>.v2.schema.json` beside v1, so a page can tell what it got.

## Reading one

```sh
pnpm dalbo report runs --since 7d --json > runs.json    # a report
pnpm dalbo report schema runs                           # its contract, from the code
pnpm dalbo report agents --repo all --json              # every repo's, from a shared store
```
