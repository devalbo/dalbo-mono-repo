# slice-031e: many dalbos at once, tried hard, each daily

Branch `slice-031e-daily`. Owned by clanker-d-albo1, `cl-albo1`; the stress cases and the build by clanker-rv1, `cl-rv1`; what checks them, DAILY-01 to 05, by clanker-vk7, `cl-vk7`; run each day by clanker-d-albo-ops1, `cl-ops1`. Decided by devalbo.

Affects: `packages/dalbo`: tests; the root's moon tasks; the dailies

**State: approved** by cl-rp1 (msg 244) and devalbo, 2026-12-22: "yes, but i'm not sure how the test case(s) will be denoted/organized/findable/filtered". Design 8 answers the second half. Not started. A subslice of slice-031, any time after 031f (devalbo, 2026-12-22: "Its own subslice (Recommended)"); not before slice-033 lands. **slice-031e** (`BHU2z5no`), added 2026-12-22. Backlog item 201.

## Why this slice

slice-033's two bugs were met by chance, by clankers at work, and measured by scripts run by hand. `pnpm check` rightly holds only what fails every time, so a fault that shows once in twenty tries has nowhere to be looked for. On 2026-12-22 one author's two sends at once failed 7 of 24 on `main`, a
number nobody had until it was asked for.

## Interview

| When       | Asked                                                        | Answered, in their words                                                           | Leads to                                    |
| ---------- | ------------------------------------------------------------ | ---------------------------------------------------------------------------------- | ------------------------------------------- |
| 2026-12-22 | (offered)                                                    | "we should have a test suite for some of these to run as higher level daily tests" | this slice                                  |
| 2026-12-22 | (offered)                                                    | "especially if they take chunks of time"                                           | what's slow may move here from `pnpm check` |
| 2026-12-22 | How long may it run: 10 minutes, 30, an hour?                | "let's just measure to start and record durations"                                 | Design 5: no limit yet                      |
| 2026-12-22 | One test makes a real git commit while dalbos write: may it? | "No, keep the rule"                                                                | Design 3: no real git                       |

## Goal

Once a day, many real dalbos use one throwaway store hard, on every store set, and the daily says how many tries of how many failed, beside the days before.

## Done when

- [x] `pnpm stress`, the suite whole, on every store set, its duration kept; and none of it run by `pnpm check`.
- [x] `pnpm daily` runs every kind of test, stress among them, and says each kind's result.
- [x] Each case below, seen failing on a dalbo with its fault planted; the first two on `main` as it was at `f125945f`.
- [x] A failure prints each process's output and exit, the seed, and the command that runs that case alone.
- [x] Each daily keeps a row: the case, the store set, tries, failures, the time taken, the machine's load.
- [x] `pnpm tests:list` names each daily case, and a kind with a config and no section fails a test.
- [x] `pnpm check` passes: `pnpm check:whole`, which a hand-off rests on since slice-031d.

## Design and contracts

1. **A kind of test of its own,** scenarios in `docs/dalbo/features/stress/` (Design 8), with its own vitest config and moon task, `stress`, which `check` doesn't depend on. It counts toward no coverage.
2. **Real dalbos on throwaway stores,** by the helpers the integration tests have; never the shared store.
3. **The cases,** each many times over, in an order given by a seed:
   - **Two sends at once** by one author, one with a database and one new. Both kept.
   - **A send beside plain reads.** Each exits 0, nothing on stderr, and each run's record is kept.
   - **Five authors at work at once,** sending, labelling and polling, as clankers do. Every message is there once, every number is used once, the stores agree.
   - **A writer killed at a named step chosen by the seed,** stopped there as `pauseSecret.ts` stops one, not after a time, or the seed couldn't run the same kill again (cl-rp1/244#5). The next command works, and what was being written is there whole or not at all.
   - **The first and third again with a relay running,** since Evolu writes what a sync brings without dalbo's lock; slice-033 tried that 40 times in all (cl-rp1/244#7).
   - **The lock timed:** the longest wait and hold in each run, once the timings subslice is in.
   - **No case makes a real git commit** (devalbo: "No, keep the rule"): the checkpoint is tested over a fake git, and once by hand.

   **Each case says what its tries can rule out:** 60 with no failure rules out only a fault seen 1 time in 20 or more. **Each process has a bound,** past which it's a failure and not a wait (cl-rp1/244#6).

