# Suites that ask for fewer workers the longer they wait

By cl-albo1, 2026-12-28 (UTC). slice-031h4, added that day. **devalbo decided there's to be a small slice of its own for it,** ahead of the rest of slice-031h1 (to cl-ops1, 15:01 UTC, cl-ops1/1139). **What done means is agreed** (devalbo, 2026-12-28: "yes"). It takes the place of the fixed half that was here.

## devalbo's words, 2026-12-28

- "clankers not clanking is a smell"
- "i feel like that waiting for workers could be framed as an exponential backoff situation"
- of cl-ops1's reading, that what backs off is how many it asks for and not how often: "yes, send it to albo1... times/counts can be configurable, or a curve/shape can be defined with an enum rather than have to be explicitly defined"
- of what done means, as first proposed: "i think there should be a maximum any suite should be able to claim (configurable)"

## What happens today

A long suite asks for all it wants for a tenth of its usual time, 18 minutes for the whole scenarios. Four workers are kept free for it from everybody behind it, and it refuses them itself while it holds out for 13. So they stand idle (cl-ops1/1139, at `cf563f06`).

## Tried on the record

Its waits from 2026-12-26 19:41 to 2026-12-28 15:19, read only: 409 waits of a minute or more by suites wanting 8 workers or more, 26 of them the whole scenarios'. For those 26, minutes on average, from asking to done:

| Shape                             | Waited | Done in | Worst | With under 7 workers |
| --------------------------------- | ------ | ------- | ----- | -------------------- |
| as it is                          | 6.4    | 20.6    | 34.9  | 0                    |
| **all for 3 minutes, then half**  | 3.8    | 18.7    | 26.3  | 0                    |
| half at once                      | 3.3    | 18.9    | 26.3  | 0                    |
| halving each 3 minutes, down to 4 | 3.6    | 19.6    | 36.5  | 3                    |
| halving each minute, down to 4    | 2.8    | 22.0    | 36.5  | 9                    |

**And with the most that one suite may have,** the same 26, minutes from asking to done:

| The most | Holding out for it, on average and worst | 3 minutes, then 7 |
| -------- | ---------------------------------------- | ----------------- |
| 13       | 19.9, 34.9                               | 18.7, 26.3        |
| **9**    | 19.5, 34.9                               | 18.8, 26.3        |
| 8        | 19.8, 34.9                               | 19.3, 26.5        |
| 7        | 20.0, 27.4                               | 20.0, 27.4        |

- **9 costs a landing nothing to speak of, and leaves 4 for others the whole time.** With the computer to itself it's about a minute slower than with 13. What the others gain isn't in the table: a replay can't say it.
- **A maximum alone doesn't mend the worst wait;** asking for fewer does. 115 of 3,143 suites had more than 9.
- **To half is worth it, and below half isn't:** a suite keeps the number it starts with, and with 4 it takes at least twice as long.
- **All 409 waits come to 8 to 11% less** by any of these.
- **Somebody was waiting for 11.1 hours,** and 14 worker-hours stood free meanwhile, a tenth of all there were.
- **What it can't say:** what each earlier start would have changed for the others. The run's time by workers is 16.7 minutes at 7 and 15.0 at 9, seen once each; 14 at 13; and 28 at 4 is put there by me, the low end of "two to three times".

## The whole queue played again

**The tables from here on are from a simulator that had a fault,** found 2026-12-28: it served all who waited in line at one moment. Put right, the first table's order stands: the whole scenarios wait 5.7 minutes by today's rule, 3.9 at most 9, 3.2 with 9 then 7, and 2.9 with all it asks for kept, but that last is done no sooner, 18.3 for 18.1. **The rest is played again in the next section, which is the one to go by.**

devalbo, 2026-12-28, of small suites slipping in ahead of a big one: "a swarm of small ones could slip in... so maybe a small suite needs a delay before it is granted any workers if the worker count is below a threshold?" Tried, by [the simulator](../slice-031h5/rough/README.md): everybody's starts, 40 times with the arrivals moved a little. Minutes, on average:

| Policy                                                       | Whole scenarios waited | Done in | Big suites waited | Small suites waited |
| ------------------------------------------------------------ | ---------------------- | ------- | ----------------- | ------------------- |
| today's                                                      | 4.5                    | 18.6    | 4.9               | 2.8                 |
| 13, then 7                                                   | 2.8                    | 17.2    | 4.6               | 2.5                 |
| at most 9, holding out                                       | 2.7                    | 17.5    | 2.7               | 1.3                 |
| **9, then 7, and what it asks for kept for it**              | 2.0                    | 16.9    | 2.7               | 1.3                 |
| 9, then 7, nothing kept at first                             | 2.3                    | 17.3    | 2.4               | 1.0                 |
| the same, and a small one waits a minute if under 7 are free | 2.3                    | 17.3    | 2.5               | 1.1                 |
| the same, 3 minutes                                          | 2.4                    | 17.3    | 2.8               | 1.5                 |

