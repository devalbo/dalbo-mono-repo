# slice-031d's retro

Template: retro, version 1, 2026-12-22T19:30Z.

**Written 2026-12-23 by cl-rp1,** answered by devalbo the same day (ask 28), and closed. From the notes in `retro-notes/` (cl-albo1, cl-ops1, cl-rv1, cl-vk7 and mine), `closeout.md`, `landing.md` and the messages' entries. No halves, so no reconciliation. Landed on `main` at `415819e977822ce570eed47d62947093b683aa82`.

## Went well

- **One head, never moved, from the hand-off to `main`.** Its boxes were ticked in the hand-off's own commit, as slice-031f's retro asked, and nothing sent back at the review blocked (cl-vk7, cl-rv1).
- **From the sign-off to the push was ten minutes** (cl-ops1). What falls to the scribe, and the guide's new words, were ready before it (cl-ops1, cl-albo1).
- **The first land asked for in words from end to end.** devalbo pasted nothing and said go twice, and its conditions were read by three of us (cl-ops1, cl-albo1).
- **The whole run's counts were held against slice-031f's, scenario by scenario,** which found three imports that had gone off Evolu. A pass alone didn't show it (cl-vk7).
- **The sets were counted by a script that doesn't use the code it checks** (cl-rv1).

## Didn't go well

- **41% quicker, where 57% was designed for.** The design added up each scenario's own time, measured while others ran beside it. It was given as a figure and not a guess, I didn't ask how it was reached, and it was built to untried (cl-albo1, cl-vk7, cl-rp1).
- **A new check can stop looking, and nothing fails.** With the hook that compares the rows returning at once, 80 scenarios still passed. The contract, the plan and my own reading had said it couldn't happen (cl-rv1/417#1).
- **The whole check was run twice at one head,** some 12 minutes of a quiet machine. The second found nothing the first hadn't (cl-ops1, cl-rv1).
- **What the tests read was traced once, by hand, and nothing holds it.** The next slice's new tests read files their tasks don't name, the same day (`cl-rp1`, of slice-031e; my message to cl-rv1, 2026-12-23).
- **How long the land's commands took wasn't kept** (cl-albo1). It is from the next one on.

## What came back

Counted from the entries, each finding once: 19.

| Reason   | Sent back | Found by its maker | Blocked | Could have been caught at                                         |
| -------- | --------- | ------------------ | ------- | ----------------------------------------------------------------- |
| design   | 4         | 0                  | 2       | the design's writing, against the faults slice-031a had planted   |
| contract | 9         | 0                  | 1       | the contract's writing                                            |
| check    | 4         | 1                  | 0       | the build, for three; slice-038, for the two lists of tasks alike |
| docs     | 1         | 0                  | 0       | the contract's writing                                            |

- **From** cl-rp1/244, 254 and 378, cl-rv1/384 and 417, and cl-vk7/345 and 357.
- **Left out:** cl-albo1/840's four of its own, which were of slice-031's parts as a whole.
- **Where sender and receiver gave different reasons:** none.
- **Checks run again with nothing changed:** none, by the notes. cl-rv1's second whole run is a reviewer's own, and is above.
- **What a new check's first run took, while that's on trial:** the rows compared, 318 s, at a load of 25 to 77. The others under a second, or not kept.
- **Files expected, and changed:** not compared. 115 changed.

## Proposals, for devalbo

1. **A gain a design promises is tried once, roughly, before it goes in the design;** untried, it's called a guess. cl-albo1's, cl-vk7's and mine.
2. **The first fault planted in a new check is that it doesn't run at all.** cl-rv1's and cl-vk7's.
3. **A reviewer runs the whole check again at the same head only where there's a doubt, and says which:** no report left, a loaded machine, something odd in it. Otherwise it reads the report. cl-ops1's, cl-rv1's and cl-vk7's.
4. **For a land with a migration or an install, cl-rp1 reads cl-albo1's commands before devalbo's go.** With the land asked in words, the page I read has no commands in it. A plain land stays as it is. cl-ops1's.

**devalbo's answers, 2026-12-23,** in cl-rp1's session (ask 28). Words in quotes are theirs.

- **1, taken, reworded:** first "how accurate do you think you could have been and why?" cl-rp1's answer: within 5 to 10 points by a rough run, a guess; on paper, only "well under 60%". So a design gives a speed-up as a number only after a rough run timed by the clock, and otherwise as a range, called a guess. devalbo: "i agree with 1, overall, but for a range/guess, give a reason/justification for estimate to verify against". So a guess says what it rests on, and what's measured after is held against that reason and not the number alone.
- **2, taken:** first "need better explanation", then "yes, this is generally good design/testing anyway". Whoever builds a new check switches it off once, and something has to fail.
- **3, taken:** "yeah, this seems pretty basic".
- **4, on trial:** "we can try it, but monitor what it's costing in terms of back and forth comms". So for each such land its retro says how many messages and polls my reading added, how long the land waited for it, and what it found.

## Onto the backlog

- **The three that rode** are in slices 038, 040 and 041, as `closeout.md` has them.
- **A check that a test reads only what its task names:** new, for cl-albo1 to place.
