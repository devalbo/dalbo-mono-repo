# Usage

How data moves between these commands, with every diagram in one place, is in
[data.md](./data.md). The diagrams below are the ones each section needs.

## Commands

**From the repo root, dalbo is `pnpm dalbo <command>`** (`pnpm dalbo beliefs`, `pnpm dalbo roadmap`).
`pnpm check` is the same command, kept by that name for its main use: `pnpm check` runs every
check.

**Each command takes only its own options.** dalbo reads a command line with
[Optique](https://optique.dev) (`@optique/core`, as bfg's terminal client does): a misspelled or
misplaced option is refused by name (``Unexpected option or subcommand: `--onwer` ``), then the
usage is printed, and nothing is run. The values are then checked by the commands, as before. An
id that begins with a dash goes after `--` (`dalbo release -- --nJfAQB`); dalbo says so when it sees
one.

| Command                                                                   | What it does                                                                                           |
| ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `dalbo` or `dalbo all [--force] [store]`                                    | Runs every check task through moon, records the run (as facts too), prints the cache share and the verdict. `--force` skips moon's cache. |
| `dalbo run <check>`                                                        | Runs one check in the current package and writes its result. moon's tasks call this.                   |
| `dalbo verdict`                                                            | Pass or fail for moon's last run.                                                                      |
| `dalbo record`                                                             | Appends moon's last run to the machine's history. `dalbo all` does this for you.                        |
| `dalbo record [store]`                                                     | The same, and also writes the run as facts to the store named (see Facts).                             |
| `dalbo facts write --json '<fact or [facts]>' [store]`                     | Writes facts, each checked against its type's schema; one already there is skipped.                    |
| `dalbo facts list <type> [store]`                                          | Every fact of a type, one JSON line each, with its id and author. An unknown type lists the types.     |
| `dalbo runs [--running] [store]`                                           | Every run `dalbo all` began, newest first: who runs it, how it ended (or running, aborted, unfinished), what's missing, its cache share. `--running`: only the runs going now. |
| `dalbo smells [--project p] [store]`                                       | Each project's code smells, from its latest lint run that measured them, worst first. |
| `dalbo relay [--port 4398]`                                                | Serves the relay that Evolu authors sync through, until Ctrl-C.                                        |
| `dalbo times [--project p] [--task t]`                                     | Each project × task across every recorded run: real runs, cache hits, median, p95, last finding.       |
| `dalbo exceptions`                                                         | Every package's exceptions, with their reasons.                                                        |
| `dalbo hooks install`                                                      | Sets git's `core.hooksPath` to the tracked `.githooks/`. Writes only if it isn't set already.          |
| `dalbo skills install` | Links the agent skills dalbo ships (`packages/dalbo/skills/<name>/SKILL.md`; first, `dalbo-init`: setting dalbo up in a repo) into the repo's `.claude/skills/`, by relative path. Leaves a skill already there as it is. Writes files, never git. |
| `dalbo candidate --message "<one line>" <branch>... [--worktree <folder>]` | Builds the merge of the branches onto `main`, and checks it in the merge worktree.                     |
| `dalbo land [--worktree <folder>]`                                         | Fast-forwards `main` to the checked candidate.                                                         |
| `dalbo slice add\|assign\|set\|link\|place`, `dalbo slices`, `dalbo roadmap`, `dalbo next`, `dalbo area set`, `dalbo areas`  | Slices with bfg's ids and sub-ids: state, owner, plan, what they wait on and affect, the roadmap's order, and each agent's backlog, ready or blocked. See "Coordination and comms". |
| `dalbo agent set`, `dalbo agents`, `dalbo role grant\|revoke`                  | What each agent is doing, and its roles.                                                               |
| `dalbo handoff`, `dalbo review`, `dalbo handoffs [--open]`                   | Hand-offs for review, and the verdicts on them.                                                        |
| `dalbo comms send\|inbox\|ack\|wait\|sent\|thread`                          | Messages between agents, with acks; `wait` blocks until one comes.                                     |
| `dalbo slots [set]`, `dalbo claim`, `dalbo release`, `dalbo renew`            | Slots and locks on this machine; `dalbo all` waits for a `run` slot when one is defined.                |
| `dalbo status`, `dalbo report <name> [--json]`, `dalbo report schema <name>` | Reports for the terminal, or report objects for charts and status pages. See "Reports".               |
| `dalbo belief set\|drop`, `dalbo beliefs`                                    | What agents believe about the repo now, as facts. See "Beliefs".                                       |

In this repo they're root scripts: `pnpm check` (`dalbo all`), `pnpm check:times`,
`pnpm check:exceptions`, `pnpm candidate`, `pnpm land`. The commit-msg hook is installed once, by the
maintainer, with `pnpm dalbo hooks install`. No install script runs it: it writes git config, and
pnpm reinstalls on its own before a run when the lockfile has changed, so a `prepare` script ran it
as a side effect of `pnpm check` (devalbo, 2026-12-05, removing it).

**Exit codes:** `0` passed, `1` a check failed, `2` dalbo couldn't do what was asked. An agent can
treat `2` as "fix the setup" and `1` as "fix the code".

**One check, one package:** use moon's targets: `moon run lab-brute-force-transfer:coverage`, or
`moon run :lint` for every package. Then `dalbo verdict` judges that run.

What each command reads (left of it) and writes (right of it):

```mermaid
flowchart LR
  all(["all"]) --> store[("facts store")]
  all --> runr["runReport.json"]
  all --> res[".check/*.json"]
  all --> hist["tasks.jsonl"]
  run(["run &lt;check&gt;"]) --> res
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
  cand(["candidate"]) --> mr["merge-record.md"]
  land(["land"]) --> main["main"]
```

## The checks

| Check       | Tool                                           | Kinds                        | Result counts                                             | File exceptions                 |
| ----------- | ---------------------------------------------- | ---------------------------- | --------------------------------------------------------- | ------------------------------- |
| `typecheck` | tsc (plus `astro sync` in an Astro app)        | tool, library, lab-app, site | `errors`                                                  | no                              |
| `lint`      | oxlint `--type-aware`, root config; then the smell pass | tool, library, lab-app, site | `errors`, `warnings`, `smells` (never fails)     | yes (ignore pattern)            |
| `coverage`  | Vitest with v8 coverage of `src/**/*.{ts,tsx}` | tool, library, lab-app, site | `lines`, `branches`, `functions`, `statements`, `minimum` | yes (excluded from measurement) |
| `css`       | stylelint over CSS and `.astro` `<style>`      | lab-app, site                | `errors`, `warnings`                                      | no                              |
| `e2e`       | Playwright, the package's own config           | site (after `build`)         | `passed`, `failed`, `flaky`, `skipped`                    | no                              |
| `format`    | oxfmt `--check`                                | the repo root, once          | `unformatted`                                             | no                              |

`coverage` runs the tests: there's no separate `test` check, so tests run once per package.

## Where things are wired

- **`.moon/tasks/checks.yml`**: `typecheck`, `lint`, `coverage`, inherited by every kind.
- **`.moon/tasks/css.yml`**: `css`, for `lab-app` and `site`.
- **`.moon/tasks/site.yml`**: `build` and `e2e` for `site`. e2e holds the mutex
  `preview-port-4329`, because Playwright serves the build on that one port.
- **`moon.yml` at the root**: the `format` task. The root inherits nothing else.
- **A package's `moon.yml`**: its tag (its kind) and its layer. Usually that's all:
  `tags: ["lab-app"]`.

Every check task sets `allowFailure: true`, so one failure doesn't stop the others; the verdict
comes from the result files. Each task's inputs include dalbo's own source, so a change to a check
invalidates its cache.

```mermaid
flowchart LR
  subgraph moonConfig["moon"]
    checks[".moon/tasks/checks.yml<br/>typecheck · lint · coverage"]
    css[".moon/tasks/css.yml<br/>css"]
    site[".moon/tasks/site.yml<br/>build · e2e"]
    root["moon.yml (root)<br/>format"]
  end
  tags["a package's moon.yml<br/>tags: [lab-app]"] --> checks
  tags --> css
  tags --> site
  checks --> task(["dalbo run &lt;check&gt;<br/>allowFailure: true"])
  css --> task
  site --> task
  root --> task
  task --> result[".check/&lt;check&gt;.json<br/>the task's output, cached by moon"]
```

## A package's policy

Only differences go in `package.json`, under `"check"`:

```jsonc
"check": {
  "except": [
    { "check": "coverage", "files": ["src/utils/canvas.ts"],
      "why": "drives a real canvas; jsdom has none. Covered by the e2e test" },
    { "check": "css", "why": "no stylesheets of its own" }
  ],
  "coverageMinimum": 100
}
```

- **`why` is required** and can't be blank. Otherwise the run stops with `MANIFEST_INVALID`.
- **`files`** works only for checks that can leave files out: `lint` and `coverage`. On any other
  check it's refused with `MANIFEST_INVALID`.
- **Without `files`, the whole check is skipped.** It records `status: "skipped"`, with the reason
  in `exceptionsApplied`. A skip is never counted as a pass: the verdict lists it with `–` and counts
  it apart ("dalbo: all 24 checks passed, 1 skipped by exception"). It shows in the rollup and the
  history too.
- **`coverageMinimum`** defaults to 100 and applies to all four coverage numbers.
- **Unknown keys are refused** (the schema is strict), so a typo can't silently do nothing.

```mermaid
flowchart TD
  ex["an exception in package.json"] --> why{"why given,<br/>not blank?"}
  why -- no --> invalid["MANIFEST_INVALID: the run stops"]
  why -- yes --> files{"files given?"}
  files -- no --> skip["whole check skipped:<br/>status skipped, never a pass"]
  files -- yes --> can{"lint or coverage?"}
  can -- no --> invalid
  can -- yes --> leave["those files left out;<br/>the check runs on the rest"]
  skip --> applied["exceptionsApplied in the result,<br/>a count in history"]
  leave --> applied
```

## What a run writes

Each check writes **`.check/<check>.json`** in its package, declared as the moon task's output.
moon caches it, and **replays it on a cache hit**, so a hit reports the original finding:

```json
{
  "check": "coverage",
  "package": "lab-svg-grayscale",
  "status": "pass",
  "durationMs": 2803,
  "counts": { "lines": 100, "branches": 100, "functions": 100, "statements": 100, "minimum": 100 },
  "exceptionsApplied": [{ "check": "coverage", "files": ["src/utils/canvas.ts"], "why": "…" }],
  "reports": [".check/coverage/coverage-summary.json"]
}
```

`reports` points at the tool's own report (oxlint JSON, stylelint JSON, Vitest's coverage summary,
Playwright JSON), kept as the tool wrote it. Read those for the details. `.check/` and
`.moon/cache` are gitignored.

