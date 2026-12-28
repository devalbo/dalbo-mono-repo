# slice-031h5: the queue for workers, played again from a file

Branch `slice-031h5-queue-simulator`. Decided by devalbo.

Affects: `packages/shared-dalbo-folder`: a simulator, and what a suite asks for as it waits taken into one function; the root's `package.json`

**State: the seventh version, 2026-12-28 (UTC), by cl-albo1, for its readers;** with all that cl-rp1/842, cl-vk7/753 and cl-ops1/1174 and 1177 found in the second; read against `main` at `8b206508`. Its definition of done is agreed.

## Why this slice

How suites wait for workers is changed next, in slice-031h4. Tried on the real computer, one change takes a day of landings to judge, and a bad one costs everybody that day. Tried on what's recorded, it takes seconds.

## Interview

- devalbo, 2026-12-28: "i feel like you should build a simulator/model to capture these scenarios/measurements".
- devalbo, the same day: "the simulator should be determined in terms of inputs, random seed value, and an output report with its assessment (simulation can be re-run if assessment wants to be re-analyzed)"; "we should be able to run the simulator against historic data/conditions and see if it holds up"; "a suite should ask when it's starting up, right? couldn't the simulator have that happen?"
- devalbo, 2026-12-28: "the point of the simulator is to help confirm/refute hunches, not to match to data perfectly".
- devalbo, the same day: "inputs to the simulator should be number of clankers involved and number of workers on machine... also, test runs should have variance (based on size, of course)"; and of taking the variance from the record: "yes, use real data to help inform the variance... good idea".
- devalbo, the same day: "spawn rate for quick checks should be proportional to number of builder clankers"; "maybe we need clanker types as inputs, not just total number of clankers".
- devalbo, the same day: "a maintenance clanker is like a coding clanker... and only a landing clanker tries to run landing checks... handoff checks are proportional to number of builder clankers, and a handoff can fail at a rate proportional to "difficulty" of a slice (more difficulty means higher likelihood of handoff failing and having to be reworked)".
- All of it, and what done means, is in [idea.md](idea.md).

## Goal

```text
$ pnpm workers:simulate --crew builder=2,lander=1 --crew builder=2,maintenance=1,lander=1 --workers 13 --hunches backoff.json --seed 7
12 hours at work, 24 times over                      (made-up numbers)

HUNCH: at most 9, then 7, has more slices landed
2 builders                 CONFIRMED   2.5 more in 12 hours
2 builders, 1 maintenance  CONFIRMED   2.4 more

HUNCH: small suites waiting 10 s first has landings done sooner
both                       NO DIFFERENCE
```

## Done when

- [ ] **The same inputs and seed give the same report,** to the letter.
- [ ] **The report has its inputs, what was measured, and its assessment, apart;** the assessment can be made again from a kept report.
- [ ] **It plays by dalbo's own rule,** and never by a copy.
- [ ] **It's given how many clankers of each type there are, how many workers the computer has, and how difficult the slices are.** It says how many slices land.
- [ ] **How long a suite takes varies, by its size,** as much as the record says it does.
- [ ] **A queue can be a file too:** taken from this computer's record, or made up and named.
- [ ] **It's given a hunch, and says confirmed, refuted, no difference, or that it depends,** after many times over by the seed.
- [ ] **The named queues are tests:** a change that brings a bad wait back fails.
- [ ] **It can play what's recorded, and shows what happened beside it,** so nobody trusts nonsense. How near it comes is no test of it.
- [ ] **A suite asks as it starts up,** so long after what it waited for has ended.

**What isn't part of it:** matching the record closely, or finding why it doesn't; any change to how real suites wait: slice-031h4's.

## Design and contracts

### The subslices

This is one. A builder, and a reviewer who isn't the builder.

### The design

Contracts: [askingRule.contract.ts](askingRule.contract.ts), what a suite asks for as it waits, a real one too; [whoAsks.contract.ts](whoAsks.contract.ts), clankers at work, or a queue; [queueSimulator.contract.ts](queueSimulator.contract.ts), the rest.

