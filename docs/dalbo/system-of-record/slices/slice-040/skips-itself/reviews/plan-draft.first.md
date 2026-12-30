# slice-040b: a test that skips itself when it shouldn't fails its run

Branch `slice-040b-skips-itself`. Decided by devalbo.

Affects: `packages/vitest-preset/src/expected/`, `src/preset.ts`, `src/index.ts`, `src/tags/tags.contract.ts` (one value of `store-setup`); the configs of `packages/dalbo` (scenarios and stress) and `packages/store-tests`; `packages/dalbo/tests/helpers/sets/`; two feature files' tags; `docs/guide/test-design.md`

**State: the first draft, by cl-albo1, 2026-12-30 (UTC), with its contract. Nobody else has read it yet.** Read against the open candidate at `dd5ac87d22313b9ce8776f1ae0574a91a614c677`, which it joins, and `slice-062d.tries` at `e946c5605acc396d21dec1e6a6ec99a35b8d39ed`. slice-040b, `lvZ9CfIn`, a part of slice-040, where the gap was first written down (item 283). Nobody owns it.

## Why this slice

A step can skip its own scenario, and nothing says when it does so wrongly. cl-rv1 made one skip every scenario of two files: all 137 were skipped, and the run ended 0 (cl-rv1/1138). So a whole suite could test nothing and pass, and a landing would go by it.

## Interview

- devalbo, 2026-12-30T14:13:22.067Z, to cl-ops1, asked whether it could wait for a slice of its own: "no, fix in candidate, and i'd like to see if stryker has any utility as well, and include it if it does".

## Goal

When a run passes, every test it was to do was done.

## Done when

- [ ] **A test that skips itself fails its run, by name, unless this run was to leave it out.**
- [ ] **Whether it was to is worked out from outside the test:** its project, its name and its tags, and never what its steps did or said.
- [ ] **cl-rv1's fault fails:** a step that skips every scenario of a file, in `dalbo` and in `store-tests`.
- [ ] **So does one that skips them on one store alone.**
- [ ] **Every run that passes today still passes,** with as many tests done and skipped as before.

## Design and contracts

The contract is [skipsItself.contract.ts](skipsItself.contract.ts), with what each shape takes and refuses.

1. **The preset judges at a run's end,** by a reporter beside the three it has. It takes each test whose mode is `run` and which ended `skipped`, and asks the package's own `IsLeftOut`. Any it says no to fails the run.
2. **A package that gives no `IsLeftOut` has no test that may skip itself.** That's every package but two, and every kind of run but three.
3. **It's given as the second argument of `packageIntegrationConfig`, and the third of `settingsOf`.** The type's own words say what leaving it out means.
4. **`dalbo`'s scenarios:** the project's name says which stores it runs on, and the tag says which the scenario is for. `setsFor`, there today, says whether they meet. The step asks `setsFor` too. A fault in the step is caught here; one in `setsFor`'s table is caught by its unit test, which has the table written again.
5. **`store-tests`:** a row's tries are in its title, "sqlite, tries 2 to 11", and a title with none is the first try's. `isDoneIn` says whether this run does them. `tries.test.ts` holds each title to its row's tries, by cl-rv1's find of today.
6. **`dalbo`'s stress cases:** one tagged `store-setup:with-evolu`, in a project whose stores haven't Evolu.
7. **The step "the store is version 1's" skips no more.** It left itself out on the JSON store alone, by its own word, since version 1 had no JSON store. Its scenarios with no tag get a new one, `store-setup:not-json-alone`: all the stores together in an ordinary check, and SQLite, Evolu and all together in a whole one. That's just where they're done today.
8. **A test tagged `not-built:` isn't asked of here.** slice-041 judges those at a run's end already.

**Two ways I didn't take:**

- **A reason given by the step that skips.** The planted fault would have given its reason 137 times.
- **Each scenario done on one store at least.** It would catch the 137, and not a skip on one store alone. It would also refuse a run of one project.

