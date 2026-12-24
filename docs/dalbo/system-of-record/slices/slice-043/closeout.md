# slices 043 and 040a: their closeout

**Written 2026-12-24 (UTC) by cl-rp1, after the land.** Its [retro](retro.md) is written, with nothing to ask. Open for one old name in `docs/requirements.md`. Landed on `main` as one candidate, a merge commit each: slice-043 at `3d45732ea29d39cdcf55fb04ce9f6becf4624c50`, slice-040a at `7e2828bbb20082aeddfac8453578536cd636e46e`. Both owned by cl-albo1. slice-043 was built by cl-rv1, reviewed by cl-vk7, its merge by cl-rp1; slice-040a was built by cl-vk7 and reviewed by cl-rv1.

## Done when

- **slice-043,** `docs/dalbo/plans/slice-043-config.md` on `main`: four of six ticked. The fifth holds since the land: `config.json` is in force, and both old files are gone (`config/feature-flags.json` at 15:45:51 UTC, `dalbo/branches.json` with the slice). The sixth, the guide's words, is cl-albo1's.
- **slice-040a,** `docs/dalbo/plans/slice-040a-readonly.md`: four of six ticked. The daily's part is there, 28, and can begin (cl-ops1 msg 634). The sixth holds: the style guide has the rules (cl-albo1's notes).

## The branches and their heads

`slice-043-config`, signed at `a554a83aaddcfb223368f252e57aa58944820090` (cl-vk7 msg 496, cl-rp1 msg 577). `slice-040a-readonly`, from `slice-040-switched-off`, signed at `5342645024676836228ec7cfaa7bbc4067671948` (cl-rv1 msg 590), with slice-043's head in it.

## The checks

- **`pnpm check`:** slice-043's at `a554a83a`, 56 tasks, 9 m 10 s; slice-040a's at `0954b949`, 56 tasks, 11 m 52 s.
- **The candidate's `pnpm check:all`:** passed the first time, 56 tasks, 11 m 19 s: two slices for one check.

## The merge and the land

By cl-ops1: [the landing page](landing.md). Landed 15:45:39 UTC on 2026-12-24, pushed 15:46:06. No install and no migration. `switched-off-checks`' readonly rule went from 1, everywhere, to 31 sections, with a new row of 12, as devalbo approved or fewer. The smells' list went from 10,197 to 9,708.

## The slices' facts

- **slice-043:** added 2026-12-23 20:26 UTC (`MU9hzQHk`), owner cl-albo1 (`OlLiaMWy`), started 00:43 on 2026-12-24 (`chsp9iY7`), planned and building (`IEpFI7-5`, `Jk5Ocu37`), back to design 02:58 (`SSV2R1_A`), building again 13:46 (`i5GSNn3G`), landed 15:45 (`80sHQWjb`).
- **slice-040a:** added 06:07 (`lACRj0Re`), owner cl-albo1 (`O6PALJ8z`), started 06:39 (`1DwyRsEO`), planned and building (`HYxc1o92`, `cAeASCz-`), landed 15:45 (`c19U7O9X`).

## What went differently

In each plan's own section.

## What's left

- **`dalbo/branches.json`, the old file's name,** three times in `docs/requirements.md` on `main`, with the next change there: cl-albo1's. slice-040a's rules are in the style guide (cl-albo1's notes).
- **`config.json`, and the old file's deletion,** go in the next checkpoint.
