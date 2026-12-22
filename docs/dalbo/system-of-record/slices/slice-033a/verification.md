# slice-033a's verification: what shows a lock's waits and holds are told, kept and read back

**Its kind first:** a feature, `usage --locks` and four lines of timings, with a small migration under it, and a rewrite of how the pending
file is added to and taken. So the checks are of three things: what's said, case by case; every row kept, through the migration and through
the pending file, whatever is stopped; and no command changed otherwise, since every lock dalbo takes is touched.

Template: verification, version 9, 2026-12-21T14:30Z.

Author: cl-rv1. Reviewer: cl-vk7.

From the plan and the contract beside this, `contract.md`, with its code, words and stubs, all as they are at the slice's `cefcd60d`, cases 1 to 20. Not from the implementation plan, which I haven't read. The tests were read at
slice-033's build, `925b2285`, and at my own checks for it, `6f3088e4`.

## The tests already in the area, read

- **Replaced:** none.
- **Extended:**
  - `docs/dalbo/features/usage.feature`, USAGE-01 to 06: runs by command, agent and time. Nothing of locks. It gains the rule below; its header
    still says "designed, not built", put right with it.
  - `tests/integration/scrubbed/drain.test.ts` and `checkFixtures.ts`: they read a read's row out of `<store>.pending.jsonl` by that one name. Once
    each line is a file of its own, they'd find nothing there. What they show stays; where they look changes.
  - `tests/helpers/rebuilt.ts` leaves out files ending `.pending.jsonl` when it compares a folder before and after: the new files too.
- **Leveraged as they are:**
  - `common.feature`, ALL-18: the timings of `slices` on the trio, every line given. It takes no lock and nothing is busy, so **it must pass
    unchanged**: that is "one that isn't busy and takes no write lock tells nothing", from outside.
  - `tests/integration/commandsRecorded.test.ts`, R1 to R12: each command's row kept, by whom, in which stores. R4 and R8b go through the pending
    file. They must pass unchanged, `measured` rows beside theirs or not.
  - `tests/property/rebuildKeepsFacts.test.ts`: every fact kept through a rebuild, whatever its kind.
  - `tests/property/importRoundTrip.test.ts`: the same through an export and import. To see at the build: that it makes a `measured` row by `dalbo`.
  - `store-held.feature`: its holders (SQLite's file, its write lock, the folder's lock) and its wait of 200 ms, used by case 8.
- **To read, the builder's, each kept or changed:** `unit/recording/pendingTaken`, `run`, `usage`; `unit/facts/json/lockHeld`,
  `unit/facts/evolu/folderLocked`, `unit/facts/layout/lock`; `unit/adapters/timings`; `unit/sliks/poll/pollMarks`, which reads the file and its drains.

## What's new, and where it's tested

| What the design adds or changes                                           | Covered already, by      | Where it's best tested, and why                                                          |
| ------------------------------------------------------------------------- | ------------------------ | ---------------------------------------------------------------------------------------- |
| Four lines in the timings (case 1)                                        | ALL-18, for none         | Integration: LOCKS-01, through the binary                                                |
| A line a lock, on each set of stores (2 to 6), none for a read (7)        | none                     | Integration: which lock a set takes is the real stores' to show                          |
| A refusal kept, its lock and its wait, at a write and at the open (8)     | HELD-03 to 07, the words | Integration: another process holds the lock                                              |
| Measures in every store once their author writes; the line the same (9)   | R4, R8b, for runs        | Integration                                                                              |
| The word `dalbo`: one migration, every row kept (10)                      | `rebuildKeepsFacts`      | Integration: `facts migrate` by the binary, an export before and after                   |
| Each thing that waits tells the same story                                | none                     | Seams: T-TOLD, one table over all of them, since each is a place of its own to forget it |
| The pending file: nothing lost, whatever is stopped, or runs at once (14) | one gone, two drains     | Property: orders and stops nobody lists                                                  |
| A view sees each run once, while a write settles (16)                     | once, in both places     | The units'; and in the property, at every moment                                         |
| Waits added, holds the longest, `take` empties (11, 12); 13, 15, 17, 18   | none                     | The units': logic, a stepped clock                                                       |
| `usage` without `--locks` reads what waits first                          | USAGE-01                 | The property's view; USAGE-01 to 06 unchanged                                            |

