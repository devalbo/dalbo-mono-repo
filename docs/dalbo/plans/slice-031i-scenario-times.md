# slice-031i: where each scenario's time goes, kept at every full check

Branch `slice-031i-scenario-times`. Decided by devalbo.

Affects: `packages/dalbo`: what a command says of its own time, and the scenarios' helpers; `packages/vitest-preset`: the times put together, compared and kept; the root's `package.json`

**State: the fifth version, by cl-albo1, 2026-12-29, amended by devalbo's own words, 16:22 to 16:25 UTC; being built by cl-rv1, and to land as soon as it's reviewed.** It keeps a history and judges nothing: no runs of its own, no scenario named as slower, no list of what to change, by devalbo's words of that afternoon (cl-ops1/1397). The fourth was approved by devalbo, 2026-12-29T13:31:29.663Z, "yes" (ask 254). The fourth changed Design 6 and `scenarioTimes.contract.ts` alone: the times by step and by command are kept too (cl-rv1/1016). The third was approved by devalbo, 2026-12-28 (UTC), "yes"; all four readers have said yes, cl-rv1 with one thing put in as cl-rv1 worded it; read against `main` at `8b206508`, which has slices 033d and 052a, the two it was to come after; both contracts pass there. All that they found is in it. Its definition of done is agreed. Built after slice-033d, whose way of timing a command's steps it uses.

## Why this slice

The scenarios are 16 of a landing's 19 minutes: 2,256 runs, 203 minutes added up. Nobody can say what they go on, now or at any landing before.

## Interview

- devalbo, 2026-12-27, to cl-ops1: "tell albo1 to add slice soon to instrument scenarios better and how to improve performance".
- devalbo, 2026-12-27: "i don't want to assume we'll only be tooling slices"; of what done means: "yes".
- devalbo, 2026-12-28: "aren't we keeping this type of info on a per landing basis for historical comparison so we can compute the differences?".
- devalbo, 2026-12-29T16:22:25.083Z, to cl-ops1: "why do we need timed runs for 31i? i'd rather not reserve machine for pristine timings... getting rough measurements as they happen is fine for now".
- 16:23:16.286Z: "stop being so interested in timings as gates".
- 16:24:32.353Z: "we should be able to find scenario improvements based on historical behavior, not specifically go "looking for slow ones"... this is a bad approach for general coding where the value of "optimum" in all situations is not clear".
- 16:25:46.913Z: "to me, the value of 31i is being able to record the info, get it merged so we start getting "real world" timings as we're doing other work".

## Goal

```text
$ pnpm scenarios:times
2,256 scenarios, 203 min added up, at 93f24a25        (made-up numbers)

WHERE IT WENT                    MIN     %
setting up                       121    60
  starting dalbo                  70    34   6,100 times, 0.69 s each
  in the stores                   31    15
  …
what's tested                     74    36
clearing away                      8     4

$ pnpm scenarios:times historic/scenario-times --between 797d5ffc… 93f24a25…
start.feature, START-04, on evolu: started dalbo 5 times, where it was 3
the middle scenario took 1.3 times as long; the load was 9, where it was 4
```

## Done when

- [x] **After a full check, anyone can see where each scenario's time went:** how many times it started dalbo; how long went on starting it, in the stores, in what stands in for git, and on waiting for the computer; and its setting up, beside what it tests.
- [x] **The parts add up to the scenario's whole time,** to within a tenth.
- [x] **The numbers are kept at every full check,** with the load and the workers it had, and any two can be put beside each other.

**What isn't part of it:** saying which scenario is slow, or what to change. An improvement is proposed where the history shows something worth changing, with its reason, when it does.

## Design and contracts

### The subslices

This is one. A builder, and a reviewer who isn't the builder.

### The design

Contracts: [commandTimes.contract.ts](commandTimes.contract.ts), a command's; [scenarioTimes.contract.ts](scenarioTimes.contract.ts), a scenario's, and what's kept.

1. **Each dalbo that a scenario starts says where its own time went,** a line of JSON added to the file that `TEST_DALBO_TIMES_FILE` names, as it ends. Every bin of dalbo's does, `scrubCheck`, `commitMsg` and the poll hook too. Read under `TEST_DALBO_STORE_DIR` alone, as each test's setting is, so no real run has it. **Never on stderr,** as `DALBO_TIMINGS` is: scenarios hold stderr to be what they say.
   - **Under a test's store nothing is watched today,** so this turns on the keeping of steps, and nothing else of slice-033d's: no report, no timer, no line. Where a scenario sets a trouble limit as well, each reads a copy of its own.
   - **Each step is given its kind where it's timed,** a lock, a program, a store or neither, so a new label can't be missed.