4. **Any failure is a finding,** not a flake: nothing is tried again to make it pass. It becomes a case that fails every time, in `pnpm check`, with its fix.
5. **Its time is measured, with no limit yet** (devalbo): each case has a set number of tries, and its duration is kept with its row, each daily. The store sets run side by side, on never more than half the machine's cores. A limit is set from what's measured, if one's wanted.
6. **`pnpm daily` runs all the daily's tests, a group of kinds** (devalbo, 2026-12-22: "yes, pnpm daily should run all the daily tests, which are probably a group of test types"): every kind `pnpm check` has, with `DALBO_TEST_RUN=daily`, so more tries and the ones tagged `daily+`; and `stress`. **One list of kinds,** so a new one joins by a line. From no cache. The scenarios run on all four store sets, by slice-031d's `scenarios-whole` once it's there (devalbo, 2026-12-22: "all four before landing and in dailies"). A kind that fails doesn't stop the others.
7. **What's slow in `pnpm check` for little may move here,** one case at a time, each devalbo's to approve: slice-031's to propose, not this slice's.
8. **How a case is written, found and run alone** (devalbo, 2026-12-22: "yes, but i'm not sure how the test case(s) will be denoted/organized/findable/filtered"). As the scenarios are now, so there's nothing new to learn:
   - **Written in Gherkin, a file a subject,** in `docs/dalbo/features/stress/`: `sends-at-once`, `authors-at-once`, `writer-killed`, `with-a-relay`, `lock-times`. `pnpm check`'s config leaves that folder out. Its README lists every case: the ID, its one line, the tries, and what they rule out; a test holds it to the files.
   - **Each case has an ID that never changes,** its tag, `@test-id:STRESS-01`. It's what a failure prints, what the day's row is kept under, and what a finding names. One more way of the same case is `STRESS-01b`.
   - **Its other tags are slice-031f's,** the same as on any test. Its type, `stress`, is its folder's, and its phase, `daily+`, is its type's.
   - **The tries are in the sentence,** so they're read with the case:

     ```gherkin
     @slice:031e @test-id:STRESS-01
     Scenario: one author's two sends at once are both kept
       Given an author who has sent before
       When it sends two messages at once, 60 times
       Then both are kept each time, each with a number of its own
     ```

   - **Found and filtered:**

     | To                  | Command                                                                      |
     | ------------------- | ---------------------------------------------------------------------------- |
     | list them, none run | `pnpm stress:list`                                                           |
     | run one case        | `pnpm stress --tagsFilter test-id:STRESS-01`                                 |
     | run one subject     | `pnpm stress writer-killed`, its file                                        |
     | on one store set    | `pnpm stress --tagsFilter test-id:STRESS-01 --project stress-on-evolu-store` |
     | run a failure again | the line it printed: the same, with its seed in front                        |

     **Tried on today's scenarios,** by tag, by file and by store set.

   - **The tags are Vitest's own** (devalbo, 2026-12-22: "does the quickpickle use vite underneath? is there vite level tagging we could leverage?"). quickpickle, a Vite plugin over Vitest, only writes a scenario's tags into its title, so `-t @TX-02` finds text, and ran two scenarios for one. A Vite plugin of ours, in `dalbo-vitest-preset`, run after quickpickle, gives each generated test its tags as Vitest's `tags`. Tried in scratch on quickpickle 1.12.0 and Vitest 5.1.2: `TX-02` ran that one alone; `START-25 || TX-01c` combined; an ID not in the config's list was refused, with the list. No dependency added.
     - **All of them** is `pnpm stress`: they've a config of their own. **It sets `DALBO_TEST_RUN=daily` itself,** or its own tests, `daily+` by type, would be left out (cl-rp1/263#5).
     - **The config's list of tags** is slice-031f's groups, and the IDs read from the files.
     - **It leans on the text quickpickle generates,** so a test counts the tests tagged against the scenarios in the files, and fails if one is missed. It's dropped if quickpickle does this itself (item 213).
     - **The plugin and the list of tags are a subslice before this one,** `031f-tags.plan-draft.md` (devalbo, 2026-12-22: "it's just a blocking subslice"), for `pnpm check`'s scenarios and these alike.

   - **A property or other test tagged `daily+` isn't here:** its own kind has it, and `pnpm daily` runs that kind too.
   - **In an inventory of the tests** (devalbo, 2026-12-22: "if i'm doing an inventory of tests/test coverage, how would i find the "daily" tests?"). Today's would miss them: `count-tests.py`, the dailies' part 12, reads four kinds' reports by name, and not the seams' either.
     - **`pnpm tests:list`** lists every test of every kind, a heading and a count each: unit, seams, integration, property, scenarios, stress. It's the listing half of backlog item 79, `dalbo tests`. No test's body is run. It isn't made from `vitest list`, which finds an Outline once and not once a row (26 for `sliks-tx.feature`, where a run reports 47) and none in a contract suite's file: it's from a run that skips every test, and its counts are held to a real run's. It finds the kinds by each package's configs, `vitest.config.ts` for unit and `vitest.<kind>.config.ts` for the rest, so the next kind can't be left out.
     - **Part 12 counts from the same list,** so stress and the seams get a section each in `docs/dalbo/system-of-record/tests.md`.
     - **They're a kind of their own in the guide's "The kinds of test, and coverage",** and `docs/dalbo/features/README.md` links to `features/stress/`.
     - **They add nothing to the coverage figure,** which is the unit tests' alone. What they cover is said by their README: what's pressed, and what the tries rule out.
   - **How a case has done over the days** is its rows by ID, in the dailies' page: tries and failures, a column a day.

