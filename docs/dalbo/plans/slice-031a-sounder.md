# slice-031a: every store held to one test, and no test expected to fail

Branch `slice-031a-sounder`. Built by clanker-rv1, signing as `cl-rv1`; reviewed by clanker-vk7, `cl-vk7`. Decided by devalbo.

Affects: `packages/vitest-preset`; `packages/dalbo`: its tests, `store.ts`'s words, how SQLite is opened, what `facts migrate` writes; the Gherkin guide

**State: approved** by devalbo, 2026-12-22: "yes, shared test sounds like parameterized test or gherkin scenario outlines"; reviewed by cl-rp1, cl-rv1 and cl-vk7. Building, since slice-033 landed. **slice-031a** (`N4c2QWxP`), added 2026-12-22. Built on slice-033's final code, and landed after it.

## Why this slice

The scenarios run each command on four store sets, 8 minutes of every core, and they're what catches a store that behaves unlike the others. slice-031d is to run most of them on one. That's safe only if the stores' shared test, `factStoreContract`, catches what they would. Today it can't:

- **It never runs on a real trio, the shared store's kind.** Its trio is three stores in memory. The pair is real; SQLite with the JSON store, and Evolu with it, are in neither.
- **Its `exclusive` case passes with no lock at all:** it asks that the body runs and its write is kept, not that anyone else waits.
- **One store open at a time.** slice-033's two bugs, a stale list and a false gap, need two.
- **Tried on 13 planted faults, 2026-12-22:** it caught 1. All 846 store tests together missed 2, a JSON store and an Evolu store that never show what another wrote.
- **A body that throws after its write** isn't said by the interface. Tried 2026-12-22 on a real pair: SQLite undoes it, Evolu keeps it, and the next list is `STORE_PARITY`. A command writes last, so it takes a process killed at the wrong moment, and `facts copy` mends it.

And an expected failure takes any failure for the one expected: slice-012c's doubled steps passed for days as `@fails` scenarios (item 177). Two are left, and **both faults behind them are mended here** (devalbo, 2026-12-23).

## Interview

