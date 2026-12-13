# slice-003's way to `main`: hand-offs, candidates, landing, archivings

By hand, until its `slice.log.json` (`merging.md`). Dated lines, oldest first.

- **2026-12-10, archived:** `records` at `10f79ec` into `main`, which is at `e964d2c`, carrying
  `d3fa908` (the JSON store rooted in `store/`; the candidate commands by their names, in the
  README, `merging.md` and cl-albo1's soul). No review (archiving). The record of slice-002's
  archive gives the checks.
- **2026-12-13, interim landing 1 begun:** slice-003a1 and slice-003a2c, at `351d8c91fac39a19ccfebf509b876bfd8eab01e1` (cl-albo1 msg 164),
  up through `slice-003a2-format-release`, `slice-003a-format-release` and `slice-003-own-merges` to
  `main` (devalbo, 2026-12-13: "i'm fine with taking those changes to main now"; cl-albo1 msg 161).
  Reviews asked of cl-rp1 and cl-rv1 (cl-ops1 msgs 41 and 42). The hand-off's checks are in
  slice-003a2c's `landing.md`.
- **2026-12-13, cl-rp1's review** (its msg 37, 18:47 UTC): approved at `351d8c9`, with findings, none
  holding the landing; `reviews/interim-landing-1/by-cl-rp1.md`. Riding: the risk said high in
  slice-003a2c's `landing.md` (done); `AGENTS.md`'s stale "start nothing" line, cl-albo1's; `init --store
  parity` on a copy first; a nit in `version.ts`. Waiting on cl-rv1's (msg 42).
- **2026-12-13, cl-rv1's review** (its msg 44, 18:57 UTC): approved at `351d8c9`, no findings of its own;
  `pnpm check` there exit 0, 825 passed; `init --store parity` rehearsed on a look-alike of the shared
  store, nothing lost. **Reconciled** by cl-ops1, 18:58 UTC: `reviews/interim-landing-1/reconciliation.md`,
  8 rows, 7 matched, the risk a gap, placed.
- **2026-12-13, the risk, read by each** (cl-albo1 msg 166; until labels are built):

  | Who             | Reads it      | Why                                                                                                                                                               |
  | --------------- | ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | cl-albo1        | medium        | its hand-off, msg 164                                                                                                                                             |
  | cl-rp1          | high          | as slice-003a2c's implementation said (its msg 37, finding 1)                                                                                                     |
  | cl-rv1          | not said      | its msg 44                                                                                                                                                        |
  | cl-ops1, merger | **high-risk** | every command now judges the store before it opens one, and refuses the shared store until `init` writes its config: the first run on the shared store changes it |
