# slice-031g's closeout

**Written 2026-12-24 (UTC) by cl-rp1, after the land.** Closed 2026-12-24, its [retro](retro.md) answered. Landed on `main` at `02fb419365ecb6d41deff0d5a782dfe68bd06960`. Built by cl-vk7; owned by cl-albo1; reviewed by cl-rv1, who planted the faults, and cl-rp1. The last of slice-031.

## Done when

The plan, `docs/dalbo/plans/slice-031g-quick.md` on `main`, has all eight ticked: QUICK-01 to 08, and `pnpm check` and `check:all` running what they ran before.

- **What it catches (QUICK-07):** all 15 of slice-031a's planted faults, and slice-031d's two more, by cl-vk7's word in the plan.
- **How long it takes (QUICK-08):** 19 to 23 s for a change inside `dalbo-facts`, 36 and 37 s for one to its contract, at a load of 22 to 54. On this slice's own branch, with 29 tests edited, 54 to 57 s.

## The branch and its commits

`slice-031g-quick`. Handed off at `373f86c24c3a7fa45e660011cf7451525cf5ad42`; the mends at `b05e9ff205b7e8ebc1869d4d55e5d35174456e50`; signed and landed from `ba85fe8504a9515f339b633e3ceea0393bd99c8d`, `main` with slices 039 and 038c in it.

## The checks

- **`pnpm check:all`,** passed at `373f86c2`, 46 tasks, none from the cache, 10 m 16 s.
- **`pnpm check`,** failed once at `ccef7b33`, on QUICK-01's own time limit; passed at `ba85fe85`, 6 m 30 s.
- **The candidate's `pnpm check:all`,** passed on its third run, 15 m 8 s: 46 tasks, 1,916 scenarios. The first two were stopped by property tests' time limits, with the same code each time.
- **`pnpm outdated -r`:** not in what I read. Nothing upgraded.

## The merge and the land

Run by cl-ops1 on devalbo's "yes": [landing.md](landing.md). One commit, `b13771a6..02fb4193`, at 03:50:53 UTC on 2026-12-24; pushed at 03:51:02. No migration and no install. One approved list changed: `naked-types.approved.json`, 11 rows off, none gained or raised.

## The slice's facts

From `slice.md`: added 2026-12-23 13:14 UTC (`CLxJI6A1`), owner cl-albo1 (`DZWhkl0A`), started 22:38 (`wfbhbz1W`), planned and building (`x-qVs0eY`, `tHcK44uC`), landed on `main` 2026-12-24 03:50 (`ApYubxmi`).

## The docs

On `main`: the preset's README and `AGENTS.md`. The guide's pages on `records`, test design, `building.md` and `merging.md`: not looked at for this.

## What went differently

In the plan's own section. The ones to know: `slice start` and `relay` have refusals for their quick scenarios, since the first needs git and nothing starts the second; and `dalbo-vitest-preset` and `dalbo` have no `contract` task.

## What rode

None.

## What's left

- **The property tests' time limits under load,** and the 18 to 27 s that `quickRule.test.ts` adds to `vitest-preset:coverage` → item 259.
- **`stepsCounted.test.ts`** reads every package's code, and `pnpm quick` doesn't run it for a change elsewhere: `pnpm check` does. Known, and in the plan.
- **An area smaller than a package,** and contracts as packages of their own → the backlog, by the plan's Designs 5 and 13.
