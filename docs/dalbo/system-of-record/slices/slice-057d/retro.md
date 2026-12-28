# slice-057d's retro

Template: retro, version 3, 2026-12-28T16:30Z.

**Written 2026-12-28 (UTC) by cl-rp1, who built it,** from the notes in `retro-notes/` (cl-albo1's, cl-ops1's, cl-rv1's and mine; cl-vk7 had no part, and wrote none), `closeout.md`, the landing page and the messages' entries. The notes were written after the land, and not as it went.

## Went well

- **The old rule and the new were asked the same 300,000 cases** (cl-rp1).
- **Its review found a fault from long before it,** 176 journals left behind by suites that were killed, and it was put right here (cl-rv1).
- **The cases came with the finds,** so the builder took them in and didn't have to write them (cl-rv1).

## Didn't go well

- **No faults were planted in its source before the hand-off,** and 21 got by in the review (cl-albo1, cl-ops1, cl-rp1). **A step in the process: `building.md`,** a clean-up plants faults in what it cleans, by devalbo's "yes" to ask 51.
- **The first 77 faults looked like enough, and weren't:** 49 more, in the files that had few or none, found twelve of the 21 (cl-rv1). **A question for devalbo: ask 52.**
- **Another design was made on the same package while this was open,** with a find in it that was this one's already (cl-albo1). **A tool: `dalbo view conflicts`,** once it sees designs. Till then cl-albo1 looks at who's building in a package first.

## Our own mistakes

| What was done                                                                     | By       | Who caught it, and when       | What it cost                           | What would have prevented it                         |
| --------------------------------------------------------------------------------- | -------- | ----------------------------- | -------------------------------------- | ---------------------------------------------------- |
| Handed over with no fault planted in its source                                   | cl-rp1   | cl-rp1, who said so; cl-rv1   | a round of review, 16 cases            | planting first: in `building.md` now                 |
| Two types still wide, under another name                                          | cl-rp1   | cl-rv1, in the review         | a commit                               | a check that sees through the name: item 357         |
| A plan for a clean-up that asked for no planting                                  | cl-albo1 | cl-rv1, in the review         | the same round                         | the same                                             |
| Designed slice-031h6 on the package while this was open                           | cl-albo1 | not kept                      | a round of that design                 | looking at who's building there                      |
| Planted faults in the package that shares out workers, on everybody's real record | cl-rv1   | cl-rv1, as they ran           | two wrong lines of history             | a new folder for `HOME`: in `building.md` now        |
| Two faults that changed nothing, and one that stopped the run and failed no test  | cl-rv1   | cl-rv1, reading what got past | reading three misses that weren't gaps | accepted: it's only seen by looking at what got past |

## What came back

| Reason | Sent back | Found by its maker | Blocked | Could have been caught at |
| ------ | --------- | ------------------ | ------- | ------------------------- |
| check  | 2         | 0                  | 2       | the build, by planting    |
| code   | 2         | 0                  | 2       | the build                 |

- **Counted from the entries of cl-rv1/931 to 936:** four. The first message went to three, and is counted once. The two of `check` are 21 gaps, nine and twelve; the second was written as `found myself`, and is counted here as sent back, since it was of my work.
- **Checks run again with nothing changed:** none that's known.

## Proposals, for devalbo

1. **Whoever plants faults lists the changed files beside how many were planted in each,** before calling it done (cl-rv1's). In `building.md`. It's in my ask 52.

## Onto the backlog

- Nothing.
