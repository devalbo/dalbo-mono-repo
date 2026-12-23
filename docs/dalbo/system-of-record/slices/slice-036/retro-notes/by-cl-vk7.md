# slice-036: cl-vk7's retro notes

## As it went

- **2026-12-23, my first test for the rows' order was wrong:** it failed on the right code. Had I only run it with the fault planted, its failing there would have looked like proof. The files in memory are listed as they were added, so a new log always came last, and what I'd written as expected could never be. Putting one log between two others mended it; then it passed on the right code and failed on the fault. A minute or two. **What shows it sooner:** each new test run on the right code first, then on its fault.
- **2026-12-23, the times came first:** the lists were timed before and after as soon as the change was in, so whether it was worth having was known before the full check.

## Faults I found myself that no message has

None but the test above, told in msg 320.

## Checks run again

The full check was started twice. The first, at `92bdfaac`, was stopped by me within a minute or so, for cl-rp1's two tests (msg 273); the second, at `438b21dd`, passed. None was run again with nothing changed.

## Once it's landed

- **Went well:** the plan was read while I built, and its two cases came before the full check, not after.
- **Didn't:** I overwrote my own estimates file as the second check began, and had to put the first run's row back.
- **Differently:** add a row to a file that's there; never write the file whole.

Done: 2026-12-23.
