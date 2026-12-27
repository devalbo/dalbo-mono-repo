# slice-033a's contract: the lock's timings

What both halves build to. The code beside this, `1-lock-timings.contract.ts`, typechecked on slice-033's build at `9bba6d60`, goes to `src/recording/usage/lockTimings.contract.ts` on the slice's branch. Drafted by cl-albo1, 2026-12-22, from the design devalbo approved; read again once slice-033's build is reconciled, since it builds on that. Changed only through cl-albo1.

## The interfaces

- **`LockTimes`, told by whatever takes a lock:** `holdLock` for the folder's; for SQLite's, whatever runs the statement that takes the write lock (`exclusive`, a write, a held write, the backup's hold, a migration). A wait is told as it ends, taken or refused; a hold as it's let go, however its body ended. **A statement that ends busy tells its wait and `refused`, whatever it is,** `readMigrations`, a list's `SELECT` and an opening among them, so a run refused at its open is counted. **`readMigrations` tries every 2 ms, so it tells once, as its whole look ends:** its wait if any try was busy, and `refused` only when it throws `StoreLocked`. One that isn't busy and takes no write lock tells nothing.
- **`LockTiming`, a clock and the times, is given to each that waits:** in place of the clock in `holdLock`, `readMigrations`, `lockedOver`'s `Locking` and the JSON store's ports; last in `openSqliteStore`, `makeSqliteStore`, `holdingSqlite`, `holdingLock`, `readOldSqlite` and `sqliteRowsIn`. Evolu alone has it by `folderLocked`, through that `Locking`; `openEvoluStore` takes no lock, so is given none. The timed types are in the code. A hold passed in is told once, by whoever took it.
- **What's timed:** by the `Clock` given, in whole ms, rounded down. **That clock never goes back:** `nodeClock.now` is `performance.now()`, so no time is below 0; nothing reads it as a date.
- **`refused(lock)`** is told after its wait, as `StoreLocked` is made, naming the lock that has it in `held`. SQLite waits inside its own statement, so its wait is that statement's time.
- **`GatheredLockTimes`:** waits added up, holds by the longest. **`take` empties it,** since `dalbo cmd` runs several commands in one process and each has its own. A lock not taken or waited for gives no measure; one refused gives its wait and the times it was refused, `folder-lock-refused` or `sqlite-lock-refused`, a `count`.
- **`DALBO_TIMINGS=1`** adds each to its totals, with its count, as every line there: `folder lock wait`, `folder lock held`, `sqlite lock wait`, `sqlite lock held`. There a hold is the total; what's kept is the longest. A refusal has no line of its own there.
- **Kept:** `measured` rows, `aboutKind` `commandRan`, `aboutId` the run's id, `atTime` the run's, `measureUnit` `ms`, or `count` for a refusal, `measuredBy` `dalbo`, both `fromSlik` fields null. **The word `dalbo` in `measureSourceSchema`, and `percent`, last in `measureUnitSchema`, are one migration,** made by drizzle-kit once both words are in; every row is kept. **`percent` is a whole number that may pass 100,** and its measure's name says of what. Nothing here writes one: it's there so a check's load at its start, as a share of the machine's cores, needs no migration of its own.
- **dalbo takes its own six measures whatever the repo's list says** (cl-vk7/306#6, cl-rv1/339#1). The list ships empty, and a name not on it refuses its author's whole write, and each one after, since the line goes back to wait. So it's a rule in `isKnown`, as `line-<n>` is for stages, and not an entry in the list's defaults: a repo that writes its own list would leave them out. A test holds the rule to `LOCK_MEASURES`: each of its names passes, and one near them doesn't.
- **A wait in `dalbo cmd`'s own first look,** before its first line runs, counts to that first line.
- **An older export still imports.** `facts import` reads a zip from slice-012c's version or any later one as it is, since this migration adds words and changes no row; one from the version just before slice-012c is rewritten, as now; anything older is `IMPORT_OLDER`, as now. A later migration that changes rows has to change this rule.
- **A command's measures always wait in the pending file,** as its last hold ends after its own write. A run with no author keeps none, as it keeps no row.
- **A line of the pending file** is `pendingLineSchema`: a run and its measures. `missing` `[]` says the run is in every store and only its measures wait. A run in no store yet is scrubbed first, then its id worked out, then its measures' rows made from that. An older dalbo drops a line with `locks`, as one that isn't its own: only a run's record goes.
- **The pending file's gap (item 202 b), closed with no lock:** nothing is added to a file that another may be taking. Each line is written as a file of its own beside it, whole, then renamed to be seen; a write takes each by renaming it, as it does now, and puts the others' back as one new file. A file from before is taken as it is. **Every one of these files is named from the pending file's whole name, then a dot:** `<pending>.writing-<process>-<random>` as it's written, `<pending>.waiting-<process>-<random>` once whole, `<pending>.draining-<process>-<random>` as now (cl-rv1's msg 335). **The random part is a UUID, as a drain's is, never a count:** a rename replaces what has that name, and a process number is used again, so a count begun at 1 could put one run's line over another's that was still waiting. One whose process is gone is taken if its line is whole, and removed if not.
- **`scrubCheck.ts --pending <file>` reads that file and every one beside it whose name begins with its name and a dot,** each once, though named twice. The file itself needn't be there while one beside it is, since a line waits in a file of its own; none at all is can't be read, exit 2, as now. **One gone since it was listed** was taken by a command that writes: all are listed and read again, five looks at most, as a view has; still changing at the fifth, it's exit 2 and says so, never read past, since a secret could be in what it missed (cl-rp1/236#3). Or a secret in a file nobody named would pass.
- **A migration's lock** is taken inside Drizzle's own transaction, so its wait is timed by a `BEGIN IMMEDIATE` and its rollback just before, and refused there; the migration is the hold. Another dalbo getting in between the two is counted in the hold.
- **A view reads what's waiting first, drains among it, then the store,** so a run on its way from one to the other is seen in one at least; one seen in both is counted once, by its id. A file gone since it was listed: it lists again, five times at most. Then it goes on with what it has and says on stderr `dalbo: some runs were being written as this was read, so they may not be counted`. A view is never refused for it. `usage` without `--locks` reads in this order too.
- **`LocksUsageOf`:** `--command`, `--agent` and `--since` choose runs, as `usage` does. A run counts under `refused` on the lock its own measure names, once however many times it was. The median is `usage`'s own: the lower middle one.
- **The order:** by command as `usage`, then `folder` before `sqlite`.

| Code            | Commands                       | Comes after          | Exit |
| --------------- | ------------------------------ | -------------------- | ---- |
| the usage error | `usage --locks` with `--block` | the words being read | 2    |

`usage --locks` refuses otherwise as `usage` does. `--agent` takes what `usage --agent` takes, with the same answer for each odd value.

## The seams

| Port                 | Taken by                                | What it's asked                | Its fake                                       |
| -------------------- | --------------------------------------- | ------------------------------ | ---------------------------------------------- |
| `LockTimes`          | `holdLock`, SQLite's opening and writes | to be told, never asked        | a list of what it was told                     |
| `ctx.lockTimes.take` | `runRecorded`, as a command ends        | what's come since last asked   | a list given by the test                       |
| `Clock`              | what tells `LockTimes`                  | the time, before and after     | the stepped one there now                      |
| `ctx.files`          | the pending file                        | to write, rename, list, remove | the one in memory, stopped after any operation |

## What `usage --locks` prints

```text
command     lock    runs  refused  median wait  longest wait  median hold  longest hold
poll        folder    12        1         0 ms      10003 ms        45 ms         61 ms
poll        sqlite    12        0         0 ms          3 ms        31 ms         40 ms
```

A hold nobody had is `-`. With no runs: `dalbo: no command has taken a lock`.

A run with one of a command's locks alone has a line for that one. Every number is right-aligned, a name left, as `usage`'s table.

## The catalog's entry

The usage line is `[(--block BLOCK | --locks)]`, not the stub's `[--block BLOCK] [--locks]`: it's how `tx` says one or the other, and what gives the usage error above its words (cl-vk7/306#1).

`usage` gains the option `locks`: `--locks`, no value, "each lock's waits and holds, in place of the counts", marked safe; its contract stays `usage.feature`. Not with `--block`.

| Given                                                  | It gives                                |
| ------------------------------------------------------ | --------------------------------------- |
| `--agent nobody`, or an agent with no runs             | `dalbo: no command has taken a lock`    |
| `--agent a,b`, or `--self`                             | what `usage --agent` gives for it now   |
| `--command` naming one that takes no lock, as `slices` | `dalbo: no command has taken a lock`    |
| `--command` naming no command                          | what `usage --command` gives for it now |
| `--since` a time to come                               | `dalbo: no command has taken a lock`    |

## The stubs

`1-lock-timings.stubs.patch`, applied from the repo's top as this slice's branch starts, with the two contract files in it, at `packages/dalbo/src/recording/usage/lockTimings.contract.ts` and `lockWords.contract.ts`. Made on slice-033's build at `925b2285`, and applies with `git apply` to its reconciled head, `219a76ae`: types, lint and the folder sizes pass, and the whole unit suite with the second's over it.

- **The folder moves are in the patch** (cl-vk7's msg 300: as first placed, seven folders would have passed their limit), so both halves start from one layout: `usage.ts` and its test into `usage/`; `holdLock.ts` and `memoryLock.ts` into `tests/helpers/locks/` with `takenLocks.ts`. `tests/helpers`' approved number goes down to 51. **A new helper of either half goes in `tests/helpers/locks/`,** never in `tests/helpers` itself.

- **Asked for by devalbo, 2026-12-22:** "contracts should provide stubs for feature steps to execute against"; "regexes/parsing should have converters to and from branded values inside contracts"; "ideally, these converters might already be part of library or factories just by virtue of how they were constructed as branded types"; "put these improvements/fixes in with the slice".
- **`packages/brands/src/words.ts`, built, not a stub,** since both contracts are written with it: `wordOf(schema)`, a brand's value from its word and back, from its schema alone; `withUnit`, `orNone`; `sentence(template, words)`, a step's pattern, its data and its words from one line; `tableRow(words)`, a table's. **`say` reads back what it said, and throws if that isn't the same data,** so a value that hides where one ends is never printed. No brand there now changes.
- **`packages/brands/src/notBuilt.ts`:** what every stub's body throws, beside `words.ts`, since both are what a contract is written with. None is left at a landing: a check for it is the last build step.
- **Each function** where it will be: `recording/usage/lockTimes.ts`, `recording/usage/locksUsage.ts`. `usage --locks` is read, and stops at `not built yet: readLocksUsage`.
- **Each step sentence,** `tests/integration/steps/records/locksSteps.ts`: it reads its words into the contract's data and stops. The verifier writes its body.
- **Each sentence and printed line read and said again the same,** `tests/unit/recording/usage/lockWords.test.ts`.

**A printed line is made by the same definition its test reads:** `LOCKS_ROW.say`, then lined up.

## The step sentences

New ones; the rest are slice-033's (`Given another dalbo holds the store's folder`, `… holds SQLite's file`, `When the other dalbo lets go`) and `usage.feature`'s.

| Step                                                                                       | Means                                                                                                                                  |
| ------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| `Then it lists <command> on the <folder or sqlite> lock`                                   | `usage --locks` printed a line for that command and that lock                                                                          |
| `Then it lists <command> on the <folder or sqlite> lock alone`                             | a line for that lock, and none for the other                                                                                           |
| `Then it lists no lock for <command>`                                                      | it printed none for that command, on either                                                                                            |
| `Then <command>'s <folder or sqlite> line has <n> refused, and a wait of at least <ms> ms` | that line's `refused`, and its longest wait                                                                                            |
| `Then <command>'s <folder or sqlite> line is as it was before`                             | the same, number for number, as in the `usage --locks` the scenario ran before this one                                                |
| `Then <command>'s <folder or sqlite> line has no hold`                                     | both its holds are `-`                                                                                                                 |
| `Then the timings have <label>`                                                            | stderr's timings, asked for by `DALBO_TIMINGS=1`, have a line of that label, as `folder lock wait`; its number isn't looked at         |
| `Then the stores hold <command>'s lock measures`                                           | every store of the set has that command's first run's `measured` rows, each about that run's id, and the pending file has none of them |
| `Given a store from before slice-033a holding <slice>`                                     | made with every migration but this slice's, set up by `init`, as slice-033's `a migration behind`                                      |

**No step looks at an exact time:** a wait made on purpose is looked at for its least alone.

## The fixtures

- **A pending file from before this slice,** two lines with no `locks`, one of them with stores missing: `tests/helpers/locks/`, made by `main`'s dalbo before this slice, never by hand.
- **`takenLocks`,** a `LockTimes` that keeps what it's told, in order: `tests/helpers/locks/`, both halves'.

- **A `ctx.files` that stops after any operation,** for case 14: the verifier's.

## The cases

| Case | Kind        | Shows                                                                                                                                                                                                                                                      |
| ---- | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | scenario    | `DALBO_TIMINGS=1 slice add` on the trio: the four lines                                                                                                                                                                                                    |
| 2    | scenario    | `slice add` on SQLite, then `usage --locks`: a `sqlite` line alone                                                                                                                                                                                         |
| 3    | scenario    | the same on the JSON store: a `folder` line alone                                                                                                                                                                                                          |
| 4    | scenario    | the same on the pair: a `sqlite` line alone                                                                                                                                                                                                                |
| 5    | scenario    | the same on the trio: a line for each                                                                                                                                                                                                                      |
| 6    | scenario    | the same on Evolu alone: a `folder` line alone                                                                                                                                                                                                             |
| 7    | scenario    | `slices`, which takes no lock: no line for it                                                                                                                                                                                                              |
| 8    | scenario    | `slice add` refused `STORE_LOCKED`, three times over: the folder held; another writing to SQLite; SQLite's file held, so refused at its open. Each has it refused on that lock, its wait no less than the wait given, its hold `-`                         |
| 9    | scenario    | `slice add`, then that author's `slice set`: `slice add`'s measures are in every store, and its line is the same before and after                                                                                                                          |
| 10   | integration | a store from before the word `dalbo`: `facts migrate`, and every row is there. Then a row by `dalbo`, and one of 250 `percent`, are kept and read on each store; before it, SQLite refuses both                                                            |
| 11   | unit        | a lock taken three times in a run: the waits added up, the longest hold kept                                                                                                                                                                               |
| 12   | unit        | two commands in one `dalbo cmd`: each its own numbers                                                                                                                                                                                                      |
| 13   | unit        | a run waiting whose words a newer scrubber changes: its measures name the id it's written with                                                                                                                                                             |
| 14   | property    | runs put in and taken by several at once, stopped after any file operation, two of them with the same process number one after the other: every run whose line was whole is there once by its id                                                           |
| 15   | unit        | a line from before this slice is read, its `locks` null                                                                                                                                                                                                    |
| 16   | unit        | a write settling between a view's two looks: its run is counted, once                                                                                                                                                                                      |
| 17   | unit        | a file gone at every look: five looks, then what's there, and the line said                                                                                                                                                                                |
| 18   | unit        | waited 12 s in all for the folder and had it, then refused SQLite after 10 s: refused on `sqlite` alone                                                                                                                                                    |
| 19   | integration | `scrubCheck.ts --pending <file>` with a secret in a waiting file alone, and the pending file itself not there: found, and that file named. A unit test beside it: a file gone after it's listed, once, is found in the next look; gone at all five, exit 2 |
| 20   | unit        | a backup of a store with an author named `making-x`: `authors/making-x.secret` is in it                                                                                                                                                                    |
| 21   | integration | a zip exported at the version `main` has now, before this slice's migration, imported by this one: every row there, by its id, none rewritten                                                                                                              |
| 22   | unit        | a store whose list of measures is its repo's own, with none of dalbo's: a run that waited, then its author's next write: both go in. Each name in `LOCK_MEASURES` passes, `folder-lock-other` doesn't                                                      |

**Brought from slice-033's reconciliation** (cl-ops1's msg 248), built here, since it's all one land: the README's "A lock held past its wait is `STORE_LOCKED`" no longer says nothing was written; and `backup.ts` leaves out only a `making-` name directly in the Evolu store's folder, case 20.

## Changes

- **2026-12-22, after the reviews** (cl-rp1's 25 to 28, 36 to 38; cl-vk7 msg 294; cl-rv1 msg 325): `LockTiming`, and a timed type for each that waits; a clock that never goes back; a refusal told and kept, its lock never guessed; a statement that ends busy timed, whatever it is; what's waiting read before the store, with an end to looking again; the file being written named for its process; `… lock alone`; `say` checking itself; `row` now `tableRow`.
- **2026-12-22, after cl-vk7 msg 296 and cl-rp1 msg 230:** agreed by both. `EvoluStoreTimed` gone; `readMigrations` tells once; `readOldSqlite` and `sqliteRowsIn` given their timing.
- **2026-12-22, after cl-rv1 msg 331:** case 9's sentence, `… line is as it was before`.
- **2026-12-22, after cl-vk7 msg 300, cl-rv1 msg 335 and cl-ops1 msg 248:** the folders, the moves in the patch; `notBuilt.ts` in `packages/brands`; the waiting files' names and `scrubCheck`; a migration's wait; cases 19 and 20.
- **2026-12-22, tried on slice-033's signed-off head, `219a76ae`:** `tests/seams/storeParity.test.ts`, newer than `925b2285`, imported `memoryLock.ts` from its old place, so the types failed; its import is in the patch now. There: types, lint and folder sizes pass, unit tests 2,054 passed and 1 expected fail, seams 54. slice-033b's patch applies over it, and its types pass. **`git apply`, never `patch`,** which on macOS leaves the renames undone and exits 0 (cl-vk7's msg 303).
- **2026-12-22, after cl-rp1 msg 236** (its review's 44): `scrubCheck` lists again when a waiting file has gone. Case 19. Agreed by cl-rp1.
- **2026-12-22, at the plans' reconciling** (cl-albo1's own, G1): a waiting file's name ends in a UUID and not a count; case 14 has a process number used twice. The fixtures' folder is `tests/helpers/locks/`, as the stubs said.
- **2026-12-22, by devalbo** (ask 33: "1 - yes"): the unit `percent`, in the same migration as `dalbo`. Case 10.
- **2026-12-22, after cl-vk7 msg 305,** who found that the migration would have made every export before it `IMPORT_OLDER`: which zips still import, as it built them. Case 21.
