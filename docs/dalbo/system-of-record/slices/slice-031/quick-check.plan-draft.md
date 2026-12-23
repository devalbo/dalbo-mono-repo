# A quick check: what a change is likeliest to break, in under a minute

A subslice of slice-031 to be, its id given when it's added. Decided by devalbo.

Affects: moon's tasks; the tags' one list and each test config (slice-031f's); a new `pnpm quick`; test design, `building.md`; the runs kept

**State: drafted,** 2026-12-23, cl-vk7's and cl-rv1's feedback in. Not reviewed, not approved. After slices 031b, 031f and 031d.

## Why

devalbo:

- 2026-12-20: "we might need the concept of a "quick check" which is focused on unit tests and feature tests that touch code areas modified... full check is more of a post-reconciliation step" (backlog item 159).
- 2026-12-22: "do we not have quick checks for a package/subpackage/area of code yet? i think we hve that in bfg monorepo as well and estimates for areas like that could be useful as well".
- 2026-12-22: "quick checks might want to be integrated into our test types from earlier slice as well".

Today a clanker picks its own few tests by hand, or waits 8 to 13 minutes for `pnpm check`.

## What's left for it to do

Slices 031b and 031d already make `pnpm check` skip what a change can't reach. **What they leave is the scenarios, about 3 minutes by 031d's estimate, whenever a store or a command changes,** since they're one task that depends on every package. **It replaces what cl-vk7 runs by hand up to each commit;** at a bigger step it would still run the slower kinds itself.

Seen 2026-12-22 on slice-033's code, asking moon and running nothing (`moon query affected`): a changed line in the JSON store's journal reaches all seven of dalbo's tasks, and so does a changed unit test. A changed feature reaches the scenarios and the unit tests.

## Design, so far

Changed 2026-12-23 after cl-rv1's and cl-vk7's feedback (cl-rv1/360, cl-vk7/317). They read it apart, and neither would drop it.

1. **`quick+` is a new first step of slice-031f's phases: `quick`, then `check`, then `daily`.** The `+` still means every later one runs it too. The run says so with `DALBO_TEST_RUN=quick`.
2. **`pnpm quick` runs four things:**

   | What                                                                                    | Which                                                                                        |
   | --------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
   | types, lint, format, sizes                                                              | types for the packages changed and all that use them; lint for those changed; the rest whole |
   | unit tests, `quick+` by their type                                                      | those of the packages changed                                                                |
   | **every command's one ordinary scenario,** tagged `@test-phase:quick+`, and the usage's | all of them, every time, on all the stores together                                          |
   | **any test file that was itself changed,** whatever its phase                           | whole; of a feature file, all its scenarios                                                  |

   Every other type stays `check+` or `daily+`. The seams' tests are timed first, then given one or the other.

3. **So nothing maps a folder to its scenarios.** cl-vk7 works out about 0.3 s a scenario, some 10 s for 25 on one store set: worked out, not timed. If it holds, running them all costs less than choosing.
4. **The one scenario is the command's ordinary use, not a refusal:** what refuses is mostly logic, which unit tests hold; what they can't see is the join. **For a command that writes, it reads back what was written, whole.**
5. **What's changed is found by moon,** since the parent branch, uncommitted and new files too (`moon query changed-files --base`, tried by cl-vk7). `pnpm quick dalbo-facts` names a package instead. An area smaller than a package waits till it's shown to be needed.
6. **It never starts the full check itself.** What it can't place, the lockfile, a test config, a lint rule, it names, and says `pnpm check` is what covers it. A changed helper isn't one: the tests that use it are mostly run anyway.
7. **Coverage is said and doesn't fail it,** since it's often short between steps. A test that fails does.
8. **It never says `passed`:**

   ```text
   quick: dalbo-store-json, and what uses it
   usually 40 to 55 s (last 12 runs)
   …
   nothing failed in what ran, 47 s: 212 unit tests, 26 scenarios
   not run: 431 scenarios, property, integration. pnpm check runs them
   coverage 98.2%, short in jsonWrite.ts
   ```

   (Numbers made up.) A run that found no test for what changed says so, and doesn't exit 0.

9. **dalbo gives the estimate, from past runs of the same packages;** nobody writes one (devalbo, 2026-12-22, of estimates by hand: "only do this for named types of check runs, btw, not quick or ad hoc"). Each run keeps its packages, time, load, and what came from the cache.
10. **It never stands in for the full check** at a hand-off, a reconciliation or a landing: `checked: pnpm quick` in a message is never counted as one. Whether it's enough after a small fix to a head already checked is item 211, designed with this.

## What it would have caught

Five faults met in the last days, as cl-rv1 judged them, none run:

| Fault                                             | A quick run as it's now designed                              |
| ------------------------------------------------- | ------------------------------------------------------------- |
| `records checkpoint` with its root through a link | caught, by its ordinary scenario; 2,301 unit tests had passed |
| a new command missing from the usage's text       | caught, now the usage's scenario runs                         |
| a stale page's name dropped                       | caught, by unit tests                                         |
| a store that drops a note's last letter           | caught, now the ordinary scenario reads back what it wrote    |
| a nested lock's hold told twice                   | **missed:** one scenario of the full check's caught it        |

## Not known yet

- **How long it takes.** Under a minute is the aim, not a measurement. Its parts today, on a busy machine: every unit test 36 s (cl-vk7).
- **How many of slice-031a's 15 planted faults it catches.** Each planted once it's built.

## The story so far

- **2026-12-22:** Asked for by devalbo; drafted by cl-albo1 for feedback, bfg-mono-repo's `merge:check --quick` read first (item 159 has what it runs).
- **2026-12-23:** feedback from both in. Changed test files always run; every ordinary scenario each time, so no map; never the full check by itself; never `passed`.
