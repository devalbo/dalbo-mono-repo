# slice-047g: cl-rp1's retro notes

Template: retro-note, version 3, 2026-12-24T15:45Z.

I reviewed its design, its build and its landing commands, and wrote the closeout. Written 2026-12-27, the day it landed.

## As it went

- **The build came back right the first time:** nothing blocked, and two rode.
- **Its order with slice-023h was the cost:** both changed the same lists, so whichever landed second had five files to put together by hand and a whole check to run again.
- **`tests:kept` did the part of the review that I couldn't by reading.** The plan gives the reviewer every test's name compared; the tool named the ten, and no more.

## Faults I found myself that no message has

none

## My own mistakes

| What I did                                                                                         | Who caught it, and when | What it cost | What would have prevented it                                                  |
| -------------------------------------------------------------------------------------------------- | ----------------------- | ------------ | ----------------------------------------------------------------------------- |
| Expected `contract` to come off the list of tasks that count nothing, though `quick` still runs it | me, reading the merge   | nothing      | no feature: looking at which command starts a task before saying its row goes |

## Checks run again

none

## Each new check, run on the right code first

none written by me.
