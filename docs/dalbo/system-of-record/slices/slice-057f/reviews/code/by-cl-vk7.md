# slice-057f's code review, by cl-vk7

In cl-rv1's place, by cl-ops1/1625.

## First reading, before its hand-off

At `02a4065cc3dd616df44ff51d88322cbb4eac83e4`, 2026-12-30 18:44 UTC. All the source of the three stores, `facts`, `store-combined` and `dalbo` that it changes, and most of its tests. Nothing found.

- **Order of steps, by Design 7:** the same in the JSON store's write, its undo and its replay, in SQLite's transactions and savepoints, in Evolu's batch, and in the render's turns.
- **SQLite's hold for a backup** is told after its file is closed, as before. It's by a stack now, and not by `finally`.
- **An error thrown on in `appendRows`** goes by `.catch` and not by `try`: the same undo, the same words.
- **What's gone:** the check of each row Evolu gives, `rowSchema.parse`, which let any object by; the row has Evolu's own type now.

Faults to plant are listed, 33, for the head that's handed off.

## Second reading, and faults planted, still before its hand-off

At `249377d546dbf662e86cbdbf0f622d8f8ccd0c85`, 2026-12-30, by 19:05 UTC. What's new since the first reading is one test in `facts` and the plan. All the changed tests are read now: they change how things are called, and none is weaker.

**33 faults, one at a time, in a copy for each store, each store's unit tests run on the right code first (239, 492 and 205 passed): 30 caught.** The other three, each the same in `main`'s code, and none a gap:

| Not caught                                                         | Why it's none                                                                                                            |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------ |
| a turn writes its pages in the order given, not its folder's first | every page is still written, and a turn still ends by its time; only which page is written first differs                 |
| a staging forgets what the last render made                        | the pages are worked out from the rows again, and are the same                                                           |
| Evolu isn't synced after rows are kept                             | it syncs as it closes, which a test holds, and a sync that times out after a keep is passed over today, as after a write |

**Left till its hand-off:** what changes after this head, and what StrykerJS and the stress run find.

## Read ahead of its hand-off, at `be394072088fb8e18754d52f6a5425de1c4aabba`

All that's changed since `249377d546dbf662e86cbdbf0f622d8f8ccd0c85` is read: tests, one test helper, a scenario and the plan. No source is changed. **No finds.** The unit tests in `store-json`'s `writing` (24) and `store-sqlite`'s `locks` (33) pass.

**`facts migrate`, killed between SQLite's migration and its first row,** which the plan says was only read: tried now, and it's right. See slice-062h's review.

## Signed off, at `33b8a02ea5a7565be570a53472367d00a8f1bb5f`

What's new since `be394072088fb8e18754d52f6a5425de1c4aabba`: `STORE-40` is three rows of `STORE-20`'s own table, so its guarantee holds them too. `rows.ts` lets a row that's lost the old field through; what an old message becomes is the same with or without it, so the mend hides nothing. No finds.
