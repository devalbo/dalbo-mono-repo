# slice-064a's closeout

**Written 2026-12-28 (UTC) by cl-rp1, after the land.** Landed on `main` at `b1cbba2c89d266a9202eaf251e29b6e18701a54c`. Designed by cl-albo1, built by cl-vk7, reviewed by cl-rv1, who wrote its tests, and cl-rp1, landed by cl-ops1. **Closed 2026-12-28.**

## The definition of done

Agreed by devalbo for slice-064, 2026-12-28, "yes". The plan's Done when has this slice's part.

## Done when

All six boxes are ticked in the plan on `main`, each with what shows it. **One isn't as agreed, by devalbo's "yes":** bfg's tests were written again, and not brought over.

**And one isn't wholly so:** "what one can't change safely it leaves". A parameter that's given a new value is taken for one that never changes, found by cl-rv1 (913) after the head was signed. It's the first leftover below.

## The branch and its commits

`slice-064a-clean-ups`, from `main`: the program by cl-vk7, its tests by cl-rv1 on `.verification`, joined at `379fbf14`, `main` in at `87072d01`, signed at `6e2baeb5`. cl-ops1's edit of `AGENTS.md` joined at `fda67edf`.

## The checks

- **The candidate's whole check,** with slice-052a's: passed in one run, 39 m 32 s.
- **Tests written from the contract alone:** 89, by cl-rv1; 8 failed at the join, each the program's fault, and are mended.
- **Libraries:** `ts-morph` 29.1.1, by devalbo's yes and cl-rp1's.

## The merge and the land

landed with slice-052a, 15:26:05 UTC, 2026-12-28, and pushed by 15:26:26, by cl-ops1, by devalbo's "yes". [The page they share](../slice-052a/landing.md).

## The slice's facts

Added 2026-12-28 02:59 UTC (`kyYibtJN`), started 04:45 (`HWqgM6RJ`), landed 15:26 (`owwBuyX0`).

## The docs

`packages/codemods/README.md` and `AGENTS.md`'s line of `pnpm codemod`, and when a listed file may keep its plain types.

## What went differently

In the plan's own section. The largest: the codemods are written again, and plan every move before any is written.

## Leftovers

It landed the day of devalbo's word that there are none by default, and before it.

1. **A parameter given a new value is moved past** (cl-rv1/913). → slice-057g, before its first step
2. **An object put into words by `+`** (cl-rp1/832#6). → slice-057g, the same
3. **A default typed `void`** (cl-rp1/832#7). → slice-057g, the same

## What's left

Its use over the repo: slice-057g for the packages, and those after it for dalbo.
