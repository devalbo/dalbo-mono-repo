# Data: what dalbo reads, writes and keeps

This page covers:

- every piece of data dalbo touches;
- how each one becomes the next;
- which reports show the **current** run and which keep **history**;
- what's left when a run is **aborted**, so nothing is silently lost;
- where the **cache figures** come from.

[usage.md](./usage.md) puts the same diagrams next to the commands that use them.

## The whole picture

Data flows in three steps:

1. **policy and source**, which live in git;
2. **moon and the tools**, which write the **current run's reports**, overwritten every run;
3. **history**, which is appended to and never changed.

`dalbo all` brackets each run with two facts, `runStarted` before moon starts and `runEnded` after
the verdict, so history holds the run even when nothing else of it arrived.

```mermaid
flowchart LR
  subgraph git["In git (decided by people)"]
    policy["package.json<br/>check: except, coverageMinimum"]
    config["moon tasks<br/>.moon/tasks/*.yml"]
    source["source and tests"]
    mergeRecord["docs/merge-record.md<br/>one row per merge, with its cache"]
  end

  subgraph run["One run (dalbo all)"]
    all(["dalbo all"])
    moon(["moon"])
    check(["dalbo run &lt;check&gt;"])
    tool(["tsc · oxlint · Vitest ·<br/>stylelint · Playwright · oxfmt"])
  end

  subgraph current["Current: the last run, overwritten"]
    toolReport[".check/&lt;tool&gt;.json<br/>the tool's own report"]
    result[".check/&lt;check&gt;.json<br/>CheckResult"]
    runReport[".moon/cache/runReport.json<br/>moon's run report: each task, cached or not"]
    moonCache[("moon's cache<br/>outputs by input hash")]
  end

  subgraph history["History: appended, never changed (per machine)"]
    jsonl["tasks.jsonl<br/>HistoryRow per task"]
    facts[("facts: facts.sqlite or evolu/<br/>runStarted · runEnded · taskRun · taskCount")]
  end

  all -- "1: runStarted" --> facts
  all -- "2: removes the old one" --> runReport
  all -- "3" --> moon
  config --> moon
  source --> moon
  moon --> check
  policy --> check
  check --> tool
  tool --> toolReport
  toolReport --> result
  check --> result
  result <--> moonCache
  moon --> runReport
  runReport -- "4: record" --> jsonl
  result -- "4: record" --> jsonl
  runReport -- "4: record" --> facts
  result -- "4: record" --> facts
  all -- "5: verdict, then runEnded" --> facts
  jsonl --> times(["dalbo times"])
  facts --> runs(["dalbo runs"])
  facts --> list(["dalbo facts list"])
  runReport -- "candidate passed" --> mergeRecord
```

## Current and historic

| Data              | Where                                            | Kind     | Written by                     | Read by             | Lifetime                                      |
| ----------------- | ------------------------------------------------ | -------- | ------------------------------ | ------------------- | --------------------------------------------- |
| Policy            | each `package.json`, `"check"`                   | decision | people                         | `run`, `exceptions` | in git                                        |
| Tool report       | `.check/oxlint.json`, `.check/coverage/…`        | current  | the tool (through `run`)       | `run`, people       | overwritten by the next real run              |
| Check result      | `.check/<check>.json`                            | current  | `dalbo run <check>`             | `verdict`, `record` | overwritten; moon's cache replays it on a hit |
| moon's run report | `.moon/cache/runReport.json`                     | current  | moon                           | `verdict`, `record` | removed by `all` before moon, then rewritten  |
| Timing history    | `~/.local/share/dalbo-history/<repo>/tasks.jsonl` | historic | `record` (and `all`)           | `times`             | appended; nothing is pruned                   |
| Facts             | `~/.local/share/dalbo/<repo>/`                    | historic | `all`, `record`, `facts write` | `runs`, `facts list` | written once per fact; never changed         |
| Merge record      | `docs/merge-record.md`                           | historic | `candidate` (a commit)         | people              | in git, one row per merge                     |

**The current run is the last thing moon ran**, not the last full check: `moon run :lint`
replaces `runReport.json` with a run of lint alone, and `dalbo verdict` then judges only that.
History is where every run, full or partial, stays.

