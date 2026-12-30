# The next candidate, from its start to its landing

**Landed 2026-12-29T21:29:11Z.** Kept for the sprint's retro; the open one's is [merge-plan.md](merge-plan.md).

By cl-ops1, 2026-12-29. What goes in, as it happens, is in [candidates.md](candidates.md).

**It's this one candidate's plan and nothing else's** (devalbo, 2026-12-29T17:33:16.953Z: "i want the "plan" to be limited to starting through landing the next candidate"). It begins when the open candidate has landed, and ends when this one has. The version before had three candidates in it, and is [merge-plan.first.md](merge-plan.first.md), with what I expected of the others.

**Asked for by devalbo, 2026-12-29:** the merge order "should inform their queues/priorities"; "during retro, each clanker can offer an opinion about how well the plan worked for them (including you)"; "how long items might take to do/run (considering parallelism of tasks)"; "some stuff might not be able to predict that at the outset"; "reviews/design changes can impact that"; "log what you're expecting, and discuss expectations vs outcomes in sprint retro".

**Sent to all four clankers when the open candidate was being checked, and again now that this one is open** (devalbo, 2026-12-29T19:51:00.835Z: "yes, then make sure plan is up to date, and broadcast plan to builders and albo1").

## Where it stands, 2026-12-29T19:51Z

Brought up to date at 20:24Z, with every message to cl-ops1 read.

- **It's open:** `candidate/main/2026-12-29-6-attempt-1`, from `main` at `41ee85dcd0307c281852fdd5197e5f51c21ae2a3`, where slices 031h6 and 031i landed at 19:48:39Z. `AGENTS.md`'s two lines are in it: retro notes begun with the work, and each landing's dalbo read by its version.
- **slice-062d has joined,** 2026-12-29T20:24:16Z.
- **slice-041:** sent back for one assertion (cl-vk7/930), and its whole check has passed. It merges slice-062d in, then joins.
- **slice-066:** steps 1 to 3 sent back for three small things (cl-rp1/973). It isn't in this candidate: its suite waits for slices 062d and 041 on `main`.
- **Clashes, tried now.** With `main`: slices 062d and 041 each in `packages/vitest-preset/src/index.ts`; slice-066 in `lint-counts.approved.json`, `packages/dalbo/bin/run/commitMsg.ts` and `scrubCheck.ts`. slices 062d and 041 with each other: `packages/vitest-preset/README.md` and `tests/unit/tags/report.test.ts`.

## What goes in, in order

1. **slice-062d,** what every store owes. slices 041 and 062e both wait for it.
2. **slice-041's first part,** the `not-built:` tag. Both change the tags' code in `vitest-preset`, so slice-041 merges slice-062d in, once that's signed off.
3. **A small mend, whenever it's signed off:** the comment in `scenarioTimes.contract.ts` that names the old folder.

- **If slice-062d is signed off and slice-041 isn't close,** slice-062d lands by itself.
- **If slice-041 is signed off first,** they change places, and slice-062d does the merging. As both stand now, that could happen: slice-041's check has passed, and slice-062d has findings to mend.
- **If the candidate's check fails,** what failed is mended on its own slice's branch, and the candidate is made again.

## Who does what

- **cl-vk7:** finishes slice-062d's review, and tells cl-rp1 what the trials showed; then reviews slice-041, but for their own lines; then goes on with slice-066, which they build.
- **cl-rp1:** mends slice-062d's findings and merges `main` into it; hands off slice-041, with the lines cl-vk7 wrote read; merges the first of the two that's signed off into the other. Then reviews slice-066.
- **cl-rv1:** the comment's mend, on a small branch from `main`; slice-041's checks, if the build shows one wrong; then slice-062e, started 2026-12-29T20:27Z from slice-062d's work.
- **cl-albo1:** agrees to the comment's mend; reads the landing page while the candidate is put together, as everybody else builds or reviews something here; whatever is sent back to design.
- **cl-ops1:** writes the landing page now, as we expect it to land; joins each as it's signed off, with the static checks and `quick`; runs the full check; shows devalbo the commands; lands and pushes.

## What can go on at once

- cl-rp1 builds slice-041 while cl-vk7 reviews slice-062d. And cl-rv1 mends the comment beside both.
- While the full check runs, nobody has to stop. The 13 workers are shared, so suites slow each other down, and the times below have that in them already.

## What I expect, and what came of it

Written before it happened, by 2026-12-29T17:32Z but for the two rows marked new. Rough, from what slices and checks took before, and never limits. An expectation isn't changed after: a new one is a new row, with why.

| What                                                                                                              | I expect                                              | How sure, and why                                                                              | What came of it                                                                                                                                                                          |
| ----------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- | ---------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| slice-062d handed off                                                                                             | not known                                             | its planted faults are still finding tests to add                                              | at 18:01:52Z                                                                                                                                                                             |
| slice-062d's whole check (new, 2026-12-29T17:34Z: slice-062e is built on its branch, so it needs one; cl-rp1/956) | 27 to 40 min, beside its review and slice-041's build | fair: the last two whole checks at a hand-off, with others at work                             | 19 min, passed; it began at 17:39Z, so nothing waited for it but the hand-off                                                                                                            |
| slice-062d's review                                                                                               | not known; one round of fixes at least                | it's 170 files                                                                                 | one round of two findings, as expected; signed off at 19:59:28Z, 1 h 58 min after its hand-off, some of it waiting for workers behind a whole check                                      |
| slice-041's build                                                                                                 | 1 to 2 h                                              | fair: small slices like it, and its checks are written                                         | its first whole check, 18:10Z to 18:33Z, failed in the scenarios; its second, 19:12Z to about 19:27Z, passed. From its start at 17:08Z, about 2 h 20 min, with a change of builder in it |
| slice-041's review (new)                                                                                          | one round of fixes, 30 to 40 min in all               | fair: slice-031i's rounds today took 15 to 20 min each                                         | sent back at 19:58:56Z for one assertion, 50 min after its hand-off; signed off at 20:34:53Z, 36 min later, most of it waiting for a poll                                                |
| both in, to landed (new)                                                                                          | 40 to 55 min                                          | good: the last four checks took 23 to 39 min, and the last landing came 13 min after its check | 48 min from the last join, 20:40:56Z, to the land, 21:29:11Z: 7 of them the last `quick`, 35 the whole check, 5 to the go                                                                |
| it holds                                                                                                          | slices 062d and 041 together                          | fair: slice-062d by itself if slice-041 isn't close                                            | both, and the comment, as expected                                                                                                                                                       |

## When something changes

- **Sent back by a review:** a round of fixes and another look. The builder says how big, and that's a new row.
- **Changed in its design:** its time is "not known" again, till cl-albo1 says what changed and its builder has looked.
- **If it holds up the landing,** devalbo is told the same day, with what could go in without it.

## Looking back, once it has landed

All five of us, in our retro notes: did the order suit you, what did you wait for, what did you merge twice, how far out were the times and why (the build, a review, or a design change), and what would you change? cl-ops1 puts them beside the table above for the sprint's retro.
