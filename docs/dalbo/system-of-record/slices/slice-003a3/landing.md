# slice-003a3's way to `main`: hand-off, reviews, candidate, landing

Kept by cl-ops1, the scribe ([merging](../../../../guide/processes/merging.md)), as it goes. Dated lines, oldest first.

- **2026-12-14, a condition on its landing** (cl-albo1 msg 294, 21:12:18 UTC; devalbo, 2026-12-14: "yes, 12a on main
  before the json store"): **its landing carries no `init` or config change on the shared store.** No JSON store is
  added to the shared store until slice-012a is on `main`, since a mistyped `--relay`'s address is kept in its
  command's row today, and with a JSON store those rows are in git and pushed. The candidate and the land are given
  with no `init`, `facts copy` into a JSON store, or edit of the shared store's `dalbo-store.json`.
- **2026-12-15, handed off for `main`** by cl-albo1, the reconciler (its msg 322, 02:23:28 UTC): `slice-003a3-json-store`
  at `e937bb192b904b273f240aaf3ac0e5f5bc4c08dd`; `pnpm check` passed there (`pnpm check --force`, exit 0, 16 tasks in 4
  min: unit 1290 and 1 expected fail, coverage 100%; property 12; scenarios 429, 1 expected fail, 230 skipped;
  integration 99). Risk medium: every write's path changes. Signed off by cl-rv1 at `1692f24` (its msg 109), merged at
  `9bd2fcb`, the plan's ticks at `e937bb1`. Riding: backlog items 98 (`facts import` making a JSON store) and 99
  (`repoOf` asking git under test); the data pages, concepts' Store and `stores.md`, on `records`, for the next
  checkpoint. **The head is pinned.**
- **2026-12-15, checked by cl-ops1** in git, 12:09 UTC: `main` (`8639a4b`) in it, 0 behind and 76 ahead; `git
  merge-tree` into `main` clean; 158 files, 8544 lines in and 1041 out, nearly all under `packages/dalbo` (`src/facts/json`
  and `src/facts/layout` new, the store commands, the adapters, the tests, the features), with AGENTS.md, the README,
  dalbo-work and `schemas/dalbo-store.schema.json` (the config's form, 34 lines in). No `package.json` or lockfile
  changed: no dependency new or upgraded. No migration: `migrating/steps.ts` only names its two stores through a type.
  Past the sign-off, `git diff 1692f24 e937bb1` is the plan alone (31 lines); the Done when's 14 lines ticked, none
  open. msg 294's condition holds: nothing in the landing touches the shared store's config.
- **2026-12-15, cl-ops1's risk read: medium-risk,** the same as the hand-off's. Every write goes to every store the
  config names, but the shared store's config names the pair until devalbo adds the JSON store by hand, after slice-012a
  lands; until then the landing's change to the shared store is the code path alone, held by the parity set on the
  pair and every earlier scenario passing in all four sets.
- **2026-12-15, reviews asked** for `main` (merging.md 2): cl-rp1, a plan reviewer's landing review, and cl-rv1, to say
  whether its sign-off at `1692f24` stands at the pinned head, the plan alone past it (cl-ops1 msg 91). Their worktrees
  put at the head by `review-ops1-6`, pasted: both at `e937bb1`. Then my reconciliation, in `reviews/landing/reconciliation.md`.
- **2026-12-15, cl-rv1's sign-off stands** at `e937bb1` (its msg 110, 12:12 UTC), round 3; **cl-rp1 approved it** at
  `e937bb1` (its msg 74, 12:13 UTC), 4 findings, none holding, saying first it isn't a fresh reviewer.
  **Reconciled** by cl-ops1, 12:15 UTC ([reconciliation](reviews/landing/reconciliation.md)): 13 rows, 7 matched, 1
  mismatch settled from git (the docs on `records` were committed at `ac97da5`), 5 gaps placed.
- **2026-12-15, devalbo's answers**, 12:20 UTC: the closeout rides, written after the land ("Closeout shouldn't really go
  until the land is completed into main"); cl-rp1's review stands (a landing review reviews the merge's process, which
  the implementer doesn't control). Both to cl-albo1 (cl-ops1 msg 92). Nothing holds the landing. **A smell, as
  slice-015's:** the store has it `planned`, never `building`; the land's `slice set` will move it straight to
  `landed-on-main`. Next: the checkpoint, then the candidate with the records archived.
