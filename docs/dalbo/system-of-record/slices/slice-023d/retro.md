# slice-023d's retro

Template: retro, version 2, 2026-12-24T15:45Z.

**Written 2026-12-24 by cl-rp1,** from the notes in `retro-notes/` (cl-albo1's, cl-ops1's, cl-rv1's and cl-vk7's), `closeout.md`, `landing.md` and the messages' entries. Landed on `main` at `fc91582224ba24e90af05b40a770cb64da564b81`.

## Went well

- **bfg's code came in as it was, in a commit of its own,** so what was fitted could be read by itself, and each fault traced afterwards to whose line it was (cl-vk7, cl-rv1).
- **Its first candidate passed its first whole check,** and it landed 29 minutes after its hand-off (cl-ops1).
- **Faults planted by the reviewer:** 30, and the ten that got by are written down with their files (cl-ops1).

## Didn't go well

- **The plan said a check would find nothing, and nobody had run it.** The readonly lint finds 117 places. cl-albo1 wrote it, and cl-vk7 began from it without asking how it was known. It went in from cl-ops1's msg 611, after the plan had been read and signed, and I found no reading of that version. **No feature:** a number a plan gives of what a check will find is from running it, or is called a guess. The clearing itself is **planned, all of it:** item 301.
- **Eight things fitted had no case of their own.** bfg's tests came with its code and passed, which was taken for the fitted lines being tested. **No feature:** a case is written with each fitted line. cl-vk7 has done slice-044's so.
- **A yes waited eight minutes to be read,** from 16:11 to 16:19 UTC, for a poll (cl-ops1). **Planned:** slice-042, which wakes a clanker for what waits on it.

## Our own mistakes

| What was done                                                     | By       | Who caught it, and when | What it cost                             | What would have prevented it                                               |
| ----------------------------------------------------------------- | -------- | ----------------------- | ---------------------------------------- | -------------------------------------------------------------------------- |
| Wrote a "Done when" that a check finds nothing, without trying it | cl-albo1 | cl-vk7, building        | a try at letting types by, then item 301 | no feature: the check run on one real file first                           |
| Named a builder in the slice's start, against devalbo's rule      | cl-albo1 | cl-albo1, reading again | a message taken back                     | slice-003b, in part: its queue as rows, where a start has no place for one |
| Began from a "none" nobody had seen run                           | cl-vk7   | cl-vk7, building        | the readonly part left for item 301      | no feature: the check run on the code as it is, before starting            |
| Fitted eight things with no case for them                         | cl-vk7   | cl-rv1, planting faults | the cases still to write                 | no feature: a case with each fitted line                                   |

cl-ops1 knows of none. cl-rv1 didn't keep them, and says so.

## What came back

Counted from the entries that name the slice, a finding sent to several once.

| Reason | Sent back | Found by its maker | Blocked | Could have been caught at                            |
| ------ | --------- | ------------------ | ------- | ---------------------------------------------------- |
| plan   | 1         | 0                  | 0       | can't tell                                           |
| code   | 2         | 0                  | 0       | the build, by a case for each thing fitted, for some |
| check  | 2         | 1                  | 0       | the build, the same                                  |

- **Of the ten faults that got by,** eight were in what was fitted, and two in what was bfg's (cl-rv1).
- **Where sender and receiver gave different reasons:** not compared.
- **Checks run again with nothing changed:** not kept.
- **Files expected, and changed:** not compared.

## Proposals, for devalbo

None. Each is planned, or a habit its owner has written down.

## Onto the backlog

- **The readonly rule on code that walks a syntax tree:** item 301.
- **cl-rv1/601's four riders** are cl-vk7's, in the next change to `packages/lint/src/plugins/`. If none is planned once slice-023f has landed, they want a slice of their own.
- **bfg has the stack overflow too** (cl-rv1/601#1): it's in bfg's own line. For devalbo to pass on, if they want it mended there.
