# Runs

Anything that goes through stages, and that somebody might watch: the repo's checks, a candidate being built, a migration.

Part of [the data](README.md), which has the rules, the fixed lists and the types.

- **`runStarted`:** it began, with the stages it's expected to go through.
- **`runStageReached`:** a stage started, passed, failed or was skipped.
- **`runEnded`:** how it ended, where it failed if it did, and its report.

```mermaid
erDiagram
  runStarted ||--o{ runStageReached : "goes through"
  runStarted ||--o| runEnded : "ended"
  runStarted {
    RunKind runKind "check, candidate-build, and others"
    RowKind aboutKind "or none"
    RowId aboutId "or none, the candidate it builds"
    Commit atCommit
    DocLocation stagesLocation "or none, the stages expected"
    Blob stagesBlob "or none, that exact list"
    TargetsFreeText targetsTyped "or none"
    CacheIgnored cacheIgnored "yes or no"
    MachineName machineName "a name a person chose"
    WorktreeName worktreeName "its folder name alone"
  }
  runStageReached {
    RunId runId
    StageName stageName "one of the stages expected"
    StageProgress stageProgress "started, passed, failed or skipped"
  }
  runEnded {
    RunId runId
    RunOutcome runOutcome
    StageName failedAtStage "or none"
    ErrorFreeText errorMessage "or none"
    DurationMs durationMs
    DurationMs savedByCacheMs "or none"
    DocLocation reportLocation "or none"
    Blob reportBlob "or none, with reportLocation"
  }
```

## The stages expected

devalbo, 2026-12-13: "maybe we need to track expected stages in the doc store so we can report on which stage is active... this might be repo specific, but if i build a web
dashboard at some point, i want to be able to show where progress is without having to process a report every time".

- **Each repo says its own,** by the kind of run, in a doc beside its workflows: `dalbo/stages.json`, named here until it's designed. Each stage has a name, in order, and
  whether it may be skipped. So a `StageName` is the repo's word, never one of dalbo's own list.
- **A run names the exact list it started with,** by blob, so an old run still reads rightly after the list changes.
- **Where it's at is then a small read:** the stages expected, against the last `runStageReached` of each. Expected and not reached is to come; started and not
  passed is the one that's active. The report isn't opened.
- **A `check` run's stages are the two its program tells of,** `static` and `tests`, and each check's result is a line of its own (slice-003a4, in place of `dalbo/checks.json`).
- **A `command-block` run's stages are its lines,** `line-1` on, needing no list: the one kind whose stages are numbered, not the repo's (slice-013a; cl-rp1's review, msg 41).
  A `StageName` of `line-<n>` is taken on any run, since `runStageReached` holds the run's id and not its kind; only a `command-block` is written with one, which is its writer's to hold, not the schema's
  (cl-albo1, 2026-12-13, settling cl-rv1's msg 56).
  **As built** (slice-013a, on `main`): `targetsTyped` holds the block's id, then `--`, then each line as given,
  withheld applied (`blk-4 -- "pnpm dalbo slices" …`), so `dalbo usage --block <id>` finds a block's last run by it;
  `atCommit` is the head where it ran; the run's rows are written in one write when the block ends, with `cmd`'s own
  `commandRan`, so a block whose end write is refused keeps no run.
- **Stages are few, so they're rows; what's inside one is many, so it's the report's.** A stage is something a person waits for. A task or a test isn't a stage.

```mermaid
stateDiagram-v2
  [*] --> expected
  expected --> started: runStageReached
  expected --> skipped: not needed
  started --> passed
  started --> failed
  failed --> [*]: runEnded, failedAtStage
  passed --> [*]: the last one, runEnded
```
