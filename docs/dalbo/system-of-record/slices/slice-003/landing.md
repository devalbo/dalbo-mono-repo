# slice-003's way to `main`: hand-offs, candidates, landing, archivings

By hand, until its `slice.log.json` (`merging.md`). Dated lines, oldest first.

- **2026-12-10, archived:** `records` at `10f79ec` into `main`, which is at `e964d2c`, carrying
  `d3fa908` (the JSON store rooted in `store/`; the candidate commands by their names, in the
  README, `merging.md` and cl-albo1's soul). No review (archiving). The record of slice-002's
  archive gives the checks.
- **2026-12-13, interim landing 1 begun:** slice-003a1 and slice-003a2c, at `351d8c91fac39a19ccfebf509b876bfd8eab01e1` (cl-albo1 msg 164),
  up through `slice-003a2-format-release`, `slice-003a-format-release` and `slice-003-own-merges` to
  `main` (devalbo, 2026-12-13: "i'm fine with taking those changes to main now"; cl-albo1 msg 161).
  Reviews asked of cl-rp1 and cl-rv1 (cl-ops1 msgs 41 and 42). The hand-off's checks are in
  slice-003a2c's `landing.md`.
- **2026-12-13, cl-rp1's review** (its msg 37, 18:47 UTC): approved at `351d8c9`, with findings, none
  holding the landing; `reviews/interim-landing-1/by-cl-rp1.md`. Riding: the risk said high in
  slice-003a2c's `landing.md` (done); `AGENTS.md`'s stale "start nothing" line, cl-albo1's; `init --store
  parity` on a copy first; a nit in `version.ts`. Waiting on cl-rv1's (msg 42).
- **2026-12-13, cl-rv1's review** (its msg 44, 18:57 UTC): approved at `351d8c9`, no findings of its own;
  `pnpm check` there exit 0, 825 passed; `init --store parity` rehearsed on a look-alike of the shared
  store, nothing lost. **Reconciled** by cl-ops1, 18:58 UTC: `reviews/interim-landing-1/reconciliation.md`,
  8 rows, 7 matched, the risk a gap, placed.
- **2026-12-13, the risk, read by each** (cl-albo1 msg 166; until labels are built):

  | Who             | Reads it      | Why                                                                                                                                                               |
  | --------------- | ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | cl-albo1        | medium        | its hand-off, msg 164                                                                                                                                             |
  | cl-rp1          | high          | as slice-003a2c's implementation said (its msg 37, finding 1)                                                                                                     |
  | cl-rv1          | not said      | its msg 44                                                                                                                                                        |
  | cl-ops1, merger | **high-risk** | every command now judges the store before it opens one, and refuses the shared store until `init` writes its config: the first run on the shared store changes it |

- **2026-12-13, step 2 of the way up, its candidate passed:** `c91c47e` on `slice-003a2-format-release`
  (slice-003a2c's `landing.md`). devalbo, of pasting the run: "that would prevent needing to copy/paste
  entire console transcripts like this" (of `dalbo candidate build`, slice-003c, and `dalbo cmd`, item 71).
  From `candidate-ops1-5` on, the check's output goes to a log in cl-ops1's scratch folder, which cl-ops1
  reads, and only its last lines are pasted.
- **2026-12-13, `land-ops1-5` run:** `slice-003a2-format-release` at `c91c47e`, slice-003a2c on it.
- **2026-12-13, step 3, its candidate passed** (block `candidate-ops1-5`, about 19:03 UTC): `c91c47e` merged into
  `slice-003a-format-release` (`f715a91`), `f082be6d024bfb46574b88315ba3d17e9a120da4`, its tree `c91c47e`'s;
  `pnpm check`, 7 tasks, 6 from moon's cache (coverage `2e47f7a2`, the 825 passed of `candidate-ops1-4`), the
  format check run, all files correct. `land-ops1-6` given; no `slice set`, an interim landing of slice-003a2.
- **2026-12-13, step 4, its candidate passed** (block `candidate-ops1-6`, about 19:04 UTC): `f082be6` merged
  into `slice-003-own-merges` (`b1c899d`), `793938615053389c8510bbba1767df3802283f4c`; nothing outside `docs/`
  changed from `f082be6`, so moon took 6 of 7 tasks from its cache; the format check run, all files correct.
  `land-ops1-6` seen run (`slice-003a-format-release` at `f082be6`); `land-ops1-7` given.
- **2026-12-13, the archive with it stops on one file:** `git merge-tree` of `7939386` and `records` (`27cda5b`)
  conflicts on `slices/slice-003a2c/reconciliation.md`, written on both since `b459f08`. Not resolved in the
  candidate: to cl-albo1, its file (cl-ops1 msg 43). The candidate into `main` waits for it.
- **2026-12-13, the archive's trial, again:** `7939386` with `records` at `1b94d41` (cl-albo1 msg 167), clean,
  19:07 UTC. `candidate-ops1-7` given: into `main`, the records with it.
- **2026-12-13, step 5, the candidate into `main` passed** (block `candidate-ops1-7`, about 19:08 UTC): `7939386`
  merged into `main` (`7ae8729`), `55890f5`, then `records` at `1b94d41` archived with it,
  `cd9ebc07fdb27a40718bcbe6bf4643468b30a969`; `packages/` the same as `7939386`'s, so moon took 6 of 7 tasks from
  its cache (825 passed, coverage 100%); the format check run, all files correct. `land-ops1-7` not yet run;
  given with `land-ops1-8`, `init-ops1-1` and `push-ops1-7`.
- **2026-12-13, landed on `main`:** `land-ops1-7`, `slice-003-own-merges` `b1c899d..7939386`; `land-ops1-8`, `main`
  `7ae8729..cd9ebc0`, fast-forwards. slice-003a1 and slice-003a2c are on `main`, with the records at `1b94d41`.
  slice-003 stays `building`, an interim landing; no `slice set`. Pushed (`push-ops1-7`): `main`, `slice-003-own-merges`,
  `slice-003a-format-release` and `slice-003a2-format-release`, each a fast-forward.
- **2026-12-13, the shared store set up** (block `init-ops1-1`, in the candidate worktree at `cd9ebc0`, `main`'s
  head): `dalbo init --store parity --author devalbo` found "what an older dalbo made, with no config: sqlite at
  20261206171733_facts, evolu at 20261206171733_facts", and wrote `dalbo-store.json` (format 1; `sqlite`,
  `evolu`, `parity` the pair; the relay folder named) and an empty `dalbo-store.lock`; no other file's time
  changed, read by cl-ops1 at 19:11 UTC. `slices` read the store after it, as before.
  - **Advice from `slices` not to take:** for slice-003a and slice-003a2, "merged into `<parent>`, set its state to
    landed-on-parent". Both are interim landings, their other subslices not built (003a2a, 003a2b, 003a3,
    003a4): dalbo reads a branch merged as a slice landed. Not run; to cl-albo1 (cl-ops1 msg 44).
- **2026-12-14, interim landing 2 begun:** slice-003a2d at `94b1088dc81488b9f80f47e02208fc072f627e24`, `facts export` and
  `facts import`, on its way to `main`, where devalbo's export of the shared store needs it (cl-vk7 msgs 53 and 54).
  Reviews: cl-rv1's approval holds there (its msg 55); cl-rp1 asked by cl-ops1 msg 52. Its steps on the parent's
  branch are in slice-003a2d's `landing.md`.
- **2026-12-14, reviewed and reconciled,** 00:23 UTC: cl-rp1 approved at `94b1088`, five findings, none holding (its msg
  49); cl-rv1's approval holds; `reviews/interim-landing-2/reconciliation.md`, 6 rows, 1 gap, placed with
  slice-003a2a's plan (cl-ops1 msg 53). cl-rp1 read the head by its hash, so `review-ops1-3` is dropped, not run.
  Into `main` next, after the parent's.
- **2026-12-14, the candidate into `main` waits,** 00:36 UTC: the main checkout holds uncommitted edits to `AGENTS.md`,
  `.claude/commands/dalbo.md` and `docs/requirements.md`; slice-003a2d changes the last too, so `git merge --ff-only`
  there would refuse, and their commit moves `main`. Asked of cl-albo1 (cl-ops1 msg 54). Then `candidate-ops1-10`:
  `d86e797` into `main` with a merge commit, though it could fast-forward today: a fast-forward would take `main`'s own
  commits off its first-parent line, which dalbo reads to tell a released dalbo.
- **An exception to the way up, planned:** `slice-003a-format-release` and `slice-003-own-merges` are passed over, and take
  `main` at their next touch (P20).
- **2026-12-14, `candidate-ops1-10` given,** 00:39 UTC, to run once cl-albo1's `main-docs` has committed its three edits on
  `main` (its msg 199): `d86e797` merged into `main`, then the records at `4c0faa2`; both trials clean, the edits to
  `docs/requirements.md` included. **Estimated 15 s** if moon's cache holds, the packages unchanged; 1 m 30 s if not.
- **2026-12-14, the candidate into `main` passed** (block `candidate-ops1-10`, 00:42 UTC): `944bb20`, `d86e797` merged into
  `main` (`21fdd9f`, after `main-docs`), then the records at `4c0faa2`, `d3a34db03ea7972ddbcee1fde5e2c54ffeadc515`;
  `packages/` the same as `d86e797`'s. `pnpm check`: 16 tasks, 15 from moon's cache, the format check run, all files
  correct. **Estimated 15 s; took 0.1 s.** Given: `land-ops1-12`, `push-ops1-9`, `export-ops1-1`. No `slice set`: an
  interim landing, slice-003a2d stays `landed-on-parent`.
- **2026-12-14, landed on `main`,** by devalbo (block `land-ops1-12`): `git merge --ff-only` in the main checkout,
  `21fdd9f..d3a34db`. slice-003a2d is on `main`, with the records at `4c0faa2`; no `slice set`, an interim landing.
  Pushed (`push-ops1-9`): `main` `3c1ccbd..d3a34db`, `records` `f852be0..5c3326b`, `slice-003a2-format-release`
  `c91c47e..d86e797`, `slice-003a2d-facts-export` `4df8781..94b1088`, each a fast-forward. Told by cl-ops1 msg 56.
- **2026-12-14, interim landing 3 begun,** 05:25 UTC: slice-003a2, the format release, at `slice-003a2-format-release`
  `0c28396a53dd05affe64f6bc72ca0c5c8d3dd8cb` (003a2c, 003a2d, 003a2a), without slice-003a2b, which changes no store and
  lands on `main` after (devalbo, asked which was less extra effort: "ok, let ops1 know about releasing"; cl-albo1 msg
  241). Its steps are in slice-003a2's `landing.md`. The same way up as interim landing 2: `slice-003a-format-release` and
  `slice-003-own-merges` passed over (P20).

- **2026-12-14, the release's commands** (slice-003a2, Done when 6 and Design 6; cl-rp1's finding 1 on interim landing 3, msg 54), by cl-albo1, for devalbo to run from `main` after the land, each `--author devalbo`, read back from `pnpm dalbo slices` between blocks:
  1. **`dalbo facts migrate` on the shared store, its two runs,** as slice-003a2's `landing.md` gives them (cl-ops1's): the first prints the review and its hash, the second `--reviewed <hash>`. Nothing below runs until `slices` reads after it.
  2. **The purpose subslices made by hand, 14 of them, each added and given its owner,** slice-003a1's two first, read from `by-hand.md` and the branches (`git branch -a`, 05:40 UTC): 28 commands. The id is the parent's and the purpose (`<parent>.<purpose>`), so none is guessed. Owners: an implementation cl-vk7's, a verification cl-rv1's, a reconciliation cl-albo1's.
  3. **No `sliceWorkflow`s:** slice-003a2b's, at its landing (msg 244).

  **The count: 30 commands,** the migration's two runs and 28 for the subslices. **Not recorded, and why:** a subslice's branch and base (`by-hand.md` has slice-003a1's, base `a75a22d`), as no command records a start without switching to its branch, which in the main checkout it mustn't; and the states of the ones whose parts are merged (slice-003a1's, 003a2c's and 003a2a's), left as added, a `slice set --state landed-on-parent` each only if devalbo wants them.

  ```sh
  cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
  echo "dalbo: run release-purpose-subslices"
  pnpm dalbo slice add --purpose implementation --parent slice-003a1 --author devalbo
  pnpm dalbo slice assign slice-003a1.implementation --owner cl-vk7 --author devalbo
  pnpm dalbo slice add --purpose verification --parent slice-003a1 --author devalbo
  pnpm dalbo slice assign slice-003a1.verification --owner cl-rv1 --author devalbo
  pnpm dalbo slice add --purpose implementation --parent slice-003a2c --author devalbo
  pnpm dalbo slice assign slice-003a2c.implementation --owner cl-vk7 --author devalbo
  pnpm dalbo slice add --purpose verification --parent slice-003a2c --author devalbo
  pnpm dalbo slice assign slice-003a2c.verification --owner cl-rv1 --author devalbo
  pnpm dalbo slice add --purpose reconciliation --parent slice-003a2c --author devalbo
  pnpm dalbo slice assign slice-003a2c.reconciliation --owner cl-albo1 --author devalbo
  pnpm dalbo slice add --purpose implementation --parent slice-003a2a --author devalbo
  pnpm dalbo slice assign slice-003a2a.implementation --owner cl-vk7 --author devalbo
  pnpm dalbo slice add --purpose verification --parent slice-003a2a --author devalbo
  pnpm dalbo slice assign slice-003a2a.verification --owner cl-rv1 --author devalbo
  pnpm dalbo slice add --purpose reconciliation --parent slice-003a2a --author devalbo
  pnpm dalbo slice assign slice-003a2a.reconciliation --owner cl-albo1 --author devalbo
  pnpm dalbo slice add --purpose implementation --parent slice-003a2b --author devalbo
  pnpm dalbo slice assign slice-003a2b.implementation --owner cl-vk7 --author devalbo
  pnpm dalbo slice add --purpose verification --parent slice-003a2b --author devalbo
  pnpm dalbo slice assign slice-003a2b.verification --owner cl-rv1 --author devalbo
  pnpm dalbo slice add --purpose reconciliation --parent slice-003a2b --author devalbo
  pnpm dalbo slice assign slice-003a2b.reconciliation --owner cl-albo1 --author devalbo
  pnpm dalbo slice add --purpose implementation --parent slice-013a --author devalbo
  pnpm dalbo slice assign slice-013a.implementation --owner cl-vk7 --author devalbo
  pnpm dalbo slice add --purpose verification --parent slice-013a --author devalbo
  pnpm dalbo slice assign slice-013a.verification --owner cl-rv1 --author devalbo
  pnpm dalbo slice add --purpose reconciliation --parent slice-013a --author devalbo
  pnpm dalbo slice assign slice-013a.reconciliation --owner cl-albo1 --author devalbo
  echo "dalbo: end release-purpose-subslices"
  ```