**What it doesn't catch:** a scenario that's done, and looks at nothing. That's what planted faults are for.

**Between the lands:** nothing. It's a reporter and three configs.

**Adds:** a reporter and its contract; three short `IsLeftOut`s; one value of `store-setup`. **Reworks:** three configs, `settingsOf`, `packageIntegrationConfig`; the tag of the scenarios that Design 7 names; `writtenOff.test.ts`'s case "itself", which has a test that skips itself pass, and now has it fail. **Takes out:** the skip in `storeVersionSteps.ts`; item 283 from the backlog.

**The guide's pages:** `test-design.md`, beside "skipped where it's written": "**A test that skips itself as it runs fails its run, unless the run was to leave it out** (slice-040b). Which those are is worked out by the package's config, from the test's project, name and tags. A step never decides it alone." And `store-setup:not-json-alone` in its table of tags.

### What it rests on

| It relies on                                                      | The source says                                                                                                          | Where                                                                         | So                                                                                                                                 |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| a test that skips itself keeps the mode `run`                     | only tried, by slice-040, and again by cl-albo1 on 2026-12-30, on Vitest 5.1.2: its mode is `run` and it ends `skipped`  | `writtenOff.ts`, its opening words; the test "itself" in `writtenOff.test.ts` | that's how one is known; the same test, turned round, holds it                                                                     |
| a test left out by a filter has the mode `skip`                   | only tried, by the same two: with `-t`, the test left out has the mode `skip`, and the one that skips itself keeps `run` | `writtenOff.contract.ts`, `runAskedSchema`                                    | a filtered run is judged too; a test of a filtered run holds it                                                                    |
| a reporter can have a run fail                                    | only tried, by slices 031a, 040 and 041: `process.exitCode = 1` at the run's end                                         | `expectedFailures.ts`, `refusedByExit`                                        | done as they do it; a test of a planted run's exit holds it                                                                        |
| not used: Vitest's own setting that a run with nothing done fails | "Pass with no tests" is all it says of `passWithNoTests`                                                                 | Vitest 5.1.2's config, `passWithNoTests`                                      | set aside, as tried by cl-albo1 on 2026-12-30: with it `false`, a run whose every test was skipped, one of them by itself, ended 0 |

## Implementation steps

1. **The contract's commit,** with the new value of `store-setup` and its row in `setsFor`'s table and test.
2. **The judge and the reporter,** with a planted run for each of the first two lines of Done when.
3. **The three `IsLeftOut`s,** each in a helper with its unit tests, and given in its config.
4. **The version 1 step and its scenarios' tags.** A search of `docs/dalbo/features` for "the store is version 1's" finds four: `ALL-21`, `ALL-23` and `INIT-02`, with no `store-setup` tag, and `MIGRATE-02`, which has one and keeps it.
5. **The two faults of Done when, planted and taken out,** in `dalbo` and in `store-tests`; and what's skipped, counted beside the candidate's.

## Validation

- **cl-rv1's fault, in both packages:** the run fails, and names each scenario.
- **On one store alone:** a step that skips on Evolu whatever its tag fails `scenarios-on-evolu-store`, and no other project.
- **A test that skips itself in a package that gives no `IsLeftOut`:** fails.
- **One tagged `not-built:` that's let by:** passes, as today.
- **A filtered run, by name and by project:** passes where its tests do.
- **`pnpm tests:list` ends 0,** and lists as many as before.
- **As many done and skipped as before,** by project, in an ordinary run and in a whole one.
- **Two at once:** it can't stop partway, and keeps nothing, so there's no case of two callers.

## Timings

None is taken.

## Verification record

| What | Command | Result | When |
| ---- | ------- | ------ | ---- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- 2026-12-30, cl-albo1: drafted, for the open candidate, by cl-rv1's find and cl-ops1/1565.