```mermaid
flowchart TB
  subgraph now["Current: answers 'is it passing now?'"]
    direction LR
    rr["runReport.json"] --> v(["verdict"])
    cr[".check/*.json"] --> v
  end
  subgraph then["Historic: answers 'how has it been?'"]
    direction LR
    h["tasks.jsonl"] --> t(["times: median, p95,<br/>last finding"])
    f[("facts")] --> r(["runs: how each ended,<br/>what's missing, the cache"])
    f --> l(["facts list"])
    m["merge-record.md"] --> p(["people: what merged, its check time,<br/>its cache share"])
  end
  now -- "dalbo record, after every run" --> then
```

## Data relationships

The entities, and what refers to what. Facts name each other by id: a `taskRun` names its run, a
`taskCount` its task run, a `runEnded` its run. A fact's id is a hash of its content.

```mermaid
erDiagram
  PACKAGE ||--o{ CHECK_EXCEPTION : "states (package.json)"
  PACKAGE ||--o{ CHECK_RESULT : "has one per check (.check/)"
  CHECK_RESULT ||--o{ TOOL_REPORT : "points at (reports[])"
  CHECK_RESULT ||--o{ CHECK_EXCEPTION : "applied (exceptionsApplied[])"
  MOON_RUN ||--|{ MOON_ACTION : "lists (runReport.json)"
  MOON_ACTION ||--o| CHECK_RESULT : "found by project root + task"
  MOON_ACTION ||--|| HISTORY_ROW : "record makes one"
  HISTORY_ROW ||--o| FINDING : "carries, for a check with a result"
  RUN_STARTED ||--o| RUN_ENDED : "ended by (none: unfinished)"
  RUN_STARTED ||--o{ TASK_RUN : "named by (run = id)"
  RUN_STARTED ||--o{ HISTORY_ROW : "named by (run = id)"
  HISTORY_ROW ||--|| TASK_RUN : "the same task, as a fact"
  TASK_RUN ||--o{ TASK_COUNT : "named by (taskRun = id)"
  TASK_RUN ||--o{ SMELL : "named by (taskRun), a real lint run"
  MOON_RUN ||--o| RUN_ENDED : "cache figures (cached, savedMs)"
  CHECK_RESULT ||--o| RUN_ENDED : "durationMs of cached checks (savedMs)"
  MOON_RUN ||--o| MERGE_ROW : "cache figures, for a candidate"
  AUTHOR |o--o{ RUN_STARTED : "wrote"
  AUTHOR |o--o{ TASK_RUN : "wrote"

  CHECK_EXCEPTION {
    string check
    string_list files "optional: only lint and coverage"
    string why "required"
  }
  CHECK_RESULT {
    string check
    string status "pass | fail | skipped"
    int durationMs
    map counts
  }
  MOON_RUN {
    string path ".moon/cache/runReport.json"
  }
  MOON_ACTION {
    string target "project:task"
    string status "passed | failed | cached | …"
    duration duration
  }
  HISTORY_ROW {
    string run "optional: the runStarted id"
    string project
    string task
    int ms
    bool cached
    bool resultMissing "optional: a check left no result"
  }
  FINDING {
    string status
    map counts
    int exceptions
    int realMs
  }
  RUN_STARTED {
    string id PK
    string at
    string machine
    int pid
    string owner "--author, or the worktree's folder"
    string worktree
    string commit
    string targets
    bool force
  }
  RUN_ENDED {
    string id PK
    string run FK
    string outcome "passed | failed | unable"
    string error "the code, when unable"
    int tasks "task runs it recorded"
    int cached "of them, from the cache"
    int savedMs "the cached checks' own time, or null"
  }
  TASK_RUN {
    string id PK
    string run FK "null: record after a manual moon run"
    string checkStatus "pass | fail | skipped | missing | null"
    int ms
    bool cached
    int realMs
  }
  TASK_COUNT {
    string id PK
    string taskRun FK
    string counter
    number value
  }
  SMELL {
    string id PK
    string taskRun FK
    string file
    string rule
    int line
    int value "the measure, or null"
  }
  MERGE_ROW {
    string onto
    string branches
    string check "its time"
    string cache "34/36, saved 37s"
  }
  AUTHOR {
    string name "--author"
  }
```

