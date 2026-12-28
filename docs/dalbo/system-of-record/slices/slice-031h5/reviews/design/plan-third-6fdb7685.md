# slice-031h5: the queue for workers, played again from a file

Branch `slice-031h5-queue-simulator`. Decided by devalbo.

Affects: `packages/shared-dalbo-folder`: a simulator, and what a suite asks for as it waits taken into one function; the root's `package.json`

**State: the third version, 2026-12-28 (UTC), by cl-albo1, for its readers;** the first two were changed by devalbo's words before anybody had answered them; read against `main` at `8b206508`. Its definition of done is agreed.

## Why this slice

How suites wait for workers is changed next, in slice-031h4. Tried on the real computer, one change takes a day of landings to judge, and a bad one costs everybody that day. Tried on what's recorded, it takes seconds.

## Interview

- devalbo, 2026-12-28: "i feel like you should build a simulator/model to capture these scenarios/measurements".
- devalbo, the same day: "the simulator should be determined in terms of inputs, random seed value, and an output report with its assessment (simulation can be re-run if assessment wants to be re-analyzed)"; "we should be able to run the simulator against historic data/conditions and see if it holds up"; "a suite should ask when it's starting up, right? couldn't the simulator have that happen?"
- devalbo, 2026-12-28: "the point of the simulator is to help confirm/refute hunches, not to match to data perfectly".
- devalbo, the same day: "inputs to the simulator should be number of clankers involved and number of workers on machine... also, test runs should have variance (based on size, of course)"; and of taking the variance from the record: "yes, use real data to help inform the variance... good idea".
- All of it, and what done means, is in [idea.md](idea.md).

## Goal

```text
$ pnpm workers:simulate --clankers 2,5,8 --workers 13 --hunches backoff.json --seed 7
12 hours at work, 24 times over                      (made-up numbers)

HUNCH: at most 9, then 7, has landings done sooner
2 clankers   REFUTED        2.5 min later
5 clankers   CONFIRMED      2.2 min sooner
8 clankers   CONFIRMED      6.7 min sooner

HUNCH: small suites waiting 10 s first has landings done sooner
2, 5, 8      NO DIFFERENCE
```

## Done when

- [ ] **The same inputs and seed give the same report,** to the letter.
- [ ] **The report has its inputs, what was measured, and its assessment, apart;** the assessment can be made again from a kept report.
- [ ] **It plays by dalbo's own rule,** and never by a copy.
- [ ] **It's given how many clankers there are, and how many workers the computer has.**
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

Contract: [queueSimulator.contract.ts](queueSimulator.contract.ts).

1. **It's in `packages/shared-dalbo-folder`, by an entry of its own,** `dalbo-shared-dalbo-folder/simulator`. The rule and the record's format are there, and nothing else may read the record. No suite loads that entry.
2. **What a suite asks for as it waits becomes one function, `AskingNow`.** Today it's a line in `triedAt`, `patient ? suite.most : suite.least`. Real suites and simulated ones both call it, and `workersFor` answers both, unchanged.
   - It takes the rule to ask by: the shape, its step, the most a suite may have, and what's kept for it. **Real suites are given today's, fixed in the code,** and every case in `tests/unit/cases` passes as it is. slice-031h4 makes it a setting.
3. **Each suite looks by itself, once a second from when it asked,** at its own part of the second. **This is what the rough one had wrong,** and it's most of the fault. It served all who waited in line, at one moment, so the first took all it could use and those behind got nothing. Really, one behind often looks first and takes what's spare. By `rough/own_looks.py`, minutes waited, the record's second half, in stretches of 10 minutes:

   |                 | What happened | All in line | Each by itself |
   | --------------- | ------------- | ----------- | -------------- |
   | Whole scenarios | 7.30          | 6.40        | 7.38           |
   | Long suites     | 2.82          | 3.74        | 3.30           |
   | Short suites    | 0.83          | 1.52        | 0.83           |
   - **The rule alone is right:** against the workers really free at each second, it gives the real wait to within 5 seconds for 93 to 97% of suites (`rough/rule_alone.py`).
   - **Near enough to try hunches by.** Long suites come out half a minute over; why isn't looked for.

4. **It's given how many clankers, and how many workers.** Each clanker rests, starts a run, waits till all of it has ended, and rests again. So one that's held up asks later, as in life, and a long wait doesn't pile up more than it would.
   - **The runs and the rests are the record's,** drawn by the seed: `--take` writes them to a file, some 2,000 runs. A made-up file does as well.
   - **`--clankers 2,5,8` and `--workers 8,13,20` play each pair by itself,** and a hunch has a verdict for each: what's right for eight clankers may be wrong for two.
   - A clanker here never stops for the night, so two of these are busier than two real ones.
5. **How long a suite takes varies by its size,** drawn by the seed. From the record, each package's tests against their own usual time, their workers taken out:

   | Usually takes  | Two in three come within  | From  |
   | -------------- | ------------------------- | ----- |
   | under 10 s     | 1.23 times, over or under | 1,634 |
   | 10 to 60 s     | 1.33                      | 707   |
   | 1 to 5 minutes | 1.22                      | 169   |
   | over 5 minutes | 1.17                      | 59    |

   Taken anew by `--take`, by the middle of how far off they are, so that a few odd runs don't set it. Every policy is given the same draws.

6. **How long a suite takes by its workers is a guess, and several are tried:** a power of 0.3, 0.5 and 0.8, unless others are given. The record's own is about a half. Nothing is fitted.
7. **A hunch is written so it can come out wrong:** this policy is better than that one, for this kind of suite, by waiting or by being done, by at least so much. It's **confirmed** or **refuted** where it's so by every guess, in nine of ten times over; **no difference** where it's under that much; else it **depends**, and the report says on what.
8. **For a recorded queue, what happened is shown beside today's rule,** a line, and decides nothing.
9. **A file is made by `pnpm workers:simulate --take <file> --since <time> --until <time>`,** read only. It has no person, folder, branch, commit or purpose. A suite follows another where, in the record, it asked within 2 minutes after that one ended, in its run or in the same clanker's run in that folder before it; else it asks at its time.
10. **The named queues,** made up, in `tests/unit/simulator/`: a swarm of small suites before a long one; two whole scenarios at once; one that never ends; quick runs beside a landing; a long one that goes down to 2 workers, and to 1. **Each has a most that anyone may wait, by today's rule,** written in the test. slice-031h4 lowers them.
11. **The report is JSON, by `--out <file>`,** and what's printed is made from it. `--assess <report>` makes the assessment again and plays nothing. One that a decision rests on is kept in its slice's folder.

### What it changes, and what that reaches

- **Adds:** the simulator, its entry, its command, the named queues. **Reworks:** `suiteStarting.ts`, one line into a function. **Takes out:** `rough/`.
- **No new package, no dependency, no row or format, no setting.** Nothing a suite does changes.
- **Crosses:** slice-003f, for the clock and chance: this has neither, but the seed. slice-031h4 comes after it.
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
- **A crew:** no clanker has two runs at once; one held up starts its next run later; twice the clankers are never less busy.
- **The variance:** drawn many times, each size's comes out as it was given; at 1, nothing varies.
- **The verdicts:** a hunch that's made true, one made false, one between two policies that are the same, and one that turns on the guess, each come out so; a report kept and assessed again gives the same.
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
- **2026-12-28, the third version:** clankers, workers and variance as inputs, by devalbo's words; tried by `rough/crew.py` and `crew_sure.py`.
- **Next:** its readers, then devalbo's approval.
