# slice-040b: a test is expected to pass, and a skip is written beside it

Branch `slice-040b-skips-itself`. Decided by devalbo.

Affects: `packages/vitest-preset/src/expected/`, `src/preset.ts`, `src/index.ts`, `src/tags/tags.contract.ts` (one value of `store-setup`); the configs of `packages/dalbo` (scenarios and stress) and `packages/store-tests`; `packages/dalbo/tests/helpers/sets/`; two feature files' tags; `docs/guide/test-design.md`

**State: approved by devalbo with its contract, 2026-12-30T14:27:37.042Z: "yes" (ask 319), and again with what its two readers found, 2026-12-30T14:48:23.956Z: "i don't think an unnamed test project should be valid; other than that, ok to 40b updates" (ask 321). The second draft, by cl-albo1, 2026-12-30 (UTC): made again round what devalbo said of skips that day; [the first](reviews/plan-draft.first.md) caught a wrong skip, and showed nobody the right ones. Nobody else has read it yet.** Read against the open candidate at `dd5ac87d22313b9ce8776f1ae0574a91a614c677`, which it joins, and `slice-062d.tries` at `e946c5605acc396d21dec1e6a6ec99a35b8d39ed`. slice-040b, `lvZ9CfIn`, a part of slice-040, where the gap was first written down (item 283). Nobody owns it.

## Why this slice

A step can skip its own scenario, and nothing says when it does so wrongly. cl-rv1 made one skip every scenario of two files: all 137 were skipped, and the run ended 0 (cl-rv1/1138). So a whole suite could test nothing and pass, and a landing would go by it.

## Interview

- devalbo, 2026-12-30T14:13:22.067Z, to cl-ops1, asked whether it could wait for a slice of its own: "no, fix in candidate, and i'd like to see if stryker has any utility as well, and include it if it does".

- devalbo, 2026-12-30T14:22:18.519Z, to cl-ops1: "we should have a deliberate skip state that can be seen and confirmed by reader that the test setup and the skip together make sense... passes should be hoped for/expected by default".

## Goal

When a run passes, every test it was to do was done, and anybody can see which weren't, and why, beside the test itself.

## Done when

- [x] **A test is expected to pass.** One that skips itself, with nothing written beside it to say so, fails its run, by name.
      _Shown by:_ `tests/unit/expected/skips/planted.test.ts`, real runs on two stores: a test that skips itself on both, on one alone, or by a hook fails its run, by name.
- [x] **A skip is written where the test is,** beside its setup, so that a reader sees both and can say whether they make sense. No step decides one alone.
      _Shown by:_ the skip is out of `storeVersionSteps.ts`, which throws and says which tag to write; ALL-21, ALL-23 and INIT-02 have `@store-setup:not-json-alone`. What's left are the steps that ask `setsFor`, `isDoneIn` and `store-setup:with-evolu`, each of them written beside the scenario.
- [x] **What's written and what happens agree.** One that's written as not for this run, and passes in it, fails the run too.
      _Shown by:_ the same file, "passes where it isn't for"; and in `dalbo`, the step made to leave none out: the run fails, and names the scenario with `store-setup`.
- [x] **A run says at its end what it didn't do:** how many were skipped, by what's written, and apart from them how many were for another run.
      _Shown by:_ the same file, "passes, and says after Vitest's own count what it didn't do"; `skipsJudged.test.ts`.
- [x] **cl-rv1's fault fails,** in `dalbo` and in `store-tests`; so does a step that skips on one store alone.
      _Shown by:_ planted in a copy of `890820442ad7055e273cdb190c53f51acc5548f4`, whose steps are as now: every scenario skipping, all 8 of those run named; every row, all 13 that an ordinary check does; a step that skips on Evolu alone, the 2 on `scenarios-on-evolu-store` and no other.
- [x] **Every run that passes today still passes,** with as many tests done as before.
      _Shown by:_ every scenario of an ordinary run compared by name and by set of stores, before and after: none that passed is missing or skipped, and none fails. The rows of `store-tests` the same, in an ordinary run and a whole one. **Not compared:** `dalbo`'s scenarios in a whole run, stopped partway for the candidate's own check, which needed the workers; the landing's `check:all` runs them all by these rules.