## Aborted runs and data that never arrived

A run can stop anywhere: killed with Ctrl-C, a crashed tool, a machine that sleeps, an Evolu author
that never syncs. dalbo writes so that **each way of stopping leaves a trace**, and the queries
report the trace rather than skipping the run.

```mermaid
stateDiagram-v2
  [*] --> Started: runStarted written,<br/>old runReport removed
  Started --> MoonRan: moon finishes<br/>(passing or not)
  Started --> NoEnd: killed, crashed,<br/>machine stopped, or still going
  MoonRan --> Recorded: record reads runReport,<br/>writes taskRun facts
  MoonRan --> Unable: no runReport, or a bad one
  Recorded --> Judged: verdict
  Recorded --> Unable: verdict can't be read
  Judged --> Passed: runEnded passed
  Judged --> Failed: runEnded failed
  Unable --> Ended: runEnded unable + error code
  Passed --> [*]
  Failed --> [*]
  Ended --> [*]
  NoEnd --> [*]: running, aborted or unfinished<br/>(alive here, gone here, elsewhere)
```

| What happened                                         | What's left                                             | How it shows                                                            |
| ----------------------------------------------------- | ------------------------------------------------------- | ----------------------------------------------------------------------- |
| `dalbo all` killed while moon runs                     | `runStarted` only (owner, machine, pid)                 | `runs`: **aborted** here once the pid is gone; **unfinished** elsewhere |
| moon died before writing its report                   | `runStarted`, and `runEnded` unable `REPORT_MISSING`    | `runs`: **unable (REPORT_MISSING)**; never the run before's tasks       |
| A check crashed or was killed before writing a result | its task run with `checkStatus: missing`                | `verdict`: missing; `runs`: "N checks left no result"; `times`: missing |
| Some task facts never reached the store               | `runEnded.tasks` larger than the task runs that name it | `runs`: **"12 of 36 task runs in the store"** (incomplete)              |
| `dalbo record` after a moon run dalbo didn't start      | task runs with `run: null`                              | in `facts list` and `times`; no run to report in `runs`                 |

Two choices make this work:

- **`all` removes `runReport.json` before moon starts.** Otherwise a moon run that died early would
  leave the previous run's report, and `record` would write that run's tasks again as this one's.
- **`runEnded` says how many task runs the run recorded.** With Evolu, an author's facts arrive
  through the relay. A run that ended with fewer task runs in the store than it recorded is shown
  as incomplete, not as a smaller run.

An unfinished run may still be going. `runStarted` keeps the machine and pid, so on that machine
`ps -p <pid>` says which.

## The cache figures

moon's run report says, for each task, whether moon's cache answered it (`status: cached`) and
what the hit cost. A hit replays the check's result file, whose `durationMs` is still what the
check took when it really ran. The cache saved that time less the hit's, summed over the cached
checks. dalbo keeps the figures in three places:

```mermaid
flowchart LR
  rr[".moon/cache/runReport.json<br/>status cached · ms of each hit"] --> figures(["CacheFigures<br/>tasks · cached · savedMs"])
  res[".check/&lt;check&gt;.json, replayed<br/>durationMs of the real run"] --> figures
  figures --> out["dalbo all / record prints<br/>'from moon's cache, 34 of 36 tasks, saved 37s'"]
  figures --> ended[("runEnded<br/>tasks · cached · savedMs")]
  figures --> row["merge-record.md row<br/>Cache: 34/36, saved 37s"]
  ended --> runs(["dalbo runs"])
```

- A cached task that isn't a dalbo check (a site's `build`) has no time of its own to count. When
  nothing cached was a check, `savedMs` is null: unknown, not zero.
- moon's own `comparisonEstimate.gain` isn't used: it is mostly what running tasks in parallel
  saved, not what the cache saved.
- The merge record's figures come from the candidate's own full check in the merge worktree,
  read after it passed. A row whose report couldn't be read says `unknown`, not a guess.

## Field lineage: a report's numbers in history

The same number, followed from the tool to the store. `realMs` is the check's own time, kept from
the result file, so a cache hit (which costs moon milliseconds) still shows what the check costs.

