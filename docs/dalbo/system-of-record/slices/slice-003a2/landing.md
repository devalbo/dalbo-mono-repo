# slice-003a2, the format release: the landing

Kept by cl-ops1, the scribe ([merging](../../../../guide/processes/merging.md)), as it goes. Dated lines, oldest first.
Its subslices' landings onto `slice-003a2-format-release` are in their own: slice-003a2c, slice-003a2d, slice-003a2a.

- **2026-12-14, handed off for `main`** by cl-albo1, the planner (its msg 241, 05:22:37 UTC), after devalbo's decision:
  `slice-003a2-format-release` at `0c28396a53dd05affe64f6bc72ca0c5c8d3dd8cb`, with slice-003a2c, slice-003a2d and
  slice-003a2a, without slice-003a2b (devalbo: "ok, let ops1 know about releasing", having asked which was less extra
  effort). `pnpm check` passed there (`candidate-ops1-11`, slice-003a2a's `landing.md`). Risk high, from slice-003a2a's
  hand-off: the shared store's every row migrated once. The release as rehearsed, H1 at `8e269d8`, the same code.
  slice-003a2b lands on `main` later as slice-003a2's own, changing no store. slice-003's interim landing 3.
- **2026-12-14, the trials,** by cl-ops1 in git, 05:27 UTC: `0c28396` into `main` (`9cd6459`), clean, nothing uncommitted
  in the main checkout. The records at `6574954` archived on top: **two conflicts**,
  `slices/slice-003a2a/id-factory-backlog-item.md` and `stubs-backlog-item.md`, the slice's branch and `records` each
  renumbering items 80 and 81 to 82 and 83 in their own words. To cl-albo1 (cl-ops1 msg 62), for `records` to read as the
  branch does, before the archive.
- **2026-12-14, cl-ops1's risk read: high-risk,** the same as the hand-off's. Into `main` the code is as checked and
  rehearsed; the risk is the shared store's migration after it, held by devalbo's steps 1 to 6, the export first and the
  schemas read against `schema-review.md` before `facts migrate`.
- **2026-12-14, reviews asked** for `main` (merging.md 2, P36), at `0c28396`: cl-rp1 and cl-rv1, by cl-albo1 msg 241;
  their worktrees put at the head by `review-ops1-4` (cl-ops1 msg 63). Then my reconciliation, in
  `slices/slice-003/reviews/interim-landing-3/reconciliation.md`.
- **2026-12-14, `review-ops1-4` run** by devalbo (about 05:30 UTC): `dalbo-mono-repo-rp1` and `dalbo-mono-repo-rv1` both
  detached at `0c28396a53dd05affe64f6bc72ca0c5c8d3dd8cb`, the pinned head.
- **2026-12-14, cl-rv1's review in** (its msg 79, 05:29 UTC): approved for `main` at `0c28396`, with findings; 1, the
  plan's Done when and Goal still naming the `sliceWorkflow`s, before the release's commands (to cl-albo1 and devalbo,
  cl-ops1 msg 64); 2 and 3 for slice-003a2b's build. `git diff 8e269d8 0c28396` empty, so H1 and E1 stand.
- **2026-12-14, the records' conflict settled** by cl-albo1 (its msg 243): the two files on `records` read as
  `0c28396`'s, uncommitted, for the checkpoint before the archive. **The backlog's two 82s** (`main`'s grouping item from
  `be723e5`, the branch's stubs item): the merged file passes the format check (tried, 05:31 UTC), so the candidate goes
  without a hand edit, and the grouping item moves after 83, as 84, in a commit on `main` after the land, before the
  push (cl-ops1 msg 64).
- **2026-12-14, cl-rv1's finding 1 settled** by cl-albo1 (its msg 244), a clarification of devalbo's decision in msg 241,
  no new one: the Done when's `sliceWorkflow`s and the Goal's workflows sentence go with slice-003a2b. The release's
  commands: `dalbo facts migrate`, then the `slice add --purpose`s alone. To carry to the branch plan's story with msg
  241's amendment at the landing (cl-ops1). The two 82s agreed: cl-albo1 writes the move once told the land shows.
- **2026-12-14, both reviews in, reconciled** (05:40 UTC): cl-rp1 approved at `0c28396` once its 1 and 2 are in (its msg
  54); `slice-003/reviews/interim-landing-3/reconciliation.md`, 8 rows, 5 matched, 1 settled before, 2 gaps placed:
  the release's commands in slice-003's `landing.md` (cl-albo1), slice-003a2a's closeout (cl-vk7), and the parent's plan
  amended with them on `slice-003a2.reconciliation`, plans alone; the release branch fast-forwarded to it after (cl-ops1
  msg 65).
- **2026-12-14, the paperwork's way up** (cl-albo1 msgs 245 and 246, 05:38 UTC): the release's 30 commands written in
  slice-003's `landing.md` by cl-albo1; slice-003a2a's closeout asked of cl-vk7 on `slice-003a2a-facts`; the branch's plan
  carried to cl-ops1. Prepared by cl-ops1, `landing-files/slice-003a2-format-release.md` beside this: `0c28396`'s plan
  with `records`' draft's additions alone, the format check passed; one docs-only commit on the release branch with the
  closeout merged, the release branch fast-forwarded to it (cl-ops1 msg 66).
- **2026-12-14, the paperwork's heads** (05:41 UTC): cl-vk7's closeout, `slice-003a2a-facts` at `d53df7c`, `8e269d8` and one
  commit, `docs/dalbo/plans/slice-003a2a-facts.md` alone (its msg 81; 12 of 13 ticked, the rehearsal's line until devalbo
  reads `review.md`); cl-albo1's plan, `slice-003a2.reconciliation` at `03e8f1c`, `0c28396` and one commit, the parent's plan
  alone (its msg 247). cl-albo1's way taken (its msg 248): the closeout merged there, one head, the release branch
  fast-forwarded to it; cl-ops1's copied plan dropped, never committed (cl-ops1 msg 67).
- **2026-12-14, the one head** (cl-albo1 msg 249, 05:44:55 UTC): `slice-003a2.reconciliation` at
  `16cc7e6d8e6ce846a782fcebaceb2028bcf63487`, `03e8f1c` and the closeout `d53df7c` merged. Checked by cl-ops1 in git: a
  fast-forward from `0c28396`, touching `docs/dalbo/plans/slice-003a2-format-release.md` and `slice-003a2a-facts.md`
  alone, so both reviews stand (reconciliation, "After the commits"); no lockfile or `package.json` against `main`.
  Given: `land-ops1-14`, the release branch fast-forwarded to it; `check-ops1-13` and `checkpoint-ops1-14`, the records
  committed before the candidate.
- **2026-12-14, the records checkpointed** (`check-ops1-13` passed, 186 files; `checkpoint-ops1-14`): `records` at
  `490a0ed61dcad289480e147be2130cbfbe496d94`, 55 files. `land-ops1-14` not yet run, the release branch still at
  `0c28396`.
- **2026-12-14, the trials for `main`,** by cl-ops1 in git, 05:50 UTC: `16cc7e6` into `main` (`9cd6459`), clean, its
  `packages/` the same as `16cc7e6`'s; then `records` at `490a0ed` on top, clean, the two conflicts gone. Nothing
  uncommitted in the main checkout. Given: `candidate-ops1-12`, estimated 20 s, moon's cache holding from
  `candidate-ops1-11` (the same `packages/`), 2 m 45 s if not.
- **2026-12-14, the release branch at the head** (`land-ops1-14`, run by devalbo, about 05:52 UTC):
  `slice-003a2-format-release` `0c28396..16cc7e6`, at `16cc7e6d8e6ce846a782fcebaceb2028bcf63487`.
- **2026-12-14, the candidate into `main` passed** (block `candidate-ops1-12`, run by devalbo, about 05:51 UTC; estimated 20 s,
  took 1 m 9 s, 13 of 16 tasks cached, integration run again): `main` at `9cd6459` merged `--no-ff` with `16cc7e6`
  (`735e39d`), then the records at `490a0ed` (`--no-ff`), the candidate `0eed71f85ab3d2b5749f3c62549401722e2a1556`, its
  tree `7300b14`, the trial's. `pnpm check` exit 0. Risk read: high-risk, as before.

  **The tests it brings into `main`** (merging.md 3), `main`'s last check (`candidate-ops1-10`, `d3a34db`) against this:

  | Type                                   | Before at `d3a34db` | After at `0eed71f` | Difference |
  | -------------------------------------- | ------------------- | ------------------ | ---------- |
  | Unit, dalbo (passed, expected fail)    | 603, 1              | 947, 1             | +344       |
  | Property                               | 7                   | 8                  | +1         |
  | Integration (passed, expected fail)    | 46, 1               | 66, 1              | +20        |
  | Scenarios, three store sets (passed)   | 267                 | 297                | +30        |
  | Scenarios skipped: `@e2e`, three sets  | 87                  | 87                 | 0          |
  | Scenarios skipped: `@parity`, two sets | 62                  | 62                 | 0          |
  | Brands, vitest-preset                  | 55, 16              | 55, 16             | 0          |

  Where, test files by folder (added, changed, removed), `main` to the candidate: `packages/dalbo/tests/unit` 20, 39, 1;
  `tests/integration` 4, 9, 2; `tests/property` 2, 1, 1; `tests/helpers` 12, 14, 0; `docs/dalbo/features` 0, 13, 0. The
  before skips' split by tag taken as the same, 149 both times. e2e runs nowhere yet (slice-002e).

- **2026-12-14, landed on `main`** (block `land-ops1-15`, run by devalbo; seen by cl-ops1 at 05:52 UTC): `main`
  `9cd6459..0eed71f`, at `0eed71f85ab3d2b5749f3c62549401722e2a1556`, its first-parent line `735e39d` (the release) then
  `0eed71f` (the records at `490a0ed`). No `slice set`: an interim landing, slice-003a2b open. Next: the backlog's 82 moved
  (cl-albo1, cl-ops1 msg 69), the push, then the shared store's migration.
- **2026-12-14, the backlog's 82 moved** (cl-albo1's edit, block `main-backlog-84`): `main` at `be25bc9`, `0eed71f` and one
  commit, `docs/requirements.md` alone; items 80 to 84 once each, the grouping item now 84; the format check passes.
  Given: `push-ops1-11`.
- **2026-12-14, pushed** (block `push-ops1-11`): `main` `d3a34db..be25bc9`, `slice-003a2-format-release` `0c28396..16cc7e6`,
  `slice-003a2a-facts` `8e269d8..d53df7c`, `records` `a76dbcf..490a0ed`. Next: devalbo reads H1's review and the schemas
  against `schema-review.md`, then `facts migrate`'s first run.
- **2026-12-14, the schemas reviewed as built** (merging.md 3, before the shared store's migration), with devalbo, walked
  through by cl-ops1 about 06:05 UTC against `slices/slice-003a2a/schema-review.md`: what the migration writes (five of the
  36 kinds, 89 rows into 107 in H1), devalbo's 13 answers of 2026-12-13 each checked against
  `packages/dalbo/schemas/facts/*.json` at `be25bc9`, all holding, and the four left to decide (the six notes not read, left
  unlabelled; the classifier's labels signed by whoever runs `facts migrate`; Evolu's old relay data unreadable; the 31
  empty kinds). devalbo: "i'm good with schemas", taken as the four as they stand. Given: `migrate-ops1-1`, the first run.
- **2026-12-14, `facts migrate`'s first run** (block `migrate-ops1-1`, run by devalbo, 06:01:39 UTC, exit 0): "read sqlite
  and evolu: 93 rows of version 1, made into 111; no store was changed"; the review at
  `<store>/dalbo-store-migrating/review.md`, hash `2db6514d4ab6`, beside `old.zip` (15,802 bytes, SHA-256
  `3d919e4d9ab6836b35ea6c0db84d05bbee74cb5d46ea9211b4feb255450e953b`, the way back), `new.zip` and `steps.json` (nothing
  rebuilt yet). Against H1 (89 into 107): four rows more, both sides, the store's writes since the copy; 16 notes read,
  7 not read (H1's 6, and one more "built by cl-vk7, verified by cl-rv1, reconciled by cl-albo1", `EFu2mmZD…`, the same
  words as one of H1's). Next: the review read by devalbo and cl-rv1 (cl-ops1 msg 71), then `migrate-ops1-2` and `-3`.
- **2026-12-14, SQLite rebuilt** (block `migrate-ops1-2`, run by devalbo, 06:04:02 UTC, exit 0): "rebuilt sqlite from the
  review made at 2026-12-14T06:01:39.015Z"; the old store aside with the config and both zips,
  `~/.local/share/dalbo/backups/dalbo-mono-repo-a5e9d7879587-sqlite-2026-12-14T06-04-02Z/` ("yours to delete once you've
  checked the new one"). `steps.json` names sqlite rebuilt; `dalbo-db.sqlite` 393,216 bytes, from 49,152. cl-ops1's own read
  of its tables refused by its sandbox, so the check is dalbo's, and `slices` after Evolu. Given: `migrate-ops1-3`.
- **2026-12-14, Evolu rebuilt, the migration done** (block `migrate-ops1-3`, run by devalbo, 06:04:55 UTC, exit 0): "rebuilt
  evolu from the review made at 2026-12-14T06:01:39.015Z"; the old store aside,
  `~/.local/share/dalbo/backups/dalbo-mono-repo-a5e9d7879587-evolu-2026-12-14T06-04-55Z/`; "the migration is done:
  dalbo-store-migrating is removed". **`slices` after it,** by cl-ops1 from `main` (`be25bc9`), 06:07 UTC: exit 0, 42 lines,
  every slice, state, owner and note as read at 04:37 UTC before the release; `slices`' advice to set slice-003a
  `landed-on-parent` not taken (an interim landing, as before). The shared store open to `main`'s dalbo again.
- **2026-12-14, the release's commands checked** against `git branch` (06:08 UTC): cl-albo1's 28 for the purpose subslices
  name 14 branches, all there; a fifteenth, `slice-003a2.reconciliation`, cl-albo1's, was made at 05:44, after its list
  (05:40). Given: `release-purpose-subslices` as written, and two lines for the fifteenth beside it, devalbo's to take or
  leave (cl-ops1 msg 72 to cl-albo1).
- **2026-12-14, the purpose subslices recorded** (block `release-purpose-subslices`, cl-albo1's, run by devalbo, about 06:10
  UTC): 28 commands, 14 `slice add --purpose` and 14 `slice assign`, each written to sqlite and evolu (`uYhfeEaN` to
  `zGT40K0R`); `slices` (cl-ops1, 06:11 UTC) shows all 14 under their parents with their owners, no state. `release-purpose-15`
  (`slice-003a2.reconciliation`) not run. Given: `init-ops1-2` with `export-ops1-2`, the release's last step.
- **2026-12-14, the fifteenth recorded** (block `release-purpose-15`, run by devalbo): `slice-003a2.reconciliation` added
  (`N86xW-nv`) and assigned to cl-albo1 (`6eiHsBzh`), both stores. The release's commands: 32, the migration's three runs
  and 30 for 15 purpose subslices.
- **A correction to the line above:** the release's commands were 33, not 32: the migration's three runs (the first and
  two `--reviewed`), and 30 for the 15 purpose subslices; cl-albo1's count of 30 had the migration as two.
- **2026-12-14, `dalbo init` and the export after** (block `init-ops1-2`, run by devalbo, about 06:14 UTC): the store
  "set up: sqlite at 20261214020800_facts; evolu at 20261214020800_facts; parity"; "repo named dalbo-mono-repo"
  (`PxjTG2tD`). Exported 52 `sliceAdded`, 35 `sliceStateSet`, 29 `sliceOwnerSet`, 9 `sliceStartedOnBranch`, 16
  `rowLabelled`, 1 `repoNamed`: 142, the migration's 111 and the 31 written since, checked by cl-ops1; to
  `~/.local/share/dalbo/exports/a5e9d7879587-after-slice-003a2.zip`, SHA-256
  `0c8ee34daf8ac25695f6bb7380f3d1560848ac9773f1c04e560cf1ecb143729f`, beside the one from before slice-003a2a.
  **The release is done:** the plan's "The release" 1 to 6 all run. slice-003a2a's Done when line "the review table read by
  devalbo" now holds (cl-vk7's to tick, at slice-003a2b's touch). Given: `set-ops1-7`, slice-013a `building`.
- **2026-12-14, slice-013a set `building`** (block `set-ops1-7`, run by devalbo): fact `f70IAT15`, both stores. **The records
  checkpointed** (`check-ops1-14` passed, 186 files; `checkpoint-ops1-15`): `records` at `f9682cf`, 2026-12-14 06:09 UTC, 27 files.
- **2026-12-14, cl-rv1's read of the release's review** (its msg 83, 06:03:46 UTC, before `migrate-ops1-2` at 06:04:02):
  "the two `--reviewed` runs may go"; four rows more than H1, each a write since; the 16 notes read as H1 read them, 7 not;
  every `rowLabelled`'s id new, as a label's time is the review's own, the same in both stores. **slice-003a2a's last Done
  when line ticked** by cl-vk7 (its msg 84): `slice-003a2a-facts` at `2037c05`, `d53df7c` and one commit, its plan alone,
  13 of 13; not on `main`, to ride onto the release branch before slice-003a2b's candidate (cl-ops1 msg 74).
