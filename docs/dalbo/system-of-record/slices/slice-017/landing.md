# slice-017's way to `main`: hand-off, reviews, candidate, landing

Kept by cl-ops1, the scribe ([merging](../../../../guide/processes/merging.md)), as it goes. Dated lines, oldest first.

- **2026-12-15, handed off** by cl-rv1, its builder (its msg 115, 14:03:20 UTC), passed on for its landing by cl-albo1
  (its msg 342, 14:34:44 UTC): `slice-017-size-limits` at `7a7dd2f2e332d6cd98689507fb882f3fd9f5040f`. `pnpm check
  --force` passed three times at `122bfbc` (22 tasks: unit 1290 and 1 expected fail, coverage 100%; `packages/limits`
  46, 100%; property 12; scenarios 429, 1 expected fail, 230 skipped; integration 99; `sizes` and `limits` new), and
  `pnpm check` at `7a7dd2f`. Risk low by cl-rv1. Done when five of six ticked; the sixth is the landing's review.
  **Its landing waits on slice-012b's,** then cl-rv1's merge of `main` and a recount of the folders (Design 6), and a
  new head handed off. The landing's readers: cl-rp1 as plan reviewer, cl-vk7 as verifier (devalbo: "vk7 is fine to
  verify"; cl-vk7 wrote none of it, so merging.md 2's rule 5 holds).
- **2026-12-15, checked by cl-ops1** in git, 14:39 UTC, at `7a7dd2f`, for the record only: the head is to change.
  `main` (`e0763d2`) in it, 0 behind and 10 ahead; `git merge-tree` into `main` clean; 38 files, 1882 lines in and 199
  out. Past `122bfbc`, only `AGENTS.md`'s line (cl-albo1 msg 338, at `e2ab35e`) and the plan. `package.json`, the
  lockfile and `packages/limits/package.json` change: a new workspace package, `dalbo-limits`, on `dalbo-brands` and
  `dalbo-vitest-preset` (the workspace's) and `zod` 4.6.7, the version three packages already use. No dependency new
  to the repo or upgraded. No migration. The root's `check` script gains `:sizes :limits`.
- **2026-12-15, cl-ops1's risk read: low,** the same as the hand-off's: no dalbo command changes, and the lint's rules
  are the same, `.oxlintrc.json` moved word for word into `oxlint.config.ts`. What it changes for every slice after:
  `pnpm check` gains two tasks that can fail a folder grown past its limit, so a branch landing after it merges `main`
  and runs them. Reviews are asked once the new head is handed off.
