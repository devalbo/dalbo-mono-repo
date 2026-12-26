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
- **For devalbo:** a stored row's shape changes, so it's read field by field and agreed as an amendment before this is built. The rest the net needs: `slices/slice-034/fields.md`.

## `pnpm check` goes through dalbo

devalbo, 2026-12-26, shown that `pnpm check` is `moon run` and a list of names: "and should there be a dalbo string in there somehwere?" cl-albo1 read it as: should it be `dalbo check`? For this slice's design:

**Its place: right after slice-047b** (devalbo, 2026-12-26: "yes"). The design devalbo approved on 2026-12-14 stands till it's changed, and answers most of it: `dalbo check` is what the branch changed, `--all` every check, `pnpm check` runs `dalbo check --all` (Design 18), and `pnpm check:moon` needs no working dalbo (Design 13). cl-albo1 first wrote here, wrongly, that there was no way round a broken dalbo yet.

What has changed since, for its next version, which devalbo approves again:

- **Two lists of checks.** Its `dalbo/checks.json` (Designs 3, 12, 15) has seven; slice-047a's has all 28, in code dalbo can't read. One of them, in one place both read.
- **"Stage" means two things.** In Design 2 each check is a stage of the run; in slice-047b a stage is a group of checks. One of them needs another word.
- **"All" means two things.** `dalbo check --all` is every check; `pnpm check:all` is also with no cache, and each scenario on every store. Design 18 has the candidate run the first.
- **`pnpm quick`,** built since (slice-031g), picks tests by what changed, which Design 5 left to moon.
- **One check by name, `dalbo check lint`,** is backlog item 287's, and not in the design.

## The frameworks are the command's arguments

devalbo, 2026-12-26, of what's under review, thoroughness and where the risk is: "so these frameworks should map to the check commands/arguments", then "at least 1 and 3". **Agreed the same day:** "yes", asked "Do you agree to `--before` and `--reviewing`, with `--before` replacing `--all`?" cl-albo1's proposal, of which those two and `--all` going are agreed, and the rest is for the design:

- **`dalbo check [<check>…] [--before <step>] [--reviewing <what>] [--in <package or folder>] [--risk <risk>]`.** `--before`: `next-edit`, `review`, `main`, `next-day`, slice-047a's thoroughness. `--reviewing`: its `DevCheckUnderReview`. Each is the list's own enum, so a word added there is an argument here.
- **Today's four commands are `--before` with nothing else:** `quick`, `check`, `check:all`, `daily`. `stress` is `dalbo check stress`. Left out, `--before next-edit`.
- **`--all` goes,** which Design 18 has: `--before review` and `--before main` are the two things it could mean. A change to an approved design.
- **What's narrowed never counts as the step's pass:** it says what it left out, and is kept as partial.
- **`--risk` waits:** no test says which risk it's for. **`--in`** is slice-047e's.
- **The steps are an enum,** `next-edit`, `review`, `main`, `next-day`: slice-047a's `THOROUGHNESS` has them as a sentence for a person, and this slice gives each its word, in the same place.
- **`pnpm check` is `dalbo check --before review`,** and no more `--all` (Design 18).
- **`--stop-at-first-failure`,** slice-047b's, taken here too (devalbo, 2026-12-26: "can we add a parameter to stop running after 1st failure (it's ok to run all by default)"). Such a run that fails says it stopped.
- **Not arguments:** a stage, which is only the order, and what a result is held to.
