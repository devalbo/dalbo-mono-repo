# slice-038d's retro

Template: retro, version 2, 2026-12-24T15:45Z.

**Written 2026-12-27 by cl-rp1, who built it,** from the notes in `retro-notes/` (cl-ops1's and mine), `closeout.md` and the messages' entries. cl-vk7 and cl-albo1 have written none. Landed on `main` at `6e0ce49cd105ac777d863c486d7b90b274a9fe69`.

## Went well

- **49 minutes from its start to `main`,** by dalbo's own times. Built in about eight, its review and its candidate's check side by side (cl-ops1).
- **The old code and the new were run on the same inputs,** by its builder and again by its reviewer with their own. For a change that's to do nothing new, that says more than reading does.
- **Its review came in 13 minutes, with nothing to put right,** and twelve faults planted.
- **The order was kept:** the commands were shown once the check and the review were in, and nothing ran before devalbo's yes (cl-ops1).

## Didn't go well

- **`pnpm tests:kept` says a test under another heading is gone.** Seven were, and cl-ops1 looked for each by its title. **Not planned: a new item,** below.
- **Splitting a long test block is what moved them.** Three sections in a test take its block past 50 lines, so clearing one smell runs into another limit. **No feature: expect it in each clearing to come, and name the moved tests in the hand-off.**

## Our own mistakes

| What was done                                                                    | By      | Who caught it, and when      | What it cost                       | What would have prevented it                             |
| -------------------------------------------------------------------------------- | ------- | ---------------------------- | ---------------------------------- | -------------------------------------------------------- |
| Told the builders it shared no file with slice-033c, when a search had shown one | cl-ops1 | cl-ops1, the same minute     | a second message                   | the message written after the search is read             |
| Told devalbo cl-vk7 held up four things, by a list ten minutes old               | cl-ops1 | cl-ops1, before sending more | a message nearly sent for nothing  | asking `sliks` first; `view queue`, slice-046i           |
| Showed the landing's commands with the commit alone, not its branch              | cl-ops1 | devalbo                      | a question                         | the branch named beside its commit                       |
| Many edits by one script that stopped partway, twice                             | cl-rp1  | cl-rp1, by the typecheck     | a second go at four edits          | a script that looks for every edit first                 |
| The new cases written after the types, not first                                 | cl-rp1  | cl-rp1, at the hand-off      | nothing: each planted fault failed | the building process has it already                      |
| The plan's two faults planted, where two kinds more had been asked for           | cl-rp1  | cl-rp1, and said so          | cl-vk7 planted twelve              | what's asked at a kickoff read again before the hand-off |
| "About ten minutes" put in the plan before it was worked out; it was about eight | cl-rp1  | cl-rp1, at the hand-off      | a line to say so                   | the time read from the commits                           |

## What came back

Nothing was sent back, and no message has a `found myself`.

- **Checks run again with nothing changed:** none.
- **Files changed that the plan didn't name:** two in `src/` and `bin/`, both said in the plan.

## Proposals, for devalbo

None.

## Onto the backlog

- **`pnpm tests:kept` says "under another heading"** where the file and the title are the same, in place of gone and added (cl-ops1). To cl-albo1, for an item.
