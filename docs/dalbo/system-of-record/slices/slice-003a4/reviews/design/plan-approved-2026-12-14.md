# slice-NNN: dalbo check, the repo's checks as a run, and checks a repo inherits

Branch `slice-NNN-<short>`. Built by clanker-d-albo-vk7, signing as `cl-vk7`. Decided by devalbo.

Affects: `packages/dalbo`: facts (a run's rows, slice-003a2a's), then commands (`dalbo check`, `runs`, `outcome`), then `dalbo/checks.json` and `dalbo init`; `packages/vitest-preset`, the checks' code; `docs/dalbo/features/`.

This document is the story of the branch: why it was made, what was decided, how the work went,
and how it ended, landed or stopped. The plan proper (design and contracts, implementation,
validation) is approved before work starts; once it has, it changes only by amendments agreed with
devalbo, and what goes otherwise is assessed in "What went differently from the plan, and why"
(docs/AGENT_CONDUCT.md §13).

**State: design approved by devalbo, 2026-12-14** ("yes, approved"), with Design 18, after cl-rp1's review (its msgs 44 and 46). Not started.

## Why this slice

`pnpm check` is moon's result alone: nothing records that it ran, at which commit, how long each task took, or that a run was killed part way. A hand-off says it passed in words. And a repo that brings dalbo
in has none of the checks this one holds itself to, unless it copies them. devalbo, 2026-12-13: "i'd really like to pack up that check/expectation as a dalbo type of skill/thing to inherit and configure
quickly/easily". slice-003a's third part; the archive's `dalbo check` (`archive/dalbo/src/commands/all.ts`, design 002) is where it starts from. Its notes, on `records`, hold devalbo's interview.

## Interview

| When       | Asked                          | Answered, in their words                                                                                                              | Leads to                                                    |
| ---------- | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| 2026-12-13 | Inherited checks               | "i'd really like to pack up that check/expectation as a dalbo type of skill/thing to inherit and configure quickly/easily"            | this slice                                                  |
| 2026-12-13 | What `dalbo check` runs        | "Moon, wrapped (Recommended)"                                                                                                         | Design 1                                                    |
| 2026-12-13 | Where a repo's checks are kept | "dalbo/checks.json, beside the workflows (Recommended)"                                                                               | Design 3                                                    |
| 2026-12-13 | `--quick`                      | "Only what changed (Recommended)"                                                                                                     | Design 5                                                    |
| 2026-12-13 | On failure                     | "The run, and each failing stage's output (Recommended)"                                                                              | Design 4                                                    |
| 2026-12-13 | The first checks               | "coverage-from-unit-tests", "coverage-exclusions-approved", "typecheck, lint, format", "every test in a kind's folder"                | Design 3                                                    |
| 2026-12-13 | Each proven able to fail       | "Yes, each with a failing fixture (Recommended)"                                                                                      | Design 6, "failing case" being the word                     |
| 2026-12-13 | A stage while it runs          | "if i build a web dashboard at some point, i want to be able to show where progress is without having to process a report every time" | Design 2                                                    |
| 2026-12-13 | verdict or outcome             | "yes, apply the renames"                                                                                                              | `dalbo outcome`, a run's outcome, never a verdict           |
| 2026-12-14 | Approve the design?            | "i'm not sure why it's called dalbo check"                                                                                            | The name asked again, before approval.                      |
| 2026-12-14 | The name: `dalbo check`?       | "dalbo fullcheck?"; "checkall?"; then "dalbo check --all ?"                                                                           | `dalbo check` and `--all` (Design 18).                      |
| 2026-12-14 | Is `pnpm check` cut over?      | "do we use pnpm check? when the check commands are implemented, would we cut over?"                                                   | It keeps its name and runs `dalbo check --all` (Design 18). |
| 2026-12-14 | Approve, with those names?     | "yes, approved"                                                                                                                       | Approved.                                                   |

## Goal

`dalbo check` runs the repo's checks through moon, and records it as a run: started, each check a stage as it's reached, ended with one outcome, its report kept. `dalbo runs` lists them, `--watch` one as it goes.
A repo turns dalbo's checks on, and sets them, in `dalbo/checks.json`, which `dalbo init` writes; each check ships with a failing case that proves it can fail.

