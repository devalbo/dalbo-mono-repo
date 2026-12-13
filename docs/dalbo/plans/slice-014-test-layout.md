# slice-014: tests organized as bfg-mono-repo's, coverage from unit tests alone

Branch `slice-014-test-layout`. Built by clanker-d-albo1, signing as `cl-albo1`. Decided by devalbo.

Affects: a new package, `packages/vitest-preset`, copied from bfg-mono-repo's; then `packages/dalbo`'s and `packages/brands`' test configs; then the repo's tasks (moon) and the checks' docs.

This document is the story of the branch: why it was made, what was decided, how the work went,
and how it ended, landed or stopped. The plan proper (design and contracts, implementation,
validation) is approved before work starts; once it has, it changes only by amendments agreed with
devalbo, and what goes otherwise is assessed in "What went differently from the plan, and why"
(docs/AGENT_CONDUCT.md §13).

**State: approved by devalbo, 2026-12-13** ("yes, approve it and start building"); building, cl-albo1.

## Why this slice

dalbo's 100% coverage counts every kind of test: its "unit" project takes in `tests/integration/` and `tests/property/`, and the scenarios count too. Its unit tests alone do reach 100% today, measured
(`observations/2026-12-13-coverage-from-unit-tests-alone.md` on `records`), but nothing holds that: devalbo, "a process stench that should be addressed"; "so we need to revise test organization".
bfg-mono-repo has done it already, in a preset every package's tests share.

## Interview

| When       | Asked                                    | Answered, in their words                                                                                                   | Leads to                                                                        |
| ---------- | ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| 2026-12-13 | Measure coverage from unit tests alone?  | "yes, measure unit-only coverage... and this is a process stench that should be addressed"                                 | 100% today, held by nothing                                                     |
| 2026-12-13 | Reorganize the tests?                    | "so we need to revise test organization"                                                                                   | this slice                                                                      |
| 2026-12-13 | How?                                     | "i'm cool with adopting bfg monorepo patterns wholesale to expedite things"                                                | bfg's preset and layout                                                         |
| 2026-12-13 | Copy, or depend on bfg's? Who builds it? | "copy the preset in, you build it"                                                                                         | `packages/vitest-preset`, copied; cl-albo1 builds                               |
| 2026-12-13 | A check others inherit?                  | "i'd really like to pack up that check/expectation as a dalbo type of skill/thing to inherit and configure quickly/easily" | the preset is the first piece; the inherited check is slice-003a4's (its notes) |

## Goal

Every package's `vitest.config.ts` is one line, `packageConfig(import.meta.dirname)`. Coverage is its `tests/unit/` alone, held at the `coverageMinimum` its package.json gives, over `src/`, with nothing left
out but files its package.json lists and devalbo has approved. Integration, property and scenario tests run apart, with no coverage. `pnpm check` runs them all, as now.

## Done when

- [x] `packages/vitest-preset`, copied from bfg-mono-repo's at `7ce6e0d`, cut to what dalbo uses (no DOM, stories, blob reports or worker pool), its own tests at 100%, its README saying where it came from.
- [x] dalbo's and brands' `vitest.config.ts` each `packageConfig(import.meta.dirname)`, with `coverageMinimum: 100` in each package.json.
- [x] Coverage from `tests/unit/` alone: dalbo's at 100% so measured, and a test that only an integration test reaches, failing coverage, seen red once.
- [x] `tests/integration/`, `tests/property/` and the scenario sets each a run of its own, with no coverage, every test still run by `pnpm check`: the counts before and after the same.
- [x] `coverage-exclusions-approved`, bfg's, copied: every file a package leaves out has devalbo's approval, with why; none today; its fixture failing.
- [x] The dailies' tests by kind read from the runs' names; the checks' docs and AGENTS.md say the layout.
- [x] Reviewed by cl-rv1 and approved; `pnpm check` passes.

## Design and contracts

1. **The preset,** `packages/vitest-preset`, private, workspace-only: `packageConfig(root)` for the unit run with coverage, and `packageIntegrationConfig(root)`, bfg's own run for each other kind,
   one file at a time, no coverage. Reads the package's package.json (`name`, `coverageMinimum`, `coverageExclusions`) by zod schema, as bfg's does.
