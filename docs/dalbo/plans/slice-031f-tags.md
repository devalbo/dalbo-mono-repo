# slice-031f: one list of the scenarios' tags, and Vitest filters by it

Branch `slice-031f-tags`. Owned by clanker-d-albo1, `cl-albo1`; built by clanker-vk7, `cl-vk7`; checked by clanker-rv1, `cl-rv1`. Decided by devalbo.

Affects: `packages/vitest-preset`; each package's vitest configs; `packages/dalbo`: the scenarios' config and steps; `docs/dalbo/features/`; the guide's Gherkin page

**State: approved** by devalbo, 2026-12-22 (ask 42): "other than these comments, i'm good with slice 31f". A subslice of slice-031, which slice-031e waits for (devalbo, 2026-12-22: "and if we need to figure out a tag schema for this project before we can do this, that's fine... it's just a blocking subslice"). After 031a, which changes the expected-failure marks, and 031b, which lands with nothing else building. **slice-031f** (`_-_mRaBP`), added 2026-12-22.

## Why this slice

Vitest filters by its own tags, combined (`a && !b`), and refuses a tag its config doesn't define. quickpickle only writes tags into titles. So the tags need one list, and today there's none.

**Counted on `main` at `f125945f`, by a script over the feature files:**

- **IDs:** about 400. **31 are used twice:** 29 across two files (`LABEL`, `PAGES`, `SCAN`), 2 within one file (`LABEL-06`, `CLANKER-03`). The guide's rule 9 says unique. None is missing one: 9 Outlines have no ID tag, and each has an `id` column, an ID a row (looked at 2026-12-22; the first count, 29, missed IDs like `IMPORT-R8`).
- **Which stores:** `parity`, `trio`, `json-store`, `no-json-store`, `one-store`, `storeless`. Six, read in four step files.
- **State:** `e2e` 28 times, `fails` once, `fails-sqlite` once; `designed` and `by-hand` are in the guide and used nowhere.
- **Subject:** `refusals`, 18 times, all in few files; nothing else.

## Interview

| When       | Asked                 | Answered, in their words                                                        | Leads to     |
| ---------- | --------------------- | ------------------------------------------------------------------------------- | ------------ |
| 2026-12-22 | How are tags named?   | "it would be good to have predictable formatting expectations for queryability" | Design 1     |
| 2026-12-22 | Which are required?   | "none of these should be required, right?"                                      | Design 3     |
| 2026-12-22 | When does a test run? | "each higher grouping should include cases below it"                            | Design 4     |
| 2026-12-22 | Approved?             | "other than these comments, i'm good with slice 31f"                            | the whole    |
| 2026-12-23 | Its contract?         | "1 - ok" (ask 65)                                                               | the contract |

Each other answer is quoted beside what it decided, below.

## Goal

Any test, of any kind, can be found and run by what a person decided about it: its slice, its ID, its command, its type, when it runs. One list says which tags there are, and `pnpm check` refuses a wrong one.

## Done when

- [x] Each filter in Design 10 runs what it says and no more, counted against the files.
- [x] The check fails on each of Design 8's faults, planted.
- [x] The same scenarios run, and the same are skipped, on each store set as before: by name, through the script's old and new IDs, not by a count (cl-rp1/252#4).
- [x] No dependency added, but `vite` 8.4.1 to the preset, the version Vitest has here (devalbo, 2026-12-23: "yes"). Reviewed and approved at its head; `pnpm check` passes.

## Design and contracts

**The contract is what's built to,** `docs/dalbo/system-of-record/slices/slice-031/031f-tags.contract.md` and `.ts` on `records`: where it and this differ, it's right.

**Settled with devalbo,** 2026-12-22, the IDs "good enough for now".

1. **Every tag is `group:value`,** one form and no exceptions: words joined by `-`, a case's ID in capitals, and a `+` at the end of a `test-phase`. No other mark, so nothing in a tag means something to Vitest's filter.

2. **A tag says what a person decided and a run can't find out.** What a run can see for itself, how each command exited, how long it took, which stores it had, is the run's to record, not a tag's to claim. So there's no tag for exits.