## Done when

- [ ] `dalbo check` runs every check `dalbo/checks.json` has on, through moon, and records a `check` run: `runStarted` before moon starts, a `runStageReached` as each check starts and ends, `runEnded` with its outcome and report: scenarios, each store.
- [ ] A run killed part way shows as unfinished, never as not run, and never as the run before it: tests.
- [ ] A failing check ends the run `failed-at-a-stage`, naming it, its output in the run's report; nothing else written: scenarios.
- [ ] `--quick` runs only the checks of packages changed since the branch left its target: tests, git faked.
- [ ] `dalbo runs`, and `--watch`, read a run's stages from its rows, never its report: scenarios.
- [ ] `dalbo/checks.json` read by its zod schema, a check dalbo doesn't ship refused, each check's settings checked; `dalbo init` writes this repo's as the default: tests.
- [ ] The six checks shipped, each with a failing case that fails it, run among its tests: typecheck, lint, format, coverage-from-unit-tests, coverage-exclusions-approved, tests-in-their-kind-folder.
- [ ] `pnpm check` is `dalbo check --all`'s checks, the same counts as before.
- [ ] Reviewed by cl-rv1 and approved; `pnpm check` passes, coverage 100%.
- [ ] **The command catalog and the docs brought up to date,** in the same work (devalbo, 2026-12-14: "yes, add catalog and other doc updates part of standard slice review/implementation work"): `dalbo check` and `runs` in `docs/guide/commands.md` as built, `all` marked renamed; the README, features and processes with them.

## Design and contracts

1. **Moon, wrapped.** `dalbo check` runs moon with the tasks of the checks that are on, and records around it. Moon keeps its cache, and what it decides to skip is a stage `stage-skipped-not-needed`. Moon's last
   report is removed before it starts, so a run that dies early can't be taken for the one before (the archive's design 002).
2. **A run, as slice-003a2a's data has it** (`docs/guide/data/runs.md`): kind `check`; its stages the checks on, each a `StageName`, its `stagesBlob` the blob of `dalbo/checks.json` it started with;
   `runStageReached` started and passed, failed or skipped, written as moon reports each task; `runEnded`'s `runOutcome`, `failedAtStage`, duration, cache saving, and its report's location and blob.
