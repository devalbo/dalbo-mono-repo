# slice-031i: cl-rv1's retro notes

Template: retro-note, version 6, 2026-12-29T18:39Z. I built it; cl-vk7 and cl-rp1 reviewed.

_Begun 2026-12-29, about 18:45 UTC, after the work it tells of: put together from my own transcript, messages and commits, and not written as it happened. Times are UTC._

## Not as I expected or hoped

- **2026-12-29, 14:09 to 16:30, waiting for three timed runs on a quiet computer:** expected them to set a number that names a slow scenario; got a wait of over two hours, and then the runs, the number and the rankings all taken out (devalbo, 16:22:25.083Z: "why do we need timed runs for 31i?"). Would have wanted that asked before the plan leaned on it. The rule since, no timing limits in planning, is that.
- **2026-12-29, 16:41 to 17:03, handing off:** expected to hand off the head I'd checked; got two more heads, by a new version of the plan and by a finding of cl-rp1's, and the same runs begun again at each. Would have wanted the first review to come before the last runs, not beside them.
- **2026-12-29, 17:22, the review:** expected a recorder to be harmless; got a times file that can't be written failing a run whose scenarios all passed, and half a line hanging a step for 60 s. Would have wanted, in the plan of anything that only watches: "and where it fails, what it watches doesn't".
- **2026-12-29, 17:30, stopping a run by a signal:** expected Vitest to tell its reporter that it was interrupted; got a process that was gone at once, with nothing said. The outcome is right, no times, but the line I wrote for it may never be seen that way.
- **2026-12-29, 17:36, integration beside other runs:** expected 344 passed to be exit 0; got exit 1, since `launcher.test.ts` ran out of its 15 s taking a temp folder away. Would have wanted taking a folder away not to fail a file whose tests all passed.

## As it went

- **2026-12-29, cl-rp1/951#1:** a wait for SQLite's lock was written down as wanting a core. It would have spoiled the first real times. A dalbo held up by a real lock would have shown it: I'd tried real scenarios, and never one that waits.
- **2026-12-29, cl-vk7/910:** three things sent back, none of which any test of mine tried. About 20 minutes from reading them to handing off again.
- **What went well:** trying cl-vk7's own cases for real, on a config cut down to one feature, took about 4 s each.

## Faults I found myself that no message has

- slice-031i, before `79426b46eede87599cf9e6c4d0775cb98aeb45c0`
  - code, blocks: a Vitest method taken off its object loses `this`; with everything caught, no times would ever have been kept, and nothing said why. Seen before it was committed.

## Joining the candidate

Nothing asked. The candidate waited for this slice alone, from about 17:03 to 17:57. It clashes with slices 062d and 041 in `packages/vitest-preset/src/index.ts`, which they put right.

## My own mistakes

| What I did                                                                                                        | Who caught it, and when      | What it cost                         | What would have prevented it                                                                                                   |
| ----------------------------------------------------------------------------------------------------------------- | ---------------------------- | ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| Planted 18 faults in a copy that lacked the repo's settings files, so every run failed, the one with no fault too | me, on reading the results   | a run of all 18 again, a few minutes | the script stopping where the case with no fault fails. It does now; a shared fault planter with that in it: a new one         |
| Tried "one feature of many" on a config that held one feature                                                     | me, before relying on it     | one trial again                      | accepted: the trial has to be able to fail, and I looked                                                                       |
| Built the command with `PATH` unquoted, and it has a space in it                                                  | me: it printed nothing       | a minute, for the third time         | a shared script to run one package's tests, so nobody types that line: a new one                                               |
| Ran integration, units, quick and property side by side on a busy computer                                        | me, by the 15 s that ran out | integration whole again, 209 s       | the pool of workers holds back suites and not what each starts; accepted, as the check of the candidate runs beside others too |

## Checks run again

- **Integration, whole:** once, at the next head, which has one test more in another package, at a load of 12 rising to 42, since the first had come back 1. It passed.
- **`launcher.test.ts`,** by itself: once, passed.
- **`quick`:** at each new head, five or so in the day; not counted.

## Each new check, run on the right code first

The case for a run's start not cleared: passed on the right code, 12 tests, and failed with its fault in. The other new tests of the mends the same, in the planting's no-fault run, 98 and 20 tests. How long each took: not kept.

## Once it's landed

- **Went well:** <not landed yet>
- **Didn't:** <not landed yet>
- **Differently:** <not landed yet>

Done: not yet.