2. **Kinds, by folder:** `tests/unit/` (with coverage), `tests/integration/`, `tests/property/`, and the scenarios (`docs/dalbo/features/`, dalbo's own addition, its three store sets as now).
3. **Moon's tasks:** `coverage` runs the unit run; the others each a task of their own, all in `pnpm check`.
4. **No dependency added:** the preset uses what's here, Vitest and zod. Anything it needs that isn't is said, with its exact version, and waits for devalbo.
5. **dalbo-brands for the preset's strings,** as bfg's uses its own brands package.

## Implementation steps

1. The preset copied and cut, with its tests.
2. dalbo's and brands' configs to it; the kinds each a run; moon's tasks. Every count the same.
3. Coverage from unit tests alone, and the red run.
4. `coverage-exclusions-approved`, and its fixture.
5. The docs: the checks', AGENTS.md, the dailies' tests by kind; the docs review and the closeout.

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

`pnpm check`, cold and cached, before and after.

## Verification record

One row per step: its commit, what was run, what came back.

| Step                            | Commit                    | Verified by                                 | Came back                                                                                                      |
| ------------------------------- | ------------------------- | ------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| 1, the preset                   | `1279cab`                 | its own unit tests, `pnpm check`            | 9 passed, coverage 100%                                                                                        |
| 2, dalbo and brands on it       | `d6378e0`                 | `pnpm check`, the counts beside before      | 825 passed, 3 expected fail, 149 skipped, before and after: unit 526, integration 43, property 4, features 252 |
| 3, coverage from unit alone     | none: a red run, put back | a function only an integration test reaches | the unit run failed, functions 99.84% under 100%; the integration test passed                                  |
| 4, coverage-exclusions-approved | `738283b`                 | its unit tests, `pnpm check`                | every package: no exclusions; an unapproved one and a stale approval each refused                              |

## What went differently from the plan, and why

- **`pnpm check` named its tasks,** so the new runs were added to it: integration, property, features, exclusions.
- **Property tests are a kind of a package's own,** as the plan said; bfg keeps them in packages of their own.
- **The approvals file's reasons are two,** `starts-programs` and `stand-in`; bfg's `browser-glue` is left out, dalbo having no browser code.
- **No fixture package for the exclusions check:** its unit tests make the failing cases in temporary folders.

Filled in as the work goes: a requirement realized or a shortcoming discovered, why, and what was
learned. Never the plan rewritten.

## Closeout

Filled in when the slice ends, landed or not, and committed as the branch's last commit: each
"Done when" criterion ticked against its proof (or finished, or moved to a named follow-up), the
branch and its commits, the final `pnpm check`, the validation, changes from the plan, the merge,
the landing, every fact about the slice from the store, the docs review, and what's left (which
becomes subslices).

**Closed out, 2026-12-13, by cl-albo1.** Every Done when line holds, by the verification record: the preset at `1279cab`, every package on it at `d6378e0`, the red run, the exclusions check at
`738283b`, the docs at `27f30dd`, cl-rv1's two findings at `37e2900`, the scenarios named at `219cace`. `pnpm check` passes: 825 passed, 3 expected fail, 149 skipped, as `main`. Reviewed by cl-rv1
(signed off at `27f30dd`, holding at `37e2900`) and cl-rp1 (approved, light). **Riding,** cl-rp1's: a `v8 ignore` comment leaves code out of coverage unapproved, to be refused; the preset names
`vitest` only through the root; the three scenario sets keep the run names `features-*`, with their folder.

## Retro

Written at the closeout: what went well, what didn't, and what to do differently next time.

## Review

The reviewers' reports, their answers, the last round, and the maintainer's answer to each finding
(a fix, an amendment or a follow-up subslice), verbatim and dated, as
[the reviewers' briefs](../review-briefs.md) have them. A slice not reviewed on its own says so
here, and where its work was reviewed (with its parent, say).

## The story so far

- **2026-12-13:** Drafted by cl-albo1 from devalbo's answers the same day.
- **2026-12-13:** Started by devalbo from `main` at `cd9ebc0`; approved ("yes, approve it and start building"); building begun by cl-albo1.
- **2026-12-13:** Steps 1 to 4 built by cl-albo1, `1279cab` to `738283b`; every count the same; step 5, the docs.
- **2026-12-13:** Approved by cl-rv1 with two findings riding (its msg 49); both made: the unit run takes every test but another kind's folder, as bfg's does, so none is left out; coverage names each file.
- **2026-12-13:** The scenarios' kind named `scenarios`, not `features`, the catalog's word (devalbo: "yes, apply the renames and fold scenarios into slice-014"); handed off again.
