# slice-014's way to `main`: hand-offs, reviews, candidates, landing

By hand, until its `slice.log.json` ([merging](../../../../guide/processes/merging.md)). Dated lines, oldest first.

- **2026-12-13, handed off** by cl-albo1, its builder (msg 175, 19:58:09 UTC; too small for a reconciliation,
  so the builder hands off): `slice-014-test-layout` at `37e290091b614f0ed5aec09e3c4cd95102dea3b8`; `pnpm check` passed there (unit 526,
  integration 43, property 4, features 252: 825 passed, 3 expected fail, 149 skipped); risk low. Checked by
  cl-ops1, 19:59 UTC: `main` (`cd9ebc0`) in it; `git merge-tree` into `main` clean; 35 files, none under
  `packages/*/src`; the lockfile adds only workspace links, and the preset's `zod` at 4.6.7, the version
  already in the repo: no dependency new or upgraded. **The head is pinned.**
- **Reviews into `main`** (merging 2: a plan reviewer and a verifier): cl-rv1's sign-off is at `27f30dd`; three
  files changed since (`git diff 27f30dd 37e290091b614f0ed5aec09e3c4cd95102dea3b8`: the preset's include and reporter, its test, the plan), asked
  of cl-rv1 to confirm at the head (cl-ops1 msg 46). No plan review yet: asked of cl-rp1, light (msg 45).
- **The risk, read by each:** cl-albo1, low (its hand-off); cl-rv1, not said; cl-ops1, merger, **low-risk**: no
  code under `src/`; what changes is how the tests are run and counted, and `pnpm check`'s tasks, which the
  candidate runs whole.
- **2026-12-13, cl-rp1's review** (its msg 39, 20:03 UTC): approved at `37e2900`, with findings, none holding the
  landing: 825 tests before and after, each kind counted; coverage from unit tests alone at 100%, nothing lost.
  Riding: an unapproved `v8 ignore` in `src/` to be refused later; the preset's `vitest/config` import not
  declared; the plan's Done when boxes at the closeout. `review-ops1-2` seen run (cl-rp1's worktree at
  `37e2900`). Waiting on cl-rv1's (msg 46).
