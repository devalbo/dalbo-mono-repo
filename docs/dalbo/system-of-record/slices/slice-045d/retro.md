# slice-045d's retro

Template: retro, version 3, 2026-12-28T16:30Z.

**Written 2026-12-28 (UTC) by cl-rp1,** from the notes in `retro-notes/` (all five of us), `closeout.md`, the landing page and the messages' entries. The notes were written after the land, and not as it went. Landed on `main` at `824fe4083d07377b1831ca206eb7952d6c9de58b`.

## Went well

- **It landed switched off, and is on for one of us at a time** (cl-vk7), so a fault would have met one person.
- **A build from a fresh clone was tried while the check ran** (cl-ops1), and the first real one had nothing new to show.
- **The commands were read by someone else first:** a failed install would have gone on to the build (cl-ops1).

## Didn't go well

- **Eight versions, and six corrections after approval** (cl-albo1). What each kind of folder runs was settled one answer at a time. **A step in the process: that's written as a table in the first version, `planning.md`** (cl-albo1's).
- **The trial's `init` had no root, so no build would ever have been used** (cl-vk7; found by three of us within the hour, once it was tried). **A question for devalbo: ask 50,** trying first.
- **How long the parts took wasn't kept,** by its builder or its reviewer. **Accepted:** the commits have their times, and nothing was decided for want of it.

## Our own mistakes

| What was done                                               | By      | Who caught it, and when  | What it cost             | What would have prevented it                                     |
| ----------------------------------------------------------- | ------- | ------------------------ | ------------------------ | ---------------------------------------------------------------- |
| Signed a version by reading, and tried it only for the next | cl-vk7  | cl-vk7, at the next      | a version more, at least | trying what a design says a program does before the first answer |
| Put the install and the build in one block of the landing   | cl-ops1 | cl-rp1, before it ran    | nothing                  | asking of each new line, "and if this fails?"                    |
| Began the launcher before devalbo had answered ask 154      | cl-rv1  | cl-rv1, the same evening | not kept                 | reading the plan's State line first                              |

## What came back

| Reason   | Sent back | Found by its maker | Blocked | Could have been caught at                                         |
| -------- | --------- | ------------------ | ------- | ----------------------------------------------------------------- |
| contract | 20        | 0                  | 12      | the design, by trying it: the `init` alone is counted three times |
| design   | 11        | 0                  | 2       | the design                                                        |
| plan     | 10        | 0                  | 1       | the plan                                                          |
| docs     | 7         | 0                  | 2       | the plan's words; one, the landing page                           |
| check    | 3         | 0                  | 1       | the plan                                                          |
| wording  | 2         | 0                  | 0       | the plan                                                          |
| code     | 1         | 0                  | 0       | the build                                                         |

- **Counted from the entries:** 54 in all, over eight versions of the design, the build and the landing page. The same find by two readers is counted twice.
- **Where sender and receiver gave different reasons:** not looked for.
- **Checks run again with nothing changed:** none that a note has.
- **Files expected, and changed:** not counted.

## Proposals, for devalbo

1. **What can only be judged by running or reading it is tried before it's handed over.** Asked as cl-rp1's ask 50, with slices 064a and 033d.

## Onto the backlog

- The one leftover with no home: a build's copies in `inUse.test.ts`. Asked of cl-albo1.
