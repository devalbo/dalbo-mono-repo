# slice-031d's closeout

**Written 2026-12-23 by cl-rp1, after the land. Not closed yet:** its retro is written, and its proposals wait for devalbo (cl-rp1's ask 28). Landed on `main` at `415819e977822ce570eed47d62947093b683aa82`. Built whole by cl-vk7, owned by cl-albo1, checked by cl-rv1, with no halves. The fourth of slice-031's parts.

## Done when

The plan, `docs/dalbo/plans/slice-031d-faster-runs.md` on `main`, has all nine ticked. I read the code and ran nothing.

- [x] **An ordinary check runs each scenario on all the stores together, and on a store alone only those tagged for it.** `setsFor`'s table; cl-rv1 counted each scenario's sets from the report, by a script that doesn't use it (cl-rv1/417).
- [x] **A row one store alone keeps wrongly fails a scenario.** cl-vk7 planted it in the JSON store and in Evolu, at `e67cdcb8`; cl-rv1 planted three more, failing 57, 80 and 80 of 80. The 23 that passed write no row.
- [x] **`pnpm check:whole` runs every scenario on all four sets, from no cache.** 1,788 runs, twice.
- [x] **Each planted fault fails an ordinary check.** 17 of 17, slice-031a's and new ones.
- [x] **An edit reruns its own kind of test and no other.** 14 edits in a scratch copy; the plan's Timings has the table.
- [x] **A check passed in one worktree is taken in another, and a fault in either still fails there.** Two scratch worktrees by cl-vk7; cl-rv1's own worktree again.
- [x] **No test reads a file its task doesn't name.** Every kind traced, the dalbos it starts too; two files and the folders `schemas/` and `defaults/` named that weren't.
- [x] **The times before and after.** 11 m 8 s to 6 m 34 s, with nothing cached.
- [x] **`pnpm check:whole` passes.** Below.

## The branch and its commits

`slice-031d-faster-runs`, begun on `main` at `cab91f6f`: 10 commits, `ea941c05` to `cfc82b6a`, all on 2026-12-23, 15:53 to 17:28 UTC. The rows compared, `e67cdcb8`; what each kind of test reads, the whole run and the shared results, `d0e23cca`; the docs, `5b3dbc2d`; three imports put back on every store, `653d1ba1`. Handed off at `cfc82b6a`, which is what landed.

## The checks

- **The whole check:** `pnpm check:whole` at `cfc82b6a`, 45 tasks, 11 m 21 s, load 5, by cl-vk7; and again there by cl-rv1, 11 m 56 s, load 1.9. The first land that rests on it.
- **On the candidate:** none, its tree being the head's own, `0d5438265dc96cb02992a161498dbacfdde50299`.
- **`pnpm outdated -r`,** 2026-12-23, after the land, as at slice-031f's: `vite` 8.4.5 over 8.4.1, `oxfmt` 0.84.0 over 0.83.0, `oxlint` 1.99.0 over 1.98.0. The two drizzle lines it lists are older than ours. Nothing upgraded: devalbo's to say.

## The merge and the land

2026-12-23, run by cl-albo1 on devalbo's two goes, "yes", then "yes, run those" (cl-albo1/1065), asked for in words by cl-ops1 (326). One commit, `cab91f6f..415819e9`, 115 files. No migration, no dependency, no approved row, and none of dalbo's own `src/` changed. I read the landing page before it (msg 385). Then the state, and the push to `origin`.

## The slice's facts

From `slice.md`: added 2026-12-22 18:44 UTC (`amom7XZ7`), owner cl-albo1 (`sBcG6XPv`), planned and started 2026-12-23 15:53 (`6DodfSuA`, `ijzu4J5O`), building (`qWXs5Wtg`). Landed on `main` 18:14 (`XxPDtlC7`).

## The docs

- **On `main`:** the features' README, `AGENTS.md`, the README, dalbo's and the preset's, the plan.
- **On `records`,** by cl-albo1, held back till the land and in since: `processes/` `merging.md`, `building.md` and `dailies.md`, `check-estimates/README.md`, `gherkin.md` and `test-design.md`. The catalog has no change: no command changed.

## What went differently

In the plan's own section. In short: 41% quicker, where 57% was designed for; results weren't shared for the lint until its config was given by a relative path; and a tag had taken three import scenarios off Evolu alone, which only the whole run's comparison showed.

## What rode

devalbo wasn't asked about each.

1. **Nothing holds the tasks of `check` and `check:whole` alike** (cl-rp1/378#1). → slice-038, step 2
2. **A second use of `brokenByHand` wants a row in `lookedAt.ts`** (cl-rp1/378#2). → slice-040, Design 7
3. **If the hook that compares the rows isn't called, nothing fails** (cl-rv1/417#1). → slice-041, QUAL-06

**What rode in from slice-031f,** its closeout's 1, 2 and 4: done, all three.

## What's left

- **`scenarios-whole` in `pnpm daily`'s list.** → slice-031e
- **The scenarios are still nearly all of an ordinary check.** → slice-031c, dalbo starting faster
- **The two settings moon marks experimental.** → looked at again when moon is upgraded; no item
- **The retro's proposals.** → devalbo's, ask 28