2. **A command's time is in six parts, in no two at once,** so they add up by how they're made:

   | Part              | From                                                                              |
   | ----------------- | --------------------------------------------------------------------------------- |
   | starting          | the test's start of it, till the command itself begins: Node, and our code loaded |
   | waiting for locks | the locks' own times                                                              |
   | in programs       | git, by what stands in for it, or any other                                       |
   | in the stores     | open, read, write, close, any of them going                                       |
   | its own work      | what's left between its beginning and its last line                               |
   | ending            | from its last line till it's gone                                                 |

   Where two go at once, the higher in the table has the time. slice-033d's steps know when each began and ended, so nothing is timed twice over. The first and the last are the test's to measure, which knows when it started it and when it was gone.

3. **Waiting for a core is a second cut, beside the six and not among them,** by two numbers that Node has (cl-rv1/909): how long its event loop had nothing to do, and how long the main thread had a core. **What's left of a command's time is wanting a core,** with any disk waited for the sync way in it, as `node:sqlite` does. Tried by cl-rv1: a loop that needs 960 ms of a core took 2,094 beside two busy processes a core, 1,127 of it wanting one. **It's the least it wanted:** a computer too busy to wake a dalbo that has what it waited for shows as nothing to do. A program waited for the sync way, as the poll hook, `commitMsg` and `scrubCheck` do, comes off it. So does a wait for SQLite's lock, which stops the thread as well (cl-rp1/951).
4. **A scenario's time is in four:** setting up, till its first `When`; what's tested, from there; what's looked at as it ends, as its stores compared; and clearing away. By quickpickle's own `BeforeStep` and `AfterStep`, and which step is a `When` is from the feature, read as its tags are. One with no `When`, some 3 of 633, is all setting up. In each: the commands' six, and **the test's own,** as a store it opens itself or a page it reads. Two commands at once share the time by the same table; one that's killed, or a program that isn't dalbo's, is `not said`. A relay started for a scenario is beside it, and in no part.
   - **What's in no part at all is said, `not told`,** and never spread over the others. Over a tenth of a scenario, and its line says so.
   - **A dalbo held on purpose** while a later step works is marked on its scenario, since its time is the hold's.
   - **Loading a feature's file and its steps,** once for each set of stores, is in no scenario: it's said beside the total. One that a set skips isn't counted.
   - **Every place a step starts dalbo goes through `realDalbo.ts`,** but two: `commitMsgSteps` and `secretsScanRepo`, which are given the same start and end.
5. **It's on in the whole scenarios alone,** `check:all` and the daily, whose times are the ones kept. An ordinary check and `quick` are as they are.
6. **`pnpm scenarios:times` puts them together:** by part, in the parts' order; and by feature, by dalbo's command and by set of stores, in the order of their names. **It ranks nothing and names none as slow.** Each scenario's and each step's are in what's kept, for whoever has a question of them.
   - **`--keep <folder>` writes every scenario's times for the commit,** `scenario-times.json`, in `historic/scenario-times/<commit>/`, a folder of its own, since `counts:trend` refuses one with anything but counts (cl-ops1/1437) (devalbo, 2026-12-28: "aren't we keeping this type of info on a per landing basis for historical comparison so we can compute the differences?"). As lists of numbers with their names once at the top: some 0.5 MB, 0.15 compressed. cl-ops1 runs it with `counts:keep`, at each landing and in the daily.
   - **`--between <commit> <commit>`** compares any two, as `counts:trend` does: and says what differs: a scenario that starts dalbo more times, by the numbers; one that's new, or gone; and how many times as long the middle scenario took, with both runs' loads. A scenario is known by its `@test-id`, its example's words and its stores, never the example's number, and by its title where it has no id. **What's kept has each command's total and each step's too** (cl-rv1/1016), a command's with how much of it was in setting up: about 100 rows and 800, some 50 KB. **What's kept has the run's load too,** as it began and as it ended, and how many workers it had.
   - **It takes the last whole run at the commit it's at,** and refuses times from another commit, or from files not committed. The whole scenarios are never taken from the cache (slice-031d), so there's no other run they could be of. A run begins by putting the last one's times away, so two are never mixed.

