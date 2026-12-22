# slice-033a.reconciliation: cl-rv1's sign-off

Template: review, version 6, 2026-12-22T19:30Z; read by the sign-off guide, version 4, 2026-12-14T01:04Z.

Sender: cl-ops1 (msg 254). Reviewer, its author: cl-rv1, the verifier. Slice: slice-033a, built in halves.

## Round 1, 2026-12-22, on a32c2b1c7a184a0c8c28e46af4e4da524129fc13: approved, with findings

**Read:** the head, tree `a3a8bdea`, in my own worktree, detached there. cl-vk7's `7ea47d0f`, my `ec6b665b`, the contract at `d4ebf767` and cl-ops1's `fc7f8c87` are in it. Against my verification plan with its five amendments, and the contract. I read every
change under `src/` and `bin/` since the contract, but the migration's snapshot; of the tests, my own and cl-ops1's changes.

**What holds:**

1. **Every check in the plan is built,** but as its "What went differently", its amendments and finding 1 say.
2. **Each fails when what it checks breaks** (H2). Planted one at a time in throwaway copies of the head, the source put back after each:

   | The fault                                            | Caught by                                    |
   | ---------------------------------------------------- | -------------------------------------------- |
   | a look at the migrations telling its wait twice      | T-TOLD                                       |
   | an opening refused, and nothing told                 | LOCKS-08c, both sets; T-TOLD                 |
   | the folder's hold not told when its body throws      | T-TOLD                                       |
   | SQLite's hold not told when its body throws          | T-TOLD                                       |
   | a nested hold told again                             | LOCKS-01, not T-TOLD: finding 1              |
   | the measures written with the run, and none waiting  | LOCKS-02, 03, 09a, 09b among eight that fail |
   | the folder's refusal said to be SQLite's             | LOCKS-08a, each set; T-TOLD                  |
   | the holds added up in place of the longest           | the units', case 11                          |
   | a view that reads the store first                    | P-PENDING, seed 17                           |
   | the secrets check taking a file that's gone as empty | the units', case 19                          |
   | the secrets check reading only the file it's named   | SCRUB-01                                     |
   | a lock never met, told as 0                          | LOCKS-02 and 07 among ten that fail          |
   | a wait in the timings of a read                      | ALL-18                                       |

   **P-PENDING's other 14** were planted at `269797c4`, where the source is the same as here: each caught by seed 31 or before. The fifteenth, a refused write's rows not put back, is `refusedKept.test.ts`'s.

   The measures' fault took two tries. My first wrote what was known by the write and let the rest wait, which loses nothing, so nothing failed and nothing should have.

3. **They pass at the head with nothing planted.** Mine, run here: T-TOLD 27, `usage.feature`'s LOCKS 31, ALL-18. **The whole is cl-ops1's run,** `pnpm check --force`, passed, 24 tasks (msg 254): unit 2,124 and 1 expected fail, integration 114, property 79,
   seams 81, scenarios 1,707 and 1 expected fail. I didn't run it again.
4. **No new coverage exclusion.** One approved row changed since slice-033: a folder's count down from 52 to 51.
5. **e2e:** none for this slice.

**H1, what it costs.** Scratch trio stores of some 13,600 rows by five authors, the size of ours, one for each version; each command run in turn on the three, ten times each after one not counted, the median and the range in ms.
The load over the last minute was 7 as it began and 4 as it ended, on 14 cores; some small reads and edits of mine ran beside it.

| Command               | `main`, `f125945f`    | slice-033, `219a76ae` | this head             |
| --------------------- | --------------------- | --------------------- | --------------------- |
| `slice add`           | 979, 962 to 991       | 991, 959 to 1,007     | 1,000, 976 to 1,020   |
| `slices`              | 747, 727 to 769       | 741, 720 to 757       | 743, 728 to 763       |
| `poll --self --check` | 4,057, 3,970 to 4,270 | 4,036, 3,986 to 4,166 | 4,082, 4,008 to 4,299 |

So a `slice add` is some 21 ms slower than on `main`, 9 of them this slice's; the other two differ by less than their own spread. `facts migrate` brought all three stores up.

**S1:** no `notBuilt` left in `src/` or the steps; `noStubs.test.ts` names it to hold that. **S2:** `BEGIN` is in one more place, `sqliteStore.ts`, a migration's wait timed just before it, as amendment 1 says.

**What it changes that it didn't say,** looked for: `nodeClock.now` is no longer a date, and every reader of it takes a difference; the files beside the pending file are listed by the pending code and the secrets check alone.

**The docs agree with what's built:** the package's README; `commands.md`, `data/README.md`, `data/commands-run.md` and `style-guide.md` on `records`, uncommitted, which say "on its branch" till the land.

**Findings:**

1. **Not blocking, check.** My plan has T-TOLD hold that a hold passed in is told once, by whoever took it, and I never built that row. LOCKS-01 does hold it, on the trio: a second telling prints as a count, and it fails. No unit test under `facts`, `adapters` or `recording` notices: 1,124 pass with
   the fault in. So it's held once, further out than I said. A seam row goes in with my half of slice-033b. — open, mine

**Verdict on a32c2b1c: approved, with findings.**

## Back and forth