## Design and contracts

The contract is [skipsItself.contract.ts](skipsItself.contract.ts), with what each shape takes and refuses.

**Three things a test can be, by what's written beside it:**

| It's                  | Written as                                                                 | Today                                                                 |
| --------------------- | -------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| expected to pass      | nothing                                                                    | every other test                                                      |
| skipped, deliberately | `blocked-by:`, `test-phase:by-hand`; `not-built:`, which is run and let by | 28 scenarios, all `blocked-by:slice-002e`; and 68 tagged `not-built:` |
| for another run       | `store-setup:`, a row's tries, `test-phase:daily+`, `test-type:stress`     | most scenarios, on all but one set of stores                          |

The third isn't a skip: it was never asked of this run. So it's counted apart, and the deliberate skips are few enough to read.

1. **The preset judges at a run's end,** by a reporter beside the three it has, in every run, a filtered one too. **It says nothing of what it can't know:** a test under a hook that failed, one that a stopped run never came to, and in a filtered run any skipped by a tag. The first two runs fail already (cl-vk7/997, cl-rp1/1051). **And a project with no name fails its run** (devalbo, 2026-12-30T14:48:23.956Z: "i don't think an unnamed test project should be valid"). Two have none today, both `planted.config.ts` in `vitest-preset`'s own tests, and each is named for what's planted in it (devalbo, the same day: "name our setups"): `planted-expected-failures`, in `tests/unit/expected/`, and `planted-written-off`, in `tests/unit/writtenOff/`.
2. **A package says which of its tests aren't for this run,** by `NotForThisRun`, and answers with the words a reader finds beside the test. A package that gives none has none, and any test there that skips itself fails: that's every package but two.
3. **It's given as the second argument of `packageIntegrationConfig`, and the third of `settingsOf`.** The type's own words say what leaving it out means.
4. **`dalbo`'s scenarios:** the project's name says which stores it runs on, and `store-setup:` which the scenario is for. `setsFor`, there today, says whether they meet. The step asks `setsFor` too. A fault in the step is caught here; one in `setsFor`'s table is caught by its unit test, which has the table written again.
5. **`store-tests`:** a row's tries are in its title, "sqlite, tries 2 to 11", and a title with none is the first try's. `isDoneIn` says whether this run does them. `tries.test.ts` holds each title to its row's tries, by cl-rv1's find of today.
6. **`dalbo`'s stress cases:** one tagged `store-setup:with-evolu`, in a project whose stores haven't Evolu.
7. **The step "the store is version 1's" skips no more: what it knew is written beside the scenario.** It left itself out on the JSON store alone, by its own word, since version 1 had no JSON store, and no reader of the scenario could see that. Its scenarios with no `store-setup` tag get a new one, `store-setup:not-json-alone`: all the stores together in an ordinary check, and SQLite, Evolu and all together in a whole one. That's just where they're done today.
8. **`not-built:` stays slice-041's to judge,** and its line at a run's end is as it is. This one is said just before it.
9. **What a run says,** after Vitest's own count, and nothing where there's nothing to say. The numbers here are made up:

   ```
   skipped, as written beside them: 28 by blocked-by:item-436
   not for this run: 2310 by store-setup, 36 by tries
   not built yet, and failing for that: 8 for item-404, 8 for item-405
   ```

**Three ways I didn't take:**

- **A reason given by the step that skips.** The planted fault would have given its reason 137 times.
- **A new tag for a skip, with a reason in words.** The two we have name what it waits for, a slice or an item, whose own page says why. A third would be for a case that nobody has.
- **Each scenario done on one store at least.** It would catch the 137, and not a skip on one store alone. It would also refuse a run of one project.

**The first skips to be confirmed: the 28 wait for the wrong thing** (cl-ops1/1575). They say `blocked-by:slice-002e`, which a reader would now take for installing dalbo in another repo. By cl-albo1's reading, all 28 are of `slice start` and `slices`, both built, and wait for the same: a git that a scenario can ask, with branches in it. slice-044 has since made one that stands in for git, which other scenarios of `slice start` use. So here each gets the tag of what it does wait for, `blocked-by:item-436`, and that item runs them.

**What it doesn't catch:** a scenario that's done, and looks at nothing: that's what planted faults are for. And whether a written skip still makes sense: that's a reader's to say, as below.

