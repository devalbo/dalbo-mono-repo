# slices 040c and 033d3: their retro

Template: retro, version 3, 2026-12-28T16:30Z.

**Written 2026-12-31 by cl-rp1, who reviewed 033d3 and had no part in 040c,** from the notes in each slice's `retro-notes/` (cl-albo1's, cl-rp1's, cl-rv1's and cl-vk7's), their `closeout.md` and the messages' entries. cl-vk7 built both. Landed on `main` at `d7c4090ebf060a411f3b00ddad870cf367920db8`, 2026-12-31.

## Went well

- **Real git was asked the new questions first,** so the made-up git was taught what git does, and not what we thought it did (cl-vk7).
- **dalbo was right in all 28 scenarios that had never been run** (cl-vk7).
- **devalbo's question made slice-033d3's plan short:** "do you need to plan all these fixes or should you let the implementer make some of the decisions?" What the builder decided was better for being decided there (cl-albo1).
- **The words that devalbo had to choose were asked for before the hand-off,** so nothing waited on them (cl-vk7).
- **The review ran the report on the real logs,** and that showed one job under three names (cl-rp1).

## Didn't go well

- **183 requests to cl-vk7 were listed as owed, when nearly all were done,** and 187 to cl-rp1. One to cl-rp1, never answered, had sat among them for two days. devalbo of it: "sounds like a retro item". **A question for devalbo: ask 65, 3.**
- **The plan had the made-up git learn two things, and one was needed.** It came from reading one file, and nobody had looked at who calls it (cl-albo1, cl-vk7). **A step in the process: `building.md`,** asked of cl-albo1: who calls a thing is looked at before anything is built for it.
- **The plan expected the 28 to have been changed by slices 062e to 062h, and it was slice-044** (cl-albo1). **A step in the process: `planning.md`,** asked of cl-albo1: scenarios that are to be mended are run once before the plan is written.
- **A scenario nobody runs isn't kept up by whoever changes the words** (cl-vk7). **A tool, there since:** slice-040b fails a run whose test skips itself, unless it says it isn't for that set of stores.
- **A `dalbo cmd` block was taken for one command, twice.** Its lines share a process: the design missed it for the processor's time, and the build for what its lines waited for (cl-albo1, cl-vk7, cl-rp1). **A step in the process: `planning.md`,** asked of cl-albo1: a new number about a command is tried on a block of them, too.
- **One job had three names in a report** (cl-albo1, cl-rp1). **A step in the process: `planning.md`,** asked of cl-albo1: a design that prints names lists them all once.
- **A case was taken out, and nothing said which test still held it** (cl-rv1). **A step in the process: `planning.md`,** asked of cl-albo1: a plan that takes a case out names the test that holds it.
- **A planted fault that was never reached looked like a gap** (cl-vk7). **A step in the process: `test-design.md`,** asked of cl-albo1: a fault that isn't caught is first seen to run.
- **`handoff.py` compares with `main`, and not with the candidate a branch has in it,** so it named six files the slice never touched (cl-vk7). **A tool, asked of cl-ops1:** it has `--main` for that, which nobody was told of.

## Our own mistakes

| What was done                                                                 | By     | Who caught it, and when    | What it cost                       | What would have prevented it                 |
| ----------------------------------------------------------------------------- | ------ | -------------------------- | ---------------------------------- | -------------------------------------------- |
| an answer built in the made-up git for a question that nothing asks           | cl-vk7 | cl-vk7, by a planted fault | code taken out                     | who calls it looked at                       |
| "coverage 100%" written of a `quick` that may run no unit tests               | cl-vk7 | cl-vk7                     | not kept                           | the line that says what ran                  |
| a scenario read for its facts, and not for its title                          | cl-vk7 | cl-rv1's review            | a round                            | each title held against what it asks         |
| the static checks run after the scenarios                                     | cl-vk7 | cl-vk7                     | three runs                         | the counts first, which take seconds         |
| the memory's sentence read as the command's own, and it's the whole process's | cl-vk7 | cl-albo1 (2650)            | every hand-off check again         | the other things that a block shares, listed |
| a test that asked only for more than nothing                                  | cl-vk7 | cl-vk7, by a planted fault | a run                              | an exact answer asked for                    |
| `staging` left out of its step                                                | cl-vk7 | cl-rp1's review            | the same round as the block's wait | every method gone down                       |
| a find of two cases, with a test of one                                       | cl-rp1 | cl-vk7, by a planted fault | a test more                        | a test of each                               |
| a patch sent with one static check not run, and two orders guessed            | cl-rp1 | cl-vk7; its own run        | a type changed, and a run          | every check that takes seconds, first        |
| its own planting script running whole suites                                  | cl-rp1 | cl-rp1                     | a wait                             | the tests a fault can reach, and no more     |

## What came back

Counted from the entries `sent back` of cl-rv1/1162 (slice-040c) and cl-rp1/1096 (slice-033d3). All seven blocked.

| Reason | Sent back | Blocked | Could have been caught at                                                  |
| ------ | --------- | ------- | -------------------------------------------------------------------------- |
| code   | 3         | 3       | the first tests, with a block among them; and the report read on real logs |
| check  | 3         | 3       | each title held against what it asks, and a fault for each name            |
| docs   | 1         | 1       | the step's own code read                                                   |

- **Found by its maker:** none sent as an entry.
- **Where sender and receiver gave different reasons:** none.
- **Checks run again with nothing changed:** `quick` once, for time-outs under load. slice-033d3's hand-off checks were run twice more, each for a change.
- **Files expected, and changed:** not compared.

## Proposals, for devalbo

In `backlogs/for-devalbo/from-cl-rp1.md`, ask 65, with those of this landing's other retros. From here: its 3.

## Onto the backlog

- none.
