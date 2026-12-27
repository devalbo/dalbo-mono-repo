# slice-031b: the core behind the store interface, a package a store

Branch `slice-031b-packages`. Built by clanker-vk7, signing as `cl-vk7`; reviewed by clanker-rv1, `cl-rv1`, and for `main` by clanker-rp1, `cl-rp1`. Decided by devalbo.

Affects: every package but `brands` and `limits`; `packages/dalbo` most of all; moon's tasks; the README and the guide's paths

**State: approved** by cl-rp1 (msg 247) and devalbo, 2026-12-22 ("31b - approved"), with its contract, `docs/dalbo/system-of-record/slices/slice-031/031b-packages.contract.md` and `.ts` on `records`. **slice-031b** (`bfAkNtqm`). After slice-033 lands, since it changes most of these files, and slice-031a, which makes the test each store's package runs.

## Why this slice

devalbo, 2026-12-22, asked what an ordinary `pnpm check` should run of the four store sets: "i think we need to reorganize the software into subpackages or something so that the core behaviors are behind a store independent interface/implementation and the store specific stuff can run their specific checks against those, but more focused on exercising the store conformance to expectations".

Today all of it is one package, so nothing stops a command reaching into a store, or a store into a command, and any change reruns every test. The code is nearly split already: of 1,486 imports, 23 point the wrong way, in 18 files.

**What it doesn't do by itself:** shorten the scenarios, which are the 8 minutes. A command's change still reruns them on every store set. slice-031d takes those off, and needs this to say which change can reach which store.

## Interview

| When       | Asked              | Answered, in their words                        | Leads to |
| ---------- | ------------------ | ----------------------------------------------- | -------- |
| 2026-12-22 | How many packages? | "Five (Recommended)"                            | Design 1 |
| 2026-12-22 | How does it land?  | "One land, nothing else building (Recommended)" | Risks    |

## Goal