**Between the lands:** nothing. It's a reporter and three configs.

**Adds:** a reporter, two lines at a run's end, and their contract; three short `NotForThisRun`s; one value of `store-setup`. **Reworks:** three configs, `settingsOf`, `packageIntegrationConfig`; the tag of the scenarios that Design 7 names; `writtenOff.test.ts`'s case "itself", which has a test that skips itself pass, and now has it fail. **Takes out:** the skip in `storeVersionSteps.ts`; item 283 from the backlog.

**The guide's pages,** all `test-design.md`:

- Beside "skipped where it's written": "**A test is expected to pass, and a skip is written beside it** (slice-040b; devalbo, 2026-12-30: "we should have a deliberate skip state that can be seen and confirmed by reader that the test setup and the skip together make sense"). No step decides one alone: a test that skips itself, with nothing beside it to say so, fails its run."
- In what a review looks at: "**Each skip the change adds or leaves is confirmed:** the reviewer reads what's written beside the test with its setup, and says whether the two make sense together."
- `store-setup:not-json-alone`, in its table of tags. `docs/dalbo/features/README.md` says the same three things a test can be.

### What it rests on

| It relies on                                                      | The source says                                                                                                          | Where                                                                         | So                                                                                                                                 |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| a test that skips itself keeps the mode `run`                     | only tried, by slice-040, and again by cl-albo1 on 2026-12-30, on Vitest 5.1.2: its mode is `run` and it ends `skipped`  | `writtenOff.ts`, its opening words; the test "itself" in `writtenOff.test.ts` | that's how one is known; the same test, turned round, holds it                                                                     |
| a test left out by a filter has the mode `skip`                   | only tried, by the same two: with `-t`, the test left out has the mode `skip`, and the one that skips itself keeps `run` | `writtenOff.contract.ts`, `runAskedSchema`                                    | a filtered run is judged too; a test of a filtered run holds it                                                                    |
| a reporter can have a run fail                                    | only tried, by slices 031a, 040 and 041: `process.exitCode = 1` at the run's end                                         | `expectedFailures.ts`, `refusedByExit`                                        | done as they do it; a test of a planted run's exit holds it                                                                        |
| not used: Vitest's own setting that a run with nothing done fails | "Pass with no tests" is all it says of `passWithNoTests`                                                                 | Vitest 5.1.2's config, `passWithNoTests`                                      | set aside, as tried by cl-albo1 on 2026-12-30: with it `false`, a run whose every test was skipped, one of them by itself, ended 0 |

## Implementation steps

1. **The contract's commit,** with the new value of `store-setup` and its row in `setsFor`'s table and test.
2. **The judge, the reporter and what's said,** with a planted run for each kind of refusal.
3. **The three `NotForThisRun`s,** each in a helper with its unit tests, and given in its config.
4. **The version 1 step and its scenarios' tags.** A search of `docs/dalbo/features` for "the store is version 1's" finds four: `ALL-21`, `ALL-23` and `INIT-02`, with no `store-setup` tag, and `MIGRATE-02`, which has one and keeps it.
5. **The 28 tags,** from `slice-002e` to `item-436`, with the features' README and the line of `slice-002e`'s e2e tier there.
6. **The two faults of Done when, planted and taken out,** in `dalbo` and in `store-tests`; and what's skipped, counted beside the candidate's.

## Validation

- **cl-rv1's fault, in both packages:** the run fails, and names each scenario.
- **On one store alone:** a step that skips on Evolu whatever its tag fails `scenarios-on-evolu-store`, and no other project.
- **A test that skips itself in a package that gives no `NotForThisRun`:** fails.
- **One written as for SQLite alone, that passes on Evolu** since its step no longer leaves it out: fails, and says what's written.
- **What's said:** each count beside a count of the tags by a search of the files; and nothing where every test was done.
- **One tagged `not-built:` that's let by:** passes, as today.
- **A filtered run, by name and by project:** passes where its tests do, and says nothing of what's skipped by a tag. One that skips itself there is still refused.
- **A hook that fails over several tests,** its own `describe`'s and its file's: the run fails by the hook's error, with no line of ours. A hook that skips them is refused.
- **A run stopped by `--bail`:** no line of ours.
- **A project with no name:** the run fails, though its tests pass, and says which file's it is.
- **`pnpm tests:list` ends 0,** and lists as many as before.
- **As many done and skipped as before,** by project, in an ordinary run and in a whole one.
- **Two at once:** it can't stop partway, and keeps nothing, so there's no case of two callers.

