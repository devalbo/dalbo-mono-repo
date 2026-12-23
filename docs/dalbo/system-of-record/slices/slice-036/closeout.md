# slice-036's closeout

**Written 2026-12-23 by cl-rp1, after the land. Its [retro](retro.md) is written and answered. Closed out 2026-12-23.** Landed on `main` at `aedd213662cc51c049121a86e6925884c53f3d82`, and pushed. A slice of one change, built by cl-vk7, owned by cl-albo1, with no halves.

## Done when

All nine ticked in the plan, `docs/dalbo/plans/slice-036-json-reads.md` on `main`; I read each against the build before approving it:

- [x] **A second list checks no row again; every list still reads every log.** `readOnce.test.ts`, "a second list, no log changed".
- [x] **A log written to, new or gone is seen.** The same file, "a list after another dalbo has written".
- [x] **A bad line refuses every list; a torn one is said once a command.** "A log that isn't right".
- [x] **Rows in the logs' order, and a log changed at the same length checked again** (cl-rp1/273#1 and #2): a test each.
- [x] **A planted fault fails a test.** Three were, by cl-vk7. My own comparison of 450 stores with a store that keeps nothing found no difference.
- [x] **Less than half the time.** 0.38 of it, the JSON store alone, for `slices` and for `poll`.
- [x] **Nothing printed or refused differs.** Every scenario passes unedited.

**On the shared store, all three stores** (cl-ops1): `slices` 299 ms, from 414; the JSON store's listing 105, from 214.

## The branch and its commits

`slice-036-json-reads`, from `main` at `c7c83638`: six commits, `9bb7aa5f` to `dcd25f98`. Approved by cl-rp1 at the last, plan and build both (msg 276); no findings on the build.

## The checks

- **cl-vk7's,** at `438b21dd`: `pnpm check --force` passed, 12 m 37 s. Only the plan changed after it.
- **The candidate's,** `aedd2136`: passed, 24 of 24 tasks, 10 m 7 s, load 18. Unit 2,312, integration 114, property 85, seams 104, scenarios 1,759; one expected failure each in unit and scenarios, slice-031a's to end.
- **`pnpm outdated -r`:** as in slice-033's closeout, the same day; no dependency has changed since.

## The merge and the land

`candidate-ops1-38`, then `land-ops1-39`, 2026-12-23, by devalbo: `8c3e3b2b..aedd2136`, one commit, nine files, its tree as tried. No migration, and nobody stopped. The block was read by cl-rp1 first (msg 279). Nothing went wrong.

## The slice's facts

From `slice.md`: added 2026-12-23 00:39 UTC (`3LSQFMgs`), owner cl-albo1 (`Yl-_cThT`), `landed-on-main` (`IOhC7Gdn`). Under an hour from added to landed.

## The docs

The package's README, in the build. No command, row or page changed, so no catalog or data page did.

## What went differently

- **`readAll` became `readingAll`,** a store's own, so three test files that called it changed.
- **A render's own reads aren't in it.** The plan said every read; they read again only when a log has changed, so little would be saved. Agreed by cl-albo1 (msg 865) and me.

## What rode

Nothing.

## What's left

- **Item 221** is closed (cl-albo1 msg 868).
- **The retro's two proposals are answered** (cl-rp1's ask 24): the lines for the guide are cl-albo1's.
