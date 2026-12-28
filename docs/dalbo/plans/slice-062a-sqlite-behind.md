# slice-062a: all of SQLite's code is behind an interface to a store

Branch `slice-062a-sqlite-behind`. Decided by devalbo.

Affects: `packages/store-interface` (new); `packages/store-sqlite`; 15 files of `packages/dalbo/src/` and what of `adapters` puts the two together; `packages/limits`: the new package's row

**State: approved by devalbo,** 2026-12-28 (UTC), "yes"; its design agreed by all four readers as slice-062's first step; by cl-albo1, read against `main` at `2b366c8a`. slice-062a, `vdEi89wd`, a subslice of slice-062. It may start at once, and lands before slice-062, which mends what it moves. Its branch is cut when its build starts.

## Why this slice

What `dalbo` does to SQLite's file is spread over 15 files of its own, outside the package that's for it. slice-062's fault is in one of them.

## Interview

- devalbo, 2026-12-28, of slice-062: "would all the fix stay in the sqlite store code or would it bleed out into other code areas?"; "can we move all the code to go behind the interface so that the changes to separate contracts from implementation have a leg up?"; told that 6 of the 15 files could go now and 9 later, "hopefully none!!!", taken as: none is left outside.
- The same day: "should we add a store contracts package so that business logic can't touch the stores directly?"; "i think it'd be better to have a clear store-adapters type of package that holds the store interface".

## Goal

`dalbo` asks a store by an interface that doesn't name it, and `adapters` alone knows that it's SQLite's.

## Done when

- [x] **No file of `src/` or `bin/` outside `adapters` uses SQLite's package,** 15 today, and none opens its file.
- [x] **What's asked of a store is in a package of its own,** which has no store in it and names none, but for the fault's `is: "sqlite"` and its number, as devalbo approved (ask 209).
- [x] **Nothing dalbo does is changed:** what it prints, writes and refuses is as it was.

**What isn't part of it:** the mend, slice-062's; the JSON store and Evolu's; what `facts` has of a store already.

## Design and contracts

### The subslices

This is one. A builder and a reviewer.

### The design

Contract: [storeKeeping.contract.ts](storeKeeping.contract.ts).

1. **`StoreKeeping`, in `packages/store-interface`, is what's asked of a store that's looked after:** is it there, its list, make it or bring it up, copy it, its old rows, write them again, open it. `store-sqlite` gives it, and `adapters` alone puts the two together. The 15:

   | Files of `packages/dalbo/src/`                                                                              | What becomes of the use                                                                                           |
   | ----------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
   | `facts/layout/`: `migrations`, `look`, `make`, `bringUp`, `backup`; `facts/migrating/readOld`               | what opens, makes, copies or reads the file moves to `store-sqlite`; what's of several stores, or Evolu's, stays  |
   | `recording/run`, `commands/signed/reached`, `commands/store/rebuildRefusals`, `commands/signed/lockedWords` | `StoreUnwritable` and `isForEveryCommand` move to `store-interface`: neither is about SQLite                      |
   | `facts/parity/writes`                                                                                       | takes `WriteHoldingStore`, and the same move                                                                      |
   | `facts/layout/lock`                                                                                         | is given its lock by `adapters`, as a `LockPort`, which is there already                                          |
   | `facts/v1/stores`, `facts/v1/sqliteTables`                                                                  | version 1's rows are read by `rowsAsWritten`, given version 1's kinds; its tables go to the tests, which make one |
   | `recording/usage/lockTimings.contract`                                                                      | the types of what moved go with it                                                                                |