1. **It's in `packages/shared-dalbo-folder`, by an entry of its own,** `dalbo-shared-dalbo-folder/simulator`. The rule and the record's format are there, and nothing else may read the record. No suite loads that entry.
2. **What a suite asks for as it waits becomes one function, `AskingNow`.** Today it's a line in `triedAt`, `patient ? suite.most : suite.least`. Real suites and simulated ones both call it, and `workersFor` answers both, unchanged.
   - **What must stay as it is** (cl-vk7/753): time is its looks and not the clock; patience is over at the very ms; `workersFor` has the last word.
   - **`PATIENCE_SHARE` moves here from `vitest-preset`,** which takes it from this package. The record has each suite's usual time and not its patience, and this package can't use that one.
   - It takes the rule to ask by: the shape, its step, the most a suite may have, and what's kept for it. **Real suites are given today's, fixed in the code,** and every case in `tests/unit/cases` passes as it is. slice-031h4 makes it a setting.
3. **Each suite looks by itself, once a second from when it asked,** at its own part of the second. **This is what the rough one had wrong,** and it's most of the fault. It served all who waited in line, at one moment, so the first took all it could use and those behind got nothing. Really, one behind often looks first and takes what's spare. By `rough/own_looks.py`, minutes waited, the record's second half, in stretches of 10 minutes:

   |                 | What happened | All in line | Each by itself |
   | --------------- | ------------- | ----------- | -------------- |
   | Whole scenarios | 7.30          | 6.40        | 7.38           |
   | Long suites     | 2.82          | 3.74        | 3.30           |
   | Short suites    | 0.83          | 1.52        | 0.83           |
   - **The rule alone is right:** against the workers really free at each second, it gives the real wait to within 5 seconds for 93 to 97% of suites (`rough/rule_alone.py`).
   - **Near enough to try hunches by.** Long suites come out half a minute over; why isn't looked for.

4. **It's given how many clankers of each type, and plays their work,** each waiting till its run has ended before it goes on:

   | Work    | Who                  | What it does                                                                                                                                         |
   | ------- | -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
   | `codes` | builder, maintenance | codes, checks quickly, codes on; after so many, hands off with a check. **Sent back** by its slice's difficulty, it works again, and hands off again |
   | `lands` | lander               | takes what has passed, one at a time, and alone runs landing checks; one that fails is tried again                                                   |
   | `other` | anybody else         | rests and runs, as the record has them                                                                                                               |
   - **So quick checks and hand-offs go up with those who code, and landings with what they get through.** By the record, but for two of cl-rv1's `quick` runs, only cl-ops1 ran the whole scenarios.
   - **Every number is drawn from the record, or says that it's a guess** (devalbo, 2026-12-28: "all of these gaps/timing should be able to be drawn from real data (at least once it exists)"). The input names where each is from, and the guesses are said under the verdicts. `--take` draws all the record has; one that starts to be kept is a guess no longer.

     | Number                                 | Today                                                                                                                  | To draw it                                                                                        |
     | -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
     | runs, and the rests between them       | recorded: the shared record                                                                                            | it's there                                                                                        |
     | how a suite's time varies              | recorded: the shared record                                                                                            | it's there                                                                                        |
     | quick commands to a hand-off's check   | recorded: 21                                                                                                           | it's there                                                                                        |
     | landing checks that don't pass         | recorded: 8 of cl-ops1's 30. The rough one has 0.36, with cl-rv1's `check:all` in it                                   | it's there                                                                                        |
     | hand-offs sent back                    | by a script over the messages: 60 heads, beside 137 signed off, for 67 slices, so three in ten; the rough one has 0.47 | findings kept as rows, slice-003b's                                                               |
     | quick commands in a rework             | a guess: half as many                                                                                                  | the runs on its branch between `sent back` and the next hand-off: both times are kept             |
     | how a suite's time goes by its workers | a guess, four of them                                                                                                  | the same suite with different workers, which there'll be once slice-031h4 gives them fewer        |
     | how difficult a slice is               | a guess: a third each, sent back 0.25, 0.47 and 0.7 of the time                                                        | nobody says it. First tried: the size of its change, from git, against how often it was sent back |

   - **Reviewing is coding time** (devalbo, 2026-12-28: "as for simulator, i'm thinking review time can be lumped in with coding time"): a review is a rest between one run and the next, and no work of its own. So a coder's rests are the record's gaps up to three hours, not half an hour. It changed no answer: three who code land 14.5, 15.9 and 16.1 by the three rules, where it was 13.6, 16.0 and 15.4.
   - **What it leaves out:** designing, writing messages and the nights, so it has more hand-offs in a day than there are. `--coding-times` is for that, and only policies are compared.
   - **Each `--crew`, with each of `--workers 8,13,20`, is played by itself,** and a hunch has a verdict for each: what's right for three builders may be wrong for one.
   - **Who's of which type is said when the record is taken,** `--take <file> --type builder=cl-vk7,cl-rv1 --type maintenance=cl-rp1 --type lander=cl-ops1`, since the record has names and no roles. The file has the types alone.
   - **Between quick checks a clanker codes** (devalbo, 2026-12-28: "we should account for delays from dev clankers doing a dev cycle before spinning up a quick check again"; "there's a "spawn rate" for quick checks due to this"). By the record, after a quick run or one by hand: 865 within 15 seconds, which is one check in several commands; 344 after coding, 57 seconds at the middle and 147 on average. So the rest is drawn by what the last run was, `--coding-times 0.5,1,3` tries other rates, and the report says the rate that came out. With five clankers it's 23 commands an hour each, and with eight, held up more, 17.
   - A clanker here never stops for the night, so two of these are busier than two real ones.

