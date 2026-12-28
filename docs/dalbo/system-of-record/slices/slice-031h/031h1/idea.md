# How intense each check is

Template: idea, version 1, 2026-12-26.

Owner: devalbo. Kept by: cl-albo1. State: its definition of done agreed, 2026-12-27 (UTC); its design next after slice-002e's first part, by cl-albo1. It's slice-031h1's design taken up again; what's built is on its branch at `a75ea355fae1788fc8104681edd8c0426f7f1a31`, and doesn't land as it is.

## In devalbo's words

- 2026-12-27, to cl-rp1, told that the line at 200 seconds runs through one suite's own times: "let's not think about 31h1 needing classified suites, but let's try to characterize the intensity of checks"

## What's known

- **The line can't be put right:** `shared-dalbo-folder`'s integration tests have been known by 157 to 227 seconds, so at 200 they're one of the heaviest one day and not the next (cl-rp1/671).
- **Seconds of tests don't say how hard a suite works.** By cl-rp1's rough numbers, the scenarios keep their workers 98% busy, and that suite 39%: it mostly waits.
- **Processor time isn't kept anywhere,** and it's what would tell the two apart (cl-rp1/675).
- **What needs no classes, and is built:** the three mends to slice-031h2, and usual times kept once for the computer.
- **By the slice's own model,** usual times known everywhere, with no cap, bring a small suite's wait from 19 minutes at the worst to none. A middling one's stays up to 21.

## Definition of done

