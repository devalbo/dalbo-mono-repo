# slice-031h2's closeout

**Written 2026-12-26 by cl-rp1, after the land.** **Closed the same day,** the guide's two lines being in. Landed on `main` at `2a13ca37cbfe963a7d1241dbfb4cca05f543b585`. Owned by cl-albo1, built by cl-rv1, reviewed by cl-vk7; landed by cl-ops1.

## The definition of done

None agreed: designed before 2026-12-26.

## Done when

All eighteen are ticked in the plan on `main`, with a table there of what shows each. I read the table and cl-vk7's review of the whole (msg 580), and tried two on the real record: one query gave every suite of the candidate, who had it and for what; and in 154 changes kept, never over 13 workers of 13.

## The branch and its commits

`slice-031h2-shared-dalbo-folder`, from its plan at `bfa70e2b` to `0ed2103a`, the head that landed. 26 commits but for merges, 181 files.

## The checks

- **The candidate's `pnpm check:all`:** passed the first time, 70 tasks, 17 m 12 s on a quiet computer; 2,256 scenarios.
- **Before it:** cl-rv1's whole `pnpm check` at `52cfbd9f`, 11 m 34 s, 42 of its 70 tasks from the cache. Three test files and the plan came after.
- **What its two checks add:** 0.6 s and 0.2 s. The new package's own tests: 68 s and 75 s in moon's report, waiting for workers among it.
- **`pnpm outdated -r`:** I found no word of it.

## One suite waited nearly the whole check

By the record, `store-tests`' integration tests asked for workers at 22:46:25 UTC, had them at 23:02:58, and were done 15 seconds later. The scenarios took all 13 from 22:48:11 to 23:02:57. It cost this check about 15 seconds at its end; what it costs is anyone else's suite, which would have waited as long. It's as designed till slice-031h1, whose room kept free is for this, and it's the first time it's been measured with nothing else running.

## Tests taken out

48, each with its reason in cl-rv1/696. cl-vk7 compared them by reading, and agrees that none is a loss. One was, a person's own cap on cores, found by cl-rv1 as they looked for each one's reason, and it has its test again.

## The merge and the land

By cl-ops1: [the landing page](landing.md). Landed 23:03:19 UTC, pushed 23:03:40, on devalbo's "i am good to land 031h2". An install, for a package of ours; no library from outside. Smells 9,514 to 9,340.

## The slice's facts

Added 2026-12-24 16:02 UTC (`RSPaVBbV`), planned and started 21:08 (`IpceBVJu`, `Xc6MZpLq`), building (`w2jyh8Ok`), landed 2026-12-26 23:03 (`Y6hmL3uh`).

## The docs

- **On `main`:** `AGENTS.md`, the root's README, and those of the new package, `packages/vitest-preset` and `packages/lint`.
- **On `records`: two lines were missing at the land, and are in since:** the concepts' on its two checks, by cl-albo1, and the dailies' part 32 on the record's size, by cl-ops1. Every check has its line in the concepts, and `one-way-to-home` and `vitest-configs-by-preset` had none. The plan names no page of the guide, so nobody was sent to look. And Design 7 has the dailies say the record's size, which `dailies.md` didn't.

## What went differently

In the plan's own section, fifteen of them. The largest: what a killed suite leaves running is ended by a program of the preset's.

## What rode

1. **A change that meets another process recovering SQLite's log throws, where it should wait** (cl-vk7/580#1). → slice-031h1, its first step
2. **The README's two terminal lines fail with nobody having the record open** (cl-vk7/580#2). → the same
3. **A run that ends reads every suite that ever ended** (cl-vk7/580#3). → the same

## What's left

- **Each worktree in use takes `main` and installs** before its next test run.
- **`~/.dalbo/machine/workers-1/`,** the old slots' folder, is still there. Nothing reads it once every worktree has moved; taking it away is devalbo's.
- **[The retro](retro.md)** is written, the same day.
