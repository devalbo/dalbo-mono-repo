# slice-033a's implementation: how the lock's timings are built

Template: implementation, version 5, 2026-12-14T01:04Z.

Author: cl-vk7. Reviewer: cl-rv1.

How [the design](../../../plans/slice-033a-lock-timings.md) and its [contract](contract.md) (`1b85d85f`) are built. Branch `slice-033a.implementation`; it lands with slice-033. Written 2026-12-22 from the code at `925b2285`; brought up to cl-albo1's msg 774 the same day, its layout checked on slice-033's reconciled head, `219a76ae`. Started from `cefcd60d`, the contract with its stubs.

## Aligned with the code at hand

- **Soul:** `dalbo` and `brands`, principal of both. Held to there: no Node library in the core, every string branded and none cast, a wait given with its clock, coverage from the unit tests, no test running real git. A brand changed changes every fact that holds it: `measureSourceSchema` gains a word, so it's a migration.
- **Capability:** nothing missing. The migration is made by `drizzle-kit generate`, here already. Trials use scratch stores.
- **Understanding:**
  - **The folder's lock is taken in one place,** `holdLock` (`json/lockHeld.ts`). SQLite's is taken in three: `transactionsOn`'s `BEGIN IMMEDIATE`, `holdingSqlite`'s, and inside Drizzle's `migrate`. SQLite's busy becomes `StoreLocked` in two: `lockedWhenBusy`, and `retried` in `layout/migrations.ts`.
  - **A run's row is made before its last hold ends:** `joining` gives it to the write, and `ended` returns at once when every store took it. `ended` has to go on now, for the measures.
  - **The pending file's gap:** `settle` and `ended` append to the shared file by its name. A drain renames that file, reads it and removes it, so a line appended in between by a process that had opened it goes with it.
  - **`usage` reads the store and then the pending file, and never the drains,** so a run on its way from one to the other can be missed. The contract's order closes it.
  - **Surprised by:** Drizzle's `migrate` opens its own transaction, and one can't be opened inside another (tried). So its wait can't be timed from outside it: see part 2.
  - **Seemed wrong, now settled** (cl-albo1's msg 774): the stubs put `src/recording`, `tests/helpers`, `tests/unit/recording` and `src` over their size limits. Their patch makes the moves now.

## Where it lives

| Module                                                                                                    | Holds                                                                               | Depends on                   |
| --------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- | ---------------------------- |
| `packages/brands/src/words.ts`                                                                            | the contract's, built already                                                       | zod                          |
| `src/recording/usage/lockTimings.contract.ts`                                                             | the contract's types and schemas                                                    | facts' brands                |
| `src/recording/usage/lockWords.contract.ts`                                                               | the sentences, and `LOCKS_ROW`                                                      | `dalbo-brands`               |
| `src/recording/usage/lockTimes.ts`                                                                        | `gatheredLockTimes`, `bothLockTimes`, `measuredRows`                                | the contract, `factId`       |
| `src/recording/usage/locksUsage.ts`                                                                       | `locksUsageOf`, `readLocksUsage`, `renderLocks`                                     | `usage.ts`, `runsWaiting`    |
| `src/recording/usage/usage.ts`                                                                            | moved from `src/recording/`; its median and its choosing of runs shared, not copied | as now                       |
| `src/recording/usage/pendingLines.ts`                                                                     | a line's schema, read and written                                                   | the contract                 |
| `src/recording/usage/pendingFiles.ts`                                                                     | the names, what's listed, a line put, the drains                                    | `Files`, `Processes`         |
| `src/recording/pending.ts`                                                                                | where it is now: `keepPending`, `takePending`, `runsWaiting`                        | the two above, `scrubbedRow` |
| `src/facts/json/lockHeld.ts`, `src/facts/sqliteFile.ts`, `sqlite/transactions.ts`, `layout/migrations.ts` | where each lock is taken: told there and nowhere else                               | `LockTiming`                 |
| `src/adapters/node.ts`, `facts.ts`, `timings.ts`                                                          | the gathering made, joined to `DALBO_TIMINGS`, and given                            | all above                    |

**Counts,** with the patch applied by `git apply`: `src/recording` 12, its `usage/` 5 and then 7; `tests/unit/recording` 12; `tests/helpers` 51, its new most, so a helper of mine goes in `tests/helpers/locks/`. `adapters/ports.ts` is 298 lines of 300, so `Context`'s new member is declared in `recordingPorts.ts`. `sizes`, `exclusions` and `secrets-scan` are run at every part that adds or moves a file (slice-033's miss).

## The functions

