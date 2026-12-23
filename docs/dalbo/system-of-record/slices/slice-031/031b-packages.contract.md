# slice-031b's contract

Beside [its plan](031b-packages.plan-draft.md), and [as code](031b-packages.contract.ts), which typechecks and lints on slice-033's build at `219a76ae` with slice-033a's and 033b's contracts in it. **Draft 2026-12-22,** by cl-albo1. cl-rp1 sent it back with seven findings (cl-rp1/241); each is answered here or in the plan. **Agreed by cl-rp1 (msg 243),** its last two findings written in; read by cl-vk7 (msg 308) and cl-rv1 (msg 346), whose fifteen are in, one of them found by both.

**It promises no new behavior.** What it fixes is where things live, what a store is given in place of what it reached for, and that the checks can still be believed after the move.

## The packages

`PACKAGE_RULES`. Each depends on those it names in its own package.json, and has one entry, `src/index.ts`. `dalbo-facts` has a second, `dalbo-facts/shared-test`, for tests alone. **So has each store's package, and `dalbo`** (devalbo, 2026-12-23: "i approve", of the three stores'; `dalbo`'s for the package of tests they asked for next):

- **`dalbo-store-sqlite/shared-test`, `dalbo-store-json/shared-test`, `dalbo-store-evolu/shared-test`:** in `shared-test/` beside `src/`. Imported by that package's own tests, `dalbo`'s and `dalbo-store-tests`'. Each may import its own package, `dalbo-facts` and `dalbo-facts/shared-test`.
- **`dalbo/shared-test`:** what a test needs to open a store as a command does. Imported by `dalbo-store-tests` alone.
- **Only what tests on both sides use goes in one.** What one package's tests alone use stays in its own `tests/`.
- Each is named in its package's `sources`, is no part of coverage, and takes the lint's rules for tests and for temp folders. The lint refuses all of them from any `src/` or `bin/`: its fence is `dalbo/shared-test` and `dalbo-*/shared-test`. From another store's package, types refuse it, since that package doesn't depend on it.

**The tests of the stores together are a package, `dalbo-store-tests`,** in `packages/store-tests/`, made last (devalbo, 2026-12-23: "actually, let's move teh cross-store tests into its own package,too"). See "The stores' tests together".

**The shared test is in `packages/facts/shared-test/`,** beside `src/`, the memory store with it. That package's `sources` group names the folder, so a change to it reruns every store's checks (cl-rp1 tried it: all five reran; under `tests/`, only its own). It's no part of coverage, and takes the lint's rules for tests.

**A store in its own package is opened by its own maker, not as a command opens it.** slice-031a's test opens by `Facts.look` and `Facts.open`, which stay in `dalbo`, and the folder's lock, `nodeLock`, goes to `dalbo-store-sqlite`, which no other store may import. So the storage each package gives the shared test is its own:

| Run in               | Opened by                  | Its lock                   | The other dalbo                                                                                    |
| -------------------- | -------------------------- | -------------------------- | -------------------------------------------------------------------------------------------------- |
| `dalbo-store-sqlite` | its maker                  | SQLite's own               | a process of its own, since SQLite's wait stops who waits                                          |
| `dalbo-store-json`   | its maker                  | `memoryLock`, one for both | a second store in the same process: this lock's wait is async                                      |
| `dalbo-store-evolu`  | its maker, `folderLocked`  | `memoryLock`, one for both | the lock's cases: a second store in the same process. **The two list cases: a process of its own** |
| `dalbo-store-tests`  | `Facts.look`, `Facts.open` | the real one               | a process of its own, for all seven, as slice-031a has it                                          |

The cases are one set. `SharedStorage`'s words, "as a command opens it" and "a process of its own", are then `dalbo-store-tests`' alone, and are changed in the commit that moves it.

