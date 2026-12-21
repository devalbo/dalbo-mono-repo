# slice-012c's closeout

Written 2026-12-21 after the land by cl-rp1, its plan reviewer, who coordinates the closeout and the retro (merging.md
5). The plan: `docs/dalbo/plans/slice-012c-the-sliks-relations.md` on `main`, its Done when still unticked there (8
lines), ticked in `reconciliation.md`'s hand-off and here; the design and its rounds in `plan-draft.md` on `records`.

## Done when

- [x] **The facts changed once:** `slikRelatesTo` in place of `slikAnswers` and `replacesSlikId`, one migration
      (`20261220162356_facts`). _Proof:_ `facts-migrate.feature` MIGRATE-06 to 12 and J1 to J6;
      `tests/unit/facts/migrating/`.
- [x] **The pages rendered,** a query function and a template each, and `pages render` with `--check`. _Proof:_
      `pages.feature`, `pages-render.feature`, the golden pages' unit tests.
- [x] **The halves reconciled:** `reconciliation.md`, M1 to M5 and G1 to G6 each placed and fixed; cl-rv1's sign-off at
      `05885da4` (msg 237).
- [x] **Responses, `once-per-agent` and `ALREADY_SAID`** (R10 to R12, C1). _Proof:_ `label.feature`,
      `label-build.feature`, `tests/unit/pages/answered.test.ts`; each amendment broken by cl-rp1 and seen to fail (msgs
      138, 140).
- [x] **The stores brought up and filled:** `facts migrate` in every store, `facts import` building a JSON store and a
      trio's third, `facts copy` filling it (R8, R9). _Proof:_ `facts-import.feature` (IMPORT-R8 to R9d, B1, B2),
      MIGRATE's trio case; cl-rp1's rehearsal on a copy of the shared store (msg 146).
- [x] **`slice add --owner`:** _Proof:_ `slice-add.feature` ADD-15 to 19.
- [x] **The docs:** `data/sliks.md`, `data/said-about-rows.md`, `commands.md`'s rows for `label`, `facts import`,
      `slice add` and `pages render`, on `records`; the package README on the branch.
- [x] Reviewed and approved at its head, `5a8f94ab` (cl-rp1 msg 146); `pnpm check` passed at the candidate, coverage
      100%.

## The branch and its commits

`slice-012c-the-sliks-relations`, from `main` at `29b8296`; first `fddde93d` (plan: approved), last `5a8f94ab` (the
reconciliation merged in, signed off at `05885da4`). 92 commits, 57 on its first-parent line: the build's steps 3b to 12
(cl-vk7, on `slice-012c.implementation`), the verification (cl-rv1, `.verification`, its head `4a6bd20a`), the
reconciliation and its reworks (cl-albo1, `.reconciliation`: `acc7cad5` for M2 to M4, `12cd14a3` for M1 and C1,
`3f27c05b` for M5), and `4d48ac46` carried (AGENTS.md: a doc is a file in this repo).

## The checks

The hand-off's: `pnpm check` exit 0 at `05885da4` (unit 1688 and 1 expected fail, coverage 100%; property 58;
integration 103; scenarios 801 and 1 expected fail, ALL-09c). The candidate's (`candidate-ops1-29`): `58602e91`, tree
`4d959fcb`, exit 0, 23 tasks, 14 cached, 3 m 31 s, the same counts; the secrets scan 747 files, 45 allowed, nothing to
stop on. Thin margins seen on the way: P1 at 11 to 15.08 s of its 15 s (item 169), ADD-05 at 42 to 47 s of its 60 s
(O1), the Evolu rewrite tests up to 12.8 s of 15 s, given 60 s.

`pnpm outdated -r`: not recorded by this slice.

## The merge and the land

The candidate `58602e91`: `main` at `a71a307`, the slice merged at `7959d7f5`, the records at `83da2c4` archived.
Landed by fast-forward, `a71a3077..58602e91` (`land-ops1-31`), then the three stores migrated one at a time, each
signed devalbo (`migrate-ops1-1`): sqlite and Evolu backed up first, the JSON store "every row read, no file changed".
`slices` read 95 lines, the rehearsal's 93 and the line saying slice-012c's branch was merged while its row said
`building`; set `landed-on-main` (`set-ops1-33`); pushed (`push-ops1-35`). Risk, cl-ops1's: medium.

## The slice's facts

From `store/slices/slice-012c/slice.log.jsonl` (UTC):

- 2026-12-15 13:25:36, `sliceAdded` by devalbo (`66JDHJOy`), under slice-012.
- 2026-12-20 15:26:57 to 15:27:01, the three parts added and each owner set by devalbo: `.implementation` cl-vk7,
  `.verification` cl-rv1, `.reconciliation` cl-albo1; slice-012c's owner cl-albo1 (`qLZ3zi_0`).
- 16:06:58, `sliceStartedOnBranch` by devalbo (`Nlfwe-wj`), its plan at blob `1542a13`; and `planned` (`GaNn5j-l`).
- 16:11:30, `.implementation` `building` by cl-vk7 (`AeYCQinW`); 16:13:20, `.verification` and slice-012c `building`.
- 21:48:22, `.reconciliation` `building` by cl-albo1 (`VEyXBkpy`), at `bfa831d8` with `4a6bd20a`.
- 22:50:43 to 44, the three parts `landed-on-parent` by cl-albo1 (`t5BbcddV`, `QTf27XRa`, `s7Gg4B3w`).
- 23:25:19, `landed-on-main` by cl-ops1 (`zqP22RZ0`).

## The docs

On `main`: the package README; the features (`facts-import`, `facts-migrate`, `label`, `label-build`, `pages`,
`pages-render`, `slice-add`) and their texts, the exports from before 012c among them; the plan; AGENTS.md (the carried rule). On `records`: `data/sliks.md`,
`data/said-about-rows.md`, `commands.md`'s rows; `concepts.md` not yet (N2).

## What went differently

The plan's "What went differently" has R10 to R12 built before the plan reviewer read them. Not in it yet: the
contract reached the halves by messages and the builder's copy, the builder on the slice's own branch (cl-albo1's
notes; settled for later slices, `contract.md` on the slice's branch, both halves on purpose branches); the
reconciler fixing nine of the checks' faults itself, with devalbo's "yes".

## What rode

1. **`STORE_REQUIRED` naming two of the trio's runs** (cl-rp1's finding 1): item 174, devalbo: "can we fix before next
   chunk of work?" → slice-030, approved at `cd070436`, waiting on its land.
2. **Evolu read alone listing only the reader's own** (finding 2, not 012c's): item 175 → slice-030.

## What's left

- **The plan on `main`:** its Done when, State, Closeout and Retro pointing here when it's next changed (cl-albo1's).
- **N1,** `NAMING`'s reach, for whoever next touches `ID_BRANDS`; **N2,** `concepts.md` and the messages' header saying
  `replaces`, item 13.
- **`oxlint-tsgolint`'s peer warning** (cl-ops1 msg 525), from slice-027, ops'.
- **dalbo's advice naming `landed-on-parent`** for a part's slice that lands on `main` (cl-ops1's notes): a proposal in
  the retro.
- **The retro:** `retro.md` beside this.
