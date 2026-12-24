# slice-031h2, one package and one record for what this computer's projects share: cl-rp1's cases

**Written 2026-12-24, before the build,** as slice-031h1's were: the list is mine, and the tests are the builder's. From the plan at blob `351ee8e793b1c62613f87759c893f33279a7605a` and the contracts at `c477b6220451b825ad75fd418c225179d1e26b7e` and `8bd44e1302cd0c66d50c41c54eb7c8d3ef559e3d`, with no code read. Nothing was run.

Each is one thing promised, and what a test sees where it's lost. **M** runs on both sets of needs, the one in memory and Node's, with the clock and the pauses given, so ten minutes take no time. **P** takes real processes on a throwaway folder. The limit is 13 where none is said.

## The decision, `WorkersFor`, with nothing outside it

1. Nothing running, most 13, least 4: all 13, each number once, from 1 to 13. With 9 taken: the other 4. With 10 taken: `wait`.
2. **In turn:** 8 are taken, and one that wants 4 at the least is ahead. One that wants 1 starts, on 1. With 9 taken it waits.
3. **It takes no more than leaves the least of all ahead of it:** 7 taken, one ahead with a least of 4, and one that wants 1 to 13. It gets 2, not 6.
4. A typed 6 is 6 or none: 6 with 9 free, `wait` with 5 free, never 5.
5. **A watching run comes out first:** with one open, a typed 13 is `never`, and a typed 12 isn't. An untyped least of 4, a limit of 4 and one watching: it starts on 3.
6. A limit of 1, and that one watching: `never`, for everyone.
7. **Its own project's limit:** 8, with 6 of them taken by that project. It gets 2, though 7 are free on the computer.
8. One ahead that's `never` holds nobody back. One ahead that's held by its own project's limit holds back its own project, and nobody else's.

## Made-up orders, thousands of them

9. The orders have short, heavy, typed and watching suites, projects with limits of their own, two formats, ends, and a kill between any two steps. After **every** step: neither limit is passed; one that waits has no worker; the record can be read.
10. At the end of each order, every suite that asked has started or was refused with its reason, and once all have ended, all 13 are free. Watching runs are never closed in some, and there the rest still get through.
11. **From `changes` alone** the same two things are shown: `used` never over `limit`, and nobody passed over for good.
12. **Three faults put into the decision, one at a time, each caught:** the queue not looked at; a watching run not taken out of the limit; a project's own limit not counted.

## Starting

13. **M** Asked twice in one process: the same number, one suite's row, and the workers taken once. **P** The same with the package loaded twice, as Vitest does for two projects.
14. **M** With no run's id, and with the id of a run that has ended: a run of its own, `vitest`, and one file in `running`, not two.
15. **M** One that waits has a row with no workers, `startedAt` and `had` null, and is in `runningChecks()`.
16. **M** Patience: 5 free, most 13, least 4, 30 s. It waits to the 30th second, and then has 5.
17. **M** It says who it waits for at each minute, and nothing before the first.
18. **M** One that's `never` is refused, with both numbers and the watching run named. It isn't in the queue after. The same where the limit is lowered while it waits.
19. **M** A typed number over what the heaviest leave free says, as it starts to wait, that it holds the rest back.
20. **P** A `~/.dalbo` that can't be written: the suite fails, names the folder, and runs no test. `knip` and `pnpm tests:list` pass with the same folder.
21. **M** No settings file: 13 of 14 cores, and 1 of 1. A setting it doesn't know is said, and the suite starts.

## Going over the limit, each way there is

22. **P** `--maxWorkers=6`, `--maxWorkers=50%` and `VITEST_MAX_WORKERS=6`: each waits for that many. One that Vitest settles higher than it was given stops the run; one lower goes on.
23. **P** A Vitest that a test starts has 1, and the record has no worker more for it.
24. **P** A watching run has 1, and has it till it's closed.
25. **P** Processes killed at random for a minute, with the witness: never over. With the transaction taken out, it goes over.

## The record