## Holes in the existing tests

| What isn't held, and where                                                                            | What could go wrong unseen                                                 | Decided                                                                                   |
| ----------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| The secrets check by hand, `scrubCheck --pending <file>`, is told one file. The contract splits it up | A row waiting in a file nobody names isn't looked at, and the check passes | In, by cl-albo1 (msg 775): it reads every file beside it named from it: case 19, SCRUB-01 |

## Acceptance criteria

From the plan's "Done when":

- **A line for each lock's wait and hold:** LOCKS-01; T-TOLD.
- **The longest hold kept, the wait added up, each naming its lock, on each set:** LOCKS-02 to 06, 09; the units', 11.
- **A store from before is migrated, its rows all kept:** LOCKS-10.
- **A command that took none adds no row:** LOCKS-07.
- **One refused keeps how long it waited:** LOCKS-08a to 08c.
- **The docs:** read against the build at sign-off.
- **`pnpm check`, coverage 100%:** the reconciler's.

## Unit coverage, and the kinds past it

The implementation brings `packages/dalbo`'s and `packages/brands`' unit tests to 100% of what it adds and changes. Theirs to show: cases 11 to 13, 15
to 18 and 20; `words.ts`, `say` throwing when what it said reads back otherwise; `pendingLineSchema`'s refusals; the clock that never goes back;
`LocksUsageOf`'s order, median and `-`; `--locks` with `--block` refused. Past them:

- **Integration:** a rule in `usage.feature`, LOCKS-01 to 10. Steps in `tests/integration/steps/records/locksSteps.ts`, the stubs' own file.
  And SCRUB-01, in `tests/integration/scrubbed/check.test.ts`.
- **Seams:** `tests/seams/lockTold.test.ts`, T-TOLD.
- **Property:** `tests/property/pendingKept.test.ts`, P-PENDING.
- **Conformance, browser, repo, e2e:** none. No port gains a second implementation; the objective, seeing who held a lock, is LOCKS-08.
- **Things at once, and kills:** LOCKS-08's holders are processes that say "held" before the command starts. P-PENDING's stops are at an operation,
  never at a time.

## A lock, seen (integration, `usage.feature`)

Every scenario starts from a store with no `slice add` run on it, so a line's numbers are the scenario's own.

- **LOCKS-01 (case 1),** the trio: `DALBO_TIMINGS=1 pnpm dalbo slice add`: the timings have each of the four labels.
- **LOCKS-02 to 06:** `slice add`, then `usage --locks`: on SQLite and the pair, `sqlite` alone; on the JSON store and Evolu alone, `folder` alone; on
  the trio, both.
- **LOCKS-07:** `slices`, then `usage --locks`: no lock for `slices`. And with nothing else run, `--command slices` prints `dalbo: no command has taken a lock`.
- **LOCKS-08a, b, c:** `slice add` with a wait of 200 ms, refused: the folder held; SQLite being written; SQLite's file held, so at its open. Let go,
  `usage --locks` has 1 refused on that lock, a wait of at least 200 ms, no hold.
- **LOCKS-09:** `slice add`, `usage --locks`, then `slice set` by the same author: the stores hold `slice add`'s measures; `usage --locks` again, its line as
  it was before.
- **LOCKS-10:** a store from before, holding `slice-001`: a command is refused `STORE_OLDER`; an export; `facts migrate`; an export again: the same rows,
  the backup named; then `slice add`, and its measures are in it.

- **SCRUB-01 (case 19),** a store whose pending file isn't there, a secret in a waiting file alone: `scrubCheck.ts --pending <the pending file>` finds it, naming that file. The same with one in a
  `.draining-` file. A file beside them of another repo's name isn't read. None at all: can't be read, exit 2. One gone since it was listed is cl-vk7's unit test.

## Each thing that waits (seams, T-TOLD)