### What it rests on

| It relies on                                      | The source says                                                                                                                                        | Where                                           | So                      |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------- | ----------------------- |
| how long the event loop had nothing to do         | "returns an object that contains the cumulative duration of time the event loop has been both idle and active as a high resolution milliseconds timer" | `eventLoopUtilization`, `@types/node` 26.6.12   | Design 3's first number |
| how long the main thread had a core               | "returns the user and system CPU time usage of the current worker thread"                                                                              | `process.threadCpuUsage`, `@types/node` 26.6.12 | Design 3's second       |
| a scenario's steps can be timed from outside them | "[hooks]: BeforeAll, Before, BeforeStep, AfterStep, After, AfterAll"                                                                                   | quickpickle 1.12.0, its README                  | Design 4                |

Nothing more is offered for this job, by those three, at the versions named: none puts a scenario's time in parts.

### What it changes, and what that reaches

- **Adds:** a test's setting, the two contracts, `pnpm scenarios:times`. **Reworks:** the scenarios' helpers, and the two places that start dalbo by themselves; slice-033d's steps, each given its kind. **Takes out:** nothing.
- **No row, no migration, no new package, and nothing in a real run.**
- **Crosses:** slice-033d, after it. slice-052a, which rewrites the types of the same steps: after it. slice-003a4: neither waits for the other.
- **The guide's pages, and their words:** `test-design.md`: "Where the scenarios' time goes is `pnpm scenarios:times`, after a whole check." `dailies.md` and `merging.md`, by cl-ops1: `scenarios:times --keep` beside `counts:keep`. AGENTS.md, the commands: "`pnpm scenarios:times` # after check:all, where each scenario's time went; --keep <folder>, for the history".

## Implementation steps

1. dalbo's line, and its six parts.
2. The scenario's three, over them.
3. Put together, kept and compared.
4. Taken out: `moreCore.ts`, what's told by it, and, where it's quick, each list that has the longest first; else that's left for after. Put in: the load and the workers, since a time kept without them can't be given them later.

## Validation

- **The parts add up:** a command's to its whole, to the millisecond, by a clock that's given; each scenario's to Vitest's own time for it, to within a tenth, over a whole run, with how many aren't.
- **Cases for a command:** a store and git at once; a lock waited for inside a store's write; one refused before a store's opened; one that throws; one that's killed; and its file that can't be written, which changes nothing it does.
- **Dalbo started once more in a scenario:** `--between` says so, with both numbers. A second of work put in a step changes the times, and nothing is said of the scenario.
- **A scenario that's new, and one gone:** said as such, by name. **One given another title or tag, its id the same:** the same scenario.
- **`TEST_DALBO_TIMES_FILE` with no test's store:** nothing is written. **With a trouble limit as well:** the report and the times are each whole.
- **What's kept:** times from another commit, or of files not committed, are each refused; two landings a week apart are compared, a scenario at a time.
- **Every scenario as it was,** by name and by how it ended, with the times on and off.
- **Before the hand-off, by name:** every static check; `quick`; `pnpm dead-code`; `coverage` in `vitest-preset` and `dalbo`; and the scenarios of `slices` and `slice start`, with the times on. The first whole run it keeps is the landing's own check.

## Timings

None of its own. What it adds to the scenarios shows in the landings' own times, before and after.

## Verification record

| Step                                                             | Commit         | Verified by                                                                                                                                | Came back               |
| ---------------------------------------------------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------- |
| 1 and 2, a command's time and a scenario's                       | a3ebef87       | cl-rv1, the builder: units with coverage, `ownTimes.test.ts`, a real run                                                                   | right; cl-vk7 to review |
| 3 and 4, put together, kept, compared, and what judged taken out | the hand-off's | cl-rv1, the builder: units with coverage; `slices` and `slice start` whole on all four sets with the times on; kept, and two runs compared | right; cl-vk7 to review |

## What went differently from the plan, and why

- **How many scenarios have more than a tenth of their time not told is a line of what's printed,** and so is how many hold a dalbo on purpose: Design 4 had them on each scenario's line, and none has one now.
- **What's printed has the starts and the wait for a core over every scenario;** a scenario at a time, they're in the file kept.
- **`--between` shows each part's, feature's and command's time in the two runs as well,** beside what differs.
- **"Done when" 2 is seen on the scenarios of two features so far.** The first whole run says it of them all.
- **Tests that went:** a scenario named past so much more of a core, with its line; the twenty longest scenarios and steps, and the furthest apart; the twenty that moved most; a step's line; "a busier computer, or slower code". Each was of something taken out.
- **The times are kept in `historic/scenario-times/`,** and not beside the counts in `historic/runs/`, where the plan had them: `pnpm counts:trend` refuses that whole folder for a file that isn't a check's. Found by cl-ops1 as slice-031i landed; the plan's two lines and the contract's comment put right after, by devalbo's word, 2026-12-29T19:48:36.117Z (cl-ops1/1436).

