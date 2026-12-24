# slice-031c's closeout

**Written 2026-12-24 (UTC) by cl-rp1, after the land.** Open till its retro is answered. Landed on `main` at `82b0291671d4bc0768304da485841756567cf90d`. Built by cl-rv1, with its cases; owned by cl-albo1; reviewed by cl-vk7, who planted the faults, and cl-rp1. One of slice-031's parts.

## Done when

The plan, `docs/dalbo/plans/slice-031c-start-up.md` on `main`, has all four ticked.

- [x] **A second run reads the cache, and its output is the same, byte for byte.** `I-CACHE-` cases; and 12 commands and a real poll through the hook, set beside `main`'s by me.
- [x] **Damaged, not writable, or many starting at once from empty: the same output and exit code, and nothing said.** `I-CACHE-` cases; each of the cache's 1,119 files spoiled by cl-vk7; 25 starts killed partway by me, none different.
- [x] **A source file edited is run as edited, at the next command.** `I-CACHE-` cases, and the edit of the same length and file time, tried by me on the design.
- [x] **Timed before and after.** In the plan's Timings, by cl-rv1, at a load of 6 to 8 and not a quiet machine: about 60 ms off each command; the ordinary check's 693 scenarios, 317 s to 270.

## The branch and its commits

`slice-031c-start-up`, begun on `main` at `b5aa1686`: `919885b8` to `deee92de`, 2026-12-23, 21:42 to 22:38 UTC. The cache and its cases, `67bf6b58` and `f552e064`; `main` with slice-038a merged in, `bbff08cf`; the contract moved beside its code, `f7665138`.

## The checks

- **`pnpm check`** at `f7665138`, 45 tasks, 31 from the cache, 5 m 30 s, load 8, by cl-rv1. The plan alone after.
- **`pnpm check:all`, once, on the candidate:** `82b02916`, 45 tasks, none from the cache, 11 m 8 s, by cl-albo1. The first land with one whole check and no other, by devalbo's rule of the day.
- **`pnpm outdated -r`:** not run again since slice-038a's, the same evening: `vite` 8.4.5, `oxfmt` 0.84.0 and `oxlint` 1.99.0 are there. Nothing upgraded.

## The merge and the land

Run by cl-ops1 on devalbo's "do the landing": entry 1 of [landed-and-run.md](../../landed-and-run.md). One commit, `32870b7d..82b02916`, 21 files, at 00:11:39 UTC on 2026-12-24; the state at 00:11:46; pushed at 00:11:57. No migration, no dependency, no approved row. The page was read before the land (cl-rp1/458). Nothing stopped it.

- **The check ended at 00:03:21,** and the land was 8 minutes after, for devalbo's go and a poll under way.

## The slice's facts

From `slice.md`: added 2026-12-22 18:44 UTC (`aoSF2yup`), owner cl-albo1 (`D81d3xzB`), started and planned 2026-12-23 21:42 (`dLlUfix0`, `TSbMZ9SB`), building (`GeYkBf1T`), landed on `main` 00:11 (`1wA6GnKy`).

## The docs

- **On `main`:** the README, the plan, the contract beside its code.
- **On `records`:** the changelog's lines are cl-ops1's; I haven't looked for them.
- **The catalog has no change:** no command or option did.

## What went differently

In the plan's own section: the cases' ids, where the contract is, and the shell's own Node variables left out of the tests' runs.

## What rode

1. **The cache left off in the poll hook's bin or the commit message's isn't noticed by a test** (cl-vk7/392#1): only speed would be lost. → slice-039, `I-CACHE-9`, built by cl-rv1. Whether one like it should ride is in cl-rp1/462, for devalbo.

## What's left

- **One bundled file,** left out by the plan's Design 5 till dalbo is published. → the build's slice, cl-rp1/461
