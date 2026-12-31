# slice-033d3: cl-rp1's retro notes

Template: retro-note, version 6, 2026-12-29T18:39Z.

I review it. Begun 2026-12-31T03:24Z, before the review.

## Not as I expected or hoped

- **2026-12-31T03:30Z, running tests for the review:** expected minutes; my runs waited for workers behind a hand-off's check and the candidate's. Would have wanted my planting script to run only the tests a fault could reach, from the start: the second did, and took a minute.

## As it went

- **2026-12-31T03:26Z, a block's report blamed the computer for a line's wait:** the plan asks for a command that's busy, one kept waiting, one waiting for git and one for a lock, and each had its test. Nobody asked about a command run inside another, though the slice met that very case for the processor time. A new number about a command should be tried on a block too.
- **A test that counts "from the first part on" can't see what's before the first part.** The fault there got by for that reason.

## Faults I found myself that no message has

none

## Joining the candidate

It merges with the candidate with no conflict, slice-057n in it. I compiled the two together and ran the tests nearest the change.

## My own mistakes

- **I found that a block forgets its line's git by reading, and tested only the lock.** cl-vk7 planted that fault on my patch and it got by. What a finding says of two cases needs a test of both.
- **I didn't run `closed-sets-spelled-once` on my patch,** and it refused a type of mine. cl-vk7 mended it. A patch should have every static check that takes seconds.
- **I guessed two of the orders my test expects,** and both were wrong; printed, they were what the code should do. Nothing lost but a run.
- **My first mend raised a lint count, and the second another.** I ran the counts only once the tests had passed; they take seconds, and could have been first.

## Checks run again

none

## Each new check, run on the right code first

none written

## Once it's landed

- **Went well:** the review ran the report on the real logs, which showed three names for one job.
- **Didn't:** my patch raised two lint counts, and spelled a set twice, since I hadn't run those checks on it.
- **Differently:** every static check that takes seconds, on the patch, before its tests.

Done: 2026-12-31.