5. **How long a suite takes varies by its size,** drawn by the seed. From the record, each package's tests against their own usual time, their workers taken out:

   | Usually takes  | Two in three come within  | From  |
   | -------------- | ------------------------- | ----- |
   | under 10 s     | 1.23 times, over or under | 1,634 |
   | 10 to 60 s     | 1.33                      | 707   |
   | 1 to 5 minutes | 1.22                      | 169   |
   | over 5 minutes | 1.17                      | 59    |

   Taken anew by `--take`, by the middle of how far off they are, so that a few odd runs don't set it. Every policy is given the same draws.

6. **How long a suite takes by its workers is a guess, a power for each kind of suite, and four are tried:** all at a half, which is about the record's own; all at 0.8; and the whole scenarios and long suites at opposite ends, 0.2 and 0.8, both ways round. A policy takes from one kind to give to another, so what they differ by is what it turns on (cl-rp1/842#5). Nothing is fitted.
7. **A hunch is written so it can come out wrong:** this policy is better than that one, by what's waited, by when it's done, by workers idle while somebody waits, **or by slices landed;** for a kind of suite, **a landing, a hand-off or a quick run;** at the average, the middle, the worst tenth or the worst; by at least so much. "Better" and "worse" are each by that much or more. For each guess, over the times over:

   | What came out                                                    | Verdict         |
   | ---------------------------------------------------------------- | --------------- |
   | Better in nine of ten or more, by every guess                    | `confirmed`     |
   | The same, but more suites never start, of any kind, by any guess | `depends`       |
   | Worse in nine of ten or more, by every guess                     | `refuted`       |
   | Neither better nor worse in nine of ten or more, by every guess  | `no-difference` |
   | Anything else: guesses that differ, or luck                      | `depends`       |
   | None of what it's about in the queue, or under ten times over    | `cannot-say`    |
   - **Beside each verdict is what everybody else pays or gains,** and its words say which crew and how many workers, or which queue. Forty times over one queue is that queue, its askings moved by seconds, and no other day.
   - **One that slice-031h4 rests on is played** by crews of 2, 3 and 5 who code and one who lands, with easy slices and with hard, on two days' queues, and on the named ones.

8. **For a recorded queue, what happened is shown beside today's rule,** a line, and decides nothing.
9. **A file is made by `pnpm workers:simulate --take <file> --since <time> --until <time>`,** read only. It has no person, folder, branch, commit or purpose. A suite follows another where, in the record, it asked within 2 minutes after that one ended, in its run or in the same clanker's run in that folder before it; else it asks at its time.
10. **The named queues,** made up, in `tests/unit/simulator/`: a swarm of small suites before a long one; two whole scenarios at once; one that never ends; quick runs beside a landing; a long one that goes down to 2 workers, and to 1; **one that holds out for all 13 while another has 6 for long,** the other 7 idle, as slices 047g and 052a met for 18 minutes each; **small suites that come behind one with every worker,** as slices 055d and 055e met, up to 16 minutes (cl-ops1/1174). **Each has a most that anyone may wait, by today's rule,** written in the test. slice-031h4 lowers them.
11. **The report is JSON, by `--out <file>`,** and what's printed is made from it. `--assess <report>` makes the assessment again and plays nothing. One that a decision rests on is kept in its slice's folder.

