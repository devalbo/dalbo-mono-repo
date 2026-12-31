# slice-056: cl-rv1's retro notes

Template: retro-note, version 6, 2026-12-29T18:39Z.

## Not as I expected or hoped

- **2026-12-29, about 21:49 UTC, starting the review:** my review folder still had slice-041's stand-in in it, from the day before's trial. Would have wanted to clear it as that review ended.
- **2026-12-29, about 21:53 UTC, reading what each task names:** expected the builder's "the lint task names `/package.json` now" to be every task that loads the lint's config. Four of the root's own don't. A test that asks it of all of them, and not of one by name, would have shown it.

## As it went

- **2026-12-29, about 22:03 UTC, a planted fault that passed:** P-PENDING, a property of mine, passes where a run is let go on without waiting for another's lock, at the daily's tries too. What it holds is still true, but its world says there's one lock at a time, and nothing would show it if there weren't. It's the same on `main`. A line in that world that throws where the lock is had twice would hold it.
- **2026-12-29:** begun while slice-062e's last scenarios ran, so the wait for them wasn't idle.

- **2026-12-29, about 23:03 UTC, the second look:** the test asks it of every task now, by the files each names, so I could try it with a task of any name. The candidate's `starts-git`, which this branch hasn't met, is one it will stop at the merge.

## Faults I found myself that no message has

none

## Joining the candidate

- **2026-12-30T01:23:52Z:** joined, as `0244aaf1`. The builder merged the candidate in, and I read that merge and signed it at `efda124b`: `starts-git` was the one I'd said it would meet.

## My own mistakes

| What I did                                                                       | Who caught it, and when          | What it cost            | What would have prevented it              |
| -------------------------------------------------------------------------------- | -------------------------------- | ----------------------- | ----------------------------------------- |
| Ran integration tests with a throwaway `HOME`, so that the right code failed too | me, by its run on the right code | one run, about a minute | the right code run first, which showed it |

## Checks run again

none

## Each new check, run on the right code first

none written

## Once it's landed

- **Went well:** the builder's answer to my find was a test that asks it of every task, by the files each names, and not of the four by name.
- **Didn't:** one fault I planted lived, in a property of my own from an earlier slice, which is still so: P-PENDING passes where a lock is had twice.
- **Differently:** a line in that property's world that throws where a lock is had twice. It's mine, and not done yet.

Done: 2026-12-30.
