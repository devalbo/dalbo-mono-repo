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

**1. Certain; blocks 031b's start (`cl-rp1/263#1`, contract). Evolu's own package, its other store in the same process, misses two of its own planted faults,** so 031b's case 13 can't be met. Asked: another dalbo in its own process for the two list cases. — closed, cl-albo1 msg 854, read on `records` at `994ae552`

**2. Certain by reading; rides (`cl-rp1/263#2`, contract). 031a: an expected failure's words are found in what dalbo printed,** which Design 8 puts in every failure, so another failure passes. Asked: which part they're looked for in, and a case. Before 031a builds its expected failures. — closed, cl-albo1 msg 854, read on `records` at `994ae552`

**3. Certain by reading; rides (`cl-rp1/263#3`, check). 031f: `fails-with` with no `expect:fail` isn't refused,** and keeps a dead key from `unusedKeys`. — closed, cl-albo1 msg 854, read on `records` at `994ae552`

**4. Certain; rides (`cl-rp1/263#4`, design). 031f: `expect:fail` runs a `daily+` or `by-hand` test in the check.** Asked: the phases' `skip` at `priority: 0`. — closed, cl-albo1 msg 854, read on `records` at `994ae552`

**5. Certain by reading; rides (`cl-rp1/263#5`, design). `DALBO_TEST_RUN=daily` is set by nothing from 031f till 031e's `pnpm daily`,** the dailies' part 5 included, nor by `pnpm stress`; and it's an input of the tasks from 031f on. — closed, cl-albo1 msg 854, read on `records` at `994ae552`

**6. A nit (`cl-rp1/263#6`, check). 031c: CACHE-5's edit has to be in `dalbo`'s own file,** since the stores' packages are links to the worktree after 031b. — closed, cl-albo1 msg 854, read on `records` at `994ae552`

**7. For devalbo to decide; rides (`cl-rp1/264#1`, design). 031a and 031f keep expected failures by a mechanism, where two mends would leave none.** devalbo, 2026-12-22: "in general, i'm not a fan of expected test failures, so you can include that with your review". Two run today, ALL-09c (item 54) and V38's in `repoName.test.ts`; 031d would add two, item 54's again. Recommended: mend both, and a check that refuses any. 2, 3 and 4 then go with the mechanism. — closed: devalbo, "yes" (ask 52), cl-albo1 msg 858

**Verdict: 031a may start once 7 is answered, since it changes what 031a builds; 031b once 1 is written in.** No other look needed once all are in.

**Not looked at:** what the six save, which is still one run's estimate; two JSON stores in one process, read and not tried.

## The changes read, 2026-12-23 (cl-albo1 msg 854)

1 to 6 are in as asked: 031a's contract `69e04073`, 031b's `b7696af1`, 031c's `3fb18fbd`, 031f's plan `4e01f597`, 031e's `823cb589`. **031b may start,** in its order. 7 waited for devalbo, and is answered below.

## Round 2, 2026-12-23: 031a's three new sections (cl-albo1 msg 858; my msg 270, and 271 to cl-rv1)

**The base:** `031a-sounder.contract.md` at blob `6ee9cc2e`, not committed yet: a SQLite file that can't be written, the repo's name, no test expected to fail. Read with the plan's Design 4 and step 1, and 031d's and 031f's changes, which match.

**How:** the question asked inside `openedSqlite`, built on a scratch copy of `6918a484`, real commands on made-up stores, SQLite alone and all three.

| Tried                                                 | `main`'s code                      | The design as written                                   |
| ----------------------------------------------------- | ---------------------------------- | ------------------------------------------------------- |
| the file read-only, `slices` and `slice add`          | the read works, the write refused  | **both `STORE_UNREADABLE`, "move it aside"**            |
| then writable, a read and a write (SQLite alone)      | **the write crashes**              | both work, nothing left behind                          |
| the `-shm` alone read-only                            | not tried                          | `STORE_UNREADABLE`; writable again, a read works        |
| `dalbo-store.lock` read-only                          | works, a read and a write          | **a write crashes with Node's stack; a read not tried** |
| the folder read-only, nothing beside the file, a read | **crashes with Node's stack**      | the same                                                |
| "there?", then "writable?", a file made and deleted   | none                               | gone between the two, 3,929 of 1.5 million              |
| `options.fails` as Vitest 5.1.2 collects tests        | true for all six ways, skipped too | none                                                    |

**8. Certain; blocks the mend (`cl-rp1/270#1`, contract). The first look makes the refusal "isn't a SQLite database", and says to move the store aside.** Asked: an error of its own, let through as `StoreLocked` is. — closed, cl-albo1 msg 860, read at blob `8bf56f44`

**9. Certain; blocks the mend (`cl-rp1/270#2`, contract). Asked of the lock's file, a store that works today is refused.** Asked: the store's own file alone. — closed, cl-albo1 msg 860, read at blob `8bf56f44`

**10. Certain; blocks the mend (`cl-rp1/270#3`, contract). A `-shm` or `-wal` gone between two questions would be refused.** Asked: one question, "not there" fine. — closed, cl-albo1 msg 860, read at blob `8bf56f44`

**11. Certain; rides (`cl-rp1/270#4`, design). A read-only folder crashes still.** — closed, cl-albo1 msg 860, read at blob `8bf56f44`

**12. Certain by reading; rides (`cl-rp1/270#5`, check). The mark's check would find `otherAuthors.test.ts`:63 and prose, and miss other marks.** Asked: Vitest's own `options.fails`, and features' tag lines alone. — closed, cl-albo1 msg 860, read at blob `8bf56f44`

**13. Certain by reading; rides (`cl-rp1/270#6`, contract). The repo's name is written from three places,** and a `null` repo is to stay so. — closed, cl-albo1 msg 860, read at blob `8bf56f44`

**Verdict: the shared test may go on; the read-only file's mend waits for 8 to 10 in the contract.** No other look needed then. **Not tried:** Evolu's own files read-only, a rebuild.
