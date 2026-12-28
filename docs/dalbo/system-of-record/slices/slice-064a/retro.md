# slice-064a's retro

Template: retro, version 3, 2026-12-28T16:30Z.

**Written 2026-12-28 (UTC) by cl-rp1,** from the notes in `retro-notes/` (all five of us), `closeout.md`, the landing page and the messages' entries. The notes were written after the land, and not as it went. Landed on `main` at `b1cbba2c89d266a9202eaf251e29b6e18701a54c`.

## Went well

- **Tests written from the contract alone found four ways an `await` was moved wrongly,** which 208 of the builder's own, with every line covered, hadn't (cl-rv1).
- **What it can't be sure of it leaves,** and the lint still counts it (cl-vk7).
- **A run says each name it chose before anything is written,** which the design's reading had asked for (cl-vk7).

## Didn't go well

- **The signed head was known to be wrong in one place, and landed so** (cl-vk7). **A step in the process: `merging.md`, no leftovers by default,** since that day.
- **What "changes" means was asked in one way only,** by builder and tester alike: how a parameter is declared, and not whether it's given a value (cl-rv1, cl-vk7). **A question for devalbo: ask 50,** the tool tried on the whole repo and its diff read.
- **bfg's tests had to be written again,** which was found in the build (cl-vk7, cl-albo1). **A step in the process: where code comes from another repo, its tests' own helpers are read before the plan, `planning.md`** (cl-albo1's).

## Our own mistakes

| What was done                                     | By             | Who caught it, and when           | What it cost                                | What would have prevented it                            |
| ------------------------------------------------- | -------------- | --------------------------------- | ------------------------------------------- | ------------------------------------------------------- |
| Took a parameter for one that never changes       | cl-vk7         | cl-rv1, after the head was signed | it's on `main` till slice-057g              | a list of every way a thing can change, before the code |
| Missed the same, until a second look              | cl-rv1         | cl-rv1                            | the same                                    | the same list, before the cases                         |
| Left that and two nits to another slice           | cl-vk7, cl-rp1 | devalbo, the same day             | three small faults in a tool others may run | the rule, now said                                      |
| Hadn't read what bfg's tests lean on              | cl-albo1       | cl-vk7, in the build              | two additions to an approved contract       | reading them before the plan                            |
| Began no note for this slice, landed with another | cl-ops1        | cl-ops1                           | a note from memory                          | the list for after a land, a slice at a time            |

## What came back

| Reason     | Sent back | Found by its maker | Blocked | Could have been caught at                                     |
| ---------- | --------- | ------------------ | ------- | ------------------------------------------------------------- |
| code       | 9         | 0                  | 5       | the tests written apart, and the review                       |
| contract   | 6         | 0                  | 4       | the design; one, whether a spread is a read, only by building |
| plan       | 5         | 0                  | 0       | the plan                                                      |
| design     | 4         | 0                  | 3       | the design                                                    |
| validation | 1         | 0                  | 0       | the plan                                                      |
| check      | 1         | 0                  | 0       | the build                                                     |
| wording    | 1         | 0                  | 0       | the build                                                     |

- **Counted from the entries:** 27 in all, over three versions of the design and the build. By themselves, with no reason given, and so not in the table: cl-rv1's 913, after it was signed, and cl-rp1's two nits in 832.
- **Where sender and receiver gave different reasons:** not looked for.
- **Checks run again with nothing changed:** none that a note has.
- **Files expected, and changed:** not counted.

## Proposals, for devalbo

1. **What can only be judged by running or reading it is tried before it's handed over.** cl-rp1's ask 50.

## Onto the backlog

- The three leftovers, in slice-057g's plan.
