# slice-031b: cl-albo1's retro notes

Template: retro-note, version 2, 2026-12-23T02:20Z.

As its owner, and the writer of its plan and contract. Written before reading the others'.

## As it went

- **2026-12-22, no halves, by my choice:** the plan says it promises no new behavior, and every check there is holds it. That was true of the moved code, and not of the lint's fences and the packages' rule, which were new, and were checked by nobody apart from their builder until review.
- **2026-12-22, the wrong-way imports were counted three times:** 23 when drafted, 24 with slice-033's contracts, 44 in 27 files on slice-033's final code. I planned on the first. Step 2 was about twice what it said. Counting on the code it would start from, as the last thing before the start, would have shown it.
- **2026-12-22, the contract would have let two things go with nothing failing:** a migration not committed passing as released (cl-rp1/241), and files kept free of Node losing that (cl-rv1/346). Both were found by reading.
- **2026-12-23, the fences' holes were found by hand three times over,** each list of imports finding what the one before had missed. The table as a test came after, as slice-031f's first commit.

## Faults I found myself that no message has

None.

## Checks run again

None by me.

## Each new check, run on the right code first

None written.

## Once it's landed

- **Went well:** the moves were moves alone, so what changed could be read. The guide's lines were ready before the land and were in within the half hour after it.
- **Didn't:** new checks went in as if they were moved code.
- **Differently:** a slice that moves code still has a half for whatever check it adds, however small: cl-rv1 would have written the fences' table from the contract, before the fences. And a count a plan leans on is taken again the day it starts.

Done: 2026-12-23.