One table, each taker the contract names, over real files with another process holding, its times told to a list: `holdLock`, `holdingLock`,
`openSqliteStore` (its open, a write, an `exclusive`, a list), `makeSqliteStore`, `holdingSqlite`, `readMigrations`, `readOldSqlite`, `sqliteRowsIn`. For each:

- **had at once:** one wait of the least there is, and one hold; or nothing at all where it takes no write lock;
- **refused past its wait:** one wait, no less than the wait given, then `refused`, once, naming that lock; no hold;
- **its body throws:** the hold is told all the same, and the body's error is what's given;
- **a hold passed in:** told once, by whoever took it.

No upper limit on any time.

## Nothing waiting is lost (property, P-PENDING)

By seed, over files in memory: two to four runs, each putting a line or writing its author's rows in; one of them stopped after some file operation; and a
view begun at some moment.

- **One run goes at a time, by the seed:** a run's file operation is let through, and the next chosen once that run asks for another or ends. So the order is the
  seed's alone, never the machine's, though an id is worked out on a thread (what P-ORDER got wrong, slice-033's amendment 5).
- **The laws:** once each author has written again, every run whose line was whole is in the store, once by its id, its measures about that id, and nothing
  is left waiting; a torn line never stops another's; a view begun at any moment counts every run ended before it, once, or says its line on stderr; nothing
  is refused for want of a file another took.
- **From an older dalbo:** some seeds start with a file of lines with no `locks`.

## The commands

`usage --help` names `--locks`, and not with `--block`. The contract's example is laid out as `LOCKS_ROW` reads it, read by LOCKS-02 to 09.

## Where the helpers go

`tests/helpers` itself takes no new one: `takenLocks` and the older pending file are in `tests/helpers/locks/`, and so is my `ctx.files` that stops after any operation. The patch moves `holdLock.ts` and `memoryLock.ts` there, which my
slice-033 steps import: read at the start that they still do.

## By hand, once

- **H1, what it costs:** `slice add` and `slices`, before and after, ten runs each, on a store the size of ours, on a quiet machine.
- **H2, each fault planted at sign-off,** one at a time, each caught by the check named, or it's a finding: `readMigrations` telling each try (T-TOLD); an opening
  that's refused telling nothing (LOCKS-08c); a nested hold told twice (T-TOLD); a hold not told when its body throws (T-TOLD); the measures written with
  the run and not waiting (LOCKS-09); a line added to a file another may be taking (P-PENDING); a view that reads the store first (P-PENDING); the refusal's lock
  guessed as SQLite's (LOCKS-08a); the total kept as the longest hold (the units', 11).
- **S1:** no `notBuilt` left in `src/` or the steps.

## What it changes that it didn't say

To be read at sign-off. What I'd look for:

- `nodeClock.now` stops being a date: anything reading it as one.
- Files of a new name beside the pending file, each beginning with its whole name and a dot: anyone else listing that folder.
- Every author's next write adds rows: `facts export`, the logs and the checkpoint grow by up to six a command.
- An older dalbo beside this one drops a line with measures.

## What "done" means

- Every check above built, passing on the head handed off; each seen failing without the feature, at `not built yet` or for its own reason, and on a planted fault.
- LOCKS-07 and ALL-18 say what mustn't be told, so they're seen failing on a planted fault alone.
- P-PENDING tried on a stand-in I write from the contract, before the hand-off, and seen failing on today's append.
- The sign-off in the slice's `reviews/sign-off/by-cl-rv1.md`, naming each run.

## Amendments

1. **2026-12-22, from cl-albo1's msg 775,** before the hand-off: the contract's cases 19 and 20, the waiting files' names, the folders. A migration's wait is timed by a `BEGIN IMMEDIATE` and its rollback just before it, so S2's search of
   slice-033 finds `BEGIN` in one more place: read at the sign-off.
