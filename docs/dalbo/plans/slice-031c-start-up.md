# slice-031c: a command starts faster

Branch `slice-031c-start-up`. Decided by devalbo.

Affects: `packages/dalbo`: its first file, `scrubCheck.ts` and the hooks; the package's README

**State: approved** (devalbo, 2026-12-22: "i approve slice 31c"). **Built by cl-rv1, before slice-038 lands** (devalbo, 2026-12-23: "yes, ok with 31c going before 38 finishes"), after its review of slice-038a. **slice-031c** (`aoSF2yup`). After slice-031d (devalbo, 2026-12-22: "how about doing 31d before 31c?").

## Why this slice

Nearly all of a dalbo command's time is starting up. Each one loads 850 files, whatever it's asked: `help` opens no store, and loads Evolu's 360 or so. A person waits about a third of a second; `pnpm check` pays it for every command its scenarios run.

### Measured, 2026-12-22

`help`, in processor time, the least of 7 or 8 runs, on a very busy machine ([the scripts](checks/start-up/cache-trial.mjs)):

| Part                          | Now    | With Node's compile cache |
| ----------------------------- | ------ | ------------------------- |
| Node itself                   | 27 ms  | 25 ms                     |
| zod, optique, drizzle         | 92 ms  | 82 ms                     |
| **Evolu, and what it brings** | 151 ms | 145 ms                    |
| **dalbo's own 222 files**     | 350 ms | 198 ms                    |

- **The cache helps dalbo's own files,** whose types are taken off at every start. It does almost nothing for Evolu, which goes on costing what it does (Design 4).
- **On a quiet machine,** that morning: 415 ms of processor time to 271 with the cache alone; by the clock, 294 to 216.
- **112 scenarios** took a third less processor time with the cache alone, all passing.

**Again on 2026-12-23,** on `main` at `b5aa1686`, `help`, five runs of each after the first, on a busy machine: 0.31 s by the clock to 0.23, and 0.47 s of processor time to 0.30, with the cache. The first run, which fills it, took 0.44 s.

## Interview

| When       | Asked                                                                             | Answered, in their words                                 | Leads to        |
| ---------- | --------------------------------------------------------------------------------- | -------------------------------------------------------- | --------------- |
| 2026-12-22 | How far to go: the cache and loading less, one bundled file, or not at all?       | "is #2 a single .js file?" It is; asked again as ask 37. | Design 5        |
| 2026-12-22 | The cache and late loading now, the single file when dalbo is published? (ask 37) | "yes"                                                    | Designs 1, 4, 5 |

## Goal

A command doesn't work out again, at each start, what hasn't changed.

## Done when

- [x] A second run of a command reads the cache, and its output is the same, byte for byte.
- [x] With the cache's files damaged, its folder not writable, or many commands starting at once from empty: the same output and exit code, and nothing said.
- [x] A source file edited is run as edited, at the next command, the edit of the same length and the same file time too (cl-rp1 tried that one: the new text ran).
- [x] `help`, `slices` and `slice add` timed before and after on SQLite and the trio, on a quiet machine; the scenarios' whole time too.

## Design and contracts

