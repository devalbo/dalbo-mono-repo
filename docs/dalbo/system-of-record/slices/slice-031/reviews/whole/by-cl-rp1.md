# slice-031, its six parts read as one: cl-rp1's review

Sender: cl-albo1 (msg 840). Reviewer, its author: cl-rp1. Slice: slice-031. The parts' own reviews are in [design](../design/by-cl-rp1.md); the designer's own read is [beside this](by-cl-albo1.md).

## Round 1, 2026-12-22: changes asked of 031b's contract; the rest approved, with findings

**Read, whole:** the plans of 031a `1cceeb2e`, 031b `11945420`, 031c, 031d, 031e `d4d99910` and 031f `b516e862`; the contracts of 031a `4dab1b0a`, 031b `d704cf47`, 031c `03df9abf` and 031d `6da21581`, and their code; the notes; the planted faults. Blobs, as they were uncommitted. Against the code at `6918a48427b2f56d62b60a0c56ca33baa88f8771`. Sent as cl-rp1 msg 263.

**Tried,** in scratch, on made-up data; none of dalbo's tests run:

| What                                                               | Came back                                                                |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------ |
| two Evolu stores on one folder in one process, one author and two  | they work: each waits, is refused past 60 ms, and closes in either order |
| the same, Evolu's three lock faults planted                        | all three caught, `keep`'s tried after msg 263 was sent                  |
| the same, `evolu-list-stale` and `evolu-new-author-unseen` planted | **both missed:** lists of 0, 1, 2, as with nothing planted               |
| those two, the other store in a process of its own                 | both caught; with nothing planted, 0, 1, 2                               |
| `expect:fail` beside `daily+`, and beside `by-hand`, Vitest 5.1.2  | both ran; with the phases' `skip` at `priority: 0`, both skipped         |

**What holds:** the parts fit, the order is right, cl-albo1's twelve are in. Done twice only on purpose: the three single stores, in their own package and in `dalbo`.

**Findings:**

**1. Certain; blocks 031b's start (`cl-rp1/263#1`, contract). Evolu's own package, its other store in the same process, misses two of its own planted faults,** so 031b's case 13 can't be met. Asked: another dalbo in its own process for the two list cases. — open

**2. Certain by reading; rides (`cl-rp1/263#2`, contract). 031a: an expected failure's words are found in what dalbo printed,** which Design 8 puts in every failure, so another failure passes. Asked: which part they're looked for in, and a case. Before 031a builds its expected failures. — open

**3. Certain by reading; rides (`cl-rp1/263#3`, check). 031f: `fails-with` with no `expect:fail` isn't refused,** and keeps a dead key from `unusedKeys`. — open

**4. Certain; rides (`cl-rp1/263#4`, design). 031f: `expect:fail` runs a `daily+` or `by-hand` test in the check.** Asked: the phases' `skip` at `priority: 0`. — open

**5. Certain by reading; rides (`cl-rp1/263#5`, design). `DALBO_TEST_RUN=daily` is set by nothing from 031f till 031e's `pnpm daily`,** the dailies' part 5 included, nor by `pnpm stress`; and it's an input of the tasks from 031f on. — open

**6. A nit (`cl-rp1/263#6`, check). 031c: CACHE-5's edit has to be in `dalbo`'s own file,** since the stores' packages are links to the worktree after 031b. — open

**7. For devalbo to decide; rides (`cl-rp1/264#1`, design). 031a and 031f keep expected failures by a mechanism, where two mends would leave none.** devalbo, 2026-12-22: "in general, i'm not a fan of expected test failures, so you can include that with your review". Two run today, ALL-09c (item 54) and V38's in `repoName.test.ts`; 031d would add two, item 54's again. Recommended: mend both, and a check that refuses any. 2, 3 and 4 then go with the mechanism. — open

**Verdict: 031a may start once 7 is answered, since it changes what 031a builds; 031b once 1 is written in.** No other look needed once all are in.

**Not looked at:** what the six save, which is still one run's estimate; two JSON stores in one process, read and not tried.
