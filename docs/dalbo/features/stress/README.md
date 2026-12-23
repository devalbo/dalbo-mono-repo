# The stress cases: many dalbos at once

Faults that show once in some tries, which `pnpm check` rightly leaves out: many real dalbos on one throwaway store, on each
store set, many times over (slice-031e). Run each day, and by `pnpm stress`; never by `pnpm check`.

| ID         | Tries       | What                                                         | On               | They rule out                      |
| ---------- | ----------- | ------------------------------------------------------------ | ---------------- | ---------------------------------- |
| STRESS-01  | 60          | one author's two sends at once are both kept                 | all four         | a fault seen 1 time in 20, or more |
| STRESS-01b | 60          | a new author's two sends at once are both kept               | those with Evolu | 1 in 20                            |
| STRESS-02  | 60          | a send and three reads at once all work                      | all four         | 1 in 20                            |
| STRESS-03  | 20          | five authors at work at once lose nothing                    | all four         | 1 in 7                             |
| STRESS-04  | a step each | a writer killed partway leaves its write whole, or not there | all four         | any of its steps                   |
| STRESS-05  | 60          | one author's two sends at once are both kept, with a relay   | those with Evolu | 1 in 20                            |
| STRESS-05b | 20          | five authors at work at once lose nothing, with a relay      | those with Evolu | 1 in 7                             |

**What tries rule out** is with no failure among them, 19 times in 20. A test holds the first three columns to the files, and
`pnpm stress:list` says where each case is.

## Running them

| To                  | Command                                                                      |
| ------------------- | ---------------------------------------------------------------------------- |
| run every kind      | `pnpm daily`, these last                                                     |
| run them all        | `pnpm stress`                                                                |
| run one file's      | `pnpm stress writer-killed`                                                  |
| run one case        | `pnpm stress --tagsFilter test-id:STRESS-04`                                 |
| on one store set    | `pnpm stress --tagsFilter test-id:STRESS-04 --project stress-on-evolu-store` |
| run a failure again | the line it printed, its seed in front                                       |

The projects are `stress-on-sqlite-store`, `stress-on-evolu-store`, `stress-on-jsonl-fs-store` and `stress-on-all-together`.

## Reading a failure

**Any failure is a finding, never a flake:** nothing is tried again to make it pass. It becomes a case that fails every time, in
`pnpm check`, with its fix. It says how many tries failed, what was wrong in the first of them, and what each of its commands
printed. The first try has the seed `DALBO_SEED`, or 1, and each after it one more, so the line it ends with begins with the
try that failed. **A seed makes the order again, not the machine's timing:** a failure by chance may take more than one run to
come back, but for STRESS-04's, whose seed is the step.

Each run adds a line a case and store set to `packages/dalbo/.check/numbers/stress-rows.jsonl`: when, at which commit, the
tries, the failures, the time and the machine's load.

## Adding one

A scenario in a file here, tagged `@slice:` and `@test-id:STRESS-<nn>`, its tries in its words (`60 times`), its steps in
`packages/dalbo/tests/stress/`, and its row above. What judges a try is a function of its own there, `judging/judged.ts`, and is given
each fault by a unit test: a case that can't fail is no test. See it fail on a dalbo with its fault planted.