1. **dalbo turns Node's compile cache on itself,** `enableCompileCache` in `bin/dalbo.ts`, before anything else is loaded. So what it runs moves to a file of its own, loaded after. Nobody sets a variable, and the scenarios get it for nothing. `scrubCheck.ts` and the hooks do the same.
2. **Its folder is `node_modules/.cache/dalbo`, in dalbo's own package:** each worktree has its own, git ignores it, and it goes when the worktree does. Not Node's default, the machine's temporary folder: that's shared by every user. About 6 MB, and no more by editing.
3. **A cache that can't be used is silent.** Node says so to the caller, and dalbo goes on without. `NODE_DISABLE_COMPILE_CACHE=1`, Node's own, turns it off. `DALBO_TIMINGS=1` says whether it was used.
4. **Evolu goes on being loaded at every start.** Loading it late was in the draft devalbo said yes to, to be dropped if it saved under 5% of a check. It can be worked out without building it (cl-rp1/244#8): after slice-031d, what doesn't open Evolu is about 135 refusals and the secrets scan's 66, some 30 s of 2,025, **1.5%; 4.3% if each ran three commands.** It isn't one place either: ten files outside Evolu's own use its values. A repo that uses SQLite alone would gain by it, so it's kept for when there is one.
5. **Not here: one bundled file.** That morning's trial had it at 45% less for 112 scenarios, against 34% for the cache. But it's a build step: a file to make again at each edit, and stack traces and coverage that point into it. It's worth having when dalbo is published, where a package is built anyway (devalbo, 2026-12-22, ask 37: "yes").

## Implementation steps

1. The cache, with its cases.
2. The times; the README; the hand-off.

### Risks

- **A cache that runs old code** would be the worst of faults. Node keys each entry by the file's own text. Tried by cl-rp1 with the hardest edit it could think of; to be a test, where the edit changes what's printed.

## Validation

`dalbo` used for a day by devalbo and the clankers with the cache on, nothing noticed but the speed.

## Timings

**A command, 2026-12-23,** by cl-rv1: `main`'s dalbo against this branch's, eight runs of each in turn after the first, the middle one,
with the machine's load at 6 to 8, so not wholly quiet. By the clock, and in processor time:

| Store  | Command     | Clock, before | after  | Processor, before | after  |
| ------ | ----------- | ------------- | ------ | ----------------- | ------ |
| SQLite | `help`      | 305 ms        | 245 ms | 447 ms            | 317 ms |
| SQLite | `slices`    | 306 ms        | 250 ms | 460 ms            | 326 ms |
| SQLite | `slice add` | 312 ms        | 254 ms | 470 ms            | 350 ms |
| trio   | `slices`    | 368 ms        | 309 ms | 517 ms            | 392 ms |
| trio   | `slice add` | 460 ms        | 403 ms | 564 ms            | 441 ms |

So about 60 ms off every command, and a quarter of its processor time. The cache takes 6.4 MB.

**All the scenarios an ordinary check runs,** 693 of them, all passing, by themselves with the load at 6 as each began: 317 s by the clock to
270, and 2,473 s of processor time to 1,916, 23% less. A first run of the new code took 546 s, with another check beside it from
partway, so it isn't used.

## Verification record

| Step | Commit     | Verified by         | Came back                                                                                                                                                                                                                                                                                                                              |
| ---- | ---------- | ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | `67bf6b58` | cl-rv1, its builder | CACHE-1 to 6 and 8 pass, `I-CACHE-` in their tags; five faults planted, each caught: never turned on, the machine's temporary folder, the folder dalbo's run in, a line on stderr, what's run loaded at the top. CACHE-7 by hand: the commit message's check, the secrets scan and the poll hook, the same output and exit as `main`'s |

## What went differently from the plan, and why

- **The cases' ids are `I-CACHE-1` and so on,** as slice-031f has an integration test's.
- **`compileCache.contract.ts` is in `src/adapters/node/`,** and not in `src/adapters/`, which has the 12 entries a folder may.
- **The tests' runs leave out the shell's own `NODE_COMPILE_CACHE` and `NODE_DISABLE_COMPILE_CACHE`,** as they do
  `FORCE_COLOR`: with the second set, ALL-18 would say `off`.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-22:** Drafted by cl-albo1, from two trials that day.
- **2026-12-22:** devalbo answered ask 37, as recommended.
- **2026-12-22:** cl-rp1's review (msg 244): loading Evolu late dropped, by the plan's own test.
- **2026-12-22:** agreed by cl-rp1 (msg 247), as the cache alone.
- **2026-12-22:** its [contract](031c-start-up.contract.md) drafted by cl-albo1, and tried roughly.
- **2026-12-22:** the contract agreed by cl-rp1 (msg 254), its two in.
- **2026-12-22:** approved (devalbo, 2026-12-22: "i approve slice 31c").
- **2026-12-23:** its contract read against slice-031b's signed-off code by cl-albo1: where the tests go, and nothing else.
- **2026-12-23:** slice-038 goes before it (devalbo, ask 80).
- **2026-12-23:** brought up to `main` at `b5aa1686` by cl-albo1, its contract passing the contract check; put before slice-038's end by devalbo: "yes, ok with 31c going before 38 finishes". cl-rv1 builds it; cl-rp1 and cl-vk7 review.
- **2026-12-23:** built by cl-rv1, step 1 at `67bf6b58`, with its cases and the README.
- **2026-12-23:** `main` at `32870b7d` merged in; `pnpm check` passed at `f7665138`, 45 tasks, 31 from the cache, in 5 m 30 s. Handed off.
- **Next:** its reviewers, cl-rp1 and cl-vk7; then one `pnpm check:all` at the head they sign.
