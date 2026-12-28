# slice-047: the checks organized: one list, run in stages

Branch `slice-047-checks-organized`; each subslice has its own. Decided by devalbo.

Affects: `packages/vitest-preset`, `packages/limits`, `packages/lint`; the root's `package.json`, `moon.yml` and `.moon/tasks/`; the guide's `test-design.md`, `concepts.md` and `processes/`

**State: outline** 2026-12-24 (UTC) by cl-albo1, at devalbo's word. Each subslice is designed, read and approved by itself. Backlog items 292, 279, 288, 282, 232 and 241; item 287 comes after.

## Why this slice

A check of dalbo's starts everything at once and stops at the first failure, so a lint error is found beside suites already running, and hides whatever else is wrong. And what a check is, is written in many places, none of them whole.

## Interview

- devalbo, 2026-12-24: "i believe we did have different phases in bfg monorepo". Then, asked whether to design them next: "yes, slice/design to bring stages concept over, but i'm willing to formalize checks/organization while it's open".
- devalbo, 2026-12-24: "yes, avoid duplicate definitions with the check".
- devalbo, 2026-12-24: "no, i want to get code smell and checks from bfg monorepo all integrated ASAP".
- devalbo, 2026-12-23: "in bfg monorepo, we had the concept of being able to run different levels of checks in different areas of code so clankers could run checks ad hoc as they saw fit".
- devalbo, 2026-12-24: "is it clear that i want to be able to run these smell checks and other types of checks in projects that import dalbo for usage?"

- devalbo, 2026-12-28: "i want the checks all cleaned up and running reliably and well so we can get to thinking about performance improvements, but on well-defined behavior we can trust".

## Goal

Each check is said once: what it is, when it runs, and what it may let by. A run goes through the quick ones first and tells of every one that's wrong, and no long suite starts on code that's already known to fail.

## Done when

- [ ] Each subslice's own boxes, in its own plan.

## Design and contracts

### What there is, at `6890a54a`

| What's said of a check                    | Where                                                                                                |
| ----------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| its name                                  | `DEV_CHECK_TYPES`, slice-038a                                                                        |
| which packages it runs in                 | `dev-checks.json`, made from moon's files                                                            |
| what runs it, and what it reads           | `moon.yml`, `.moon/tasks/`, a package's own `moon.yml`                                               |
| that it's in `pnpm check` and `check:all` | `package.json`, two lists of 17 names, the same but for the scenarios                                |
| that it's in `pnpm quick`                 | `check`'s list less a set of tests, in `quick/tasks.ts`                                              |
| that it's in `pnpm daily`                 | `DAILY_TASKS`, in `daily/kinds.ts`                                                                   |
| what it may let by                        | six lists, `*.approved.json`; `code-smells`' with slice-023a, and the design rules' with slice-023b1 |
| that it gives a typed result              | slice-023h's list of checkers, to come                                                               |
| what it's for, and how it's known to fail | the concepts and the style guide, in words; its fixtures, where it has one                           |

**What `pnpm check` does when one fails:** it's one `moon run`, which stops at the first failure (`bin/daily.ts` says so, and uses `moon exec --on-failure continue` for that reason).

**bfg's, by reading at `7ce6e0de0`** (`tooling/scripts/src/checks/names.ts`, `checksRun/stages.ts`): every check in one closed set, each placed in a stage, so a new one doesn't compile till it's placed. The stages were three (its slice-281) and are five now: `reads`, what reads the files; `source`, typecheck, lint and complexity; `tests`, with the builds; `property`; `browser`. Every task of a stage runs to its end, and a later one starts only if all before it passed.

### The subslices

