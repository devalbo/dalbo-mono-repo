# slice-031, checks: faster, then sounder: notes for its design

**Kept as they were written; the plans are what holds.** The order now: 031a, 031b, 031f, 031d, 031c, and 031e any time after 031f. 031c is the compile cache alone, since loading Evolu late saved too little.

By cl-albo1, begun 2026-12-22. The slice is item 184, widened to its cluster in [backlog-clusters.md](../../backlog-clusters.md) (devalbo: "use that doc"). cl-rv1 owns the build
(devalbo, 2026-12-21: "cl-rv1").

## Measured 2026-12-22

On `slice-033-store-holding` at `bf46ff28`, whose code is `main`'s but for the contract's types; 14 cores; the load 2.8 at the start. One run each, but where a median is said.

- **The scenarios, run alone:** 7 m 59 s, 1,616 passed, 652 skipped, about eleven cores busy throughout (4,597 s of user time). So it's processor work, not waiting, and
  what's saved in processor time is saved in the check. It was 7 m 6 s inside a whole check on 2026-12-21, with 1,944 runs.
- **Where it goes,** the scenarios' own times summed: `poll` 854 s, `sliks-tx` 754, `sliks` 636, `label` 426, `sliks-owed` 286, `sliks-receipts` 278: the messages' features are over
  half of 5,726 s. By store set, 1,075 to 1,949 s.
- **A third of the runs, 542, are refusals and usage errors by their titles,** 1,729 s of the 5,726, each run on all four store sets. By title alone: not each read.
- **A dalbo command is nearly all start-up** (medians): Node alone 22 ms; `help`, which opens no store, 270; `slices` on SQLite 274; `slice add` 281 on SQLite, 416 on the trio. Each
  run reads 222 source files, takes their types off, and loads Evolu (about 70 ms alone) and drizzle, whatever the command.

**Three ways to start, tried in a scratch copy:**

| Start                                      | `help`, median | Its processor time | `sliks-owed` and `slice-set`, 112 scenarios | Their user time     |
| ------------------------------------------ | -------------- | ------------------ | ------------------------------------------- | ------------------- |
| as now                                     | 294 ms         | 415 ms             | 55 s                                        | 317 s               |
| Node's compile cache, `NODE_COMPILE_CACHE` | 216 ms         | 271 ms             | 50 s                                        | 210 s, a third less |
| one bundled file, and the cache            | 164 ms         | 213 ms             | 41 s                                        | 174 s, 45% less     |

All 112 passed each way. The whole run would fall by about as much as the user time does, since it keeps every core busy: an estimate, not run. Not tried: loading Evolu only for a store that needs it.

## To settle

The interview, and then the design. Not measured yet: the time of integration, property and the unit run beside the scenarios; what narrower cache inputs save.

## Interview, 2026-12-22

| Asked                                                                                            | Answered, in devalbo's words                                                                                                                                                                                                                                                                                 |
| ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| What does an ordinary `pnpm check` run, of the four store sets?                                  | "i think we need to reorganize the software into subpackages or something so that the core behaviors are behind a store independent interface/implementation and the store specific stuff can run their specific checks against those, but more focused on exercising the store conformance to expectations" |
| How far to go on start-up: the cache and loading less, one bundled file, or not at all?          | asked back: "is #2 a single .js file?" It is. Then "yes" to the cache and loading less now, the single file when dalbo is published (ask 37).                                                                                                                                                                |
| Does each kind of test rerun only when what it uses has changed, and do worktrees share results? | "Yes, and share results (Recommended)"                                                                                                                                                                                                                                                                       |
| How is it split?                                                                                 | "i think i'd rather do multiple subslices, but first sounder, then faster"                                                                                                                                                                                                                                   |

**What the first answer finds in the code already:** the interface is there, `FactStore`, and so is a conformance test: `tests/helpers/factStoreContract.ts`, one set of cases the unit
tests run against five stores, the memory store, SQLite, Evolu, the JSON store and the pair. What isn't: packages. The scenarios stand in for it, each command run whole on four stores.

**Added to dalbo by devalbo, 2026-12-22,** cl-albo1 their owner: slice-031a `N4c2QWxP`, slice-031b `bfAkNtqm`, slice-031c `aoSF2yup`, slice-031d `amom7XZ7`, slice-031e `BHU2z5no`, the daily suite.

**The subslices, in order** (proposed by cl-albo1 as sounder, packages, faster runs, start-up; devalbo, 2026-12-22: "how about doing 31d before 31c?", so start-up comes third; the letters follow the order):

1. **031a, sounder:** the stores' conformance test completed, with what the four-store scenarios catch today that it doesn't; expected failures name their reason.
2. **031b, packages:** the core behind the store interface, a package a store, and the command that puts them together. After slice-033 lands: it moves most files.
3. **031c, start-up:** Node's compile cache, and Evolu loaded only for a store that needs it. One bundled file waits for dalbo's publishing.
4. **031d, faster runs:** a scenario runs only where its store matters, narrower cache inputs, results shared between worktrees.

**A daily suite beside `pnpm check`** (devalbo, 2026-12-22: "we should have a test suite for some of these to run as higher level daily tests"; "especially if they take chunks of time"): backlog item 201, a subslice of its own, beside 031a (devalbo, 2026-12-22: "Its own subslice (Recommended)"), drafted in [daily-many-at-once.plan-draft.md](daily-many-at-once.plan-draft.md). So there are three places for a
check: `pnpm check`, what fails every time and is quick; the landing's full run; and the daily, what's found by chance or is slow.

**For 031c, tried 2026-12-22** in a scratch copy, the load near 300, so processor time and not the clock, the least of 7 or 8 runs of `help` ([the scripts](checks/start-up/cache-trial.mjs)):

- **`help` loads 850 files,** 222 of them dalbo's; about 360 are Evolu's and what it brings, kysely most of all.
- **By part:** Node 27 ms, zod 34, optique 31, drizzle 27, **Evolu 151, dalbo's own 350.** With the cache, dalbo's own is 198 and Evolu still 145. So the cache helps dalbo's own files and not Evolu, and loading Evolu only when it's opened would save about as much again.
- **The cache turned on by dalbo itself,** `enableCompileCache` in a small first file: 630 ms of processor time to 490; the first run, which fills it, 840. On a quiet machine this morning it was 415 to 271.
- **It didn't break:** two thirds of its files damaged, a folder it can't write to, and 12 commands at once from empty all printed the same as without it. 3.8 MB, and no bigger after a source file was edited three times.
- **Not tried:** Evolu loaded late. Its constants and its code share files today; slice-031b's packages part them.

**For 031d, seen in 031a's trial, 2026-12-22:** the JSON store takes about 37 ms a new slice in one write (200 slices, 7.5 s, on a busy machine), against Evolu's 400 in 0.1 s: a log and a page of its own for each. An import or a scenario that makes many slices pays it. Not looked into.