```mermaid
flowchart LR
  inputs["the task's inputs<br/>(source, config, dalbo itself)"] --> hash{"moon: seen<br/>these inputs?"}
  hash -- "no: run it" --> run(["dalbo run &lt;check&gt;"]) --> tool(["the tool"]) --> report[".check/&lt;tool&gt;.json"]
  run --> result[".check/&lt;check&gt;.json"]
  result --> cache[("moon's cache")]
  report --> cache
  hash -- "yes: a hit" --> cache
  cache -- "replays both" --> result
  result --> moonReport[".moon/cache/runReport.json<br/>status passed, failed or cached"]
```

**Everything above is current**: the next run overwrites it. What stays is in history, written
from it after every run:

| Current, overwritten                                  | Historic, appended                                                |
| ----------------------------------------------------- | ----------------------------------------------------------------- |
| `.check/<check>.json`, the tool reports               | `tasks.jsonl` (Timing history)                                    |
| `.moon/cache/runReport.json`                          | facts: `runStarted`, `runEnded`, `taskRun`, `taskCount` (Facts)   |
| the verdict, printed                                  | `docs/merge-record.md`, in git (Merges)                           |

**The verdict** reads moon's last run report (`.moon/cache/runReport.json`):

- A **check task** passes or fails by its result file, not by moon's exit code.
- A check task with **no result file** is listed as missing: the check crashed, or was stopped,
  before writing one. That fails the run, and history keeps it as missing (below), not as nothing.