**Evolu's other dalbo is a process of its own for "a list is what's there now" and "an author who comes later is seen"** (cl-rp1/263#1). Two Evolu stores in one process work, tried on `6918a484`, and the lock's faults are caught there. But each learns of the other's write through Evolu itself, so a store that never looks at the file passes: `evolu-list-stale` and `evolu-new-author-unseen` were both missed, and both caught with the other in its own process. It's opened by the maker, and needs no shared lock, since the test's own store only lists. So `SharedStorage` has a second maker beside `other`, `otherApart`, always a process of its own; for SQLite and in `dalbo` the two are one. The JSON store's list is kept by each store apart, so `other` should do there: read, not tried.

| Package              | Depends on, outside the repo                    | `node:*` in `src/` |
| -------------------- | ----------------------------------------------- | ------------------ |
| `dalbo-facts`        | zod                                             | no                 |
| `dalbo-store-sqlite` | zod, `drizzle-orm`; `drizzle-kit` to generate   | yes                |
| `dalbo-store-json`   | zod, `@optique/core`, for the words it says     | no                 |
| `dalbo-store-evolu`  | zod, `@evolu/common`, `@evolu/nodejs`           | yes                |
| `dalbo`              | zod, `@optique/core`; neither drizzle nor Evolu | yes                |

Every version is the one the repo has now; nothing new is installed. **Two are for tests alone,** `devDependencies` (cl-vk7/308): `@evolu/common` in `dalbo-facts`, whose `idOf.ts` makes ids by Evolu's own function to check ours, and `drizzle-orm` in `dalbo`, for `v1.test.ts`. The test that each kind's row fits Evolu's `maxMutationSize` goes to Evolu's package.

`dalbo-brands`, `dalbo-limits` and `dalbo-vitest-preset` stay as they are, and have rows too.

**What refuses a wrong import:**

| The import                                                               | Refused by                                                                             |
| ------------------------------------------------------------------------ | -------------------------------------------------------------------------------------- |
| a package not in package.json                                            | types: `Cannot find module`                                                            |
| a declared package, past its entry                                       | types: the same                                                                        |
| another package's folder, `../../store-json/src/…`                       | the lint alone: types let it through                                                   |
| `node:*` where it's not allowed                                          | the lint alone                                                                         |
| a workspace dependency the table hasn't                                  | a check of each package.json, to be written                                            |
| a package's own dev dependency, from its `src/`                          | the lint alone: types let it through                                                   |
| `node:sqlite` anywhere but SQLite's `sqliteFile.ts`                      | the lint alone; in Evolu's package and `dalbo` too, which may use the rest of `node:*` |
| Evolu's `createdAt` or `updatedAt` read outside its package              | the lint alone                                                                         |
| version 1's schemas, but by the migration that rebuilds one              | the lint alone                                                                         |
| `node:*` in a file that's free of it today, in a package that may use it | the lint alone                                                                         |

**The last four rows are fences there today, by path,** and a file that moves leaves its fence with nothing failing. So each rule in `oxlint.config.ts` that names any path is listed in the hand-off, with the path it has after.