1. **A suite asks for workers by its usual time,** as in bfg: its share of all there are, and all of them from 120 seconds of tests. No levels, and nobody sorts a suite.
2. **The 120 is a setting of each project's,** `longFromSeconds` in `check-workers.json`, 30 today. Changing it is one number, and needs no code.
3. **Its usual time is known in every worktree,** kept once for the computer.
4. **Every check is kept on `records`, by default,** a file each, from every worktree: each suite's usual time, what it asked for and had, its wait and how long it took; the setting it ran by; and, sampled every few seconds as the suites ran, **the computer's load and how the workers were used** (added by devalbo's word, 2026-12-27, below). Suites run by hand aren't kept there.
5. **It's monitored:** the dailies say, by the size of suite, how long suites waited, how long a whole check took, and how busy the computer was, for each setting it has run by. So anybody can see whether 120 is better than 30 was, and whether to change it.
6. **How would we see that it's so?** A check in one worktree is read from another. With the setting changed, a suite asks for another number, and the dailies show the two settings apart. A computer kept busy on purpose shows in the samples.
7. **What isn't part of it?** Each suite's own processor time, item 325. A small suite starting over the limit where none is free, as bfg lets it: the numbers will say if it's wanted.

**What it's held against,** by the computer's record from 2026-12-26 19:41 UTC, `check` and `check:all`, with 30: a suite under 30 s waited 31 s on average and 146 at the longest; one of 30 to 200 s, 76 and 993; one whose time wasn't known, 138 and 471.

## Agreed

By devalbo, 2026-12-27 (UTC): "i agree with changes for slice 31h1": the mends and the usual times kept, the cap on the heaviest out, and how intense each suite was put in.

And as it is now, 2026-12-27 (UTC): "120 to start, but make it configurable and monitor", asked whether to take out the levels, size suites by their usual time with 120, and keep times and load on `records`.

## Changed since

- **2026-12-27 (UTC), by devalbo:** "we should be recording how long each suite takes, but i'd rather start by estimating level of intensity than by trying to measure everything at once... A seems like a good enough method for now". So a small suite's wait is as a known one's is; and intensity is estimated, and not measured. Written again above by cl-albo1, for them to agree (ask 134).

- **2026-12-27 (UTC), by devalbo, of the second:** "i'm not sure what the intensity/3 levels item means... levels are information, but they should map to worker counts/requests; times should be shared/recorded centrally... so the measurements across tests should be stored in records repo by default, so they can be accessed by all clankers... and load should be sampled intermittently while tests/suites are running". Written again by cl-albo1, with levels.
- **2026-12-27 (UTC), by devalbo:** "review how bfg monorepo sized runs before we decide anything"; and then "120 to start, but make it configurable and monitor".

### The third, 2026-12-27, with levels, put by once bfg's way was read

1. **Each suite has a level, and its level says how many workers it asks for.** Three, in settings, so they can be changed: `light` 1, `medium` 4, `heavy` 9, of this computer's 13. Somebody estimates a suite's level, once, with a line of why; it's changed when the numbers say it's wrong. A suite with none asks as today, and is shown as having none.
2. **After any check, anybody can see each suite's** level, wait, workers and time.
3. **While suites run, the computer's load is sampled** every few seconds, as how busy its processors are, and kept with the run.
4. **All of it is kept on `records`, by default,** a file each check, from every worktree, so every clanker can read it. Suites run by hand aren't kept there: they're parts of runs, and there are many.
5. **How would we see that it's so?** A check in one worktree is read from another. A made-up heavy suite asks for 9 and a light one for 1. A computer kept busy on purpose shows in the samples.
6. **What isn't part of it?** Each suite's own processor time, item 325: the load is the whole computer's. And a limit on the heavy ones together: two checks at once can still take all 13.

**The levels cl-albo1 would begin with,** by the seconds of tests in the computer's record, 2026-12-27:

| Level    | Suites                                                                                                                                                                               |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `heavy`  | `dalbo`'s scenarios, of all three runs, 131 s to 3 hours; its integration tests, 490 s                                                                                               |
| `medium` | `shared-dalbo-folder`'s integration, 143 s; `dalbo`'s property, 81; `store-tests`' integration, 79; `dalbo`'s unit, 72; `vitest-preset`'s unit, 25, which asks for as many as 13 now |
| `light`  | every other, 17 s and under                                                                                                                                                          |

### The second, 2026-12-27, which devalbo sent back

1. **What can somebody do then that they can't now?** After any check, see for each suite how long it waited, how many workers it had, how long it took, and **its level of intensity, an estimate.**
2. **The levels are three, said in words:** `mostly works`, `some of each`, `mostly waits`. Each suite has one, written down once by whoever knows it, with a line of why. It says "estimated" wherever it's shown.
3. **How would we see that it's so?** The scenarios are shown as `mostly works`, and `shared-dalbo-folder`'s integration tests as `mostly waits`; and a suite nobody has given a level is shown as having none, and fails nothing.
4. **Nothing is decided by a level.** Who starts, and with how many, is as it is today.
5. **A small suite waits as one whose time is known does, in every worktree:** 31 s on average now, where one whose time isn't known waits 138.
6. **What isn't part of it?** Measuring processor time, item 325. Sharing out the workers by level, a subslice of its own.

### The definition of done as first agreed, 2026-12-27

1. **What can somebody do then that they can't now?** After any check, see how intense each suite was: the workers it held and for how long, how busy it kept them, and how long it waited to start.
2. **How would we see that it's so?** Two made-up suites, one that works all the time and one that only waits, are told apart by their numbers. And the numbers are there for every suite of every check, from every worktree.
3. **Nobody sorts a suite, or picks a line** by seconds or by anything else.
4. **A small suite starts at once beside the biggest,** in a worktree that has never run it.
5. **What isn't part of it?** Sharing out the workers by how intense a suite is. That's a subslice of its own, designed once there are some days of numbers. Till then a middling suite can still wait behind the scenarios.

## Found while designing, 2026-12-27 (UTC), by cl-albo1

- **"To none" was the model's, and it isn't so.** `cap-model.py` lets a short suite start over the limit when nothing's free, as slice-031h did. slice-031h2 doesn't, so with the scenarios on all 13 a small suite waits for one to be let go.
- **What the computer's record says,** `check` and `check:all`, since 2026-12-26 19:41 UTC, seconds waited to start:

  | Usual time   | Suites | Average | Longest | Over a minute |
  | ------------ | ------ | ------- | ------- | ------------- |
  | not known    | 84     | 138     | 471     | 60            |
  | under 30 s   | 138    | 31      | 146     | 32            |
  | 30 to 200 s  | 40     | 76      | 993     | 18            |
  | 200 s and up | 18     | 108     | 320     | 14            |

  So a time known is worth having: a suite with none is taken for a long one. But it isn't "at once".

- **The wait, the workers and how long they're held are kept already,** a row a suite, for good. Processor time alone is missing: one column more, null where it isn't known.
- **How processor time is had:** tried on this Mac. `ps`, with `-S` too, doesn't count children that have ended, and Node has no call for them. A shell's `times`, round the suite's command, counts all it started, at every depth: 1.03 s of 2 processes' 0.5 s each, and 0.03 s for two that only wait. So a check's suites have it, and one run by hand hasn't.
- **Processor time beside a share of it:** a crowded computer makes a suite hold its workers longer for the same work, so the two numbers are kept, and a share is only worked out from them.

## How bfg sized its runs, read 2026-12-27 (UTC) at `7ce6e0de0`

devalbo, 2026-12-27: "review how bfg monorepo sized runs before we decide anything".

- **Fixed sizes came first, were loosened the same day, and were gone in nine.** 2026-11-24, slice-256: the full check 8 of 14 cores, each `--quick` 3. The same day a `--quick` could borrow the full check's when it was idle; on 2026-11-25 a suite's claim went by its usual time (slice-256d); and on 2026-12-02 and 03 the fixed sizes were taken out for one pool (slice-282).
- **What it has now:** a suite asks for its share by its usual time, `workers × seconds ÷ 120`, all of them from two minutes of tests, never more than its files. No classes, and no level anybody writes.
- **Ours is the same rule with 30 in place of 120,** `longFromSeconds` in `check-workers.json`. So a middling suite asks for four times as much. Of 13 workers:

  | Suite                             | Seconds of tests | Asks now | By bfg's 120 |
  | --------------------------------- | ---------------- | -------- | ------------ |
  | `dalbo` scenarios                 | 2,942            | 13       | 13           |
  | `dalbo` integration               | 490              | 13       | 13           |
  | `shared-dalbo-folder` integration | 143              | 13       | 13           |
  | `dalbo` property                  | 81               | 13       | 9            |
  | `store-tests` integration         | 79               | 13       | 9            |
  | `dalbo` unit                      | 72               | 13       | 8            |
  | `vitest-preset` unit              | 25               | 11       | 3            |
  | `limits` unit                     | 16               | 7        | 2            |
  | `store-evolu` unit                | 10               | 5        | 2            |

  By the rule alone: one with fewer files asks for no more than those.

- **Where else they differ:** a short suite that finds none free runs on one worker there, over the limit; here it waits. One with no time yet takes half of what's free there; here it asks for all. The pool is 80% of the cores there, 11 of 14; here 95%, 13. The full check keeps 8 of the 11 at the most between its suites, so a `--quick` has 3.
- **Load, there, decides when a run starts,** and isn't kept for study: the 1-minute average, looked at every 30 s, and a full check waits while it's over 50. Candidates stopped waiting for it on 2026-12-07 (slice-325).
- **Where times are kept:** each suite's last report, in its own worktree. Nothing central, which is what devalbo wants here.

## Found since, for the design

cl-ops1/810 and cl-rp1/703, 2026-12-27, from slice-047g's candidate: **the scenarios waited 18 minutes with 7 of the 13 workers free,** then ran in 16 m 42 s on 7. By the rule as it's built, a long suite holds out a tenth of its usual time for every worker, 10,836 s then. Three things to settle: how long a suite holds out, since "asks by its usual time" keeps this as it is; its usual time is its tests' times summed, so a busy computer makes it longer (6,893 s to 10,836 on one day), and the wait with it; and what's printed, "waiting for 4 workers", when it held out for 13.

## Added: how the workers are used, sampled with the load

devalbo, 2026-12-27: "i think if we're monitoring tests, when we sample load level, we should also probably measure worker utilization".

**Each sample has, at one moment:** the workers there are, those held, and of those how many are on a test file; how many suites wait, and for how many workers; how busy the processors are; and the load. The shared record has all but the last two already: a worker's `doing` is the file it's on.

**What it tells apart, that load can't:** held and working; held and idle; free while a suite waits; and a busy computer with no worker held, so something else is using it.

**Tried by cl-albo1 at slice-047b's candidate,** eight looks in half a minute from 15:17:35 UTC, by reading alone, 13 workers and 14 processors:

| At       | Held | On a test file | Processors busy | Load |
| -------- | ---- | -------------- | --------------- | ---- |
| 15:17:35 | 13   | 9              | 96%             | 59   |
| 15:17:39 | 13   | 2              | 49%             | 54   |
| 15:17:43 | 13   | 1              | 40%             | 54   |
| 15:17:47 | 0    | 0              | 34%             | 51   |
| 15:17:59 | 0    | 0              | 100%            | 64   |

- **At a suite's end most of its workers are held and idle,** as the last long files finish. Nobody waited then; where one does, those could be given back early, which is for the design to weigh.
- **The load lags:** it said 54 with the processors 40% busy. So how busy they are is what's sampled for that, and the load beside it.
- **Then all the processors were busy with no worker held.** What by wasn't looked at. The daily says how often that is.

**Not known by it:** how hard a worker on a file is working, as one that waits on a program it started looks the same. That's item 325.

**Smaller suites are the other half of it** (devalbo, 2026-12-27: "this is also one of the reasons to have chunked, smaller suites"): for slice-031j, in `slices/slice-031/scenario-times/idea.md`. This slice's rule should suit a check of many middling suites, as well as today's one large one.

## The record replayed, 2026-12-28 (UTC), by cl-albo1: 120 by itself makes it worse

devalbo: "are we seeing any benefits from the worker locks we added a bit ago?", then "yes" to this design next.

**What the pool has done:** of 17 candidates before it, 6 failed on time limits; of 28 since, 1. In the 30 hours of the computer's record, 1,865 suites that ran under a minute worked 4.9 hours and waited 23.4.

**Every finished suite asked for again,** when it was, by each rule: `replay.py` and `replay-more.py`, beside this, which only read the record. Small is under 120 s of tests, 1,765 of them; big is 1,000 s and up, 58.

| Rule                                                             | Small ones waited | Over a minute | Longest   | A big one, asked to ended |
| ---------------------------------------------------------------- | ----------------- | ------------- | --------- | ------------------------- |
| as it was                                                        | 22.1 h            | 321           | 18.8 m    | 13.8 m                    |
| today's rule, replayed                                           | 34.1 h            | 382           | 28.7 m    | 13.3 m                    |
| 120, times known everywhere, as agreed                           | 64.8 h            | 533           | 22.9 m    | 17.6 m                    |
| the same, 2 workers kept from the long                           | 10.7 h            | 193           | 8.8 m     | 19.1 m                    |
| **the same as agreed, and small ones over the limit, 4 at once** | **1.6 h**         | **13**        | **2.6 m** | **11.1 m**                |
| that one, all work 15% slower                                    | 3.1 h             | 38            | 3.3 m     | 14.4 m                    |

- **Why 120 alone is worse:** the scenarios still take all 13, and a smaller suite with fewer workers holds them longer, so the queue is longer.
- **Over the limit:** a suite under `longFromSeconds` that finds none free starts on one worker, up to 4 such at once: 17 at the most, on 14 processors. bfg does so with no number to it.
- **What the replay isn't:** the first two rows should be alike and aren't, so only the rows against each other say anything. It asks at the same moments whatever went before, and knows what a crowd costs only by the 15% row. The two workers kept row holds out 30 s at the most.
- **What it risks:** the time limits' failures coming back. So the 4 is a setting, 0 turns it off, and the dailies watch it, as item 5 has it.

## Priorities, and what turned up beside them, 2026-12-28 (UTC)

devalbo: "it's clankers that would mostly be waiting anyway, right? they can be patient"; then "maybe certain types of runs or suites should have priorities, like candidate runs... do we have a concept/field we could use for that?"

- **`plan-draft.md` isn't sent to its readers.** One over the limit at a time is worth little beside today's rule, 31 hours for 34, which cl-albo1 had said wrongly, against the 120 alone.
- **The fields there are,** in a run's row: `command`, which 11 of cl-rv1's `check:all` share with cl-ops1's 16; `purpose`, which is prose; and `branch`, `candidate/…` for all 16 candidates and nobody else. There's no priority.
- **Going first is worth little:** a candidate's scenarios waited 5.6 minutes, and would wait 5.0 (`replay6.py`). They wait for work that has begun. Workers saved up for them give 4.5, and everyone else waits twice as long (`replay7.py`).
- **The scenarios go no faster on 13 workers than on 9,** by the record:

  | Suite                               | On 7   | On 9   | On 13                     |
  | ----------------------------------- | ------ | ------ | ------------------------- |
  | `scenarios-whole`                   | 16.7 m | 15.0 m | 15.0 m, 13.0 at the least |
  | `scenarios`, 3,340 and more of them | 11.3 m | 6.2 m  | 5.9 m                     |

  Few runs: 1 and 2 at 9, 1 and 1 at 7, against 15 and 6 at 13. So every replay before this, which has them faster by the number, is wrong for the big ones.

- **Held to 9, the candidates' scenarios alone,** (`replay8.py`): everyone else waits 22 hours for 33, and a candidate ends a minute sooner. It loads the computer less, not more.

## On hold, 2026-12-28 (UTC)

A last plan was written, the two big scenario suites asking for 9 of the 13 workers by one argument, and sent. devalbo then: "i think we should leave this alone until we have smaller scenario chunks, which can be run with more, but shorter, suites". So the pool stays as it is, and this is looked at again once slice-049 has the scenarios in chunks.
