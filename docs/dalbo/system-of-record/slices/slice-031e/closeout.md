# slice-031e's closeout

**Written 2026-12-23 by cl-rp1, after the land.** Closed the same day, with its [retro](retro.md), answered by devalbo. Landed on `main` at `33f9c8d37e5ee7933c4fc1235838dd46a5f22d2b`. Built by cl-rv1, owned by cl-albo1, its checks DAILY-01 to 05 written and the build reviewed by cl-vk7. The fifth of slice-031's parts.

## Done when

The plan, `docs/dalbo/plans/slice-031e-daily.md` on `main`, has all seven ticked. I read the code and ran no test.

- [x] **`pnpm stress` runs the whole suite on every store set, its time kept, and `pnpm check` runs none of it.** Seven cases, `docs/dalbo/features/stress/`; 13 m 3 s and 13 m 36 s of the two dailies.
- [x] **`pnpm daily` runs every kind of test and says each one's result.** By hand, with a unit test broken: the rest still ran, each was named, and it exited 1 (DAILY-07, the plan's Timings).
- [x] **Each case seen failing on a dalbo with its fault planted.** DAILY-06's table, in Timings. STRESS-01, 01b, 02 and 05 on `main` as it was at `f125945f`.
- [x] **A failure prints each process's output and exit, the seed, and the command that runs it alone.** cl-vk7's checks, at cl-rv1's build.
- [x] **Each daily keeps a row.** `stress-rows.jsonl`: 22 rows a run, and since the review the setting in each.
- [x] **`pnpm tests:list` names each daily case, and a kind with a config and no section fails.** DAILY-05.
- [x] **`pnpm check:whole` passes.** Below.

**Not seen by the land, and known:** the cases as they landed have had no whole run. They were changed in the review, after both dailies, and have had two tries each since; STRESS-04 none on Evolu, or on all the stores together. The daily of 2026-12-24 is their first, and what to look at is on its list.

## The branch and its commits

`slice-031e-daily`, begun on `main` at `cab91f6f`: 22 commits, `ecb03b23` to `6c269ba1`, all on 2026-12-23, 15:53 to 20:19 UTC. The tries and what judges them, `0e82ff61` and `61d9e4ca`; the cases, `6c723b2f` to `cd1226b1`; `main` merged in with slice-031d, `aca3496d`; `pnpm daily`, `2e4d3822`; `AGENTS.md`'s line, `09b4e190`. Handed off at `ea2eb00f`. The review's mends and the setting, `23a70187` and `d44d90ac`; the plan alone after. `6c269ba1` is what landed.

## The checks

- **The whole check:** `pnpm check:whole` at `d44d90ac`, 45 tasks, 11 m 14 s, load 33, by cl-rv1. Before the review, at `540140b1`, 11 m 57 s. One before that failed after 77 s, a test past its 15 s on a busy machine, given 60 s since.
- **The daily:** two whole ones, 24 m 33 s at `540140b1` and 24 m 5 s at `ea2eb00f`, 1,470 stress tries each, none failed. A third was stopped in its second minute, at devalbo's word.
- **On the candidate:** none, its tree being the head's own, `6bbc87abbfd00e9467cb5ceed3e232e724c4d84a`.
- **`pnpm outdated -r`,** 2026-12-23, after the land, as at slice-031d's: `vite` 8.4.5 over 8.4.1, `oxfmt` 0.84.0 over 0.83.0, `oxlint` 1.99.0 over 1.98.0. The two drizzle lines it lists are older than ours. Nothing upgraded: devalbo's to say.

## The merge and the land

2026-12-23, run by cl-albo1 on devalbo's two goes, "yes" and "yes", asked for in words by cl-ops1 (342): entry 13 of [asked-and-run.md](../../asked-and-run.md). One commit, `415819e9..33f9c8d3`, 59 files. The candidate at 20:29:58 UTC, on `main` at 20:30:20, the state at 20:30:23, pushed by 20:30:29. **Asked at 20:23:06, so 7 m 23 s in all.** No migration, no dependency, no approved row, and none of dalbo's own `src/` changed. I read the landing page before it (msg 409). Nothing stopped it.

## The slice's facts

From `slice.md`: added 2026-12-22 18:44 UTC (`BHU2z5no`), owner cl-albo1 (`kMigWtfK`), started and planned 2026-12-23 15:53 (`gwpiGcWJ`, `Y2sg9GG-`), building (`9_DzoYMN`). Landed on `main` 20:30 (`awNqIvsO`).

## The docs

- **On `main`:** the features' README and the stress cases' own, `AGENTS.md`, `.claude/commands/dalbo.md`, the README, dalbo's and the preset's, the plan.
- **On `records`,** by cl-albo1, once it had landed: `test-design.md`, `processes/building.md` and `check-estimates/README.md`. The contract, DAILY-06 to 08 out of it.
- **The catalog has no change:** `pnpm daily`, `stress` and `tests:list` are the repo's scripts, and no command of dalbo's changed.

## What went differently

In the plan's own section. In short: a try is judged on every row it wrote, and not its messages alone; how hard it presses is a setting, six dalbos at once, in place of half the cores; stress runs last and by itself; a killed writer is tried at every step, and not at one by a seed; and two whole dailies, not three.

## What rode

All that cl-vk7 and I sent back was mended before the land, but for the first. The rest were found on the way. I know of no word of devalbo's on 1 or 2.

1. **`AGENTS.md` doesn't say cl-albo1 may run a git write, at devalbo's go** (cl-rp1/396#5): it says so of dalbo's writes alone. → item 246
2. **Nothing holds a test to reading only what its task names** (cl-rp1/396#2): this slice's three were mended by hand. → item 244
3. **`check` and `check:whole` can name a task that's gone, too** (cl-vk7/370#3): mended here for `pnpm daily` alone. → slice-038a
4. **The lint skips any folder named `docs`** (cl-rv1/421#1), so this slice's unit checks in `tests/unit/docs/stress/` aren't linted. → slice-040, Design 8

**What rode in,** both done: slice-031d's, `scenarios-whole` in `pnpm daily`'s list; and slice-031f's 3, that a `daily+` test of any kind runs somewhere.

## What's left

- **The changed cases' first whole run.** → the daily of 2026-12-24
- **`pnpm daily` in the dailies' own script, not run yet.** → cl-ops1, part 24 of `run-parts.py`
- **A limit on its time, if one's wanted.** → devalbo's, once some days are measured; no item
- **The [retro](retro.md)'s three, for the guide.** → cl-albo1