2. **The list is read as it is today, fault and all.** `listFound` gives today's way, and nothing holds a read or a write to it yet: both are slice-062's (cl-rp1/794#1).
3. **Version 1's rows are the same both ways, in the same order:** tried by cl-vk7 on four stores of 800 to 1,200 rows (715). `readOldSqlite` stays in `dalbo`, copies the file and its `-wal` to a temporary folder as now, and asks `KeepingIn` of that folder, so nothing beside the store changes. It checks each row by version 1's kinds, and not by `rowWhy`, which knows only this dalbo's.
4. **An author is given to `opened`,** since a row's id is made with it, and never as the keeping is made: `isThere` and `listFound` are asked before anybody's is known (cl-rv1/859#1, cl-vk7/715#3).
5. **What still names the file, and stays:** `make.ts` and `facts import` rename a filled store into its place, by `STORE_FILES`. They open nothing (cl-rv1/859#3).
6. **`adapters` goes on giving `known`,** SQLite's own migrations, by itself: a config with no SQLite store is judged by it too (cl-rv1/859#4).
7. **The package uses `dalbo-brands`, `dalbo-facts` and `zod`.** In `PACKAGE_RULES` `store-sqlite` and `dalbo` gain it, and the other stores when they give the interface (cl-rv1/860#4). It's called an interface and not adapters, since the stores' packages are the adapters, and `packages/dalbo/src/adapters` is where one is chosen.
8. **What `facts` has of a store already stays there for now,** `FactStore`, the locks and where a store is, 14 files and 1,146 lines. It goes to the new package in a slice of its own, by a command, since about 255 files' imports change with it. Two ties to undo then: the kinds of fact use `repoIdSchema`, which stays, and `lockTiming` goes with the locks.
9. **The interface names no kind of store,** so the JSON store and Evolu's can give it later, after slice-063: 34 and 9 files use theirs.
10. **The tests of what moves go with it** (cl-rp1/794#2). Each package is covered whole by its own unit tests, and `dalbo`'s helpers can't be used from `store-sqlite`. So those of `migrations`, `make`, `backup`, `readOld` and SQLite's rewrite move, for the part that moves, with their titles and what they expect. One that has to be made another way is named at the hand-off, with what takes its place. The tests that make a SQLite file, in `dalbo` and `store-tests`, go on using its package.

### What it changes, and what that reaches

- **Moves:** SQLite's part of the 15. **Adds:** the package and its row. **Takes out:** version 1's tables from `src/`.
- **Crosses:** slice-033d, in two lines of `migrations.ts`, in `recording/run.ts`, and `adapters/timings.ts`, which it splits; slice-045d and slice-060, in `adapters` alone. Whichever lands second takes the other in. slice-055i lands first; slice-052a meets up to nine integration tests' imports.
- **slice-063's list** is 43 pairs in 39 files after it, of 58 in 46, and none of SQLite's.
- **slice-045d's build,** if that has landed: made and tried once with the new package in it (cl-ops1/1076#2).
- **The guide's pages, and their words:** `docs/guide/style-guide.md`: "**What `dalbo` asks of a store is in `packages/store-interface`,** which names none. A store's own package gives it, and `adapters` alone puts the two together." `AGENTS.md`, where it lists the stores' packages, by cl-ops1: "what's asked of a store is `packages/store-interface`". `README.md`'s packages.

## Implementation steps

Three commits or more, so the first can be read as a move (cl-rp1/794#3).

1. Files moved whole, with their tests, their text as it was but for imports.
2. The interface, and what uses it.
3. The plain strings and numbers of each file moved or edited, to none: `readOld`, 12, and `rebuildRefusals`, 17, among them.

## Validation

- **By a search,** `dalbo-store-sqlite` is in no file of `src/` or `bin/` outside `adapters`.
- **Every test passes with the title and the expectation it had;** those moved are listed, and `pnpm tests:kept` finds none gone.
- **On one throwaway store of each kind, before and after:** `init`, a write, `facts migrate` from an old store, `facts copy` and `facts import` print the same and leave the same files.
- **Version 1's rows,** by the store of version 1's schema and by `rowsAsWritten`: the same, in the same order; and the store's folder as it was.
- `pnpm check`.

## Timings

None: nothing it does is changed. `DALBO_TIMINGS=1` on `slices`, before and after, said at the hand-off.

## Verification record

| Step                     | Commit                                                                                                      | Verified by                     | Came back                                                                                                                                                                                                                                                                                                                                                                              |
| ------------------------ | ----------------------------------------------------------------------------------------------------------- | ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 to 3                   | `6502a517d7976947170f88061584a45f7911cf27`, with `main` at `fb92d93c` in it                                 | cl-rv1, its builder             | `pnpm check` passed, 19 m 40 s, load 11 before and 121 after, cl-vk7's own beside it for some of it: 2,819 unit tests of dalbo's, 212 of `store-sqlite`, 18 of `store-interface`, 882 scenarios, 314 integration and 97 property tests, and every other package's                                                                                                                      |
| the tests, by name       | the same                                                                                                    | cl-rv1                          | `pnpm tests:kept`, against `fb92d93c`: 26 added, 27 moved, none gone, none weaker                                                                                                                                                                                                                                                                                                      |
| nothing changed          | `4cccf717`                                                                                                  | cl-rv1                          | on throwaway stores of SQLite, Evolu, the pair, JSON and the trio, by `main`'s dalbo and this one: `init`, again, `slice add`, `slices`, `facts migrate`, `copy`, `export`, `import` and a spoilt SQLite file; and version 1's SQLite, Evolu and pair, brought up. The same words and files, but for Evolu's random file names                                                         |
| timings                  | `6502a517`                                                                                                  | cl-rv1                          | `slices` on an empty SQLite store, whole, 20 times each by turns, load 70 to 77: quickest 796 ms before and 586 after, middle 1,130 and 1,014. Too busy a computer to call it faster; it's no slower                                                                                                                                                                                   |
| the new fence            | `6502a517`                                                                                                  | cl-rv1                          | planted in `packages/dalbo/src/`: a plain import, a type's, `export from`, `import()`, its `shared-test` and its path were each refused. Not refused as an import: `createRequire`, which no fence of ours sees                                                                                                                                                                        |
| review                   | `d86219ff`                                                                                                  | cl-vk7 (766), cl-rp1 (852, 853) | the code and its packages: yes. 42 faults planted, nine for this to catch: eight cases by cl-vk7, and `unmoved` for the ninth. At `81e6e569` I planted five of the nine again and two more of my own on the ninth: six caught, and the one that got past can't be made since `unmoved` finds the `-wal` by itself                                                                      |
| the finds of the reviews | `d566389e7073fa1186ff879cda132e2ae831e815`, with `main` at `98f885d4b260323f08893854870a5897c882fca6` in it | cl-rv1                          | `pnpm check` passed, a minute and a half with some of it from the cache, load 18 before and 16 after: 2,821 unit tests of dalbo, 219 of `store-sqlite`, 249 of `shared-dalbo-folder`. Three whole checks before it failed, by the lint, then by tests of this slice's and of `shared-dalbo-folder`'s: all mended, below. `unmoved` planted three ways, and `life.end` two: each caught |

## What went differently from the plan, and why

- **The contract was added to, with devalbo's yes** (ask 209, 2026-12-28; `amendment-problem.md` on `records`). `main` gained slice-033d after the plan was agreed, and with it each store's fault said as a store and a number. So a list that can't be read has its `problem` beside its words, and `storeProblemSchema`, `StoreProblem` and `sqliteNumberSchema` are in `store-interface`.
- **`problemIn` moved to `store-interface` too,** with its tests, since the list's reading needs it and names no store by it.
- **`StoreUnwritable` is `StoreUnwritableError`,** as the lint asks of an error's class. Nothing prints its name.
- **The trying again of a list's read is written anew,** `keeping/tried.ts`, with no variable that changes: the counts of `store-sqlite` were lower than what moved would have made them. What it does is what `retried.test.ts` held before the move.
- **Two types are exported beyond the contract's:** `MigrationName` and `StoreSaid`, which what's around the interface has to name.
- **The two programs that hold and write a store in tests** are in `store-sqlite/shared-test/busy/`, run by that package's tests alone. `writeLoop.ts`, which only the backup's test runs, stays in `dalbo`.
- **Tests made another way,** their titles and what they expect as they were: `bringUp.test.ts` and `migrateHeld.test.ts` call `makeSqliteStore` where `bringUpSqlite` was; the list's read is in four files by what it's of (`read`, `retried`, `copyRead`, `known`, with `notWritable`).
- **One line taken out of a test:** in `problemIn.test.ts`, that the words haven't the secret, beside a `toStrictEqual` that already allows nothing else.
- **The clock is read only where SQLite was busy** (`4cccf717`): as first moved, `lockedWhenBusy` read it at every error. A case that was there failed for it.
- **`listFound`'s list of none** has a case in `look.test.ts`, since `dalbo`'s own tests no longer went through it.
- **Three finds in `shared-dalbo-folder`, from this slice's own checks, mended here** (devalbo, 2026-12-28: "No leftovers by default"). A suite ending a stopped one looked whether it was there, then killed it, and threw `ESRCH` where it had gone in between: now it's killed, and one that's gone is ended all the same, with a case for each. And `ending.test.ts`'s "is found the same in a later change" read its row while the process that wrote it might have ended: that process now stays till it's read. And `overTheLimit.test.ts`'s "has 1, still has it once its tests have ended" expected Vitest to start once, where a watching one starts itself over when it's told its config changed, late, of files just made: now it's made to start over, and each start has to settle on 1.
- **Seven files on the list of plain types keep theirs,** their import lines alone changed (AGENTS.md, 2026-12-28).
- **A fence was added:** `dalbo-store-sqlite` in `dalbo`'s `src/` or `bin/`, but in `adapters`, fails the lint, where the plan had a search alone. Nothing is left over (devalbo, 2026-12-28), and it's a few lines, held by `fences.test.ts`. `oxlint.config.ts` had no room for it, so the blocks for what's still to be cleared are made beside their lists, `SECTIONS_TO_CLEAR` in `packages/limits`, the same 42 of them as `main`'s.
- **`unmoved` was made of three lines of `tryList`** (cl-vk7/766#9), given the store's file, so that a test can change it or its `-wal` as it's read.
- **Why a file is asked before SQLite opens it** is said above `checkWritable` again: the move had left it out (cl-rp1/853#1).
- **`main` at `98f885d4` merged in,** slices 051 and 057d. `pnpm imports:by-name --settle` settled 58 files of 59; the last is `facts/layout/migrations.ts`, which this takes out and `main` had changed one import of. slice-051's rule then saw tests here that took from a file what their package's entry has: they take it from the entry.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-28:** asked for by devalbo as part of slice-062; designed there, its sixth and seventh versions, and agreed by all four. Cut out by itself, as cl-ops1 found it can be checked and landed so (1076#1), and slice-062's mend is better after slice-033d.
- **2026-12-28, 04:21 UTC:** approved and added by devalbo's yes, and handed to cl-ops1's build queue.
- **Next:** its build.
