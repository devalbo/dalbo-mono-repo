# dalbo design docs, for review

Each page records one design decision: the problem, what was built, the options rejected and why,
what it costs, and the **questions for the reviewer** that the code can't settle. The user docs
([../README.md](../README.md)) describe how dalbo behaves. These pages describe **why** it behaves
that way, so a reviewer can disagree with the reasoning and not just the result.

The original design record, from before the code (the moon spike, the turbo fallback, goals), is
[000, the origin record](./000-origins.md). The pages below cover what was designed
since, while building.

| #                                        | Decision                                                                                                                                                                                                                                                                    | Status                                                   | Code                                                                                              |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| [001](./001-facts-store.md)              | History is append-only facts with content ids, behind one store contract, in SQLite or Evolu.                                                                                                                                                                               | For review                                               | `src/facts/`                                                                                      |
| [002](./002-runs-and-missing-data.md)    | A run is bracketed by a start and an end fact, so aborted runs and lost data show instead of vanish.                                                                                                                                                                        | For review                                               | `src/commands/runs.ts`, `all.ts`                                                                  |
| [003](./003-cache-figures.md)            | The cache's saving is measured from each check's own time, not from moon's estimate.                                                                                                                                                                                        | For review                                               | `src/commands/history.ts`                                                                         |
| [004](./004-smells.md)                   | Code smells come from a second, warn-only oxlint pass, and are recorded per lint run.                                                                                                                                                                                       | For review                                               | `src/checks/lint.ts`, `src/commands/smells.ts`                                                    |
| [005](./005-coordination.md)             | Slices, agents, roles and hand-offs are signed facts; the board is folded from them on every read.                                                                                                                                                                          | For review                                               | `src/facts/coordSchema.ts`, `src/commands/slices.ts`, `team.ts`                                   |
| [006](./006-comms.md)                    | Agents message through the store, with per-reader acks and a polling `wait`.                                                                                                                                                                                                | For review                                               | `src/commands/comms.ts`                                                                           |
| [007](./007-slots-and-locks.md)          | Slots and locks are facts in the machine's SQLite file, claimed inside one exclusive transaction.                                                                                                                                                                           | For review                                               | `src/facts/slotSchema.ts`, `src/commands/slots.ts`, `runSlot.ts`                                  |
| [008](./008-agent-skills.md)             | `dalbo estimate` and agent skills answer "how long will this run take?" from history.                                                                                                                                                                                        | Part built (`dalbo skills install`, `dalbo-init`)          | `src/commands/skills.ts`, `skills/dalbo-init/`; planned: `src/commands/estimate.ts`                |
| [009](./009-reports-and-contracts.md)    | Reports are objects with versioned contracts (Zod → committed JSON Schema), rendered for the terminal or emitted as JSON for charts and status pages.                                                                                                                       | Decided (no site page)                                   | `src/reports/`, `contracts/reports/`                                                              |
| [010](./010-repos-beliefs-renewals.md)   | The first review's answers: facts name their repo, beliefs and lease renewals are facts, one migration, `agents` and `beliefs` reports.                                                                                                                                     | Decided                                                  | `src/commands/workspace.ts`, `beliefs.ts`, `slots.ts`, `src/reports/team.ts`                      |
| [011](./011-times-trace-merges.md)       | A UTC time on every event; a `trace` report (events and links) to draw a graph from; each merge attempt, stage and landing as facts, and a `merges` report.                                                                                                                 | Built                                                    | `src/reports/trace.ts`, `merges.ts`, `src/facts/mergeSchema.ts`, `src/commands/merge/progress.ts` |
| [012](./012-merging-safely.md)           | `candidate` merges only what was handed off at its tip; what a merge slot would guard (the merge worktree) and a recommendation; what bfg's hand-offs carry that dalbo's could prove.                                                                                        | Built (gate, merge slot); for review (hand-off contents) | `src/commands/merge/handedOff.ts`, `src/commands/runSlot.ts`                                      |
| [013](./013-slices-as-bfg-has-them.md)   | Slices as bfg has them: ids and sub-ids taken by dalbo, dependencies between slices with no loops, assignment and a backlog per agent; no estimates.                                                                                                                         | Built                                                    | `src/commands/sliceIds.ts`, `sliceGraph.ts`, `sliceWrites.ts`, `backlog.ts`                       |
| [014](./014-beliefs-as-observations.md)  | Beliefs record their observation (how checked, values seen, what they depend on); staleness is shown as evidence from history, not a one-day rule; agents suggest, the maintainer approves; beliefs are per clanker, and a clanker needs a profile (purpose, areas, roles). | Built                                                    | `src/commands/beliefs.ts`, `beliefEvidence.ts`, `src/reports/team.ts`                             |
| [015](./015-areas-of-code.md)            | Areas of code: named parts of the repo (moon projects and folders), each with one principal clanker; task runs, smells and slices map to them on read.                                                                                                                      | Phase 1 built                                            | `src/commands/areas.ts`, `src/reports/areas.ts`                                                   |
| [016](./016-bfg-workflow.md)             | bfg's workflow from inception to main in dalbo's store: hand-offs with bfg's fixed fields and inferred state, reviews asked, findings as facts, a slice's words and origin.                                                                                                  | Phase 1 built (hand-offs)                                | `src/commands/handOffs.ts`                                                                        |
| [017](./017-test-failures-and-flakes.md) | Each failing test on record (vitest's and Playwright's JSON), flakiness inferred from reruns, timeouts and load, and classified with attribution; a tests report of hot spots.                                                                                              | Decided, not yet built                                   | —                                                                                                 |
| [018](./018-both-stores.md)              | Writing to both stores and reading both (`--store both`), saying where they differ by what each should hold; `dalbo facts compare`; merges follow `--store`.                                                                                                                 | Proposed, for review                                     | —                                                                                                 |
| [019](./019-own-repo-npm-codemods.md)    | Its own repo, installable from GitHub at a pinned ref first and on public npm later (a build step, migrations kept, the license), and bfg's general codemods as `dalbo codemod`, each run a fact. Renamed **dAlbo** (`dalbo`) at the move.                                                                | Proposed, for review (name, repo, license decided)       | —                                                                                                 |
| [020](./020-slice-management.md) | What dalbo does to move a slice from hand-off to `main`, from bfg's commands and planned slices: hand-off, review, reviews owed, candidate, retry, land, status, load lock, focus, rendered records. | Decided (what, not how) | — |
| [021](./021-command-log.md) | Every command that can change state logs itself as a `commandRun` fact: its arguments, author, exit code, full output and the facts it wrote; `dalbo log` reads them. | Proposed, for review | planned: `src/cli/main.ts`, `src/commands/log.ts` |

