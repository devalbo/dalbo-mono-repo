# slice-033d's retro

Template: retro, version 3, 2026-12-28T16:30Z.

**Written 2026-12-28 (UTC) by cl-rp1,** from the notes in `retro-notes/` (all five of us), `closeout.md`, the landing page and the messages' entries. The notes were written after the land, and not as it went. Landed on `main` at `8b2065086bd9fb34355e7d60fc4debf2153ef794`.

## Went well

- **The trial paid for itself, twice** (cl-rv1, cl-vk7, cl-ops1). Reports read by someone not told the cause sent the slice back once, and gave three finds more, which no test would.
- **Two reviewers planted faults apart** (cl-rv1), and the refusal's own advice was tried, which is unsafe where a folder is named.
- **The candidate's check began three minutes after `main` moved** (cl-ops1), and took 20 m 27 s, with 49 of 64 tasks from the cache.

## Didn't go well

- **It landed with leftovers, spread over a slice and a backlog item** (cl-albo1, cl-vk7, cl-rp1). **A step in the process: `merging.md`, no leftovers by default,** since that day. They're gathered in one small slice.
- **The trial came after the hand-off,** so the contract was added to three times after approval, and the head moved five times or so (cl-albo1, cl-vk7, cl-rv1). **A question for devalbo: ask 50.**
- **Two joined it to `main` at once** (cl-ops1). **Accepted:** once, and the two were the same. A line on the board would have saved one.
- **A well store waited for ever on a stopped one's locks,** and what `madeWhole` had learnt of them was in its own file alone (cl-rv1). **Accepted:** it's mended, with its test, for every store.
- **It waited in line twice,** 41 minutes behind slice-057b's candidate and then behind a daily (cl-rv1). **A tool: slice-031h4.**

## Our own mistakes

| What was done                                                        | By             | Who caught it, and when | What it cost               | What would have prevented it                                |
| -------------------------------------------------------------------- | -------------- | ----------------------- | -------------------------- | ----------------------------------------------------------- |
| The first tests of Evolu's stop passed without reaching the new code | cl-rv1         | cl-rv1, by the coverage | writing them again         | looking at the coverage of new code first                   |
| Ran the related tests without coverage                               | cl-rv1         | the whole check         | a whole check              | `--coverage` on the related run                             |
| Left 11 plain types in `args.ts`                                     | cl-rv1         | cl-ops1 (1100)          | a new head and its reviews | `naked-left.py` at each hand-off, a rule since that day     |
| Took a command's ending for its being right                          | cl-vk7         | cl-rv1, by a scenario   | a wrong word to two others | writing down what was printed, beside what should have been |
| Two lines of the trial's key were wrong                              | cl-vk7         | cl-vk7, counting        | the count done again       | the key made by the program that makes the fault            |
| Let tests that were written, and three finds, be left over           | cl-vk7, cl-rp1 | devalbo, the same day   | another slice              | the rule, now said                                          |
| Showed devalbo a start with `--onto main`, refused as twice before   | cl-ops1        | dalbo                   | a turn                     | trying it without writing first                             |

## What came back

| Reason   | Sent back | Found by its maker | Blocked | Could have been caught at                |
| -------- | --------- | ------------------ | ------- | ---------------------------------------- |
| contract | 10        | 0                  | 7       | the design, by trying reports on readers |
| code     | 10        | 0                  | 4       | the build; three, only by the trial      |
| design   | 9         | 0                  | 2       | the design; three, only by the trial     |
| plan     | 3         | 0                  | 1       | the plan                                 |
| check    | 3         | 0                  | 0       | the build, by planting                   |

- **Counted from the entries:** 35 in all, over the design, the build and two trials. By themselves, with no reason given, and so not in the table: cl-rv1's own (911), and cl-rp1's in 764 and 836. The trial's three are cl-vk7's 748; cl-ops1's 1140 has the same three.
- **Where sender and receiver gave different reasons:** not looked for.
- **Checks run again with nothing changed:** none that a note has.
- **Files expected, and changed:** not counted.

## Proposals, for devalbo

1. **What can only be judged by running or reading it is tried before it's handed over.** cl-rp1's ask 50.

## Onto the backlog

- Nothing: the leftovers have their small slice.