## Closeout

## Retro

## Review

## The story so far

- **2026-12-27 (UTC):** what done means agreed by devalbo, in `slices/slice-031/scenario-times/idea.md`; added.
- **2026-12-28 (UTC):** put first of the designs by devalbo; drafted, and read by all four. The first is `reviews/design/plan-first-abe531e4.md`; what they found, `for-the-next-version.md`.
- **2026-12-28, the second version:** all 21 taken; yes from all four, with what rides (cl-rv1/912, cl-vk7/743, cl-ops1/1137, cl-rp1/833).
- **2026-12-28:** Design 8 says what slice-031h4's most asks of its two runs, by cl-albo1's request.
- **2026-12-28, the third version:** those taken.
- **2026-12-28:** approved by devalbo, "yes".
- **2026-12-28 (UTC), begun by cl-rv1, and handed to cl-vk7 part way through step 1** (cl-ops1/1237, devalbo's build order). Its commits are `0f58ce787` and the merge of `main` at `98f885d4`, `8f5693d9b`. The whole `pnpm check` isn't recorded as run on either, so run it before building on them.
  - **Built:** each step has its kind where it's timed, `steps.of("store")` and `steps.of("program")` in `timings.ts`, so a label with none doesn't compile; and `commandTimesOf`, in `recording/usage/commandTimes.ts`, which cuts a command's time into its parts, with its unit tests. **Nothing calls it yet.**
  - **Not built, of step 1:** the line itself, written as a command ends to `TEST_DALBO_TIMES_FILE`, read under `TEST_DALBO_STORE_DIR` alone, in one write; one that can't be written changes nothing, and it's never on stderr. The keeping of steps turned on in a test's store with nothing else of slice-033d's, and a copy of its own where a trouble limit is set too. Every bin: `dalbo`, `scrubCheck`, `commitMsg`, the poll hook. The two numbers from Node, `performance.eventLoopUtilization()` for idle and `process.threadCpuUsage()` for the core, less a program waited for the sync way. Then steps 2 to 4.
  - **Learnt:** the parts are rounded down together, each less those before it, or they don't come to the whole. A step's `take` gives it once, so slice-033d's report and this line would each have half: that's why Design 1 wants two copies. A dalbo started by a dalbo writes to the same file, so a line is known by its `pid`.
  - **It meets slice-033d2** in `trouble.contract.ts` and `lint-counts.approved.json`; and a step made up in a test of slice-033d2's needs its `kind`. Merge slice-033d2's head in before going on.
- **2026-12-29 (UTC), back with cl-rv1** (cl-ops1/1290). Steps 1 and 2 are built, `main` merged in at `a3ebef87`.
- **2026-12-29, the fourth version:** the times by command and by step kept at each landing (cl-rv1/1016); approved by devalbo, 2026-12-29T13:31:29.663Z, "yes". The third is `reviews/design/plan-third.md`. Design 8 here keeps what it says of slice-031h4's most, which the fourth's draft was written without.
- **2026-12-29, step 3 built,** at `df67d921f`: each command's and step's time, and `pnpm scenarios:times`, tried on a real run of 24 scenarios of `slices` and `slice start --in`, kept, kept again, and compared with itself. The trial found that a step given a value with quotes in it was taken for another step. `moreCore.ts`'s number is a stand-in till step 4's three runs.
- **2026-12-29, the fifth version:** a history kept as it happens, by devalbo's words (cl-ops1/1397): Designs 7, 8 and 9 are gone, and "Done when" has three. The fourth is `reviews/design/plan-fourth.md`.
- **2026-12-29, step 4:** what judged and ranked is out, and the load and the workers are in. Handed off.
- **2026-12-29, cl-rp1's review of step 1** (`reviews/code/by-cl-rp1.md`): a wait for SQLite's lock was kept as wanting a core, 2,276 ms of 2,270 waited. It's taken off now, the README has the setting, and times that can't be worked out change nothing.