## The whole schema

Every table in the store, and how they name each other. Every table also has `id` (the fact's
content hash, its primary key) and `author`; the pages below give each table's columns.

```mermaid
erDiagram
  run_started ||--o| run_ended : "run"
  run_started ||--o{ task_run : "run"
  task_run ||--o{ task_count : "taskRun"
  task_run ||--o{ smell : "taskRun"
  slice ||--o{ slice_update : "slice"
  slice ||--o{ slice_link : "slice"
  slice ||--o{ roadmap_placed : "slice"
  area ||--o{ slice_link : "affects"
  slice |o--o{ slice : "parent"
  agent_state }o--o| slice : "slice"
  hand_off }o--o| slice : "slice"
  hand_off ||--o{ verdict : "handOff"
  message }o--o| slice : "slice"
  message |o--o{ message : "replyTo"
  message ||--o{ ack : "message"
  resource ||--o{ claim : "resource"
  resource ||--o{ waiting : "resource"
  waiting |o--o| claim : "waited"
  claim ||--o| release : "claim"
  claim ||--o{ renewal : "claim"
  belief
  merge_attempt ||--o{ merge_stage : "attempt"
  merge_attempt ||--o| merge_ended : "attempt"
  merge_attempt |o--o{ merge_landed : "attempt"
  merge_stage }o--o| run_started : "run"
```

