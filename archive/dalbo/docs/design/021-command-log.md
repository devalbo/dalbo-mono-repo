# 021: Every command that can change state logs itself

**Status:** Proposed, for review · **Date:** 2026-12-05 · **Slice:** slice-013 · **Builds on:** 001,
005, 014

devalbo, 2026-12-05, asked "can dalbo/agent log these commands as a side effect of running them
(and record output in log as well)?" Then, on what to log: "only commands which could update state
(it's OK to skip reads)"; on its size: "let's not cap right now"; and on its order: before slice-011
(every write says what it recorded) and slice-000 (suggestions and questions as facts).

## The gap

dalbo keeps the facts a command wrote, each signed and timed. It doesn't keep the command: what was
typed, what it printed, how it ended. So:

- an approval ("run step 4") and the output that proves it ran live only in a chat;
- a refused command leaves no trace (three `area set` commands refused for a bad `--author` on
  2026-12-05 are known only from the chat);
- from a fact there's no way back to the command that wrote it, nor from a command to its facts.

## What's logged

A `commandRun` fact, written as the command ends, for every command that **can** change state,
whether it did or not:

| Field | What |
| ----- | ---- |
| `repo`, `at` | the repo, and when the command ended (as every fact) |
| `startedAt` | when it began |
| `author` | `--author` (or, after slice-012, `DALBO_AUTHOR`); null when neither was given, as a refused write without one is still logged |
| `command` | the command's name as dalbo declares it: `slice add`, `belief set`, `all` |
| `args` | the arguments as given, every word, in order (a JSON list) |
| `cwd` | the folder it ran in |
| `exitCode` | `0`, `1` or `2` |
| `output` | everything it printed, in full, uncapped |
| `wrote` | the ids of the facts it wrote, in order (a JSON list); empty for a refusal |

- **Which commands:** each command declares whether it can change state, so the list is fixed in
  the code, not guessed from what a run happened to do. A read (`status`, `roadmap`, `slices`,
  `help`, `report …`) is never logged. A write that's refused is: its output says why.
- **Automatic:** it's written by the CLI around every such command, so no command can forget it,
  and a command that throws is logged with what it printed before it threw.
- **Output, uncapped:** stored as printed. Only `dalbo all` prints much (moon's whole run), and its
  task results are facts already; if the log grows too big, a cap is the first change.
- **Facts written:** the store is wrapped for the command's length, so each fact it writes is
  counted, whichever command writes it.

## Reading it

`dalbo log [--author a] [--command c] [--since 24h] [--fact <id>] [--json]`: the commands that ran,
newest first, each with its exit code and the facts it wrote; `dalbo log <id>` shows one in full,
its output included. `--fact` finds the command that wrote a fact. A `log` report and its contract
(design/009) follow the other reports.

## How it ties to slice-011 and slice-000

- **slice-011** (every write says what it recorded): what a write prints is what the log keeps, so
  the line it prints is the record of it, rendered from the stored fact.
- **slice-000** (suggestions and questions as facts): a suggestion approved by devalbo and then run
  points at its `commandRun`, which holds the exact words that ran and what they printed. That's
  the proof it ran as approved.

## Brands

New code is brand-based (dalbo-brands): `CommandRunId`, `CommandName` (an enum from the commands'
own declarations, not free text), `FactId`, `AgentName`. `args` and `output` are `freeText`, the
words a person typed and a command printed.

## Costs

- A new fact table and a migration. Nothing is published, so the migration is the next in line.
- Every state-changing command writes one more fact. `dalbo run <check>`, which moon starts once per
  task, is one of them: a full run logs a `commandRun` per task, as well as the run's own facts.

## Questions for the reviewer

1. **`dalbo run <check>` and `dalbo all`:** both write run facts, so both are logged. Should
   `run`, started by moon for each task, be left out as noise, with `all` logging the whole run?
2. **stdout and stderr:** dalbo prints through one port today, so they're one `output`. Keep them
   together, as a person saw them?