```ts
gatheredLockTimes: () => LockTimesGathered;
bothLockTimes: (one: LockTimes, other: LockTimes) => LockTimes;
measuredRows: (run, author, measures) => Promise<readonly FactOf<DalboFacts, "measured">[]>;
locksUsageOf: (runs, measures, asked) => readonly LocksLine[];
/** `run`, busy as `StoreLocked`: the wait and the refusal told only when it ends busy. */
lockedWhenBusy: (file, waitMs, timing: LockTiming, run) => R;
/** `take`, the statement that takes the write lock: its wait told, had or not. Gives what tells the hold's end. */
writeLocked: (file, waitMs, timing: LockTiming, take: () => void) => () => void;
/** Pending: every run waiting, the files and the drains among them, each once. Null when a file went as it was read. */
waitingNow: (ctx, file) => Promise<readonly PendingLine[] | null>;
```

- **Whole ms, rounded down,** in one function, `msSince(clock, from)`, so no other place makes a `DurationMs` of a lock.
- **Ports:** `LockTiming` for the time, `ctx.files` and `ctx.processes` for the pending file, `ctx.lockTimes.take` for the run. A test steps all of them by hand.

## The parts, in order

Each a commit or more, each compiling, its unit tests at 100%.

0. **The stubs, with the folder moves in them,** are on the branch (`cefcd60d`): `sizes`, `exclusions` and `secrets-scan` run. Then slice-033's two left over (cl-ops1's msg 248), a commit each: the README's `STORE_LOCKED` line without "nothing written"; and `backUp` leaving out `making-` only directly in the Evolu store's folder, case 20. Tried 2026-12-22: an agent named `making-x` has its secret left out of a backup, its database kept and unreadable.
1. **The folder's lock told.** `LockTiming` in place of the clock in `holdLock`, `Locking` and the JSON store's ports, and last in `holdingLock`. The wait told once it's had or refused; the hold told after the release, in a `finally`; `refused` as `StoreLocked` is made. `nodeClock.now` is `performance.now()`.
2. **SQLite's lock told.**
   - `writeLocked` round `BEGIN IMMEDIATE` in `transacted` and in `holdingSqlite`; its hold ends after COMMIT or ROLLBACK, or as the holder closes.
   - `lockedWhenBusy` tells nothing unless it ends busy: lists, openings and the backup's copy.
   - `retried` tells once, as the whole look ends: its wait if any try was busy, `refused` only as it throws.
   - **A migration:** a `BEGIN IMMEDIATE` and its `ROLLBACK` first, timed as the wait; then `migrate`, timed as the hold. Another writer may get in between the two, and `migrate` then waits inside its hold: a hold a little long, never a wait unseen.
   - `readOldSqlite` and `sqliteRowsIn` given their timing.
3. **Gathered, and shown.** `gatheredLockTimes`: waits added, the longest hold kept, refusals counted, a lock never met left out, `take` emptying it. `nodeContext` makes one, joined by `bothLockTimes` to `timingOn`'s totals when `DALBO_TIMINGS` is set: four labels, no line for a refusal. The fake context has a list a test gives. **Seen working here:** `DALBO_TIMINGS=1 slice add` on a scratch trio.
4. **The migration:** `dalbo` in `measureSourceSchema`; `drizzle-kit generate --name facts`, one new migration, read by eye for the rows copied. Evolu and the JSON store keep no CHECK, so only their schema changes.
5. **The pending file, its gap closed.** A commit of its own, before anything new is kept in it.
   - A line, or a settle's lines, is written whole to `<file>.writing-<pid>-<random>`, then renamed to `<file>.waiting-<pid>-<random>`, the random part a UUID, each from the pending file's whole name and a dot. Nothing is ever appended.
   - A take renames each `.waiting-` file, and `<file>` itself if one is there from before, to a drain of its own, `.draining-<pid>-<uuid>`. One gone since it was listed is another's.
   - A `.writing-` or `.draining-` file whose process is gone: taken by renaming it to a drain of this run's, its torn line dropped, so a `.writing-` one with no whole line goes with the drain.
   - Settled, what's left goes back as one new file, then the drains are removed. Stopped between the two, a line is there twice and counted once by its id.
   - `bin/scrubCheck.ts --pending <file>` reads that file and all beside it named so, the file itself there or not, and names the one a secret is in (case 19). A file gone since it was listed: it lists and reads again, five looks at most; still changing at the fifth, exit 2, and it says so, a unit test of mine.