| When       | Asked                                                                            | Answered, in their words                                                                                                                                                                                                                                                                                     | Leads to                            |
| ---------- | -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------- |
| 2026-12-21 | (a proposal in slice-012c's retro)                                               | "@fails names its reason"                                                                                                                                                                                                                                                                                    | Design 4                            |
| 2026-12-22 | What does an ordinary `pnpm check` run, of the four sets?                        | "i think we need to reorganize the software into subpackages or something so that the core behaviors are behind a store independent interface/implementation and the store specific stuff can run their specific checks against those, but more focused on exercising the store conformance to expectations" | Designs 1 to 3                      |
| 2026-12-22 | How is slice-031 split?                                                          | "i think i'd rather do multiple subslices, but first sounder, then faster"                                                                                                                                                                                                                                   | this one is first                   |
| 2026-12-22 | How does an expected failure name its reason?                                    | "Short tag, one file (Recommended)"                                                                                                                                                                                                                                                                          | Design 4                            |
| 2026-12-23 | Mend both known faults here, and allow no test that's expected to fail? (ask 52) | "yes"                                                                                                                                                                                                                                                                                                        | Design 4, in place of the two above |
| 2026-12-22 | Where is the daily suite built?                                                  | "Its own subslice (Recommended)"                                                                                                                                                                                                                                                                             | not here: a subslice of its own     |
| 2026-12-22 | Who builds this one?                                                             | "cl-rv1, cl-vk7 reviews (Recommended)"                                                                                                                                                                                                                                                                       | no halves                           |

## Goal

A store that breaks a promise fails one shared test, in seconds, whichever store it is. No test is expected to fail.

## Done when

- [x] `factStoreContract` runs on each store as a command opens it, all seven real: SQLite, Evolu, the JSON store, each two of them, and all three; and on the memory store.
- [x] Each promise in `store.ts` has a case, or a line saying why not: a table in the contract, checked at review.
- [x] Each fault in `checks/planted-faults` is caught by the shared test alone.
- [x] A dalbo whose SQLite file is read-only is refused in words that say what to do, for a write and for a read, and works again once they're followed (item 54): ALL-09c passes, and so does each case in the contract.
- [x] `facts migrate` writes the repo's name as it is now: V38 passes.
- [x] A test or scenario marked as expected to fail is refused by `pnpm check`: a test for each way of marking one; and none is left.
- [x] A change in a package reruns the checks of each package that depends on it: seen for types, lint and each kind of test (item 210).
- [x] A scenario's step that fails on a dalbo command shows the command, its exit, and its stdout and stderr whole (item 219): a test, for a setup step and for a `Then`.
- [x] A run with setup files of its own still cleans its temp folders (item 132): a test.
- [x] `init.test.ts`'s V9 prints both runs when it fails, and its cause is found, or it's said that it wasn't (item 88).
- [x] What only `@e2e` scenarios hold is listed (item 171).
- [ ] `gherkin.md`'s rule 9 and `building.md` say the new form, in the build's commits.
- [x] `pnpm check` passes, coverage 100%; the unit run's time before and after is given.

## Design and contracts

1. **The shared test is a parameterized one** (devalbo's word for it, 2026-12-22): one set of cases, run once for each kind of store, by Vitest's `describe.each`. A Gherkin `Scenario Outline` is the same idea for a command; these are below any command, at the store's interface, so they're unit tests.
   **It opens a store as a command does:** `Facts.look`, judged, then `Facts.open`, so a lock put round a store from outside it, as Evolu's is, is tested too. Its storage gives two things more: another dalbo on the same storage, a process of its own, since SQLite's wait stops the process that waits; and the wait each is given.
2. **The cases added,** each on every store unless said:
   - **Another writer waits** while an `exclusive` body runs, and goes in after; past its wait, it's `StoreLocked` and nothing of it is written.
   - **A list sees what another wrote** while both are open, by the same author and by one new since.
   - **A read during a write** gives the facts from before it or after. Where SQLite is with another store, it waits for the write, and is `StoreLocked` past its wait. Made on purpose, not by chance.
   - **A store looked at, then opened and written, while another dalbo has it open:** the fault at slice-033's `b9e744b5`, which none of the others catches (cl-vk7 msg 297).
   - **A refused write leaves the open store usable.**
   - **`write` refuses what `keep` does;** `keep` holds others off as `write` does; a refused write inside a body leaves its other writes (cl-rp1's 1 to 3).
   - **500 facts about one slice in one write** are all there; every kind lists as empty in a new store.
   - **A body that throws after a write:** undone, or kept, as its store declares (3).
3. **What a body that throws leaves is held as it is,** by the test and in `store.ts`'s words, not as a member of `FactStore` (cl-rp1's 4): SQLite undoes its writes; the JSON store and Evolu keep them; SQLite with another may differ, a known fault, item 206. No store changes.
4. **No test is expected to fail** (devalbo, 2026-12-22: "in general, i'm not a fan of expected test failures"; 2026-12-23, asked to fix both and stop allowing them: "yes"). It takes the place of a file of reasons and a judge of each failure, designed and approved here before.
   - **A read-only SQLite file is refused before SQLite opens it** (item 54). Tried 2026-12-23 ([the script](checks/read-only/try.mjs)): opening one, even to read, leaves a read-only `-shm` file beside it, and that's what breaks each later command. Asked first, nothing is left, and the next command works.
   - **`facts migrate` writes the repo's name as it is now** (V38), when it brings a store up.
   - **A check refuses every way of marking one.** A fault known and not mended is a backlog item, and its test is written with its fix.
   - **A check that waits on its build still carries no mark,** as `building.md` has it.

5. **The preset's cleanup is added to a run's own setup files,** never replaced by them (item 132); item 132's own test holds it.
6. **The sweep of the 28 `@e2e` scenarios** is a page in this slice's folder: each, and what in `pnpm check` holds the same, or a case to add. No real git, as ever.
7. **A changed package reruns the checks of those that use it** (item 210; devalbo, 2026-12-22, ask 34: "2 - yes"). Today each task's inputs name its own package's files alone, so a change in `packages/brands` leaves dalbo's checks passing from moon's cache; a run with `--force` isn't fooled. Every task that reads code gets `{ project: "^", group: "sources" }`. Tried on the type check, moon 2.6.10: it reruns when a dependency changes, or a development one, and is still cached when nothing has.
8. **A failure shows what dalbo printed** (item 219; devalbo, 2026-12-22: "i agree with 31a failures showing dalbo printed output"). `setUp` in `tests/helpers/featureWorld.ts` compares by `toMatchObject`, and Vitest leaves out what matched, the stderr too. Said once, in the helper every step runs dalbo by, not step by step.
9. **Not here:** the daily suite, a subslice of its own (devalbo); packages (031b); fewer scenario runs (031d), which waits for this; `Examples` tables (item 168), use cases as scenarios (147), `:memory:` SQLite (128), one seeded loop (142) and the rebuild's stops (133), each a small job of its own.

## Implementation steps

1. The setup files added, not replaced; the two faults mended, a commit each, its test unmarked in it; the check that refuses a mark.
2. The shared test through `Facts.open`, on the real pair and trio.
3. The cases, one commit each, each seen failing on its planted fault.
4. What dalbo printed, in a failure. The tasks' inputs, each seen rerunning; V9; the sweep; the docs; `pnpm check`; the hand-off.

No halves: it's tests, and the planted faults are what checks them (planning.md, Exceptions). devalbo, 2026-12-22: "cl-rv1, cl-vk7 reviews (Recommended)".

## Validation

`checks/planted-faults`: one fault put in one store at a time, the shared test run alone on each. All caught.

**A 14th fault,** the look's connection left open, tried by cl-vk7 at `c6ebfce3` on SQLite alone and the trio: the seven new cases pass over it, the eighth catches it.

**Tried 2026-12-22, on the build at `e9de2750`,** with the new cases as a rough script (`checks/shared-cases`): 13 of 13 caught, and all 49 passed on the code as it is, seven kinds of store.

## Timings

The unit run alone, with coverage, before (`main` at `aedd2136`) and after (this branch with it merged in), 2026-12-23, three each, turn about, the load 2 at the start:

|        | Tests | Runs                   | Median |
| ------ | ----- | ---------------------- | ------ |
| before | 2,313 | 32.4 s, 25.9 s, 26.2 s | 26.2 s |
| after  | 2,468 | 26.2 s, 26.6 s, 26.3 s | 26.3 s |

The trial, on a busy one: the new cases took 5 s on a store without Evolu, about 20 s on one with it. Each store is a test file of its own, so they run beside the others.

## Verification record

| Step | Commit     | Verified by                                                                                                                                | Came back                                                                                                                                                                                                                 |
| ---- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2    | `b7bc66aa` | the shared test alone, on every store                                                                                                      | seven real stores and memory's, each looked at, judged and opened as a command does                                                                                                                                       |
| 3    | `7dbeb465` | the shared test; `checks/planted-faults`                                                                                                   | 220 passed, 13.6 s; all 15 faults caught by the shared test alone, none failing with no fault in; a test run killed partway leaves no other dalbo running                                                                 |
| 1    | `30094d85` | the preset's units                                                                                                                         | a run's own setup files after the cleanup (item 132)                                                                                                                                                                      |
| 1    | `9874964b` | `tests/unit/commands/store`; `facts-migrate.feature`                                                                                       | V38 passes, unmarked; the JSON store, the rebuild and a `null` repo each a case                                                                                                                                           |
| 1    | `6a86ac1a` | the units, coverage 100%; ALL-09 on every set                                                                                              | ALL-09b, c, e, f, g and h pass                                                                                                                                                                                            |
| 4    | `bcaaff30` | `taskInputs.test.ts`; by hand, below                                                                                                       | every task that reads code names what its package depends on                                                                                                                                                              |
| 1    | `30fe72f8` | `expectedFailures.test.ts`, `featureMarks.test.ts`                                                                                         | seven ways of marking a test and six tags each refused; a plain object, prose, a comment and a doc string not                                                                                                             |
| 4    | `5ecb46fa` | `init.test.ts`                                                                                                                             | V9 prints both runs in every failure                                                                                                                                                                                      |
| 4    | `2a122252` | `failedSteps.test.ts`; a scenario made to fail, read                                                                                       | the command, its exit, its stdout and stderr, a relay's login hidden                                                                                                                                                      |
| 1    | `fb772424` | the units: 2,458 passed, coverage 100%                                                                                                     | two lines the units had stopped reaching, found by the coverage's minimum                                                                                                                                                 |
| 4    | `fb772424` | by hand, in a scratch clone: `npx moon run` on dalbo's `typecheck`, `lint`, `coverage`, `property`, `integration`, `seams` and `scenarios` | run once, 7 completed; again with no change, 7 cached, 216 ms; an export added to `packages/brands`, each of the 7 started again on a new hash. That last run was stopped once all had started, for slice-036's candidate |
| 4    | `f48956eb` | read                                                                                                                                       | the docs; the sweep, `slices/slice-031/e2e-sweep.md` on `records`                                                                                                                                                         |
| 4    | `1ef00e3a` | `pnpm check --force`; `checks/planted-faults` again, slice-036 merged in                                                                   | 24 of 24 tasks, 9 m 57 s, 2,468 units and 1,770 scenario runs, none failing; all 15 faults caught by the shared test alone, `json-list-stale` planted anew in slice-036's code                                            |

## What went differently from the plan, and why

- **The cases are in one commit,** not one each: they share the storage and the other dalbo's process, and each was seen failing on its fault by `plant.py` after, not as it was written.
- **The check on marks is in every run, not a run of its own.** The preset's settings ask Vitest at each run's end, so no test is collected twice, and a run of one file refuses a mark too. A feature's tags are read apart, by the Gherkin parser quickpickle has, since `@e2e` scenarios and `@fails-sqlite` never reach Vitest as a mark.
- **V9's cause was found already,** in slice-022a (its A16), and mended there: the repo's name was written after `init` let the lock go. What was left was its last two assertions, which didn't print both runs.
- **The failed step's words come from a hook,** not from `setUp`: it covers every step, one that ran out of time too, and shows a command still running as that.
- **The guide's words are written after the landing,** not in the build's commits: `gherkin.md`, `building.md`, `merging.md` and `commands.md` are cl-albo1's to write on `records`, and say what's true only once this lands. They're in `slices/slice-031/for-the-landing.md` there.
- **The trio of memory stores and the JSON store's old tests no longer run the contract:** the real ones do.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-22:** Drafted by cl-albo1, from the code at slice-033's build, `e9de2750`.
- **2026-12-22:** The planted faults run, the new cases tried, the [contract](031a-sounder.contract.md) written as code.
- **2026-12-22:** devalbo answered asks 25 to 27, each as recommended; sent for review to cl-rp1, cl-rv1 and cl-vk7.
- **2026-12-22:** Reviewed by cl-vk7 (msg 297): right, with two changes and a type to move, all written in.
- **2026-12-22:** Reviewed by cl-rp1 (msg 231), agreed once its 1, 2, 4 and 5 were in, and by cl-rv1 as its builder (msg 332): all written in.
- **2026-12-22:** Approved by devalbo (ask 30): "yes, shared test sounds like parameterized test or gherkin scenario outlines".
- **2026-12-22:** Item 210 added by devalbo (ask 34), after the approval: Design 7.
- **2026-12-22:** read with the other five by cl-albo1 ([review](reviews/whole/by-cl-albo1.md)): the seven real stores said, and the reasons' file an input.
- **2026-12-22:** item 219 added (ask 47; devalbo, 2026-12-22: "i agree with 31a failures showing dalbo printed output"): Design 8.
- **2026-12-22:** read again on slice-033's final code, `a2c88346`: the contract compiles and lints there, and the planted faults apply, three of them brought to its lines. **It starts from that commit, before slice-033 lands** (devalbo, asked for something to do while the landing is rehearsed: "can we get something else flowing through now?"). slice-033's code is reviewed and signed off; what the landing changes comes in by merging `main`. It lands after slice-033, never before.
- **2026-12-22:** started by devalbo, then held, nothing built (devalbo: "we should probably finish migration before 31?").
- **2026-12-23:** cl-rp1/263#2 in the contract: an expected failure's words are looked for in what was wrong, not in what the command printed.
- **2026-12-23:** slice-033 landed and migrated, `main` at `c7c83638`: the build goes on. Step 1's expected failures waited for devalbo (ask 52).
- **2026-12-23:** devalbo: "yes" (ask 52). Design 4 is two mends and a check, and the mechanism is gone; cl-rp1/263#2 and #3 go with it.
- **2026-12-23:** built whole by cl-rv1. slice-036 landed first, `main` at `aedd2136`, and is merged in.
- **2026-12-23:** the first full check stopped at the format of one test file, and a folder over its limit; both put right, the second passed whole.
- **2026-12-23:** cl-rp1 approved it for `main` at `8cf330d7`; cl-vk7 sent it back with four findings, one blocking. All four put right in one commit, each with a test seen failing before: a failed step never shows another scenario's command, and shows the scenario's own beside a later one; a store's file that's a link is followed, and its folder asked when either file beside it is gone (cl-rp1's one finding too).
- **Next:** cl-vk7's second look.
