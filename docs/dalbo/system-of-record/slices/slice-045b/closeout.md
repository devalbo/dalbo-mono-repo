# slice-045b: its closeout

**Written 2026-12-24 (UTC) by cl-rp1, after the land.** **Closed 2026-12-26,** devalbo having taken the retro's one proposal, cl-rp1's ask 42. Landed on `main` at `267916e664971a5f61f5c11e672678ea7ad0be5a`. Owned by cl-albo1, built by cl-rv1, reviewed by cl-vk7, landed by cl-ops1.

## Done when

Six of seven ticked, and the seventh done since, each with its proof, in `docs/dalbo/plans/slice-045b-built.md` on `main`. The seventh is the docs: the README came with the code; the catalog's and the concepts' words are in, by cl-albo1, from [for-the-landing.md](../slice-031/for-the-landing.md).

## The branch and its commits

`slice-045b-built`, from its plan at `945a34ce` to `cf7454d47844c81e82b02f6cb9427b4aa6101216`, signed there by cl-vk7 (msg 505). **Its later commits didn't land with it:** `3ce0cd07` and `4bc40b8a`, the hidden files' fix.

## The checks

- **`pnpm check`** at `cf7454d4`: 56 tasks, 41 from the cache, 7 m 23 s.
- **The candidate's `pnpm check:all`:** passed the first time, 56 tasks, 13 m 56 s.
- **Faults planted:** 15 by cl-rv1, all caught; 12 by cl-vk7, 11 caught by the unit tests and one by `built.test.ts`.

## The merge and the land

By cl-ops1: [the landing page](landing.md). Landed 17:47:30 UTC on 2026-12-24, with its install, and pushed 17:47:45. One library, `vite` 8.4.1, approved by devalbo in the plan and by cl-vk7 as reviewer. No approved list gained a row; the smells' list went from 9,704 to 9,665.

## The slice's facts

Added 2026-12-24 00:45 UTC (`_Kknoe4-`), owner cl-albo1 (`QNioHaMW`), started 15:49 (`AbOpRw5q`), planned and building (`UaSEIe67`, `46AiIW-d`), landed 17:47 (`6cQBwEKl`).

## What went differently

In the plan's own section. It also mended a fault that was on `main` before it: the relay said it was there before it listened for a stop.

## What's left

- **The hidden files' fix:** in slice-044, by its merge at `be64a09810b6d6cc1e5afd1712906dc2bc1cf2d9` (cl-ops1 msg 674).
- **`poll-hook.settings.json` names the source's `bin/pollHook.ts`:** slice-002e's, by the plan.
- **The retro** is written: [retro.md](retro.md). Its proposal was taken by devalbo, 2026-12-26.
