# 009: Reports as contracted objects, for the terminal and for charts

**Status:** Decided · **Date:** 2026-12-03 · **Code:** `src/reports/`, `src/commands/report.ts`,
`src/cli/report.ts`, `src/cli/renderReport.ts`, `contracts/reports/` ·
**User docs:** [usage.md, "Reports"](../usage.md#reports),
[contracts/reports](../../contracts/reports/README.md)

## Problem

Every view of dalbo's data (`runs`, `times`, `smells`, `slots`, `handoffs`) builds its own rows and
prints its own text. Two needs aren't met:

- **A terminal view of everything at once**, and reports with trends: is the e2e suite getting
  slower, are smells growing, how often do runs fail?
- **Data for charts, graphs and status pages** (the site, a dashboard, an agent). Scraping terminal
  text breaks the first time a column moves. Raw facts make every page repeat the folding (005),
  and each would do it differently.

## Decision

**A report is an object with a contract.** It's built from the facts, checked against its contract,
and only then shown: rendered for the terminal, or printed as JSON.

```mermaid
flowchart LR
  store[("facts store")] --> load["reportFactsIn<br/>every fact a report reads"]
  load --> build["builders (pure)<br/>buildStatus · buildRuns ·<br/>buildTasks · buildSmells"]
  views["the views commands already use<br/>summarizeRuns · viewResources ·<br/>viewHandOffs · viewSlices · viewAgents ·<br/>inboxOf · latestSmells"] --> build
  build --> env["the envelope<br/>report · version · generatedAt · since"]
  env --> contract{"its contract<br/>(Zod: REPORT_SCHEMAS)"}
  contract -->|"doesn't match: a bug"| throw["throws"]
  contract -->|matches| report["the report object"]
  report --> term["renderReport<br/>tables · sparklines · ✓ ! ✗ ·"]
  report --> json["--json<br/>charts · graphs · status pages · agents"]
  contract --> schema["dalbo report schema &lt;name&gt;<br/>→ contracts/reports/&lt;name&gt;.v1.schema.json"]
```

- **The builders reuse the views the commands use**, so `dalbo status` and `dalbo handoffs` can't
  disagree about what's open.
- **The contract is a Zod schema per report** (`src/reports/schema.ts`), the only definition, as
  with facts (001). It's committed as JSON Schema in `contracts/reports/`, and a test holds the two
  together, so a change to a report is a diff someone reviews.
- **Examples are committed beside the contracts**, built from a store with something in every
  section. A test rebuilds them, so a page can be built against them, and an output change shows
  as a diff.
- **The shapes are chart-ready:** a `Series` of `{x, y}` points with a unit and gaps as null, and a
  `level` (ok, warn, bad, idle) per status section.
- **Versioned:** each report says `version: 1`. Adding a field is compatible; anything else is v2,
  with its own schema file beside v1.

## The reports

```mermaid
erDiagram
  REPORT ||--|| STATUS_DATA : "status"
  REPORT ||--|| RUNS_DATA : "runs"
  REPORT ||--|| TASKS_DATA : "tasks"
  REPORT ||--|| SMELLS_DATA : "smells"
  RUNS_DATA ||--|{ SERIES : "duration, cache share, saved"
  TASKS_DATA ||--o{ SERIES : "trend per task"
  SMELLS_DATA ||--o{ SERIES : "trend per project"
  SERIES ||--o{ POINT : "oldest first"
  REPORT {
    string report "status | runs | tasks | smells"
    int version "1"
    string generatedAt "ISO"
    string since "ISO, or null for everything"
  }
  STATUS_DATA {
    enum level "worst of runs, slots, hand-offs"
    object runs "level, running[], last, aborted"
    object slots "level, resources[]: slots, held, waiting, holders"
    object handOffs "level, waiting, changesRequested"
    array slices "byState: state, count"
    array agents "agent, state, slice, at"
    array unacked "agent, count"
  }
  RUNS_DATA {
    array runs "id, at, owner, state, durationMs, tasks, cached, savedMs, complete"
    array outcomes "state, count"
  }
  TASKS_DATA {
    array tasks "project, task, runs, cached, medianMs, p95Ms, lastMs"
  }
  SMELLS_DATA {
    array projects "project, latest, byRule[]"
  }
  SERIES {
    string name
    enum unit "ms | count | ratio"
  }
  POINT {
    string x "ISO time"
    number y "or null: a gap"
  }
```

| Report | Default window | Answers |
| ------ | -------------- | ------- |
| `status` (also `dalbo status`) | last 24h, for aborted runs | Is anything wrong right now? Who's running, who waits, what's waiting for review, who has unread messages? |
| `runs` | everything | How long do runs take, how often do they fail, how much does the cache carry? |
| `tasks` | everything | Which tasks are slowest, and is one getting slower? |
| `smells` | everything | Which projects smell most, of what, and is it growing? |
| `agents` (010) | now | What is each agent doing, for how long, and what does it hold, run, or owe a reply? |
| `beliefs` (010) | now | What do the agents believe about this repo, how sure are they, and how old is it? |

`--since 7d|24h|30m|<date>` sets the window, and `--project` filters `tasks` and `smells`.

## How a page would use it

```mermaid
sequenceDiagram
  participant P as a status page (or chart, or agent)
  participant D as dalbo
  participant C as contracts/reports
  P->>C: status.v1.schema.json (at build time)
  P->>D: dalbo report status --json (on each refresh)
  D-->>P: { report: "status", version: 1, data: { level: "warn", … } }
  P->>P: validate against the schema · colour each section by level
  P->>D: dalbo report runs --since 7d --json
  D-->>P: series: duration · cache share · saved
  P->>P: chart each series (x: time, y: value, gaps for null)
```

## Why, and what was rejected

| Option | Why not |
| ------ | ------- |
| `--json` printing each command's own data | No contract and no version: every internal rename breaks a page without notice. |
| Pages read the facts store directly | Every page repeats the folding (005) and the liveness rules (002, 007), and gets them subtly different. |
| A report server (HTTP) | Another thing to keep running. A command a page's build or an agent can call is enough for now, and the contract carries over if a server comes. |
| Hand-written JSON Schema | It drifts from the code. Generating it from the Zod schema, and testing the committed file against it, keeps one definition. |

## Costs and limits

- **Every report reads every fact it might need**, then folds. That's fine at today's size; the
  fact tables' indexes are there if it isn't.
- **Times in `taskRun.at` are moon's**, and some lack a time zone, so they read as local time. A
  report shows them as they are.
- **Slots and runs are as seen from this machine** (liveness by process id, 002 and 007). A page on
  another machine sees other machines' runs as unfinished.

## Questions for the reviewer

1. ~~**Should the site have a status page?**~~ **Decided: no** (010). The terminal and `--json` are
   enough.
2. ~~**Which reports next?**~~ **Decided: agents' status and the repo's beliefs** (010), both built:
   `dalbo report agents` and `dalbo report beliefs`. Every report now covers this repo unless
   `--repo` names another or `all`, and its envelope says which (`repo`).
3. **Should the report builders be exported from the package** (`dalbo/reports`), so a page
   in this repo can build reports without running the CLI?
4. **Is the versioning rule right:** additions keep the version, anything else is a new one?