2. **2026-12-22, from cl-albo1's msg 782,** before the hand-off: `scrubCheck` lists again when a waiting file has gone, five looks at most: case 19's second half, the builder's unit test. A fault to plant at the sign-off: a file gone taken for an empty one.
3. **2026-12-22, from cl-albo1's msgs 788, 791 and 793,** after the first hand-off, `a1016ba7`: the contract at `ada280c9`.
   - **G1, case 14:** in P-PENDING one run has an earlier one's process number, once that's over; and every name a waiting file has had is of the contract's form, its last part a UUID. Both, since every run there shares one process: a count kept by a module never starts over in it, so only the name shows it.
   - **Case 10,** `tests/integration/exports/measureWords.test.ts`: a row by `dalbo` and one of 250 `percent` kept by a store of each kind and given back; SQLite refusing each before `facts migrate` and taking it after. LOCKS-10 stays as it was.
   - **Case 21,** the same file: `tests/helpers/locks/olderExport.zip`, exported by `main`'s dalbo at `f125945f`, imported into a store of each kind: every row there by its id, and none new but the import's own runs. It passes till the migration is in, so it was seen failing on a trial one with no change to the import, and passing with it.
4. **2026-12-22, from cl-vk7's msgs 306 and 307 and cl-albo1's msg 797,** the contract at `d4ebf767`, tried with the build at `7ea47d0f` in a throwaway clone:
   - **Case 22,** `tests/unit/recording/usage/repoMeasures.test.ts`: writes held to a repo's own list of measures, none of dalbo's in it. A run that waited and its author's next write both go in; each name in `LOCK_MEASURES` passes, and four near them don't. Passes on the build, and fails with the names in the list's defaults and no rule, and with any lock's name taken.
   - **What's printed:** `measured` rows are left out of a scenario's output as `commandRan`'s are (`scenarioOutput.ts`), LOCKS-09 holding them; `bin`, `import` and `export` name them. MIGRATE-06 and 14 name the new migration, and the usage's line is `[(--block BLOCK | --locks)]`.
   - **`emptied` still leaves the waiting files** beside the store it empties, as a person's `rm` does: that's how cl-vk7 found measures kept without their run.
5. **2026-12-22, from cl-ops1's msg 253,** the reconciled head `269797c4`: `byTurns.ts` changed there, so case 14's faults were planted again, in the build itself. P-PENDING catches 14, each by seed 31 or before. One more it can't see, since no write is refused in it: the runs a refused write took, not put back. No unit test under `recording` noticed either, so `tests/unit/recording/usage/refusedKept.test.ts` does.

## What went differently from the plan, and why

- **T-TOLD has no list refused:** SQLite's file can't be held by another while a store of ours is open on it, so nothing outside makes one. A list had at once is in the table; one refused is the units', with a fake.
- **`readMigrations` is held off only after a dalbo was killed with the file open** (slice-033's C5), so its row starts from that; `makeSqliteStore`'s starts from a file with no table yet, since a migration with nothing to make takes no lock.
- **P-PENDING goes through the command line,** `runCli` on fakes, never a function of the build's, so it holds whatever shape that has. A file is written in two operations there, since another may see one half written: a line written straight under its last name was missed till then.
- **Tried on a stand-in before the hand-off, then removed:** P-PENDING passes on it and catches each of 15 faults planted in it, a count in place of the UUID among them, which loses a run's measures at seed 5 even with any name allowed. Cases 10 and 21 pass on a trial migration, and LOCKS-10 up to its last step. Of T-TOLD, `holdingSqlite`'s rows and the folder's but for "held off" pass on one; the rest are seen failing alone, for want of anything told.
- **The help text the scenarios hold,** `features/texts/usage.txt`, gains `[--locks]`: the stubs added it to `help`, and ALL-05 to 07, ALL-17 and START-25 failed on it.
- **Found writing them, for the contract:** the six measures' names aren't on dalbo's own list (`DEFAULT_LISTS.measures` is empty), and a write of one not on it is refused, `ValueUnknown`. LOCKS-09 and LOCKS-10 fail till they are.
- **`tests/integration/export.test.ts` moved to `exports/`,** beside `measureWords.test.ts`, only its imports changed: the folder is at its approved most, 20, so a new file there takes an old one's place.