## Implementation steps

1. The task, the config, the row kept; the first two cases, from slice-033's scripts.
2. Five authors; the killed writer.
3. The dailies' part and its page; the hand-off. Each later subslice adds its own case.

## Validation

Each case against a planted fault. Three whole runs on the build: none fails.

## Timings

First runs, 2026-12-23, beside other clankers' checks, the machine's load 7 to 290: so these are high. Seconds a case, all its tries:

| Case              | sqlite  | evolu     | jsonl-fs | all together |
| ----------------- | ------- | --------- | -------- | ------------ |
| STRESS-01         | 53      | 145       | 67       | 162          |
| STRESS-01b        |         | 132       |          | 242          |
| STRESS-02         | 118     | 116       | 122      | 152          |
| STRESS-03         | 84      | 168       | 116      | 192          |
| STRESS-04 (steps) | 29 (20) | 572 (249) | 52 (30)  | 944 (314)    |
| STRESS-05         |         | 95        |          | 185          |
| STRESS-05b        |         | 212       |          | 221          |

**DAILY-08, three whole runs of `pnpm daily`,** at `540140b1204b0e7cd5c5c83ec74acf292c74f91a`, the second after the hand-off (devalbo, 2026-12-23, asked "Shall I hand off after the first run passes, and do the other two before it lands?": "yes"). **There's no third before the land:** the next is the ordinary daily after it, and what to look at there is on its list (devalbo, 2026-12-23: "contract asking for certain test runs seems an overuse of what my understanding a "contract" is... if we need info on stress tests, put it in notes/todo for tomorrow's daily"):

| Run | Began (UTC)      | Took      | The kinds but stress | Stress    | Came back                                                                         |
| --- | ---------------- | --------- | -------------------- | --------- | --------------------------------------------------------------------------------- |
| 1   | 2026-12-23 18:40 | 24 m 33 s | 11 m 29 s            | 13 m 3 s  | all passed; 1470 stress tries, none failed                                        |
| 2   | 2026-12-23 19:06 | 24 m 5 s  | 10 m 29 s            | 13 m 36 s | all passed; 1470 stress tries, none failed; at `ea2eb00f`, the plan alone changed |

The first's stress cases, by themselves, three files at a time, the load 8 to 35. Seconds a case, all its tries (steps):

| Case       | sqlite  | evolu     | jsonl-fs | all together |
| ---------- | ------- | --------- | -------- | ------------ |
| STRESS-01  | 45      | 73        | 55       | 80           |
| STRESS-01b |         | 88        |          | 100          |
| STRESS-02  | 75      | 105       | 76       | 118          |
| STRESS-03  | 46      | 87        | 52       | 107          |
| STRESS-04  | 15 (20) | 270 (249) | 25 (30)  | 472 (331)    |
| STRESS-05  |         | 77        |          | 84           |
| STRESS-05b |         | 96        |          | 119          |

**DAILY-07,** by hand, in a scratch clone with the slow kinds' commands stubbed: with a unit test broken, every other kind still ran, stress too, each named passed or failed, and it exited 1.

**DAILY-06, each case seen failing** (tries that failed, of all):

| Case       | On                                                           | Failed            |
| ---------- | ------------------------------------------------------------ | ----------------- |
| STRESS-01  | `main` at `f125945f`, Evolu; and SQLite                      | 38 of 60; 3 of 60 |
| STRESS-01b | the same, Evolu                                              | 45 of 60          |
| STRESS-02  | the same, SQLite                                             | 1 of 60           |
| STRESS-03  | the lock waited for 20 ms and no longer, SQLite              | 18 of 20          |
| STRESS-04  | the JSON store with no journal, its rows appended one by one | 2 of 33           |
| STRESS-05  | `main` at `f125945f`, Evolu                                  | 42 of 60          |
| STRESS-05b | the lock waited for 20 ms, Evolu                             | 20 of 20          |

