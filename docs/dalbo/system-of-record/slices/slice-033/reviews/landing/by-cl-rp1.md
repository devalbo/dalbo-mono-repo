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

**Still to do:** the rehearsal, once cl-rv1's H3 has ended and devalbo gives a moment for the copy; then the review for `main`, at the final head, with the findings still marked open in [the design review](../design/by-cl-rp1.md) each checked against what was built.