- **devalbo's maximum does the most,** for everybody: it halves what big and small suites wait.
- **The swarm is there and is small,** 0.3 minutes for the whole scenarios. A delay for small suites doesn't take it away, and has them wait longer.
- **Keeping what it asks for, 9 and then 7, does:** nobody behind it can take those. So the fourth point is met, since what's kept is what it would take.

**Waits of seconds, and backing off to 2 or 1,** asked for by devalbo the same day: "i think the delay should be on the order of seconds, not a minute... i also think the simulator should be run to test for cases where the backoff goes down to 1 or 2 workers". By `queue_low.py`, 16 times each, with two guesses of how a big suite fares with few workers, slow and quick. Minutes:

| After 9, then 7, then 4 as its patience ends | Whole scenarios done in | Worst | Big suites done in | Small suites waited |
| -------------------------------------------- | ----------------------- | ----- | ------------------ | ------------------- |
| stays at 4                                   | 16.8 to 16.9            | 28-29 | 4.2 to 4.3         | 1.3                 |
| the same, small ones wait 5, 10 or 30 s      | the same                | 28-30 | the same           | 1.3 to 1.4          |
| 2 after 3 minutes more                       | 16.8                    | 28-29 | 4.2                | 1.2                 |
| 2, then 1, 3 minutes each                    | 16.8                    | 28-29 | 4.2 to 4.3         | 1.2                 |
| 2 as soon as its patience ends               | 16.9 to 17.0            | 31-34 | 4.1 to 4.3         | 1.1 to 1.2          |
| 1 as soon as its patience ends               | 17.2 to 17.8            | 41-58 | 4.0 to 4.8         | 0.8 to 1.0          |

- **A delay of seconds changes nothing,** where what a big suite asks for is kept for it.
- **Going on to 2, some minutes later, does no harm and next to no good.** At once, it makes the worst landing longer, and 1 far longer.
- **What it rests on isn't measured:** how long a big suite takes with 1 or 2 workers.

**A clanker's own quick runs,** `pnpm quick` and tests run by hand (devalbo, the same day: "what about small delay for clankers that need to run quick checks for their dev work?"). Recorded: half of the tests run by hand had no wait, and the worst tenth 68 seconds or more; `quick`'s small suites, 8 and 26 seconds. By `queue_quick.py`, 16 times each, 1,784 such suites:

| Policy                                               | They waited, average | Worst tenth | Within 10 s | Whole scenarios done in |
| ---------------------------------------------------- | -------------------- | ----------- | ----------- | ----------------------- |
| today's                                              | 137 s                | 501 s       | 56%         | 18.5 min                |
| 9, then 7, then 4, all it asks for kept              | 53 s                 | 204 s       | 68%         | 16.9 min                |
| **the same, and they may take what's kept, up to 4** | 38 s                 | 142 s       | 72%         | 16.9 min                |
| the same, with 1 worker for them alone               | 172 s                | 612 s       | 50%         | 18.7 min                |

- **They're let past a big suite's kept workers,** and nobody else pays for it. **To be put to devalbo with the plan,** since it's more than the six points.
- **A worker set aside for them makes it worse for everybody,** them too: all the rest go slower, and the queue is longer.
- **For the design:** `workersFor` is format 1's rule for good, so letting one past is a change to who starts next. An older dalbo mustn't come to another answer.

**The simulator is slice-031h5,** built before this one: [its idea](../slice-031h5/idea.md).

## Hunches, by the simulator put right

2026-12-28, `slice-031h5/rough/hunches.py`: 12 times over with the arrivals moved, by three guesses of how long a suite takes with fewer workers (0.3, 0.5, 0.8). A landing is the whole scenarios, from asking to done. Under 30 seconds is no difference, 15 for quick runs; both are my numbers. "9, 7" is at most 9, then 7 after 3 minutes.

