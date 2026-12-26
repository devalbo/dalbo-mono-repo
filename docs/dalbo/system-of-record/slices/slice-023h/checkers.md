# Every checker there is, reviewed

By cl-albo1, 2026-12-24 (UTC), asked by devalbo ("do a review of all checkers we have"), on `main` at `697e22f1`. Read, and the quick ones run; the tests, `tsc`, `oxlint` and `oxfmt` weren't run for this.

## On `main`

| Checker                                       | By                           | When        | What it allows                                       | What it gives           |
| --------------------------------------------- | ---------------------------- | ----------- | ---------------------------------------------------- | ----------------------- |
| typecheck                                     | `tsc`                        | every check | none allowed                                         | its own words           |
| lint                                          | `oxlint`, `oxlint.config.ts` | every check | none allowed                                         | its own words           |
| format                                        | `oxfmt`                      | every check | none allowed                                         | its own words           |
| coverage                                      | Vitest                       | every check | 100%                                                 | its own words           |
| unit, integration, property, seams, scenarios | Vitest                       | every check | none failing                                         | its own report          |
| exclusions                                    | `coverageExclusions.ts`      | every check | `coverage-exclusions.approved.json`, empty           | words                   |
| sizes                                         | `folderSizes.ts`             | every check | `folder-sizes.approved.json`, 6 folders              | words                   |
| limits                                        | `limitsApproved.ts`          | every check | `limits.approved.json`, empty                        | words                   |
| package-rules                                 | `packageRules.ts`            | every check | 9 packages, each to its row                          | words                   |
| naked-types                                   | `nakedTypes.ts`              | every check | `naked-types.approved.json`, 561 files, 2,774 in all | words                   |
| test-tags                                     | `tests/tags/testTags.ts`     | every check | none allowed                                         | words                   |
| secrets-scan                                  | `scrubCheck.ts --repo`       | every check | `secrets-scan-allowed.approved.json`                 | words                   |
| dead code                                     | `deadCode.ts`, by knip       | daily       | never fails                                          | **JSON, its own shape** |
| oxlint's other rules                          | `lintDailies.ts`             | daily       | never fails, till slice-023b1                        | **JSON, its own shape** |
| stress, and tests with more tries             | `daily.ts`                   | daily       | none failing                                         | rows, its own shape     |

## On a branch, or planned

| Checker                                | Slice | What it gives                        |
| -------------------------------------- | ----- | ------------------------------------ |
| switched-off checks                    | 040   | words                                |
| code smells, and its daily             | 023a  | words; the daily JSON, its own shape |
| closed sets, doc links                 | 023e  | words                                |
| commit messages                        | 023g  | words                                |
| config by convention                   | 023f  | not built                            |
| exemptions in type tests, by lint rule | 023d  | not built                            |
| lint counts that only fall             | 023b1 | not built                            |

## The dailies' own, in Python, on `records`

| Script                                                                                                                                | What it does                                                          | What becomes of it                                                                        |
| ------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `check-links.py`                                                                                                                      | links in the docs                                                     | goes when slice-023e lands, for `main`; `records`' docs are then read by the same checker |
| `count-switched-off.py`                                                                                                               | checks switched off in the code                                       | goes when slice-040 lands                                                                 |
| `list-tests.py`                                                                                                                       | lists every test                                                      | can go now: `pnpm tests:list` does it                                                     |
| `check-catalog.py`, `check-named.py`, `check-tags.py`, `check-waiting.py`, `check-findings.py`, `check-sessions.py`, `count-tests.py` | hold the docs, tags, riders and transcripts to the code and the store | stay till `dalbo daily`, item 45                                                          |
| `run-parts.py`, `check-values.py`                                                                                                     | run the parts; set the days side by side                              | read typed results, slice-023h                                                            |

## What's wrong

1. **Not one gives the shared shape.** Two on `main` print JSON, each its own; the rest are words. slice-023h.
2. **Three files are read by only some of the checks:** `oxlint.config.ts`, `oxlint.dailies.config.ts` and `vitest.config.ts`, at the root. No task compiles or lints them, since each runs a package at a time. The two that say what every check enforces are among them. They compile today, tried by hand.
3. **Two commands run the archive's dalbo:** `check:times` and `check:exceptions`. `check:times` still answers, with checks as they were before this repo; `check:exceptions` says "no exceptions", which isn't about today's approved lists.
4. **`stylelint`, three packages for it, and `.stylelintrc.json`** are here, and there's no CSS or HTML outside the archive for them to read.
5. **`records`' own code is checked by nothing,** the dailies' scripts most of all, since every day's numbers come from them.
6. **bfg's `tests-kept` was never placed:** it's in none of slice-023's parts nor the backlog. bfg's `one-version-each` and `workspace-links` aren't by name either.

## What to do about each

| Finding | Where                                                                                                   |
| ------- | ------------------------------------------------------------------------------------------------------- |
| 1       | slice-023h                                                                                              |
| 2, 3, 4 | one small slice, before slice-023h: a root `typecheck` and `lint`; the two commands and `stylelint` out |
| 5       | the scripts go as dalbo takes them over; none is rewritten                                              |
| 6       | read against bfg's, then a subslice if we've nothing like it                                            |

Backlog item 279 has these till devalbo says.
