# A simulator of the queue for workers

By cl-albo1, 2026-12-28 (UTC), an idea of devalbo's. slice-031h5, added that day; before slice-031h4, whose rules are tried by it. The rough one is in [rough](rough/README.md).

## What done means

devalbo: "i feel like you should build a simulator/model to capture these scenarios/measurements". **What done means is agreed** (devalbo, 2026-12-28: "yes"):

1. **Inputs, a seed, and a report.** The inputs are the queue, the policies, and how long a suite takes by its workers. The same inputs and seed give the same report, to the letter (devalbo, 2026-12-28: "the simulator should be determined in terms of inputs, random seed value, and an output report with its assessment (simulation can be re-run if assessment wants to be re-analyzed)").
2. **The report has its inputs and its seed, what was measured, and its assessment apart:** which policy is best, by what, and how sure. So an assessment can be made again from the same measurements, or the whole run again.
3. **It plays by dalbo's own rule,** `workersFor` and what a suite asks for, and never by a copy.
4. **The queue is this computer's record, taken as a file that's kept, or a made-up one with a name:** a swarm of small suites, two big ones at once, one that never ends, a clanker's quick runs beside a landing, and **a big one that backs off to 2 workers, or to 1** (devalbo, the same day).
5. **Many times over, by the seed,** so luck is told apart; and it says how near it comes to what was recorded.
6. **The named queues are tests,** so a change that brings a bad wait back fails.

7. **It's held against what happened** (devalbo, 2026-12-28: "and we should be able to run the simulator against historic data/conditions and see if it holds up"). A stretch of the record is played by the rule and the settings that were in force then, and each suite's wait and end put beside its real one. What's guessed is fitted on one stretch and tried on another. The report says how far off it is, for each kind of suite, and the assessment says nothing finer than that.

8. **A suite asks as it starts up** (devalbo, 2026-12-28: "a suite should ask when it's starting up, right? couldn't the simulator have that happen?"): so long after what it waited for had ended, and not at the time in the record.

9. **Clankers code between quick checks,** so those have a spawn rate (devalbo, 2026-12-28: "i think we should account for delays from dev clankers doing a dev cycle before spinning up a quick check again"; "there's a "spawn rate" for quick checks due to this").

10. **How many clankers of each type is an input,** and quick checks go up with the builders (devalbo, 2026-12-28: "spawn rate for quick checks should be proportional to number of builder clankers"; "maybe we need clanker types as inputs, not just total number of clankers").

11. **It plays the clankers' work,** and says how many slices land (devalbo, 2026-12-28: "a maintenance clanker is like a coding clanker... and only a landing clanker tries to run landing checks... handoff checks are proportional to number of builder clankers, and a handoff can fail at a rate proportional to "difficulty" of a slice (more difficulty means higher likelihood of handoff failing and having to be reworked)").

**Points 5 to 7 are put right by devalbo the same day:** "the point of the simulator is to help confirm/refute hunches, not to match to data perfectly". So it's given a hunch and gives a verdict; nothing is fitted, and what happened is shown beside it and no more.

**And two inputs more, and variance,** devalbo, the same day: "inputs to the simulator should be number of clankers involved and number of workers on machine... also, test runs should have variance (based on size, of course)"; "yes, use real data to help inform the variance... good idea".

**How the rough one holds up,** by today's rule, minutes waited on average (`queue_linked.py`):

|                                                                         | Whole scenarios | All big suites | Small suites |
| ----------------------------------------------------------------------- | --------------- | -------------- | ------------ |
| what happened                                                           | 5.8             | 2.4            | 0.7          |
| each asks at its recorded time                                          | 4.9             | 4.1            | 2.0          |
| each asks after the one before it, in its run or the clanker's last run | 5.2             | 3.8            | 1.2          |

- **Asking as it starts takes half of the fault away for small suites, and little for big ones.** In a run most suites ask at once, before any has ended: 216 of 3,156 follow another in their own run, and some 2,000 more follow the same clanker's run before.
- **Why, found 2026-12-28:** the rough one served all who waited in line at one moment, so the first took all it could use. Really each looks by itself once a second. With that put right (`rough/own_looks.py`), by the record's second half in stretches of 10 minutes: 7.4 for 7.3, 3.3 for 2.8, and 0.8 for 0.8.
- **With that right, over the whole record,** the whole scenarios wait 5.7 minutes by today's rule (really 5.8), 3.9 with at most 9, 3.2 with 9 then 7, and 2.9 with all it asks for kept.
- **The policies came out in the same order before it was found:** today's, then at most 9, then 9 and 7, then with all it asks for kept: 5.2, 3.7, 3.2 and 3.0 minutes for the whole scenarios, and 28.7, 26.5, 26.5 and 19.3 at the worst for a big one.

`tests/unit/cases/orders.test.ts`, in `shared-dalbo-folder`, runs made-up orders by the real `workersFor` already: where to start.