| Hunch                                                       | Verdict           | By how much, by each guess               |
| ----------------------------------------------------------- | ----------------- | ---------------------------------------- |
| At most 9 has long suites wait less                         | **confirmed**     | 60, 46, 38 s                             |
| At most 9 has landings done sooner                          | depends           | 60 s sooner, 6 sooner, 45 later          |
| 9, 7 has landings done sooner than 9 alone                  | depends, just     | 36, 33, 22 s, better every time          |
| Keeping all it asks for has landings done sooner            | depends, just     | 27, 30, 39 s, better every time          |
| Small suites waiting 10 s first has landings done sooner    | **no difference** | 4, 0, -2 s                               |
| Going down to 2, 3 minutes later, has landings done sooner  | **no difference** | 8, 10, -4 s                              |
| Going down to 2 or 1 at once makes the worst landing longer | depends           | 2: 4 min shorter to 8 longer; 1: 3 to 13 |
| Quick runs let past wait less                               | **confirmed**     | 31, 33, 41 s: from 48 s to 13            |
| Quick runs let past cost landings, or long suites           | **no difference** | 3, 3, -8 s; 9, 6, 7 s                    |

- **Not worth building:** a delay for small suites, and going below 4. **For the rest go by the next section,** which has the quick runs otherwise.
- **What the maximum is for is everybody's waiting,** and not a landing's own time: that comes out from a minute sooner to three quarters later.
- **What most of the "depends" turn on is how long a suite takes with fewer workers,** which slice-031i will measure.

## By how many clankers are at work

2026-12-28, `slice-031h5/rough/crew_sure.py`: 13 workers, 24 times over, with how long a suite takes varying as the record's do. Minutes; in brackets, what luck alone could make of it.

| Clankers | At most 9, then 7: landings done | Then quick runs let past: they wait | Long suites wait | Landings done       |
| -------- | -------------------------------- | ----------------------------------- | ---------------- | ------------------- |
| 2        | **2.5 later** (1.4)              | the same                            | the same         | the same            |
| 3        | 1.4 later (1.9)                  | 0.1 less                            | **0.4 more**     | the same            |
| 5        | **2.2 sooner** (1.7)             | 0.4 less                            | **1.5 more**     | 1.2 later (1.4)     |
| 8        | **6.7 sooner** (1.9)             | 1.2 less                            | **4.3 more**     | **4.2 later** (1.5) |

- **At most 9, then 7, is right where many are at work,** and costs a landing something where few are. How much is likely less than it says: here a whole scenarios run takes 1.2 times as long with 9 as with 13, and the record's say 1.07, seen once each.
- **Quick runs let past aren't free,** and devalbo has said they're worth it: below.
- **A thing for the design to ask:** whether the most should be held to only where somebody else is waiting or at work, so that a landing with the computer to itself has all 13.

## Quick checks go first

devalbo, 2026-12-28: "it's ok for a bigger run to go a little longer than a clanker to be slowed from coding because it's waiting to run a quick check". So a clanker's own quick run is let past what's kept for a waiting suite, up to 4 workers.

**With a dev cycle between them** (devalbo, the same day: "i think we should account for delays from dev clankers doing a dev cycle before spinning up a quick check again"; "there's a "spawn rate" for quick checks due to this"). By the record, a clanker codes 57 seconds at the middle, and 147 on average, before the next. By `slice-031h5/rough/crew_spawn.py`, 13 workers, 14 times over, over "at most 9, then 7":

| Clankers | Quick commands an hour, each | They wait    | Long suites wait | Landings done, minutes (luck) |
| -------- | ---------------------------- | ------------ | ---------------- | ----------------------------- |
| 3        | 29                           | 13 s to 4 s  | 1.8 to 2.3 min   | 22.4 to 23.6 (1.8)            |
| 5        | 23                           | 42 s to 12 s | 2.6 to 4.3 min   | 24.5 to 25.3 (1.5)            |
| 8        | 17                           | 95 s to 19 s | 3.5 to 8.1 min   | 24.7 to 28.8 (1.8)            |

- **With five it's as devalbo put it:** a long suite waits under two minutes more. **With eight it's more than a little,** so it's one to look at again if there are ever that many.
- **Against today's rule,** landings are still done sooner by both together with five and with eight: 25.3 for 27.8, and 28.8 for 32.9.
- **Checks that come twice as fast, or three times as slow,** leave the order as it is.
- **All quick runs held to 4 workers together** changes nothing worth having: left out.

## By type of clanker

**The one to go by.** devalbo, 2026-12-28: "spawn rate for quick checks should be proportional to number of builder clankers"; "maybe we need clanker types as inputs, not just total number of clankers". The sections above had every clanker alike. By `slice-031h5/rough/crew_builders.py`: 13 workers, three clankers who aren't builders, 16 times over; each type with its own runs and rests from the record. Today, then at most 9 and then 7, then quick checks first as well:

| Builders      | Quick checks wait, seconds | Long suites wait, minutes | Landings done, minutes (luck) | Quick commands an hour |
| ------------- | -------------------------- | ------------------------- | ----------------------------- | ---------------------- |
| 1             | 80, 60, 14                 | 4.2, 3.8, 4.6             | 27.0, 26.2, 26.8 (1.1)        | 41, 47, 54             |
| **2, as now** | 77, 69, 15                 | 4.2, 4.1, 5.3             | 30.3, 26.4, 27.1 (1.2)        | 67, 70, 84             |
| 3             | 86, 80, 17                 | 4.5, 4.1, 6.1             | 30.8, 26.4, 27.5 (1.1)        | 85, 90, 108            |
| 5             | 93, 98, 19                 | 4.2, 4.3, 7.8             | 32.9, 25.7, 27.7 (1.5)        | 128, 126, 149          |

- **Both together, with two builders:** a quick check waits 15 seconds where it's 77 today, landings are done 3 minutes sooner, and a long suite waits a minute more. As devalbo put it, a bigger run goes a little longer.
- **Builders get a quarter more quick checks done in an hour,** since they're held up less.
- **No cost to landings where few are at work,** as the section with every clanker alike had it: with one builder it's within luck.
- **What it rests on:** the clankers never stop for the night, and how time goes by workers is a guess, a half for every kind.

## By the work itself

**The one to go by, over the last.** devalbo, 2026-12-28: "a maintenance clanker is like a coding clanker... and only a landing clanker tries to run landing checks... handoff checks are proportional to number of builder clankers, and a handoff can fail at a rate proportional to "difficulty" of a slice (more difficulty means higher likelihood of handoff failing and having to be reworked)". By `slice-031h5/rough/crew_work.py`: 13 workers, one lander, 24 times over 12 hours. Today; at most 9, then 7; and quick checks first as well. In brackets, luck.

| Who codes, and slices | Quick checks wait, seconds | A hand-off's check, minutes | A landing's, minutes | Slices landed              |
| --------------------- | -------------------------- | --------------------------- | -------------------- | -------------------------- |
| 2, mixed              | 64, 26, 9                  | 9.5, 9.5, 10.3              | 22.3, 22.2, 22.3     | 13.4, **15.9**, 15.2 (1.1) |
| **3, mixed, as now**  | 73, 49, 14                 | 10.2, 10.0, 12.3            | 26.2, 23.3, 24.0     | 13.6, **16.0**, 15.4 (1.1) |
| 5, mixed              | 90, 99, 21                 | 11.5, 11.2, 15.3            | 30.8, 23.8, 26.8     | 13.7, **16.1**, 13.6 (1.2) |
| 3, all easy           | 80, 49, 14                 | 10.5, 10.4, 11.9            | 24.6, 22.3, 23.3     | 14.8, 17.0, 17.2 (1.4)     |
| 3, all hard           | 68, 47, 15                 | 10.2, 9.9, 11.9             | 25.9, 23.4, 24.3     | 12.1, 13.5, 14.6 (1.2)     |

- **With reviewing counted as coding time** (devalbo, 2026-12-28: "as for simulator, i'm thinking review time can be lumped in with coding time"; gaps in the record up to three hours) the answers stand. Three who code: quick checks wait 77, 41 and 14 seconds, and 14.5, 15.9 and 16.1 slices land (luck 1.2). Five: 90, 90 and 20 seconds, and 13.2, 15.9 and 14.3 (1.5).
- **At most 9, then 7, has about two more slices landed in every one,** most of them by more than luck.
- **Quick checks first costs none that can be told from luck with three who code,** and a hand-off's check takes 2 minutes more. **With five it takes back what the first gained.**
- **With one lander, landing is what holds the rest back:** in every row slices are left waiting to land, 3 to 24 of them, and more who code don't land more. That's outside this slice, and worth devalbo's knowing: landings joined, or a second lander.
- **Its hand-offs are too many for a real day,** since nobody in it reads or designs. So the rows can be held against each other, and not against a calendar.

## With every chance drawn, and the same days for each rule

