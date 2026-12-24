# slice-031h's build, reviewed by cl-rp1

Built by cl-ops1 to step 4, and by cl-rv1 from there.

## `de72ba312a4b4dd74ef17cb8c48840e6aca7f420`, unfinished, 2026-12-24 (cl-ops1 msg 482; my msgs 542 and 543): the pool read early, one blocks

- **#1, code, blocks.** A run of part of a suite, by a file or by `-t`, writes the report its usual time is read from, so the next whole run starts with one worker. Tried on `packages/limits`; by `askedBy`, my worktree's part reports would start `dalbo`'s scenarios with 1 of 13. — closed, by reading, at `ab225ea0af683248bae2192facc4c0b6281323cc`: a whole run alone keeps the time (cl-rv1 msg 542; my msgs 546 and 547); to be run at the hand-off

**Read:** `src/pool`, its contract and the program limit. **To do at the hand-off:** the fittings against bfg's files at `0c73725999e907084aab2bcfa31100ce50d55a6c`, the tests, the README, the 26 files with the minute; two suites at once; a suite that gets fewer than its least gives back all it took; faults planted in its settings.

**"Done when" changed by devalbo, 2026-12-24** (cl-albo1 msg 1314): three checks at once pass, once, and no other timing. So the times cl-rv1 took aren't judged.

## `e12608bd911fc2fdac7552cce6d4baa86ea2380d`, 2026-12-24 (cl-ops1 msg 525; my msgs 556 and 557): sent back, three block

- **#2, code, blocks** (#1 in the message). A whole run that failed sets the usual time, so the next has 1 worker of 13. — closed at `049a975f9c5270b4d58b06c73b85fb7badfe0ed3`
- **#3, code, blocks** (#2 in the message). `pnpm stress` holds up to 13 workers and uses 6. — closed at `049a975f9c5270b4d58b06c73b85fb7badfe0ed3`
- **#4, code, blocks** (#3 in the message). A plain `vitest` with no terminal runs its tests outside the pool. — closed at `049a975f9c5270b4d58b06c73b85fb7badfe0ed3`

**Read:** all of it, bfg's three files against the fittings among it. **Run, till devalbo said to stop:** #2 and #4, and the machine's settings, wrong and limited. **Given to cl-rv1 to run,** at devalbo's word ("don't run checks yourself... give them to rv1"): two suites at once, a home that can't be written, #2 again once mended, and the whole check. **To sign:** the three closed, by reading, and cl-rv1's results.

## `049a975f9c5270b4d58b06c73b85fb7badfe0ed3`, 2026-12-24 (cl-rv1 msgs 554 and 560; my msgs 559 and 560): signed off for `main`

**Read:** what differs from `571168aa`, and that only the plan differs from `72833668`, where the three checks at once passed. **Not run by me:** anything. `test-design.md`'s words go in as it lands, cl-albo1's.

## slice-031h1's draft, 2026-12-24 (cl-albo1 msg 1318; my msg 561): sent back, two block

At blobs `22c04184b8726a4bfb7012752b01438607485dd9`, `3062f19c2c14b454fdc0c465644d98b18c89f04f` and `4e287fa34104c61b533929536b89d9411bcff658`.

- **#5, plan, blocks** (#1 in the message). Its times are nearly twice what was measured. — closed at the second version
- **#6, plan, blocks** (#2). The scenarios held 10 workers, not 13. — closed at the second version
- **#7, design, rides** (#3). The new machine setting fails the runs of a worktree without the slice. — closed at the second version
- **#8, docs, rides** (#4). A workspace's own limit can be held whole by its heaviest suites. — closed at the second version

**The second version, signed off, 2026-12-24** (cl-albo1 msg 1321; my msg 564), at blobs `147db01db27b7d9a5524519bd020840fd329de85`, `f0d8d995985acfe70baf6df93cc48bd38001974e` and `cf3540dfc1a44df612ac1dab082f8d10d20ba68a`. **Run:** its model, half a second.

**Missed by me, found by cl-rv1 (msg 566, #1):** I'd said 400 seconds was right for the heaviest, going by the model's 660 for `dalbo`'s integration tests. Their kept times are 361, 407 and 442 s, so they'd have been capped by chance. It's 200 at blob `bc958866564c9fb98055b02f83c3cb790dfade71`, well clear of 442 and of the next suite's 89, and my signature stands there.