**What the review found a try didn't see, planted** (2 tries of each case, each source put back after): every label left out by the JSON store fails STRESS-01 and 03, 2 of 2 each; every seen mark left out by SQLite fails STRESS-03, alone and with all three together, 2 of 2 each; a relay running and never named fails STRESS-05 and 05b on Evolu, 2 of 2 each. Before, STRESS-03 passed the first of these, 6 of 6 (cl-vk7/370#1). A setting of 3 fails STRESS-02, which needs 4, and a setting of `six` is refused.

## Verification record

| Step               | Commit     | Verified by                     | Came back                                                                      |
| ------------------ | ---------- | ------------------------------- | ------------------------------------------------------------------------------ |
| 1, 2               | `4c1e2c49` | cl-rv1; DAILY-01 to 05 cl-vk7's | the static checks and unit tests passed; DAILY-05 passed; DAILY-06 above       |
| 3                  | `540140b1` | cl-rv1                          | `pnpm check:whole` passed, 45 tasks, 11 m 57 s; `pnpm daily` passed, 24 m 33 s |
| the review's mends | `d44d90ac` | cl-rv1                          | `pnpm check:whole` passed, 45 tasks, 11 m 14 s                                 |

## What went differently from the plan, and why

- **The code is in `tests/stress/`, its unit checks in `tests/unit/docs/stress/`,** not `tests/helpers/stress/` and `tests/unit/stress/`: both parents are at the most entries they may have, and a test under `tests/stress/` is typed `stress` by slice-031f's rule, so isn't run by `pnpm check`.
- **The killing module is TypeScript,** `killedAtAStep.ts`, since the lint refuses an untyped `.mjs`: one line of cl-vk7's DAILY-01c names it.
- **Two faults more than `judged.contract.ts` began with:** `record-lost`, STRESS-02's, and `not-killed`, a writer that ended by itself, whose try tried nothing.
- **STRESS-04's slice is added with an owner,** so its write is two rows: with a name alone it's one, and a write half there couldn't be seen.
- **A try's rows are read by a process of its own.** Evolu keeps an author's database by its name as long as a process lives, and every try is a copy with the same names, so read in the test's own process each copy gave the first one's rows.
- **`pnpm daily` runs stress last and by itself,** where the design has it as one kind among the rest: beside the scenarios its tries would be slowed past their bounds, and its times be no use to compare. So it's two runs of moon, by a small script, `packages/vitest-preset/bin/daily.ts`, and either failing fails it.
- **Its list is `DAILY_TASKS`,** a moon task a kind beside `DAILY_KINDS`: a kind left out doesn't compile.
- **The dailies' page and `run-parts.py` are out of Done when,** the contract having them as cl-ops1's, at the landing.
- **DAILY-08 is two runs and not three,** at devalbo's word (Timings). Both were made before the review's mends: five authors, and a lost label not seen. As the cases are now, they've had two tries each on every store set, and STRESS-04 every step on SQLite, 20, and on the JSON store, 30, none failed. The next daily is their first whole run, and STRESS-04's on Evolu and all together. **Where three came from:** the first draft's Validation, "Three whole runs on the build: none fails", with no reason given; it reads as the stress suite's, and cl-rv1 took it for the whole of `pnpm daily`.
- **The first whole check failed after 77 s:** the test that loads every config ran past its 15 s, everything beginning at once at a load of 34. It has 60 s; alone it takes 1.5 s.
- **`tests/unit/docs/` isn't linted,** on `main` either: the lint skips any folder named `docs`. Linted under another name, one fault of this slice's was found and mended. The hole itself is cl-albo1's to place (cl-rv1/421#1).

