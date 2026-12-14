# slice-003a2a, the facts: the landing

Kept by cl-ops1, the scribe ([merging](../../../../guide/processes/merging.md)), as it goes. Dated lines, oldest first.

- **2026-12-14, the order of its two plans** ([planning](../../../../guide/processes/planning.md) 3.1; cl-albo1 msg 194),
  read back from git by cl-ops1, UTC:
  - **The verification first:** `slice-003a2a.verification`, handed off at `d0ee8f5` (Dec 13 19:35:08), last at
    `e9cfb70` (Dec 14 00:23:50).
  - **The implementation after it:** `slice-003a2a.implementation`, first commit `724d790` (Dec 14 00:24:23), last
    `5e2d515` (00:27:18). So its first commit came after the verification's last.
  - **Merged in that order** on `slice-003a2a.reconciliation`, by cl-albo1, the reconciler, both at 00:29:24: `1d6f059`,
    the verification at `e9cfb70`; `ac29530`, the implementation at `5e2d515`, though its subject says `038bf50`.
  - **Reconciled, round 1,** at `bcb727a50d7381284ff373fee90d90ca3d80eeda` (00:30:08): 5 mismatches and 8 gaps sent back.
- **Before its migration of the shared store:** slice-003a2d on `main`, then devalbo's export of the store (slice-003a2d's
  done-when 6). An older zip is refused, `IMPORT_OLDER`, naming the version to import it with (cl-albo1 msg 194), so
  that zip's way back is `main`'s commit named in slice-003a2d's `landing.md`.
- **2026-12-14, what its migration waits on is done:** slice-003a2d on `main` at `d3a34db`, and the shared store exported
  with it, SHA-256 `54db88f…` (slice-003a2d's `landing.md`). A way back from the migration is that zip, imported by
  `d3a34db`'s dalbo, then migrated.
- **2026-12-14, its two plans approved and merged** into `slice-003a2a-facts` at `01d452b`, by cl-albo1, the reconciler
  (its msg 203); the build started, cl-vk7 from part 1. The branch is from `c91c47e`, without slice-003a2d or `main`:
  its parent's branch to be merged in first, one conflict, `docs/requirements.md`'s items 80 and 81 (cl-ops1 msg 57).
  `set-ops1-5` given, `building`, owner cl-vk7, so it doesn't land from `planned` as the last three did.
- **2026-12-14, its parent's branch merged in** by cl-vk7 (its msg 63, 00:58 UTC): `slice-003a2-format-release` into
  `slice-003a2a-facts` at `5f5b6eb`, `pnpm check` exit 0; the backlog's 82 and 83, a line holding 81's place until `main`'s
  comes. Building part 1 from there.
- **2026-12-14, set `building`,** owner cl-vk7, by devalbo (block `set-ops1-5`, about 01:16 UTC): fact `jquALdas`, both
  stores, with no smell; the build at step 3 then.
- **2026-12-14, handed off** by cl-albo1, the reconciler (its msg 225, 04:26:10 UTC): `slice-003a2a-facts` at
  `8e269d8d58222caefbc7585b1f8f4a69ee72697f`; `pnpm check` passed there (exit 0, 16 tasks; unit 947 and 1 expected
  fail, coverage 100%; integration 66 and 1; scenarios 297, 1, 149 skipped; property 8; format clean); risk high,
  for its migration of every row of the shared store at the release, lowered by E1 and H1. Lands on
  `slice-003a2-format-release`; then `main`, with the release. Left undone, devalbo's: the plan's "The release" 1 to 6.
- **2026-12-14, the head checked** by cl-ops1 in git (04:30 UTC): `8e269d8` is the head cl-rv1 signed off
  (`reviews/sign-off/by-cl-rv1.md`, round 1); it holds the build `506b38f`, the verification `cb5c5f2` and the
  parent `d86e797`, so the merge onto the parent is clean, its tree the head's (`95cc9c5`); 257 files, no lockfile or
  `package.json` changed. Into a parent no review is required (merging.md 2); the parent, slice-003a2, is reviewed
  whole before it goes into `main`.
- **2026-12-14, cl-ops1's risk read: high-risk,** the same as the hand-off's. Onto the parent, nothing runs against
  the shared store; the risk is at the release, which waits on devalbo's steps 1 to 6 and on the schemas reviewed as
  built (merging.md 3), after H1's rehearsal, before the shared store's migration.
