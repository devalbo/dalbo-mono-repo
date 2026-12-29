# slice-062a's retro

Template: retro, version 3, 2026-12-28T16:30Z.

**Written 2026-12-28 (UTC) by cl-rp1,** from the notes in `retro-notes/` (all five of us), `closeout.md`, `landing.md` and the messages' entries. The notes were written after the land, and not as it went. Landed on `main` at `aad5fc588e207c71515ced862a13fecf5e815d2d`, with slice-057e; what's said here of the landing is of both.

## Went well

- **Cut out of slice-062 by itself, it landed the day it was approved,** and the next stores took its contract with few changes (cl-albo1).
- **The old code and the new were asked the same 20,000 made-up things,** which said more than reading the two (cl-vk7).
- **The plan's search became a fence in the lint,** so what was done stays done (cl-rv1).
- **Each reviewer was given a part by name,** and nothing was read twice (cl-rp1).
- **devalbo's "wait for 57e and land them together" saved a landing's check** (cl-ops1).

## Didn't go well

- **A test on a busy computer failed the first candidate, and cost 57 minutes** (cl-ops1). It counted a wait from the command's start. Three more were found by looking, which would pass with no wait at all. **A question for devalbo: ask 54, 4.**
- **The second check waited 18 minutes for workers and was given 4 of 13** (cl-ops1). **A tool: slice-031h4.**
- **The contract was written over a `main` without slice-033d,** and had to be added to during the build, with a second yes (cl-albo1, cl-rv1). **Accepted:** cl-albo1 has read each design since beside those ahead of it in the queue.
- **Three hand-overs for tests that two would have done** (cl-vk7). **Accepted:** by devalbo's answer to ask 52, rounds of review are how it's meant to go.

## Our own mistakes

| What was done                                                              | By       | Who caught it, and when | What it cost               | What would have prevented it                                  |
| -------------------------------------------------------------------------- | -------- | ----------------------- | -------------------------- | ------------------------------------------------------------- |
| Contract written over `main` alone, with slice-033d ahead of it            | cl-albo1 | the build               | an amendment, a second yes | reading it beside the slices ahead of it                      |
| "Nothing uses it" shown by a search                                        | cl-albo1 | cl-rv1, building        | a few lines                | asking what will hold it afterwards: ask 54, 3                |
| Read the clock at every error, as first moved                              | cl-rv1   | a case that was there   | a commit                   | accepted: the test did its work                               |
| Eleven gaps that no test of its own caught                                 | cl-rv1   | cl-vk7, in two reviews  | two commits, two looks     | planting before the hand-off: in `building.md` since          |
| A comment's reason lost in the move                                        | cl-rv1   | cl-rp1, after signing   | a comment                  | the old comments looked for in the new files: ask 54, 2       |
| Signed before its comments were compared                                   | cl-rp1   | cl-rp1                  | a second message           | the same                                                      |
| Tested a stamp's time, and not its size or inode, on the same line         | cl-vk7   | cl-vk7, second round    | a third hand-over          | a fault for each part of a value, in the first round          |
| Asked for a function, and not for a test that it's used                    | cl-vk7   | cl-vk7, second round    | the same                   | a fault with it not called                                    |
| The mend's first try raised three lint counts                              | cl-ops1  | not kept                | not kept                   | the counts looked at on the first draft                       |
| The second candidate's check begun before anybody had read the mend        | cl-ops1  | cl-ops1                 | nothing                    | accepted: devalbo was told, and nothing landed before the yes |
| Said when the check would end, twice, by the wrong count of scenarios      | cl-ops1  | not kept                | two wrong times told       | a tool: slice-031i's times                                    |
| Told devalbo a cause that slice-031h4's idea had already found to be small | cl-ops1  | not kept                | not kept                   | reading what's written on it first                            |

## What came back

| Reason | Sent back | Found by its maker | Blocked | Could have been caught at     |
| ------ | --------- | ------------------ | ------- | ----------------------------- |
| check  | 11        | 0                  | 11      | the build, by planting        |
| docs   | 2         | 0                  | 2       | the build; the landing's page |

- **Counted from the entries** of cl-vk7/766 and 778, and cl-rp1/853 and 873. `853` says `found` and not `sent back`, and is counted here. The candidate's own failure is cl-ops1's `found myself` (1234), of slice-033d's code, and isn't in the table.
- **Checks run again with nothing changed:** none that's known. The second candidate had the mend in it.

## Proposals, for devalbo

In my ask 54, four, with slice-057e's.

## Onto the backlog

- Nothing.
