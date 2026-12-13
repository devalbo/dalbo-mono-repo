# slice-003a1's way to `main`: hand-offs, merges, candidates, landing, archivings

By hand, until its `slice.log.json` ([merging](../../../../guide/processes/merging.md)). Dated
lines, oldest first.

- **2026-12-12, the purpose subslices handed off** ([planning](../../../../guide/processes/planning.md)
  3.1), each one file, from `a75a22d`, the head of `slice-003a1-own-stores`:
  - `slice-003a1.verification` at `1468e57edde69afd3e816887d89de9e75b47ac55` ("verification: from
    the design alone at a75a22d, three questions for devalbo"), committed 21:55:55 UTC, handed off
    by cl-rv1 msg 11 (21:56:08); `verification.md`, 309 lines.
  - `slice-003a1.implementation` at `ec64699a4f40f2f02ae0e3007e28515c0a096ce1` ("plan: the implementation, six steps, savepoint and
    held write chosen"), committed 21:55:59 UTC, handed off by cl-vk7 msg 21 (21:56:04);
    `implementation.md`, 267 lines.
  - **The order, checked by cl-ops1** (devalbo: "Order + mark"): the verification's hand-off commit,
    `1468e57`, came before the implementation was merged; neither is merged yet, and both were
    handed off before either was read (cl-albo1 msg 90). So it holds. The verification is merged
    first.
  - Checked by cl-ops1, 22:09 UTC: each branch changes only its one file against `a75a22d`; the
    format check over both at their heads, clean (exit 0). The reconciliation began before the
    merges, an exception asked of devalbo (3.1, "Allow, and amend 3.1"); the merges change neither
    file. Merges given to devalbo as `check-ops1-4` and `merge-ops1-1`, in cl-ops1's worktree, the
    branch checked out nowhere else.
