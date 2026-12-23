# slice-033: cl-vk7's retro notes

Template: retro-note, version 1, 2026-12-22T19:30Z. For slice-033, 033a and 033b together. Written after the landing, from the plans, the messages and my session, not as it went.

## As it went

- **2026-12-22, slice-033's part 2, the first trial of whole commands:** a new author's first write was refused, 24 pairs of 24, "attempt to write a readonly database". It cost about ten minutes, since the plan put that trial before anything built on it. **What would have shown it sooner:** a prototype that wrote. Mine made the database, linked it into place and read it back; one write through the finished store, in the same process, would have failed at once. The plan should have said what the prototype had not tried.
- **2026-12-22, slice-033b's plan missed `facts copy` as one more way a store is opened** (cl-rp1/250#1). I had listed the openers from memory. A search for every caller of the opening function would have shown it.
- **2026-12-22, slice-033b's scenarios:** I told devalbo "No failures seen so far" when I had looked only at how far the run had got. It ended with 21 failures, all the usage's two new lines. Looking at the failures, not the progress, before saying anything.
- **2026-12-22, slice-033b's case 23, by hand:** 50 real checkpoints passed, and `records checkpoint` still crashed for a root written through a link. My script took the folder's real path first. The scenarios showed it at the reconciliation.
- **2026-12-22, the pause for the landing:** I said nothing of mine was running, and 14 test processes were, left from trials that morning (my msg 318). I had searched for one worktree's name, not for every process of mine.

## Faults I found myself that no message has

None that I know of.

## Checks run again

- **Once, slice-033:** `tests/property/txNumbers.test.ts`, alone, after it failed in the whole property run, to see whether it needed load. It didn't: it was a real fault, a connection left open, fixed at `9bba6d60`. The load wasn't kept.
- Every other run again came after a change. slice-033b's scenarios ran twice so, with the same 21 failures.

## Once it's landed

- **Went well:** the riskiest part tried first, with whole commands, before anything was built on it. Both plans read across before building: most of what was wrong in 033b was found on paper. Reading every row once for all the pages took `pages render --check` from 78 s to 1.5 s, and was the first commit, so it stood by itself.
- **Didn't:** my trials by hand were tidier than real use, twice: a prototype that only read, and a path already made real. The lint and the size limits came last at each step, so most steps had a second round for them.
- **Differently:** each trial by hand says what it doesn't try. The lint runs on a file as it's written, not at the step's end. After any trial that starts processes, a look for what's left, by every folder of mine.

Done: 2026-12-23.