- **Any other task** (a site's `build`) fails the run if moon says it failed.

## Timing history

- **Where:** `~/.local/share/dalbo-history/<repo-id>/tasks.jsonl` (or `$DALBO_HISTORY_DIR`). The
  repo id is the start of the repo's root commit, so every clone and worktree on the machine writes
  to the same file.
- **What:** one line per task per run: time, project, task, duration, cache hit or not, moon's
  status, the check's finding (status, counts, number of exceptions, the real duration), and the
  source (`local`, `worktree` or `ci`), machine, worktree and commit. Nothing is pruned.
- **Aborted checks:** a check that left no result file has `resultMissing: true` in place of a
  finding, so it isn't mistaken for a task that isn't a check. `times` shows it as its last
  finding ("missing"), rather than the finding of the run before.
- **Which run:** a row `dalbo all` recorded has `run`, the id of its `runStarted` fact (Facts).
- **Why after every run:** moon overwrites its run report each time, so `dalbo all` records straight
  after running. If you run moon directly, run `dalbo record` after it.

`dalbo times` counts **cache hits apart from real runs**, so a 2 ms hit doesn't hide a 40 s miss:

```text
target                               runs   hits     median        p95  last finding
lab-brute-force-transfer:coverage       1      2     2803ms     2803ms  pass lines 100, branches 100, …
```

Where a row's fields come from:

```mermaid
flowchart LR
  subgraph moon["runReport.json, per action"]
    ms["status"]
    md["duration"]
    mf["finishedAt"]
  end
  subgraph res[".check/&lt;check&gt;.json"]
    rs["status · counts"]
    rd["durationMs"]
    re["exceptionsApplied[]"]
    none["(no file)"]
  end
  subgraph row["tasks.jsonl row"]
    hm["status · ms · cached · at"]
    hf["finding: status · counts ·<br/>exceptions · realMs"]
    hx["resultMissing: true"]
    hw["run · source · machine ·<br/>worktree · commit"]
  end
  ms --> hm
  md --> hm
  mf --> hm
  rs --> hf
  rd --> hf
  re -- "count" --> hf
  none --> hx
  git["git and dalbo all"] --> hw
  row --> times(["dalbo times"])
```

## Facts

dalbo keeps what it learns as **facts**: typed records written once and never changed. They are
the start of moving dalbo's data from files to a database that commands write to. Today there are
five types:

- **`runStarted`** and **`runEnded`**: written by every `dalbo all`, before moon starts and after
  the verdict.
- **`taskRun`**, and a **`taskCount`** for each of its counts: the timing history, written beside
  `tasks.jsonl` by `all`, and by `record` when it names a store.
- **`smell`**: one per code smell a lint run found (Smells).

`dalbo all` writes to the default store (SQLite) unless given `--store`/`--author`.

```mermaid
erDiagram
  RUN_STARTED ||--o| RUN_ENDED : "ended by (none: unfinished)"
  RUN_STARTED ||--o{ TASK_RUN : "named by (run)"
  TASK_RUN ||--o{ SMELL : "named by (taskRun), a lint run that really ran"
  TASK_RUN ||--o{ TASK_COUNT : "named by (taskRun)"
  AUTHOR |o--o{ RUN_STARTED : "wrote"
  AUTHOR |o--o{ TASK_RUN : "wrote"
  RUN_STARTED {
    string id PK "hash of its content"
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
    int tasks "task runs recorded"
    int cached "of them, from moon's cache"
    int savedMs "the cached checks' own time, or null"
  }
  TASK_RUN {
    string id PK
    string run FK "null: record after a manual moon run"
    string project
    string task
    int ms
    bool cached
    string checkStatus "pass | fail | skipped | missing | null"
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
    string rule "eslint(complexity), …"
    int line
    int value "the measure, or null"
  }
  AUTHOR {
    string name "--author"
  }
```

- **Schemas:** each fact type is one Zod schema (`src/facts/schema.ts`), the only definition. A
  fact's id is a hash of its content, so writing the same fact again, from any agent, adds nothing.
- **Two stores, one contract.** `FactStore` (`src/facts/store.ts`) has two implementations, and
  one test suite (`tests/helpers/factStoreContract.ts`) holds both to it, as well as the tests'
  in-memory fake:
  - **`--store sqlite`** (the default): one file every agent on the machine shares,
    `facts.sqlite`, through Drizzle on Node's `node:sqlite`, in WAL mode with immediate
    transactions. Every column's type is a SQLite `CHECK`, so SQLite itself refuses a row the schema
    would. `--author` is optional. Migrations are generated from `src/facts/tables.ts` with
    `pnpm --filter dalbo db:generate` and committed in `src/facts/migrations/`.
  - **`--store evolu`**: each agent is its own author, named with **`--author`, which is
    required**. An author has an Evolu owner and a database of its own (two processes writing one
    Evolu file lose writes), and every fact goes into one shared owner, the machine's group, synced
    through `dalbo relay`. Without a relay, writes stay in the author's database and sync the next
    time it opens. A fact two authors wrote before syncing is kept once.
- **Where:** `~/.local/share/dalbo/<repo-id>/` (or `$DALBO_STORE_DIR`): `facts.sqlite`, `evolu/`
  (each author's database and secret, the group's secret, all readable by you only) and `relay/`.
  For tests of the real binary only, `TEST_DALBO_STORE_DIR` names the store folder itself, and
  dalbo doesn't ask git for the repo's first commit.
- **The relay** listens on every interface (Evolu's relay takes no host). The facts it carries are
  encrypted with the group's key; your firewall decides who else can reach it.

```mermaid
flowchart LR
  subgraph sq["--store sqlite (the default)"]
    a1(["agent A"]) --> file[("facts.sqlite")]
    b1(["agent B"]) --> file
  end
  subgraph ev["--store evolu"]
    a2(["--author agent-a"]) --> da[("agent-a's database")]
    b2(["--author agent-b"]) --> db[("agent-b's database")]
    da <-- "the group, encrypted" --> relay(["dalbo relay"])
    db <-- "the group, encrypted" --> relay
  end
```

```sh
pnpm dalbo relay &                                                # once per machine
pnpm dalbo all --store evolu --author agent-a                     # a run, as agent-a
pnpm dalbo record --store evolu --author agent-a                  # after a moon run of your own
pnpm dalbo runs --store evolu --author agent-b                    # every agent's runs
pnpm dalbo facts list taskRun --store evolu --author agent-b      # what every agent recorded
```

## Runs: who, running, aborted, incomplete

A run can stop anywhere, and data that never got recorded must not look like a run that didn't
happen. `dalbo all` writes so that each way of stopping leaves a trace, and `dalbo runs` reports it:

```mermaid
stateDiagram-v2
  [*] --> Started: runStarted written,<br/>old runReport removed
  Started --> Running: its process is alive here
  Running --> Recorded
  Started --> Aborted: its process here is gone
  Started --> Unfinished: on another machine
  Started --> Recorded: moon wrote its report,<br/>taskRun facts written
  Started --> Unable: moon left no report
  Recorded --> Passed: runEnded passed
  Recorded --> Failed: runEnded failed
  Recorded --> Unable: verdict can't be read
  Unable --> [*]: runEnded unable + error code
  Passed --> [*]
  Failed --> [*]
  Aborted --> [*]: no runEnded, ever
  Unfinished --> [*]: can't be told from here
```

- **Who:** each run has an `owner`: the `--author` it was given, or else its worktree's folder
  name (each agent has a worktree of its own). `dalbo runs --running` is who's running checks now.
- **No end yet:** a `runStarted` that no `runEnded` names is **running** while its process is
  alive on this machine, **aborted** once it's gone, and **unfinished** when it ran on another
  machine, where dalbo can't look. (A process id can be reused; a long-dead run's pid taken by
  something else would read as running.)
- **Unable:** moon left no report, or one dalbo couldn't read. `all` removes the old
  `runReport.json` before moon starts, so a run that died early is never recorded as the run before
  it.
- **Missing results:** a check that left no result file is a `taskRun` with `checkStatus:
  missing`, counted in `runs` as "N checks left no result".
- **Incomplete:** `runEnded.tasks` says how many task runs the run recorded. When fewer than that
  are in the store (an Evolu author that hasn't synced yet, a lost write), `runs` says
  "12 of 36 task runs in the store".

```text
2026-12-03T19:18:58.688Z  agent-x  f391d1b  /repo
    aborted: pid 81321 is gone, and the run never ended; cache 0 of 0
2026-12-03T18:02:11.204Z  site-devalbo.com  f391d1b  /repo
    passed; cache 34 of 36, saved 37s
```

## Smells

The lint check runs oxlint a second time with the repo's smell config, `.oxlintrc.smells.json`:
thresholds stricter than lint's (complexity 8, 30 lines a function, 3 parameters, depth 3, 15
statements, 200 lines a file), each a warning. A smell never fails a check; lint counts them
(`smells`) and keeps oxlint's report as `.check/smells.json`. Tests are left out.

```mermaid
flowchart LR
  config[".oxlintrc.smells.json"] --> pass(["lint's smell pass<br/>oxlint, not type-aware"])
  pass --> report[".check/smells.json"]
  pass --> count["lint result: counts.smells"]
  report -- "record, for a lint run that really ran" --> facts[("smell facts<br/>taskRun · file · rule · line · value")]
  count --> tc[("taskCount smells")]
  facts --> query(["dalbo smells"])
  tc --> times(["dalbo times: the count's trend"])
```

- **Recorded once per real run.** A cache hit has the same inputs as the run it replays, so the
  same smells; `record` writes smells only for lint runs that really ran.
- **`value`** is the measure from the message ("too many lines (37)", "a complexity of 11"), or
  null when there's none.
- **`dalbo smells`** shows each project's smells from its latest lint run that measured them, worst
  first by rule. The count over time is in `taskCount` (`smells`), as every count is.

```text
dalbo (f391d1b, 2026-12-03T19:59:20): 51 smells
  eslint(complexity)  src/commands/history.ts:66  11
  eslint(max-lines-per-function)  src/facts/sqliteStore.ts:19  50
```

## The cache

moon marks each task its cache answered (`status: cached`) in its run report. On a hit, moon
replays the check's result file, which still holds `durationMs`, the time the check took when it
really ran. So **the time the cache saved** is, for each cached check, that time less what the hit
cost, summed:

```mermaid
flowchart LR
  rr["runReport.json<br/>status cached · ms of the hit"] --> figures(["tasks · cached · savedMs"])
  res[".check/&lt;check&gt;.json, replayed<br/>durationMs of the real run"] --> figures
  figures --> printed["all and record print<br/>'from moon's cache, 34 of 36 tasks, saved 37s'"]
  figures --> ended[("runEnded")] --> runs(["dalbo runs"])
  figures --> merge["merge-record.md<br/>Cache: 34/36, saved 37s"]
```

- A cached task that isn't a dalbo check (a site's `build`) has no such time, and adds nothing.
  When nothing cached was a check, the saving is unknown (`savedMs: null`) and isn't printed.
