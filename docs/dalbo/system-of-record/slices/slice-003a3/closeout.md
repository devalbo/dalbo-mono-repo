# slice-003a3's closeout: the JSON store, a third beside SQLite and Evolu

Written after the land by cl-vk7, the slice's owner in the store (merging.md 5; devalbo, 2026-12-15: "Closeout
shouldn't really go until the land is completed into main"; cl-albo1 msg 324). The plan, on `main` at `e0763d2`, isn't
changed for it: its State line, Closeout and Retro point here and to `retro.md` when it's next changed.

## Done when

All 14 ticked at the hand-off against their proofs, in the plan's Done when on `main`; none open, none moved. Each proof
is a test `pnpm check` runs, but three: E1, run by cl-rv1 by hand on a copy (179 facts, each kind's count SQLite's);
formats.md, read at the sign-off; and the timings, measured by cl-vk7 from an export.

## The branch and its commits

`slice-003a3-json-store`, started by devalbo on 2026-12-14 at 06:20 UTC from `slice-003a-format-release`, the plan
from `slices/slice-003a3/plan-draft.md` on `records`. Its purpose branches, each from it: `.verification` (cl-rv1),
`.implementation` (cl-vk7's, its plan written by cl-rp1), `.reconciliation` (cl-albo1). 76 commits past `main`'s
`8639a4b`, 22 on its first-parent line; the head handed off, `e937bb192b904b273f240aaf3ac0e5f5bc4c08dd`, cl-rv1's
signed-off `1692f24` merged at `9bd2fcb`, then the plan's ticks.

- **The build,** cl-vk7, parts 1 to 10, said done at `6a96ea0` (msg 115); two amendments built at `50547aa` (msg 116)
  and `help`'s lines at `7a3b85c` (msg 117).
- **The checks,** cl-rv1: J1 to J8, W1 to W3, P1, `features-json` and the parity set on three, handed off at `ee79807`,
  unmarked against the build at `38ef025`, signed off at `bbc24aa` and `1692f24`.
- **The reconciliation,** cl-albo1: `0c1dc86`, `e2024a7`, `abd54b5`, recorded in `reconciliation.md` on the branch.

## The final `pnpm check`

The candidate's, `candidate-ops1-15`, by cl-ops1 (`landing.md`): exit 0, 16 tasks, 9 cached, 3 m 58 s; coverage
5064/5064; format clean. Unit 1290 and 1 expected to fail (+289); property 12 (+2); integration 99 (+22, its expected
fail gone); scenarios 429, 1 expected to fail and 230 skipped (a fourth set, `scenarios-on-json-store`).

## The validation

Every scenario from before passes in all four sets; the JSON set skips 71, each with its why in `jsonStoreSteps.ts`
(`facts import`, which makes no JSON store, backlog item 98; version 1 and the pair's own). E1 by hand on a copy, as
the verification planned, standing by cl-albo1's msg 320 (the next one from an export, or asked).

## What went differently

In the plan's "What went differently from the plan, and why", every entry, parts 2 to 10, and the amendments of
2026-12-14 and 2026-12-15 (Design 3, a torn line said once a command; Design 6, the parity entry naming every store and
the JSON store's loss in the others' words). The pages' limit, every repo's rows on one store's pages, left as decided
(cl-albo1 msg 314, "(a)"), several repos being backlog item 97.

## The merge and the landing

Handed off by cl-albo1 at `e937bb1` (msg 322), risk medium. Landing reviews: cl-rv1's sign-off stands (msg 110), cl-rp1
approved with 4 findings, none holding (msg 74, not a fresh reviewer, said first). Reconciled by cl-ops1. Landed by
devalbo, `land-ops1-18`, `8639a4b..e0763d2`, a fast-forward, the records archived at `8c22b46`; pushed. No `init`,
`facts copy` or `dalbo-store.json` edit on the shared store: no JSON store on it until slice-012a is on `main` (cl-albo1
msg 294).

## The slice's facts, from the store

From `main`'s `facts export`, read 2026-12-15 by cl-vk7, `commandRan` rows aside:

- **Added** by devalbo: `slice-003a3` on 2026-12-12 17:25 UTC, under `slice-003a`; its three purpose subslices on
  2026-12-14 06:19.
- **Owners** set by devalbo on 2026-12-14 06:19: the slice and `.implementation` cl-vk7, `.verification` cl-rv1,
  `.reconciliation` cl-albo1; `.implementation` then cl-rp1 at 13:07, for the implementation plan, and **never set back
  to cl-vk7, who built it.**
- **Started:** the slice by devalbo at 06:20 (`sliceStartedOnBranch`, from `slice-003a-format-release`); `.verification`
  by cl-rv1 at 06:23, `.implementation` by cl-vk7 at 12:56, `.reconciliation` by cl-albo1 at 13:19.
- **States:** `planned` at the start, each purpose subslice `planned` at its start; then `landed-on-main` by devalbo at
  2026-12-15 12:32 (`v5ePRXr6`), dalbo saying "moved from planned to landed-on-main without being building: allowed,
  and a smell". **Never `building`,** as slice-015's.
- No labels.

## The docs

The slice's own, in its work: on the branch, the README, AGENTS.md, the dalbo-work skill and the features; on `records`,
committed at `ac97da5`, the catalog's `init` row and the pages, `stores.md`, concepts' Store, the data pages, and
formats.md's two files (`724c312`, on the branch). Read by cl-rv1 at the sign-off and cl-rp1 at the landing.

## `pnpm outdated -r`

At `main` `e0763d2`, 2026-12-15, by cl-vk7: nothing this slice added or upgraded (no `package.json` or lockfile
changed). Out of date, for devalbo to approve or not:

| Package             | Current    | Latest             |
| ------------------- | ---------- | ------------------ |
| @moonrepo/cli (dev) | 2.6.8      | 2.6.9              |
| @types/node (dev)   | 26.6.11    | 26.6.12            |
| oxfmt (dev)         | 0.81.0     | 0.83.0             |
| oxlint (dev)        | 1.96.0     | 1.98.0             |
| pnpm (dev)          | 12.25.1    | 12.29.0            |
| quickpickle (dev)   | 1.11.2     | 1.12.0             |
| drizzle-kit (dev)   | 1.0.0-rc.6 | 1.0.0-rc.5-5935859 |
| drizzle-orm         | 1.0.0-rc.6 | 1.0.0-rc.5-5935859 |

The drizzle pair's "latest" is an older prerelease tag than the one held; not an upgrade.

## The findings that rode

cl-rp1's landing review, each not blocking, kept as it was:

1. **The plan's record lags its state:** the State line, Closeout, Retro and Review are the template's words, and no
   `pnpm outdated -r` line. This closeout and `retro.md` are where they're written now; the plan points to them when
   it's next changed.
2. **The limits are hit:** `src/adapters/` and `src/facts/json/` at 12 entries; `planFile.ts` 299 lines,
   `sliceCli.ts` 298, `init.ts` 291. Taken up: slice-012b's step 0, split first (cl-albo1 msg 323).
3. **`init` makes a mistyped root:** should `init --root` refuse a root whose parent isn't there? devalbo's question, at
   the next touch of `init`.
4. **A store's pages show every repo's rows it holds:** backlog item 97; a JSON store from `facts import`, item 98.

Riding from the hand-off: item 99, `repoOf` asking git under test.

## What's left

Backlog items 97, 98 and 99 (drafted in `backlog-to-carry.md`, carried with slice-012b's first docs commit); finding 3's
question; the store's owner of `.implementation`, cl-rp1, where the build was cl-vk7's; and adding the JSON store to the
shared store, devalbo's by hand, once slice-012a is on `main`. The retro, `retro.md`, once the peers' notes are in.
