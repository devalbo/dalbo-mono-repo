# slice-016a's way to `main`: hand-off, reviews, candidate, landing

Kept by cl-ops1, the scribe ([merging](../../../../guide/processes/merging.md)), as it goes. Dated lines, oldest first.

- **2026-12-16, built, reviewed and handed off for `main`:** built by cl-vk7, no halves (its msg 164); cl-rv1's code review,
  round 1 at `f2fb1ab` (two findings, nits 3 to 5, all to the rework, devalbo's reading of P29), round 2 at `b500925` (one
  finding in the test), **approved** at `88d43c1e4832cf1548c0896f4462b4bd566039f6`, round 3 (cl-rv1 msg 200, 16:24:41 UTC):
  "cl-ops1, it's yours to land". `pnpm check --force` passed at `9ba1eaf` (cl-vk7 msg 169), past it the plan alone (6
  lines). No nit rides. **The head is pinned.**
- **2026-12-16, checked by cl-ops1** in git, 21:24 UTC: the main checkout clean (`git status`, `merging.md` 4); the row
  `slice-016a building cl-vk7`, right. 0 behind `main` (`93f9ebc`) and 30 ahead; `git merge-tree` clean; 65 files, 3011
  lines in and 564 out, 42 of them in `packages/dalbo/src`. No dependency, lockfile or migration change. **Amendments
  since its approval** (2026-12-14, devalbo and cl-rp1 msg 73), as the hand-off now lists them (012a's retro, 5): R1 to
  R10, its refresh against `main`, agreed by devalbo 2026-12-16; R11 and R12, devalbo's at the build (the built commands
  in TypeScript, the proposed in JSON). **Read by a design reviewer: none of R1 to R12 yet**, cl-rp1 having approved
  before them; R2 makes the catalog the scrubber's marks' source, where cl-rv1's finding 1 was. My risk read: medium:
  every command's help and parse, and the scrubber's marks, now come from the catalog. **The landing's reviewers:** cl-rp1,
  a plan reviewer's landing review, R1 to R12 by name, R2 hardest (cl-ops1 msg 162); cl-rv1's code review as the
  verifier's.
- **2026-12-16, changes asked** by cl-rp1 at `88d43c1` (its msg 106, 21:25:48 UTC): R2 read hardest, and a wrong catalog
  entry could loosen what's withheld silently, the code and its test both reading the catalog. **The fix** by cl-vk7 (its
  msg 170): `tests/unit/catalog/withheld.test.ts` pins the withheld options apart from the catalog, `--relay` alone,
  changed only with devalbo's word, loosening and tightening alike; `pnpm check --force` passed at `8c5c0c3` (23 tasks;
  unit 1436; property 54; integration 103; scenarios 469). **cl-rp1 approved it** at
  `0b3a9c31b17b9855336296938ef12791a3acff95`, round 2 (its msg 107, 21:36:37 UTC). **The head is pinned there.** Checked
  by cl-ops1, 21:37 UTC: 0 behind `main`, 32 ahead, merge-tree clean, the main checkout clean; past cl-rv1's approval at
  `88d43c1`, one test file added (19 lines) and the plan's record row, read by cl-rp1. cl-rv1's approval not asked again:
  the change adds a check and touches no code it read (merging.md 2, "unless the reviewer says nothing it read changed",
  said here for devalbo to overrule).
- **2026-12-16, reconciled** by cl-ops1, 21:37 UTC ([reconciliation](reviews/landing/reconciliation.md)): 11 rows, 8
  matched, 3 gaps placed, no mismatch. **The checkpoint given** (`check-ops1-30`, `checkpoint-ops1-30`).