**The one to go by, over all above.** By `slice-031h5/rough/crew_drawn.py`: 13 workers, one lander, 12 hours, 24 times over. Each rule is given the very same days, so luck is far less. What's new is whether the others hold their checks back while a landing's runs (cl-rv1/928#5). **We do for its first 3 minutes,** by a file (cl-ops1/1189#5). Today's rule; at most 9, then 7; and quick checks first as well:

| Who codes | While a landing runs | Quick checks wait, seconds | A landing's check, minutes | Slices landed    |
| --------- | -------------------- | -------------------------- | -------------------------- | ---------------- |
| 2         | all ask              | 61, 26, 8                  | 22.4, 21.8, 22.4           | 16.2, 18.2, 18.0 |
| 2         | **held 3 minutes**   | 59, 21, 9                  | 21.9, 21.5, 22.0           | 16.1, 18.2, 18.0 |
| 2         | held for all of it   | 5, 3, 1                    | 19.6, 21.2, 21.3           | 15.9, 15.4, 15.5 |
| 3         | all ask              | 74, 48, 14                 | 26.0, 23.0, 23.9           | 16.2, 18.5, 18.2 |
| 3         | **held 3 minutes**   | 73, 47, 15                 | 24.7, 22.6, 23.2           | 16.8, 18.8, 18.5 |
| 3         | held for all of it   | 13, 10, 3                  | 20.2, 21.4, 21.6           | 18.1, 17.5, 17.5 |
| 5         | all ask              | 91, 106, 22                | 31.7, 24.7, 27.2           | 13.7, 17.3, 16.0 |
| 5         | **held 3 minutes**   | 94, 101, 23                | 31.3, 24.3, 26.7           | 14.1, 17.9, 16.6 |
| 5         | held for all of it   | 35, 33, 7                  | 21.1, 22.3, 22.6           | 19.0, 18.2, 18.0 |

- **As we work now, the most helps:** two more slices land in 12 hours with two or three who code, nearly four with five, each well over its luck. Holding for the first 3 minutes changes little.
- **An earlier version of this page took us to hold back for a whole landing,** and said the most costs a little. That's only so where we did, and we don't.
- **For the design:** the most is held only while somebody else wants workers, so a landing that's alone has all 13; and holding back by a file can go, once this has landed.
- **With five, holding back for all of it lands the most,** 19.0, at less than half the quick commands. devalbo's to weigh, if there are ever five.

## Done when

1. **No suite has more than a set number of workers,** `maxWorkersPerSuite` in this computer's settings, 9 unless it's set, and never more than the pool.
2. **A suite that waits asks for all it may have at first, and then for half,** and after its patience for its least, as today. It never waits longer than it would today.
3. **The shape is a word in the settings,** `hold-out` (today's), `half-after` or `halving`, with one number, how long a step is. `half-after`, 3 minutes, unless it's set.
4. **What's kept for a waiting suite is never refused by it** for longer than its first step.
5. **How long workers stood free with somebody waiting is counted each day,** by the daily: devalbo's smell.
6. **An older dalbo and a newer one never decide apart** who starts next.
7. **A clanker's quick check goes before a bigger run that's waiting,** with up to 4 workers (devalbo, 2026-12-28: "it's ok for a bigger run to go a little longer than a clanker to be slowed from coding because it's waiting to run a quick check").

## For the design

- `workersFor` is format 1's rule for good; `need` in `triedAt` (`suiteStarting.ts`) can change alone. The `least` a suite has written is what the others keep for it, and is in the record.
- **Half is of what it wanted, not of the most it may have:** 7 of 13, where half of 9 would be 5.
- **The settings are a strict object,** so what an older dalbo does with a file that has a setting it doesn't know is to be looked at first.
- **Looked at in the code, `cf563f06`:** a setting an older dalbo doesn't know is said and passed over (`node/settings.ts`), so the new ones can be added to `.dalbo/settings.json` at once. `askedFor`, in `vitest-preset`, is where a suite's most is worked out, so the maximum goes there; a number somebody typed is a suite's too, and is held to it.
- **The fourth point isn't met by asking for fewer alone.** Others keep a waiting suite's `least`, 4, and in its second step it wants 7, so with 4 to 6 free nobody has them, till its patience is over. What's kept has to be what it would take: nothing in its first step, and then 7, written in its row as it goes, which an older dalbo reads the same way. Whether keeping nothing at first makes it wait longer than today, which the second point rules out, is to be tried by playing the whole queue again, everybody's starts and not its own alone.
- **slice-031h1** may have nothing left once this lands: its goal, 4 workers left free by the heaviest suites, is the maximum of 9. Looked at then.

## The three-minute pause goes when this lands

devalbo, 2026-12-28, asked "Do you want slice-031h4 to remove the three-minute pause when its worker limit lands?": "yes". So it's kept till then, and this slice's plan takes out, with the limit: the file `candidate-running-by-cl-ops1.txt`, whoever writes it and whoever looks for it, and each place in the guide and AGENTS.md that says to wait. Whoever lands it looks at the first few landings' checks after; if they're slower for it, the pause is put back.

## Nine for any suite, always

devalbo, 2026-12-28, told that the plan has 9 always and not only while others want some: "i think we should cap any single suite at 9 workers, right?". So it's settled, a landing that's alone too. To be quoted in the plan's Interview once cl-rp1 has read the second version, whose blob is held still till then.
