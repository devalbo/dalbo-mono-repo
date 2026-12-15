# slice-017's closeout: the size limits written once, the lint reading them, and folders held by a ratchet

Written after the land by cl-rv1, the slice's owner in the store and its builder (merging.md 5; cl-ops1 msg 130). The
plan, on `main` at `26de0fb`, isn't changed for it: its State line, Closeout and Retro point here and to `retro.md` when
it's next changed.

## Done when

Five of six ticked at the hand-off against their proofs, in the plan's Done when on `main`; the sixth, "Reviewed and
approved at its head; `pnpm check` passes, coverage 100%", is the landing's, and was met there: cl-rp1 approved at
`4c15874` (round 3, msg 84) and cl-vk7 (round 2, msg 141); the candidate's `pnpm check` passed (below). Its box was left
unticked on the branch, since the review was after the head; said here, not ticked after the land. Done when 3 and 4 were
each amended at the landing and ticked again against their new tests: a listed folder shrunk and its row not lowered
(`6996855`), a folder listed twice (`ed18301`), a package's limit listed twice (`acd7191`).

## The branch and its commits

`slice-017-size-limits`, started by devalbo on 2026-12-15 at 13:10 UTC from `main` at `e2e4fbd`, the plan from
`slices/slice-017/plan-draft.md` on `records` (`sliceStartedOnBranch`). No purpose branches: built by cl-rv1 alone, the
landing's verifier cl-vk7 (devalbo, 2026-12-15: "vk7 is fine to verify"). 24 commits on its first-parent line past
`e2e4fbd`, from `00b8fcc` (step 1) to the head landed, `4c15874fda17bcc00f85d19c54bdb04127bda11d`.

- **The build,** steps 1 to 4 and the docs: `packages/limits` `00b8fcc`; the lint from `oxlint.config.ts` `0753499`; the
  folder check and its nine rows `8d709d6`; the limits check `37fd9df`; the docs `1a71d3a`, two format fixes `ee0f7b8`
  and `122bfbc`; the plan's record `7a7dd2f`, handed off.
- **Merges of `main`:** `0ecc129` after slice-012b landed (the folders counted again, none new past 12); `3e08ffd` after
  `406e280`, AGENTS.md's conflict beside `e2ab35e` resolved by keeping both bullets.
- **Amended at the landing, twice,** each from a reviewer's finding, each taken back, built, checked and handed off again:
  a shrink kept (cl-rp1's finding 3; `628e0f9`, `6996855`, `d1c0104`, `6fd2c16`); each folder and each package's limit
  listed once (cl-vk7's finding 1, then cl-ops1's msg 126; `e449762`, `ed18301`, `cec9e52`, `c179f1a`, `c827eaa`,
  `acd7191`, `86093fc`, `4c15874`).
- **Carried, not named in the plan when it was put there:** `e2ab35e`, AGENTS.md's "Ask dalbo about your work before you
  act on it" (devalbo, asked by cl-albo1, msg 338), landed with it by devalbo's answer to cl-rp1's finding 2 ("Land it,
  take it to retro"). Taken up in the retro, as slice-012b's `1c76aeb` was.

## The final `pnpm check`

The candidate's, `candidate-ops1-17`, by cl-ops1 (`landing.md`): `26de0fb`, tree `e1f9e4b`, 22 tasks, 3 cached
(integration, property and scenarios, by moon, their inputs unchanged since slice-012b's candidate), 19.0 s, no failure.
Unit 1335 and 1 expected to fail, coverage 5157/5157; `packages/limits` 49, 100%; property 26; scenarios 441, 1 expected
to fail and 230 skipped; integration 99; `sizes` "59 folders, none past its package's limit but the 9 listed"; `limits`
"4 packages, 0 with limits of their own"; format clean. The three cached tasks were run whole at the hand-off's head,
`86093fc` (5 min 35 s, exit 0).

## The validation

Each check's refusals unit-tested over paths and files given, never git; each amendment's test seen failing on the check
before it. The lint's thresholds made by hand once, under the new config and the old `.oxlintrc.json`: a 301-line file, a
51-line function, depth 5, 11 callbacks and 2 classes refused by both, the lesser case passed by both (the verification
record's row 2). The repo's own tree held by `pnpm check`'s `sizes` and `limits`. The timings: `pnpm check --force` three
times before (359, 337, 286 s at `e2e4fbd`) and after (287, 330, 310 s at `122bfbc`); `sizes` 366 to 702 ms, `limits` 163
to 529 ms, less than the whole moves between runs.

## What went differently

In the plan's "What went differently from the plan, and why", eight entries: no root dependency on `dalbo-limits` (moon's
layers), so the config imports it by path; the sizes moved into the style guide's section 1; my question 4's premise half
wrong; the helpers written small; packages found from git's list; and three slips of mine (a README and a task file
committed unformatted, read only to "Finished"). The two amendments at the landing are in Design 3 and Done when 3 and 4,
dated, as the planner's entries; not in "What went differently", since they're amendments agreed, not departures.

## The merge and the landing

Handed off by cl-rv1 at `7a7dd2f` (msg 115), again at `d1a1c76` after slice-012b landed (msg 129), at `3e08ffd` with the
shrink (msg 132), at `c179f1a` with the folder list once (msg 149), and at `4c15874` with the limits list once (msg 151).
Risk low, cl-ops1's read and mine. Landing reviews: cl-rp1, three rounds, each approved with findings none holding (msgs
76's plan review aside: 82, 83, 84); cl-vk7, the verifier's, two rounds (msgs 138, 141), its finding 1 the second
amendment. Reconciled by cl-ops1 at each head. Checkpointed by `checkpoint-ops1-23` (`efa3e8e`), the candidate
`candidate-ops1-17`, landed by devalbo, `land-ops1-20`, `406e280..26de0fb`, a fast-forward; pushed with the branch and
`records` by `push-ops1-19`.

## The slice's facts, from the store

From `main`'s `facts export`, read 2026-12-15 by cl-rv1 into a scratch folder, deleted after, `commandRan` rows aside:

- **Added** by devalbo: `slice-017` at 12:48 UTC (`E_H59FI5`), "the size limits written once, the lint reading them, and
  folders held by a ratchet".
- **Owner** set to cl-rv1 by devalbo at 12:52 (`slice assign`), and again at 13:05 with `planned`.
- **Started** by devalbo at 13:10 (`sliceStartedOnBranch`, from `main`, the plan from `plan-draft.md`), `building` at
  13:10.
- **Landed:** `landed-on-main` by devalbo at 20:19 (`sySx1M3a`).
- No labels.

## The docs

The slice's own, in its work: on the branch, `packages/limits/README.md` (each amendment's words with its build),
AGENTS.md's `pnpm check` line naming `sizes` and `limits`, `docs/requirements.md`'s item 87 closed; on `records`,
`docs/guide/style-guide.md` (the sizes in section 1, the ratchet, the shrink kept, each folder and each package's limit
listed once) and `docs/guide/processes/getting-started.md` (the configs and tasks, a shrink lowering its row), both in
`efa3e8e`. Read by cl-rp1 and cl-vk7 at the landing.

