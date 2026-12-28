# slice-031h5: the queue for workers, played again from a file

Branch `slice-031h5-queue-simulator`. Decided by devalbo.

Affects: `packages/worker-simulator` (new); `packages/shared-dalbo-folder`: what a suite asks for as it waits taken into one function, and two entries; `packages/limits` (`PACKAGE_RULES`); the root's `package.json`

**State: the eleventh version, signed by its four readers, brought up to `main` at `98f885d4`, 2026-12-28 (UTC), by cl-albo1.** Its contracts pass on it, and nothing in the design is changed; new are "What it rests on" and one line of Validation. Approved with its contracts (devalbo, 2026-12-28: "yes").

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

Contracts: [askingRule.contract.ts](askingRule.contract.ts), what a suite asks for as it waits, a real one too; [draws.contract.ts](draws.contract.ts), how every chance is drawn; [whoAsks.contract.ts](whoAsks.contract.ts), clankers at work, or a queue; [queueSimulator.contract.ts](queueSimulator.contract.ts), the rest.

1. **It's a package of its own, `packages/worker-simulator`** (devalbo, 2026-12-28: "btw, we should be keeping simulator in its own code area"). It uses `dalbo-shared-dalbo-folder` and `dalbo-brands`, and nothing uses it, so no suite can load it.
   - **The rule stays where real suites ask by it,** in `packages/shared-dalbo-folder/src/decide/` (cl-vk7/757#1). The simulator plays that very one, by an entry with no Node in it, `dalbo-shared-dalbo-folder/rule`, and never a copy.
   - **Only the shared package opens the record,** so what was is read there, by a second entry, `dalbo-shared-dalbo-folder/recorded`: [recordedRuns.contract.ts](recordedRuns.contract.ts), read only. The simulator makes its file from what that gives. **It gives each suite's row and never its workers' rows,** which go as it ends; says `none-there` for no record, `--take`'s own refusal; and refuses one that a newer dalbo has closed, asking for itself, since `recordInSqlite` makes a record where there's none (cl-vk7/769, cl-rp1/862#14). The entry is its contract's place as designed, and the builder's file that does it.
2. **What a suite asks for as it waits becomes one function, `AskingNow`.** Today it's a line in `triedAt`, `patient ? suite.most : suite.least`. Real suites and simulated ones both call it, and `workersFor` answers both, unchanged.
   - **What must stay as it is** (cl-vk7/753): time is its looks and not the clock; patience is over at the very ms; `workersFor` has the last word.
   - **The tenth of its usual time that a long suite waits moves here from `vitest-preset`,** as `PatienceOfLong`, which that takes by the `rule` entry. Its `askedBy` still says which suites are long.
   - **A recorded suite's patience is worked out by another, `PatienceAsRecorded`,** since a row says the usual time of short ones too, which have none: 710 here (cl-vk7/769#2). One function for both would change real suites in a repo whose fewest for a long suite is one.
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
   - **Every chance is asked of `Draws`, a question each,** `isSentBack(turn)`, `restMs(turn)`, and what plays never has a rate (devalbo, 2026-12-28: "anytime we use a percentage, that should really draw from a distribution"; "use a function/method to do the draw... it's a quick hack to use a number for a return value, but it can be ratcheted up to a better method without impacting the caller itself"). So one may be a fixed number today and the record's own later, and no caller changes. Counts are drawn from, 60 of 197, and never a share: few of them is wide, and many is narrow.
   - **A draw goes by whose it is,** the time over, the clanker, which of theirs, and which suite of that run, **and never by the order it's asked in.** So every policy is given the same days, and one that holds up one clanker leaves the others' as they were (cl-rv1/928#2, cl-rp1/845#10).
   - **Each number says where it's from,** the record or a guess (devalbo, the same day: "all of these gaps/timing should be able to be drawn from real data (at least once it exists)"). The guesses are said under the verdicts. `--take` draws all the record has.

     | Number                                              | Today                                                                                          | To draw it                                                                                        |
     | --------------------------------------------------- | ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
     | runs, and the rests between them                    | recorded: the shared record                                                                    | it's there                                                                                        |
     | how a suite's time varies                           | recorded: the shared record                                                                    | it's there                                                                                        |
     | quick commands to a hand-off's check                | recorded: 21                                                                                   | it's there                                                                                        |
     | landing checks that fail; that are stopped part way | recorded: 4 and 5 of cl-ops1's 30 (cl-ops1/1183)                                               | it's there, but which of the two is by cl-ops1's word: the record has 1 for both                  |
     | hand-offs sent back                                 | by a script over the messages: 60 heads, beside 137 signed off, for 67 slices, so three in ten | findings kept as rows, slice-003b's                                                               |
     | quick commands in a rework                          | a guess: 5 in 10 of what a hand-off had                                                        | the runs on its branch between `sent back` and the next hand-off: both times are kept             |
     | how a suite's time goes by its workers              | a guess, four of them                                                                          | the same suite with different workers, which there'll be once slice-031h4 gives them fewer        |
     | how difficult a slice is                            | a guess: a third each, sent back 3, 6 and 9 times in 20                                        | nobody says it. First tried: the size of its change, from git, against how often it was sent back |

   - **Reviewing is coding time** (devalbo, 2026-12-28: "as for simulator, i'm thinking review time can be lumped in with coding time"): a review is a rest between one run and the next, and no work of its own. So a coder's rests are the record's gaps up to three hours, not half an hour. It changed no answer.
   - **What it leaves out:** designing, writing messages and the nights, so it has more hand-offs in a day than there are. `--coding-times` is for that, and only policies are compared.
   - **Each `--crew`, with each of `--workers 8,13,20`, is played by itself,** and a hunch has a verdict for each: what's right for three builders may be wrong for one.
   - **Who's of which type is said when the record is taken,** `--take <file> --type builder=cl-vk7,cl-rv1 --type maintenance=cl-rp1 --type lander=cl-ops1`, since the record has names and no roles. The file has the types alone.
   - **Between quick checks a clanker codes** (devalbo, 2026-12-28: "we should account for delays from dev clankers doing a dev cycle before spinning up a quick check again"; "there's a "spawn rate" for quick checks due to this"). By the record, after a quick run or one by hand: 865 within 15 seconds, which is one check in several commands; 344 after coding, 57 seconds at the middle and 147 on average. So the rests are one list for each type, both kinds in it, `--coding-times 0.5,1,3` tries other rates, and the report says the rate that came out. With five clankers it's 23 commands an hour each, and with eight, held up more, 17.
   - **While a landing's check runs, the others ask as ever, or hold back for its first minutes, or for all of it** (cl-rv1/928#5). **What we do is the first 3 minutes,** by a file, so that's the one to go by (cl-ops1/1189#5). By `rough/crew_drawn.py`, 24 times over the same days, slices landed in 12 hours by today's rule, and what "at most 9, then 7" adds, with its luck:

     | Who codes | All ask          | Held for the first 3 minutes, as we do | Held for all of it |
     | --------- | ---------------- | -------------------------------------- | ------------------ |
     | 2         | 16.2, +2.0 (0.6) | 16.1, +2.1 (0.7)                       | 15.9, -0.5 (0.3)   |
     | 3         | 16.2, +2.3 (0.7) | 16.8, +1.9 (0.6)                       | 18.1, -0.6 (0.4)   |
     | 5         | 13.7, +3.7 (0.7) | 14.1, +3.8 (0.6)                       | 19.0, -0.8 (0.5)   |

   - **After the time is up nobody starts a run, and all that's started is played to its end** (cl-rv1/928#4, cl-rp1/845#9): so no long wait is cut off and left out.
   - A clanker here never stops for the night, so two of these are busier than two real ones.

5. **How long a suite takes varies by its size,** drawn by the seed. From the record, each package's tests against their own usual time, their workers taken out:

   | Usually takes  | Two in three come within  | From  |
   | -------------- | ------------------------- | ----- |
   | under 10 s     | 1.23 times, over or under | 1,634 |
   | 10 to 60 s     | 1.33                      | 707   |
   | 1 to 5 minutes | 1.22                      | 169   |
   | over 5 minutes | 1.17                      | 59    |

   Taken anew by `--take`, by the middle of how far off they are, so that a few odd runs don't set it.

6. **How long a suite takes by its workers is a guess, a power for each kind of suite, and four are tried:** all at a half, which is about the record's own; all at 0.8; and the whole scenarios and long suites at opposite ends, 0.2 and 0.8, both ways round. A policy takes from one kind to give to another, so what they differ by is what it turns on (cl-rp1/842#5). Nothing is fitted.
7. **A hunch is written so it can come out wrong:** this policy is better than that one, by what's waited, by when it's done, by workers idle while somebody waits, **or by slices landed;** for a kind of suite, **a landing, a hand-off or a quick run;** at the average, the middle, the worst tenth or the worst; by at least so much. "Better" and "worse" are each by that much or more. For each guess, over the times over:

   | What came out, the first that fits                                                         | Verdict         |
   | ------------------------------------------------------------------------------------------ | --------------- |
   | Under ten times over; none of what it's about; or slices landed, with no lander at work    | `cannot-say`    |
   | Better in nine of ten or more, by every guess                                              | `confirmed`     |
   | Worse in nine of ten or more, by every guess                                               | `refuted`       |
   | In nine of ten or more, by every guess, neither better nor worse by the least              | `no-difference` |
   | Anything else: better in 8 of 10, guesses that differ, or ways of holding back that differ | `depends`       |
   - **A `confirmed` is `depends` instead** where more suites never start; or, for what's waited or done by a crew, where fewer slices land or fewer of what it's about were started, in two of three times over or more. One that holds people up has fewer waits, and so better ones (cl-rv1/928#1).
   - **A landing, a hand-off, a quick run and slices landed are asked of a crew alone,** and refused of a queue, whose suites don't say their run (cl-rp1/845#12).
   - **Beside each verdict is what everybody else pays or gains,** and its words say which crew and how many workers, or which queue. Forty times over one queue is that queue, its askings moved by seconds, and no other day.
   - **One that slice-031h4 rests on is played** by crews of 2, 3 and 5 who code and one who lands, with easy slices and with hard, on two days' queues, and on the named ones.

8. **For a recorded queue, what happened is shown beside today's rule,** a line, and decides nothing.
9. **A file is made by `pnpm workers:simulate --take <file> --since <time> --until <time>`,** read only. It has no person, folder, branch, commit or purpose. A suite follows another where, in the record, it asked within 2 minutes after that one ended, in its run or in the same clanker's run in that folder before it; else it asks at its time.
   - **It begins as the computer was:** a suite that had workers at `--since` has them from the start, for what was left of its run, and those that waited are in line before any that asks later, each with the wait it had (cl-rp1/862#13). At 06:00 UTC on 2026-12-28 three had all 13 and four waited, so one that began with all free would be another queue.
   - **A stretch with a suite in it that's still going is refused,** naming it: how long it takes isn't known yet.
10. **The named queues,** made up, in the new package's `tests/unit/`: a swarm of small suites before a long one; two whole scenarios at once; one that never ends; quick runs beside a landing; a long one that goes down to 2 workers, and to 1; **one that holds out for all 13 while another has 6 for long,** the other 7 idle, as slices 047g and 052a met for 18 minutes each; **small suites that come behind one with every worker,** as slices 055d and 055e met, up to 16 minutes (cl-ops1/1174). **Each has a most that anyone may wait, by today's rule,** written in the test. slice-031h4 lowers them.
11. **The report is JSON, by `--out <file>`,** and what's printed is made from it. `--assess <report>` makes the assessment again and plays nothing. One that a decision rests on is kept in its slice's folder.

### What it rests on

| It relies on                                                    | The source says                                                                                                                                                                                                                                                                                             | Where                                                            | So                                                                                                          |
| --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| the shared record can be read by one that can't change its rows | "a WAL-mode database that lacks write permission, can still be read as long as one or more of the following conditions are met: The -shm and -wal files already exist and are readable. There is write permission on the directory containing the database so that the -shm and -wal files can be created." | [SQLite](https://www.sqlite.org/wal.html), "Read-Only Databases" | `--take` opens it read only; its rows are as they were, and SQLite may make its two working files beside it |

### What it changes, and what that reaches

- **Adds:** the package, with the simulator, its draws, its command and the named queues; two entries of the shared package. **Reworks:** `suiteStarting.ts`, one line into a function; `vitest-preset`'s `usualTime.ts`, which takes `PatienceOfLong` from here. **Takes out:** `rough/`.
- **One new package, and its row in `PACKAGE_RULES`:** it uses two of ours, approved by a reviewer who isn't the builder, and nothing from outside but the `zod` that all have. Its row has `node: true`, for its command alone. No row or format, no setting. Nothing a suite does changes.
- **Crosses:** slice-057d, on `main` since, which has `workersFor` take `{ running, queue }` as one. slice-003f, for the clock and chance: this has neither, but the seed. slice-031h4 comes after it.
- **The guide's pages, and their words:** `test-design.md`: "How suites share the workers is tried by `pnpm workers:simulate` before it's changed." AGENTS.md, the commands: "`pnpm workers:simulate` # the queue for workers played again by other rules, from a file; packages/worker-simulator/README.md". That README: how to take a queue, and what the report can't say.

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
- **The draws:** the same turn has the same answer, whatever was asked before it; a policy that holds up one clanker leaves another's as they were; two policies that do the same measure the same, to the letter; two suites of one run, of the same usual time, are no more alike over many times than two of different runs; each way of drawing, many times over, comes out as it was given; and a fixed number put in place of counts changes no line of what plays.
- **The end of the time:** the longest suite, asked for just before it, is played to its end and counted.
- **The variance:** drawn many times, each size's comes out as it was given; at 1, nothing varies.
- **No suite loads it:** no package has `dalbo-worker-simulator` in its row of `PACKAGE_RULES`. **The `rule` entry reaches no Node:** its imports followed one by one, and seen to fail with a `node:` import planted in `workersFor.ts`, since no other rule would find it. And `AskingNow` is the one that `suiteStarting.ts` calls.
- **The record is only read:** taken from while a suite runs, every row is as it was; and where there's none, none is made, and it says so. One closed to this dalbo is refused.
- **A queue taken while one suite had every worker and others waited:** it begins so, and by today's rule each gets its workers when it really did, near enough. One still going is refused.
- **A recorded suite's patience:** none for a typed one, a short one, a part, and one never run; a tenth for a long one. And `askedBy`'s own cases pass as they are.
- **The verdicts:** a case for each row of Design 7's table, one with a policy that starves the longest waiters among them, one that's better in 8 of 10, one that holds clankers up and so has fewer waits, and one with no lander; a hunch that's made true, one made false, one between two policies that are the same, and one that turns on the guess, each come out so; a report kept and assessed again gives the same.
- **slice-031h4's hunches, by the builder at the hand-off:** a most of 9; 7 after 3 minutes; keeping all it asks for; small suites waiting some seconds; going down to 2 or 1.
- **The queue's file has nothing of a person's:** a record with a name, a folder and a purpose in it, and none of them in the file.
- `pnpm check`.

## Timings

24 times over 12 hours, nine crews and three policies, by one guess: about a minute for the rough one, in Python over six processes, on a busy computer. With four guesses it's some four times that. **Too slow:** over two minutes for a hunch by all four guesses, three crews, both ways of holding back, and 40 times over.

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
- **2026-12-28, the eighth version:** every chance drawn by a function, by devalbo's words; and cl-rv1/928, cl-rp1/845, cl-vk7/757 and cl-ops1/1183 taken, all of them.
- **2026-12-28, the ninth version:** a suite has a draw of its own, and the third way of holding back, played (cl-rv1/934, cl-ops1/1189#5). The other two readers' finds are signed off in the eighth.
- **2026-12-28, the tenth version:** a package of its own, by devalbo's words. Nothing else is changed. The contracts pass at `98f885d4`, with slices 051 and 057d in.
- **2026-12-28, the eleventh version:** what's read of the record, and how a queue taken from it begins; cl-vk7/769 and cl-rp1/862, all seven. cl-rv1 and cl-ops1 said yes to the tenth.
- **Next:** cl-vk7 and cl-rp1, for their own finds; then devalbo's approval.
