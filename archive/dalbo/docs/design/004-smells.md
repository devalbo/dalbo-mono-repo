# 004: Code smells from a second, warn-only oxlint pass

**Status:** For review · **Date:** 2026-12-03 · **Code:** `src/checks/lint.ts`,
`src/commands/smells.ts`, `.oxlintrc.smells.json` · **User docs:** [usage.md, "Smells"](../usage.md#smells)

## Problem

Lint's limits (300 lines a file, 50 a function) are where code must stop. A smell is earlier: the
place it's getting hard to read. Smells should be counted and tracked over time without failing
anyone's check.

## Decision

- **The lint check runs oxlint twice.** The first pass is the real one, type-aware, with the repo's
  `.oxlintrc.json`, and it can fail. The second uses the root `.oxlintrc.smells.json`: every category
  off, and only these rules, each a warning at a stricter threshold:

  | Rule | Threshold |
  | ---- | --------- |
  | complexity | 8 |
  | max-depth | 3 |
  | max-lines (a file) | 200 |
  | max-lines-per-function | 30 |
  | max-nested-callbacks | 3 |
  | max-params | 3 |
  | max-statements | 15 |

- **Tests and generated code are left out** (`tests`, `e2e`, `*.test.ts`, `dist`, `legacy` and so
  on). A test that reads top to bottom is long on purpose.
- **The smell pass never fails the check.** It writes `.check/smells.json` and a `smells` count.
- **`dalbo record` writes a `smell` fact** for each one, with its file, rule, line, column, and the
  measure parsed from the message (`37` lines). It does this **only for lint runs that weren't
  cached**, since a cache hit replays a run already recorded.
- **`dalbo smells`** shows each project's latest measured lint run, worst first.

## From source to facts

```mermaid
flowchart LR
  src["a package's source"] --> p1["pass 1: oxlint --type-aware<br/>-c .oxlintrc.json"]
  src --> p2["pass 2: oxlint<br/>-c .oxlintrc.smells.json<br/>(warn only)"]
  p1 --> r1[".check/oxlint.json"]
  p1 --> verdict["pass or fail<br/>(errors, warnings)"]
  p2 --> r2[".check/smells.json"]
  p2 --> cnt["counts.smells"]
  verdict --> res[".check/lint.json"]
  cnt --> res
  res --> rec(["dalbo record"])
  r2 --> rec
  rec --> q{"lint run cached?"}
  q -->|"yes: already recorded"| none["no smell facts"]
  q -->|no| facts["one smell fact per finding<br/>+ taskCount smells"]
  facts --> show(["dalbo smells:<br/>latest measured run per project"])
```

```mermaid
erDiagram
  task_run ||--o{ smell : "taskRun"
  task_run ||--o{ task_count : "taskRun"
  smell {
    text file "relative to the package"
    text rule "eslint(complexity), …"
    int line "null"
    int column "null"
    int value "parsed from the message; null"
    text message
  }
  task_count {
    text counter "smells"
    real value
  }
```

## Why, and what was rejected

- **A separate `smells` check** would be its own moon task with its own cache, but it would parse
  every file again on a second process. Running it inside lint shares lint's inputs and cache.
- **Raising lint's limits to warnings** would blur "must fix" with "worth a look".
- **A dedicated tool** (a complexity reporter) would be another dependency for what oxlint already
  measures.

## Costs and limits

- **The measure is parsed from oxlint's message text** (`/\((\d+)\)|\bof (\d+)\b/`). If oxlint
  rewords a message, `value` becomes null; the smell is still recorded.
- **The thresholds are a first guess.** Today: dalbo has 51 smells, lab-our-positions 27.
- **The pass isn't type-aware,** which keeps it quick. None of these rules needs types.

## Questions for the reviewer

1. **Are the thresholds right?** The likely change is complexity 8 → 10, as most guides use.
2. **Should smells ratchet** (Phase 2's approvals), so a package's count may not grow, or stay
   advisory?
