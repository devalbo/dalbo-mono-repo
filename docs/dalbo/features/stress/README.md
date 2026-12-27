# The stress cases: many dalbos at once

Faults that show once in some tries, which `pnpm check` rightly leaves out: many real dalbos on one throwaway store, on each
store set, many times over (slice-031e). Run each day, and by `pnpm stress`; never by `pnpm check`.

| ID         | Tries       | What                                                                       | On                       | They rule out                      |
| ---------- | ----------- | -------------------------------------------------------------------------- | ------------------------ | ---------------------------------- |
| STRESS-01  | 60          | one author's two sends at once are both kept                               | all four                 | a fault seen 1 time in 20, or more |
| STRESS-01b | 60          | a new author's two sends at once are both kept                             | those with Evolu         | 1 in 20                            |
| STRESS-02  | 60          | a send and three reads at once all work                                    | all four                 | 1 in 20                            |
| STRESS-03  | 20          | authors at work at once lose nothing, as many as the setting               | all four                 | 1 in 7                             |
| STRESS-04  | a step each | a writer killed partway leaves its write whole, or not there               | all four                 | any of its steps                   |
| STRESS-05  | 60          | one author's two sends at once are both kept, with a relay                 | those with Evolu         | 1 in 20                            |
| STRESS-05b | 20          | authors at work at once lose nothing, as many as the setting, with a relay | those with Evolu         | 1 in 7                             |
| STRESS-06  | the setting | polls and sends at once on a full store are none of them refused           | SQLite, and all together | 1 in 7, at 20 tries                |

**What tries rule out** is with no failure among them, 19 times in 20. A test holds the first three columns to the files, and
`pnpm stress:list` says where each case is.

## Running them

| To                   | Command                                                                      |
| -------------------- | ---------------------------------------------------------------------------- |
| run every kind       | `pnpm daily`, these last                                                     |
| run them all         | `pnpm stress`                                                                |
| run one file's       | `pnpm stress writer-killed`                                                  |
| run one case         | `pnpm stress --tagsFilter test-id:STRESS-04`                                 |
| run the full store's | `pnpm stress full-store`                                                     |
| on one store set     | `pnpm stress --tagsFilter test-id:STRESS-04 --project stress-on-evolu-store` |
| press harder, once   | `DALBO_STRESS_AT_ONCE=10 pnpm stress`                                        |
| run a failure again  | the line it printed, its seed in front                                       |

The projects are `stress-on-sqlite-store`, `stress-on-evolu-store`, `stress-on-jsonl-fs-store` and `stress-on-all-together`; and STRESS-06's, `stress-on-full-sqlite-store` and
`stress-on-full-all-together`.

## How hard they press

**`dalbosAtOnce`, in `packages/dalbo/tests/stress/stress.json`, is how many dalbos are at one store together, 6** (devalbo,
2026-12-23: "let's say 6, rather"). STRESS-03 and 05b have that many authors, and run with no other case beside them. The others
have the number their own fault needs, and go side by side, never more than the setting in all. A case that needs more than the
setting fails, naming both numbers. Each row keeps the setting it ran at.

**STRESS-06 has a setting of its own, `fullStore`:** how many `rows` its store has, `dalbosAtOnce` and `tries`; 60,000, 10 and 20
(devalbo, 2026-12-27: "yes"). It fills the store with what a repo's has, messages and all that goes with each, and keeps every core
counting while it tries. So it goes after all the others, and through a gate of its own. `DALBO_STRESS_AT_ONCE` doesn't change it.

## Reading a failure

**Any failure is a finding, never a flake:** nothing is tried again to make it pass. It becomes a case that fails every time, in
`pnpm check`, with its fix. It says how many tries failed, what was wrong in the first of them, and what each of its commands
printed. The first try has the seed `DALBO_SEED`, or 1, and each after it one more, so the line it ends with begins with the
try that failed. **A seed makes the order again, not the machine's timing:** a failure by chance may take more than one run to
come back, but for STRESS-04's, whose seed is the step.

Each run adds a line a case and store set to `packages/dalbo/.check/numbers/stress-rows.jsonl`: when, at which commit, the
setting, the tries, the failures, the time and the machine's load.

## Adding one

A scenario in a file here, tagged `@slice:` and `@test-id:STRESS-<nn>`, its tries in its words (`60 times`), its steps in
`packages/dalbo/tests/stress/`, and its row above. What judges a try is a function of its own there, `judging/judged.ts`, and is given
each fault by a unit test: a case that can't fail is no test. See it fail on a dalbo with its fault planted.
