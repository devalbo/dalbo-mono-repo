# slice-031b: the core behind the store interface, a package a store

Branch `slice-031b-packages`. Decided by devalbo.

Affects: every package but `brands` and `limits`; `packages/dalbo` most of all; moon's tasks; the README and the guide's paths

**State: drafted 2026-12-22, not approved yet.** **slice-031b** (`bfAkNtqm`). After slice-033 lands, since it changes most of these files, and slice-031a, which makes the test each store's package runs.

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

A store is a package that knows the interface and nothing of commands. A command knows the interface and nothing of a store. A change to one store runs that store's tests and dalbo's; a change to a command runs no store's.

## Done when

- [ ] The five packages below, each importing only what the table lets it: moon's and the lint's to hold, each seen to refuse a wrong import.
- [ ] Each store's package runs slice-031a's shared test on itself; the pair and the trio run it in `dalbo`.
- [ ] Moved files are moved, not rewritten: each commit is a move, or a change, never both.
- [ ] No behavior changes: every scenario, integration and property test passes unedited but for its import paths.
- [ ] `dalbo-facts` and `dalbo-store-json` import nothing of Node's: a lint rule.
- [ ] A command's start is no slower than before.
- [ ] The docs that name a moved path name the new one; `pnpm check` passes, coverage 100% in each package.

## Design and contracts

1. **Five packages** (sizes at `9bba6d60`'s code, by [the script](checks/packages/split.py)):

   | Package              | Holds                                                                                                                  | May import                    | Today                   |
   | -------------------- | ---------------------------------------------------------------------------------------------------------------------- | ----------------------------- | ----------------------- |
   | `dalbo-facts`        | `FactStore`, the fact kinds and their schemas, ids, the lock's port and its waiting, the shared test, the memory store | `dalbo-brands`                | 28 files, 2,300 lines   |
   | `dalbo-store-sqlite` | the SQLite store, its tables and migrations, the one place that opens a SQLite file                                    | facts, drizzle, `node:sqlite` | 7 files, 800 lines      |
   | `dalbo-store-json`   | the JSON store: its logs, its journal, writing the pages it's given                                                    | facts                         | 10 files, 1,100 lines   |
   | `dalbo-store-evolu`  | the Evolu store, its relay, its authors                                                                                | facts, `@evolu/*`             | 12 files, 1,200 lines   |
   | `dalbo`              | the commands; and what puts stores together: opening, setting up, migrating, the pair and trio, export                 | all four                      | 175 files, 21,200 lines |

2. **The 23 wrong-way imports, each turned round:**
   - **Shared types that sit in `adapters/ports.ts`** (`FilePath`, `FileText`, `Pid`, `Processes`), 11 files: to `dalbo-facts`.
   - **slice-033's contract types,** 6 files: each to the package that builds it.
   - **The JSON store makes pages by calling `pages/`:** it's given the page maker instead, a port, `PagesOfRows`: which pages some rows touch, and each one's text. What a page says stays dalbo's.
   - **`WorkspaceConfig`,** for one flag: the flag's own type, from facts. **`parentOf`, `purposeSubsliceOf`:** to facts, since they read a slice's id. **`rewriteOld`,** used by the JSON store's rewrite: given to it by `migrate`.
3. **A store's failure is said in its own words by that store.** `whyOf` looks inside drizzle's error today, from shared code. The SQLite store unwraps it as it throws, so facts needs no drizzle.
4. **The pair and trio stay in `dalbo`.** They're what puts stores together, and know the JSON store's undo. A package of their own would import all three.
5. **Tests move with what they test.** 35 or so unit files touch a store and something else: each is read, and goes with the store if the store is what it tests. The shared test's trial showed which cases a store owes.
6. **Held by a check, not by care:** moon's layers (`library` may not import `tool`), each package's own dependencies, and a lint rule for what a package may import. No package reaches into another's `src/`: each has one entry, `src/index.ts`, and facts a second, `dalbo-facts/shared-test`.
7. **Names in the data don't change:** `sqlite`, `evolu`, `jsonl-fs`, the store folder, the migrations' names and hashes. So no `facts migrate`.
8. **Not here:** loading Evolu only when it's needed (031c), fewer scenarios (031d), a browser build, publishing.

## Implementation steps

1. The 23 imports turned round, in place, with nothing moved: a commit each kind.
2. `dalbo-facts` moved out; then SQLite, the JSON store, Evolu, a commit each, `pnpm check` after each.
3. The boundary rules, each seen refusing.
4. The docs' paths; the start-up time; the hand-off.

## Risks

- **Everything in flight collides with it.** It moves about 60 source files and their tests, so it's built and landed with nothing else being built. devalbo, 2026-12-22: "One land, nothing else building (Recommended)".
- **A fact schema's migration is generated from the schemas,** which move to another package: `drizzle-kit generate` must find no change after the move. Step 2 checks it.

## Validation

`drizzle-kit generate` finds nothing to do. The shared store, copied, is read by the new dalbo with the same rows. `slices` and `slice add` timed before and after, on SQLite and the trio.

## Timings

Not measured yet: each package's unit run alone, against the one run now.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-22:** Drafted by cl-albo1 from the imports at slice-033's build, `9bba6d60`.
- **2026-12-22:** devalbo answered asks 28 and 29, each as recommended.
- **Next:** its contract, written once slice-031a's shared test is agreed.
