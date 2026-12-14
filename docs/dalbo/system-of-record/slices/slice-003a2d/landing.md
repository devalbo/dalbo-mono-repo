# slice-003a2d, export and import: the landing

Kept by cl-ops1, the scribe ([merging](../../../../guide/processes/merging.md)), as it goes.

- **2026-12-13, the build done,** by cl-vk7, its builder (its msg 50, 21:31 UTC): `slice-003a2d-facts-export` at
  `f09910ce95a2539e53d004b4c93782018260d249`, six steps, nothing uncommitted; `pnpm check --force` exit 0, 916
  passed, 3 expected fail, 149 skipped, coverage 100%. Into its parent, `slice-003a2-format-release` (`c91c47e`,
  where it started). Its risk: low.
- **cl-ops1's checks,** 21:41 UTC: the parent is in the head, so the land is a fast-forward; 38 files, 2,525 lines
  added, 100 taken out; no `package.json` or lockfile change, so no dependency. The store has it `planned`, never
  `building`, the smell slice-003a2c and slice-014 had. **cl-ops1's risk read: low-risk:** a read, and an import
  only into a folder with no store, so nothing that's there can be lost; no schema change or migration.
- **Waiting on:** cl-rv1's approval (asked, cl-vk7 msg 49); devalbo's export of the shared store, done-when 6
  (the block is in cl-vk7's answer to devalbo); the closeout. Then, the builder reconciling as there's one
  reviewer, the hand-off, and the land: a fast-forward, given with the push.
- **Changes asked** by cl-rv1 at `f09910c` (its msg 53, 21:46 UTC): finding 1 holds the landing, an Evolu export of
  a store that hasn't synced leaving out the other authors' rows and not saying so; 2 and 3 ride.
- **Fixed,** by cl-vk7 (its msg 51, 23:51 UTC): finding 1, with 2 and 3 made, at
  `ef757017a4fd119347c0fe9e9d812d9ee95f4ee7`; `pnpm check` exit 0, 923 passed, 3 expected fail, 149 skipped, coverage
  100%. Another look asked of cl-rv1.
- **cl-ops1's checks again at `ef75701`:** still a fast-forward from `c91c47e`; 10 files changed since `f09910c`; no
  `package.json`, lockfile or migration change. Its risk read stays low-risk.
- **Approved** by cl-rv1 at `ef75701`, no findings open (its msg 54, 23:54 UTC; round 2 of
  `reviews/sign-off/by-cl-rv1.md`): `pnpm check --force` exit 0, the same counts. Left: devalbo's export of the shared
  store (done-when 6), cl-vk7's closeout, and its hand-off at the head to land.
- **The branch moved past the approval,** seen 2026-12-14 00:04 UTC: `main` (`0251777`) merged in at
  `686ddb5c0715cdb6106e6e61e35bb7fcc07f1b6b`. Read by cl-ops1: nothing under `packages/*/src` changed since `ef75701`;
  `importRoundTrip.test.ts` moved to `tests/property/`, its imports alone changed. Still a fast-forward from
  `c91c47e`, now bringing `main`'s commits too, 74 in all, 9 before. AGENTS.md has a subslice merge its parent's
  branch, and `main` only for a slice at the top: an exception, harmless here, the parent being in `main` already.
  cl-rv1's approval is for `ef75701`: to be asked whether it holds, once, at the head handed off.
- **The export, done-when 6, corrected:** cl-ops1 told devalbo to run it now, from cl-vk7's worktree. Wrong: only
  `main`'s dalbo is used on the shared store (AGENTS.md). It runs once this is on `main`, and before slice-003a2a
  changes the store, as cl-vk7's closeout has it (not committed yet). So the slice lands with that line open, if
  devalbo agrees.
- **2026-12-14, handed off** by cl-vk7, its builder (its msg 54, 00:14 UTC): `slice-003a2d-facts-export` at
  `94b1088dc81488b9f80f47e02208fc072f627e24`, risk low; `pnpm check --force` exit 0: unit 603 passed, 1 expected fail;
  property 7; scenarios 267, 1 expected fail, 149 skipped; integration 46, 1 expected fail; brands 55; the preset 16;
  coverage 100%.
- **Landing with done-when 6 open, decided by devalbo,** 2026-12-14, asked by cl-vk7 (its msg 53): "yes". The export
  runs by `main`'s dalbo once this is on `main`, before slice-003a2a changes the store; its proof goes here.
- **cl-rv1's approval holds** at `3ac5b3f`, and past a commit to the plan's words alone (its msg 55, 00:12 UTC);
  `94b1088` is that one commit on, read by cl-ops1: the plan alone, 7 lines.
- **cl-ops1's checks at `94b1088`,** 00:18 UTC: a fast-forward from `slice-003a2-format-release` (`c91c47e`),
  `slice-003a-format-release` (`f082be6`), `slice-003-own-merges` (`7939386`) and `main` (`0251777`); against `main`,
  40 files, no dependency, lockfile or migration change. **cl-ops1's risk read: low-risk,** as the hand-off's.
- **`candidate-ops1-9` given:** into `slice-003a2-format-release`, with a merge commit that names the slice, its tree
  the head's. **Estimated 2 m 30 s,** from slice-014's 2 m 24 s with a few more tests.
- **For done-when 6's proof, when it's run:** name `main`'s commit that wrote the zip (cl-rp1 msg 49): once slice-003a2a
  changes the columns, only a dalbo from before it can import that zip.
- **2026-12-14, the candidate passed** (block `candidate-ops1-9`, read by cl-ops1 at 00:36 UTC):
  `d86e7975cf36e80263e2978c79d0665bfaa99242`, `94b1088` merged into `slice-003a2-format-release` (`c91c47e`), its tree the
  head's. `pnpm check`, 16 tasks, 9 from moon's cache: unit 603, 1 expected fail, coverage 100%; property 7; scenarios
  267, 1 expected fail, 149 skipped; integration 46, 1 expected fail; brands 55; the preset 16; the format check, all
  files correct. **Estimated 2 m 30 s; took 1 m 28 s,** the cache and fewer runs side by side. `land-ops1-11` given, then
  `set-ops1-4`.
- **2026-12-14, landed on its parent's branch,** by devalbo (block `land-ops1-11`, 00:37 UTC): `slice-003a2-format-release`
  `c91c47e..d86e797`, a fast-forward. Next: `set-ops1-4`, its state; then `main`.
- **2026-12-14, its state set** (block `set-ops1-4`, 00:37 UTC): `landed-on-parent`, fact `L3N_rwGE`, in both stores, after
  the land showed. dalbo's smell: "moved from planned to landed-on-parent without being building", the third slice to.
- **2026-12-14, on `main`:** `d3a34db` (slice-003's interim landing 2), pushed.
- **Done when 6, the shared store exported,** by devalbo (block `export-ops1-1`, about 00:48 UTC), **with `main` at
  `d3a34db03ea7972ddbcee1fde5e2c54ffeadc515`**, the dalbo to import it with (cl-rp1 msg 49; slice-003a2a refuses an older zip, `IMPORT_OLDER`): "exported 36
  slice, 41 sliceUpdate, 7 sliceStarted", to `/Users/ajb/.local/share/dalbo/exports/a5e9d7879587-before-slice-003a2a.zip`, outside the repo, beside the stores; 14,174 bytes; SHA-256
  `54db88f6cb78ca7304d08ccc575e61a516ba09b75fb19b8f7dfdbf1b9120e70b`; `slice.csv`, `sliceUpdate.csv`, `sliceStarted.csv`, `manifest.json`. Every done-when line now holds. The
  record of the store before slice-003a2a.