**`node:*` is held finer than a package** (cl-rv1/346#2). Today all of `src/facts` is refused it but for the files the lint names, since dalbo is to run in browsers. "Yes" in the table above means **a file that's free of it on the day the slice starts stays free of it where it goes,** and that's the one rule (cl-rp1/247#2). The list is made then by `checks/packages/node-free.py`, not by hand, and put in the lint; a file the lint lets use it today and that doesn't is on it too. Among them now:

- in `dalbo`: `migrating/` but `readOld.ts`; `export/`; `layout/`'s `config.ts`, `configRead.ts`, `version.ts`, `setUp.ts` and `bringUpFailed.ts`; `parity/`; `devParityStore.ts`;
- in Evolu's: `evoluTables`, `evoluWriter`, `folderLocked`, `otherAuthors`, `waitFor`, `evoluReader`, `evoluStore`;
- in SQLite's: its tables, writes and transactions, `columns`, `openableSqlite`.

**The temp-folder rule covers `packages/facts/shared-test/` too:** by its path today it's for `packages/*/tests/**` alone.

**Where two of the lint's overrides match a file, the last one's `no-restricted-imports` replaces the other's whole.** So each fence is planted in each package it covers, not once.

The first four were tried on a planted import, in a scratch copy. The check of package.json is to be written, and the last four planted, each in the commit that moves what it guards.

moon's layers stop a `library` importing `dalbo`, a `tool`. They don't stop one store importing another; the check of package.json does.

## What moves, and what's given instead

**44 wrong-way imports, in 27 files,** counted by `checks/packages/split.py` on slice-033's code as approved for `main`, `6918a484`. It was 24 in 19 when this was agreed; the twenty more are slice-033's own contracts, now built on (cl-rp1/262#2). None is of a new sort, and none needs a port this contract hasn't:

| Reached for                          | Now                                                                                                                                                                                                                                                                                                                                                                                             |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `FilePath`, `FileText`, `Pid`        | in `dalbo-facts`                                                                                                                                                                                                                                                                                                                                                                                |
| `Processes["running"]`               | `Running`, in `dalbo-facts`                                                                                                                                                                                                                                                                                                                                                                     |
| `commands/sliceIds.ts`               | the whole file to `dalbo-facts`: it reads ids, and imports nothing else                                                                                                                                                                                                                                                                                                                         |
| the pages, `pages/kinds.ts`          | `PagesOfRows`, given to the JSON store                                                                                                                                                                                                                                                                                                                                                          |
| `PagePath`, `PageRow`                | in `dalbo-store-json`, whose root they're from                                                                                                                                                                                                                                                                                                                                                  |
| `WorkspaceConfig`                    | `PageFlags`, given                                                                                                                                                                                                                                                                                                                                                                              |
| `rewriteOld`, `rowWhy`               | `OldRowsRewriter`, given by `facts migrate`; the types `OldRow`, `RewrittenRow`, `Rewrite` in `dalbo-facts`                                                                                                                                                                                                                                                                                     |
| 033b's `StillCurrent`                | already a port, so it moves as it is                                                                                                                                                                                                                                                                                                                                                            |
| drizzle's error, in `whyOf`          | `SqliteReason`, in `dalbo-store-sqlite`: nothing it throws or rejects with is a `DrizzleQueryError`, `makeSqliteStore` included, which throws as it's made, and `whyOf` says the same words                                                                                                                                                                                                     |
| `storeHolding.contract.ts`, 5        | `HeldLock`, `StoreLockedOf`, `DisposableStore` to `dalbo-facts`; `IsBusy`, `OpenedSqlite` to SQLite's; `OtherAuthors`, `EvoluStoreGiven` to Evolu's; `FactsGiven` and the rest stay                                                                                                                                                                                                             |
| `lockTimings.contract.ts`, 6         | `LockTiming`, `LockTimes`, `HoldLockTimed` to `dalbo-facts`; `HoldingSqliteTimed`, and the SQLite stores' two, to SQLite's; `JsonPortsTimed` to the JSON store's; what's kept of a run, and `FactsTimed`, stay                                                                                                                                                                                  |
| `checkpoint.contract.ts`, 7          | what shares a render's lock, to the JSON store's: `SHARED_LOCK` and its schema, `SharedRenderPorts`, `StillCurrent`, `TurnNext`, `NextOfTurn`, `EveryPageShared`, `StaleSettled`; `JsonPortsShared`; `PageMade` and `PagesMade` with `PagesOfRows`. The checkpoint, git's half, stays, and `StoreMovedOnOf`, which carries a command's refusal and only passes through the store (cl-vk7/317#2) |
| `FactsTimed`, in `facts/lockWait.ts` | that file is `dalbo-facts`', and `FactsTimed` stays in `dalbo`: what uses it there moves to `dalbo`                                                                                                                                                                                                                                                                                             |

**Three more,** not wrong-way today, that would be after the move:

- **Node's lock, `nodeLock`, goes to `dalbo-store-sqlite`:** it is a SQLite file, and `openedSqlite` stays the one place that opens one.
- **`AlarmClock` goes from Evolu to `dalbo-facts`,** and `nodeClock` with it, as `realClock`: it needs `performance.now` and `setTimeout`, which browsers have. Its `sleep` stops using `node:timers`.
- **`FACT_TYPES`** goes from `factsCopy.ts` to `dalbo-facts`.

**The schemas and labels written out stay in `packages/dalbo`,** `schemas/` and `defaults/`, with the script that writes them: they ship with dalbo, and the config's schema is dalbo's. What each says, `kindJsonSchema`, `labelsJson`, `defaultLabelsBlob` and the `gitBlobOf` it uses, goes to `dalbo-facts`; where each is written, `KIND_SCHEMAS_FOLDER`, `kindSchemaFileOf` and `LABELS_FILE`, stays. `kindFiles.test.ts` is split the same way: the half on `gitBlobOf` goes, the half that holds the files equal stays.

## The stores' tests together

`dalbo-store-tests` has tests and no `src/`. Nothing may depend on it, and it isn't in `OWN_FOLDERS`, since it doesn't ship.

- **What goes:** a test whose subject is the stores together. The seven of `tests/unit/facts/shared-store/`, with their helpers `freshStorage.ts`, `realStores.ts`, `otherDalbo.ts` and `otherDalboMain.ts`, which no other test uses; and the pair's half of `kindsStores.test.ts`. **Its SQLite half goes to `dalbo-store-sqlite`:** it's of that store alone.
- **What stays in `dalbo`:** a test whose subject is `dalbo`'s own code, however many stores it needs: the pair and trio's own, `layout/`, `migrating/`, the commands. cl-vk7 counted 31 (msg 327).
- **They're `integration`,** in `tests/integration/`: they run real stores, and no longer count for anybody's coverage. So no `coverage` task and no `exclusions`; and the types, the lint and `integration` run in `pnpm check`.
- **moon's layer is `automation`.** As a `library` moon refuses it, since it depends on `dalbo`, a `tool`.
- **It's made after `dalbo-store-evolu`:** without these tests `dalbo`'s unit run is 6 statements short, all in Evolu's files (cl-vk7/327), which cover themselves once they've moved.

**Tried** on a scratch copy at `c29b1959`, the seven moved, `dalbo/shared-test` made and the kinds left: 199 tests passed in 15 s; types and lint clean; package-rules passed. A change in `dalbo`'s `src/`, its `shared-test/` or the facts' reran its types; a change in it reran nothing else. Planted, `dalbo/shared-test` was refused from `dalbo`'s `src/` and `bin/` and the facts' `src/` by the lint, and from the facts' tests by types. **Two lines elsewhere change with it:** `taskInputs.test.ts` lists each task that reads code, and there's one `integration` more; and `packages/dalbo/tests/helpers` is a file fewer in `folder-sizes.approved.json`, which only gets stricter.

## What counts as released

**Whether this dalbo may migrate the shared store is asked of all its packages.** Today `Code.landed` looks for uncommitted changes in `packages/dalbo` alone. After the move a migration is in `packages/store-sqlite`, and one not committed would pass as released.

- **It looks in the folder of each of dalbo's packages, `packages/brands` too,** which is missed on `main` today.
- **The list is `dalbo`'s own, `OWN_FOLDERS`,** since `PACKAGE_RULES` is a check's and doesn't ship; a test holds it to the folders in `PACKAGE_RULES` of `dalbo` and all it `uses`: six, `packages/brands` among them.
- **Each is given to git from the repo's top,** `:(top)packages/facts`. git runs in `packages/dalbo`, and a path that isn't there from where it runs says nothing and exits 0, which would read as nothing uncommitted (cl-rp1/243#1, tried on real git).
- **A folder git tracks no `package.json` in isn't released.** That look, made in `packages/dalbo` today, is made in each, so a name put wrong is refused and never passed.
- **The refusal says** `it has changes not committed in <the folder>`, the first by name, in place of `under packages/dalbo`.

## The tests, untangled first

devalbo, 2026-12-22: "untangle the tests". Step 1, in place, before a file moves.

**Measured:** the 22 test files in the stores' own folders already cover nearly all of each store. They're tied to `dalbo` by shared helpers more than by what they test: [the script](checks/packages/tests.py) names each tie.

| Store  | Its own files | Statements | Branches   | Short, to be covered in its own package                          |
| ------ | ------------- | ---------- | ---------- | ---------------------------------------------------------------- |
| SQLite | 4             | 213 of 226 | 42 of 45   | `sqliteStore.ts`, 13                                             |
| JSON   | 11            | 436 of 449 | 160 of 165 | `jsonRead.ts` 7, `jsonWrite.ts` 3, `jsonStore.ts` 2, the pages 1 |
| Evolu  | 7             | 336 of 342 | 72 of 74   | `evoluReader.ts` 4, two of 1                                     |

The JSON store's leaves out 8 statements of 033b's stubs. `dalbo-facts` alone isn't measured: the 122 files that import it directly cover 411 of 412, but most are commands' tests. The 11 that need it alone, with the 5 that need it and a store, cover 336. So it's the package with most to write or move.

| The tie                                                                                                                    | Untangled                                                                                                                  |
| -------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `storeFiles.ts`: a store's files, a judged store, and Node's processes                                                     | what reads a SQLite file goes with SQLite; what judges a store stays; `Running` is given                                   |
| `storeConfigs.ts`, `importingIn` of `jsonStores.ts`                                                                        | stay with `dalbo`                                                                                                          |
| `storeFaults.ts`: SQLite's and Evolu's faults in one file                                                                  | one a store                                                                                                                |
| `memoryStore.ts`, `memoryLock.ts`, `factStoreContract.ts`, `idOf.ts`, rows, and slice-031a's `tests/helpers/shared-store/` | `dalbo-facts/shared-test`; what opens by `Facts` stays with `dalbo`. The memory store's type is its own, not `SqliteStore` |
| `kindRowsFilled.ts`: today's rows, and an older dalbo's                                                                    | today's to `shared-test`; the older with `facts migrate`                                                                   |
| `fakeCode.ts`, `v1Facts.ts`, reached by way of another helper                                                              | that way cut; both stay                                                                                                    |
| `sliceIds.test.ts`, `labelRules.test.ts`: what they test moves                                                             | to `dalbo-facts`                                                                                                           |
| `pages.test.ts`, half of `pagesWritten.test.ts`: what a page says                                                          | stay with `dalbo`. The JSON store's own use a made-up `PagesOfRows`, of two pages                                          |
| `jsonRewrite.test.ts`, by the real `rewriteOld`                                                                            | stays; the JSON store's own is given a rewriter that changes one row                                                       |
| version 1's case in `evoluStore.test.ts`                                                                                   | stays                                                                                                                      |

**A test that needs two stores, or a store and a command, is `dalbo`'s, or `dalbo-store-tests`' where the stores together are its subject.** It isn't bent to fit.

**Nothing is lost on the way,** by a script: every test's full name before is there after, and those added are listed; each moved file's text is the same with its import lines left out. A count can't show one lost and one added (cl-rv1/346#5). A test split in two is named as that.

**Which ties end when:** those that are the tests' alone in step 1; one that waits for something in `src/` with that import, in the same commit (cl-vk7/308#2). Before a package moves, `tests.py` prints no tie but those this table says stay. `lockTold.test.ts`' part on `retried` stays with `dalbo`, as `layout/migrations.ts` does.

## A check that reruns when it should

**A fault today, on `main` too.** A task's inputs name its own package's files, not those of the packages it depends on. Tried in a scratch copy with moon 2.6.10: `packages/brands` changed, and `dalbo:typecheck` passed from the cache. With five packages this would be the ordinary case: a change to `dalbo-facts` would leave every store's tests unrun, and passing.

**The fix, tried:** `{ project: "^", group: "sources" }` among the inputs of every task that reads code: types, lint, each kind of test. The same change then failed `dalbo:typecheck`, as it should. **It names a package's direct dependencies, and no further** (cl-rp1 tried a chain of three). Each package here names all it uses, which case 2 holds. **A dependency's package.json counts too:** a change to its `exports` reran the lint and not the types or tests, so each of those tasks also names `/packages/*/package.json`, as the lint does.

It's backlog item 210, in slice-031a (devalbo, 2026-12-22: "2 - yes"), so it's there before this slice starts.

## Cases

1. Each row of the refused imports, planted in each package it covers, is refused by what the table says, and for that reason.
2. Each package's package.json has in `dependencies` the workspace ones in `PACKAGE_RULES`, no more, no fewer; in `devDependencies` none but `dalbo-vitest-preset`; a new package with no row fails.
3. A change in `dalbo-facts`, and one in its `shared-test/`, reruns the types, lint and every kind of test of all five, `dalbo`'s property, seams, integration and scenarios each tried; one in `dalbo-store-json`, its own and `dalbo`'s and no other store's; one in `dalbo`, only its own. By hand with moon, its output kept: a test of moon would be a slow one.
4. Each store's package runs slice-031a's shared test on itself, alone, by its own storage. All seven, as a command opens them, run in `dalbo-store-tests`, and by name none is lost from the 199 there were.
5. `drizzle-kit generate` finds nothing to do, and every migration's name and hash is the one before.
6. A copy of the shared store, each of the three stores read apart by the new dalbo: the same rows of each kind. `facts migrate` says there's nothing to do. A row the new dalbo writes is read by `main`'s, since other worktrees will still be on it.
7. A write SQLite refuses is said in the same words as before; so is a store that can't be made, on a table already there.
8. A page written, one kept by hand, one stale and one the flag turns off: the same as before, through `PagesOfRows`. **A write that touches several pages asks `of` once,** by a fake that counts: asked once a page, the rows are read again for each, some 38 ms a page, under the lock (cl-vk7/317#1).
9. `dalbo help` and `slices`, timed ten times each before and after: no slower than the spread before.
10. Coverage 100% in each package, by its own unit tests alone.
11. This dalbo on `main`'s commit, with one file not committed in each package's folder in turn: not released, that folder named. Nothing uncommitted: released. A folder that isn't there: not released. By the fake git, its arguments held exactly, `:(top)` and all, since it answers whatever it's asked; and once by hand on real git, in a scratch repo, before the hand-off.
12. **Two dalbos, the same words:** `main`'s and this one run the same commands on two copies of one scratch store; what's printed, the exits and the files written are the same whole, times and ids aside. Step 1 changes the helpers the scenarios rest on, so their passing doesn't show it alone (cl-rv1/346#3).
13. **Faults planted in each store,** the same ones before step 1 and after the move, each caught by that store's own package alone; one in what puts stores together, by `dalbo-store-tests`' or `dalbo`'s, saying which. `checks/planted-faults/plant.py` names files by path, so its paths move with them. Coverage shows a line ran, not that a wrong result fails.

14. **Each `shared-test` entry is refused** from a `src/`, a `bin/`, and another store's tests, each planted, and `dalbo/shared-test` from every package but `dalbo-store-tests`.
15. **A change in any package's `src/` or `shared-test/` reruns `dalbo-store-tests`; one in it reruns no other package's.** By hand with moon, as case 3.

## The seams

| Given                             | To             | Its fake                                 |
| --------------------------------- | -------------- | ---------------------------------------- |
| `PagesOfRows`                     | the JSON store | two made-up pages                        |
| `PageFlags`                       | the JSON store | a value                                  |
| `OldRowsRewriter`                 | the JSON store | one that changes one row, or refuses one |
| `StillCurrent`, slice-033b's      | the JSON store | passes, then throws at a turn it's told  |
| `Running`                         | Evolu          | a set of process numbers                 |
| `LockPort`, `Clock`, `AlarmClock` | every store    | `memoryLock`, `steppedClock`, as now     |

## Settled at its review

Both kept as written, by cl-rp1 too: changing either would be more than a move.

1. **Evolu's package needs `node:fs`** to make and find its files, so it's a Node package as it stands. A browser's Evolu is a later slice's (the plan's 8).
2. **`dalbo-store-json` says its warnings as Optique messages.** Kept, since changing them would be more than a move.
