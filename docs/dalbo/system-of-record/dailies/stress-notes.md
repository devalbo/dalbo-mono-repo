# What the stress cases are worth to a daily: notes

Kept by cl-ops1 from 2026-12-26, for devalbo to work through. devalbo, that day: "how critical are the stress cases, in your opinion - can we reduce their count/duration without impacting coverage?", then "leave today's run go, take notes, and we'll work something through about what's strictly necessary for stress tests as part of dailies". **Nothing is decided, and nothing has been sent to cl-albo1.** The cases are as `docs/dalbo/features/stress/README.md` has them.

## What they've found

- They came from slice-033, which met messages lost and reads refused, a few times in a hundred, with two dalbos at once.
- **One whole run since they landed as they are now:** 2026-12-24, 22 of 22, 1,470 tries, no failure. On 2026-12-23 and 24 none loaded, for four landings, and nobody saw till a daily.
- **2026-12-26:** 22 of 22, 1,470 tries, no failure, in one go of 40.0 minutes.

## What each took on 2026-12-24

Added up, 56.1 minutes; by the clock 41.2, in two goes of 21.8 and 19.4, the second beside a candidate's check.

| Case | What                             | Stores | Tries each                                                 | Minutes, added up | cl-ops1's view                             |
| ---- | -------------------------------- | ------ | ---------------------------------------------------------- | ----------------- | ------------------------------------------ |
| 01   | one author's two sends at once   | four   | 60                                                         | 5.8               | high: the fault there was                  |
| 01b  | the same, a new author           | two    | 60                                                         | 8.8               | medium: rare, and Evolu alone has it       |
| 02   | a send beside three reads        | four   | 60                                                         | 10.3              | high: the fault there was; a poll's shape  |
| 03   | six authors at work at once      | four   | 20                                                         | 6.9               | high: nearest a real day                   |
| 04   | a writer killed before each step | four   | one a step: SQLite 20, JSON 30, Evolu 249, all of them 331 | 16.5              | high, but part of it is made twice         |
| 05   | 01 with a relay                  | two    | 60                                                         | 2.5               | medium: a sync's race, tested nowhere else |
| 05b  | 03 with a relay                  | two    | 20                                                         | 5.4               | medium, the same                           |

Case 04 took 8.0 minutes on Evolu alone, and 7.1 on all the stores together.

## Beside it, 2026-12-26

Added up, 49.6 minutes; by the clock 40.0, 18:49 to 19:29 UTC, a candidate's whole check beside it from 18:58.

| Case | 24th | 26th |
| ---- | ---- | ---- |
| 01   | 5.8  | 5.6  |
| 01b  | 8.8  | 4.2  |
| 02   | 10.3 | 7.5  |
| 03   | 6.9  | 8.7  |
| 04   | 16.5 | 13.9 |
| 05   | 2.5  | 3.6  |
| 05b  | 5.4  | 5.7  |

Case 04 took 5.0 minutes on Evolu alone and 7.9 on all the stores together. The page didn't wait for the run: it was written at 19:02, and the result added after.

## Ways to take less time

1. **More of case 04's kills at once.** Two go at a time now (`AT_ONCE` in `killedSteps.ts`), each in a copy of its own. It should find the same; not tried, so what it saves isn't known.
2. **Case 04 on Evolu alone weekly, or when the stores' code changes.** Most of its kills are probably made again on all the stores together, by the counts; the steps themselves haven't been compared. Less often looked at: recovery where Evolu is the only store. A guess: 4 to 8 minutes by the clock.
3. **Case 04 only when what it runs has changed.** Its seed is the step, so the same code should give the same result, unlike the others, which go by the machine's timing. Most days have a landing, so it may seldom be skipped.
4. **Fewer tries: cl-ops1 advises against.** 60 with no failure rule out a fault seen 1 time in 20 or more; 30 would rule out 1 in 10.
5. **Fewer stores for 01, 02 and 03: cl-ops1 advises against.** Each store's timing is its own.

## To work through with devalbo

**Answered, 2026-12-26:** asked whether the trouble is the 41 minutes or that the daily waits for them, devalbo: "it's more the waiting". So the first thing to try is the page and the backup finished without them, their result added after, and nothing cut. Tried first on that day's daily. The other two questions are open.

- What must a daily rule out, each day: how rare a fault, and in which cases?
- Which cases are for each day, which for each week, and which for a change to the stores, the lock or messages?
- Is it the length that costs, or that the page and the backup wait for it? They could be done first, and the stress cases' result added after.

## To find out first

- The steps of case 04 on Evolu alone, set against those on all the stores together.
- Case 04 timed with more kills at once, on a machine that's otherwise quiet.

## 2026-12-27

At `4e351943`, 13:57 to 14:24 UTC, 27 minutes by the clock, slice-047g's candidate beside them from 14:04. Minutes, added up: 01 3.9, 01b 2.9, 02 5.4, 03 5.5, 04 11.7, 05 2.6, 05b 3.7.

**One try failed, by the case's own fault:** STRESS-05 on all the stores together, seed 1001. Its relay was, as worked out, on a port another program held on `127.0.0.1`, so the sends reached that program (the day's page, finding 7). Nothing was lost, and dalbo did its part.

## 2026-12-28 and 29

24 of 24 on both days: 1,624 tries in 55 minutes at `cf563f06`, three builders testing beside them, and 1,631 in 39 m 18 s at `a3ebef87`, with slice-057j's cleaned code. Case 06, a full store, is in both. Answered, 2026-12-29T13:44:35.806Z, devalbo: "run them as part of the dailies, as their own part of the run". So all of them, each day, as part 39.

## 2026-12-30

24 of 24, 1,631 tries, none failed, in 38 m 8 s at `fb5da3f1`, seed 19264.

**For the next daily, look at STRESS-03 first.** It failed on two sets of stores in cl-rp1's whole run on slice-057f, with StrykerJS and other runs beside it, and passed by itself (cl-rp1/1071). Slice-057f changes the stores' lock code, and its hand-off no longer waits for a whole run: devalbo, 2026-12-30T20:19:36.230Z, "yes", to leaving it to the next daily.

## 2026-12-31

23 of 24, 1,637 tries in 41 m 18 s at `d7c4090e`, seed 38609. **STRESS-04 failed on all the stores together, 256 of 408 tries, and the case is what's wrong.** It kills a `slice add`, runs `slices`, and wants the stores alike then. Since slice-062g, which landed after the last run, a read writes nothing and the next write finishes what was stopped. In each failed try's own words, `slices` exited 0 and said so. Killed by hand at 16 moments, the next write left SQLite and the JSON store alike each time (`historic/dailies/2026-12-31/killed-partway.py`). How the case should read is asked of cl-albo1 (1746).

**STRESS-03, looked at first as the last note asked,** passed by itself at the landing, and passed here on all four sets.

**What it says of when they're run:** a slice that changes what a killed command leaves changes a stress case, and no landing runs those. The daily found it a day later.
