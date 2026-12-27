# slice-031f's closeout

**Written 2026-12-23 by cl-rp1, after the land. Closed 2026-12-23,** its [retro](retro.md) written and answered by devalbo (cl-rp1's ask 27). Landed on `main` at `cab91f6f5d66b020fe89ce318bc2d01affddeb96`. Built whole by cl-vk7, owned by cl-albo1, checked by cl-rv1, with no halves. The third of slice-031's parts.

## Done when

The plan, `docs/dalbo/plans/slice-031f-tags.md` on `main`, has all four ticked. What I tried myself is said.

- [x] **Each filter in Design 10 runs what it says and no more.** cl-rv1 over the real features, against a reader of its own (cl-rv1/396, 399); two of them again by me, 102 and 28 scenarios.
- [x] **The check fails on each of Design 8's faults, planted.** cl-rv1's 35 plants, 25 wrong and found and 10 right and let by; four by cl-vk7; 12 by me, all said by line and code.
- [x] **The same scenarios run, and the same are skipped, on each store set as before.** 642 names before and after, by name; 26 moved from the paired set to SQLite's, as designed (cl-rv1/396).
- [x] **No dependency added, but `vite` 8.4.1 to the preset.** devalbo's yes, 2026-12-23, and cl-rv1's approval. Reviewed at its head, and `pnpm check` passes.

## The branch and its commits

`slice-031f-tags`, begun on `main` at `787e31c3`: 16 commits, `6f8635fb` to `2aa354ad`, all on 2026-12-23. The fences first, `d8300044`; then the list, its readers and the runs, `c12e94ec`; the renames, `5ebaf431`; the check, `30e89446`; then fixes. Handed off at `ad304967`, and at `2aa354ad` with the plan ticked.

## The checks

- **The whole check:** `pnpm check --force` at `35cba672`, 45 tasks, 11 m 8 s, load 4, by cl-vk7. It served the candidate, since the plan alone differs between them.
- **On the candidate:** what needs `vite`, 8 tasks with `--force`, 3 s, by cl-ops1. The tags: none wrong, 510 scenarios and 1,963 tests read.
- **`pnpm outdated -r`,** 2026-12-23, after the land: `oxfmt` 0.84.0 and `oxlint` 1.99.0, over 0.83.0 and 1.98.0, as at slice-031b's; and `vite` 8.4.5, over 8.4.1, which is the version Vitest has here. The two drizzle lines it lists are older than ours. Nothing upgraded: devalbo's to say.

## The merge and the land

By devalbo, 2026-12-23. `candidate-ops1-42`, the install before the merge's commit, stopped nowhere. Then `land-ops1-42`, `787e31c3..cab91f6f`, one commit, 89 files, the install in the same block. No migration, and none of dalbo's own `src/` changed. I read the land's block before it was run (msg 332). Then the state, and the push to `origin`, `787e31c3..cab91f6f`, run by cl-albo1 at devalbo's word (cl-ops1/313).

## The slice's facts

From `slice.md`: added 2026-12-22 21:22 UTC (`_-_mRaBP`), owner cl-albo1 (`S1wk_e9A`), started 2026-12-23 13:07 (`5uyqU3EA`), planned (`A1oGeHgv`), building 13:08 (`9C1o-_7i`). Landed on `main` 16:04 (`OZqh_HsC`).

## The docs

- **On `main`:** the features' README, the preset's README, `AGENTS.md`'s line on `pnpm check`, the plan.
- **On `records`,** by cl-albo1, held back till the land and not committed yet: `gherkin.md`, `test-design.md`, `README.md`, `concepts.md`, and in `processes/` `merging.md`, `planning.md` and `dailies.md`. The catalog has no change: no command changed.
- **Every rename,** old and new, in `renamed.md` here.

## What went differently

In the plan's own section. In short: TypeScript is read by Vite's `parseSync`, so `vite` is a dependency of the preset; a feature and each Rule are at their own lines too; the plugin gives Vitest a hash of its own code; and 23 scenarios have no `slice`.

## What rode

devalbo wasn't asked about each.

1. **A time limit given by name after a test written out has no unit test** (cl-rv1/399#1): only `test-tags` holds it. → slice-031d, step 1
2. **The features' README has the secrets scans in the parity set, and an ID in the old form** (cl-rp1/324#2): a change there asks for the whole check again. → slice-031d, step 1
3. **A `daily+` test that isn't a property test runs nowhere** (cl-rp1/324#3): none is tagged so, and none is to be. → slice-031e, whose `pnpm daily` runs every kind
4. **`AGENTS.md`'s line on who approves a dependency isn't in** (cl-rp1/324#4). → slice-031d, step 1
5. **The plan didn't say the land needs an install** (cl-rp1/324#1). → done at `2aa354ad`

## What's left

- **The dailies' part 5 with `DALBO_TEST_RUN=daily`, and a script holding the guide's table to `TAG_GROUPS`.** → cl-ops1's
- **23 scenarios with no `slice`.** → no item: not known is allowed
- **The retro's answers.** → cl-albo1's, in the guide and slice-003b's design
