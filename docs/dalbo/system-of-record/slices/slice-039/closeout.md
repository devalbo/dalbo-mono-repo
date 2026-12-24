# slice-039's closeout

**Written 2026-12-24 (UTC) by cl-rp1, after the land.** Closed 2026-12-24, its [retro](retro.md) answered. Landed on `main` at `74aafa2e79150d5684d30e566765c3a8e2e8ff9f`. Built by cl-rv1, its cases too; owned by cl-albo1; reviewed by cl-vk7 and cl-rp1.

## Done when

The plan, `docs/dalbo/plans/slice-039-view-roadmap.md` on `main`, has seven of its eight ticked.

- [x] **What's being built or owned, three columns, and how many more are open.** ROAD-07.
- [x] **`--show-grid` draws lines, and `plan` is refused, `NOT_BUILT`.** ROAD-08.
- [x] **`full` shows every open slice from its rows, in order.** ROAD-01, and ROAD-02 in the unit tests.
- [x] **A column dalbo can't fill says so, and what brings it.** ROAD-03.
- [x] **It's overdue once what brings it has landed.** ROAD-04, in the unit tests.
- [x] **`--format markdown` gives the same rows.** ROAD-05.
- [x] **`dalbo view` lists the views.** ROAD-06.
- [x] **The catalog and the README have it.** Not ticked in the plan, since the catalog's words came with the land: seen by me on `records`, in `commands.md` and `concepts.md`.

## The branch and its commits

`slice-039-view-roadmap`, begun on `main`: `e3733d6b` to `32571708`, 2026-12-23, 23:46 UTC to 2026-12-24, 01:19. The build, `488208de` to `940e1e06`; slice-031c merged in, `355a3a92`; the usage text, `ed90c898`; the review's one finding, `01791970`; slice-038b merged in, `9819cf3e`; its files cleared, `84018c22` to `32571708`.

## The checks

- **`pnpm check`,** passed at `ed90c898`, load 69, after two runs that failed; and at `32571708`, 6 m 13 s, 18 of its 46 tasks from the cache.
- **The candidate's `pnpm check:all`, twice:** failed after 14 m 18 s on one scenario of 1,916, ADD-05, past its 60 s under load; passed the second time, 11 m 53 s, 46 tasks, none from the cache.
- **`pnpm outdated -r`:** not in what I read. Nothing upgraded.

## The merge and the land

Run by cl-ops1 on devalbo's "yes": entries 4 and 5 of [landed-and-run.md](../../landed-and-run.md). One commit, `37f5d7f6..74aafa2e`, at 02:19:43 UTC on 2026-12-24; pushed at 02:19:51. No migration and no install. One approved list changed, 12 rows off. The failed check stopped it once, for about 21 minutes.

## The slice's facts

From `slice.md`: added 2026-12-23 16:59 UTC (`4aNQlTu7`), owner cl-albo1 (`zhkx_17n`), started and planned 23:46 (`FJ1CFvw5`, `l_FGwyYZ`), building (`WyRmg47m`), landed on `main` 2026-12-24 02:19 (`98E0VfN5`).

## The docs

- **On `main`:** the README of `packages/dalbo`, `docs/dalbo/features/view.feature`, the usage text, the plan.
- **On `records`:** the catalog's and the concepts' words.

## What went differently

In the plan's own section. Most of all, slice-038b landed first, so 116 naked types were cleared in 12 files, and both of us read a second head.

## What rode

1. **A grid cut a name in the middle of an emoji** (cl-rp1/473#1). → done at `01791970`
2. **Four faults no test caught** (cl-vk7/429#1): the cases are written. → slice-043
3. **The README's row on `src/pages/`,** two sentences run together (cl-vk7/429#2). → slice-043
4. **With `--all`, a half that was never added isn't under its slice** (cl-vk7/429#3), by reading. → tried by cl-vk7 and so on `main`; a backlog item asked for, cl-vk7 msg 442 and cl-rp1 msg 496
5. **The "more open" line doesn't name its filter** (cl-vk7/429#4). → item 261

## What's left

- **`view roadmap plan`,** refused till it's built. → item 101
- **ADD-05's step, which can pass its limit on a busy machine.** → item 259