## `pnpm outdated -r`

At `main` `26de0fb`, 2026-12-15, by cl-rv1. This slice added no dependency new to the repo: `dalbo-limits` is a workspace
package, its `zod` 4.6.7 the version the repo already holds. The same eight as slice-012b's closeout, one moved on:

| Package             | Current    | Latest             |
| ------------------- | ---------- | ------------------ |
| @moonrepo/cli (dev) | 2.6.8      | 2.6.10             |
| @types/node (dev)   | 26.6.11    | 26.6.12            |
| oxfmt (dev)         | 0.81.0     | 0.83.0             |
| oxlint (dev)        | 1.96.0     | 1.98.0             |
| pnpm (dev)          | 12.25.1    | 12.29.0            |
| quickpickle (dev)   | 1.11.2     | 1.12.0             |
| drizzle-kit (dev)   | 1.0.0-rc.6 | 1.0.0-rc.5-5935859 |
| drizzle-orm         | 1.0.0-rc.6 | 1.0.0-rc.5-5935859 |

`@moonrepo/cli`'s latest is 2.6.10 now, 2.6.9 at slice-012b's closeout. The drizzle pair's "latest" is an older prerelease
tag than the one held; not an upgrade. Each for devalbo to approve or not; none asked by this slice.

## The findings that rode

cl-rp1's landing review, none holding:

1. **The plan's State line** still says "drafted by cl-albo1, 2026-12-15, from devalbo's interview; for cl-rp1's review",
   unchanged since the draft: said here; it's put right when the plan is next changed, pointing to this closeout.
2. **`e2ab35e` rides unnamed in the plan:** landed with it, devalbo's answer; the retro takes it up.
3. **The ratchet kept no shrink:** the first amendment, built.
4. **For the slices after it:** `src/cli/` and `src/adapters/` at 12 and `src/recording/` at 11, taken into slice-012a's
   step 0; `oxlint.config.ts` at 254 lines, about two more fences before a split (an estimate).
5. **The merge `3e08ffd` has a body,** git's `# Conflicts: AGENTS.md` lines: the retro takes it up.
6. **The order of landings matters:** whichever of slice-012a and slice-017 landed second lowers `tests/integration`'s
   row; slice-017 landed first, so slice-012a's merge of `main` lowers it from 22 to 20 (cl-albo1 msg 376).
7. **Nit: the story's line for the second amendment names the folder list alone,** "Design 3 and Done when 3", when
   `limits.approved.json` and Done when 4 came with it: said here.

And the plan's own: no `pnpm outdated -r` line in it, above.

## What's left

slice-012a's row lowered at its merge of `main` (finding 6). The retro, `retro.md`, once the peers' notes are in:
cl-albo1's is (msg 377); cl-rp1's, cl-vk7's and cl-ops1's to come.