```mermaid
flowchart LR
  subgraph tool["Tool report"]
    cs["coverage-summary.json<br/>total.lines.pct"]
    ox["oxlint.json<br/>diagnostics[]"]
  end
  subgraph res["CheckResult (.check/&lt;check&gt;.json)"]
    rc["counts.lines / counts.errors"]
    rs["status"]
    rd["durationMs"]
    re["exceptionsApplied[]"]
    none["(no file)"]
  end
  subgraph moon["MoonAction (runReport.json)"]
    ms["status"]
    md["duration"]
    mf["finishedAt"]
  end
  subgraph row["HistoryRow (tasks.jsonl)"]
    hc["finding.counts"]
    hs["finding.status"]
    hr["finding.realMs"]
    he["finding.exceptions"]
    hx["resultMissing: true"]
    hm["ms · cached · status · at · run"]
  end
  subgraph fact["Facts"]
    tr["taskRun<br/>checkStatus · realMs · exceptions<br/>ms · cached · status · at · run"]
    tc["taskCount<br/>counter · value"]
  end
  cs --> rc
  ox --> rc
  rc --> hc --> tc
  rs --> hs --> tr
  rd --> hr --> tr
  re -- "count" --> he --> tr
  none --> hx -- "checkStatus: missing" --> tr
  ms --> hm
  md --> hm
  mf --> hm
  hm --> tr
```

## How a run flows

`dalbo all`, from the command to the verdict and the history:

```mermaid
sequenceDiagram
  autonumber
  actor you as You or an agent
  participant dalbo as dalbo all
  participant store as facts store
  participant moon
  participant task as dalbo run (a check)
  participant files as .check/ and .moon/cache
  participant hist as tasks.jsonl

  you->>dalbo: pnpm check [--store …] [--author …]
  dalbo->>store: runStarted (machine, pid, worktree, commit, targets)
  dalbo->>files: remove the old runReport.json
  dalbo->>moon: moon run :typecheck :lint :coverage :css :e2e :format
  loop each task, in parallel
    alt inputs unchanged (cache hit)
      moon->>files: replay .check/(check).json and the tool report
    else inputs changed
      moon->>task: run
      task->>files: the tool's report, then .check/(check).json
    end
  end
  moon->>files: runReport.json (every action: status, duration)
  Note over dalbo,moon: Killed before here? Only runStarted is left: the run shows as unfinished.
  dalbo->>files: read runReport.json and each result
  dalbo->>hist: a HistoryRow per task, naming the run
  dalbo->>store: a taskRun per task (and taskCounts), naming the run
  dalbo->>store: runEnded (outcome, tasks, cached, savedMs)
  dalbo->>you: the cache line, the verdict, exit 0, 1 or 2
```

## How facts are written and shared

A fact's id is a hash of its content, so a write decides "new or already there" by id alone:

```mermaid
stateDiagram-v2
  [*] --> Checked: Zod schema of its type
  Checked --> Refused: doesn't fit (FACT_INVALID)
  Checked --> Identified: id = hash(type + fields)
  Identified --> Skipped: id already in the store
  Identified --> Written: new id, with this author
  Written --> [*]: never changed or deleted
  Skipped --> [*]
  Refused --> [*]
```

With SQLite, every agent writes the one file. With Evolu, each author writes their own database,
and the relay carries the group between them:

```mermaid
flowchart LR
  subgraph machine["One machine: ~/.local/share/dalbo/&lt;repo&gt;/"]
    subgraph sq["--store sqlite (the default)"]
      a1(["agent A"]) --> file[("facts.sqlite<br/>WAL, immediate transactions")]
      b1(["agent B"]) --> file
    end
    subgraph ev["--store evolu"]
      a2(["agent A<br/>--author agent-a"]) --> da[("dalbo-agent-a.db")]
      b2(["agent B<br/>--author agent-b"]) --> db[("dalbo-agent-b.db")]
      da <-- "group, encrypted" --> relay(["dalbo relay<br/>relay/relay.db"])
      db <-- "group, encrypted" --> relay
      secrets["authors/*.secret<br/>group.secret (0600)"] -.-> da
      secrets -.-> db
    end
  end
```

