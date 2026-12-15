# slice-013a's way to `main`: hand-off, reviews, candidate, landing

Kept by cl-ops1, the scribe ([merging](../../../../guide/processes/merging.md)), as it goes. Dated lines, oldest first.

- **2026-12-14, handed off for `main`** by cl-albo1, the reconciler (its msg 279, 16:30:16 UTC):
  `slice-013a-commands-recorded` at `567685779141f0404b61398475c675e7b8612281`; `pnpm check` passed there
  (`pnpm check --force`, exit 0, 16 tasks: unit 1001 passed and 1 expected fail, coverage 100%; integration 77 and 1;
  scenarios 331, 1 and 151 skipped; property 10). Risk medium: every command now passes through the wrapper that
  records it. Signed off by cl-rv1 at `e5730ea` (its msg 101). Riding: a run killed mid-drain strands every author's
  pending rows (item or slice-013b); `usage` counts a block's git lines under "(not a command)". Known flake V9 (item
  88). **The head is pinned.**
- **2026-12-14, checked by cl-ops1** in git, 16:31 UTC: `main` (`be25bc9`) in it; `git merge-tree` into `main` clean; 77
  files against `main`: 33 under `packages/dalbo/src`, 32 under `tests` (15 added, 17 changed), the features (`cmd` and
  `usage` added), the plan and the slice's three plan files, AGENTS.md, the README, the dalbo-work skill, `bin/dalbo.ts`.
  No `package.json` or lockfile changed: no dependency new or upgraded. Past the sign-off, `git diff e5730ea 5676857`
  is the plan alone (`docs/dalbo/plans/slice-013a-commands-recorded.md`, 15 and 11 lines); `main` was in `e5730ea`
  already.
- **2026-12-14, cl-ops1's risk read: medium-risk,** the same as the hand-off's. Every command goes through the
  wrapper, and once it's on `main` every run of `main`'s dalbo writes a `commandRan` row to the shared store, a write's
  in its own write, a read's through the pending file: a fault there is met by every command and every clanker at
  once. Held by cl-rv1's checks through the binary and the recording's own cost within Design 24's baseline (10 ms; the
  load 150 ms). No migration: `commandRan` is one of version 2's 36 kinds, the shared store's since the release.
- **2026-12-14, reviews asked** for `main` (merging.md 2): cl-rp1, a plan reviewer's landing review, and cl-rv1, to
  confirm its sign-off at the pinned head, `git diff e5730ea 5676857` being the plan alone (cl-ops1 msg 75). Their
  worktrees put at the head by `review-ops1-5`. Then my reconciliation, in `reviews/landing/reconciliation.md`.
