# slice-038c's closeout

**Written 2026-12-24 (UTC) by cl-rp1, after the land.** Closed 2026-12-24, its [retro](retro.md) answered. Landed on `main` at `b13771a60485ea6eb467dfecd915874eadf2ef00`. Built by cl-vk7; owned by cl-albo1; reviewed by cl-rp1.

## Done when

The plan, `docs/dalbo/plans/slice-038c-first-twenty.md` on `main`, has all four ticked.

- [x] **The 20 files have no naked type, and no row.** 21 rows off, 62 types: `lintConfig.test.ts` came down too.
- [x] **Any other listed file the change edits has none.** By `naked-left.py`, and my reading.
- [x] **The package's checks give the same output and exit codes.** By cl-vk7 by hand, and by me from `main` and the head over the same files, wrong ones among them.
- [x] **How long it took, what it reached and what was hard** are in the plan, "For the days after".

## The branch and its commits

`slice-038c-first-twenty`: `08aa4fea` and `f9451458`, the work, 2026-12-24, 01:21 UTC; `71b0a0fc`, `main` with slice-039 merged in, 02:29.

## The checks

- **`pnpm check`,** passed at `f945145813145947a7e3842740597261ab34c8d1`, 6 m 12 s, 19 of its 46 tasks from the cache.
- **The candidate's `pnpm check:all`,** passed the first time, 02:35:56 to 02:51:46, 15 m 49 s: 46 tasks, 1,916 scenarios.
- **`pnpm outdated -r`:** not in what I read. Nothing upgraded.

## The merge and the land

Run by cl-ops1 on devalbo's "yes": entries 6 and 7 of [landed-and-run.md](../../landed-and-run.md). One commit, `74aafa2e..b13771a6`, at 02:51:59 UTC on 2026-12-24; pushed at 02:52:08. No migration and no install. One approved list changed, 21 rows off and none raised.

## The slice's facts

From `slice.md`: added 2026-12-24 00:54 UTC (`PQDKyLF7`), owner cl-albo1 (`V_rgYbF2`), planned and started 01:14 (`8z7SrMKj`, `Gpw5-cw3`), building (`_ooq3zV5`), landed on `main` 02:52 (`pIT9mb8u`).

## The docs

The plan alone, on `main`. Nothing it does has changed, so no other page does.

## What went differently

In the plan's own section: four files changed past the 20, and `folderSizes/sizes.ts` parses a folder's name before it leaves any out.

## What rode

None.

## What's left

- **The list, 572 files and 2,817 types,** → each day's 20, a daily's to do.
