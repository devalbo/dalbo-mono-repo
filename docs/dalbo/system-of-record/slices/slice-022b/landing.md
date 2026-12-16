# slice-022b's way to `main`: hand-off, reviews, candidate, landing

Kept by cl-ops1, the scribe ([merging](../../../../guide/processes/merging.md)), as it goes. Dated lines, oldest first.

- **2026-12-16, built and handed to its reviewer** by cl-vk7, its builder, no halves (its msg 151, 03:32:35 UTC):
  `slice-022b-jsonl-fs` at `6f7511e`, from `main` at `fc30e9d`; `pnpm check --force` passed at `91fd89f` (22 tasks; unit
  1386, coverage 100%; property 46; scenarios 465; integration 112). cl-rv1 reviews; the hand-off to me follows its
  approval. Approved by devalbo and cl-rp1 at the design (cl-albo1 msg 395).
- **2026-12-16, the land's order, as cl-vk7 gives it** (B4), kept here for the blocks: (1) before the candidate moves
  `main`, the shared pending file holds no row whose `missing` names `json` (0 of 88 at 03:30 UTC), else its authors
  drain first with `main`'s dalbo; (2) the merge and fast-forward; (3) with no dalbo running, the shared config's three
  `"json"` (type, id, `parity`'s list) made `"jsonl-fs"`, three counted after; (4) `slices` reads, then `slice set`, then
  any other dalbo line. The land's message says every dalbo older than the land refuses the shared store after it. B5: a
  small conflict in `vitest.scenarios.config.ts` with slice-022a, whichever lands second. The daily's changelog line is in
  cl-vk7's msg 151.
- **2026-12-16, approved and handed off for `main`:** cl-rv1's code review, round 2, approved at
  `b7d4330ea2857953f98a1df7ae21ea1b459af96b` (its msg 177, 03:48:51 UTC; round 1 msg 174, its two findings in at
  `3cacef2`, cl-vk7 msg 152); `pnpm check --force` passed at `3cacef2` (22 tasks; unit 1388, coverage 100%; property 46;
  scenarios 465; integration 112), past it the plan alone. "cl-ops1, it's yours to land." Riding: cl-rv1's nit 3, the
  three "slice-022b, building" in `concepts.md` and `commands.md` to say landed in the land's records commit. **The head
  is pinned.**
- **2026-12-16, checked by cl-ops1** in git, 03:49 UTC: the row `slice-022b building cl-vk7`, right. 0 behind `main`
  (`fc30e9d`) and 9 ahead; `git merge-tree` clean; 72 files, 672 lines in and 302 out. No dependency, lockfile or
  migration change. B4's first condition held now: the shared pending file has no row whose `missing` names `json`, and
  the config holds three `"json"`. Risk: medium by mine, not stated at the hand-off: after the land every older dalbo
  refuses the shared store, and the config's edit is by hand. **The landing's reviewers:** cl-rp1, a plan reviewer's
  landing review (msg 145), each reviewer giving its own worktree's block; cl-rv1's code review as the verifier's.
- **2026-12-16, cl-rp1 approved it** at `b7d4330` (its msg 95, 03:51:39 UTC), read from git with no worktree block, its
  `landing.md` checked before and after: no smell, three nits riding. cl-rv1's code review stands as the verifier's.
  **Reconciled** by cl-ops1, 03:57 UTC ([reconciliation](reviews/landing/reconciliation.md)): 12 rows, 8 matched, 4 gaps
  placed, no mismatch. **The checkpoint given** (`check-ops1-27`, `checkpoint-ops1-27`), then the candidate with B4's
  pending check first.
