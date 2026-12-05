# 008: Agent skills that answer "how long will this take?"

**Status:** Part built: `dalbo skills install` and the `dalbo-init` skill (2026-12-03); `dalbo estimate` and its skills proposed · **Date:** 2026-12-03 · **Code:** `src/commands/skills.ts`,
`skills/dalbo-init/SKILL.md` (planned: `src/commands/estimate.ts`, more `skills/dalbo-*/`) ·
**Builds on:** 001, 002, 003, 007

## Problem

Agents keep asking, or guessing, how long a check run will take:

- "Should I start `pnpm check` now, or batch more changes first?"
- "c7's run has been going for six minutes: stuck, or normal?"
- "If I queue for the run slot, when will mine start, and when will it finish?"
- "Which task is the slow one, and does `--force` cost me ten minutes?"

The data to answer these is already in the store:

- each run's start and end (wall-clock);
- each task's own time, with cache hits apart (`taskRun.ms`, `realMs`, `cached`);
- the cache share and the time it saved (`runEnded`);
- who holds the run slot and who waits (007).

What's missing is a **command that turns that data into an estimate**, and **skills that teach
agents to ask it** rather than read raw history.

## Proposal

### 1. `dalbo estimate`: an estimate with its spread, from history

```sh
dalbo estimate [--force] [--targets ":lint :coverage"] [--json]
dalbo estimate --run <id>    # a run going now: how far along, and when it should end
```

It answers with a **median and a p90**, never a single number. It says what the estimate stood on,
and which part is uncertain.

```mermaid
flowchart TB
  subgraph history["from the store (001, 002)"]
    runs["complete runs:<br/>runEnded.at − runStarted.at"]
    tasks["taskRun: real runs (not cached) per project × task"]
    cache["runEnded: cached / tasks"]
  end
  subgraph now["now"]
    changed["what changed since each task's last cached run<br/>(moon's affected tasks)"]
    slot["the run slot: holders and waiters (007)"]
    live["runs going now: elapsed so far"]
  end
  tasks --> miss["tasks expected to miss the cache"]
  changed --> miss
  runs --> wall["wall-clock for a run like this one<br/>(similar misses · forced or not)"]
  miss --> wall
  cache --> wall
  slot --> queue["wait for a slot =<br/>holders' expected remaining time,<br/>+ each waiter ahead's whole run"]
  live --> queue
  wall --> out["estimate:<br/>start in ~q · run ~m (p90 p)<br/>slowest: site:e2e ~23s<br/>based on n runs"]
  queue --> out
```

- **The whole run** comes from past **wall-clock** times of complete runs, not from summing task
  times, since moon runs tasks in parallel. Runs are matched by `--force` and by how many tasks
  missed the cache.
- **Which tasks will miss the cache** comes from moon's affected-task query (what changed since
  `main`, or since the last run). If that can't be asked, it falls back to the last run's cache
  share, and says so.
- **The queue** is the run slot's holders' expected remaining time (their median less their elapsed
  time), plus a whole run for each waiter ahead.
- **A run going now** (`--run`) gives its elapsed time against the median. Past the p90 it says
  "slower than 9 in 10 runs", which is the honest form of "stuck?".
- **Too little history** (fewer than five complete runs like this one) is said outright, with
  the range it has.

### 2. Two facts more, to make estimates good

```mermaid
erDiagram
  run_started ||--o| run_ended : "run"
  run_started ||--o| slot_wait : "run (proposed)"
  run_started ||--o| estimate : "run (proposed)"
  slot_wait {
    text run FK
    int waitedMs "time spent in line for the run slot"
  }
  estimate {
    text run FK
    int medianMs "what was predicted"
    int p90Ms
    int basedOn "complete runs it stood on"
  }
```

- **`slotWait`**: how long `dalbo all` waited for its slot, so queueing shows in history (007's
  question 4).
- **`estimate`**: what was predicted at a run's start, so a later `dalbo estimate --accuracy` can
  report how often the actual time fell inside the p90. An estimator that isn't measured drifts
  without anyone noticing.

### 3. Skills: teach agents to ask dalbo, not to guess

Claude Code skills **shipped with dalbo** (decided in review, 010): `skills/<name>/SKILL.md` in the
package, so every repo that uses dalbo (bfg too) gets the skills that match its version of dalbo. A
`dalbo skills install` links them into the repo's `.claude/skills/`. An agent loads one when a
question matches its description. Each skill is short: which command answers which question, how to
read the output, and what not to conclude.