### What it changes, and what that reaches

- **Adds:** the simulator, its entry, its command, the named queues. **Reworks:** `suiteStarting.ts`, one line into a function; `vitest-preset`'s `usualTime.ts`, which takes `PATIENCE_SHARE` from here. **Takes out:** `rough/`.
- **No new package, no dependency, no row or format, no setting.** Nothing a suite does changes.
- **Crosses:** slice-057d, which has `workersFor` take `{ running, queue }` as one, and `suiteStarting.ts` split: after it. slice-003f, for the clock and chance: this has neither, but the seed. slice-031h4 comes after it.
- **The guide's pages, and their words:** `test-design.md`: "How suites share the workers is tried by `pnpm workers:simulate` before it's changed." AGENTS.md, the commands: "`pnpm workers:simulate` # the queue for workers played again by other rules, from a file; packages/shared-dalbo-folder/README.md". That README: how to take a queue, and what the report can't say.

## Implementation steps

1. `AskingNow`, with today's rule, and nothing changed for real suites.
2. The playing, and the named queues.
3. A queue taken from the record.
4. The hunches' verdicts, the report and the command.

## Validation

- **`AskingNow` by today's rule** gives what the line in `triedAt` gave, for made-up suites and waits by a seed.
- **The same twice:** two runs of one input are the same text; another seed isn't.
- **Never too many:** at no moment do the simulated suites have more workers than there are, by a seed.
- **Its looks are each suite's own:** a suite behind, looking first, takes what's spare; with all in line it doesn't.
- **One that never ends** holds its workers, and the rest still go on; one that needs more than are left is counted as never started.
- **One that gave up** holds nobody back after that.
- **A crew:** no clanker has two runs at once; one held up starts its next run later; twice the builders start more quick checks and hand-offs, and twice the landers none; no landing check is anybody's but a lander's; harder slices are sent back more, by as much as was given; a type with none at work starts nothing.
- **The variance:** drawn many times, each size's comes out as it was given; at 1, nothing varies.
- **No suite loads it:** nothing reached from `src/index.ts` is in `src/simulator/`.
- **The verdicts:** a case for each row of Design 7's table, one with a policy that starves the longest waiters among them; a hunch that's made true, one made false, one between two policies that are the same, and one that turns on the guess, each come out so; a report kept and assessed again gives the same.
- **slice-031h4's hunches, by the builder at the hand-off:** a most of 9; 7 after 3 minutes; keeping all it asks for; small suites waiting some seconds; going down to 2 or 1.
- **The queue's file has nothing of a person's:** a record with a name, a folder and a purpose in it, and none of them in the file.
- `pnpm check`.

## Timings

40 times over a day's record, 1,600 suites, two policies and three guesses: over a minute is too slow. The rough one plays two days once in about half a second.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-28:** asked for by devalbo; what done means agreed; the rough one's fault found; designed, the first version.
- **2026-12-28, the second version:** for hunches, and no fitting to the record, by devalbo's word.
- **2026-12-28, the third version:** clankers, workers and variance as inputs, by devalbo's words; tried by `rough/crew.py`, `crew_sure.py` and `crew_spawn.py`.
- **2026-12-28, the fourth version:** the three readers' finds taken.
- **2026-12-28, the fifth version:** types of clanker as inputs, by devalbo's words; tried by `rough/crew_builders.py`.
- **2026-12-28, the sixth version:** the clankers' work, hand-offs sent back by difficulty, and slices landed, by devalbo's words; tried by `rough/crew_work.py`.
- **2026-12-28, the seventh version:** reviewing counted as coding time, by devalbo's word; and each number says whether it's recorded or a guess, `drawnFrom`, by devalbo's too.
- **Next:** its readers, then devalbo's approval.