```mermaid
sequenceDiagram
  participant A as agent-a's store
  participant R as dalbo relay
  participant B as agent-b's store
  A->>A: open: own database, join the group
  A->>R: sync the group (wait until synced or unreachable)
  A->>A: write: skip ids the group holds, upsert the rest as agent-a
  A->>R: sync again before closing
  B->>R: open: sync the group
  R-->>B: agent-a's facts
  B->>B: list: every fact, each with its author
  Note over A,B: Without a relay, A's facts wait in A's database and sync when A next opens.<br/>Until then, B's dalbo runs shows A's runs as unfinished or incomplete.
```

## Where each command reads and writes

```mermaid
flowchart LR
  all(["all"]) --> store[("facts store")]
  all --> runr["runReport.json"]
  all --> res[".check/*.json"]
  all --> hist["tasks.jsonl"]
  run(["run &lt;check&gt;"]) --> res
  run --> trep["tool reports"]
  pol["package.json policy"] --> run
  pol --> exc(["exceptions"])
  runr --> verdict(["verdict"])
  res --> verdict
  runr --> record(["record"])
  res --> record
  record --> hist
  record --> store
  hist --> times(["times"])
  fw(["facts write"]) --> store
  store --> fl(["facts list"])
  store --> runs(["runs"])
  relay(["relay"]) <--> store
  cand(["candidate"]) --> all
  runr --> cand
  cand --> mr["merge-record.md<br/>+ refs/merge/candidate"]
  cand -- "attempt · stages · end" --> store
  land(["land"]) --> main["main"]
  land -- "landing" --> store
```

## Which repo a fact is about

Every fact about a repo's code or work names the repo: `repo`, its **moniker**. It's the root
package.json's `name` (`devalbo-com`), the same in every clone and worktree; a repo without one is
named by the first 12 characters of its first commit, the id its store's folder already uses. So
one store can hold several repos' facts, and every read keeps them apart.

```mermaid
flowchart LR
  where["where the command runs"] --> repo["repoOf: package.json name,<br/>or the first commit"]
  repo -->|"written into"| own["runStarted · taskRun ·<br/>slice · sliceUpdate · sliceLink · roadmapPlaced ·<br/>agentState · handOff · belief ·<br/>mergeAttempt · mergeLanded"]
  own -->|"followed by id"| follows["runEnded · taskCount · smell · verdict ·<br/>mergeStage · mergeEnded"]
  repo -->|"reads keep this repo's;<br/>report --repo name, or all, for others"| reads["runs · smells · slices · agents ·<br/>handoffs · beliefs · reports"]
```

Roles, messages and acks are about agents, and slots about the machine, so they name no repo.
Why, and how the store on this machine was carried across: [design/010](./design/010-repos-beliefs-renewals.md).

## Coordination facts

Slices, agents, roles, hand-offs, verdicts, messages, acks and beliefs, and the slots and locks, are facts
in the same store, signed by their author. Their model, how the board is folded from them, comms
mode, and how a claim is made atomic, are in [coordination.md](./coordination.md).

```mermaid
flowchart LR
  run["run facts<br/>runStarted · runEnded · taskRun · taskCount · smell"]
  coord["coordination facts<br/>slice · sliceUpdate · sliceLink · roadmapPlaced ·<br/>agentState · role · handOff · verdict · message · ack · belief"]
  slots["slot facts (SQLite only)<br/>resource · claim · waiting · release · renewal"]
  store[("one store")]
  run --> store
  coord --> store
  merges["merge facts<br/>mergeAttempt · mergeStage · mergeEnded · mergeLanded"]
  slots --> store
  merges --> store
  slots -. "a run slot for" .-> run
  merges -. "a check stage names its" .-> run
```

**Every event has a UTC time** (`at`; a task run also keeps `startedAt`). moon writes its times
without a zone; dalbo reads them as UTC. Why, and the trace report built on them:
[design/011](./design/011-times-trace-merges.md).

## What's next for the data

From [roadmap.md](./roadmap.md):

- **Phase 1** adds `stage` facts under a run, so a stage that was skipped because an earlier one
  failed is history too.
- **Check results become facts**, so `verdict` and `times` can read the store instead of files.
- **Phase 3's worker claims** build on the slots ([coordination.md](./coordination.md)): a check
  asks for N workers from a resource sized to the machine.
