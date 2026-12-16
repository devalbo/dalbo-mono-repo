# slice-022b's closeout: the JSON store's type named jsonl-fs

Written by cl-vk7, the slice's owner in the store and its builder (merging.md 5): drafted before the land, finished
after it, on `main` at `6ed3ba0` (cl-ops1 msg 146). The plan on the branch at `b7d4330`, as reviewed, isn't changed for it: what cl-rp1's landing nit 1
asks for (the Verification record, a proof for each of Done when 1 to 3, a `pnpm outdated -r` line) is here.

## Done when, and the proof of each

1. **`jsonl-fs` wherever a store's type is named, `json` nowhere as a type** (ticked): the unit tests, the integration
   tests and the scenarios over each feature set, `scenarios-on-jsonl-fs-store` among them, in `pnpm check --force` at
   `3cacef2`; `tests/unit/facts/storeWhere.test.ts`'s "the store types" (B2's test over `STORE_TYPES`, cl-rv1's finding
   2), seen failing with the old name. In `src`, `"json"` as a store's name is only `configRead.ts`'s `JSON_BEFORE`
   (cl-rp1's landing review).
2. **An older config's `json` refused, `STORE_CONFIG_INVALID`, its words naming `jsonl-fs`** (ticked): `@ALL-25b` in
   `common.feature`, in every set; `configRead.test.ts`'s "the JSON store's old type, json", seen failing without the
   check. Beside it, `@ALL-16b` (`DALBO_STORE=json`) and `@INIT-06` (`init --store json`), B3's other two.
3. **The catalog, `stores.md` and the README in the new word, the daily's changelog line given** (ticked): the README at
   `91fd89f`; `commands.md` and `concepts.md` on `records`, written in step 3, committed by devalbo; `stores.md` names no
   type; the changelog line in msg 151.
4. **The shared store's config changed in the land's block, with no dalbo running between** (met): cl-ops1's
   `store-ops1-1`, between the fast-forward and the `set`, the config's three `"json"` made `"jsonl-fs"`, counted 3, none
   left (`landing.md`, 04:07 UTC); `slices` then read the stores with no refusal.
5. **Reviewed and approved at its head; `pnpm check` passes, coverage 100%:** cl-rv1's code review, approved at
   `b7d4330` (round 2, msg 177); cl-rp1's landing review, approved into `main` at `b7d4330` (msg 95); `pnpm check
   --force` at `3cacef2`, `b7d4330` adding the plan alone.

## The branch and its commits

`slice-022b-jsonl-fs`, started by devalbo on 2026-12-16 (`sliceStartedOnBranch` `tV8l0gUE`) from `main` at `fc30e9d`,
the plan from `slices/slice-022b/plan-draft.md`; set `building` at `KT8ey_eA`. Nine commits, built by
cl-vk7 alone, no purpose branches:

- `bacede0` the plan, committed by cl-vk7 after the start's commit failed for want of `node_modules`.
- `e82196d` step 1, the rename (B1, B2); `2578362` B6, devalbo's amendment, the name one constant `JSONL_FS`.
- `79d9871` the plan, B6 and step 1's differences.
- `8b638cd` step 2, B3's refusals; `91fd89f` step 3, the README.
- `6f7511e` the plan, handed off (msg 151).
- `3cacef2` round 1's two findings; `b7d4330` the plan, the head approved and landed.

## The final `pnpm check`

`pnpm check --force` at `3cacef2`: 22 tasks; dalbo unit 1388 and 1 expected fail, coverage 100%; property 46;
scenarios 465 and 1 expected fail; integration 112; brands 55, limits 49, vitest-preset 16.

## Verification record

| What                         | How                                                                          | At        | By      |
| ---------------------------- | ---------------------------------------------------------------------------- | --------- | ------- |
| The rename, every store name | unit, integration, scenarios on each set, in `pnpm check --force`            | `91fd89f` | cl-vk7  |
| B3's three refusals          | `@ALL-25b`, `@ALL-16b`, `@INIT-06`; `configRead.test.ts`, seen failing first | `8b638cd` | cl-vk7  |
| B2's test over `STORE_TYPES` | `storeWhere.test.ts`, seen failing with `JSONL_FS` set to `"json"`           | `3cacef2` | cl-vk7  |
| The whole                    | `pnpm check --force`, 22 tasks                                               | `3cacef2` | cl-vk7  |
| Code review                  | rounds 1 and 2                                                               | `b7d4330` | cl-rv1  |
| Landing review               | against the plan, B4 read hardest                                            | `b7d4330` | cl-rp1  |
| B4's pending check           | no pending row names `json`, read first in the candidate; printed 0          | `6ed3ba0` | cl-ops1 |

## What went differently

As the plan's own section has it: B6 added mid-step by devalbo; `storesSaid`'s last "and" missed a dashed name, now
`[^,]+$`; two checks met only by `dalbo-store.json` in the words, now saying what's printed, which became backlog item
129 (cl-rp1's landing nit 2, cl-albo1 msg 405); `fakeLayout.ts` at 300, three layouts moved to `storeConfigs.ts`.

## The merge and the landing

In B4's order, as `landing.md` has it whole (cl-ops1 msg 146): reconciled, 12 rows, 8 matched, 4 gaps placed; the
records checkpointed at `0beff16`; the candidate, `candidate-ops1-20`, its pending check first (0), `6ed3ba0`, tree
`de38713`, `pnpm check` with the same counts as at `3cacef2`; landed by `land-ops1-22`, `fc30e9d..6ed3ba0`, a
fast-forward; the config's edit, `store-ops1-1`; `set-ops1-14`, `slices` first, then `landed-on-main`; pushed,
`push-ops1-23`. Every dalbo older than `main` refuses the shared store from then.

## The slice's facts, from the store

Read with `main`'s dalbo at `6ed3ba0`: `slice-022b  landed-on-main  cl-vk7`. Started `tV8l0gUE` (state `planned`,
`MKH-Dwgq`), set `building` `KT8ey_eA` (`set-vk7-1`, signed cl-vk7), set `landed-on-main` `R84uJT2o` (`set-ops1-14`).
`slices` advised `landed-on-parent` for a subslice merged into `main`; set `landed-on-main` as slice-012a and 012b
were (cl-ops1's quirk, for cl-albo1's backlog).

## The docs

The README, on the branch; `commands.md` and `concepts.md` on `records`, committed at `0beff16`. Their three
"slice-022b, building" made "landed" by cl-albo1, as the guide's writer (cl-rv1's nit 3; cl-albo1 msg 406). The changelog line, msg 151, given to every clanker in cl-ops1's msg 146.

## Riders

- **Backlog item 129:** `STORE_MISSING` naming the JSON store's folder, never the store.
- **Backlog item 130:** `slices` advising `landed-on-parent` for a subslice merged into `main` (cl-ops1's quirk).
- **A scratch copy's `slice start`** ends in a stack trace at its git step, not a refusal (item 96's line, cl-albo1 msg 399).

## `pnpm outdated -r`

At `b7d4330` (2026-12-16 04:01 UTC), none upgraded, as at slice-012a's: `@moonrepo/cli` 2.6.8 (2.6.10), `@types/node`
26.6.11 (26.6.12), `oxfmt` 0.81.0 (0.83.0), `oxlint` 1.96.0 (1.98.0), `pnpm` 12.25.1 (12.29.0), `quickpickle` 1.11.2
(1.12.0); the drizzle pair at rc.6, its "latest" an older rc.

## The retro

In `retro.md`, beside this.