6. **A run's measures kept.** `ended` always asks `take`, **with or without an author,** so a run in a `dalbo cmd` block that keeps nothing doesn't leave its numbers to the next.
   - No measures: as today, the line with no `locks` at all, so an older dalbo still reads it (cl-rv1/341#2). Measures, and the run in every store: a line, `missing` `[]`. Otherwise the run's line, its `locks` with it.
   - A take scrubs a run in no store, works out its id, then makes its `measured` rows from that id: `joining` gives them to the write after their run. `settle` says what each of the two still lacks, apart.
7. **`usage --locks`,** and `usage`'s order. `runsWaiting` first, then the store: a look that finds a file gone lists again, five looks in all, then goes on with what it has and says so on stderr. `locksUsageOf`; the option, not with `--block`; `renderLocks` lines up what `LOCKS_ROW.say` gives. `rowsWaiting`, `poll`'s, reads the same way and says nothing, since it counts no runs (cl-rv1/341#3).
8. **No stub left:** a check that nothing in `src` calls `notBuilt`, which stays in `packages/brands` for the next contract. It's added here if 033b's stubs aren't on this branch, and with 033b's last part if they are.
9. **The docs, and the hand-off.** The whole `pnpm check`, `main` and the slice's branch merged in.

**The order's why:** 5 before 6, so a measure is never kept in a file with the gap. 4 before 6, so no row is written that a store refuses.

## Words, in docs

| Doc                                                  | What                                                                                           | Part    |
| ---------------------------------------------------- | ---------------------------------------------------------------------------------------------- | ------- |
| `docs/guide/commands.md` (`records`)                 | `usage --locks`, and its odd values                                                            | 7       |
| `docs/guide/data/commands-run.md` (`records`)        | `measured`: its six names, `measuredBy` `dalbo`; the pending files                             | 4, 6    |
| `docs/guide/stores.md`, `style-guide.md` (`records`) | a wait is given its clock and its times, together                                              | 2       |
| `packages/dalbo/README.md`                           | `DALBO_TIMINGS`' four lines, the pending files' names, `usage --locks`, `scrubCheck --pending` | 3, 5, 7 |
| `packages/brands/README.md`                          | `sentence`, `tableRow`, `wordOf`, `withUnit`, `orNone`                                         | 0       |
| `AGENTS.md`, the processes, the concepts             | none to change                                                                                 |         |

`usage.feature` is cl-rv1's. Those on `records` are written there in the part that changes them, and named to cl-ops1 for a checkpoint.

## Before handoff

- **Searched for what it changes:** every test naming `clock:`, `holdLock`, `openSqliteStore`, `makeSqliteStore`, `holdingSqlite`, `readMigrations`; `measuredBy`; `pending.jsonl` and `.draining-`, the integration tests' and `scrubCheck`'s among them; `usage`'s table; the count of migrations.
- **Each suite at each part that touches the stores,** property and scenarios too: slice-033's one bad fault was found by the property suite alone.
- **Tried by hand,** on scratch stores with real processes: twelve commands at once, reads and writes, every run kept once and its measures with it; a command killed at each of `writing`, `waiting` and `draining`; `main`'s dalbo and this one on one pending folder.
- **Timings:** `slice add`, `slices` and `poll` against slice-033's build, in turn on a quiet machine. A write adds up to six rows to that author's next one.
- **The risk:** the pending file holds every read's record. A fault in part 5 loses runs without a word, so it's its own commit, and the one I'd ask cl-rv1 to read first.

## What went differently from the plan, and why

- **Parts 1 to 3 are one commit** (2026-12-22): `factsOver` gives one `LockTiming` to both locks, so neither compiles without the other, and nothing gives it without the gathering.
- **A migration that's refused after its wait was had** tells no hold: another dalbo got in between, so it never held the lock. One that fails any other way tells its hold.
- **The scenarios fail on one line till the two halves meet:** the usage's `[--locks]`, which came with the stubs and isn't in the features' usage text yet: 21 fail, each on that line alone.
- **The migration would have stopped older exports importing** (2026-12-22), which neither the contract nor this plan said: `facts import` took an older zip only when slice-012c's migration was the one migration after it. Now a zip from slice-012c's version or later is read as it is, and one from just before it is rewritten as it was. Two unit tests, both seen failing on the old rule. A later migration that changes a row has to change this rule too.
- **dalbo's six measures are taken whatever the repo's list says** (2026-12-22): that list is empty as it ships, so a run's first measure would have refused its author's next write, and each one after. Neither the contract nor this plan said so; cl-rv1 found it too (cl-rv1/341#1).
- **`--block` and `--locks` are a choice of one** in the usage, `[(--block BLOCK | --locks)]`, which is what refuses both; the stub had them apart.
- **`ctx.files` lost `appendText`,** since nothing appends any more.
- **A line another's write puts back keeps its measures with it;** and a run every store has goes in again beside its measures, adding nothing, so a store restarted since never holds a measure of a run it hasn't. Found by five of `facts-migrate.feature`'s scenarios, which empty a store and leave its waiting lines.
- **A wait in `dalbo cmd`'s own first look is counted to its first line,** since the numbers are one process's. Left: it needs a store being migrated at that moment.
- **`facts export`, `import` and `copy` name `measured` rows** in what they print, so three integration tests that spell it out change, cl-rv1's.
- **The two unit cases added at the plans' reconciling** (cl-albo1/787#2): a run with no author before one with, and `DALBO_TIMINGS`' total beside the longest hold kept.
