# slice-033b.reconciliation: cl-rv1's sign-off

Template: review, version 6, 2026-12-22T19:30Z; read by the sign-off guide, version 4, 2026-12-14T01:04Z.

Sender: cl-ops1 (msgs 257, 258, 260). Reviewer, its author: cl-rv1, the verifier. Slice: slice-033b, built in halves.

## Round 1, 2026-12-22, on 2b168d3b1eed6bc19a80ae944ce15df4c7aa91af: approved, with findings

**Read:** the head, tree `c2d123fe`, in my own worktree, detached there. In it: cl-vk7's `bb64b6fa`, my `a433d30e` and `28bb4e97`, and cl-ops1's `549bade1` and `37fa2a9c`. Against my verification plan with its seven amendments, and the contract. I read every change under `src/` since my half; of
the tests, my own and the changes to them. H1, H3 and H4 were run at `37fa2a9c`: from it to this head only two lines of `records-checkpoint.feature` and my plan's amendment 7 differ, so the code is the same.

**What holds:**

1. **Every check in the plan is built,** but as its amendments say.
2. **Each fails when what it checks breaks (H4).** 33 faults planted one at a time in a throwaway clone, the source put back after each.

   - **31 were caught by the check aimed at them:**
     - **P-RENDER:** the logs not compared at a turn; the stale list written whole; a journal replayed before `stillCurrent`; the version judged by the render alone; never held to make the pages; a hold with no limit in a folder; no pause; a refused page tried again
       at every turn; a page kept by hand written over; the names of right pages left.
     - **P-PAGES:** a kind of page missed; the pages out of order.
     - **G-SAME:** `add --all`; names taken as patterns; `may` ignored; the second look at the tree gone; busy not seen at that look; nothing picked and still added.
     - **The scenarios:** `by-hand.md` left out, and a root through a link (CHECK-09); the lock held to the commit (11b); something staged not refused (15); no second look (20); no `unstage` (21); a `.writing` file let through, and `store/` staged whole (22);
       a page kept by hand committed (27); `--check` comparing nothing (`pages-render.feature`).
     - **The units':** busy not seen at `git commit` itself; the stale pages not written at the staging; the staging outside the lock.
   - **One my check missed:** a page dropped from the stale list passed CHECK-27b. Three unit tests and P-RENDER caught it. CHECK-27b is mended at `28bb4e97`, and fails on it.
   - **One changes nothing there:** with `oncePerPage` taken out, `saidOnce` still drops the same words said twice in a command. A unit test holds what it adds, words that differ; and with both out, CHECK-27b fails.

3. **They pass at the head with nothing planted.** cl-ops1's run, `pnpm check --force` at this head, 24 tasks (msg 260): unit 2,302 and 1 expected fail, integration 114, property 85, seams 104, scenarios 1,759 and 1 expected fail, 808 skipped. I didn't run it again. Mine, on the same
   code: property 85, seams 104, `records-checkpoint.feature` 52 passed and 52 skipped.
4. **No approved list changed since the base,** `49319dee`; no stub left; no skip, `@fails` or lint exception added.
5. **e2e:** none in `pnpm check`; H1 is the objective, by hand.

**H1, real git.** A scratch repo and a trio, 50 checkpoints while another process made 51 writes, 26 slices and 25 messages. No write refused, the longest 0.5 s; the longest checkpoint 0.6 s. Each of the 50 commits' files, a store of their own, `pages render --check`: every page current, no
line of a log lost from one commit to the next, and no journal, stale list or `.writing` file. The same judge fails on an older page, and on a fact taken out. On real git too: names with a space, a `:`, a `*`, an accent and a line break; a folder; a file removed; a root through a link; and
`COMMIT_REFUSED`, `GIT_BUSY`, `CHECKPOINT_STAGED`, `NOT_ON_RECORDS` on a branch and on none, `CHECKPOINT_MERGING`, `PATH_NOT_CHANGED` and `CHECKPOINT_NOTHING`.

**H2** was done before the hand-off: the stand-in as real git 2.50.1, but for two calls no checkpoint makes.

**H3, on a copy of the shared store,** 2,068 pages and 88 logs. The load was 3 to 4, on 14 cores. The median, and the range:

| What                                       | `main`, `f125945f` | This build               | To hold              |
| ------------------------------------------ | ------------------ | ------------------------ | -------------------- |
| `pages render --check`, 10 runs            | 80.1 s, one run    | 1.62 s, 1.61 to 1.65     | under 2 s            |
| the lock held by it                        | not measured       | 294 ms, 288 to 301       |                      |
| the staging, 205 files, 7 checkpoints      |                    | 220 ms, 209 to 230       | under half a second  |
| the staging, every page, 2,156 files, of 3 |                    | 1,284 ms, 1,272 to 1,313 | said, not held to it |
| a whole checkpoint, 205 files              |                    | 1.80 s, 1.77 to 1.83     |                      |

The staging's time is the whole of it, so its hold is no longer. **The same answer as `main`'s:** with a page changed, one taken away, one kept by hand and `slices.md` changed, the same in both copies, the two printed the same lines and exited 1.

**The copy:** taken with devalbo's word, the same before, after and in the copy by checksum. The JSON store's root was moved to it before any command, and nothing answered on the relay's port. **It's deleted,** with the backups `facts migrate` made of it: no `group.secret` is left in my scratch folder.

**cl-ops1's change 2,** the root's real path taken once, is right: put back, CHECK-09 fails.

**What it changes that it didn't say,** looked for: `facts import` renders under its own hold, one go, as before; `git commit` runs the repo's hooks, as the contract has it; and finding 1.

**Findings:**

1. **Not blocking, docs.** A `pages render` that's refused partway may have written some pages, where on `main` it has written none. The reconciliation's G2 gave that to cl-vk7 for `commands.md` and `stores.md`, and neither says it; the package's README says it only of a render that's killed. — fixed 2026-12-22 (cl-vk7's msg 316): both pages say it, and of a refused `records checkpoint` too; read against the build
2. **Not blocking, check.** CHECK-27b passed with a page dropped from the stale list. — fixed at `28bb4e97`

**Verdict on 2b168d3b: approved, with findings.**

## Back and forth