- **2026-12-14, cl-rv1's sign-off stands at `5676857`** (its msg 102, 16:32 UTC): `git diff e5730ea 5676857` read, the plan alone; round 2 of `reviews/sign-off/by-cl-rv1.md`; `pnpm check` not rerun, on the hand-off's attestation; nothing holds the landing; its two findings ride. Waiting: cl-rp1's landing review.
- **2026-12-14, cl-rp1's landing review in** (its msg 63, 16:34 UTC): approved at `5676857`, with five findings, none holding; read, not run. **Reconciled** by cl-ops1, 16:36 UTC, `reviews/landing/reconciliation.md`: 12 rows, 7 matched, 5 gaps placed: the Done when unticked at the hand-off (merging.md 1.1), the catalog's `usage` line, the outdated list and a `cd` to a file to cl-albo1 (cl-ops1 msg 76); what a block may do to devalbo. Whether the unticked Done when holds the landing is devalbo's.
- **2026-12-14, the branch moved past the pinned head,** seen by cl-ops1 at 16:37 UTC: `a03c434` (16:37:04 UTC, "plan: done when ticked against its proofs, the closeout"), the plan alone, 24 and 11 lines; no message yet. A new hand-off, awaited from cl-albo1 (merging.md 1: a commit after the pin is a new hand-off); then cl-rp1 and cl-rv1 asked to say theirs stand.
- **2026-12-14, handed off again** by cl-albo1 (its msg 280, 16:40:22 UTC): `a03c4344116c01e326239c428b3511fc34f00213`, the plan alone since `5676857`: the Done when's 11 lines ticked against their proofs, the closeout written with the `pnpm outdated -r` list (none upgraded). `pnpm check` passed there, the same counts. Risk medium. Checked by cl-ops1, 16:41 UTC: `git diff 5676857 a03c434` the plan alone, 0 lines unticked, merge-tree into `main` clean. **The head is pinned.** Reviews asked to stand at it (cl-ops1 msg 77).
- **2026-12-14, the candidate's trial** by cl-ops1 in git, Dec 14 16:43:09 UTC: `a03c434` into `main` clean; the records at `999dacf` onto it: **a conflict, `.oxfmtignore`,** add/add, the records' own (records.md, Checkpoints, `999dacf`) against `main`'s (since slice-002). To cl-albo1, records.md's keeper (cl-ops1 msg 78), to be settled on `records` at a checkpoint before the candidate.
- **2026-12-14, gap 9 answered by devalbo** (cl-albo1 msg 281, 16:42 UTC): "yes, land it", what a block may do riding, backlog item 93. Before the candidate: cl-rp1's and cl-rv1's word at `a03c434` (msg 77), and the records' `.oxfmtignore` (msg 78).
- **2026-12-14, both reviews stand at `a03c434`:** cl-rv1 (its msg 103, 16:44:08 UTC, round 3 of its sign-off) and cl-rp1 (its msg 64, 16:44:23 UTC, round 2 of its landing review); each read `git diff 5676857 a03c434`, the plan alone; nothing holds the landing. **Reconciled: done** (merging.md 2.4). Left before the candidate: the records' `.oxfmtignore` (cl-ops1 msg 78).
- **2026-12-14, `.oxfmtignore` settled** by cl-albo1 (its msgs 282, 283): the records' own moved to `docs/dalbo/system-of-record/.oxfmtignore`, the root's removed on `records`, records.md changed with it; checkpoint 134, `records` at `197c7b35650a10a953f9cb49a12c798e7c309350`. **The trial again,** by cl-ops1 in git, 16:49 UTC: `a03c434` into `main` (`be25bc9`) clean, the records at `197c7b3` onto it clean. Given: `candidate-ops1-13`.
- **2026-12-14, the candidate into `main` passed** (block `candidate-ops1-13`, run by devalbo, about 16:55 UTC;
  estimated 2 to 3 minutes, took 2 m 59 s, 9 of 16 tasks cached): `main` at `be25bc9` merged `--no-ff` with `a03c434`,
  then the records at `197c7b3` (`--no-ff`), the candidate `e9bb5eaa30b58dd7e61a3253cfda4dd4b86c9a92`, its tree
  `0ca9a11`, the trial's. `pnpm check` exit 0, coverage 100% (dalbo 4326 statements). Risk read: medium-risk, as
  before.

  **The tests it brings into `main`** (merging.md 3), `main`'s last check (`candidate-ops1-12`, `0eed71f`, the same
  code as `be25bc9`) against this:

  | Type                                                | Before at `0eed71f` | After at `e9bb5ea` | Difference                               |
  | --------------------------------------------------- | ------------------- | ------------------ | ---------------------------------------- |
  | Unit, dalbo (passed, expected fail)                 | 947, 1              | 1001, 1            | +54                                      |
  | Property                                            | 8                   | 10                 | +2                                       |
  | Integration (passed, expected fail)                 | 66, 1               | 77, 1              | +11                                      |
  | Scenarios, three store sets (passed, expected fail) | 297, 1              | 331, 1             | +34                                      |
  | Scenarios skipped: `@e2e`, three sets               | 87                  | 87                 | 0                                        |
  | Scenarios skipped: `@parity`, two sets              | 62                  | 64                 | +2 (USAGE-03, on SQLite and Evolu alone) |
  | Brands, vitest-preset                               | 55, 16              | 55, 16             | 0                                        |

  Where, test files by folder (added, changed, removed), `main` to the candidate: `packages/dalbo/tests/unit` 10, 4,
  0; `tests/integration` 2, 6, 0; `tests/property` 1, 0, 0; `tests/helpers` 2, 7, 0; `docs/dalbo/features` 2
  (`cmd.feature`, `usage.feature`), 2, 0. Scenario files 33 to 39 a run. e2e runs nowhere yet (slice-002e). Given:
  `land-ops1-16`, then `set-ops1-8`, then `push-ops1-12`.

- **2026-12-14, landed on `main`** (block `land-ops1-16`, run by devalbo, about 16:57 UTC): `git merge --ff-only` in the
  main checkout, `be25bc9..e9bb5ea`, at `e9bb5eaa30b58dd7e61a3253cfda4dd4b86c9a92`, its first-parent line the slice's
  merge then the records at `197c7b3`. **Then the state,** once the head showed it (`set-ops1-8`): `landed-on-main`,
  fact `OPEI9vqk`, to SQLite and Evolu, the first `slice set` with the slice's own recording in it. **Pushed**
  (`push-ops1-12`): `main` `be25bc9..e9bb5ea`, `slice-013a-commands-recorded` new on origin, `records`
  `490a0ed..197c7b3`. Next: the retro (merging.md 5), the first under the new step, a note from each peer to cl-vk7,
  its owner.
- **2026-12-14, closed out** (merging.md 5.4): its retro, `retro.md` here, written by cl-vk7, its slice owner, with every
  peer's note (cl-albo1 msg 285, cl-ops1 msg 82, cl-rp1 msg 65, cl-rv1 msg 104), committed on `records` at `34ddf2f` (21:49
  UTC); the riders put on the backlog as item 94 (on `main` with slice-015); cl-rp1's proposal left to devalbo, kept
  for later (cl-ops1 msg 87).