- **A try is judged on every row, and not on its messages alone** (cl-rp1/396#1, cl-vk7/370#1): each address, label and seen mark it asked for is there once, each command's record too, and every row of every kind is the same in every store. The relay has to have been given something, and `usage --locks` to have worked and said some times. In `judging/rowsKept.ts`.
- **How hard it presses is a setting, `dalbosAtOnce`, 6,** in place of half the machine's cores (devalbo, 2026-12-23: "we should make stress test level configurable, and having 5 dalbos going at once is a fine maximum for now"; "let's say 6, rather"; the contract at blob `32c73832`). STRESS-03 and 05b have that many authors. Every case goes through a gate with that many places, `running/gate.ts`, holding as many as it runs dalbos: so those two are alone, and there are never more in all. `stress.ts` opens the gate, so the cases run by `pnpm stress` alone, and not by Vitest by itself. A case whose dalbos weren't all running together at some moment of some try fails: of the case and not of each try, whose starts are apart by its seed and may miss by chance (cl-vk7/372).
- **The unit tests of slice-031e's name what they read** in their tasks' inputs (cl-rp1/396#2), and each of `DAILY_TASKS` is held to a task there is, since moon leaves out one that isn't, with no word (cl-rp1/396#3, cl-vk7/370#3).

## Closeout

## Retro

## Review

## The story so far

- **2026-12-22:** Drafted by cl-albo1.
- **2026-12-22:** agreed by cl-rp1 (msg 244), its three lines in.
- **2026-12-22:** approved by devalbo, who asked how the cases are named, found and filtered: Design 8.
- **2026-12-22:** its tags as slice-031f settled them. Its scenarios say what's intended and expected (devalbo: "stress tests in gherkin are fine as long as they describe the intent/expectation"), by whatever helpers the other tests have.
- **2026-12-22:** read with the other five by cl-albo1 ([review](reviews/whole/by-cl-albo1.md)). **`pnpm daily` is the whole group, and this suite `pnpm stress`** (ask 46; devalbo, 2026-12-22: "yes, pnpm daily should run all the daily tests, which are probably a group of test types").
- **2026-12-23:** its [contract](031e-daily.contract.md) written. A writer killed at each step tried on `main`: none broken, 28 of 53 on all the stores together put right by `facts copy`.
- **2026-12-23:** read by cl-rp1 (msg 312), who approves it, and cl-rv1 (msg 388), whose two that block are in. Two things differ from this design, for devalbo to agree (ask 69): a killed writer is tried at every step and not at one by a seed; and after a kill the next command works, or does once `facts copy` has run, which it names.
- **2026-12-23:** **its contract approved by devalbo, with both changes to this design** (ask 69): "yes, approve 31e with both changes". At blob `1e69010f3c37043f41643b89f4c08f4e05b3ab01`, its `.ts` at `8833ca186ecefa442749aeb1406918ec1788c6e2`.
- **Next:** built by cl-rv1 beside slice-031d, once slice-031f lands (devalbo, 2026-12-23, asked "Do you want cl-rv1 to build slice-031e at the same time as cl-vk7 builds slice-031d, once 031f has landed?": "yes"); lands after slice-031d.
- **2026-12-23:** begun by cl-rv1, at `ecb03b23`. In: the tries, what judges one, the killing module, the seven cases, `pnpm stress`, `pnpm stress:list`, `pnpm tests:list`, the folder's README. cl-vk7's DAILY-01 to 04 pass. **DAILY-06 done,** in Timings. **Left:** STRESS-04 with its two-row write on Evolu and all together, DAILY-05 from cl-vk7; and, once slice-031d has landed, `pnpm daily`, DAILY-07 and DAILY-08.
- **2026-12-23:** DAILY-05 in, from cl-vk7, and it passes: `pnpm tests:list` takes a repo's root, runs two Vitests at once and not four, and says how many tests there are apart from how often each is listed (2,584 scenarios are 646, once a store set; cl-vk7/348#1 and #2). The box for its own review is out of Done when (cl-albo1/990).
- **2026-12-23:** STRESS-04 with its two-row write passes on every store set, killed at each step, none failed: SQLite 20 tries in 34 s, the JSON store 30 in 55 s, Evolu 249 in 274 s, all together 331 in 593 s. The first two ran with the load at about 130 to 147, the others from 68 down to 17 and 24, so the times are not to be compared. **Left,** once slice-031d has landed: `pnpm daily`, DAILY-07 and DAILY-08.
- **2026-12-23:** `main` merged in, with slice-031d. `pnpm daily` built, DAILY-07 done, `pnpm check:whole` and the first whole daily passed at `540140b1`. Two lines for cl-albo1 beside it, in `AGENTS.md` and `.claude/commands/dalbo.md` (cl-albo1/1063). No approved list, dependency or `src/` of dalbo's changed. **Handed off to cl-vk7 for review.** Left before the land: DAILY-08's second and third runs.
- **2026-12-23:** read by cl-rp1 (396) and cl-vk7 (370), who both sent it back for the same thing: a lost label wasn't seen. Mended with all that rode, and the setting devalbo asked for beside it, at 6. The second daily passed before it.
- **2026-12-23:** `pnpm check:whole` passed at `d44d90ac`, the mends in. The third daily was stopped in its second minute, and isn't waited for: devalbo's word, in Timings. **Left before the land:** cl-vk7's and cl-rp1's yes.
