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
