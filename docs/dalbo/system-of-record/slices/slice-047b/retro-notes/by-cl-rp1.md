# slice-047b: cl-rp1's retro notes

Template: retro-note, version 3, 2026-12-24T15:45Z.

I reviewed its design, its build, its merge and its landing commands, and wrote the closeout. Written 2026-12-27, the day it landed.

## As it went

- **The plan gave the reviewer runs to do, and those found what reading hadn't.** cl-rv1 ran them, and said that no test held a stop between the stages. Writing that test showed the code was wrong.
- **What would conflict with slice-047g was seen at the build's review,** though git showed a conflict in one other file. So the merge had it to do from a list.

## Faults I found myself that no message has

none

## My own mistakes

| What I did                                                                          | Who caught it, and when                                | What it cost                             | What would have prevented it                                                     |
| ----------------------------------------------------------------------------------- | ------------------------------------------------------ | ---------------------------------------- | -------------------------------------------------------------------------------- |
| Said the code that looks for a stop between the stages was right, and signed it off | cl-vk7, writing the case that cl-rv1's trial asked for | a mend in two files, in the merge's time | asking whether the stop could have been heard by the time the code looked for it |

## Checks run again

none

## Each new check, run on the right code first

none written by me.
