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
- **2026-12-13, the slice handed off** (cl-vk7 msg 30, 05:28:45 UTC): `slice-003a1-own-stores` at
  `931025215433e205c441ced438ae2d4608de8214`, to land on `slice-003a-format-release` (`3833877`);
  `pnpm check` passed there by cl-vk7 (dalbo 569 passed, 1 expected fail, 130 skipped, coverage
  100%; brands 55 passed); risk medium. Every store's write all or none, the features run once per
  store, a `slice start` run again finishes what's missing.
  - **Reviewed:** none required into a parent's branch; signed off by cl-rv1 at `4008083`, round 3,
    no findings open, and the three commits since change only the plan
    (`reviews/sign-off/by-cl-rv1.md`; cl-rv1 msg 20).
  - **Checked by cl-ops1,** 05:41 UTC, by reading git: the branch's head is the one named, the
    parent's head is in it, a trial merge finds no conflict, 62 files changed since `a75a22d`.
  - **The branch hasn't slice-002's `FORCE_COLOR` fix** (`037b992`, on `main`, not in
    `slice-003a-format-release`), so `pnpm check` on a terminal fails there whatever the code: moon
    sets `FORCE_COLOR` for its tasks itself. Tried by cl-ops1 in its own worktree at `00a30f1`, the
    same test helper, on a pseudo-terminal: plain, 6 tests failed on Node's warning; with
    `NO_COLOR=1`, all passed (390, 1 expected fail, 23 skipped). So the candidate's check runs with
    `NO_COLOR=1`, and the fix comes with the next merge of `main` into the slice-003 branches.
  - The candidate given to devalbo at 05:42 UTC as `candidate-ops1-3`.
- **2026-12-13, the candidate passed** (block `candidate-ops1-3`, run by devalbo, 05:44 UTC):
  `ac08867de722042c396d9a25c087e8f6c81f3b27`, the hand-off's head merged on
  `slice-003a-format-release` at `3833877`, no conflict. `NO_COLOR=1 pnpm check`: 7 tasks, 3
  cached, all passed; dalbo 569 passed, 1 expected fail, 130 skipped, coverage 100% (1,399 lines);
  brands 55 passed (cached); format, 235 files. The same counts as the hand-off's. The land given at
  06:01 UTC as `land-ops1-3`.
- **2026-12-13, landed on `slice-003a-format-release`,** by devalbo (block `land-ops1-3`), a
  fast-forward, `3833877..ac08867`; then `slice set` (block `set-ops1-1`, fact `yf0zxvGZ`, to
  SQLite and Evolu): slice-003a1 is `landed-on-parent`, its note "landed on
  slice-003a-format-release at ac08867, signed off by cl-rv1 at 4008083". Read back by cl-ops1 at
  06:07 UTC.