3. **The tags. None is required** (devalbo: "none of these should be required, right?").

   | Group         | Says                                                                          | Every value, as it's written                                                                                                                                                                                                                                                                                                                                    | Left out                                                           |
   | ------------- | ----------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
   | `slice`       | the slices it was written for, or changed by                                  | `@slice:012d`, any slice's; more than one allowed                                                                                                                                                                                                                                                                                                               | not known                                                          |
   | `test-id`     | which test it is, for good: one more way to name it, beside its file and line | by its type (3a)                                                                                                                                                                                                                                                                                                                                                | known by its file and title, so a rename starts its history afresh |
   | `command`     | what it tests                                                                 | `@command:sliks-tx`, any of the catalog's; `@command:commit-msg` `@command:secrets-scan`                                                                                                                                                                                                                                                                        | not known                                                          |
   | `test-type`   | what type of test                                                             | `@test-type:unit` `@test-type:property` `@test-type:seams` `@test-type:integration` (the scenarios too) `@test-type:e2e` `@test-type:stress`                                                                                                                                                                                                                    | by its folder                                                      |
   | `test-phase`  | the first step it runs at; every later one runs it too                        | `@test-phase:check+` `@test-phase:daily+`; `@test-phase:by-hand`, off the ladder                                                                                                                                                                                                                                                                                | by its type                                                        |
   | `blocked-by`  | what has to come before it can run                                            | `@blocked-by:slice-002e`, any slice's; `@blocked-by:item-12`, a backlog item                                                                                                                                                                                                                                                                                    | nothing blocks it                                                  |
   | `flaky`       | it has failed with nothing wrong, or may; what it seems sensitive to          | `@flaky:unknown` `@flaky:load` `@flaky:timing` `@flaky:order` `@flaky:relay`                                                                                                                                                                                                                                                                                    | not known to be                                                    |
   | `store-setup` | which stores it's set up with (3b)                                            | `@store-setup:any` `@store-setup:each` `@store-setup:all-together` `@store-setup:sqlite-and-evolu` `@store-setup:with-sqlite` `@store-setup:with-evolu` `@store-setup:with-json` `@store-setup:without-json` `@store-setup:folder-lock` `@store-setup:single` `@store-setup:sqlite-only` `@store-setup:evolu-only` `@store-setup:json-only` `@store-setup:none` | `any`                                                              |
   - **The same on every kind of test** (devalbo: "it's not very common to tag unit tests and only sometimes used for integration tests, but i'd like these tags to have same intent/semantics/usage across the gamut of test possibilities"). One list, one meaning, one check. In Gherkin it's `@slice:012d` above a scenario, a Rule or a Feature; in TypeScript, `{ tags: ["slice:012d"] }` on a `test` or a `describe`. Most tests carry none.
   - **Tags add up, and nothing overrides** (tried: Vitest gives a test its `describe`'s and its own, as quickpickle does a Feature's). So a group that takes one value is said once on the way down, and twice is refused. It replaces "the nearest wins" (cl-rp1/252#1), which Vitest doesn't do in TypeScript. `facts-copy.feature`'s `@parity` goes from the file to its scenarios, all but COPY-09.
   - **Only what's written is a Vitest tag.** What's left out is filled in where the reports are read (item 215), by one rule for every kind: the type by the folder, when it runs by the type. To run one type, run its config, as now.
   - **Not for a whole TypeScript file at once:** Vitest's `@module-tag` comment takes no `:`. A `describe` does it.
   - **`slice` is beside `test-id`, not in it:** a later slice changes a test; the halves of one slice number apart, which is how some of the 31 repeats came; and messages say TX-02.
   - **3a. A test's ID has the form of its type,** a feature file's scenarios one of their own (devalbo: "branded type format should probably be per test type"), a brand each, and `TestId` is any of them:

     | Type                   | Form                                                         | Such as                             |
     | ---------------------- | ------------------------------------------------------------ | ----------------------------------- |
     | any, in a feature file | capitals, then a number, a letter before or after it allowed | `TX-02`, `IMPORT-R9a`, `LABEL-08c1` |
     | `unit`                 | `U-` and words                                               | `U-JOURNAL-TORN`                    |
     | `property`             | `P-` and words                                               | `P-RENDER`, as now                  |
     | `seams`                | `S-` and words                                               | `S-LOCK-HELD`                       |
     | `integration`          | `I-` and words                                               | `I-STORE-REFUSED`                   |
     | `e2e`                  | `E-` and words                                               | `E-SLICE-WHOLE`                     |
     | `stress`               | `T-` and words                                               | `T-MANY-WRITERS`                    |
     | in a `shared-test/`    | `C-` and words                                               | `C-WRITE-TWICE`                     |

     One of another type's form is refused.

   - **3b. The store sets each value means.** slice-033 brings three tags `main` hasn't, `@holds-sqlite`, `@holds-evolu` and `@folder-locked`, some with `@one-store`, so one value has to say both. `with-` is every set that store is in; `-only`, that store and no other (cl-rv1/357#1, 37 scenarios counted):

     | Value                                    | Runs on                                                                              |
     | ---------------------------------------- | ------------------------------------------------------------------------------------ |
     | `any`, `each`                            | SQLite, Evolu and JSON alone, and all together                                       |
     | `with-sqlite`, `with-evolu`, `with-json` | that store alone, and all together                                                   |
     | `sqlite-only`, `evolu-only`, `json-only` | that store alone                                                                     |
     | `without-json`                           | SQLite alone, Evolu alone                                                            |
     | `single`                                 | each of the three alone                                                              |
     | `folder-lock`                            | Evolu alone, JSON alone, all together: whose writes take that lock                   |
     | `all-together`                           | every store dalbo has, kept the same: three today (devalbo: "it presumes 3 forever") |
     | `sqlite-and-evolu`                       | those two, kept the same                                                             |
     | `none`                                   | once, opening no store                                                               |

     **`any` and `each`** (cl-rv1/357#3): `any` is a command's own scenario, whichever store it's on, so an ordinary check runs it on all together, once, and `check:whole` on all four. `each` is one that has to be seen on every store, so every check runs it on all four. What an ordinary check runs is slice-031d's.

   - **`test-type` says the type, and the folder is only the usual answer** (devalbo: "tests can be grouped in a non-unit test folder and be sorted out later"). Left out, it's the folder's. Written, the tag is right, so a test may start in any folder but `tests/unit/` and be moved later; `test-type:*` finds those waiting to be. **`tests/unit/` alone is strict:** nothing in it is tagged another type, since coverage counts what's there. That's what's left of "it should be a conflict if a test type and its folder don't agree". An ID's form follows its type.
   - **`flaky` changes nothing about the run:** the test runs, and fails when it fails; no second try, and no pass by excuse. It's for finding them, `flaky:*`, when there's time to look, and to see what's common among them. Item 215's script says which failed on one run and passed on another at the same commit, so which to tag, and which tagged have been steady since.
   - **A tag may be for a while** (devalbo: "it's OK to use tags for a while, when they're useful (e.g. going through a migration) and then retiring them, as long as they've been specified"). It's a row in the table before it's used, with what ends it in the row: a slice, an item or a date. Once ended it's taken off every test, and its row stays, marked retired with what took its place; a retired tag on a test is refused, saying so.
   - Today's feature files are all integration and stay where they are, a file a command. `docs/dalbo/features/e2e/` is for goals that take several commands, and `stress/` for slice-031e's; `pnpm check`'s scenario config leaves out both, `e2e/` until it's wired (cl-rp1/253#6). **The 28 tagged `@e2e` stay with their command:** the guide's rule 9 has that tag mean "needs real git", so they're `test-type:integration`, waiting on slice-002e; each is read, in case one is a journey.
   - **File and line work too.** They do for TypeScript. For a feature file they don't today: Vitest gives the line of the code quickpickle makes, 318 for one in a file of 294 lines. The plugin puts it right, by a source map from each generated test's line to its scenario's: tried by cl-rp1 (msg 253), some 20 lines, and `a.feature:34` ran that one alone. Its test has an Outline with two `Examples`.
   - **Clankers suggest tags, and use them** (devalbo: "i love the idea of clankers suggesting and using tags to help with their own development and patterns, especially since work/patterns on a slice could be useful/be leveraged for the future"). A plan names the tests there already for its command and its slices, found by tag, and what it takes from them. A hand-off may suggest a group or a value, with the question it would answer and three tests it fits; they're decided together at the slice's close, and one taken is a row in the list.
   - **`about` is gone:** devalbo: "seems like it's trying to overfit a feature type concept". The command, the type and the file's name say it.

4. **When a test runs, its phase: `check`, then `daily`.** The group is `test-phase`, by devalbo's "maybe we need a test-phase concept for runs-on?": beside `test-type` it reads as what it is, and `runs-on` could be taken for a machine or a store. The `+` says every later one runs it too (devalbo: "each higher grouping should include cases below it").
   - **`check+`, one that fails every time something's wrong.** Too slow for a check is a reason to make it faster.
   - **`daily+`, one that fails only sometimes,** so it's tried many times.
   - **None for a landing** (devalbo, 2026-12-22: "i don't think we need tests marked for landing... that's implied by being on the verification branch"). Before a slice lands, everything `check+` is run whole on its branch, from no cache and on every store set (slice-031d). That's how the check is run there, and no test says it.
   - **The type gives the usual phase:** `stress`, `daily+`; every other, `check+`.
   - **How hard it's tried is the run's, not a tag:** seeds, tries, and which store sets. A property test runs a few cases in the check, more in the whole one, most in the daily.

5. **Branded, and one source** (`packages/vitest-preset`): `TagGroup`; a schema of values for each group; `TestTag`, made by `tagOf(group, value)` or parsed from a file, and nothing else. The plugin, the config's list, the steps and the check read it, and the guide's table is held to it by a test.

6. **What's renamed, by a script, in one commit:**

   | Now                       | Then                                                                                                                                  |
   | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
   | `@TX-02`                  | `@test-id:TX-02`, and its `@slice:…` where the landing that brought it in says                                                        |
   | `@parity`                 | `@store-setup:sqlite-and-evolu`, or `@store-setup:none` where no store is opened (26 of 63), read one by one                          |
   | `@trio`                   | `@store-setup:all-together`                                                                                                           |
   | `@json-store`             | `@store-setup:with-json`                                                                                                              |
   | `@no-json-store`          | `@store-setup:without-json`                                                                                                           |
   | `@one-store`              | `@store-setup:single`; with `@holds-sqlite`, `@holds-evolu` or `@json-store`, `@store-setup:sqlite-only`, `evolu-only` or `json-only` |
   | `@holds-sqlite`           | `@store-setup:with-sqlite`                                                                                                            |
   | `@holds-evolu`            | `@store-setup:with-evolu`                                                                                                             |
   | `@folder-locked`          | `@store-setup:folder-lock`                                                                                                            |
   | `@storeless`              | `@store-setup:none`                                                                                                                   |
   | `@e2e`                    | `@blocked-by:slice-002e`: they need real git, and are integration tests                                                               |
   | `@designed`               | `@blocked-by:` the slice that builds it                                                                                               |
   | `@by-hand`                | `@test-phase:by-hand`                                                                                                                 |
   | `@fails`, `@fails-sqlite` | gone already: slice-031a mends what they marked, and refuses the mark. START-31b keeps `@blocked-by:slice-002e`                       |
   | `@refusals`               | gone: how a command exits is read from the run                                                                                        |

7. **IDs made unique:** 31 are used twice, for different cases. The build's file takes a prefix of its own; the contract's keeps its ID. Old and new are listed in the hand-off.

8. **A check in `pnpm check`** refuses what's wrong, never what's missing: in `tests/unit/`, another type than `unit`; an ID of another type's form; a retired tag; a tag not of the form, or of no group in the table; two on the way down where it's one; an ID written twice; a command that isn't the catalog's. **The catalog is the one in the code,** `packages/dalbo/src/catalog/`: the guide's is on `records`, which a branch hasn't. The preset can't import `dalbo`, so it holds the form, and `dalbo` gives the check its commands. It counts what has no `test-id`, and refuses nothing for it.
   - **It reads every package's tests** (eight, since slice-031b), and the features.
   - **It reads the source,** not Vitest's list: one ID on a `describe` is on every test in it, and each scenario runs on several store sets, so what's judged is where a tag is written (cl-rp1/253#5).
   - **Whether a slice or an item is there** isn't its to say: they're on `records`, which a branch hasn't (cl-rp1/253#3). It holds their form; a script over both, in the dailies, says which aren't there.
   - **Vitest's own list of tags is made from the files,** so it never stops on a wrong one. The brand does, as each is read.

9. **What stops a tagged test from running is Vitest's own setting for the tag** (cl-rp1/253#1, tried on both kinds): in the config's list a tag may carry `skip`. Not quickpickle's `skipTags`, which takes whole names and Gherkin alone; not a filter in the config, which one on the command line replaces.
   - **`blocked-by:…`** is skipped. No tag makes a test pass by failing: slice-031a refuses one (devalbo, 2026-12-23).
   - **Which run it is, is `DALBO_TEST_RUN`, and it comes with this slice,** `check` or `daily`; slice-031d adds `whole`. Without it, from here till 031d, a property test tagged `daily+` would be skipped everywhere and run nowhere. **So this slice sets it in the dailies too:** `run-parts.py`'s part 5, the property tests, runs with `DALBO_TEST_RUN=daily` till slice-031e's `pnpm daily` does. **It's an input of every test task from here on,** or a daily would take a check's pass from the cache (cl-rp1/263#5).
   - **`test-phase`:** each step's config skips the later steps' values, and `by-hand`.

10. **The plugin gives Gherkin's to Vitest;** TypeScript's are there already. Tried on four scenarios and five tests, `+`, `*`, `&&` and `!` among them. A row of an Outline can't be asked for alone.

| To find                   | `--tagsFilter`                                                |
| ------------------------- | ------------------------------------------------------------- |
| what covers a slice       | `slice:012d`                                                  |
| one case and its variants | `test-id:TX-02*`                                              |
| what's blocked            | `blocked-by:*`                                                |
| what the check leaves out | `test-phase:daily+ \|\| test-phase:by-hand \|\| blocked-by:*` |

A filter finds what's written: a stress test, at `daily+` by its type and with no tag for it, isn't among the last row's.

11. **Results are read from the reports, with no database** (devalbo: "just store stuff in report for now... querying across reports has been good enough in the past"). Vitest's JSON report has each test's tags, state and duration in it. A small file of each full run is kept, as bfg does, and a script reads across them: backlog item 215.

### Examples

| Scenario                                                        | Now                               | Written                                                   | The run records                               |
| --------------------------------------------------------------- | --------------------------------- | --------------------------------------------------------- | --------------------------------------------- |
| `sliks-tx`: "to two agents, a poll line each"                   | `@TX-02`                          | `@slice:012d @test-id:TX-02`                              | exits 0                                       |
| `label`: "the same response twice"                              | `@LABEL-07 @refusals`             | `@slice:012c @test-id:LABEL-07`                           | exits 2                                       |
| `facts-copy`: "a fact in SQLite alone, copied to the other two" | `@COPY-09`, `@parity` on the file | `@slice:003a3 @test-id:COPY-09 @store-setup:all-together` | exits 2, then 0: refused, its advice followed |
| `slice-start`: "the plan it wrote"                              | `@START-02 @e2e`                  | `@test-id:START-02 @blocked-by:slice-002e`                | nothing: it doesn't run                       |
| `common`: "run again, as SQLite's refusal says"                 | `@ALL-09c @parity`                | `@test-id:ALL-09c @store-setup:sqlite-and-evolu`          | exits 2, then 0: refused, its advice followed |

## Implementation steps

First, in a commit of its own, the lint's fences and their test (the contract). Then: 1. The brands and the table of groups. 2. The script, and its renames in one commit; IDs made unique. 3. Each file's `command`; `@parity` read one by one. 4. The plugin and the config. 5. The check. 6. The guide's page.

## Validation

The contract's cases, TAG-01 to TAG-11 and FENCE-1. cl-rv1 takes the scenarios' reports on each store set at the commit this starts from, and compares them by name after the renames. `pnpm check`, whole, at the head handed off.

## Timings

- The check of the tags, alone: 0.9 seconds, 510 scenarios and 1,994 tests read.
- The scenarios on all four store sets, after the renames: 9 m 43 s, with a load of 38 to 49 from other work.
- `pnpm check`, whole: not run yet; it's run at the head handed off.

## Verification record

| Step                                       | Commit     | Verified by                                                                                                                                               | Came back                                                                           |
| ------------------------------------------ | ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| 1, the fences                              | `d8300044` | FENCE-1, 260 rows; the old config planted                                                                                                                 | on the old config 53 rows wrong; with the fences, none                              |
| 3 and 4, the list, what reads it, the runs | `c12e94ec` | TAG-01 to TAG-07, TAG-11                                                                                                                                  | pass; coverage 100%                                                                 |
| 5, the renames                             | `5ebaf431` | the scenarios on every store set, 1,770 passed and 814 skipped, each title's number of sets against its old tags' (cl-vk7's own look; TAG-09 is cl-rv1's) | the same, but for the 26 now on SQLite's set                                        |
| 6, the check                               | `30e89446` | TAG-08; four faults planted; TAG-10, by a planted property test                                                                                           | each fault said; skipped in a check, run in a daily, neither from the other's cache |
| 7, faults in the new code                  | `104efd15` | 16 planted, one at a time                                                                                                                                 | 15 caught; the 16th had no case, and has one now                                    |
| all of it                                  | `35cba672` | `pnpm check --force`                                                                                                                                      | passed, 45 tasks, 11 m 8 s; the scenarios 1,770 passed and 814 skipped              |

## What went differently from the plan, and why

- **`TagsReport` takes the retired tags as a third word,** the list's own where it isn't given, so what replaces one can be said. **`TAG_RETIRED` is asked before `TAG_NOT_KNOWN`,** since a tag that has ended may be out of the list.
- **23 scenarios have no `slice`:** they came in at `55890f59`, whose name has two slices, so the landing doesn't say which.
- **Notes in the features that named an old tag name the new one.** No scenario's words changed.
- **`vitest list` leaves out a skipped test that an imported `shared-test/` declares.** By default it reads files as text; told to run them, it leaves out all that's skipped. TAG-07 has it as it is.
- **TypeScript is read by Vite's `parseSync`, not `parseAst`,** which Vite marks deprecated and the lint refuses. So `packages/vitest-preset` depends on `vite` 8.4.1, the one version the repo has (devalbo, 2026-12-23: "yes", cl-vk7's ask 13). Both gave the same tree on all 505 test files.
- **A Feature and each Rule are given their own lines too,** not a scenario's alone: one left at its line in quickpickle's code was run for a scenario at the same line in the feature.
- **The plugin gives Vitest a hash of its own code** for the files Vitest keeps on disk, whose key leaves out a workspace package's code.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-22:** drafted by cl-albo1.
- **2026-12-22:** devalbo: the group in the name, one form, consistent over every dimension, and willing to rename. Designed again.
- **2026-12-22:** devalbo asked for examples first. They changed it: `parity` and `trio` aren't one thing, as the draft had said; `outcome` had no word for an exit of 1, and is `exit` now, read from the steps; two files can share a command, so it's written once a file.
- **2026-12-22:** agreed by cl-rp1 (msg 252), its five in.
- **2026-12-22:** devalbo, of its examples: a slice for each test; `kind`, `state` and `exit` not clear; then "yes, the ladder matches, update the 31f concept (still working through)". `kind` and `state` are `type`, `runs`, `blocked` and `expect` now.
- **2026-12-22:** devalbo: `test-id`, `test-type`, `runs-on:check+`, `blocked-by` a slice; pass never written; no `about`; exits as a pattern; nothing required; and a database of each run's cases (item 215).
- **2026-12-22:** devalbo: the same meaning on every kind of test. Tried in TypeScript: tags add up, so "the nearest wins" is gone.
- **2026-12-22:** devalbo: `test-id`, its form by where it's written; the ladder always includes what's below; the folder and the type agree; reports and no database; clankers suggest tags.
- **2026-12-22:** settled with devalbo; slice-031e's tags brought to it.
- **2026-12-22:** agreed by cl-rp1 (msg 253), its three that block and three that ride written in. slice-033's three store tags added, found by cl-albo1 and, apart, by cl-rv1 (msg 357), whose names for them these are.
- **2026-12-22:** **approved by devalbo** (ask 42), "other than these comments, i'm good with slice 31f", with these written in: `test-type` over the folder; `test-phase` for `runs-on`; `all-together` for `trio`, and so `sqlite-and-evolu` for `pair`; `flaky`; `each-with-json` gone; a tag may be for a while.
- **2026-12-22:** `fails-with` added to the table (cl-rp1/254#4): slice-031a, approved before this, has it already, and the check would have refused it.
- **2026-12-22:** `landing+` taken out, by devalbo: the slice's branch says it.
- **2026-12-22:** read with the other five by cl-albo1 ([review](reviews/whole/by-cl-albo1.md)): `DALBO_TEST_RUN` comes here; START-31b isn't made to run; `expect:fail` as a TypeScript tag, tried; the catalog is the code's.
- **2026-12-23:** cl-rp1/263#3 to #5 in: `fails-with` only beside `expect:fail`; the phases' `skip` first; `DALBO_TEST_RUN` set in the dailies and an input of each test task.
- **2026-12-23:** `expect` and `fails-with` taken out: no test is expected to fail (devalbo: "yes", ask 52). cl-rp1/263#3 and #4 go with them.
- **2026-12-23:** devalbo: "yes, let's do 31f", built by cl-vk7 and checked by cl-rv1. Its [contract](031f-tags.contract.md) written, and tried on slice-031b's tree. Two things it corrects: `CLANKER-03` isn't two cases but a second ID on two scenarios, so it comes off; and the guide's table can't be held by a test on a branch, so a daily script does it.
- **2026-12-23:** cl-rv1's reading of the contract (msg 379), its six in. An e2e and a stress test in TypeScript had no form of ID: `E-` and `T-`.
- **2026-12-23:** cl-vk7's (msg 330) and cl-rp1's (msg 301), fifteen, all in. Found by both, apart: a tag on a shared test would have stopped each store's run. cl-rp1 approves with its four in as asked.
- **2026-12-23:** **the contract approved by devalbo** (ask 65): "1 - ok".
- **2026-12-23:** cl-rp1's three riders on slice-031b's fences (msg 303) are its first commit, by cl-albo1.
- **2026-12-23:** slice-031b landed at `787e31c3`, so nothing is in its way. This put in the form `slice start` takes; the design isn't changed.
- **2026-12-23:** built by cl-vk7 to step 7, but for the parser (ask 13), and then the whole check. The renames, `@parity`'s 66 and the 23 are listed in `slices/slice-031f/renamed.md` on `records`.
- **2026-12-23:** cl-rv1/387, by the contract at `8f4851c1`: MIGRATE-06, 07, 12, 13 and 14 are `all-together` too, six with COPY-09. All 16 of the tests tagged so pass on the paired set, set up by their own steps.
- **2026-12-23:** by cl-albo1/932 and the contract at `87f9bed8`, a run's list has every value of the four closed groups. cl-rv1's 22 rows are in the fences' table (cl-rv1/392).
- **2026-12-23:** cl-rv1/394's two: `and`, `or` and `not`, in any case, are left out of a run's list, since Vitest stops on them; an empty tag is said to be not read, where it stopped the run (found adding cases to theirs); and a test whose options and function are both names is said to be not read.
- **2026-12-23:** the whole check passed at `35cba672`, `pnpm check --force`, 45 tasks in 11 m 8 s; only this plan has changed since. cl-rv1 has compared every scenario by name on each store set (cl-rv1/396).
- **2026-12-23:** signed off by cl-rv1 (cl-rv1/399), who counted Design 10's filters over the real features, and approved for `main` by cl-rp1 (cl-rp1/327), both at `ad304967`; only this plan has changed since. One rides, a time limit given by name: slice-031d's step 1.
- **At the merge and the land:** `pnpm install --offline --frozen-lockfile` in the candidate before its check, in the main checkout after the land, and in each worktree that takes `main` in, or no test runs: the preset needs `vite` (cl-rp1/327#1).
- **Next:** devalbo's land.
