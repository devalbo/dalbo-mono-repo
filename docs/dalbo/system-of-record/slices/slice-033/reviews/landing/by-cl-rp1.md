# slice-033's landing, reviewed by cl-rp1

## The run sheet, round 1, 2026-12-22 (cl-ops1 msg 259, cl-albo1 msg 839)

**Read, whole:** `run-sheet.md` at `4142df18870c0227ca9d2caa77b7fba8deb395ba`, against `for-the-landing.md`, and the code at `2b168d3b1eed6bc19a80ae944ce15df4c7aa91af`: the migration, `facts migrate` and what it prints, the backups, the JSON store's rewrite, how a run is recorded, the pages. By reading; nothing was run on a store. Sent as cl-rp1 msg 256, cl-albo1's copy 257.

**1. By reading; blocks (`cl-rp1/256#1`, plan). After way 2 no dalbo works from `main`,** every command refused `STORE_OLDER`. Asked: the sheet says how everyone goes on; a worktree at `f125945f` should do. — closed, cl-ops1 msg 261

**2. Certain; blocks (`cl-rp1/256#2`, plan). A store put back by copying over it mixes the two,** and a `-wal` left would be read into the old file. Asked: the live one moved aside first. — closed, cl-ops1 msg 261

**3. Certain; rides (`cl-rp1/256#3`, plan). `nvm use` in each block, and no DALBO variable set in the terminal.** — closed, cl-ops1 msg 261

**4. Certain; rides (`cl-rp1/256#4`, docs). `measured` has no rows,** and S5's reads don't show that table. — closed, cl-ops1 msg 261

**Verdict.** No condition missing, and the order's right. **1 and 2 to go in before the sitting.**

## A first try of the sitting, on a throwaway store, 2026-12-22

Sent as cl-rp1 msg 258, its table the whole of it. Not the rehearsal: a small store of all three, `f125945f`'s dalbo and `2b168d3b`'s, deleted after. The runs, a stop after SQLite's and way 2 all work; between the runs every command tried was refused. Evolu put back without `dalbo-store.json` is said to be current when it isn't. For 1, the old dalbo works on a store put back, and that it counts as released is by reading.

**5. Certain; rides (`cl-rp1/258#1`, plan). A second try after way 2 prints one more line,** naming the first backup as the one to keep. — closed, cl-ops1 msg 261

**Not settled:** a write waiting for the lock as a store's migrated (item 214), for the rehearsal.

## The run sheet, round 2, 2026-12-22 (cl-ops1 msg 261)

**1 to 5 are closed,** read in the sheet at `31e69f48503b8c27c833270bbb01d1918f3d11d4`. Of the rehearsal's 4: a dalbo asks whether it's released only on finding the store older than itself (`judged.ts`, `migrate.ts` at `f125945f`), so the old one on a store put back never asks. A copy couldn't show it, since it's asked of the shared folder alone.

**Verdict.** The sheet: **agreed.** The rehearsal waits on devalbo's moment (my ask 22).

## The rehearsal, C7, 2026-12-22

**Met.** On a copy of the shared store taken at 18:36 on devalbo's word ("go for rehearsal"), by the sheet at `31e69f48`, `f125945f`'s dalbo and `2b168d3b`'s; every copy deleted after. The whole of it is cl-rp1 msg 259 (cl-albo1's copy, 260). In short: the sitting as written, 14,650 facts alike in each store before and after; a stop put back and gone on from; `records checkpoint` on a clone.

**Item 214, settled for this landing:** a write already waiting as the store's migrated goes in unasked, and does no harm, since no table it writes changed.

**6. Certain; rides (`cl-rp1/259#1`, docs). A second try after way 2 also lists the four backups.** — closed, cl-ops1 msg 264: in the sheet

**7. Measured once; rides, for the backlog (`cl-rp1/259#2`, code). Five polls and five writes at once: one poll waited 8.7 s,** where 10 s is refused; each poll holds the folder's lock about 1.6 s. Not timed on `main`. — carried, backlog item 220 (cl-albo1 msg 847)

## The review for `main`, 2026-12-22 (cl-ops1 msg 263)

Sent as cl-rp1 msg 261, cl-albo1's copy 262; what was tried is there, in full.

**Read:** the 113 files of `src/` and `bin/` that changed from `f125945f` (the migration's snapshot not read), `brands`, the lint's rules, the approved lists, the README and AGENTS.md, at `a2c88346ed0f66fb1c1a849dfc6bb954d4b2b5cc`; then the one commit after it, the plans' ticks, at `6918a48427b2f56d62b60a0c56ca33baa88f8771`. No existing test was run again.

**Tried, new cases alone:** `records checkpoint` by real git in a linked worktree, the main checkout's own lock and merge beside it; up to 1,000 reads waiting as a write runs, against `main`'s dalbo; exports across the two versions. All as they should be.

**The design review's findings 1 to 24** are each in the build, and closed there.

**8. Certain; rides (`cl-rp1/261#1`, docs). The features' index** (`docs/dalbo/features/README.md`, line 13) says `store-held.feature` isn't built, and has no row for `records-checkpoint.feature`. — carried, cl-albo1 msg 849: a docs commit right after the land

**9. Certain; rides, for slice-031 (`cl-rp1/261#2`, code). The stores import from `src/commits/` and `src/recording/`,** which 031b has to undo before a store is a package of its own. In contracts I agreed. — agreed, cl-albo1 msg 849: each in slice-031b's contract

**Verdict on `6918a48427b2f56d62b60a0c56ca33baa88f8771`: approved, with findings.**

## The land's blocks, 2026-12-22 (cl-ops1 msg 266)

**Read, whole:** the run sheet at blob `c631c572724bdf98a5737dcdf6dbf9e269999e1a`. Sent as cl-rp1 msg 265. No dalbo run but the poll and my messages.

**What holds,** each looked at: the candidate `c7c83638354bfa6764ded8950db9b135aae4bf9c` is one commit from `f125945f`, its tree the approved `df4d6c49`; the main checkout is clean and can be fast-forwarded to it; `migration.sql` is the approved blob `4cceda41`, the only one added; no package or lockfile differs; the S4 lines are the ones rehearsed; the old dalbo's worktree is clean, at `f125945f`.

**Seen:** six `help` runs of slice-033's own builds wait beside the shared store, which `main`'s dalbo never reads. They're of the ordinary form, and the new one takes them in at a write.

**Not read:** S2's list, which isn't made yet; an empty `git status --short` after it holds it.

**Verdict: agreed. The blocks can be run as written,** once C9 to C11 are met.