`run_started`, `task_run`, `slice`, `slice_update`, `slice_link`, `roadmap_placed`, `agent_state`,
`hand_off`, `belief`, `merge_attempt` and `merge_landed` also carry `repo`, the repo's moniker
(010). `task_run` keeps moon's `startedAt` as well as its end (011).

```mermaid
flowchart LR
  d1["001 facts store"] --> d2["002 runs"]
  d1 --> d5["005 coordination"]
  d2 --> d3["003 cache figures"]
  d2 --> d4["004 smells"]
  d5 --> d6["006 comms"]
  d1 --> d7["007 slots and locks"]
  d7 -. "a run slot for" .-> d2
  d2 --> d8["008 agent skills, estimates"]
  d3 --> d8
  d7 --> d8
  d2 --> d9["009 reports and contracts"]
  d5 --> d9
  d7 --> d9
  d9 --> d8
  d9 --> d10["010 repos, beliefs, renewals"]
  d5 --> d10
  d7 --> d10
  d10 --> d11["011 times, trace, merges"]
  d9 --> d11
  d11 --> d12["012 merging safely"]
  d5 --> d13["013 slices as bfg has them"]
  d10 --> d14["014 beliefs as observations"]
  d13 --> d15["015 areas of code"]
  d14 --> d15
  d15 --> d16["016 bfg's workflow"]
  d12 --> d16
  d2 --> d17["017 test failures, flakes"]
  d15 --> d17
  d1 --> d18["018 both stores"]
  d16 --> d18
  d1 --> d19["019 own repo, npm, codemods"]
  d16 --> d19
  d16 --> d20["020 slice management"]
  d5 --> d21["021 command log"]
  d19 --> d20
  d7 --> d12
```

Read 001 first: every other page builds on its rules (append-only, content ids, one contract).

## The questions most worth an answer

The first two reviews (2026-12-03) answered these; [010](./010-repos-beliefs-renewals.md) and
[012](./012-merging-safely.md) record the answers and what was built from them:

- **Squash the migrations:** yes, one migration now (001).
- **Enforce roles:** not yet; they stay record only (005).
- **`dalbo renew`:** yes, built (007).
- **Agent skills:** shipped with dalbo (008).
- **Beliefs going stale by themselves:** they age after a day and can be refreshed (010).
- **Refusing a candidate with no hand-off:** yes, built (012).
- **A merge slot:** general named slots, formalized as they get used; `candidate` holds
  `worktree:<folder>`, one of the categories of things to lock (`worktree:`, `schema:`, `port:`)
  (012).
- **Estimates on slices:** none, in points or time; dependencies and sub-slices are first class
  instead (013).
- **Beliefs:** observations with their evidence, not a one-day clock; agents suggest, the maintainer
  approves; no `stale` confidence (014).
- **A status page on the site:** no (009). The next reports are agents' status and the repo's
  beliefs, built, with every fact about a repo naming it.

Still open, from all eighteen pages, the ones that change what gets built next:

1. **Should `wait` push instead of poll** on Evolu? (006)
2. **Is the cache saving the figure bfg's slice-287 meant?** (003)
3. **Which parts of a hand-off should dalbo prove** (base, the passing run at its head, the checks
   along the way, the smells it changed)? (012; waiting on bfg's written-up workflow)

## How to review

- Each page is short, links to the code and the user docs, and has its own diagrams: the tables it
  adds (every column), the layout it relies on, and its flows and states. The user docs
  ([data.md](../data.md), [coordination.md](../coordination.md)) have the same model as one whole.
- Answer a question in place, or in a message. A page whose questions are answered moves from
  **For review** to **Decided**, with the answer written into its Decision section.
