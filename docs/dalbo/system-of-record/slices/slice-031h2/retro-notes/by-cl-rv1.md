# slice-031h2: cl-rv1's retro notes

Template: retro-note, version 3, 2026-12-24T15:45Z.

I built it. Written 2026-12-26, once it had landed, from the commits and the plan's record, not as it went.

## As it went

- **Did the 65 cases written before the build save work, or cost it?** (cl-rp1/656 asks.) **Saved it.** I've no hours to put beside that, only what they changed:
  - **They were somebody else's reading of the design.** Three on a computer in memory weren't met when they came (`e5a6efc1`), and four on real processes failed on two findings (`e0ba09e0`). The code was mine, and I'd read past each.
  - **52 found what I'd not have looked for,** a program still running after its suite was killed.
  - **What they cost me:** four merges of the cases into the build.
  - **What they didn't do:** say which of the old pool's own tests were gone. Nothing asked that till the hand-off.
- **2026-12-26, the "Done when" boxes were ticked by finding the test for each,** not from memory. Two had none: that format 1 never changes, and that each suite has its turn, on real processes. Both have one now.

## Faults I found myself that no message has

none

## My own mistakes

| What I did                                                                                   | Who caught it, and when                                           | What it cost                               | What would have prevented it                                                  |
| -------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- | ------------------------------------------ | ----------------------------------------------------------------------------- |
| Took the old pool out with its test that the owner's cap on cores holds, and wrote no other  | me, comparing the tests gone with `main`, just before handing off | nothing landed without it                  | the comparison made in the commit that takes code out, and not at the end     |
| Case 11's first test said that suites start in strict order, and two may start in one moment | me: it failed now and then on right code                          | the test written again, and tried 12 times | asking what the design promises before writing what's expected                |
| Took every busy to be SQLite's code 5, and it has more                                       | cl-vk7, signing it (580)                                          | a mend, first in slice-031h1               | the library's own page on its codes read, not only the one I'd met            |
| Read every suite that ever ended to find one run's                                           | cl-vk7, the same                                                  | a mend, first in slice-031h1               | asking of each read how much there'll be in a year                            |
| Gave two README lines that fail with nobody having the record open                           | cl-vk7, the same                                                  | a mend, first in slice-031h1               | a command in a README run as it's written, in the state its reader will be in |

## Checks run again

Case 11's file, 12 times, once its test was written again: whether it still failed now and then. It didn't.

## Each new check, run on the right code first

`one-way-to-home` and `vitest-configs-by-preset` passed on the branch, and each was then seen to fail on what it's there to refuse (`ef21dde6`).

## Once it's landed

- **Went well:** the record says who has the workers and who waits, so a slow start is looked up and not guessed at.
- **Differently:** the three that cl-vk7 found as they signed were in what I'd tried only where all was well. I'd try each read and each command with something wrong beside it.

Done: 2026-12-26.
