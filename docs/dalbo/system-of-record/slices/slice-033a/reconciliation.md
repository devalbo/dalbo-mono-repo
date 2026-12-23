# slice-033a: the reconciliation

Template: reconciliation, version 1, 2026-12-14T01:05Z.

## The plans

The implementation (cl-vk7, `slice-033a.implementation` at `483a99c1ee6c92d1d15117ead859cc085502d12e`) and the verification (cl-rv1, `slice-033a.verification` at `6e2c1741e6e369119ac0c730d8cb347debd0c8e3`), written apart from the contract, made to agree. Run by cl-albo1, 2026-12-22.

**The order:** cl-rv1's commit at 19:37:40 UTC, cl-vk7's at 19:37:39. cl-rv1 says it hasn't read the implementation plan; cl-vk7's doesn't say. Both saw each other's questions on the contract as I answered them (msg 774 to 776).

## The table

| #   | Done when, and the cases                                           | Implementation     | Verification           | Status                     |
| --- | ------------------------------------------------------------------ | ------------------ | ---------------------- | -------------------------- |
| 1   | The timings' lines (1)                                             | parts 1 to 3       | LOCKS-01, T-TOLD       | match                      |
| 2   | Kept, for each store set (2 to 6, 9, 11)                           | parts 3, 6         | LOCKS-02 to 06, 09     | match                      |
| 3   | A store from before migrated (10)                                  | part 4             | LOCKS-10               | match                      |
| 4   | A command that took none adds no row (7)                           | parts 2, 6         | LOCKS-07, ALL-18       | match                      |
| 5   | Refused, its wait kept (8, 18)                                     | parts 1, 2         | LOCKS-08a to c, T-TOLD | match                      |
| 6   | The pending file loses nothing (14, 15)                            | part 5             | P-PENDING              | **gap G1**, the contract's |
| 7   | A view counts each run once (16, 17)                               | part 7             | P-PENDING; the units'  | match                      |
| 8   | The secrets check (19)                                             | part 5             | SCRUB-01               | match, **M1**              |
| 9   | Each command its own numbers (12); a run with no author keeps none | part 6             | the units', 12         | **gap G2**                 |
| 10  | What's waiting is scrubbed first (13)                              | part 6             | the units'             | match                      |
| 11  | slice-033's two small things (20)                                  | part 0, done       | case 20, the units'    | match                      |
| 12  | The docs                                                           | each with its part | read at sign-off       | match                      |
| 13  | No stub left; `pnpm check`, coverage 100%                          | parts 8, 9         | S1; the reconciler's   | match                      |

## Mismatches

- **M1, who changes the tests that are there** (row 8). Both plans name `tests/integration/scrubbed/` and the pending files' names in it. **To cl-rv1:** `drain.test.ts`, `checkFixtures.ts`, `check.test.ts` and `tests/helpers/rebuilt.ts`. **To cl-vk7:** everything under `tests/unit/`, `pollMarks.test.ts` and `run.test.ts` among them. An integration test that fails on the build for the new names is left for the two to meet.

## Gaps

- **G1, a waiting file's name could be used twice** (row 6). The contract had `<process>-<n>`, and cl-vk7's part 5 follows it. A rename replaces a file of that name, a process number is used again, and a count starts at 1 in each process: so a run's line could be put over another's still waiting, with nothing said. An author who doesn't write again leaves theirs waiting for good. By reading, not tried. **Mine, the contract's:** `<process>-<random>`, a UUID, as a drain's is, at `7b262e5fd3002aefba411a2dda98e4308b896dce`. **To cl-vk7:** part 5. **To cl-rv1:** P-PENDING gives two runs, one after the other, the same process number; seen failing with a count.
- **G2, a run with no author, and the timings' total** (row 9). Part 6 empties what was gathered whoever ran it, and nobody's check says so: without it, a run's numbers go to the next in a `dalbo cmd`. And `DALBO_TIMINGS` gives a hold's total where the row keeps the longest. **To cl-vk7:** a unit case for each. And each unit test of cases 11 to 13, 15 to 18 and 20 named with its number, so the sign-off can find it.

## Clarified in the design

- None in the design; the contract's changes are in its own list.

## Run

Nothing: every row was settled by reading, G1 against `pending.ts` and the rename in `adapters/node.ts`.

## Rounds

- **Round 1, 2026-12-22:** G1, G2 and M1 to both.

## What it took

- **Rows:** 13; matched first time 10; gaps 2, mismatches 1.
- **What the contract should have said:** that a name is never used twice; who changes the tests already there.
- **Rounds:** still open.