26. **P** Twenty suites at once with no folder there: one record, with one `made`, and all twenty rows.
27. **M** Killed at each step of a change: the record is as it was before it, or as after, and `lastChange()` agrees.
28. **P** A newer format's column and table, with values in: an older format's change leaves them, in the row it changed too.
29. **P** `oldestAllowed` at 2: a dalbo of format 1 is refused, told which folder's to update, and changes nothing.
30. **P** One worker written twice: SQLite refuses it.
31. **P** With its foreign keys off, a worker whose suite isn't there, and a suite whose run isn't: the next change frees both.
32. **P** Each table's real columns are its schema's. A row put in wrong by hand throws, naming the file and the table.
33. **M** A run and a suite that ended are still there, with when and how. The run has its command's exit code.
34. Each later format's examples are read by the earlier one's schemas.
35. **P** `select * from who_has_what`: a row a worker with who, command, purpose, suite and test file, and a row for one that waits.

## The view

36. **M** After a change `viewBesideRecord()` is in sync. With an older view put there: not in sync, and both changes given. With none, or one that can't be read: null.
37. **M** Twenty changes in a second: two writes at the most, and the last shows the last change. A process that ends right after its change has written it.
38. **M** Progress and test files alone don't change the record's number, so the view stays in sync.
39. **M** A view that can't be written is said, and the suite starts. A view changed by hand to say that all is free changes nobody's answer.

## Abandoned, or not

40. **M** Two suites wait ten minutes behind one that tells of its progress. None of the three is ended.
41. **M** The same with a suite started by itself. Its run isn't ended either, with one file for both.
42. **M** One whose keepalive stands still: there at the 119th look, ended at the 120th. One that moves at the 119th starts again from none.
43. **P** One stopped by the system (`SIGSTOP`), and one whose loop is busy for good: each is ended, and the one that waits then starts.
44. **P** One stopped inside its first change, with no row yet, and one inside a later one: found by its file, ended, and the next change goes in.
45. **P** A run's command killed: its suites are ended at the next look, not after two minutes.
46. **M** **Ended, then freed:** while the process's file is still held, its workers are nobody else's.
47. **M** The computer sleeps three hours between two looks: nobody is ended, and no suite fails itself.
48. **M** With nobody waiting, one that's stopped is left alone.
49. **P** A dead suite's process number is another program's now: its workers are free, and that program is never touched.
50. **M** `tidyAbandoned()` with nothing abandoned gives nothing back and changes nothing. With one: whose it was, and which workers are free.
51. **M** `checkRunEnding` gives the run's suites that were ended as abandoned, and never one whose tests failed.
52. **P** A suite killed while its test has a real dalbo and a relay running: a minute after, neither is there.
53. **P** Its lock is still held, as a second process sees it, after a collection is forced, and after each method of the interface has been called.
54. **P** Somebody looks whether a file is held in the moment its owner locks it: the owner tries again and has it.

## Progress

55. **M** No part done in 120 ticks, its loop still going, and nobody waiting: it fails, and names the tests it was on. At 119 it doesn't.
56. **M** A run left open and idle for ten minutes with another waiting: still there. One whose loop has stopped between two rounds is ended.
57. **M** A watching run whose test hangs is found, and so is one whose round's **first** test hangs.
58. **P** Started with `--inspect-brk` and paused for longer than the looks take, with another waiting: still there.
59. **M** `waitsForPerson` from a suite nobody has open throws.
60. **M** `progressed` with the record busy: it returns at once, nothing is thrown, and its keepalive is set all the same.
61. **M** The test file is written once a second at the most.
62. A stress case's twenty tries are twenty parts in the record, each as it's done.

## Nothing else reaches it, and a run says what it is

63. **Each planted, each fails `pnpm check`:** `homedir` imported outside the package; a string with `.dalbo/`; a Vitest config not made by the preset's functions; `node:sqlite` in another package; an import past the package's `exports`; and `node:fs` opening a file of `running/`, inside the package too.
64. A time limit of 120,000 ms passes, and 120,001 fails, for a test, a hook, a step and a config.
65. **P** `check`, `check:all`, `quick`, `daily` and `stress` each make one run's row, with branch, commit, whether anything wasn't committed, and `DALBO_CHECK_FOR`'s words. Every suite they start is in it. With neither variable set, who and what for are null.

## What isn't a case here

- **The longest time without progress** is a measurement, and first in the build.
- **"No comment in the package excuses a case"** is read for in review.
- **Slice-031h1's two orders** (one of the heaviest ahead that can't have the 4, and a least that's never more than what's kept free) are in its own list.