## Timings

None is taken.

## Verification record

| What                                                                                        | Command                                                                  | Result                                                                                                                                                                  | When       |
| ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| the unit tests of `vitest-preset` and `dalbo`, coverage at 100%                             | `vitest run --coverage`, in each                                         | passed, 1,118 and 3,255, on the files as committed at `81e968b54`                                                                                                       | 2026-12-30 |
| faults in the reporter, its judge, and the three rules: 16, then 7 of the approved change's | by a script, in throwaway copies, a control with each                    | 22 caught; one got by, a check that refuses any name with a digit, and has a test since, seen to fail on it                                                             | 2026-12-30 |
| the faults of Done when, in the steps: 5, and 2 controls                                    | the same, by real runs of the scenarios and the rows                     | each fails its run, by name; the controls pass                                                                                                                          | 2026-12-30 |
| every static check                                                                          | `static-checks.sh`                                                       | passed at `5ddce0a36`, with the candidate at `da54615f2` in it, 56 tasks                                                                                                | 2026-12-30 |
| every scenario of an ordinary run, before and after, by name and by set of stores           | the scenarios, on `d68980cd7` and on this branch, each test's state kept | none that passed before is missing or skipped: 42, 37 and 47 on one store and 873 on them together before; 42, 37, 48 and 914 after, the rest being the candidate's own | 2026-12-30 |
| every row of `store-tests`, before and after, in an ordinary run and a whole one            | its integration tests, the same way                                      | 512 and 512, 532 and 532; 11 have a new name, which is slice-062g's, by the merge                                                                                       | 2026-12-30 |

## What went differently from the plan, and why

- **A project with no name isn't always `""`.** In a run's list of projects Vitest calls it by its place, as `0`. A planted run found it, and the contract says so since (cl-rp1/1052, cl-albo1/2607).
- **A scenario is counted once for each set of stores,** as Vitest counts it: the 28 are 112 in a run of all four.
- **`setsFor.ts` moved** to `tests/helpers/sets/which/`, beside the new rule that asks it: its folder was full, at 12.
- **Two listed files came down to no plain types,** `featureWords.ts` and `sets/shown.ts`: a comment in the first named the tag that changed. Five step files give them branded words for it.
- **What one run was asked for is a file of its own,** `runAsked.ts`, out of `writtenOff.ts`, as two reporters ask it now.
- **The run of every package from the repo's root is judged too,** by all four reporters (cl-vk7/1015). It had none, since slice-031h2 made it: Vitest takes no reporter from a project. So a test expected to fail, or skipped with no tag, passed there as well.

## Closeout

## Retro

## Review

## The story so far

- 2026-12-30, cl-albo1: drafted, for the open candidate, by cl-rv1's find and cl-ops1/1565.
- 2026-12-30, cl-albo1: made again, by devalbo's words of 14:22:18.519Z and cl-ops1/1574. The first was asked of devalbo, and not answered.
- 2026-12-30T14:27:37.042Z, devalbo: approved, with its contract.
- 2026-12-30, cl-albo1: read by its builder, cl-rp1 (1051), and its reviewer, cl-vk7 (997). Four cases added in which it says nothing, and the 28 given what they wait for.
- 2026-12-30T14:48:23.956Z, devalbo: approved again, but for a project with no name, which I'd let be, and which now fails its run. So the shape is as it was first approved.
- 2026-12-30, cl-albo1: a project's name of digits alone is none, by cl-rp1/1052: Vitest calls one with no name by its place in the list.
- 2026-12-30, cl-rp1: built, by the contract at `87c2608f8320e2d1c533a4992c68a06af5fa5202`, with the candidate at `3e4db83228c40e24af755e5c64d703db3b7d801e` in it.
- 2026-12-30, cl-vk7: sent back with two (1015): a test of `lint`'s that held the blocked to no line, and the root's run. Both mended by cl-rp1.