```mermaid
flowchart LR
  q1["'how long will pnpm check take?'<br/>'when will my run start?'<br/>'is c7's run stuck?'"] --> s1["dalbo-run-time"]
  q2["'what's slow?' 'did the cache help?'<br/>'what smells most?'"] --> s2["dalbo-history"]
  q3["'what should I work on?'<br/>'any messages?' 'take the deploy lock'"] --> s3["dalbo-coordination"]
  s1 --> c1(["dalbo estimate · runs --running · slots"])
  s2 --> c2(["dalbo times · runs · smells"])
  s3 --> c3(["dalbo slices · comms · claim · release"])
```

| Skill | Answers | Commands it teaches | It tells the agent not to |
| ----- | ------- | ------------------- | ------------------------- |
| `dalbo-run-time` | How long a run will take, when a queued run starts, whether a running one is slow, what `--force` costs | `estimate`, `estimate --run`, `runs --running`, `slots` | quote a median without its p90, or call a run stuck before it's past its p90 |
| `dalbo-history` | Which task is slowest, whether the cache helped, how a package's smells trend | `times`, `runs`, `smells` | compare a cached run's time with a real one |
| `dalbo-coordination` | What's assigned to me, messages, hand-offs, taking and giving back locks | `slices`, `agents`, `comms`, `handoff`, `claim`, `release` | hold a lock without `--pid` or a lease that fits the job |

Each skill's `SKILL.md` has:

- frontmatter: `name`, and a `description` written as the questions it answers, so it's chosen for
  the right question;
- the commands, with `--json` where an agent will read the output;
- one worked example per question, real output included;
- the limits: too little history, another machine's runs, cache predictions.

### 4. `--json` everywhere an agent reads

Every read command (`estimate`, `runs`, `times`, `smells`, `slots`, `slices`, `comms inbox`) gets
`--json`, so a skill can tell an agent to parse rather than scrape text. The data is already
`CommandResult` data, so `--json` prints it as it is.

## How an agent would use it

```mermaid
sequenceDiagram
  participant Ag as an agent
  participant Sk as skill: dalbo-run-time
  participant D as dalbo
  participant S as store
  Ag->>Sk: "how long will pnpm check take if I start now?"
  Sk-->>Ag: run: dalbo estimate --json
  Ag->>D: dalbo estimate --json
  D->>S: complete runs · task runs · run slot
  D->>D: moon: affected tasks since the last run
  D-->>Ag: start in ~0s · run ~1m 40s (p90 2m 30s) · e2e and coverage miss the cache · based on 23 runs
  Ag-->>Ag: "about 2 minutes, up to 2½. Starting now."
```

## Alternatives considered

- **Agents read `dalbo times` and work it out.** That's what happens today. Each agent does it
  differently, and they sum task times, which overstates a parallel run by several times.
- **A fixed figure in the docs** ("a full run takes about 2 minutes") goes stale with every new
  package and every cache change.
- **Only skills, no `estimate` command.** The arithmetic (wall-clock matching, the queue, the p90)
  belongs in tested code, not in prose an agent re-derives.

## Plan

```mermaid
flowchart LR
  a["1. --json on read commands"] --> b["2. dalbo estimate<br/>(history only)"]
  b --> c["3. dalbo-run-time skill"]
  b --> d["4. affected-task cache prediction"]
  b --> e["5. slotWait + estimate facts,<br/>estimate --accuracy"]
  c --> f["6. dalbo-history and<br/>dalbo-coordination skills"]
```

1 to 3 make it useful. 4 and 5 make it accurate, and show how accurate. 6 is docs work once the
commands settle.

## Questions for the reviewer

1. ~~**Where do skills live?**~~ **Decided: shipped with dalbo** (010), in the package's `skills/`,
   linked into each repo's `.claude/skills/` by `dalbo skills install`.
2. **Median and p90 enough**, or also a "best case if everything's cached"?
3. **Predict cache misses with moon's affected tasks** (accurate, but a moon call per estimate), or
   with the last run's share (instant, rougher)?
4. **Should `dalbo all` print its own estimate when it starts** ("about 1m 40s, up to 2m 30s"),
   so people see it too, not only agents?
