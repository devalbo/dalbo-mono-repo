# slice-031h1, the heaviest suites leave room for the rest: cl-rp1's review for `main`

## What its tests have to show, written before the build, 2026-12-24 (my msg 569)

From the plan at blob `8a63bea2e53ebc5a447e627f19b1b55520bb060e` and the contract at `f0d8d995985acfe70baf6df93cc48bd38001974e`, with no code read. Each is one thing promised, and what a test sees if it's lost. The pool is a throwaway folder in every one.

**The cap**

1. Two heaviest suites start together on a pool of 13: they hold 9 between them, and never 10, at any moment.
2. The second heaviest waits with fewer than 4 of the 9 free, and starts when the first ends, with no other's help.
3. A middling suite starts at once, with 4, while the heaviest hold 9.
4. A pool of 8 gives the heaviest 4, and of 6 gives 4, with 2 kept. A pool of 4 or fewer still lets one heaviest suite start.
5. `keptFromHeaviest` at 0 is no cap. Left out, or with no settings file, it's 4.
6. A heaviest suite that's killed gives back its slot in both folders. One that fails to get its worker in the machine's folder gives back the one it took in `heaviest-1`.
7. A claim in `heaviest-1` from before a restart is free.

**Which suites are the heaviest**

8. 199 s isn't one, and 200 s is.
9. One with no time kept anywhere is long, waits for 4, and isn't one of the heaviest.

**The usual times**

10. A time kept by one worktree is read by another that has never run the suite: a short one then doesn't wait.
11. Two workspaces with a package of the same name and kind keep two times.
12. A run that failed, a run of part of a suite, and one cut short each leave the time as it was.
13. Two runs that write one time at once leave one whole file, either's. A file that can't be read is as if there were none, and fails no suite.

**What doesn't change**

14. The same files give the same moon hash, whatever is in `~/.dalbo/machine/`.
15. With a home that can't be written, a suite passes and says there's no pool.
