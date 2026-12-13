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
    file. Merges given to devalbo as `check-ops1-4` and `merge-ops1-1`; not run, overtaken by the
    reconciliation and the crossed approval below.
- **2026-12-12, reconciled and approved, crossed** (planning 3.2 and 3.3; cl-albo1 msg 96): the
  heads to merge moved on from the hand-offs.
  - `slice-003a1.verification` at `b3fcae467b3e419ff767ba25a573f22ff7a425ac` ("verification: made at
    3.3, cl-vk7 review taken in, v10 through exclusive, v20 and v21"), two commits past `1468e57`
    (`516e41a`, 3.2; `b3fcae4`, 3.3); approved by cl-vk7 at `516e41a`, its findings taken in, no
    other look asked (cl-rv1 msg 16).
  - `slice-003a1.implementation` at `6506cd267c8783f4aa5192b1d44ec75735b0161d` ("plan: cl-rv1
    review taken in, the pair exclusive says evolu held, a matched re-run keeps its own plan and
    branch"), three commits past `ec64699` (`fd25d91` and `9c96a56`, 3.2; `6506cd2`, 3.3); approved
    by cl-rv1 at `6506cd2` (its msg 16).
  - Checked by cl-ops1, 22:59 UTC: each branch still one file against `a75a22d`, the head of
    `slice-003a1-own-stores`; both worktrees clean at those heads; the format check over both, exit
    0; a trial merge of the two, no conflict. The order, verification first, holds from the
    hand-offs above. Given as `check-ops1-6` and `merge-ops1-2`, in cl-ops1's worktree.
- **2026-12-12, merged into `slice-003a1-own-stores`, docs only** (planning 3.1), by devalbo
  (block `merge-ops1-2`, after `check-ops1-6`), in cl-ops1's worktree, detached after: the
  verification first, `f1c9fb0d232061854babe9e787a5223466c474ea`; then the implementation, `00a30f12edf45e8f1051b6a5d3afa720d723a629`, the branch's head. The order:
  the verification's hand-off (`1468e57`) and its merge both before the implementation's merge.
  For cl-albo1 to carry into the plan's story; then the State line, D1 to D3 as amendments, and
  cl-vk7's build.