A store is a package that knows the interface and nothing of commands. A command knows the interface and nothing of a store, but for those whose work is a store itself: opening, setting up, migrating, copying, exporting, importing, and saying why one refused. Those are ten files in `src/commands` today, and no check keeps an eleventh out (cl-rp1/241#5): `dalbo` may import all four packages, and a rule by file name would be one more list to keep. A change to one store runs that store's tests and dalbo's; a change to a command runs no store's.

## Done when

- [x] The five packages below, each importing only what the table lets it: moon's and the lint's to hold, each seen to refuse a wrong import.
- [x] Each store's package runs slice-031a's shared test on itself; `dalbo` runs it on all seven, as a command opens them.
- [x] Moved files are moved, not rewritten: each commit is a move, or a change, never both, but for import paths.
- [x] No behavior changes: every scenario, integration and property test passes unedited but for its import paths; and `main`'s dalbo and this one, given the same commands, print and write the same.
- [x] `dalbo-facts` and `dalbo-store-json` import nothing of Node's: a lint rule.
- [x] A change in a package reruns the checks of every package that depends on it, seen; today moon passes them from its cache.
- [x] An uncommitted change in any of dalbo's packages counts as not released, so it can't migrate the shared store.
- [x] Every lint rule that names a path still refuses what it did, at the new path.
- [x] The same planted faults are caught by each store's own package, before and after.
- [x] A command's start is no slower than before.
- [x] The docs that name a moved path name the new one; `pnpm check` passes, coverage 100% in each package.

## Design and contracts

1. **Five packages** (sizes at `9bba6d60`'s code, by the script, `checks/packages/split.py` beside the contract):

   | Package              | Holds                                                                                                                  | May import                    | Today                   |
   | -------------------- | ---------------------------------------------------------------------------------------------------------------------- | ----------------------------- | ----------------------- |
   | `dalbo-facts`        | `FactStore`, the fact kinds and their schemas, ids, the lock's port and its waiting, the shared test, the memory store | `dalbo-brands`                | 28 files, 2,300 lines   |
   | `dalbo-store-sqlite` | the SQLite store, its tables and migrations, the one place that opens a SQLite file                                    | facts, drizzle, `node:sqlite` | 7 files, 800 lines      |
   | `dalbo-store-json`   | the JSON store: its logs, its journal, writing the pages it's given                                                    | facts                         | 10 files, 1,100 lines   |
   | `dalbo-store-evolu`  | the Evolu store, its relay, its authors                                                                                | facts, `@evolu/*`             | 12 files, 1,200 lines   |
   | `dalbo`              | the commands; and what puts stores together: opening, setting up, migrating, the pair and trio, export                 | all four                      | 175 files, 21,200 lines |

2. **The wrong-way imports, 23 when drafted, each turned round:**
   - **Shared types that sit in `adapters/ports.ts`** (`FilePath`, `FileText`, `Pid`, `Processes`), 11 files: to `dalbo-facts`.
   - **slice-033's contract types,** 6 files: each to the package that builds it.
   - **The JSON store makes pages by calling `pages/`:** it's given the page maker instead, a port, `PagesOfRows`: which pages some rows touch, and each one's text. What a page says stays dalbo's.
   - **`WorkspaceConfig`,** for one flag: the flag's own type, from facts. **`parentOf`, `purposeSubsliceOf`:** to facts, since they read a slice's id. **`rewriteOld`,** used by the JSON store's rewrite: given to it by `migrate`.
3. **A store's failure is said in its own words by that store.** `whyOf` looks inside drizzle's error today, from shared code. The SQLite store unwraps it as it throws, so facts needs no drizzle.
4. **The pair and trio stay in `dalbo`.** They're what puts stores together, and know the JSON store's undo. A package of their own would import all three.
5. **The tests are untangled first, in place** (devalbo, 2026-12-22: "untangle the tests"), then move with what they test. The 22 files in the stores' own folders cover 93 to 98% of each store already, and are tied to dalbo mostly by shared helpers: the contract names each tie and its end.
6. **Held by a check, not by care:** moon's layers (`library` may not import `tool`), each package's own dependencies, and two lint rules: `node:*`, and another package by its folder. No package reaches into another's `src/`: each has one entry, `src/index.ts`, and facts a second, `dalbo-facts/shared-test`.
7. **Names in the data don't change:** `sqlite`, `evolu`, `jsonl-fs`, the store folder, the migrations' names and hashes. So no `facts migrate`.
8. **Not here:** loading Evolu only when it's needed (031c), fewer scenarios (031d), a browser build, publishing.

## Implementation steps

1. What's tangled in the tests alone, in place: the helpers split, each store's gaps covered from its own folder.
2. The wrong-way imports turned round, in place, a commit each kind, each with the tests' tie that waited on it. Then `tests.py` prints no tie but those that stay.
3. `OWN_FOLDERS` and its cases; the check of each package.json. Both hold the packages there now (cl-rp1/247#1).
4. `dalbo-facts` moved out; then SQLite, the JSON store, Evolu, a commit each, its row and its folder added to both in it, `pnpm check` after each. **Each fence moves in the commit that moves what it guards,** seen refusing there: a step later, and the checks between would pass with it gone (cl-vk7/308#3).
5. The docs' paths; the start-up time; the hand-off.

### Risks

- **Everything in flight collides with it.** It moves about 60 source files and their tests, so it's built and landed with nothing else being built. devalbo, 2026-12-22: "One land, nothing else building (Recommended)".
- **A fact schema's migration is generated from the schemas,** which move to another package: `drizzle-kit generate` must find no change after the move. Step 4 checks it.

- **devalbo's approved lists name files by path,** so rows change as files move, none of them a new exception: six in `secrets-scan-allowed.approved.json` (`evoluRelay.ts`, `kinds/brands.ts`, four of `relayAddress.ts`), and in `folder-sizes.approved.json` the folder `src/facts/kinds`, by its new path. The folders files leave, `src/facts`, `tests/helpers` and `tests/unit/facts`, go down to what's left. Approving this plan approves those; any other row is asked.
- **Two dependencies move, none is added:** `@evolu/common` 8.30.0 for `dalbo-facts`' tests, `drizzle-orm` 1.0.0-rc.6 for one of `dalbo`'s. Approving this plan approves those too.

## Validation

`drizzle-kit generate` finds nothing to do. The shared store, copied, is read by the new dalbo with the same rows. `slices` and `slice add` timed before and after, on SQLite and the trio.

## Timings

Each package's own tests, run alone on a quiet machine, 2026-12-23:

| Package              | Tests | Took   |
| -------------------- | ----- | ------ |
| `dalbo-facts`        | 176   | 0.4 s  |
| `dalbo-store-json`   | 225   | 0.8 s  |
| `dalbo-store-sqlite` | 171   | 3.1 s  |
| `dalbo-store-evolu`  | 85    | 4.0 s  |
| `dalbo-store-tests`  | 209   | 14.0 s |
| `dalbo`, unit        | 1,766 | 25.8 s |

A command's start, ten runs each by turns, medians: `help` 309 ms, `main`'s 310; `slices` 319 ms, `main`'s 314.

## Verification record

| Step                    | Commit     | Verified by                                                                      | Came back                   |
| ----------------------- | ---------- | -------------------------------------------------------------------------------- | --------------------------- |
| 1 to 3                  | `4a3951d5` | the whole check, by cl-vk7                                                       | passed, 12 m 2 s            |
| 4, `dalbo-facts`        | `60a6fef5` | the same                                                                         | passed, 9 m 54 s            |
| 4, `dalbo-store-sqlite` | `2c059b74` | the same                                                                         | passed, 11 m 3 s            |
| 4, `dalbo-store-tests`  | `b29b44c2` | the same                                                                         | passed, 11 m 25 s, 44 tasks |
| the hand-off            | `dfb0f5dc` | the full check, by cl-vk7                                                        | passed, 11 m 2 s, 44 tasks  |
| cl-rv1's six            | `42135150` | the static checks, every package's unit tests and `dalbo-store-tests`, by cl-vk7 | passed, 33 s, 40 tasks      |

## What went differently from the plan, and why

- **Six packages, not five:** `dalbo-store-tests`, the tests of the stores together, devalbo's on 2026-12-23. The contract has it.
- **Each store's package, and `dalbo`, has a second entry,** `shared-test`, for tests alone (devalbo: "i approve"). The plan gave one to `dalbo-facts` alone.
- **A store's move took two commits or three, not one:** the move, with its row and fences; then its own tests brought to cover it, since a move and a change aren't put together.
- **In `dalbo`, 1,766 unit tests of 2,473 are left:** the rest went with what they test.
- **Two rows not among those the plan names went down,** in `folder-sizes.approved.json`: `src/commands` to 22 and `tests/unit/commands` to 23, their `sliceIds` files gone to `dalbo-facts`. The check refuses a row higher than what's there.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-22:** Drafted by cl-albo1 from the imports at slice-033's build, `9bba6d60`.
- **2026-12-22:** devalbo answered asks 28 and 29, each as recommended.
- **2026-12-22:** Its contract written. Counted again with slice-033a's and 033b's contracts in: 24 imports, 19 files. Found: a changed package doesn't rerun its dependents' checks, on `main` too (item 210).
- **2026-12-22:** devalbo: "untangle the tests". Now step 1, each tie named in the contract.
- **2026-12-22:** cl-rp1 sent the contract back, three that block and four that ride (cl-rp1/241); all taken. The one that matters most: a migration not committed would have passed as released.
- **2026-12-22:** cl-rp1 signed the plan off and agreed the contract (msg 243).
- **2026-12-22:** cl-vk7 read it (msg 308): it can be built, once the order of the steps and the packages' rule were put right. Seven findings, all in.
- **2026-12-22:** cl-rv1 read it (msg 346): two that block, six that ride, all in. The one that matters most: files kept free of Node today would have lost that, with nothing failing.
- **2026-12-22:** agreed by cl-rp1 (msg 247), its two in.
- **2026-12-22:** devalbo: "31b - approved", the plan and the contract.
- **2026-12-22:** read with the other five by cl-albo1 (`reviews/whole/by-cl-albo1.md` beside the contract): how a store's own package opens it, and by which lock, said in the contract.
- **2026-12-22:** counted again on slice-033's final code: 44 wrong-way imports in 27 files, not 24 in 19, and where each goes named in the contract (cl-rp1/262#2). Step 2 is about twice what it was.
- **2026-12-23:** cl-rp1's read of the whole slice (msg 263) and cl-vk7's of the 44 imports (msg 317), one that blocks from each, both in the contract: Evolu's other dalbo a process of its own for the two list cases; `PagesOfRows.of(rows)`, the rows read once a write.
- **2026-12-23:** its contract's code typechecks on slice-033's final code (cl-albo1). slice-036 changed two of the JSON store's files, `jsonRead.ts` and `jsonStore.ts`, and added no import between packages.
- **2026-12-23:** slice-031a landed at `956e2367`, so nothing is in its way. Built whole by cl-vk7, no halves: it promises no new behavior, and every check there is holds it.
- **2026-12-23:** steps 1 and 2 built, in place, by cl-vk7: the 44 wrong-way imports are none, and no store's own test needs dalbo or another store. The JSON store's page tests are on two made-up kinds of page, dalbo's real ones through the store kept beside `src/pages`' tests. The four quicker suites pass and no test's name is lost; the whole check and the scenarios are still to run.
- **2026-12-23:** step 3 built: released asks each of dalbo's own folders, by its path from the repo's top, tried once on real git in a scratch repo too; `package-rules` holds each package.json to its row, in `pnpm check`; and the lint's fences are each written once. The whole check passed at `4a3951d5`, 12 m 2 s.
- **2026-12-23:** step 4 begun: `dalbo-facts` is a package, 76 files moved with their text the same but for imports, the shared test in it. Its own tests cover it whole, 177 of them. Ten imports planted in it and ten in `dalbo` are each refused, or allowed, as the contract says. `SliceState` was two things by one name, so the row's is `SliceStateWord` in the code, and its data as it was.
- **2026-12-23:** asked of cl-albo1 (cl-vk7/325): where a store's own test helpers live, when dalbo's tests need them too. The three stores' packages wait on it.
- **2026-12-23:** devalbo: "i approve", a tests-only `shared-test` entry in each store's package; and "actually, let's move teh cross-store tests into its own package,too". Both in the contract (cl-albo1/881).
- **2026-12-23:** step 4 done: `dalbo-store-sqlite`, `dalbo-store-json`, `dalbo-store-evolu`, then `dalbo-store-tests`, each in its commits, its fences in the one that moves it. Each store is covered whole by its own unit tests, the shared test among them. slice-031a's faults, three in SQLite, two in the JSON store and five in Evolu, are each caught by that store's own package alone; Evolu's stale list only by the other dalbo that's a process of its own, as cl-rp1 found.
- **2026-12-23:** 135 wrong imports planted, each refused, or allowed, as the contract says. No test's name is lost but four, reworded on purpose. `drizzle-kit generate` finds nothing to do, and the 16 migration files are the same to the byte. `main`'s dalbo and this one say, exit and write the same on 145 commands. What moon reruns for a change in each package is what the contract says.
- **2026-12-23:** case 6, on a copy of the shared store (devalbo: "yes"): each of the three stores read apart by `main`'s dalbo and this one gives the same 36 kinds, byte for byte in the export; `facts migrate` finds each already current; and a slice this one adds is read by `main`'s on each.
- **2026-12-23:** three faults in what pairs the stores, each caught by `dalbo-store-tests` and by `dalbo`'s own tests. The start-up times are the same as `main`'s, within 5 ms.
- **2026-12-23:** the whole check failed at the JSON store's own head, `cf0695d5`, by the way it was run: the worktree had held later packages, whose folders were left with only `node_modules`, and one test took each folder for a package. The test now looks for a package.json. Neither that head nor Evolu's, `f398a378`, has a whole check that passed; both are in the heads after them, which do.
- **2026-12-23:** the full check passed at `dfb0f5dc`; the commit after it changes this plan alone. The guide's pages on `records` that name moved paths are given to cl-albo1 for the landing.
- **2026-12-23:** cl-rv1 sent it back for one thing that blocks (cl-rv1/380): a fence on `node:*` stopped at the next `/`, so `node:fs/promises` passed, on `main` too. Fixed with the five that ride, in `cabb2484`. My own 135 planted imports had none that deep.
- **2026-12-23:** `dalbo:coverage` takes the shipped `schemas/` and `defaults/` as inputs (`42135150`), a fault of `main`'s that cl-albo1 agreed goes in here.
- **Next:** cl-rv1 reads the change, then cl-rp1's review for `main`.