3. **`dalbo/checks.json`,** a zod schema, each check by name from dalbo's own `z.enum`, `on` and its settings, strict: `coverage-from-unit-tests` (`minimum`, default 100), `coverage-exclusions-approved`,
   `tests-in-their-kind-folder` (the kinds' folders), `typecheck`, `lint`, `format`. A name not dalbo's is refused, naming those that are. `dalbo init` writes the default, all on.
4. **On failure,** the run's report keeps each failing check's output; the run ends `failed-at-a-stage`; nothing else is written. A finding is a person's or a clanker's to raise.
5. **`--quick`:** moon's affected projects since the branch left its target (`git merge-base`), the checks of those alone; the full run is the candidate's.
6. **Each check has a failing case:** a small folder it fails on, shipped beside it, run by its tests. A check whose failing case passes is a check that's stopped checking.
7. **`dalbo runs [--watch] [<run>]`:** the runs, newest first; one, its stages against those expected, which is on, which done; `--watch` reads again as stages arrive. From rows alone.
8. **Lands after slice-003a2a,** whose rows these are.

**Amended, 2026-12-13,** for cl-rp1's review (its msg 44), 1 to 8, devalbo: "no disagreements":

9. **A check run's stages are its checks,** from `dalbo/checks.json`, in its order, as a `command-block`'s are its lines; `stages.json` keeps the other kinds. Written into `runs.md`.
10. **A check is many moon tasks:** its stage starts at its first task, passes when all have, and fails at the first failure. When two fail, `failedAtStage` is the first in `checks.json`'s order;
    the report has every failure.
11. **Where stage events come from while moon runs:** moon's webhook notifier first, tried before the build is planned on it, in a scratch repo; if it can't, a moon run for each check, in order.
    The trial's result is written in before step 3.
12. **A seventh check, `every-kind-of-test-run`,** its settings the kinds (`integration`, `property`, `scenarios`), so `pnpm check`'s counts stay the same.
13. **With no store set up, `dalbo check` runs the checks and says nothing was recorded,** exiting as the checks did. It records with the dalbo it's run from, signed by `DALBO_AUTHOR`; a dalbo
    refused the store (slice-003a2c's Design 4) does the same as with none. **`pnpm check:moon`** stays, the plain moon run, needing no dalbo working.
14. **A quick run says it is:** its `targetsTyped` `affected since <merge-base>`, the checks it left out each `stage-skipped-not-needed`.
15. **`dalbo/checks.json` has a `version` from the first, keyed by check name,** each setting with a default. A check dalbo ships later is off in a repo's file until turned on; a renamed one is
    read under its old name for a version, then refused, naming the new.
16. **Each setting in one place, `checks.json`:** the coverage minimum and the kinds' folders move out of package.json and the preset, which reads them from it.

17. **The check names settled** (cl-rp1's riding point, msg 46; devalbo, 2026-12-13: "ok for check names except use tests-in-their-kind-folder"): `every-kind-of-test-run`, once `tests-by-kind`, and
    `tests-in-their-kind-folder`, once `tests-in-kind-folders`.

**Amended at approval, 2026-12-14** (the interview's last rows; the command was `dalbo all` until then, from the archive's, and is renamed throughout):

18. **`dalbo check`** checks what the branch changed since it left its target, what `--quick` was; **`dalbo check --all`** runs every check, and is what the candidate and a hand-off run. A run says which it was, at its first line and in its `targetsTyped`, and names each check it skipped, so a partial run is never read as a whole one. **`pnpm check` keeps its name, and runs `dalbo check --all`**, so it means every check, as it does now; `pnpm check:moon` stays the plain moon run.

## Implementation steps

1. `dalbo/checks.json`: its schema, dalbo's checks, the default, `dalbo init` writing it.
2. The checks themselves, each with its failing case: the four moon has, then `tests-in-their-kind-folder`.
3. `dalbo check`: moon wrapped, the run recorded, its stages as they come, its report; killed part way.
4. `--quick`.
5. `dalbo runs` and `--watch`.
6. `pnpm check` as `dalbo check --all`'s checks; the docs; the timings; the docs review and the closeout.

## Validation

### 1. Automated

`pnpm check`: typecheck, lint, format, coverage at 100%, every package.

### 2. The scenarios

The slice's commands, case by case, as scenarios in [their contracts](../features/README.md): the
tags this slice adds or changes (`@START-07`), and what each shows. `pnpm check` runs them.

Running them by hand is never required, and allowed (devalbo, 2026-12-10: "Never required,
allowed"): a reader pastes a scenario's commands and reads each `Then` under them, in a store of
its own (`DALBO_STORE_DIR`), with `DALBO_AUTHOR` set and `DALBO_STORE` unset, and, when git is touched, a scratch clone, so the real repo and store
get none of its facts or branches.

## Timings

`dalbo check` against `pnpm check`, cold and cached: what recording adds.

## Verification record

One row per step: its commit, what was run, what came back.

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

Filled in as the work goes: a requirement realized or a shortcoming discovered, why, and what was
learned. Never the plan rewritten.

## Closeout

Filled in when the slice ends, landed or not, and committed as the branch's last commit: each
"Done when" criterion ticked against its proof (or finished, or moved to a named follow-up), the
branch and its commits, the final `pnpm check`, the validation, changes from the plan, the merge,
the landing, every fact about the slice from the store, the docs review, and what's left (which
becomes subslices).

## Retro

Written at the closeout: what went well, what didn't, and what to do differently next time.

## Review

The reviewers' reports, their answers, the last round, and the maintainer's answer to each finding
(a fix, an amendment or a follow-up subslice), verbatim and dated, as
[the reviewers' briefs](../review-briefs.md) have them. A slice not reviewed on its own says so
here, and where its work was reviewed (with its parent, say).

## The story so far

- **2026-12-13:** Drafted by cl-albo1 from devalbo's interview the same day and the archive's `dalbo check`.
- **2026-12-14:** **Approved** by devalbo, `dalbo all` renamed `dalbo check`, `--all` for every check, `pnpm check` running it (Design 18).
