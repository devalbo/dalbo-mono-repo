# slice-062h: the tests that went, and why

`pnpm quick` counts 280 added, 115 gone and 23 moved, none weaker, against the candidate (`03329a0a8`), at `c129322d7ef940077305d5433d0ca6e344a67402`. By cl-rv1, 2026-12-30.

## What they tested went too: the way up from version 1 (Design 7)

The review, the rebuild and `--reviewed` are out, and a store from before 2026-12-14 is refused `STORE_TOO_OLD`, held by `tooOld.test.ts` and the scenarios.

- **Unit, `commands/store`:** `migrateRebuild`, `migrateReview`, `migrateStops`, `rebuildZips`, whole; one case of `repoName`; in `json/migrate`, the second run given a review's hash.
- **Unit, `facts`:** `layout/rebuild`, `rebuild/*`, and of `migrating/`, `classify`, `notes`, `readOld`, `readOldLeft`, `review`, `versionOneIds` and `versionOneFacts`.
- **Unit, `adapters/facts`:** `readOld`, `versionOneRead`.
- **Property:** `classifierAccounts`, `rebuildKeepsFacts`.
- **Integration:** `storeNothingLost`, `storeRebuildHeld`, `storeReviewHeld`, whose V5b is in `releaseHeld` now; and `releaseHeld`'s store brought up from version 1.

## What they expected has changed, and what holds it now

| Gone                                                                                                         | Now                                                                                                                   |
| ------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| Feature `facts-migrate`: the trio refused, naming three runs; and those three runs                           | `facts-migrate-whole.feature`, one run for all, and MIGRATE-75, one after another                                     |
| `migrating/migrate.test.ts`: the pair, and the trio, refused naming a run each; a folder missing or diverged | The same file: every store in one run; a lost store made again; the last one named. Diverged is in `facts-migrate.feature` |
| `migrating/migrate.test.ts`: SQLite, and Evolu, each backed up and its version written alone                 | `whole/wholeRun.test.ts`, each older one, and the version last                                                        |
| `migrating/migrate.test.ts`: each old row said by its old id and new                                         | `json/migrate.test.ts`, and the scenarios                                                                             |
| `migrating/keptRewrite.test.ts`: the file only taken away where the store is current                         | `whole/leftBefore.test.ts`, a run that had finished                                                                   |
| `migrating/migrateFails.test.ts`: at the backup, nothing was changed                                         | The same, now `nothing was lost`: what the run is to do is kept by then                                               |
| `json/migrate.test.ts`: the JSON store missing, a run named for each                                         | `whole/wholeRun.test.ts`, made again; and the one that's named and lost is refused in `migrate.test.ts`               |
| `judged.test.ts`: older, the pair's each named                                                               | The same file: one run brings it up, however many there are                                                           |
| Integration `storeRefusalsHeld`: `facts migrate` refused on an older store, and on a missing one             | The same, where it mends nothing: it mends those two now                                                              |
| `released.test.ts`: the last thing done is to bring SQLite up                                                | The same case, that it's among what was done, since the kept file goes after                                          |

## The same thing, held in another place

| Gone                                                                                    | Now                                                                                              |
| --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `copying/notStores.test.ts`, and `copyStops.test.ts`' what's no store's failure         | `store-combined`'s `whole/copyStopped.test.ts`: what copies is there now                         |
| `copying/stopped.test.ts`: a lost file filled apart, and a JSON store whose undo failed | The same file, asked of which stores have what was copied                                        |
| `copying/stopped.test.ts`: SQLite's COMMIT failing, said once as whose refusal it is    | `store-combined`'s `whole/copyStopped.test.ts`, by the same title                                |
| `closingBadly.test.ts`: Evolu closing last, every store having them                     | The same file: Evolu closes before the JSON store's turn, so that one lacks them, and is said to |
| `v1.test.ts`, its first two                                                             | The same two, under a heading that says it's kept for the tests alone                            |
| `sets/rowsCompared.test.ts`, its two of stores that end apart                           | Nothing: cl-rp1 took out what they tested, a helper of the scenarios that none uses now (1057)   |
