# dAlbo

Typed `dalbo`. It was `slik`, and `dbfc` before that; see [Its names](#its-names).

One command that runs every quality check in this pnpm monorepo through moon, judges the run, and
keeps what happened as facts: every run, task time, cache hit and code smell. Agents also
coordinate through it: slices, hand-offs, messages with acks, and slots and locks on the machine.

```sh
pnpm check                          # every check in every package, then the verdict
pnpm dalbo runs                      # every run: who, how it ended, or that it never did
pnpm dalbo roadmap                   # the ordered slices still to do; pnpm dalbo next for the first ready one
pnpm dalbo comms inbox --author me   # messages waiting for you
pnpm dalbo slots                     # who holds which slot or lock
pnpm dalbo beliefs                   # what agents believe about this repo now
pnpm dalbo status                    # everything at a glance
pnpm dalbo report tasks --since 7d   # slowest tasks, with trends; --json for charts
```

## How it's built

Four layers, each depending only on the ones below it. Everything outside dalbo (processes, files,
git, the clock, the stores) comes in through `Context`'s ports, so every command runs in unit
tests against fakes.

```mermaid
flowchart TB
  bin["bin/dalbo.ts"] --> cli
  subgraph cli["src/cli: parse arguments, render, exit codes"]
    main["main.ts<br/>run · all · record · runs · smells · times ·<br/>verdict · candidate · land · facts · relay"]
    reportCli["report.ts<br/>status · report"]
    coordCli["coord.ts<br/>slice · agent · role · handoff · review ·<br/>comms · slots · claim · release"]
    render["render.ts · renderCoord.ts"]
    args["args.ts"]
  end
  subgraph commands["src/commands: one function per command, returning CommandResult"]
    runCmds["all · runs · history · lastRun · verdict ·<br/>times · smells · runCheck · exceptions · hooks"]
    coordCmds["coord · slices · team · comms ·<br/>slots · slotView · runSlot"]
    merge["merge/ candidate · land · record"]
  end
  subgraph lower["what commands stand on"]
    checks["src/checks<br/>typecheck · lint · coverage ·<br/>css · e2e · format"]
    reports["src/reports<br/>contracts · builders"]
    facts["src/facts<br/>schemas · tables · migrations ·<br/>SQLite · Evolu · relay"]
    schemas["src/schemas<br/>policy · result · history ·<br/>tool reports (Zod)"]
  end
  ports["src/adapters/ports.ts: Context<br/>processes · files · git · facts · now · sleep · env · print"]
  node["src/adapters: node · git · facts<br/>(the real ones)"]
  fakes["tests/helpers: fakeContext · fakeRepo ·<br/>fakeFacts (the test ones)"]
  cli --> commands
  commands --> checks
  commands --> facts
  commands --> schemas
  commands --> reports
  checks --> schemas
  commands --> ports
  checks --> ports
  node -. implements .-> ports
  fakes -. implements .-> ports
```

### Source layout

```mermaid
flowchart LR
  root["packages/dalbo/"] --> bin["bin/dalbo.ts"]
  root --> src["src/"]
  root --> tests["tests/"]
  root --> docs["docs/"]
  root --> dz["drizzle.config.ts"]
  src --> a["adapters/<br/>ports · node · git · facts"]
  src --> c["checks/<br/>one file per check · registry · tools"]
  src --> cl["cli/<br/>main · coord · sliceCli · slotCli · beliefs · report · args (Optique) · render…"]
  src --> cm["commands/<br/>one file per command · merge/"]
  src --> f["facts/<br/>schema · coordSchema · slotSchema<br/>tables · coordTables · slotTables · columns<br/>sqliteStore · evoluStore · evoluTables · evoluWrites<br/>store · relay · waitFor · migrations/"]
  src --> sc["schemas/<br/>Zod for every file dalbo reads"]
  src --> rp["reports/<br/>schema (contracts) · facts · status · history · team · trace · merges"]
  tests --> u["unit/<br/>mirrors src/"]
  tests --> h["helpers/<br/>fakes · contract suite · fixtures of facts"]
  tests --> fx["fixtures/<br/>a must-fail package per check"]
  docs --> d1["usage · data · coordination ·<br/>intent · roadmap · …"]
  docs --> d2["design/<br/>001–010"]
  root --> ct["contracts/reports/<br/>&lt;name&gt;.v1.schema.json · examples/"]
```

### What it keeps on the machine

Outside the repo, shared by every clone and worktree of it, and keyed by the repo's first commit:

```mermaid
flowchart LR
  home["~/.local/share/"] --> hist["dalbo-history/&lt;repo&gt;/<br/>tasks.jsonl<br/><i>timing history, appended</i>"]
  home --> store["dalbo/&lt;repo&gt;/"]
  store --> sqlite["facts.sqlite (+ -wal, -shm)<br/><i>the default store; every slot and lock</i>"]
  store --> evolu["evolu/<br/>authors/&lt;author&gt;.secret<br/>group.secret<br/>dalbo-&lt;author&gt;.db"]
  store --> relay["relay/relay.db<br/><i>what dalbo relay passes on</i>"]
  repo["in each package"] --> check[".check/*.json<br/><i>each check's result and the tool's report</i>"]
  repo2["in the repo"] --> moon[".moon/cache/runReport.json<br/><i>moon's last run</i>"]
  repo2 --> mr["docs/merge-record.md<br/><i>one row per merge</i>"]
```

## Where to read

| You want | Read |
| -------- | ---- |
| **To use it**: commands, what it writes, a package's policy, merges | [docs/](./docs/README.md), starting with [usage.md](./docs/usage.md) |
| **Its data**: every record, current and historic, in diagrams | [docs/data.md](./docs/data.md) |
| **How agents coordinate**: slices, comms, slots and locks | [docs/coordination.md](./docs/coordination.md) |
| **Report objects for charts and status pages**: contracts and examples | [contracts/reports/](./contracts/reports/README.md) |
| **To review the design**: why each piece is the way it is, and the open questions | [docs/design/](./docs/design/README.md) |
| **Why it exists**, and the rules it holds itself to | [docs/intent.md](./docs/intent.md) |
| **To add a check** | [docs/adding-a-check.md](./docs/adding-a-check.md) |
| **What's next** | [docs/roadmap.md](./docs/roadmap.md) |
| **The original design record** (moon spike, goals) | [docs/design/000-origins.md](docs/design/000-origins.md) |

## Design docs for review

| # | Decision |
| - | -------- |
| [001](./docs/design/001-facts-store.md) | History is append-only facts with content ids, behind one store contract (SQLite or Evolu). |
| [002](./docs/design/002-runs-and-missing-data.md) | Runs are bracketed by start and end facts, so aborted runs and lost data show. |
| [003](./docs/design/003-cache-figures.md) | The cache's saving comes from each check's own time, not moon's estimate. |
| [004](./docs/design/004-smells.md) | Smells come from a second, warn-only oxlint pass, recorded per lint run. |
| [005](./docs/design/005-coordination.md) | Slices, agents, roles and hand-offs are signed facts, folded on read. |
| [006](./docs/design/006-comms.md) | Agents message through the store, with acks and a polling wait. |
| [007](./docs/design/007-slots-and-locks.md) | Slots and locks are claimed in one exclusive SQLite transaction. |
| [008](./docs/design/008-agent-skills.md) | Proposed: `dalbo estimate` and agent skills that answer "how long will this run take?". |
| [009](./docs/design/009-reports-and-contracts.md) | Reports are contracted objects: rendered for the terminal, or JSON for charts and status pages. |
| [010](./docs/design/010-repos-beliefs-renewals.md) | The first review's answers: facts name their repo; beliefs and lease renewals are facts; one migration. |
| [011](./docs/design/011-times-trace-merges.md) | A UTC time on every event; a trace report to graph from; the merge check's attempts, stages and landings as facts. |
| [012](./docs/design/012-merging-safely.md) | Only what was handed off is merged; a merge slot would guard the merge worktree; what a hand-off should carry. |
| [013](./docs/design/013-slices-as-bfg-has-them.md) | Slices as bfg has them: ids and sub-ids, dependencies, assignment and backlogs; no estimates. |
| [014](./docs/design/014-beliefs-as-observations.md) | Beliefs record their observation, and show what's happened since instead of aging by the clock. |
| [015](./docs/design/015-areas-of-code.md) | Areas of code: named parts of the repo, each with one principal clanker; runs, smells and slices by area. |

Each design doc ends with **questions for the reviewer**. The first review's answers, and the ones
still open, are collected in [docs/design/README.md](./docs/design/README.md#the-questions-most-worth-an-answer).

## Working on dalbo

```sh
pnpm exec moon run dalbo:coverage        # dalbo's unit tests, at 100% coverage (no test runs real git)
pnpm exec moon run dalbo:lint            # any one check on dalbo itself
pnpm --filter dalbo db:generate # a migration, after changing src/facts/*ables.ts
```

dalbo is held to the checks it runs: 100% coverage, type-aware lint, and a must-fail fixture for
every check (`tests/fixtures/`).

**Agent skills** live in `skills/<name>/SKILL.md` and ship with dalbo; `pnpm dalbo skills install`
links them into a repo's `.claude/skills/`. The first, `dalbo-init`, sets dalbo up in a repo.

**Two kinds of test.** `tests/unit/` drives every command through `runCli` with a fake context (no
real git, files or processes). `tests/integration/` runs the real binary, `node bin/dalbo.ts`, as a
child process, for what fakes can't show: exit codes, what reaches stdout and stderr, a reader that
goes away mid-output, and facts kept in a real SQLite store between runs. They use no git: each runs
in a temporary workspace with no repo, and `TEST_DALBO_STORE_DIR` names the store folder exactly, so
dalbo never asks git for the repo's first commit. Don't set it outside a test.

## Its names

Written **dAlbo**, typed `dalbo` everywhere it's typed or installed. It was born `dbfc` (devalbo's
brute-force checker) in devalbo's repo, became `slik` on 2026-12-03 (`dbfc` was awkward to type),
and `dalbo` on 2026-12-05 when it moved into this repo of its own
([design 019](docs/design/019-own-repo-npm-codemods.md)). Each rename kept the commands, facts and
reports as they were.

| dbfc | slik | dalbo |
| ---- | ---- | ----- |
| `packages/dbfc`, `bin/dbfc.ts` | `packages/slik`, `bin/slik.ts` | `packages/dalbo`, `bin/dalbo.ts` (this repo) |
| `~/.local/share/dbfc/` (the facts store) | `~/.local/share/slik/` | `~/.local/share/dalbo/` |
| `~/.local/share/dbfc-history/` (the timing history) | `~/.local/share/slik-history/` | `~/.local/share/dalbo-history/` |
| `DBFC_STORE_DIR`, `DBFC_HISTORY_DIR`, `DBFC_RELAY` | `SLIK_…` | `DALBO_STORE_DIR`, `DALBO_HISTORY_DIR`, `DALBO_RELAY` |
| — | the `slik-init` skill | the `dalbo-init` skill |

**A machine that ran slik** has its store under the old folders. Move them once, and the facts carry
on:

```sh
mv ~/.local/share/slik ~/.local/share/dalbo
mv ~/.local/share/slik-history ~/.local/share/dalbo-history
```

Facts written before a rename keep the name they recorded (a claim's note `dbfc all`, say). They're
history and aren't rewritten.