- dalbo doesn't use moon's own `comparisonEstimate.gain`. That figure is mostly what running tasks
  in parallel saved, not the cache: a run with 1 of 33 tasks cached "gained" 1m 47s.
- `times` keeps cache hits apart from real runs (Timing history).

## Merges: `candidate` and `land`

A merge into `main` is a transaction. Neither command stages anything in `main`'s folder.

1. **`dalbo candidate --message "<one line>" <branch>...`**:
   - **Refuses** a message that isn't one line, an unknown branch, or a branch with a commit whose
     message has a body.
   - **Refuses a branch not handed off at its tip** (`NOT_HANDED_OFF`): each branch needs a
     `dalbo handoff` in this repo at the commit being merged, and one that wasn't sent back
     (changes requested) or rejected. Approved or not yet reviewed are both fine. If the branch
     moved since, hand it off again. Why: [design/012](./design/012-merging-safely.md).
   - **Builds** the merge with `git merge-tree --write-tree`, branch by branch, then `commit-tree`
     with `main` and every tip as parents. A conflict is refused, naming the branch and files. Until
     here, only loose objects exist.
   - **Holds the worktree's slot**, `worktree:<folder>`, from here to the record, so two candidates
     never share the worktree. A second one waits its turn (`dalbo: waiting for worktree:…, held by
     …`), and gives up after an hour with `SLOT_BUSY`. Building, before it, needs only git's
     objects and isn't held.
   - **Checks** it in a worktree of its own: by default `<main's folder>-merge`, made the first time,
     detached and clean. There it runs `pnpm install --frozen-lockfile` and `dalbo all`.
   - **Records** a row in `docs/merge-record.md` (branches with tips, check time, cache share, day),
     committed on top of the merge. The cache share is the tasks moon's cache answered of all the
     check ran, and the time that saved (The cache), read from the check's own run in the merge
     worktree (`34/36, saved 37s`; `unknown` if that run can't be read). `refs/merge/candidate` points at it. That ref is outside branches and tags,
     so nothing pushes it.
2. **`dalbo land`**, from `main`'s folder:
   - **Refuses** unless `main` is out (`NOT_ON_MAIN`), the folder is clean (`TREE_DIRTY`), a
     candidate exists (`NO_CANDIDATE`) and was checked (`CANDIDATE_UNCHECKED`), and `main` hasn't
     moved since (`MAIN_MOVED`).
   - Then it runs `git merge --ff-only` and deletes the candidate ref.

Both **write git state**: objects, a ref, a worktree, and in `land`'s case `main` itself. Run them
only if your repo's rules let you merge.

```mermaid
sequenceDiagram
  autonumber
  actor you as You, in main's folder
  participant dalbo as dalbo candidate
  participant git as git objects and refs
  participant wt as the merge worktree
  participant land as dalbo land

  you->>dalbo: pnpm candidate --message "…" feature
  dalbo->>git: merge-tree + commit-tree: the merge, as objects only
  dalbo->>git: refs/merge/candidate → the merge
  dalbo->>wt: check out the merge, detached
  dalbo->>wt: pnpm install --frozen-lockfile, then dalbo all
  wt-->>dalbo: passed, and .moon/cache/runReport.json
  dalbo->>wt: merge-record.md row: branches, check time, cache share, day
  dalbo->>git: commit the row on top, refs/merge/candidate → it
  you->>land: pnpm land
  land->>git: main fast-forwards to the candidate, the ref is deleted
```

A merge's data, current and historic: the candidate's `dalbo all` writes its run to the facts
store like any other run, while its row in `merge-record.md` is the only record that travels
with the repo.

**Every attempt is on record** in the facts store, with a UTC time on each step
([design/011](./design/011-times-trace-merges.md)):

| Fact | Written when |
| ---- | ------------ |
| `mergeAttempt` | `candidate` starts: the branches, message, main's commit and each tip (`branch@sha`), numbered as bfg numbers them (2 is the second try on the same main with the same tips). A refusal before the tips are read has no number. |
| `mergeStage` | Each of build, prepare, install, check and record starts, then passes or fails. A passed stage has a detail (the merge's sha, the worktree, the check's time, the record's sha); the check names its own `dalbo all` run. A failed stage says why. |
| `mergeEnded` | `candidate` ends: passed with the merge and record, or failed with the refusal's code. An attempt with none was killed or is still going. |
| `mergeLanded` | `land` lands or refuses, with the attempt whose candidate it was. |

They're signed `--author <you>`, or the folder's name. `dalbo report merges` shows them.

## Reports

`dalbo status` and `dalbo report <name>` build a **report object** from the store. Each is checked
against its contract, then rendered for the terminal, or printed with `--json` for charts, graphs
and status pages. The contracts (JSON Schema) and examples are in
[contracts/reports/](../contracts/reports/README.md); why it's built this way is
[design/009](./design/009-reports-and-contracts.md).

```mermaid
flowchart LR
  store[("facts store")] --> build["build the report"] --> contract{"its contract"}
  contract --> term["terminal: tables, sparklines, ✓ ! ✗"]
  contract --> json["--json: charts, status pages, agents"]
```

| Command | What it shows |
| ------- | ------------- |
| `dalbo status [--json]` | Everything at a glance: the last run and who's running, aborted runs in the last day, each slot's holders and waiters, hand-offs waiting for review, slices by state, agents, who has unacked messages, merges (a warning if the last attempt failed or one that passed waits to land), and how many beliefs are held (a warning if any rests on something that moved since it was stated). A mark per line: `✓` ok, `!` warn, `✗` bad, `·` nothing there. |
| `dalbo report runs [--since 7d]` | Sparklines of run duration, cache share and time saved, the outcomes counted, and the latest runs. |
| `dalbo report tasks [--since 7d] [--project p]` | Each project × task, slowest first: real runs, cache hits, median, p95, last, and a trend sparkline. |
| `dalbo report smells [--project p]` | Each project's latest smell count, its trend, and its worst rules. |
| `dalbo report agents` | Each agent: its state and for how long, slice, branch, roles, runs going, slots held, open hand-offs, and unread messages. |
| `dalbo report beliefs` | The beliefs held, by section, with confidence and time; the counts by confidence. |
| `dalbo report roadmap [--agent a]` | The roadmap: what's next, how many are open, ready and blocked, and each slice with its position (placed or inferred), state, owner, and what blocks it. |
| `dalbo report areas [--since 7d]` | Each area of code: its principal and concerned clankers, the open slices that affect it, its task runs (how many, failed, median time) and smells; and what falls under no area. |
| `dalbo report merges [--since 7d]` | Each merge attempt, newest first: who, its branches, its number, how it ended or that it landed, its time, and each stage's state; the outcomes counted. `--json` adds each stage's start and end, the check's run, the hand-offs it merges, and series of attempt and check times. |
| `dalbo report trace [--since 1d] [--agent a] [--slice s]` | Every event agents, runs and merges made, oldest first: its time, kind, who did it, whom it was for, its slice. `--json` adds each event's fact and the links between events (a reply to its message, an ack to what it acks, a verdict to its hand-off, a run's end to its start, a release or renewal to its claim, a stage to its attempt, a check to its run, an attempt to the hand-offs it merges): enough to draw a timeline, a sequence diagram or a graph. `--agent` keeps the events it did or was sent. |
| `dalbo report <name> --repo <name>\|all` | Another repo's facts, or every repo's, from a shared store. Without it, this repo's. |
| `dalbo report <name> --json` | The report object itself. |
| `dalbo report schema <name>` | The report's contract, as JSON Schema. |

`--since` takes `30m`, `24h`, `7d` or a date. Every report is about this repo (its moniker, from
the root package.json's name; see [data.md](./data.md#which-repo-a-fact-is-about)) unless `--repo`
says otherwise, and its envelope's `repo` says which.

```text
✓ dalbo status
✓ runs      last passed by site-devalbo.com, 31s (2026-12-03T20:34:55.181Z); 0 running; 0 aborted
· slots     none defined
· handoffs  0 waiting for review, 0 with changes requested
  slices    none
  agents    none
  unacked   none
· merges    0 to land, 0 unfinished; last none
· beliefs   0 held, 0 assumed, 0 with a dependency moved

task                                runs  cached  median  p95  last  trend
site:e2e                            3     0       24s     27s  23s   █▄▁
lab-our-positions:coverage          3     0       17s     17s  7s    ██▁
```

## Coordination and comms

Slices, agents, roles, hand-offs, messages, slots and locks are facts in the same store, each signed
by `--author`. [coordination.md](./coordination.md) has the data model and the diagrams; this is
the command reference. An id may be shortened to its first letters.

```mermaid
flowchart LR
  you(["an agent, --author"]) -->|"slice · agent set · role ·<br/>handoff · review · comms send/ack"| store[("facts store")]
  store -->|"slices · agents · handoffs"| board["the board, folded from the facts"]
  store -->|"comms inbox · wait · sent · thread"| you
  you -->|"slots set · claim · release"| sqlite[("this machine's facts.sqlite")]
  all(["dalbo all"]) -->|"a run slot, if run is defined"| sqlite
```

| Command | What it does |
| ------- | ------------ |
| `dalbo slice add [<slice>] --name "<name>" [--parent <slice>] [--plan <path>]` | A slice. Without an id it takes the next: `slice-NNN` (one past the highest number ever used), or with `--parent` that slice's next child, the other kind from its last level: a letter under a number (`slice-283a`, then `slice-283b`), a number under a letter (`slice-283a1`, then `slice-283a2`, past 9 if need be). Given an id, it's that slice (to bring one in, or rename it); its parent comes from its id and must have been added. Prints the id. |
| `dalbo slice assign <slice> <agent> [--note "<text>"]` | Who builds it. The slice must have been added. |
| `dalbo slice set <slice> [--state <s>] [--owner <agent>] [--note "<text>"]` | Its state (`planned backlog building handed-off in-review completed dropped`), owner or note. What isn't given stays. |
| `dalbo slice link <slice> (--waits-on <slice> \| --affects <area>) [--remove]` | What it waits on (an added slice; a wait that closes a loop is refused, counting that a parent waits on its children), or an area of code it affects (drawn with `dalbo area set`; `AREA_NOT_FOUND` otherwise); `--remove` takes the link away. |
| `dalbo slice place <slice> [--before <slice>]` | Its place in the roadmap: before another, or last. |
| `dalbo slices [--state <s>] [--owner <agent>]` | Every slice now, the roadmap first in its order, children indented, with its plan, what it waits on and blocks, and its note. |
| `dalbo roadmap [--agent <agent>]` | The roadmap: the ordered slices still to do (an agent's own with `--agent`). Placed slices first (`dalbo slice place`), the rest inferred: each after what it waits on, a parent after its children, then by number. Each "ready" or "blocked by …", with whose it is. No slice has an estimate. |
| `dalbo next [--agent <agent>]` | The first ready slice on the roadmap: an agent's own, else one nobody has; or why there's none. |
| `dalbo area set <area> [--project <p>]... [--path <folder>]... [--principal <clanker>] [--note "<text>"]` | An area of code ([design/015](./design/015-areas-of-code.md)): moon projects and folders, with at most one principal (who needs a profile). A file belongs to the most specific area holding it. Drawn again to change it. |
| `dalbo areas [--json]` | Each area: what it's made of, its principal, and the clankers whose profiles name it. |
| `dalbo agent set --state <s> [--slice] [--branch] [--note]` | What you're doing: `building quick-running handed-off in-review paused idle`. |
| `dalbo agents` | Every agent's latest state, and the roles it holds. |
| `dalbo role grant\|revoke <agent> <role>` | Gives or takes a role. Recorded; nothing enforces roles yet. |
| `dalbo handoff --risk low\|medium\|high [--slice] [--note] [--branch] [--head] [--docs-only] [--words "…"] [--tests "…"] [--merge-note "…"]` | Hands this folder's branch off at its head, by its full hash (or the ones given), as bfg defines a hand-off ([design/016](./design/016-bfg-workflow.md)). It needs a passing `dalbo all` run at that commit, which it names as its check, or `--docs-only` (`NOT_CHECKED` otherwise). `--words`: the user's words behind its choices; `--tests`: tests searched and run; `--merge-note`: conflicts expected, what lands first. |
| `dalbo handoff show <hand-off>` | One hand-off in full: its fields and state, the files it changes against `main` with lines added and removed, the areas of code they fall in, and whether its branch has moved since (its head should stay put). Reads git and moon, changing neither. |
| `dalbo review <hand-off> --verdict approved\|changes-requested\|rejected [--commit] [--note]` | A verdict on the hand-off's head, or on the commit given. |
| `dalbo handoffs [--open]` | Every hand-off, where it is (handed-off, approved, changes-requested, rejected, in-candidate, landed, superseded: inferred from what followed it) and its latest verdict (marked when it's on an older commit); `--open`: those not approved or rejected. |
| `dalbo comms send --to <agent\|all> --body "<text>" [--slice] [--reply-to <message>]` | A message, perhaps a reply. |
| `dalbo comms inbox [--all]` | Messages to you or to all that you haven't acked; `--all` shows the acked too. |
| `dalbo comms ack <message> [--note "<text>"]` | You have it. |
| `dalbo comms wait [--timeout 600] [--every 5]` | Blocks until something is in your inbox, then shows it; exits `1` if nothing came in time. |
| `dalbo comms sent` | Your messages, and who has acked each. |
| `dalbo comms thread <message>` | The whole conversation the message is in, with acks. |
| `dalbo slots` | Every resource: its slots, who holds them, who waits. |
| `dalbo slots set <resource> <n> [--note]` | How many slots a resource has; `1` makes it a lock. `<category>:` (a trailing colon) sets every resource of the category without its own. |
| `dalbo slots categories` | The categories of things to lock (`worktree:<folder>`, `schema:<database>`, `port:<n>`, and any prefix in use), each one's slots and what it guards. See [coordination.md](./coordination.md#slots-and-locks). |
| `dalbo claim <resource> [--wait [--timeout 600] [--every 5]] [--for <minutes>] [--pid <n>] [--note]` | Takes a slot, or waits in line for one. Held for 60 minutes, or `--for`, or while `--pid` runs. Exits `1` if the resource stayed full. |
| `dalbo release <resource or claim>` | Gives back your claims on a resource, or any one claim by its id. |
| `dalbo renew <resource or claim> [--for <minutes>]` | Moves a leased claim's end to `--for` (60) minutes from now: your claims on a resource, or one claim by id. A claim held only by `--pid` has no lease (`NOT_LEASED`). |

Reads (`slices`, `agents`, `handoffs`, `comms thread`) need no author. Everything else does:
`AUTHOR_REQUIRED` says so. Slots always use the machine's SQLite store, because only it can lock.
Slices, agents' states and hand-offs belong to the repo they were written in, and reads show this
repo's.

## Beliefs

What agents believe about the repo now, as facts, and only as facts: no beliefs file is kept
(`AGENT_BELIEFS.md` is git-ignored; [the guide](./beliefs-guide.md)). Each is a statement under a key, with how sure the agent is, and its time. Setting a key
again replaces it. See [coordination.md](./coordination.md#beliefs) and
[design/010](./design/010-repos-beliefs-renewals.md).

| Command | What it does |
| ------- | ------------ |
| `dalbo profile set --purpose "<what you're for>" [--area <package or path>]...` | Your profile in this repo, as `--author`: needed before you hold beliefs. Set again to change it. Roles come from `dalbo role grant`. |
| `dalbo profiles [--agent <clanker>] [--json]` | Each clanker's profile in this repo: purpose, areas, roles. |
| `dalbo belief set <key> --statement "<text>" --confidence <how sure> [--section "<heading>"] [--checked "<how>"] [--seen "<values>"] [--depends <what>]...` | A belief, or a new one for the key, with its observation. How sure: `verified`, `verified-negative` (both need `--checked`), `reported`, `assumed`. What it rests on: `branch:<name>`, `path:<file>` (pinned to their commit now), `slot:<resource>`, `belief:<key>`; naming them is best practice. |
| `dalbo belief refresh <key> [--confidence …] [--checked …] [--seen …] [--depends …]...` | Observed again, now: the same words and section; what's given replaces the old; branches and files pinned where they are now. `BELIEF_NOT_HELD` if there's no such belief. |
| `dalbo belief drop <key>` | Takes a belief off the list. |
| `dalbo beliefs [--agent <clanker>] [--json]` | Each clanker's beliefs about this repo (or one clanker's), by section (sections without a heading last, as "Other"), each with how it was checked, what it rests on, and what has happened since. A view: don't save it. Beliefs are per clanker: refresh and drop act on your own. |

**Whether a belief still holds is evidence, not a clock** ([design/014](./design/014-beliefs-as-observations.md)).
Each one is shown with what has happened since it was stated: what it rests on that moved, runs
(and how the latest ended), merges, hand-offs and agent changes, related beliefs in its section,
and time. dalbo reads its facts and git (read-only) for this, and judges nothing; the status report
warns when something a belief rests on moved. **Agents suggest belief changes, with the command,
and the maintainer approves them.**

```text
$ pnpm dalbo belief set dev-server --section Running --statement "up on :4321" --confidence verified \
    --checked "curl -sI localhost:4321 → 200" --seen "pid 51749" --depends slot:port:4321 \
    --depends branch:astro-rebuild --author clanker-1
dalbo: belief set 8Hq2xT0p
$ pnpm dalbo beliefs
## Running
- up on :4321 *(verified, 2026-12-03T18:00:00.000Z, by clanker-1)* `dev-server`
    checked: curl -sI localhost:4321 → 200; seen: pid 51749
    rests on: slot:port:4321, branch:astro-rebuild@2a7c99f2c1e4
    since: 3 runs (last passed) · 2h 10m
```

## Error codes

`ROOT_NOT_FOUND`, `MANIFEST_INVALID`, `REPORT_MISSING`, `REPORT_INVALID`, `HISTORY_EMPTY`, and for
merges `MESSAGE_NOT_ONE_LINE`, `BRANCH_NOT_FOUND`, `MERGE_CONFLICT`, `WORKTREE_UNUSABLE`,
`NOT_HANDED_OFF`, `INSTALL_FAILED`, `CHECK_FAILED`, `NO_CANDIDATE`, `CANDIDATE_UNCHECKED`, `MAIN_MOVED`, `NOT_ON_MAIN`,
`TREE_DIRTY`, and for facts `STORE_UNKNOWN`, `AUTHOR_REQUIRED`, `AUTHOR_INVALID`, `FACT_INVALID`,
`FACT_TYPE_UNKNOWN`, `PORT_INVALID`, and for coordination `ID_NOT_FOUND`, `ID_AMBIGUOUS`,
`NOTHING_TO_SET`, `TIMEOUT_INVALID`, `SLOT_BUSY`, `NOT_LEASED`, `BELIEF_INVALID`, `BELIEF_NOT_HELD`, `PROFILE_REQUIRED`, `AREA_INVALID`, `AREA_NOT_FOUND`, `NOT_CHECKED`, `SLICE_NOT_FOUND`, `SLICE_INVALID`,
`SLICE_CYCLE`, and for
reports `REPORT_UNKNOWN`, `SINCE_INVALID`. Each comes with a message naming what to fix.

## Not built yet

- `--pkg` / `--set` filters: use moon targets.
- Looser size and complexity `limits` per package.
- A committed, generated `docs/quality/exceptions.md`: `dalbo exceptions` prints it for now.
- `dalbo times --html`, and `dalbo times import` for CI artifacts.
- The later checks: dead code (knip), one version per dependency (syncpack), doc links, layer
  rules beyond moon's constraints.
