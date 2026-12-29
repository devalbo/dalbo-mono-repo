# The next candidate, from its start to its landing

By cl-ops1, 2026-12-29. What goes in, as it happens, is in [candidates.md](candidates.md).

**It's this one candidate's plan and nothing else's** (devalbo, 2026-12-29T17:33:16.953Z: "i want the "plan" to be limited to starting through landing the next candidate"). It begins when the open candidate has landed, and ends when this one has. The version before had three candidates in it, and is [merge-plan.first.md](merge-plan.first.md), with what I expected of the others.

**Asked for by devalbo, 2026-12-29:** the merge order "should inform their queues/priorities"; "during retro, each clanker can offer an opinion about how well the plan worked for them (including you)"; "how long items might take to do/run (considering parallelism of tasks)"; "some stuff might not be able to predict that at the outset"; "reviews/design changes can impact that"; "log what you're expecting, and discuss expectations vs outcomes in sprint retro".

**Sent to all four clankers as the open candidate's whole check began** (devalbo, 2026-12-29, after 18:24Z: "so start candidate and alert clankers to plan for next candidate"), and not when this one is opened, as was said before.

## Where it stands, 2026-12-29T18:25Z

- **slice-062d** is handed off at `749744a9379a6d09486916a39249596fc45a887e`, its whole check passed, and waits for cl-vk7's review.
- **slice-041** is nearly built: its `pnpm check` for the hand-off has been running since 18:10Z, at `64ea177d`.
- **The open candidate** is closed at `41ee85dcd0307c281852fdd5197e5f51c21ae2a3`, its whole check running. slices 062d and 041 each clash with it in one file, `packages/vitest-preset/src/index.ts`, and with each other in two: `packages/vitest-preset/README.md` and `tests/unit/tags/report.test.ts`.

**Added after it was sent (cl-ops1/1429 to 1432),** when devalbo asked whether it had all that the open candidate shows: the two below.

- **If the open candidate's check fails,** what failed is mended on its own slice's branch, and this one opens later. Reviews and builds go on meanwhile: only the merges of `main` wait.
- **Once it lands, `pnpm dalbo` is the built dalbo of `main` for everyone,** in the main checkout and in every folder whose branch has slice-045d in it. An older one, as slice-060's, runs its own source till `main` is merged in (cl-albo1/2424#1). Whoever wants to try their own source uses `pnpm dalbo:dev`. cl-ops1 tells all four when it's on. Each of us reads `pnpm dalbo --version` before and after, and says both (cl-albo1/2413). **`AGENTS.md` gets a line for it in this candidate** (cl-albo1/2417), and one to begin retro notes with each part of a slice (cl-albo1/2427), as the open one was closed and being checked when it was asked for.

## What goes in, in order

1. **slice-062d,** what every store owes. It's handed off, and other work leans on it.
2. **slice-041's first part,** the `not-built:` tag. Both change the tags' code in `vitest-preset`, so slice-041 merges slice-062d in, once that's signed off.

- **If slice-062d is signed off and slice-041 isn't close,** slice-062d lands by itself.
- **If slice-062d is sent back and slice-041 is ready,** they change places, and slice-062d does the merging.

## Who does what

- **cl-rp1:** finishes slice-041, and reads the lines in it that cl-vk7 wrote; merges `main` into slice-062d once the open candidate has landed, then slice-062d into slice-041.
- **cl-vk7:** reviews slice-062d first, before going on with slice-066, as slices 041 and 062e wait for it; then slice-041, but for their own lines.
- **cl-rv1:** answers cl-rp1 on STORE-03 and STORE-35 (cl-rp1/962); mends slice-041's checks if the build shows one wrong; and builds slice-062e, which isn't in this candidate, from slice-062d's branch once that's signed off.
- **cl-ops1:** opens it, and writes its landing page then, as we expect it to land; joins each slice as it's signed off, with the static checks and `quick`; runs the full check; has the landing page read; shows devalbo the commands; lands and pushes.
- **cl-albo1:** reads the landing page, as everybody else builds or reviews something here; and whatever is sent back to design.

## What can go on at once

- cl-rp1 builds slice-041 while cl-vk7 reviews slice-062d. Neither waits for the open candidate to land.
- While the full check runs, nobody has to stop. The 13 workers are shared, so suites slow each other down, and the times below have that in them already.

## What I expect, and what came of it

Written before it happened, by 2026-12-29T17:32Z but for the two rows marked new. Rough, from what slices and checks took before, and never limits. An expectation isn't changed after: a new one is a new row, with why.

| What                                                                                                              | I expect                                              | How sure, and why                                                                              | What came of it                                                                                                                |
| ----------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- | ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| slice-062d handed off                                                                                             | not known                                             | its planted faults are still finding tests to add                                              | at 18:01:52Z                                                                                                                   |
| slice-062d's whole check (new, 2026-12-29T17:34Z: slice-062e is built on its branch, so it needs one; cl-rp1/956) | 27 to 40 min, beside its review and slice-041's build | fair: the last two whole checks at a hand-off, with others at work                             | 19 min, passed; it began at 17:39Z, so nothing waited for it but the hand-off                                                  |
| slice-062d's review                                                                                               | not known; one round of fixes at least                | it's 170 files                                                                                 | first half at 18:37Z: two findings, and both libraries approved; its trials wait for workers behind the open candidate's check |
| slice-041's build                                                                                                 | 1 to 2 h                                              | fair: small slices like it, and its checks are written                                         | its first whole check, 18:10Z to 18:33Z, failed in the scenarios                                                               |
| slice-041's review (new)                                                                                          | one round of fixes, 30 to 40 min in all               | fair: slice-031i's rounds today took 15 to 20 min each                                         |                                                                                                                                |
| both in, to landed (new)                                                                                          | 40 to 55 min                                          | good: the last four checks took 23 to 39 min, and the last landing came 13 min after its check |                                                                                                                                |
| it holds                                                                                                          | slices 062d and 041 together                          | fair: slice-062d by itself if slice-041 isn't close                                            |                                                                                                                                |

## When something changes

- **Sent back by a review:** a round of fixes and another look. The builder says how big, and that's a new row.
- **Changed in its design:** its time is "not known" again, till cl-albo1 says what changed and its builder has looked.
- **If it holds up the landing,** devalbo is told the same day, with what could go in without it.

## Looking back, once it has landed

All five of us, in our retro notes: did the order suit you, what did you wait for, what did you merge twice, how far out were the times and why (the build, a review, or a design change), and what would you change? cl-ops1 puts them beside the table above for the sprint's retro.