| Subslice   | What you get                                                                                                                                                                                                                                                 | How it's verified                                                                                 | Needs first                                             |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| slice-047a | **One list of the checks:** each with the runs it's in, and what it's for in a line; its stage comes with 047b, and its approved list with 047d. [Designed](../slice-047a/plan-draft.md). The scripts, `quick` and `daily` read it. Nothing runs differently | the tasks each of the four runs starts are the same before and after, by name                     | slices 023f and 047c landed                             |
| slice-047g | **The kinds of test, folded,** right after 047a: `seams` into integration, each test naming the pair it joins; `contract` a step of `quick`, no check. [Designed](../slice-047g/plan-draft.md)                                                               | every test's name, before and after                                                               |
| slice-047b | **Stages:** `static`, then `tests`, two and not the three first outlined. [Designed](../slice-047b/plan-draft.md). All of a stage reports; a failed one skips those after it, and says so                                                                    | a planted fault in each stage; what's said, and that no worker is claimed after a failed `static` | slice-047a                                              |
| slice-047c | **What's missing from a check:** a name defined twice, `pnpm tests:list`, the root's own config files typechecked and linted; two old commands and `stylelint` out                                                                                           | a planted fault for each                                                                          | nothing; it can go beside slice-047a                    |
| slice-047d | **The approved lists alike:** one form, one way to lower them, and a row higher than `main`'s refused without the words that approve it                                                                                                                      | each list raised by hand, and refused                                                             | slice-047a; slices 023a and 023b1, whose lists they are |
| slice-047e | **Any level, over any area:** one command for how much and where, printing what it left out                                                                                                                                                                  | scenarios, on a small repo of the tests' own                                                      | slices 047a and 047b; an interview on the areas         |
| slice-047f | **No test is lost without a word,** bfg's `tests-kept`: in `pnpm quick`, what a branch took out, and fewer fails; in the daily, every test gone by name, from a record begun at none. [Designed](../slice-047f/plan-draft.md)                                | a test of each kind taken out, and refused                                                        | nothing                                                 |

**Item 287, every check in any project that uses dalbo, comes after,** and reads slice-047a's list: which checks there are, and what each needs.

### The design

For each part's own plan to settle, or change:

1. **slice-047a changes no behavior, and slice-047b changes nothing else** (devalbo, 2026-12-23: "we should be ok with refactoring code and tests relentlessly... just not at the same time").
2. **The list is code, typed,** as `DEV_CHECK_TYPES` is: a check with no stage doesn't compile. `DEV_CHECK_TYPES`, `DAILY_TASKS`, quick's set and slice-023h's list are read from it or go into it, and none is kept twice.
3. **Where each goes** (as outlined; two stages since 2026-12-26, the first two in one, `static`, which takes 5 seconds whole)**:** `reads`: format, sizes, limits, package-rules, exclusions, test-tags, naked-types, code-smells, switched-off-checks, commit-messages, secrets-scan. `source`: typecheck, lint. `tests`: coverage, which is the unit tests, seams, integration, property, scenarios. How long each stage takes, measured, before the first two are kept apart.
4. **A check that asks for a build or a report of the tests can't be in the first two,** held by a test over moon's `deps`, as bfg's is over turbo's.
5. **Skipped is never passed:** the run ends saying each stage: passed, failed with which checks, or not run, and why.
6. **A stage from the cache costs nothing,** so a check run again after a fault in the tests goes straight to them.
7. **What it costs:** the suites start later, by as long as the first two stages take. On a clean commit that's time added; how much is measured in slice-047b, before it's built whole.
8. **slice-047d reads `main`'s copy of each list,** which asks git, as `commit-messages` does already. A slice that lands a list for the first time has nothing to compare with.

### What it changes, and what that reaches

- **Changes:** how a check is started, and what it says at its end.
- **Reaches:** every hand-off and every landing, which rest on `pnpm check`; cl-ops1's steps and `progress.py`, which read what it prints; slice-046f, which shows it.
- **Builds on:** slice-023h, approved, which makes one list of the checkers that are ours, for their results. slice-047a grows that list to every check, `tsc` and the tests among them, and makes no second one. **Not put into slice-023h** (devalbo, 2026-12-24: "why not update 23h?"): that one is what a check found, kept; this is how checks are run. Each is verified by itself, and slice-023h can start without waiting for this design.

## Implementation steps

1. Each subslice, in its own plan.

## Validation

In each subslice's plan.

## Timings

To be measured in slice-047b: each stage from no cache, and a whole check before and after.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-24 (UTC):** asked for by devalbo, outlined by cl-albo1 from bfg-mono-repo's and from what's here.
- **2026-12-24 (UTC), 14:40:** added to dalbo, slice-047 `pxxePmQC`.
- **2026-12-24 (UTC), 14:43:** its five added: slice-047a `OAjp13JK`, 047b `O1jDW_WS`, 047c `1COBaY5Z`, 047d `xCQClfPY`, 047e `wGu2G0sL`.
- **Next:** slice-047c designed first.
