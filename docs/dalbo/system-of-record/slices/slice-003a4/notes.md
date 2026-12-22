# slice-003a4: notes for its plan

## Checks a repo inherits, and configures

devalbo, 2026-12-13: "i'd really like to pack up that check/expectation as a dalbo type of skill/thing to inherit and configure quickly/easily"; from `observations/2026-12-13-coverage-from-unit-tests-alone.md`.

- **A check is a thing dalbo ships, named, that a repo turns on and sets,** as its workflows and labels are its own: `coverage-from-unit-tests` (the unit tests' folder, the minimum, 100 by default), and
  `coverage-exclusions-approved` (bfg's: every file left out, approved with why and by whom). `dalbo all` runs the ones a repo has on, its verdict naming each.
- **Brought in by the dalbo-init skill,** with this repo's settings as the default to start from, so another repo has them in a line.
- **Its own check proves it can fail,** a fixture that doesn't meet it, as bfg's checks do.
- **This repo's first:** both on, unit tests at `tests/unit/`, 100.

## devalbo's interview, 2026-12-13, by cl-albo1

| Asked                          | Answered                                                                                                               | Leads to                                                                                                                               |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| What `dalbo all` runs          | "Moon, wrapped (Recommended)"                                                                                          | moon's tasks, each a stage of the run with its outcome and time; moon keeps its cache; one verdict                                     |
| Where a repo's checks are kept | "dalbo/checks.json, beside the workflows (Recommended)"                                                                | each check dalbo ships named, on or off, with its settings; `dalbo init` writes this repo's as the default; a name not dalbo's refused |
| `--quick`                      | "Only what changed (Recommended)"                                                                                      | moon's affected projects since the branch left its target; the full run for the candidate                                              |
| On failure                     | "The run, and each failing stage's output (Recommended)"                                                               | `runEnded` failed at a stage, the failing tasks' output in its report; no finding written by itself                                    |
| The first checks               | "coverage-from-unit-tests", "coverage-exclusions-approved", "typecheck, lint, format", "every test in a kind's folder" | all five shipped, this repo's on                                                                                                       |
| Each proven able to fail       | "Yes, each with a failing fixture (Recommended)"                                                                       | a fixture each, failing it, among its tests                                                                                            |

**From slice-003a2a's data:** a run is `runStarted`, `runStageReached`, `runEnded`; the stages expected are the repo's, by blob (`docs/guide/data/runs.md`). Its rows come with slice-003a2a, so this slice
lands after it.

## A check's verdict read from its exit, never its text

devalbo, 2026-12-20, after cl-albo1's format checks passed files the records' check failed (msgs 485 and 491,
`dailies.md`): each was piped to `tail -1`, which kept oxfmt's "Finished…", the same either way, and made the pipe's
exit `tail`'s 0, though `oxfmt --check` exits 1. Asked whether the check's message should change, devalbo: "how does
bfg monorepo handle it... i don't know that it ever had this issue"; then, shown bfg's way, "Note it toward 003a4".

- **bfg-mono-repo's way:** no one reads a tool's text for its verdict. `format:check` runs as a turbo task, and
  `tooling/scripts/checksReport/` records each task's exit and says `format` passed or failed; `pnpm hand-off` runs
  `oxfmt --check` itself and says `2. Check: docs-only: oxfmt --check ✓ on its changed files`, or ✗ with what to do.
- **For `dalbo check`'s verdict:** each check judged by its exit code, its own words a ✓ or ✗ a line, the tool's output
  kept for the failures alone; the same for a block's lines once `dalbo cmd` runs them (item 163). Until then, a check's
  output is read by its verdict line, never cut to its last (cl-albo1's soul, 2026-12-20).

## The load as a run begins, proposed

devalbo, 2026-12-22, of the Petri net slice (item 207): "we might need to add the concept of a check to the store, along with fields like duration, load at start, etc...". The check and its duration are in this design (Design 2); the load isn't.

- **Proposed:** two fields on `runStarted`, the machine's load as it began and its number of cores. Every run has them, so a field, not a `measured`.
- **Why with this slice:** a run past can't be given its load, so it's there from the first check recorded.
- **For devalbo:** a stored row's shape changes, so it's read field by field and agreed as an amendment before this is built. The rest the net needs: `slices/slice-011/lifecycle-net/fields.md`.
