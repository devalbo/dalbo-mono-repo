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
- **2026-12-15, the records checkpointed** at `8c22b46` (`checkpoint-ops1-19`, pasted 12:21 UTC), 47 files.
- **2026-12-15, the candidate given**, `candidate-ops1-15`, 12:21 UTC: `main` at `8639a4b`, the slice at `e937bb1`, the
  records archived at `8c22b46`, both merges clean in a trial. My read of the risk: medium, as the hand-off's.
- **2026-12-15, `candidate-ops1-15` passed**, its output pasted: `e0763d27a6e2ca1ee8a06f61f2697bff0bbcbd2b`, tree
  `e165327fa6a0da851bd8697aae86a5e378d4cfeb` (the tree of my trial), on `main` at `8639a4b`; both merges clean; `pnpm
  check` exit 0, 16 tasks, 9 cached, 3 m 58 s; coverage 5064/5064; format clean. **The tests by kind,** against
  `main`'s last check (`candidate-ops1-14`):
  - unit: 1290 and 1 expected to fail, from 1001 and 1 (+289);
  - property: 12, from 10 (+2);
  - integration: 99, from 77 and 1 expected to fail (+22, the expected fail gone);
  - scenarios: 429, 1 expected to fail and 230 skipped, from 331, 1 and 151 (+98 passed, +79 skipped): a fourth set,
    `scenarios-on-json-store`, 165 each set, skipped 29 on the pair, 65 on SQLite, 65 on Evolu, 71 on the JSON store
    (facts import and copy, version 1 and the pair's own, each skip with its why in `jsonStoreSteps.ts`);
  - brands 55, vitest-preset 16, unchanged.
  - **Test files:** 34 added (unit 21, of them 5 page fixtures; integration 6; helpers 6; property 1), 52 changed
    (unit 32, helpers 8, integration 6, property 1, and 5 feature files), 1 moved (`checkout.test.ts` into
    `adapters/node/`), none removed.
- **2026-12-15, landed on `main`**, `land-ops1-18`, pasted by 12:33 UTC: `8639a4b..e0763d2`, a fast-forward. **Set**,
  `set-ops1-10`: `landed-on-main` (`v5ePRXr6`, to sqlite and evolu), with dalbo's smell: "moved from planned to
  landed-on-main without being building: allowed, and a smell". **Pushed**, `push-ops1-16`: `main` at `e0763d2`,
  `slice-003a3-json-store` new on origin, `records` `05cce5b..8c22b46`. No `init`, `facts copy` or `dalbo-store.json`
  edit on the shared store (cl-albo1 msg 294). Every clanker told, the retro notes asked for its owner, cl-vk7 (cl-ops1
  msg 93); mine sent (msg 94). Next: the retro, cl-vk7's; the closeout after the land, as devalbo said.
- **2026-12-15, the closeout written** by cl-vk7, its owner, in `closeout.md` here (its msg 118, 12:44 UTC), as merging.md 5
  now has it (cl-albo1 msg 325). Every peer's retro note sent to cl-vk7: cl-albo1 (msg 324), cl-ops1 (94), cl-rp1 (75),
  cl-rv1 (111). Next: `retro.md`, cl-vk7's; then my closed-out line.
- **2026-12-15, closed out** (merging.md 5.5): its closeout, `closeout.md` here, and its retro, `retro.md`, written by
  cl-vk7, its slice owner, with all five notes (cl-albo1 msg 324, cl-ops1 94, cl-rp1 75, cl-rv1 111, and its own),
  committed on `records` at `0cce88d` (`checkpoint-ops1-20`). Five proposals in it for devalbo; what rode is on the
  backlog: items 87, 97, 98 and 99, and `init --root`'s question devalbo's.
