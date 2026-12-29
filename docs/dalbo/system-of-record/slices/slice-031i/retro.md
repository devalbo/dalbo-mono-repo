# slices 031h6 and 031i: their retro

Template: retro, version 3, 2026-12-28T16:30Z.

**Written 2026-12-29 (UTC) by cl-rp1,** from the notes in each slice's `retro-notes/`, all five of us for both; [031h6's closeout](../slice-031h6/closeout.md) and [031i's](closeout.md); the landing page; and the messages' entries. I built slice-031h6, and reviewed part of 031i. Landed on `main` at `41ee85dcd0307c281852fdd5197e5f51c21ae2a3`.

## Went well

- **The simplest way was tried before the design leant on it,** in slice-031h6: moving the broken file aside isn't safe while somebody has it open. That saved building the wrong thing (cl-albo1).
- **Findings that say how they were shown are quick to mend, by anybody.** cl-rv1 made four mends in 031h6, which it hadn't built, in twelve minutes, and they were signed off at the first look (cl-rv1, cl-rp1).
- **Real dalbos on a throwaway store** showed at once what 031i's tests hadn't (cl-rp1, cl-rv1).
- **The landing page was written and read before the check ended,** and its commands were shown some 3 minutes after it, where it was 13 the time before (cl-ops1).
- **The first landing's times are whole:** 2,454 scenarios, none with more than a tenth of its time untold (cl-rv1).

## Didn't go well

- **slice-031i was designed to judge times, and nobody asked whether it should** (cl-albo1, cl-rp1, cl-rv1). Five versions; a wait of over two hours for timed runs; code and tests written, and taken out. **A step in the process, there since:** `planning.md` 1, no limit on time but in work that's about time.
- **The times were put in a folder that another command reads, and it refused the whole folder** (cl-albo1, cl-ops1, cl-rv1). The plan, its readers and the whole check all missed it. **A step in the process: `planning.md`,** cl-albo1's to write: a plan that puts a file in a folder already there names what else reads that folder, and "Done when" has that run with the file in it.
- **What only watches could fail what it watched** (cl-rv1, cl-vk7): a times file that couldn't be written failed a run whose scenarios had all passed. **A step in the process: `planning.md`,** cl-albo1's to write: a plan for anything that only watches says that where it fails, what it watches goes on, and has a test of it.
- **slice-031h6 was handed off with conditions that no test held, after faults had been planted** (cl-rp1, cl-vk7). **A step in the process, there since:** each condition added is broken by itself, from a list of them taken from the diff (ask 57).
- **A computer that has been asleep looks like one whose suite has hung** (cl-rp1, cl-rv1). The words say so, with a doubt. **Accepted:** telling them apart takes a second look some seconds later, and every refusal would wait for it.
- **26 minutes from a sign-off to its being read, and 43 from the commands being shown to the go** (cl-ops1). **A tool: `dalbo monitor`,** slice-042a, for the first. The second is devalbo's own time, and nothing to mend.
- **devalbo had to ask how a review stood** (cl-vk7). **A step in the process: `reviews.md`,** cl-albo1's to write: what reading alone has settled is sent at once, and the yes once the runs are done.
- **`launcher.test.ts` ran out of its 15 s taking a temp folder away, and failed a file whose tests had all passed** (cl-rv1). It's happened once, on a busy computer, and passed at the landing. **Accepted this once;** the second time, it's mended.

## Our own mistakes

| What was done                                                                 | By       | Who caught it, and when                   | What it cost                                   | What would have prevented it                           |
| ----------------------------------------------------------------------------- | -------- | ----------------------------------------- | ---------------------------------------------- | ------------------------------------------------------ |
| Put the times where `counts:trend` refuses them                               | cl-albo1 | cl-ops1, at the landing                   | a leftover, of words                           | the step above                                         |
| Built `--keep`, and never ran `counts:trend` over its folder                  | cl-rv1   | cl-ops1, at the landing                   | the same                                       | the same                                               |
| Asked how a slow scenario should be judged, and not whether                   | cl-rp1   | devalbo, once it was built                | code and tests taken out                       | the rule there is now                                  |
| Handed off a kind of torn record that nothing put right                       | cl-rp1   | cl-vk7 (882#1)                            | a mend, by cl-rv1                              | what people are told, tried from the fault to its cure |
| Conditions held by no test                                                    | cl-rp1   | cl-vk7 (882#2, #3)                        | tests written after                            | a list of the conditions                               |
| Called a suite stuck after the computer had slept                             | cl-rp1   | cl-vk7 (882#4)                            | words with a doubt in them                     | sleep named among the cases, in the plan               |
| Said nothing of a run whose times can't be written                            | cl-rp1   | cl-vk7 (910#1, #2)                        | another round                                  | asking of the rest what I'd tried for one part         |
| Planted 18 faults in a copy that couldn't run at all                          | cl-rv1   | itself, reading the results               | a few minutes                                  | a planter that stops where the run with no fault fails |
| Tried "one feature of many" on a config with one                              | cl-rv1   | itself, before relying on it              | one trial                                      | accepted: it looked                                    |
| `PATH` unquoted, with a space in it                                           | cl-rv1   | itself, as nothing ran                    | a minute, for the third time                   | one script that runs a package's tests                 |
| Four suites side by side on a busy computer                                   | cl-rv1   | itself, by a time limit                   | integration again, 209 s                       | accepted                                               |
| A listed file's import lines changed in commits with others                   | cl-rv1   | cl-ops1, at the landing                   | a line on the page                             | `handoff.py` asking it of each listed file             |
| Didn't say how the review stood                                               | cl-vk7   | devalbo, by asking                        | not kept                                       | the step above                                         |
| devalbo's words quoted wrongly, with their time                               | cl-ops1  | itself, minutes later                     | a message sent twice                           | a command that finds their words and prints the time   |
| Who builds and reviews what was on its own board alone                        | cl-ops1  | devalbo, by asking                        | four messages, and work begun by the wrong one | `merge-plan.md`, there since                           |
| Times guessed in the plan                                                     | cl-ops1  | itself, twice                             | two corrections                                | `date -u` first; slice-003c                            |
| A block that would have put everyone on the old build, had the new one failed | cl-ops1  | cl-albo1 (2411#1), before the check ended | nothing                                        | the page read early, as it was                         |

## What came back

From the entries that begin `sent back:` or `found:` and name the slice, a message to several counted once. Counted on 2026-12-29, 21:00 UTC. A `question`, or one that `rides`, isn't counted as blocked.

**slice-031h6,** 22: 18 of its plan and contract, and 4 of its build.

| Reason   | Sent back | Found by its maker | Blocked | Could have been caught at                                      |
| -------- | --------- | ------------------ | ------- | -------------------------------------------------------------- |
| design   | 8         | 0                  | 8       | the design, by trying the reset beside others still running    |
| contract | 4         | 0                  | 2       | the design                                                     |
| plan     | 2         | 0                  | 1       | the plan, by reading what was about to land                    |
| code     | 2         | 0                  | 2       | the build: each kind of broken record tried from fault to cure |
| check    | 2         | 0                  | 2       | the build, each condition broken                               |
| docs     | 2         | 0                  | 1       | the plan                                                       |
| wording  | 2         | 0                  | 1       | the plan                                                       |

**slice-031i,** 31: 24 of its plan and contracts, one of them as it was built, and 7 of its build.

| Reason   | Sent back | Found by its maker | Blocked | Could have been caught at                                            |
| -------- | --------- | ------------------ | ------- | -------------------------------------------------------------------- |
| design   | 11        | 0                  | 5       | the idea, for those on judging times                                 |
| contract | 10        | 0                  | 3       | the design, by examples taken from a real run                        |
| plan     | 4         | 0                  | 1       | the plan                                                             |
| code     | 5         | 1                  | 4       | the build, by a real dalbo held up, and a file that can't be written |
| docs     | 1         | 0                  | 1       | the build                                                            |

- **Found by its maker,** from cl-rv1's note and in no entry: a Vitest method that lost its `this`, so that no times would ever have been kept.
- **Where sender and receiver gave different reasons:** none that I found.
- **Checks run again with nothing changed:** integration once (cl-vk7); the rest not kept.
- **Files expected, and changed:** not compared file by file.

## Proposals, for devalbo

None to decide. `dailies/retro-outcomes.md` and the other retros were searched for the two tools, and for who else reads a folder: none has been named before. The rest weren't looked for. What's asked goes to cl-albo1: three lines for the guide, and two small tools for the backlog.

## Onto the backlog

- **One script that runs a package's tests,** so that nobody types the line with `PATH` in it: three slips by cl-rv1.
- **One planter of faults that everybody uses,** which stops where the run with no fault fails.
