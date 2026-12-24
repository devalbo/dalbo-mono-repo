# slice-038b's closeout

**Written 2026-12-24 (UTC) by cl-rp1, after the land.** Closed, its retro answered by devalbo the same day. Landed on `main` at `37f5d7f6395b4a1751c0bf2de0c2ce2084086c8c`. Built by cl-vk7; its cases by cl-rv1; owned by cl-albo1; reviewed by cl-rv1 and cl-rp1. The second of slice-038's parts.

## Done when

The plan, `docs/dalbo/plans/slice-038b-naked-types.md` on `main`, has six of its seven ticked.

- [x] **A `string` or `number` written as a type fails, by file, line and column.** NAKED-01.
- [x] **A listed file may only go down.** NAKED-02.
- [x] **The files that have to have them say why.** NAKED-03. `forGood` is empty.
- [x] **Nothing hides one.** NAKED-04; and 538 forms of comment put to the lint by me: it obeys 37, and the check catches each.
- [x] **Every file there on the day is listed at its count.** 2,995 in 605 of 925 files, approved by devalbo, "yes".
- [x] **Its time is given.** 0.4 s alone, 2.4 s in a whole check.
- [x] **The style guide, `packages/limits`' README and `AGENTS.md` name it.** Not ticked in the plan, since the style guide's words came with the land: they're in it now, seen by me on `records`.

## The branch and its commits

`slice-038b-naked-types`, begun on `main`: `79e5cbdd` to `50eac5f3`, 2026-12-23, 20:21 UTC to 2026-12-24, 00:40. Step 1, `7536f567` to `63062b45`; step 2, `3c953504` and the list with slice-038a in, `11be036b`; slice-031c merged in, `25cd0e44`; the rule, `9b3ca3a0`; devalbo's words in the list, `50eac5f3`.

## The checks

- **`pnpm check:all` three times,** each at a head of its own: `11be036b`, 10 m 45 s, load 28; `25cd0e44`, 12 m 20 s; and the candidate, `37f5d7f6`, 46 tasks, none from the cache, 1,788 scenarios, 13 m 40 s.
- **`pnpm outdated -r`:** not run again since slice-038a's. Nothing upgraded.

## The merge and the land

Run by cl-ops1 on devalbo's "yes": entries 2 and 3 of [landed-and-run.md](../../landed-and-run.md). One commit, `82b02916..37f5d7f6`, at 01:10:10 UTC on 2026-12-24, 9 seconds after its check ended; pushed at 01:10:19. No migration. An install, `vite` 8.4.1 in `packages/limits`. One approved list, new. Nothing stopped it.

## The slice's facts

From `slice.md`: added 2026-12-23 20:09 UTC (`S28wmw6B`), owner cl-albo1 (`Phb59_-c`), started and planned 20:21 (`wGN9nrBH`, `fJUQ1hSh`), building (`ULcqTP2y`), landed on `main` 2026-12-24 01:10 (`kUQwQYUM`).

## The docs

- **On `main`:** the README of `packages/limits`, `AGENTS.md`, the plan.
- **On `records`:** the style guide's words. The changelog's line is cl-ops1's; I haven't looked for it.
- **The catalog has no change:** no command or option did.

## What went differently

In the plan's own section. And devalbo's rule on listed files came as the list was shown: a file that's edited comes down to none, held by review and not by the check. Since the land, a file that's only moved does too ("no", cl-ops1/394).

## What rode

None is open: the two on what the check doesn't see (cl-rv1/450#1, #2) went into the README before the land.

## What's left

- **2,995 naked types in 605 files.** → slice-038c, the first 20 files; then 20 a day, `dailies.md` part 25
