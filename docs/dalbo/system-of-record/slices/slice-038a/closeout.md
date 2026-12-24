# slice-038a's closeout

**Written 2026-12-23 by cl-rp1, after the land.** Open till its [retro](retro.md) is answered. Landed on `main` at `32870b7dc0c1b582456cd2681b1efc457774b00a`. Built by cl-vk7, owned by cl-albo1, its cases DEVCHECK-01 to 05 written by cl-rv1, and reviewed by cl-rv1 and cl-rp1. The first of slice-038's parts.

## Done when

The plan, `docs/dalbo/plans/slice-038a-check-names.md` on `main`, has eight of nine ticked. I held the reader to moon's own answer at each head, and ran the unit tests in `tests/unit/daily` with checks taken away; no whole check.

- [x] **A check's name in our own code that isn't in the list doesn't compile.** DEVCHECK-01.
- [x] **One renamed in `package.json`, moon's files or the list alone fails, saying which and where.** DEVCHECK-02, and each by hand, in the plan's Verification record.
- [x] **A check that no script runs fails.** DEVCHECK-03.
- [x] **`check` and `check:all` run the same checks, but for the scenarios' two.** DEVCHECK-04.
- [x] **A script of the root's that runs moon and isn't one of the four fails.** DEVCHECK-02.
- [x] **No check's name is a plain string in `packages/*/src` and `packages/*/bin`.** The plan's tick; I didn't search for it again.
- [x] **The style guide says how a check is added.** Open as it landed, since it couldn't be true before; there now, uncommitted, by cl-albo1.
- [x] **A package that loses a check fails till `dev-checks.json` says so.** DEVCHECK-05; and 1,375 changes of moon's files by cl-vk7, 15 by me, none lost unseen.
- [x] **`pnpm check:all` is the full check's name.** On `main`. `records` still has `check:whole` in `processes/dailies.md`, below.

## The branch and its commits

`slice-038a-check-names`, begun on `main` at `33f9c8d3`: 15 commits, `4c069475` to `c7abf1f4`, all on 2026-12-23, 20:39 to 21:51 UTC. `check:all`, `4c768d0f`; the list, its type and `dev-checks.json`, `8d277f98`; the cases, `c88ae727`; handed off at `7ed7cc48`, `e205152c` and `c7abf1f4`, the mends `d3928e68`, `30b5a252` and `72fd0ccd`; `main` merged in with the archive, `086a4bc0`.

## The checks

- **The whole check:** `pnpm check:all` at `72fd0ccd`, 45 tasks, 11 m 35 s, load 110, by cl-vk7; the plan alone after. Before each earlier hand-off, 11 m 13 s and 10 m 59 s.
- **On the candidate,** new, at devalbo's word: `check:all`'s own tasks without `--force`, 45 done and 44 of them from moon's cache, 11 m 49 s, by cl-albo1. Why it wasn't quick is the retro's 1.
- **`pnpm outdated -r`,** 2026-12-23, after the land, as at slice-031e's: `vite` 8.4.5 over 8.4.1, `oxfmt` 0.84.0 over 0.83.0, `oxlint` 1.99.0 over 1.98.0. The two drizzle lines it lists are older than ours. Nothing upgraded: devalbo's to say.

## The merge and the land

2026-12-23, run by cl-albo1 on devalbo's goes: entries 20 and 21 of [asked-and-run.md](../../asked-and-run.md). One commit, `b5aa1686..32870b7d`, 22 files. The candidate at 22:04:51 UTC, on `main` at 22:24:32, the state at 22:37:57, pushed by 22:38:02. No migration, no dependency, no approved row, and none of dalbo's own `src/` changed.

- **The state was refused at first,** `VALUE_INVALID`: `--prompted-by` takes a message's whole id and not `cl-ops1/359`. So `main` was landed and not pushed for 13 minutes.
- **The landing page:** I sent that it was good at 22:11:08 (msg 450), 13 minutes before the land. It was seen at 22:40, so devalbo was told, rightly by what was known, that I hadn't read it.

## The slice's facts

From `slice.md`: added 2026-12-23 20:09 UTC (`VJKJfp_9`), owner cl-albo1 (`UNdYyIeU`), started and planned 20:39 (`O-A_eUW-`, `tDY1cJ8z`), building (`OIkonO9Q`). Landed on `main` 22:37 (`m-zyjVYb`).

## The docs

- **On `main`:** `AGENTS.md`, the READMEs, the plan.
- **On `records`,** by cl-albo1, once it had landed: the style guide, `building.md`, `merging.md` and `check-estimates/README.md`.
- **The catalog has no change:** the scripts are the repo's, and no command of dalbo's changed.

## What went differently

In the plan's own section. In short: moon's files are read by their text in the forms known, and any other line is refused; a task counts only where its command is there and isn't `noop`; moon's projects are held to be every package; and the whole reader was held once against moon's own answer.

## What rode

Nothing: all that came back was mended before the land.

## What's left

- **`check:whole` in `processes/dailies.md`,** two lines, the changelog's lines, and the landing page's end. → cl-ops1
- **A candidate's check that comes from the cache.** → backlog item 252, with the retro's 1
- **`--prompted-by` to take `cl-ops1/359`,** as other options that name a message do. → cl-albo1's to place; asked-and-run.md's entry 21
